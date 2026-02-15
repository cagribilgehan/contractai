'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { projectsApi, analysisApi, type Analysis, type Project } from '@/lib/api';

const MOCK_ANALYSES = [
    { id: 'demo', name: 'Dubai Metro Extension — Line 3', date: '2025-02-14', docs: 4, findings: 14, score: 78, status: 'completed' },
    { id: '2', name: 'Doha Stadium Renovation', date: '2025-02-13', docs: 3, findings: 8, score: 45, status: 'completed' },
    { id: '3', name: 'London Crossrail Station Fit-Out', date: '2025-02-12', docs: 5, findings: 11, score: 62, status: 'completed' },
    { id: '4', name: 'Riyadh NEOM Infrastructure Pkg 7', date: '2025-02-11', docs: 6, findings: 19, score: 91, status: 'completed' },
];

interface DisplayAnalysis {
    id: string;
    name: string;
    date: string;
    docs: number;
    findings: number;
    score: number;
    status: string;
}

export default function AnalysisListPage() {
    const [analyses, setAnalyses] = useState<DisplayAnalysis[]>(MOCK_ANALYSES);
    const [backendOnline, setBackendOnline] = useState(false);

    useEffect(() => {
        (async () => {
            try {
                const projects = await projectsApi.list();
                const allAnalyses: DisplayAnalysis[] = [];

                for (const p of projects) {
                    try {
                        const aList = await analysisApi.listByProject(p.id);
                        for (const a of aList) {
                            allAnalyses.push({
                                id: a.id,
                                name: a.summary || p.name,
                                date: a.created_at,
                                docs: p.document_count,
                                findings: a.findings_count,
                                score: a.risk_score || 0,
                                status: a.status,
                            });
                        }
                    } catch { /* skip */ }
                }

                if (allAnalyses.length > 0) {
                    allAnalyses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                    setAnalyses(allAnalyses);
                }
                setBackendOnline(true);
            } catch { setBackendOnline(false); }
        })();
    }, []);

    const scoreColor = (s: number) => s >= 70 ? 'critical' : s >= 50 ? 'high' : s >= 30 ? 'medium' : 'low';

    return (
        <>
            <div className="content-header">
                <h1>🔍 Analysis Reports</h1>
                <div className="header-actions">
                    {!backendOnline && <span className="badge badge-medium" style={{ marginRight: 8 }}>⚡ Demo Mode</span>}
                    <Link href="/dashboard/upload" className="btn btn-primary btn-sm">+ New Analysis</Link>
                </div>
            </div>

            <div className="content-body">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>Project / Contract</th>
                            <th>Date</th>
                            <th>Docs</th>
                            <th>Findings</th>
                            <th>Risk Score</th>
                            <th>Status</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>
                        {analyses.map((a) => (
                            <tr key={a.id}>
                                <td><span style={{ fontWeight: 600 }}>{a.name}</span></td>
                                <td>{new Date(a.date).toLocaleDateString()}</td>
                                <td>{a.docs}</td>
                                <td>{a.findings}</td>
                                <td><span className={`badge badge-${scoreColor(a.score)}`}>● {Math.round(a.score)}/100</span></td>
                                <td><span className={`badge badge-${a.status === 'completed' ? 'low' : a.status === 'running' ? 'medium' : 'critical'}`}>{a.status}</span></td>
                                <td>
                                    <Link href={`/dashboard/analysis/${a.id}`} className="btn btn-secondary btn-sm">View</Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}
