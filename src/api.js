import { get } from 'svelte/store';
import { authStore } from './store.js';

const API_BASE = 'http://localhost:8080';

export async function apiFetch(endpoint, options = {}) {
    const { token } = get(authStore);
    
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers
    });

    if (response.status === 401) {
        // Token might be expired or invalid
        authStore.update(s => ({ ...s, token: null, isAuthenticated: false, user: null }));
        throw new Error('Unauthorized');
    }

    // Try to parse JSON, if it fails return text or null
    let data;
    try {
        data = await response.json();
    } catch {
        data = null; // No JSON body
    }

    if (!response.ok) {
        throw new Error((data && data.message) || response.statusText);
    }

    return data;
}

export const api = {
    // Auth
    login: (name, password) => apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ name, password })
    }),
    register: (name, password) => apiFetch('/api/user', {
        method: 'POST',
        body: JSON.stringify({ name, password })
    }),
    
    // User
    getCurrentUser: () => apiFetch('/api/user'),

    // Workspaces
    createWorkspace: () => apiFetch('/api/workspace', { method: 'POST' }),
    joinWorkspace: (join_code) => apiFetch('/api/workspace/join', {
        method: 'POST',
        body: JSON.stringify({ join_code })
    }),
    getWorkspace: (id) => apiFetch(`/api/workspace/${id}`),
    getMyWorkspaces: () => apiFetch('/api/workspace/my-workspaces'),

    // Checklists
    getChecklists: (workspace_id) => apiFetch(`/api/checklists?workspaceId=${workspace_id}`),
    createChecklist: (title, workspace_id) => apiFetch('/api/checklists', {
        method: 'POST',
        body: JSON.stringify({ title, workspace_id })
    }),
    deleteChecklist: (title, workspace_id, checklist_id) => apiFetch('/api/checklists', {
        method: 'DELETE',
        body: JSON.stringify({ title, workspace_id, checklist_id })
    }),

    // Checklist Items
    getItems: (checklistId) => apiFetch(`/api/checklist-items/checklist/${checklistId}`),
    createItem: (checklist_id, content) => apiFetch('/api/checklist-items', {
        method: 'POST',
        body: JSON.stringify({ checklist_id, content, checked: false })
    }),
    toggleItem: (itemId) => apiFetch(`/api/checklist-items/${itemId}/toggle`, { method: 'PUT' }),
    deleteItem: (checklistId, itemId) => apiFetch(`/api/checklist-items/checklist/${checklistId}/${itemId}`, { method: 'DELETE' })
};
