import { writable } from 'svelte/store';

// Retrieve token from local storage if it exists
const storedToken = localStorage.getItem('token');

export const authStore = writable({
    token: storedToken || null,
    isAuthenticated: !!storedToken,
    user: null
});

// Sync token to local storage when it changes
authStore.subscribe(val => {
    if (val.token) {
        localStorage.setItem('token', val.token);
    } else {
        localStorage.removeItem('token');
    }
});

// Currently selected workspace and checklist
export const workspaceStore = writable({
    activeWorkspaceId: localStorage.getItem('workspaceId') || null,
    selectedChecklist: null // holds the { id, title } of the checklist being viewed
});

workspaceStore.subscribe(val => {
    if (val.activeWorkspaceId) {
        localStorage.setItem('workspaceId', val.activeWorkspaceId);
    } else {
        localStorage.removeItem('workspaceId');
    }
});
