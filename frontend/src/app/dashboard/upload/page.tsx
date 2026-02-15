'use client';

import Link from 'next/link';
import { useState, useCallback } from 'react';
import { projectsApi, documentsApi, analysisApi, healthApi } from '@/lib/api';

export default function UploadPage() {
    const [files, setFiles] = useState<File[]>([]);
    const [projectName, setProjectName] = useState('');
    const [analyzing, setAnalyzing] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);
    const [uploadedDocs, setUploadedDocs] = useState<string[]>([]);
    const [analysisId, setAnalysisId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [backendOnline, setBackendOnline] = useState<boolean | null>(null);

    const analysisSteps = [
        { label: 'Creating project...', icon: '📁' },
        { label: 'Uploading PDF documents...', icon: '📄' },
        { label: 'Parsing & generating embeddings...', icon: '🧠' },
        { label: 'Risk Detection Agent analyzing...', icon: '🔍' },
        { label: 'Consistency Checker processing...', icon: '📐' },
        { label: 'Regulatory Auditor scanning...', icon: '⚖️' },
        { label: 'Cost Analyst evaluating...', icon: '💰' },
        { label: 'Synthesizing final report...', icon: '📊' },
    ];

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setFiles((prev) => [...prev, ...Array.from(e.target.files!)]);
            setError(null);
        }
    };

    const removeFile = (index: number) => {
        setFiles((prev) => prev.filter((_, i) => i !== index));
    };

    const formatSize = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

    const startAnalysis = useCallback(async () => {
        if (!projectName.trim()) {
            setError('Please enter a project name');
            return;
        }
        if (files.length === 0) {
            setError('Please upload at least one PDF file');
            return;
        }

        setError(null);
        setAnalyzing(true);
        setCurrentStep(0);

        // Check if backend is online
        const isOnline = await healthApi.check();
        setBackendOnline(isOnline);

        if (!isOnline) {
            // Demo mode — animate through steps
            let step = 0;
            const interval = setInterval(() => {
                step++;
                if (step >= analysisSteps.length - 1) {
                    clearInterval(interval);
                    setCurrentStep(analysisSteps.length - 1);
                    setAnalysisId('demo');
                } else {
                    setCurrentStep(step);
                }
            }, 1500);
            return;
        }

        try {
            // Step 1: Create project
            setCurrentStep(0);
            const project = await projectsApi.create({
                name: projectName,
                description: `Analysis of ${files.length} document(s)`,
            });

            // Step 2: Upload documents
            setCurrentStep(1);
            const docIds: string[] = [];
            for (const file of files) {
                const doc = await documentsApi.upload(project.id, file);
                docIds.push(doc.id);
            }
            setUploadedDocs(docIds);

            // Step 3: Trigger analysis (steps 2-7 are handled by backend)
            setCurrentStep(2);

            // Animate remaining steps while analysis runs
            const stepInterval = setInterval(() => {
                setCurrentStep((prev) => {
                    if (prev >= analysisSteps.length - 2) {
                        clearInterval(stepInterval);
                        return prev;
                    }
                    return prev + 1;
                });
            }, 3000);

            const result = await analysisApi.trigger(project.id, docIds);

            clearInterval(stepInterval);
            setCurrentStep(analysisSteps.length - 1);
            setAnalysisId(result.id);
        } catch (e: any) {
            setError(e.message || 'Analysis failed. Please check the backend.');
            setAnalyzing(false);
        }
    }, [projectName, files, analysisSteps.length]);

    return (
        <>
            <div className="content-header">
                <h1>📁 Upload Documents</h1>
                <div className="header-actions">
                    <Link href="/dashboard" className="btn btn-secondary btn-sm">← Dashboard</Link>
                </div>
            </div>

            <div className="content-body">
                {error && (
                    <div className="glass-card" style={{ padding: '12px 20px', marginBottom: 20, borderLeft: '4px solid var(--severity-critical)', background: 'rgba(239,68,68,0.05)' }}>
                        ⚠️ {error}
                    </div>
                )}

                {/* Project Name */}
                <div className="glass-card" style={{ padding: 24, marginBottom: 24 }}>
                    <div className="form-group">
                        <label>Project Name</label>
                        <input
                            className="input"
                            placeholder="e.g., Dubai Metro Extension — Line 3"
                            value={projectName}
                            onChange={(e) => setProjectName(e.target.value)}
                            disabled={analyzing}
                        />
                    </div>
                </div>

                {/* Upload Zone */}
                {!analyzing && (
                    <div className="upload-zone" style={{ marginBottom: 24 }}>
                        <div className="upload-icon">📁</div>
                        <h3>Drag & Drop Your PDF Files</h3>
                        <p>or click to browse — Conditions of Contract, BOQ, Specifications, Drawings</p>
                        <p style={{ marginTop: 4 }}>Max 100MB · PDF only</p>
                        <input type="file" accept=".pdf" multiple onChange={handleFileChange} />
                    </div>
                )}

                {/* File List */}
                {files.length > 0 && !analyzing && (
                    <div style={{ marginBottom: 24 }}>
                        <h3 style={{ fontSize: '1rem', marginBottom: 12 }}>Uploaded Files ({files.length})</h3>
                        <div className="doc-list">
                            {files.map((f, i) => (
                                <div key={i} className="glass-card doc-item">
                                    <div className="doc-icon">📄</div>
                                    <div className="doc-info">
                                        <div className="doc-name">{f.name}</div>
                                        <div className="doc-meta">{formatSize(f.size)}</div>
                                    </div>
                                    <div className="doc-status" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <span className="badge badge-low">● Ready</span>
                                        <button onClick={() => removeFile(i)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1rem' }}>✕</button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <button className="btn btn-primary" style={{ marginTop: 20, width: '100%' }} onClick={startAnalysis}>
                            🚀 Start Analysis
                        </button>
                    </div>
                )}

                {/* Analysis Progress */}
                {analyzing && (
                    <div className="glass-card analysis-progress">
                        <h3 style={{ marginBottom: 8 }}>🤖 AI Agents Working...</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                            Analyzing {files.length} document(s) with 4 specialized agents
                            {backendOnline === false && <span style={{ marginLeft: 8 }} className="badge badge-medium">Demo Mode</span>}
                        </p>

                        <div className="progress-bar">
                            <div className="progress-fill" style={{ width: `${((currentStep + 1) / analysisSteps.length) * 100}%` }} />
                        </div>

                        <div style={{ textAlign: 'left' }}>
                            {analysisSteps.map((step, i) => (
                                <div key={i} className="progress-step">
                                    <div className={`step-icon ${i < currentStep ? 'done' : i === currentStep ? 'active' : 'pending'}`}>
                                        {i < currentStep ? '✓' : step.icon}
                                    </div>
                                    <span style={{ color: i <= currentStep ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                                        {step.label}
                                    </span>
                                </div>
                            ))}
                        </div>

                        {analysisId && (
                            <Link href={`/dashboard/analysis/${analysisId}`} className="btn btn-primary" style={{ marginTop: 24 }}>
                                📋 View Report
                            </Link>
                        )}
                    </div>
                )}
            </div>
        </>
    );
}
