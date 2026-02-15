"""LangGraph workflow — orchestrates multi-agent analysis pipeline."""

import json
import uuid
from langchain_google_genai import ChatGoogleGenerativeAI
from langgraph.graph import StateGraph, END

from app.config import settings
from app.agents.state import AgentState
from app.agents.risk_detector import run_risk_detector
from app.agents.spec_checker import run_spec_checker
from app.agents.regulatory import run_regulatory_checker
from app.agents.cost_analyzer import run_cost_analyzer


SYNTHESIS_PROMPT = """You are an expert construction contract analysis report writer. Synthesize the findings from 4 specialized AI agents into an executive summary.

AGENT OUTPUTS:
1. Risk Detection Agent: {risk_output}
2. Specification Consistency Agent: {spec_output}
3. Regulatory Compliance Agent: {regulatory_output}
4. Cost Analysis Agent: {cost_output}

TOTAL FINDINGS: {total_findings}
CRITICAL: {critical_count} | HIGH: {high_count} | MEDIUM: {medium_count} | LOW: {low_count}

TASK:
1. Synthesize all findings into a concise executive summary (in English)
2. Assign an overall risk score from 0-100 (100 = extremely high risk)
3. Provide a tender recommendation (Bid / Bid with Caution / Do Not Bid)

RESPONSE FORMAT (JSON):
{{
  "summary": "3-5 sentence executive summary highlighting the most critical findings and overall risk profile",
  "risk_score": 75,
  "recommendation": "Bid|Bid with Caution|Do Not Bid",
  "key_risks": ["Top 3 risk items as brief bullet points"]
}}

Return ONLY valid JSON."""


async def synthesize_report(state: AgentState) -> dict:
    """Synthesize findings from all agents into a final report."""
    llm = ChatGoogleGenerativeAI(
        model=settings.GEMINI_MODEL,
        google_api_key=settings.GOOGLE_API_KEY,
        temperature=0.2,
    )

    findings = state.get("findings", [])
    critical = sum(1 for f in findings if f.get("severity") == "critical")
    high = sum(1 for f in findings if f.get("severity") == "high")
    medium = sum(1 for f in findings if f.get("severity") == "medium")
    low = sum(1 for f in findings if f.get("severity") == "low")

    try:
        response = await llm.ainvoke(
            SYNTHESIS_PROMPT.format(
                risk_output=state.get("risk_output", "No output"),
                spec_output=state.get("spec_output", "No output"),
                regulatory_output=state.get("regulatory_output", "No output"),
                cost_output=state.get("cost_output", "No output"),
                total_findings=len(findings),
                critical_count=critical,
                high_count=high,
                medium_count=medium,
                low_count=low,
            )
        )

        raw = response.content.strip()
        if raw.startswith("```"):
            lines = raw.split("\n")
            raw = "\n".join(lines[1:-1]) if lines[-1].strip() == "```" else "\n".join(lines[1:])

        result = json.loads(raw)

        return {
            "summary": result.get("summary", "Analysis complete."),
            "risk_score": float(result.get("risk_score", 50)),
            "status": "completed",
        }
    except Exception as e:
        # Fallback: calculate risk score from findings
        score = min(100, critical * 25 + high * 15 + medium * 8 + low * 3)
        return {
            "summary": f"Analysis complete. {len(findings)} findings identified ({critical} critical, {high} high, {medium} medium, {low} low).",
            "risk_score": float(score),
            "status": "completed",
        }


def build_analysis_graph() -> StateGraph:
    """Build the LangGraph analysis workflow.
    
    Flow:
    1. All 4 agents run in sequence (each independent)
    2. Results merge into shared state
    3. Synthesizer creates final report
    """
    graph = StateGraph(AgentState)

    # Add agent nodes
    graph.add_node("risk_detector", run_risk_detector)
    graph.add_node("spec_checker", run_spec_checker)
    graph.add_node("regulatory", run_regulatory_checker)
    graph.add_node("cost_analyzer", run_cost_analyzer)
    graph.add_node("synthesizer", synthesize_report)

    # Sequential execution: START → agents → synthesizer → END
    graph.set_entry_point("risk_detector")
    graph.add_edge("risk_detector", "spec_checker")
    graph.add_edge("spec_checker", "regulatory")
    graph.add_edge("regulatory", "cost_analyzer")

    # Fan-in: all agents → synthesizer
    graph.add_edge("cost_analyzer", "synthesizer")

    # Synthesizer → END
    graph.add_edge("synthesizer", END)

    return graph


# Compile the graph once
analysis_workflow = build_analysis_graph().compile()


async def run_analysis(project_id: str, document_text: str, metadata: dict = None) -> dict:
    """
    Run the full analysis workflow on a document.
    
    Returns dict with findings, summary, risk_score, etc.
    """
    initial_state: AgentState = {
        "project_id": project_id,
        "document_text": document_text,
        "document_metadata": metadata or {},
        "findings": [],
        "risk_output": "",
        "spec_output": "",
        "regulatory_output": "",
        "cost_output": "",
        "summary": "",
        "risk_score": 0.0,
        "status": "running",
        "error": "",
    }

    result = await analysis_workflow.ainvoke(initial_state)

    findings = result.get("findings", [])

    return {
        "findings": findings,
        "summary": result.get("summary", ""),
        "risk_score": result.get("risk_score", 0),
        "critical_count": sum(1 for f in findings if f.get("severity") == "critical"),
        "high_count": sum(1 for f in findings if f.get("severity") == "high"),
        "medium_count": sum(1 for f in findings if f.get("severity") == "medium"),
        "low_count": sum(1 for f in findings if f.get("severity") == "low"),
        "findings_count": len(findings),
        "status": result.get("status", "completed"),
    }
