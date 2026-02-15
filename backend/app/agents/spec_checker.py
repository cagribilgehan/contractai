"""Specification Consistency Agent — Cross-references BOQ, specs, drawings, and quantities for FIDIC contracts."""

import json
import uuid
from langchain_google_genai import ChatGoogleGenerativeAI
from app.config import settings
from app.agents.state import AgentState, Finding


SPEC_CHECKER_PROMPT = """You are an expert construction specification consistency analyst. Analyze the given contract documents and identify discrepancies, contradictions, and inconsistencies.

CHECK THE FOLLOWING AREAS:
1. **BOQ vs Technical Specifications**: Quantities in the Bill of Quantities that don't match the technical specification descriptions
2. **Material Grade Inconsistencies**: Different material grades specified in different sections (e.g., C30 in one section, C40 in another)
3. **Dimensional Discrepancies**: Measurements and dimensions that differ between sections or between drawings and specs
4. **Missing Work Items**: Items described in the technical specifications but absent from the BOQ, or vice versa
5. **Unit Inconsistencies**: Different units used for the same work item across documents (m² vs m³, tonnes vs kg)
6. **Standard Reference Conflicts**: Inconsistent references to standards (e.g., BS EN vs ASTM in same contract)
7. **Arithmetic Errors**: Incorrect subtotals, totals, or calculated quantities in the BOQ
8. **Drawing-Spec Conflicts**: Discrepancies between what drawings show and what specifications describe

CONTRACT TEXT:
{document_text}

RESPONSE FORMAT (as JSON array):
[
  {{
    "severity": "critical|high|medium|low",
    "title": "Short descriptive title",
    "description": "Detailed explanation — where the inconsistency exists and what was found",
    "location": "Clause X vs Clause Y, Page Z",
    "recommendation": "Correction recommendation",
    "category": "technical"
  }}
]

If no inconsistencies are found, return an empty array []. Return ONLY valid JSON."""


async def run_spec_checker(state: AgentState) -> dict:
    """Run the specification consistency checking agent."""
    llm = ChatGoogleGenerativeAI(
        model=settings.GEMINI_MODEL,
        google_api_key=settings.GOOGLE_API_KEY,
        temperature=0.1,
    )

    text = state["document_text"][:100000]

    try:
        response = await llm.ainvoke(
            SPEC_CHECKER_PROMPT.format(document_text=text)
        )

        raw_output = response.content
        findings_data = _parse_findings(raw_output)

        findings: list[Finding] = []
        for item in findings_data:
            findings.append(Finding(
                id=str(uuid.uuid4()),
                agent="spec_checker",
                severity=item.get("severity", "medium"),
                title=item.get("title", "Inconsistency detected"),
                description=item.get("description", ""),
                location=item.get("location", "Not specified"),
                recommendation=item.get("recommendation", ""),
                category="technical",
            ))

        return {
            "findings": findings,
            "spec_output": raw_output,
            "status": "spec_complete",
        }
    except Exception as e:
        return {
            "findings": [],
            "spec_output": f"Error: {str(e)}",
            "status": "spec_error",
            "error": str(e),
        }


def _parse_findings(text: str) -> list[dict]:
    """Parse JSON findings from LLM response."""
    text = text.strip()
    if text.startswith("```"):
        lines = text.split("\n")
        text = "\n".join(lines[1:-1]) if lines[-1].strip() == "```" else "\n".join(lines[1:])
        text = text.strip()
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        start = text.find("[")
        end = text.rfind("]")
        if start != -1 and end != -1:
            try:
                return json.loads(text[start:end + 1])
            except json.JSONDecodeError:
                pass
    return []
