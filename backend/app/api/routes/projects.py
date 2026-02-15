"""Project routes — CRUD operations for construction tender projects."""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func

from app.db.database import get_db
from app.models.models import Project, Document, Analysis
from app.models.schemas import ProjectCreate, ProjectResponse

router = APIRouter(prefix="/projects", tags=["Projects"])


@router.post("/", response_model=ProjectResponse)
async def create_project(data: ProjectCreate, db: AsyncSession = Depends(get_db)):
    """Create a new construction tender project."""
    project = Project(**data.model_dump())
    db.add(project)
    await db.flush()
    await db.refresh(project)

    return ProjectResponse(
        **{c.name: getattr(project, c.name) for c in project.__table__.columns},
        document_count=0,
        analysis_count=0,
    )


@router.get("/", response_model=list[ProjectResponse])
async def list_projects(db: AsyncSession = Depends(get_db)):
    """List all projects with document/analysis counts."""
    result = await db.execute(select(Project).order_by(Project.created_at.desc()))
    projects = result.scalars().all()

    response = []
    for p in projects:
        doc_count = await db.scalar(
            select(func.count(Document.id)).where(Document.project_id == p.id)
        )
        analysis_count = await db.scalar(
            select(func.count(Analysis.id)).where(Analysis.project_id == p.id)
        )
        response.append(ProjectResponse(
            **{c.name: getattr(p, c.name) for c in p.__table__.columns},
            document_count=doc_count or 0,
            analysis_count=analysis_count or 0,
        ))

    return response


@router.get("/{project_id}", response_model=ProjectResponse)
async def get_project(project_id: str, db: AsyncSession = Depends(get_db)):
    """Get a single project by ID."""
    result = await db.execute(select(Project).where(Project.id == project_id))
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    doc_count = await db.scalar(
        select(func.count(Document.id)).where(Document.project_id == project.id)
    )
    analysis_count = await db.scalar(
        select(func.count(Analysis.id)).where(Analysis.project_id == project.id)
    )

    return ProjectResponse(
        **{c.name: getattr(project, c.name) for c in project.__table__.columns},
        document_count=doc_count or 0,
        analysis_count=analysis_count or 0,
    )


@router.delete("/{project_id}")
async def delete_project(project_id: str, db: AsyncSession = Depends(get_db)):
    """Delete a project and all associated data."""
    result = await db.execute(select(Project).where(Project.id == project_id))
    project = result.scalar_one_or_none()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    await db.delete(project)
    return {"message": "Project deleted", "id": project_id}
