'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { projectsApi, type Project } from '@/lib/api';

const MOCK_PROJECTS: Partial<Project>[] = [
    { id: '1', name: 'Dubai Metro Extension — Line 3', client: 'Roads & Transport Authority (RTA)', status: 'active', document_count: 4, analysis_count: 3, created_at: '2025-02-14T00:00:00Z' },
    { id: '2', name: 'Doha Stadium Renovation', client: 'Qatar Supreme Committee', status: 'active', document_count: 3, analysis_count: 2, created_at: '2025-02-13T00:00:00Z' },
    { id: '3', name: 'London Crossrail Station Fit-Out', client: 'Crossrail Ltd', status: 'active', document_count: 5, analysis_count: 3, created_at: '2025-02-12T00:00:00Z' },
];

export default function ProjectsPage() {
    const [projects, setProjects] = useState<Partial<Project>[]>(MOCK_PROJECTS);
    const [backendOnline, setBackendOnline] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [newProject, setNewProject] = useState({ name: '', client: '', description: '' });
    const [creating, setCreating] = useState(false);

    useEffect(() => {
        (async () => {
            try {
                const list = await projectsApi.list();
                if (list.length > 0) setProjects(list);
                setBackendOnline(true);
            } catch { setBackendOnline(false); }
        })();
    }, []);

    const handleCreate = async () => {
        if (!newProject.name.trim()) return;
        setCreating(true);
        try {
            if (backendOnline) {
                const created = await projectsApi.create(newProject);
                setProjects((prev) => [created, ...prev]);
            } else {
                setProjects((prev) => [{ id: String(Date.now()), ...newProject, status: 'active', document_count: 0, analysis_count: 0, created_at: new Date().toISOString() }, ...prev]);
            }
            setShowModal(false);
            setNewProject({ name: '', client: '', description: '' });
        } catch { /* ignore */ }
        setCreating(false);
    };

    return (
        <>
            <div className="content-header">
                <h1>🏗️ Projects</h1>
                <div className="header-actions">
                    {!backendOnline && <span className="badge badge-medium" style={{ marginRight: 8 }}>⚡ Demo Mode</span>}
                    <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>+ New Project</button>
                </div>
            </div>

            <div className="content-body">
                <div className="grid grid-3 gap-lg">
                    {projects.map((p) => (
                        <div key={p.id} className="glass-card project-card">
                            <div className="project-header">
                                <div>
                                    <div className="project-name">{p.name}</div>
                                    <div className="project-client">{p.client || 'No client specified'}</div>
                                </div>
                                <span className={`badge badge-${p.status === 'active' ? 'low' : 'medium'}`}>{p.status}</span>
                            </div>
                            <div className="project-stats">
                                <div className="project-stat"><strong>{p.document_count || 0}</strong> docs</div>
                                <div className="project-stat"><strong>{p.analysis_count || 0}</strong> analyses</div>
                                <div className="project-stat">Created: {new Date(p.created_at!).toLocaleDateString()}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h2>Create New Project</h2>
                        <div className="form-group" style={{ marginBottom: 16 }}>
                            <label>Project Name</label>
                            <input className="input" placeholder="e.g., Dubai Mall Expansion" value={newProject.name} onChange={(e) => setNewProject({ ...newProject, name: e.target.value })} />
                        </div>
                        <div className="form-group" style={{ marginBottom: 16 }}>
                            <label>Client / Employer</label>
                            <input className="input" placeholder="e.g., Emaar Properties" value={newProject.client} onChange={(e) => setNewProject({ ...newProject, client: e.target.value })} />
                        </div>
                        <div className="form-group" style={{ marginBottom: 16 }}>
                            <label>Description</label>
                            <input className="input" placeholder="Brief project description" value={newProject.description} onChange={(e) => setNewProject({ ...newProject, description: e.target.value })} />
                        </div>
                        <div className="modal-actions">
                            <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                            <button className="btn btn-primary" onClick={handleCreate} disabled={creating}>
                                {creating ? 'Creating...' : 'Create Project'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
