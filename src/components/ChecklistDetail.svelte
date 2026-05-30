<script>
    import { onMount } from 'svelte';
    import { api } from '../api.js';
    import { navigate } from 'svelte-routing';

    export let id; // From Route URL param

    let items = [];
    let loading = true;
    let error = '';
    let newItemContent = '';
    let adding = false;
    
    // Grab the checklist data we passed via navigate state, or fallback
    let checklist = history.state?.checklist || { title: "Loading...", id: id };

    async function loadItems() {
        loading = true;
        error = '';
        try {
            items = await api.getItems(id);
            
            // If we didn't have the title from history state (e.g. direct URL visit)
            if (checklist.title === "Loading...") {
                // To display a title, we'd theoretically fetch the single checklist here
                // But our backend only has a get all endpoint, so we can fetch all and find it
                const all = await api.getChecklists();
                const found = all.find(c => c.id === id || c.checklist_id === id || c.checklistId === id);
                if (found) checklist = found;
                else checklist.title = "Unknown Checklist";
            }
        } catch (err) {
            error = err.message;
        } finally {
            loading = false;
        }
    }

    async function handleAddItem() {
        if (!newItemContent) return;
        adding = true;
        error = '';
        try {
            const res = await api.createItem(id, newItemContent);
            items = [...items, res];
            newItemContent = '';
        } catch (err) {
            error = err.message;
        } finally {
            adding = false;
        }
    }

    async function handleToggleItem(item) {
        // Optimistic UI update
        const origChecked = item.checked;
        item.checked = !origChecked;
        items = [...items]; // trigger reactivity
        
        try {
            await api.toggleItem(item.id);
        } catch (err) {
            // Revert on failure
            item.checked = origChecked;
            items = [...items];
            error = "Failed to toggle: " + err.message;
        }
    }

    async function handleDeleteItem(itemId) {
        try {
            await api.deleteItem(id, itemId);
            items = items.filter(i => i.id !== itemId);
        } catch (err) {
            error = "Failed to delete: " + err.message;
        }
    }

    onMount(() => {
        loadItems();
    });

    function goBack() {
        navigate('/');
    }
</script>

<div class="checklist-detail">
    <button class="back-btn" on:click={goBack}>← Back to Dashboard</button>

    <div class="header glass-panel">
        <h2>{checklist ? checklist.title : 'Loading...'}</h2>
        <form class="add-form" on:submit|preventDefault={handleAddItem}>
            <input type="text" bind:value={newItemContent} placeholder="Add a new task..." required />
            <button type="submit" disabled={adding}>+ Add Task</button>
        </form>
    </div>

    {#if error}
        <div class="error-msg">{error}</div>
    {/if}

    <div class="items-list glass-panel">
        {#if loading}
            <div class="loading">Loading tasks...</div>
        {:else if items.length === 0}
            <div class="empty-state">
                <p>No tasks yet. Add one above!</p>
            </div>
        {:else}
            {#each items as item (item.id)}
                <div class="item {item.checked ? 'completed' : ''}">
                    <label class="checkbox-container">
                        <input type="checkbox" checked={item.checked} on:change={() => handleToggleItem(item)} />
                        <span class="checkmark"></span>
                        <span class="content">{item.content}</span>
                    </label>
                    <button class="delete-btn" on:click={() => handleDeleteItem(item.id)}>×</button>
                </div>
            {/each}
        {/if}
    </div>
</div>

<style>
    .checklist-detail {
        max-width: 800px;
        margin: 0 auto;
    }

    .back-btn {
        background: none;
        border: none;
        color: var(--color-text-muted);
        padding: 0;
        margin-bottom: 1.5rem;
        font-weight: 500;
    }

    .back-btn:hover {
        color: var(--color-primary);
        transform: translateX(-4px);
    }

    .header {
        padding: 2rem;
        margin-bottom: 2rem;
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
    }

    .header h2 {
        color: var(--color-secondary);
        font-size: 1.8rem;
    }

    .add-form {
        display: flex;
        gap: 0.5rem;
    }

    .items-list {
        padding: 1rem 2rem;
    }

    .item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem 0;
        border-bottom: 1px solid var(--glass-border);
        transition: opacity 0.2s;
    }

    .item:last-child {
        border-bottom: none;
    }

    .item.completed {
        opacity: 0.6;
    }

    .item.completed .content {
        text-decoration: line-through;
        color: var(--color-text-muted);
    }

    .checkbox-container {
        display: flex;
        align-items: center;
        gap: 1rem;
        cursor: pointer;
        user-select: none;
        flex: 1;
    }

    .checkbox-container input {
        width: 1.2rem;
        height: 1.2rem;
        cursor: pointer;
        accent-color: var(--color-primary);
    }

    .content {
        font-size: 1.1rem;
        transition: color 0.2s;
    }

    .delete-btn {
        background: none;
        border: none;
        color: var(--color-danger);
        font-size: 1.5rem;
        padding: 0.2rem 0.6rem;
        opacity: 0;
        transition: all 0.2s;
    }

    .item:hover .delete-btn {
        opacity: 1;
    }

    .delete-btn:hover {
        background: rgba(250, 103, 129, 0.2);
        color: var(--color-danger);
        border-radius: 50%;
    }

    .empty-state {
        text-align: center;
        padding: 3rem;
        color: var(--color-text-muted);
    }

    .loading {
        text-align: center;
        padding: 2rem;
        color: var(--color-text-muted);
    }
    
    .error-msg {
        color: var(--color-danger);
        margin-bottom: 1rem;
        text-align: center;
    }
</style>
