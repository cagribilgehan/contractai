'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { projectsApi, analysisApi, type Project, type Analysis } from '@/lib/api';

/* ── Mock fallback data (used when backend is offline) ── */
const MOCK_STATS = { projects: 3, documents: 12, analyses: 8, criticals: 5 };

const MOCK_ANALYSES: Partial<Analysis>[] = [
    { id: 'demo', project_id: '1', status: 'completed', risk_score: 78, findings_count: 14, critical_count: 3, summary: 'Dubai Metro Extension — Line 3', created_at: '2025-02-14' },
    { id: '2', project_id: '2', status: 'completed', risk_score: 45, findings_count: 8, critical_count: 1, summary: 'Doha Stadium Renovation', created_at: '2025-02-13' },
    { id: '3', project_id: '3', status: 'completed', risk_score: 62, findings_count: 11, critical_count: 2, summary: 'London Crossrail Station Fit-Out', created_at: '2025-02-12' },
];

const MOCK_FINDINGS = [
    { severity: 'CRITICAL', title: 'Hidden Currency Risk — USD-Based Price Adjustment', description: 'Clause 13.8 specifies price adjustments calculated in USD while the contract value is in AED. Currency fluctuation risk fully borne by Contractor.', project: 'Dubai Metro Extension — Line 3', agent: 'Risk Detector' },
    { severity: 'HIGH', title: 'BOQ-Drawing Discrepancy — Concrete Volume', description: 'BOQ states 12,500m³ concrete, but structural drawings calculation yields 14,375m³. 15% shortfall risk.', project: 'Dubai Metro Extension — Line 3', agent: 'Consistency Checker' },
    { severity: 'CRITICAL', title: 'Seismic Code Non-Compliance — Concrete Grade', description: 'Specifications require C30 concrete for load-bearing elements, but local seismic code mandates minimum C40 for high-risk zones.', project: 'Doha Stadium Renovation', agent: 'Regulatory Auditor' },
    { severity: 'MEDIUM', title: 'Below-Market Unit Price — Reinforcement Steel', description: 'Stated rebar unit price ($645/ton) is 20% below current market rates. Underpriced bid risk.', project: 'London Crossrail Station Fit-Out', agent: 'Cost Analyst' },
];

export default function DashboardPage() {
    const [projects, setProjects] = useState<Project[]>([]);
    const [analyses, setAnalyses] = useState<Partial<Analysis>[]>(MOCK_ANALYSES);
    const [stats, setStats] = useState(MOCK_STATS);
    const [backendOnline, setBackendOnline] = useState(false);

    useEffect(() => {
        (async () => {
            try {
                const pList = await projectsApi.list();
                setProjects(pList);
                setBackendOnline(true);

                const totalDocs = pList.reduce((s, p) => s + p.document_count, 0);
                const totalAnalyses = pList.reduce((s, p) => s + p.analysis_count, 0);

                // Fetch analyses from all projects
                const allAnalyses: Analysis[] = [];
                for (const p of pList.slice(0, 5)) {
                    try {
                        const aList = await analysisApi.listByProject(p.id);
                        allAnalyses.push(...aList);
                    } catch { /* skip */ }
                }
                allAnalyses.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

                const criticals = allAnalyses.reduce((s, a) => s + a.critical_count, 0);
                setStats({ projects: pList.length, documents: totalDocs, analyses: totalAnalyses, criticals });
                if (allAnalyses.length > 0) setAnalyses(allAnalyses);
            } catch {
                // Backend offline — use mock data
                setBackendOnline(false);
            }
        })();
    }, []);

    const statCards = [
        { icon: '🏗️', label: 'Active Projects', value: String(stats.projects), iconClass: 'purple' },
        { icon: '📄', label: 'Uploaded Documents', value: String(stats.documents), iconClass: 'blue' },
        { icon: '✅', label: 'Completed Analyses', value: String(stats.analyses), iconClass: 'teal' },
        { icon: '⚠️', label: 'Critical Findings', value: String(stats.criticals), iconClass: 'red' },
    ];

    const sevColor = (s: string) => s === 'CRITICAL' || s === 'critical' ? 'critical' : s === 'HIGH' || s === 'high' ? 'high' : s === 'MEDIUM' || s === 'medium' ? 'medium' : 'low';

    const scoreSeverity = (s: number) => s >= 70 ? 'Critical' : s >= 50 ? 'High' : s >= 30 ? 'Medium' : 'Low';

    return (
        <>
            <div className="content-header">
                <h1>📊 Dashboard</h1>
                <div className="header-actions">
                    {!backendOnline && <span className="badge badge-medium" style={{ marginRight: 8 }}>⚡ Demo Mode</span>}
                    <Link href="/dashboard/upload" className="btn btn-primary btn-sm">📄 Upload Document</Link>
                </div>
            </div>

            <div className="content-body">
                {/* Stats */}
                <div className="stats-grid">
                    {statCards.map((s) => (
                        <div key={s.label} className="glass-card stat-card">
                            <div className="stat-header">
                                <div>
                                    <div className="stat-value">{s.value}</div>
                                    <div className="stat-label">{s.label}</div>
                                </div>
                                <div className={`stat-icon ${s.iconClass}`}>{s.icon}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Recent Analyses */}
                <h2 style={{ fontSize: '1.1rem', marginBottom: 16 }}>Recent Analyses</h2>
                <div className="findings-list" style={{ marginBottom: 32 }}>
                    {analyses.slice(0, 5).map((a) => (
                        <Link key={a.id} href={`/dashboard/analysis/${a.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                            <div className="glass-card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                                    <div style={{ width: 40, height: 40, background: 'var(--bg-input)', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>🔍</div>
                                    <div>
                                        <div style={{ fontWeight: 600 }}>{a.summary || `Analysis ${a.id?.slice(0, 8)}`}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                            {new Date(a.created_at!).toLocaleDateString()} · {a.findings_count} findings · {a.critical_count} critical
                                        </div>
                                    </div>
                                </div>
                                <div className={`badge badge-${sevColor(scoreSeverity(a.risk_score || 0).toUpperCase())}`}>
                                    ● {Math.round(a.risk_score || 0)}/100 — {scoreSeverity(a.risk_score || 0)}
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>

                {/* Critical Findings */}
                <h2 style={{ fontSize: '1.1rem', marginBottom: 16 }}>Recent Critical Findings</h2>
                <div className="findings-list">
                    {MOCK_FINDINGS.map((f, i) => (
                        <div key={i} className={`glass-card finding-card finding-${sevColor(f.severity)}`}>
                            <div className="finding-header">
                                <span className={`badge badge-${sevColor(f.severity)}`}>● {f.severity}</span>
                                <span className="finding-title">{f.title}</span>
                            </div>
                            <div className="finding-description">{f.description}</div>
                            <div className="finding-footer">
                                <span className="tag">🏗️ {f.project}</span>
                                <span className="tag">🤖 {f.agent}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}
