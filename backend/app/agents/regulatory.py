"""Regulatory Compliance Agent — Checks compliance with FIDIC standards and international construction regulations."""

import json
import uuid
from langchain_google_genai import ChatGoogleGenerativeAI
from app.config import settings
from app.agents.state import AgentState, Finding


REGULATORY_PROMPT = """You are an expert in international construction regulations and FIDIC contract compliance. Analyze the given contract text against applicable standards and regulations.

CHECK COMPLIANCE AGAINST:
1. **FIDIC Standard Forms**: Deviations from FIDIC General Conditions (Red Book 2017, Yellow Book 2017, Silver Book 2017), especially Particular Conditions that modify standard risk allocation
2. **Structural Design Codes**: Eurocode (EN 1992-1998), ACI 318, BS 8110 — concrete grade, reinforcement, and seismic design requirements
3. **Health & Safety Regulations**: CDM Regulations (UK), OSHA 1926 (US), or equivalent — construction site safety requirements, risk assessments
4. **Environmental Regulations**: Waste management, noise limits, environmental impact assessments, pollution prevention
5. **Building Codes**: IBC (International Building Code), local building regulations, fire safety requirements
6. **Quality Standards**: ISO 9001, ISO 14001, ISO 45001 compliance requirements
7. **Insurance Requirements**: CAR insurance, Professional Indemnity, Third Party Liability — adequacy of coverage
8. **Labour Laws**: Working hours, minimum wage, worker welfare, migrant worker protections (especially for Gulf region projects)

CONTRACT TEXT:
{document_text}

RESPONSE FORMAT (as JSON array):
[
  {{
    "severity": "critical|high|medium|low",
    "title": "Short descriptive title",
    "description": "Detailed explanation — which regulation or standard is violated and how",
    "location": "Clause X.X, relevant regulation reference",
    "recommendation": "Steps needed for compliance",
    "category": "legal|safety|technical"
  }}
]

If no compliance issues are found, return an empty array []. Return ONLY valid JSON."""


async def run_regulatory_checker(state: AgentState) -> dict:
    """Run the regulatory compliance checking agent."""
    llm = ChatGoogleGenerativeAI(
        model=settings.GEMINI_MODEL,
        google_api_key=settings.GOOGLE_API_KEY,
        temperature=0.1,
    )

    text = state["document_text"][:100000]

    try:
        response = await llm.ainvoke(
            REGULATORY_PROMPT.format(document_text=text)
        )

        raw_output = response.content
        findings_data = _parse_findings(raw_output)

        findings: list[Finding] = []
        for item in findings_data:
            findings.append(Finding(
                id=str(uuid.uuid4()),
                agent="regulatory",
                severity=item.get("severity", "medium"),
                title=item.get("title", "Regulatory non-compliance"),
                description=item.get("description", ""),
                location=item.get("location", "Not specified"),
                recommendation=item.get("recommendation", ""),
                category=item.get("category", "legal"),
            ))

        return {
            "findings": findings,
            "regulatory_output": raw_output,
            "status": "regulatory_complete",
        }
    except Exception as e:
        return {
            "findings": [],
            "regulatory_output": f"Error: {str(e)}",
            "status": "regulatory_error",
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
