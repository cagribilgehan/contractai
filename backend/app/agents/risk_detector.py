"""Risk Detection Agent — Identifies hidden risks, penalty clauses, and liability imbalances in FIDIC contracts."""

import json
import uuid
from langchain_google_genai import ChatGoogleGenerativeAI
from app.config import settings
from app.agents.state import AgentState, Finding


RISK_DETECTION_PROMPT = """You are an expert construction contract risk analyst specializing in FIDIC standard forms (Red Book, Yellow Book, Silver Book). Analyze the given contract text carefully and identify hidden risks.

LOOK FOR THESE RISKS SPECIFICALLY:
1. **Penalty Clauses**: Delay damages exceeding FIDIC norms, absence of caps, disproportionate liquidated damages
2. **Currency Risks**: Price adjustments in foreign currencies, exchange rate risk allocation, missing indexation mechanisms
3. **Ambiguous Clauses**: Phrases like "as directed by the Engineer", "to the satisfaction of", "deemed to include" without defined boundaries
4. **Hidden Costs**: Undefined provisional sums, vague daywork rates, open-ended variation mechanisms
5. **Time Risks**: Unrealistic completion periods, restrictive extension of time provisions, concurrent delay allocation
6. **Bond/Security Risks**: Excessive performance bond durations, retention release conditions, parent company guarantees
7. **Liability Risks**: Disproportionate Contractor liabilities, unlimited indemnities, unfair limitation of liability
8. **Price Adjustment Risks**: Missing price adjustment formulae for long-duration contracts, restricted escalation indices
9. **Force Majeure**: Narrow definitions excluding pandemics, supply chain disruption, sanctions, or government shutdowns
10. **Dispute Resolution**: Unfair dispute mechanisms, waiver of rights, one-sided termination clauses

CONTRACT TEXT:
{document_text}

RESPONSE FORMAT (as JSON array):
[
  {{
    "severity": "critical|high|medium|low",
    "title": "Short descriptive title",
    "description": "Detailed explanation — which clause, why it is risky, and the potential consequence",
    "location": "Clause X.X, Page Y (if available)",
    "recommendation": "Recommended action or mitigation",
    "category": "financial|legal|technical|safety"
  }}
]

If no risks are found, return an empty array []. Return ONLY valid JSON, nothing else."""


async def run_risk_detector(state: AgentState) -> dict:
    """Run the risk detection agent on document text."""
    llm = ChatGoogleGenerativeAI(
        model=settings.GEMINI_MODEL,
        google_api_key=settings.GOOGLE_API_KEY,
        temperature=0.1,
    )

    # Truncate text if too long for context
    text = state["document_text"][:100000]

    try:
        response = await llm.ainvoke(
            RISK_DETECTION_PROMPT.format(document_text=text)
        )

        raw_output = response.content
        # Parse JSON from response
        findings_data = _parse_findings(raw_output)
        
        findings: list[Finding] = []
        for item in findings_data:
            findings.append(Finding(
                id=str(uuid.uuid4()),
                agent="risk_detector",
                severity=item.get("severity", "medium"),
                title=item.get("title", "Risk identified"),
                description=item.get("description", ""),
                location=item.get("location", "Not specified"),
                recommendation=item.get("recommendation", ""),
                category=item.get("category", "financial"),
            ))

        return {
            "findings": findings,
            "risk_output": raw_output,
            "status": "risk_complete",
        }
    except Exception as e:
        return {
            "findings": [],
            "risk_output": f"Error: {str(e)}",
            "status": "risk_error",
            "error": str(e),
        }


def _parse_findings(text: str) -> list[dict]:
    """Parse JSON findings from LLM response, handling markdown code blocks."""
    text = text.strip()
    # Remove markdown code block if present
    if text.startswith("```"):
        lines = text.split("\n")
        text = "\n".join(lines[1:-1]) if lines[-1].strip() == "```" else "\n".join(lines[1:])
        text = text.strip()

    try:
        return json.loads(text)
    except json.JSONDecodeError:
        # Try to find JSON array in the text
        start = text.find("[")
        end = text.rfind("]")
        if start != -1 and end != -1:
            try:
                return json.loads(text[start:end + 1])
            except json.JSONDecodeError:
                pass
    return []
