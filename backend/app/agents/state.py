"""Shared state schema for the LangGraph multi-agent workflow."""

from typing import TypedDict, Annotated
from operator import add


class Finding(TypedDict):
    """A single analysis finding."""
    id: str
    agent: str
    severity: str  # critical, high, medium, low
    title: str
    description: str
    location: str
    recommendation: str
    category: str  # financial, technical, legal, safety


class AgentState(TypedDict):
    """Shared state across all agents in the analysis workflow."""
    # Input
    project_id: str
    document_text: str
    document_metadata: dict
    
    # Accumulated findings from all agents (uses reducer to merge)
    findings: Annotated[list[Finding], add]
    
    # Individual agent outputs
    risk_output: str
    spec_output: str
    regulatory_output: str
    cost_output: str
    
    # Final synthesis
    summary: str
    risk_score: float
    
    # Control
    status: str
    error: str
