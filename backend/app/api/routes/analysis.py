"""Analysis routes — Trigger AI analysis and retrieve results."""

import time
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.database import get_db
from app.models.models import Analysis, Document
from app.models.schemas import AnalysisResponse, AnalysisTrigger
from app.agents.graph import run_analysis
from app.core.pdf_parser import extract_text_from_pdf

router = APIRouter(prefix="/analysis", tags=["Analysis"])


@router.post("/trigger", response_model=AnalysisResponse)
async def trigger_analysis(data: AnalysisTrigger, db: AsyncSession = Depends(get_db)):
    """Trigger AI analysis for a project's documents."""
    # Get documents for the project
    query = select(Document).where(
        Document.project_id == data.project_id,
        Document.status == "processed",
    )
    if data.document_ids:
        query = query.where(Document.id.in_(data.document_ids))

    result = await db.execute(query)
    documents = result.scalars().all()

    if not documents:
        raise HTTPException(
            status_code=400,
            detail="No processed documents found for analysis. Please upload a PDF first.",
        )

    # Combine text from all documents
    combined_text = ""
    for doc in documents:
        try:
            pdf_data = extract_text_from_pdf(doc.file_path)
            combined_text += f"\n\n=== {doc.original_name} ===\n{pdf_data['text']}"
        except Exception:
            continue

    if not combined_text.strip():
        raise HTTPException(status_code=400, detail="Could not extract text from documents")

    # Create analysis record
    analysis = Analysis(
        project_id=data.project_id,
        status="running",
    )
    db.add(analysis)
    await db.flush()
    await db.refresh(analysis)

    # Run AI analysis
    start_time = time.time()
    try:
        results = await run_analysis(
            project_id=data.project_id,
            document_text=combined_text,
            metadata={
                "document_count": len(documents),
                "filenames": [d.original_name for d in documents],
            },
        )

        processing_time = time.time() - start_time

        # Update analysis record
        analysis.status = "completed"
        analysis.findings = [dict(f) for f in results.get("findings", [])]
        analysis.summary = results.get("summary", "")
        analysis.risk_score = results.get("risk_score", 0)
        analysis.findings_count = results.get("findings_count", 0)
        analysis.critical_count = results.get("critical_count", 0)
        analysis.high_count = results.get("high_count", 0)
        analysis.medium_count = results.get("medium_count", 0)
        analysis.low_count = results.get("low_count", 0)
        analysis.processing_time = processing_time
        analysis.completed_at = datetime.utcnow()
        analysis.agent_outputs = {
            "risk": results.get("risk_output", ""),
            "spec": results.get("spec_output", ""),
            "regulatory": results.get("regulatory_output", ""),
            "cost": results.get("cost_output", ""),
        }

    except Exception as e:
        analysis.status = "error"
        analysis.summary = f"Analysis error: {str(e)}"
        analysis.processing_time = time.time() - start_time

    await db.flush()
    await db.refresh(analysis)

    return AnalysisResponse.model_validate(analysis)


@router.get("/project/{project_id}", response_model=list[AnalysisResponse])
async def list_project_analyses(project_id: str, db: AsyncSession = Depends(get_db)):
    """List all analyses for a project."""
    result = await db.execute(
        select(Analysis).where(Analysis.project_id == project_id).order_by(Analysis.created_at.desc())
    )
    return [AnalysisResponse.model_validate(a) for a in result.scalars().all()]


@router.get("/{analysis_id}", response_model=AnalysisResponse)
async def get_analysis(analysis_id: str, db: AsyncSession = Depends(get_db)):
    """Get a specific analysis result."""
    result = await db.execute(select(Analysis).where(Analysis.id == analysis_id))
    analysis = result.scalar_one_or_none()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")

    return AnalysisResponse.model_validate(analysis)
