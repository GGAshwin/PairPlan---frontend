<script>
    import { onMount } from 'svelte';
    import { api } from '../api.js';
    import { workspaceStore } from '../store.js';
    import { navigate } from 'svelte-routing';

    let checklists = [];
    let loading = true;
    let error = '';
    let newTitle = '';
    let creating = false;
    let workspaceDetails = null;

    async function loadWorkspace() {
        try {
            workspaceDetails = await api.getWorkspace($workspaceStore.activeWorkspaceId);
        } catch (err) {
            console.error("Failed to fetch workspace details", err);
        }
    }

    async function loadChecklists() {
        loading = true;
        error = '';
        try {
            checklists = await api.getChecklists($workspaceStore.activeWorkspaceId);
        } catch (err) {
            error = err.message;
        } finally {
            loading = false;
        }
    }

    async function handleCreate() {
        if (!newTitle) return;
        creating = true;
        try {
            const res = await api.createChecklist(newTitle, $workspaceStore.activeWorkspaceId);
            checklists = [...checklists, res];
            newTitle = '';
        } catch (err) {
            error = err.message;
        } finally {
            creating = false;
        }
    }

    function viewDetails(list) {
        const id = list.id || list.checklist_id || list.checklistId;
        // Optionally pass the checklist data via history state
        navigate(`/checklist/${id}`, { state: { checklist: list } });
    }

    onMount(() => {
        if ($workspaceStore.activeWorkspaceId) {
            loadChecklists();
            loadWorkspace();
        }
    });
</script>

<div class="checklist-dashboard">
    <div class="header glass-panel">
        <div class="title-section">
            <h2>Your Checklists</h2>
            <p>Workspace ID: <span>{$workspaceStore.activeWorkspaceId}</span></p>
            {#if workspaceDetails}
                <div class="join-code-badge">
                    Join Code: <strong>{workspaceDetails.join_code}</strong>
                </div>
            {/if}
        </div>
        
        <form class="create-form" on:submit|preventDefault={handleCreate}>
            <input type="text" bind:value={newTitle} placeholder="New checklist title..." required />
            <button type="submit" disabled={creating}>+ Create</button>
        </form>
    </div>

    {#if error}
        <div class="error-msg">{error}</div>
    {/if}

    {#if loading}
        <div class="loading">Loading checklists...</div>
    {:else if checklists.length === 0}
        <div class="empty-state glass-panel">
            <p>No checklists found in this workspace.</p>
            <p class="sub">Create one above to get started!</p>
        </div>
    {:else}
        <div class="grid">
            {#each checklists as list}
                <div class="card glass-panel">
                    <h3>{list.title}</h3>
                    <div class="meta">
                        Created: {new Date(list.createdAt || Date.now()).toLocaleDateString()}
                    </div>
                    <div class="stats">
                        {list.items ? list.items.length : 0} items
                    </div>
                    <button class="view-btn" on:click={() => viewDetails(list)}>
                        View Details
                    </button>
                </div>
            {/each}
        </div>
    {/if}
</div>

<style>
    .header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1.5rem 2rem;
        margin-bottom: 2rem;
    }

    .title-section h2 {
        color: var(--color-primary);
        margin-bottom: 0.2rem;
    }

    .title-section p {
        font-size: 0.8rem;
        color: var(--color-text-muted);
    }
    
    .title-section span {
        font-family: monospace;
        color: var(--color-secondary);
    }

    .join-code-badge {
        display: inline-block;
        margin-top: 0.5rem;
        background-color: var(--color-surface);
        padding: 0.3rem 0.8rem;
        border-radius: 20px;
        font-size: 0.85rem;
        color: var(--color-text);
        border: 1px solid var(--color-primary);
    }
    
    .join-code-badge strong {
        color: var(--color-primary);
        font-family: monospace;
        font-size: 1rem;
        letter-spacing: 1px;
    }

    .create-form {
        display: flex;
        gap: 0.5rem;
    }

    .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.5rem;
    }

    .card {
        padding: 1.5rem;
        display: flex;
        flex-direction: column;
        gap: 1rem;
        transition: transform 0.2s;
    }

    .card:hover {
        transform: translateY(-4px);
        border-color: var(--color-primary);
    }

    .card h3 {
        color: var(--color-text);
        font-size: 1.2rem;
    }

    .meta {
        font-size: 0.8rem;
        color: var(--color-text-muted);
    }

    .stats {
        background: var(--color-surface);
        padding: 0.4rem 0.8rem;
        border-radius: 20px;
        font-size: 0.85rem;
        align-self: flex-start;
        color: var(--color-secondary);
        font-weight: 600;
    }

    .view-btn {
        margin-top: auto;
        background-color: transparent;
        border: 1px solid var(--color-primary);
        color: var(--color-primary);
    }

    .view-btn:hover {
        background-color: var(--color-primary);
        color: var(--color-bg);
    }

    .empty-state {
        text-align: center;
        padding: 4rem 2rem;
    }

    .empty-state .sub {
        color: var(--color-text-muted);
        font-size: 0.9rem;
        margin-top: 0.5rem;
    }

    .error-msg {
        color: var(--color-danger);
        margin-bottom: 1rem;
        text-align: center;
    }
    
    .loading {
        text-align: center;
        color: var(--color-text-muted);
        padding: 2rem;
    }
</style>
