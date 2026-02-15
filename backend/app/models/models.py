"""Database models for documents, projects, and analysis results."""

import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Integer, Float, Text, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.db.database import Base


def generate_uuid() -> str:
    return str(uuid.uuid4())


class Project(Base):
    """A construction tender project."""
    __tablename__ = "projects"

    id = Column(String, primary_key=True, default=generate_uuid)
    name = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    client = Column(String(255), nullable=True)
    location = Column(String(255), nullable=True)
    budget_estimate = Column(Float, nullable=True)
    status = Column(String(50), default="active")  # active, completed, archived
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    documents = relationship("Document", back_populates="project", cascade="all, delete-orphan")
    analyses = relationship("Analysis", back_populates="project", cascade="all, delete-orphan")


class Document(Base):
    """An uploaded PDF document (contract, specifications, BOQ, drawings, etc.)."""
    __tablename__ = "documents"

    id = Column(String, primary_key=True, default=generate_uuid)
    project_id = Column(String, ForeignKey("projects.id"), nullable=False)
    filename = Column(String(500), nullable=False)
    original_name = Column(String(500), nullable=False)
    file_path = Column(String(1000), nullable=False)
    file_size = Column(Integer, nullable=False)  # bytes
    page_count = Column(Integer, nullable=True)
    doc_type = Column(String(100), default="specification")  # specification, drawing, metraj, contract
    status = Column(String(50), default="uploaded")  # uploaded, processing, processed, error
    created_at = Column(DateTime, default=datetime.utcnow)

    project = relationship("Project", back_populates="documents")


class Analysis(Base):
    """An AI analysis result for a project."""
    __tablename__ = "analyses"

    id = Column(String, primary_key=True, default=generate_uuid)
    project_id = Column(String, ForeignKey("projects.id"), nullable=False)
    status = Column(String(50), default="pending")  # pending, running, completed, error
    risk_score = Column(Float, nullable=True)  # 0-100 overall risk score
    findings_count = Column(Integer, default=0)
    critical_count = Column(Integer, default=0)
    high_count = Column(Integer, default=0)
    medium_count = Column(Integer, default=0)
    low_count = Column(Integer, default=0)
    findings = Column(JSON, nullable=True)  # List of finding objects
    summary = Column(Text, nullable=True)  # Executive summary
    agent_outputs = Column(JSON, nullable=True)  # Raw outputs from each agent
    processing_time = Column(Float, nullable=True)  # seconds
    created_at = Column(DateTime, default=datetime.utcnow)
    completed_at = Column(DateTime, nullable=True)

    project = relationship("Project", back_populates="analyses")
