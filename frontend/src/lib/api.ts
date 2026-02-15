/**
 * ContractAI API Client
 * Connects to the FastAPI backend at localhost:8000
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

/** ─── Types ──────────────────────────────────────────────── */

export interface Project {
    id: string;
    name: string;
    description?: string;
    client?: string;
    location?: string;
    budget_estimate?: number;
    status: string;
    created_at: string;
    updated_at: string;
    document_count: number;
    analysis_count: number;
}

export interface ProjectCreate {
    name: string;
    description?: string;
    client?: string;
    location?: string;
    budget_estimate?: number;
}

export interface Document {
    id: string;
    project_id: string;
    filename: string;
    original_name: string;
    file_size: number;
    page_count?: number;
    doc_type: string;
    status: string;
    created_at: string;
}

export interface Finding {
    id: string;
    agent: string;
    severity: string;
    title: string;
    description: string;
    location: string;
    recommendation: string;
    category: string;
}

export interface Analysis {
    id: string;
    project_id: string;
    status: string;
    risk_score?: number;
    findings_count: number;
    critical_count: number;
    high_count: number;
    medium_count: number;
    low_count: number;
    findings?: Finding[];
    summary?: string;
    processing_time?: number;
    created_at: string;
    completed_at?: string;
}

/** ─── Generic Fetch Helper ────────────────────────────── */

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
    const res = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers: {
            ...(options?.headers || {}),
            ...(options?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
        },
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: res.statusText }));
        throw new Error(err.detail || `API error: ${res.status}`);
    }

    return res.json();
}

/** ─── Projects ────────────────────────────────────────── */

export const projectsApi = {
    list: () => apiFetch<Project[]>('/projects/'),

    get: (id: string) => apiFetch<Project>(`/projects/${id}`),

    create: (data: ProjectCreate) =>
        apiFetch<Project>('/projects/', {
            method: 'POST',
            body: JSON.stringify(data),
        }),

    delete: (id: string) =>
        apiFetch<{ message: string; id: string }>(`/projects/${id}`, {
            method: 'DELETE',
        }),
};

/** ─── Documents ───────────────────────────────────────── */

export const documentsApi = {
    upload: async (projectId: string, file: File, docType = 'specification') => {
        const form = new FormData();
        form.append('project_id', projectId);
        form.append('doc_type', docType);
        form.append('file', file);

        return apiFetch<Document>('/documents/upload', {
            method: 'POST',
            body: form,
        });
    },

    listByProject: (projectId: string) =>
        apiFetch<Document[]>(`/documents/project/${projectId}`),

    delete: (id: string) =>
        apiFetch<{ message: string; id: string }>(`/documents/${id}`, {
            method: 'DELETE',
        }),
};

/** ─── Analysis ────────────────────────────────────────── */

export const analysisApi = {
    trigger: (projectId: string, documentIds?: string[]) =>
        apiFetch<Analysis>('/analysis/trigger', {
            method: 'POST',
            body: JSON.stringify({
                project_id: projectId,
                document_ids: documentIds,
            }),
        }),

    get: (analysisId: string) => apiFetch<Analysis>(`/analysis/${analysisId}`),

    listByProject: (projectId: string) =>
        apiFetch<Analysis[]>(`/analysis/project/${projectId}`),
};

/** ─── Health ──────────────────────────────────────────── */

export const healthApi = {
    check: async (): Promise<boolean> => {
        try {
            const baseUrl = API_BASE.replace('/api/v1', '');
            const res = await fetch(`${baseUrl}/health`);
            return res.ok;
        } catch {
            return false;
        }
    },
};
