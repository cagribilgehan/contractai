"""Cost & BOQ Analysis Agent — Analyzes unit prices, quantity discrepancies, and pricing anomalies."""

import json
import uuid
from langchain_google_genai import ChatGoogleGenerativeAI
from app.config import settings
from app.agents.state import AgentState, Finding


COST_ANALYZER_PROMPT = """You are an expert construction cost analyst and quantity surveyor. Analyze the given contract documents for cost and quantity anomalies.

ANALYZE THE FOLLOWING AREAS:
1. **Unit Rate Analysis**: Compare stated unit rates against market benchmarks and industry norms. Flag rates that are significantly above or below market levels
2. **BOQ Quantity Consistency**: Verify that total quantities in the BOQ align with the scope of work described in specifications and drawings
3. **Provisional Sums**: Identify undefined or vaguely scoped provisional sums that could lead to cost overruns
4. **Price Adjustment Formulae**: Evaluate the fairness of price escalation formulae and indices used for long-duration contracts
5. **Pricing Anomalies**: Detect front-loaded pricing, unbalanced bids, and abnormally low tenders
6. **Daywork Rates**: Assess reasonableness of daywork schedules and rates
7. **Retention & Payment Terms**: Evaluate payment milestones, retention percentages, and release conditions
8. **Variation Pricing Mechanisms**: Check how variations are valued — whether fair rates apply or the Engineer has unilateral pricing power

CONTRACT TEXT:
{document_text}

RESPONSE FORMAT (as JSON array):
[
  {{
    "severity": "critical|high|medium|low",
    "title": "Short descriptive title",
    "description": "Detailed explanation — what is anomalous or incorrect and the financial impact",
    "location": "BOQ Item / Clause / Page reference",
    "recommendation": "Correction recommendation",
    "category": "financial"
  }}
]

If no issues are found, return an empty array []. Return ONLY valid JSON."""


async def run_cost_analyzer(state: AgentState) -> dict:
    """Run the cost and BOQ analysis agent."""
    llm = ChatGoogleGenerativeAI(
        model=settings.GEMINI_MODEL,
        google_api_key=settings.GOOGLE_API_KEY,
        temperature=0.1,
    )

    text = state["document_text"][:100000]

    try:
        response = await llm.ainvoke(
            COST_ANALYZER_PROMPT.format(document_text=text)
        )

        raw_output = response.content
        findings_data = _parse_findings(raw_output)

        findings: list[Finding] = []
        for item in findings_data:
            findings.append(Finding(
                id=str(uuid.uuid4()),
                agent="cost_analyzer",
                severity=item.get("severity", "medium"),
                title=item.get("title", "Cost issue identified"),
                description=item.get("description", ""),
                location=item.get("location", "Not specified"),
                recommendation=item.get("recommendation", ""),
                category="financial",
            ))

        return {
            "findings": findings,
            "cost_output": raw_output,
            "status": "cost_complete",
        }
    except Exception as e:
        return {
            "findings": [],
            "cost_output": f"Error: {str(e)}",
            "status": "cost_error",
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
