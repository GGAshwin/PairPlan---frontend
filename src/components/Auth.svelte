<script>
    import { api } from '../api.js';
    import { authStore, workspaceStore } from '../store.js';

    let isLogin = true;
    let name = '';
    let password = '';
    let error = '';
    let loading = false;

    async function handleSubmit() {
        error = '';
        loading = true;
        try {
            if (!isLogin) {
                await api.register(name, password);
            }
            
            const res = await api.login(name, password);
            authStore.update(s => ({ ...s, token: res.token, isAuthenticated: true }));
            
            // Immediately fetch the current user to get their workspace_id
            const user = await api.getCurrentUser();
            authStore.update(s => ({ ...s, user }));
            if (user.workspace_id) {
                workspaceStore.update(s => ({ ...s, activeWorkspaceId: user.workspace_id }));
            }
        } catch (err) {
            error = err.message;
        } finally {
            loading = false;
        }
    }
</script>

<div class="auth-container">
    <div class="glass-panel auth-card">
        <h2>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
        <p class="subtitle">to PairPlan Checklists</p>

        <form on:submit|preventDefault={handleSubmit}>
            {#if error}
                <div class="error-msg">{error}</div>
            {/if}
            
            <div class="input-group">
                <label for="name">Username</label>
                <input id="name" type="text" bind:value={name} required placeholder="Enter your username" />
            </div>

            <div class="input-group">
                <label for="password">Password</label>
                <input id="password" type="password" bind:value={password} required placeholder="••••••••" />
            </div>

            <button type="submit" disabled={loading}>
                {loading ? 'Processing...' : (isLogin ? 'Log In' : 'Sign Up')}
            </button>
        </form>

        <div class="switch-mode">
            {isLogin ? "Don't have an account?" : "Already have an account?"}
            <button class="link-btn" on:click={() => isLogin = !isLogin}>
                {isLogin ? 'Sign up here' : 'Log in here'}
            </button>
        </div>
    </div>
</div>

<style>
    .auth-container {
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 80vh;
    }

    .auth-card {
        padding: 3rem 2rem;
        width: 100%;
        max-width: 400px;
        text-align: center;
    }

    h2 {
        margin-bottom: 0.2rem;
        color: var(--color-text);
        font-size: 1.8rem;
    }

    .subtitle {
        color: var(--color-secondary);
        margin-bottom: 2rem;
        font-size: 0.9rem;
    }

    form {
        display: flex;
        flex-direction: column;
        gap: 1.2rem;
        text-align: left;
    }

    .input-group {
        display: flex;
        flex-direction: column;
        gap: 0.4rem;
    }

    label {
        font-size: 0.85rem;
        color: var(--color-secondary);
        font-weight: 500;
    }

    button[type="submit"] {
        margin-top: 1rem;
        font-size: 1rem;
        padding: 0.8rem;
    }

    button:disabled {
        opacity: 0.7;
        cursor: not-allowed;
    }

    .error-msg {
        background-color: rgba(239, 68, 68, 0.1);
        color: var(--color-danger);
        padding: 0.8rem;
        border-radius: var(--border-radius);
        font-size: 0.85rem;
        border: 1px solid rgba(239, 68, 68, 0.2);
    }

    .switch-mode {
        margin-top: 2rem;
        font-size: 0.9rem;
        color: var(--color-secondary);
    }

    .link-btn {
        background: none;
        border: none;
        color: var(--color-primary);
        padding: 0;
        font-weight: 600;
        cursor: pointer;
        font-size: 0.9rem;
    }

    .link-btn:hover {
        background: none;
        color: var(--color-text);
        transform: none;
        text-decoration: underline;
    }
</style>
