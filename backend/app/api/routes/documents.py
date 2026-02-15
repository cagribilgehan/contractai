"""Document routes — Upload, list, and manage PDF documents."""

import uuid
import shutil
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.database import get_db
from app.config import settings
from app.models.models import Document, Project
from app.models.schemas import DocumentResponse
from app.core.pdf_parser import extract_text_from_pdf, chunk_text
from app.core.vector_store import add_documents_to_collection

router = APIRouter(prefix="/documents", tags=["Documents"])


@router.post("/upload", response_model=DocumentResponse)
async def upload_document(
    project_id: str = Form(...),
    doc_type: str = Form(default="specification"),
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
):
    """Upload a PDF document to a project."""
    # Verify project exists
    result = await db.execute(select(Project).where(Project.id == project_id))
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Validate file
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted")

    # Save file
    doc_id = str(uuid.uuid4())
    filename = f"{doc_id}.pdf"
    upload_dir = settings.UPLOAD_DIR / project_id
    upload_dir.mkdir(parents=True, exist_ok=True)
    file_path = upload_dir / filename

    with open(file_path, "wb") as f:
        content = await file.read()
        if len(content) > settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024:
            raise HTTPException(status_code=400, detail=f"File size cannot exceed {settings.MAX_UPLOAD_SIZE_MB}MB")
        f.write(content)

    # Extract text and process
    try:
        pdf_data = extract_text_from_pdf(str(file_path))
        chunks = chunk_text(pdf_data["text"], settings.CHUNK_SIZE, settings.CHUNK_OVERLAP)

        # Add to vector store
        chunks_added = add_documents_to_collection(
            project_id=project_id,
            chunks=chunks,
            document_id=doc_id,
            filename=file.filename,
        )

        status = "processed"
        page_count = pdf_data["page_count"]
    except Exception as e:
        status = "error"
        page_count = None

    # Save to database
    document = Document(
        id=doc_id,
        project_id=project_id,
        filename=filename,
        original_name=file.filename,
        file_path=str(file_path),
        file_size=len(content),
        page_count=page_count,
        doc_type=doc_type,
        status=status,
    )
    db.add(document)
    await db.flush()
    await db.refresh(document)

    return DocumentResponse.model_validate(document)


@router.get("/project/{project_id}", response_model=list[DocumentResponse])
async def list_project_documents(project_id: str, db: AsyncSession = Depends(get_db)):
    """List all documents for a project."""
    result = await db.execute(
        select(Document).where(Document.project_id == project_id).order_by(Document.created_at.desc())
    )
    return [DocumentResponse.model_validate(d) for d in result.scalars().all()]


@router.delete("/{document_id}")
async def delete_document(document_id: str, db: AsyncSession = Depends(get_db)):
    """Delete a document."""
    result = await db.execute(select(Document).where(Document.id == document_id))
    document = result.scalar_one_or_none()
    if not document:
        raise HTTPException(status_code=404, detail="Document not found")

    # Delete file from disk
    try:
        Path(document.file_path).unlink(missing_ok=True)
    except Exception:
        pass

    await db.delete(document)
    return {"message": "Document deleted", "id": document_id}
