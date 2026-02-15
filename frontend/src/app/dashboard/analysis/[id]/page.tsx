'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { analysisApi, type Analysis, type Finding } from '@/lib/api';

/* ── Mock data for demo or when analysis ID is 'demo' ── */
const MOCK_FINDINGS: Finding[] = [
    { id: '1', agent: 'risk_detector', severity: 'critical', title: 'Hidden Currency Risk — USD-Based Price Adjustment', description: 'Clause 13.8 specifies price adjustments calculated on USD benchmarks while the contract value is expressed in AED. Any USD/AED fluctuation beyond 3% exposes the Contractor to uncapped currency losses. FIDIC Silver Book Sub-Clause 13.7 recommends sharing such risk.', location: 'Clause 13.8, Page 47', recommendation: 'Request amendment to include a currency fluctuation cap (e.g., ±5%) or a shared risk mechanism per FIDIC guidance.', category: 'financial' },
    { id: '2', agent: 'risk_detector', severity: 'critical', title: 'Uncapped Delay Damages', description: 'Clause 8.7 imposes delay damages at 0.5% of the contract price per day with no aggregate cap. On a $2.1B contract, this equals $10.5M/day exposure. FIDIC recommends a cap of 10-15% of contract price.', location: 'Clause 8.7, Page 31', recommendation: 'Negotiate a delay damages cap of 10% of the accepted contract amount, per FIDIC standard recommendation.', category: 'financial' },
    { id: '3', agent: 'risk_detector', severity: 'high', title: 'Force Majeure Excludes Pandemic & Supply Chain Disruption', description: 'Clause 19.1 defines force majeure narrowly — war, natural disaster, nuclear incident. Pandemic, government lockdown, and supply chain disruption are not included. Contractor bears full risk for COVID-type events.', location: 'Clause 19.1, Page 62', recommendation: 'Negotiate inclusion of pandemic/epidemic, government shutdown orders, and international supply chain disruption as force majeure events.', category: 'legal' },
    { id: '4', agent: 'spec_checker', severity: 'critical', title: 'BOQ-Drawing Discrepancy — Concrete Volume', description: 'BOQ states 12,500m³ of C40 concrete for station foundations, but structural drawing SA-201 calculations yield 14,375m³. This represents a 15% shortfall (1,875m³) worth approximately $375,000 at current rates.', location: 'BOQ Item 3.2.1 vs Drawing SA-201', recommendation: 'Request formal clarification and BOQ correction before tender submission. The 1,875m³ shortfall must be resolved.', category: 'technical' },
    { id: '5', agent: 'spec_checker', severity: 'high', title: 'Conflicting Material Standards — BS EN vs ASTM', description: 'Section 4.3 references BS EN 206 for concrete mix design, while Section 7.1 (testing) references ASTM C39 for compressive strength testing. These standards have different specimen sizes and acceptance criteria.', location: 'Section 4.3 vs Section 7.1', recommendation: 'Request clarification on which standard governs. Recommend harmonizing to a single standard (either BS EN or ASTM throughout).', category: 'technical' },
    { id: '6', agent: 'regulatory', severity: 'high', title: 'Seismic Design Non-Compliance', description: 'Specifications call for C30 concrete in viaduct piers but the project is in Seismic Zone 2B. Local seismic code requires minimum C40 for load-bearing elements in zones 2A-3. Non-compliance could invalidate structural certification.', location: 'Spec Section 5.2, Local Seismic Code Art. 7.4', recommendation: 'Upgrade concrete grade for piers and load-bearing elements to C40 minimum. Update BOQ quantities accordingly.', category: 'safety' },
    { id: '7', agent: 'regulatory', severity: 'medium', title: 'Missing Environmental Impact Assessment', description: 'The contract does not reference an Environmental Impact Assessment (EIA) requirement, despite the project involving excavation within 500m of a declared wetland area. Municipal environmental regulations require EIA approval before groundbreaking.', location: 'Contract General, Municipal Reg. Art. 12', recommendation: 'Verify EIA status with the Employer. Include EIA approval as a Condition Precedent to commencement of works.', category: 'legal' },
    { id: '8', agent: 'cost_analyzer', severity: 'high', title: 'Below-Market Unit Price — Reinforcement Steel', description: 'BOQ Item 4.1.3 states reinforcement steel at $645/ton. Current market rate is $780-820/ton (Q1 2025). This is 17-20% below market — either indicating a pricing error or a front-loaded bid strategy elsewhere.', location: 'BOQ Item 4.1.3', recommendation: 'Review all steel-related BOQ items for cross-subsidization. If this is a genuine estimate, request justification from the bidder.', category: 'financial' },
    { id: '9', agent: 'cost_analyzer', severity: 'medium', title: 'Provisional Sum — Undefined Scope', description: 'Provisional Sum PS-05 for "miscellaneous site works" totals $4.2M (2% of contract value) with no defined scope or breakdown. This creates significant cost control risk.', location: 'BOQ Provisional Sums — PS-05', recommendation: 'Request a detailed breakdown of PS-05 scope, or convert it to defined work items with measured quantities.', category: 'financial' },
    { id: '10', agent: 'risk_detector', severity: 'medium', title: 'One-Sided Variation Pricing Mechanism', description: 'Clause 12.3 states "the Engineer shall determine the appropriate rate for variations." The Contractor has no right to agree or dispute the rate before it is finalized. This is a significant deviation from FIDIC balanced approach.', location: 'Clause 12.3, Page 44', recommendation: 'Negotiate mutual agreement on variation rates, or include a dispute mechanism for rate disagreements per FIDIC Sub-Clause 3.5.', category: 'legal' },
];

const MOCK_ANALYSIS: Analysis = {
    id: 'demo',
    project_id: '1',
    status: 'completed',
    risk_score: 78,
    findings_count: 10,
    critical_count: 3,
    high_count: 4,
    medium_count: 3,
    low_count: 0,
    findings: MOCK_FINDINGS,
    summary: 'This FIDIC Silver Book contract for the Dubai Metro Extension — Line 3 presents significant risk exposure across financial, technical, and legal dimensions. Three critical findings identified: uncapped currency risk in price adjustments, uncapped delay damages at $10.5M/day, and a 15% concrete volume shortfall between BOQ and drawings. Regulatory compliance gaps include seismic code non-compliance in key structural elements. Recommendation: Bid with Caution, pending commercial negotiation on the identified risk items.',
    processing_time: 42.3,
    created_at: '2025-02-14T10:30:00Z',
    completed_at: '2025-02-14T10:30:42Z',
};

export default function AnalysisReportPage() {
    const params = useParams();
    const analysisId = params.id as string;
    const [analysis, setAnalysis] = useState<Analysis | null>(null);
    const [loading, setLoading] = useState(true);
    const [activeFilter, setActiveFilter] = useState<string>('all');

    useEffect(() => {
        (async () => {
            if (analysisId === 'demo') {
                setAnalysis(MOCK_ANALYSIS);
                setLoading(false);
                return;
            }
            try {
                const data = await analysisApi.get(analysisId);
                setAnalysis(data);
            } catch {
                setAnalysis(MOCK_ANALYSIS);
            }
            setLoading(false);
        })();
    }, [analysisId]);

    if (loading) return <div style={{ padding: 40, textAlign: 'center' }}>⏳ Loading analysis...</div>;
    if (!analysis) return <div style={{ padding: 40, textAlign: 'center' }}>❌ Analysis not found</div>;

    const findings = analysis.findings || [];
    const filtered = activeFilter === 'all'
        ? findings
        : findings.filter((f) => f.severity === activeFilter);

    const agentName = (agent: string) => {
        const map: Record<string, string> = {
            risk_detector: '⚠️ Risk Detector',
            spec_checker: '🔍 Consistency Checker',
            regulatory: '⚖️ Regulatory Auditor',
            cost_analyzer: '💰 Cost Analyst',
        };
        return map[agent] || agent;
    };

    const scoreColor = analysis.risk_score! >= 70 ? 'critical' : analysis.risk_score! >= 50 ? 'high' : analysis.risk_score! >= 30 ? 'medium' : 'low';
    const recommendation = analysis.risk_score! >= 70 ? 'Do Not Bid' : analysis.risk_score! >= 50 ? 'Bid with Caution' : 'Bid';
    const recIcon = analysis.risk_score! >= 70 ? '🚫' : analysis.risk_score! >= 50 ? '⚠️' : '✅';

    return (
        <>
            <div className="content-header">
                <h1>📋 Analysis Report</h1>
                <div className="header-actions">
                    <Link href="/dashboard/analysis" className="btn btn-secondary btn-sm">← All Reports</Link>
                </div>
            </div>

            <div className="content-body">
                {/* Summary Card */}
                <div className="glass-card" style={{ padding: 24, marginBottom: 24 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20 }}>
                        <div style={{ flex: 1, minWidth: 280 }}>
                            <h2 style={{ fontSize: '1.1rem', marginBottom: 12 }}>Executive Summary</h2>
                            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, fontSize: '0.9rem' }}>
                                {analysis.summary}
                            </p>
                            {analysis.processing_time && (
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: 8 }}>
                                    ⏱ Processed in {analysis.processing_time.toFixed(1)}s
                                </p>
                            )}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, minWidth: 160 }}>
                            <div className={`risk-score risk-${scoreColor}`}>
                                <div className="score-value">{Math.round(analysis.risk_score!)}</div>
                                <div className="score-label">Risk Score</div>
                            </div>
                            <div className={`badge badge-${scoreColor}`} style={{ fontSize: '0.85rem', padding: '6px 14px' }}>
                                {recIcon} {recommendation}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats */}
                <div className="stats-grid" style={{ marginBottom: 24 }}>
                    <div className="glass-card stat-card">
                        <div className="stat-header"><div><div className="stat-value">{findings.length}</div><div className="stat-label">Total Findings</div></div><div className="stat-icon purple">📊</div></div>
                    </div>
                    <div className="glass-card stat-card">
                        <div className="stat-header"><div><div className="stat-value">{analysis.critical_count}</div><div className="stat-label">Critical</div></div><div className="stat-icon red">🔴</div></div>
                    </div>
                    <div className="glass-card stat-card">
                        <div className="stat-header"><div><div className="stat-value">{analysis.high_count}</div><div className="stat-label">High</div></div><div className="stat-icon orange">🟠</div></div>
                    </div>
                    <div className="glass-card stat-card">
                        <div className="stat-header"><div><div className="stat-value">{analysis.medium_count + analysis.low_count}</div><div className="stat-label">Medium & Low</div></div><div className="stat-icon blue">🟡</div></div>
                    </div>
                </div>

                {/* Filters */}
                <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
                    {['all', 'critical', 'high', 'medium', 'low'].map((f) => (
                        <button key={f} className={`btn btn-sm ${activeFilter === f ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setActiveFilter(f)}>
                            {f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
                        </button>
                    ))}
                </div>

                {/* Findings */}
                <div className="findings-list">
                    {filtered.map((f) => (
                        <div key={f.id} className={`glass-card finding-card finding-${f.severity}`}>
                            <div className="finding-header">
                                <span className={`badge badge-${f.severity}`}>● {f.severity.toUpperCase()}</span>
                                <span className="finding-title">{f.title}</span>
                            </div>
                            <div className="finding-description">{f.description}</div>
                            {f.recommendation && (
                                <div style={{ background: 'rgba(99,102,241,0.05)', borderRadius: 8, padding: '10px 14px', margin: '10px 0', fontSize: '0.85rem' }}>
                                    💡 <strong>Recommendation:</strong> {f.recommendation}
                                </div>
                            )}
                            <div className="finding-footer">
                                <span className="tag">📍 {f.location || 'Not specified'}</span>
                                <span className="tag">🤖 {agentName(f.agent)}</span>
                                <span className="tag">📂 {f.category}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}
