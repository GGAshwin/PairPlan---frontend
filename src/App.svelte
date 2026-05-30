<script>
  import { onMount } from 'svelte';
  import { authStore } from './store.js';
  import { api } from './api.js';
  import Auth from './components/Auth.svelte';

  import { Router, Route, navigate } from 'svelte-routing';
  import WorkspaceSelector from './components/WorkspaceSelector.svelte';
  import ChecklistGrid from './components/ChecklistGrid.svelte';
  import ChecklistDetail from './components/ChecklistDetail.svelte';
  import { workspaceStore } from './store.js';

  export let url = "";

  let initializing = true;

  onMount(async () => {
    if ($authStore.token) {
      try {
        const user = await api.getCurrentUser();
        authStore.update(s => ({ ...s, user }));
      } catch (e) {
      }
    }
    initializing = false;
  });

  function handleLogout() {
    authStore.update(s => ({ ...s, token: null, isAuthenticated: false, user: null }));
    workspaceStore.update(s => ({ ...s, activeWorkspaceId: null }));
  }

  function goToHub() {
    workspaceStore.update(s => ({ ...s, activeWorkspaceId: null }));
    navigate('/');
  }
</script>

<main id="app">
  {#if initializing}
    <div class="loading-state">Loading...</div>
  {:else}
    <Router {url}>
      {#if !$authStore.isAuthenticated}
        <Auth />
      {:else}
        <div class="glass-panel navbar">
          <h1>PairPlan</h1>
          <div class="user-info">
            {#if $authStore.user}
               <span>Welcome, {$authStore.user.name}</span>
            {/if}
            <button on:click={goToHub} class="hub-btn">My Workspaces</button>
            <button on:click={handleLogout} class="logout-btn">Log Out</button>
          </div>
        </div>

        <Route path="/">
          {#if !$workspaceStore.activeWorkspaceId}
            <WorkspaceSelector />
          {:else}
            <ChecklistGrid />
          {/if}
        </Route>
        <Route path="/checklist/:id" let:params>
          <ChecklistDetail id={params.id} />
        </Route>
      {/if}
    </Router>
  {/if}
</main>

<style>
  .loading-state {
    text-align: center;
    margin-top: 20vh;
    color: var(--color-secondary);
  }

  .navbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 2rem;
    margin-bottom: 2rem;
  }

  h1 {
    font-size: 1.5rem;
    color: var(--color-text);
  }

  .user-info {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    color: var(--color-secondary);
  }

  .logout-btn {
    background-color: transparent;
    border: 1px solid var(--color-danger);
    color: var(--color-danger);
  }

  .logout-btn:hover {
    background-color: var(--color-danger);
    color: white;
  }

  .hub-btn {
    background-color: transparent;
    border: 1px solid var(--color-primary);
    color: var(--color-primary);
  }

  .hub-btn:hover {
    background-color: var(--color-primary);
    color: var(--color-surface);
  }

  .dashboard {
    padding: 3rem;
    text-align: center;
  }
</style>
