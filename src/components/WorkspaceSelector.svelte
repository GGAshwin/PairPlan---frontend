<script>
    import { onMount } from 'svelte';
    import { api } from '../api.js';
    import { workspaceStore } from '../store.js';

    let joinCode = '';
    let loading = false;
    let error = '';
    let workspaces = [];

    async function loadWorkspaces() {
        loading = true;
        try {
            workspaces = await api.getMyWorkspaces();
        } catch (err) {
            error = "Failed to load workspaces: " + err.message;
        } finally {
            loading = false;
        }
    }

    async function handleCreateWorkspace() {
        loading = true;
        error = '';
        try {
            await api.createWorkspace();
            await loadWorkspaces(); // Reload list
        } catch (err) {
            error = err.message;
        } finally {
            loading = false;
        }
    }

    async function handleJoinWorkspace() {
        if (!joinCode) return;
        loading = true;
        error = '';
        try {
            await api.joinWorkspace(joinCode);
            joinCode = '';
            await loadWorkspaces(); // Reload list
        } catch (err) {
            error = err.message;
        } finally {
            loading = false;
        }
    }

    function openWorkspace(id) {
        workspaceStore.update(s => ({ ...s, activeWorkspaceId: id }));
    }

    onMount(() => {
        loadWorkspaces();
    });
</script>

<div class="workspace-hub">
    <h2>Workspace Hub</h2>
    <p class="subtitle">Select a workspace to view its checklists, or join a new one.</p>

    {#if error}
        <div class="error-msg">{error}</div>
    {/if}

    <div class="my-workspaces">
        {#if loading && workspaces.length === 0}
            <p>Loading workspaces...</p>
        {:else if workspaces.length === 0}
            <p>You haven't joined any workspaces yet.</p>
        {:else}
            <div class="workspace-grid">
                {#each workspaces as ws}
                    <div class="workspace-card glass-panel" on:click={() => openWorkspace(ws.id)}>
                        <h3>{ws.name}</h3>
                        <p class="meta">Joined: {new Date(ws.created_at).toLocaleDateString()}</p>
                    </div>
                {/each}
            </div>
        {/if}
    </div>

    <div class="actions">
        <div class="action-card glass-panel">
            <h3>Create New Workspace</h3>
            <p>Start a brand new workspace for your personal tasks or to invite others.</p>
            <button on:click={handleCreateWorkspace} disabled={loading}>Create Workspace</button>
        </div>

        <div class="action-card glass-panel">
            <h3>Join Existing</h3>
            <p>Have a join code from a friend or colleague? Enter it below.</p>
            <div class="input-group">
                <input type="text" bind:value={joinCode} placeholder="Enter join code" />
                <button on:click={handleJoinWorkspace} disabled={loading || !joinCode}>Join</button>
            </div>
        </div>
    </div>
</div>

<style>
    .workspace-hub {
        padding: 2rem;
        max-width: 1000px;
        margin: 0 auto;
    }

    h2 {
        color: var(--color-primary);
        margin-bottom: 0.5rem;
    }

    .subtitle {
        color: var(--color-text-muted);
        margin-bottom: 2rem;
    }

    .workspace-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
        gap: 1.5rem;
        margin-bottom: 3rem;
    }

    .workspace-card {
        padding: 1.5rem;
        cursor: pointer;
        transition: transform 0.2s, box-shadow 0.2s;
    }

    .workspace-card:hover {
        transform: translateY(-5px);
        box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
        border-color: var(--color-primary);
    }

    .workspace-card h3 {
        margin-bottom: 0.5rem;
        color: var(--color-text);
    }

    .meta {
        font-size: 0.8rem;
        color: var(--color-text-muted);
    }

    .actions {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 2rem;
    }

    .action-card {
        padding: 2rem;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 1rem;
    }

    .action-card h3 {
        color: var(--color-secondary);
    }

    .action-card p {
        font-size: 0.9rem;
        color: var(--color-text-muted);
    }

    .input-group {
        display: flex;
        gap: 0.5rem;
    }

    .input-group input {
        flex: 1;
    }

    .error-msg {
        color: var(--color-danger);
        margin-bottom: 1rem;
    }

    @media (max-width: 768px) {
        .actions {
            grid-template-columns: 1fr;
        }
    }
</style>
