"""Pydantic schemas for API request/response validation."""

from pydantic import BaseModel, Field
from datetime import datetime


# ── Project Schemas ──────────────────────────────────────────────

class ProjectCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    description: str | None = None
    client: str | None = None
    location: str | None = None
    budget_estimate: float | None = None


class ProjectResponse(BaseModel):
    id: str
    name: str
    description: str | None
    client: str | None
    location: str | None
    budget_estimate: float | None
    status: str
    created_at: datetime
    updated_at: datetime
    document_count: int = 0
    analysis_count: int = 0

    model_config = {"from_attributes": True}


# ── Document Schemas ─────────────────────────────────────────────

class DocumentResponse(BaseModel):
    id: str
    project_id: str
    filename: str
    original_name: str
    file_size: int
    page_count: int | None
    doc_type: str
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Analysis Schemas ─────────────────────────────────────────────

class Finding(BaseModel):
    """A single finding from analysis."""
    id: str
    agent: str  # risk_detector, spec_checker, regulatory, cost_analyzer
    severity: str  # critical, high, medium, low
    title: str
    description: str
    location: str | None = None  # e.g. "Madde 45, Sayfa 12"
    recommendation: str | None = None
    category: str | None = None  # financial, technical, legal, safety


class AnalysisResponse(BaseModel):
    id: str
    project_id: str
    status: str
    risk_score: float | None
    findings_count: int
    critical_count: int
    high_count: int
    medium_count: int
    low_count: int
    findings: list[Finding] | None
    summary: str | None
    processing_time: float | None
    created_at: datetime
    completed_at: datetime | None

    model_config = {"from_attributes": True}


class AnalysisTrigger(BaseModel):
    """Request to trigger analysis."""
    project_id: str
    document_ids: list[str] | None = None  # None = analyze all docs in project
