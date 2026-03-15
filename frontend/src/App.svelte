<script>
  import ApiConfigForm from './components/ApiConfigForm.svelte';
  import ComparisonProgress from './components/ComparisonProgress.svelte';
  import ReportView from './components/ReportView.svelte';
  import ReportImporter from './components/ReportImporter.svelte';
  import ReportViewerPage from './components/ReportViewerPage.svelte';
  import { apis, testConfig, comparisonResult, isRunning, progress } from './lib/stores.js';
  import { currentPage } from './lib/pageStore.js';
  import { startComparison, subscribeToProgress, getResults } from './lib/api.js';

  let errorMessage = '';
  let currentComparisonId = null;
  let unsubscribe = null;

  async function runComparison() {
    errorMessage = '';
    $comparisonResult = null;
    $progress = {};
    
    // Validate APIs
    const validApis = $apis.filter(api => api.url.trim() !== '');
    if (validApis.length === 0) {
      errorMessage = 'Please add at least one API with a valid URL';
      return;
    }

    // Parse headers and body
    const processedApis = validApis.map(api => {
      let headers = {};
      let body = null;

      // Parse headers
      if (api.headers && api.headers.trim()) {
        try {
          headers = JSON.parse(api.headers);
        } catch (e) {
          throw new Error(`Invalid JSON in headers for ${api.name}`);
        }
      }

      // Parse body
      if (api.body && api.body.trim()) {
        try {
          body = JSON.parse(api.body);
        } catch (e) {
          throw new Error(`Invalid JSON in body for ${api.name}`);
        }
      }

      return {
        name: api.name,
        url: api.url,
        method: api.method,
        headers,
        body
      };
    });

    try {
      $isRunning = true;

      // Start comparison
      const response = await startComparison(processedApis, $testConfig);
      currentComparisonId = response.comparisonId;

      // Initialize progress for all APIs
      const initialProgress = {};
      processedApis.forEach(api => {
        initialProgress[api.name] = {
          progress: 0,
          currentIteration: 0,
          totalIterations: $testConfig.iterations,
          status: 'running'
        };
      });
      $progress = initialProgress;

      // Small delay to ensure backend is ready
      await new Promise(resolve => setTimeout(resolve, 100));

      // Subscribe to progress updates
      unsubscribe = subscribeToProgress(
        currentComparisonId,
        (update) => {
          // Directly update the progress store - triggers full reactivity
          progress.update(p => ({
            ...p,
            [update.apiName]: update
          }));
        },
        async () => {
          // Comparison completed
          const results = await getResults(currentComparisonId);
          $comparisonResult = results;
          $isRunning = false;
        },
        (error) => {
          // Error occurred
          console.error('Comparison error:', error);
          errorMessage = error.message || 'An error occurred during comparison';
          $isRunning = false;
        }
      );
    } catch (error) {
      console.error('Failed to start comparison:', error);
      errorMessage = error.message || 'Failed to start comparison';
      $isRunning = false;
    }
  }

  function resetComparison() {
    if (unsubscribe) {
      unsubscribe();
    }
    $comparisonResult = null;
    $isRunning = false;
    $progress = {};
    currentComparisonId = null;
    errorMessage = '';
  }
</script>

{#if $currentPage === 'viewer'}
  <ReportViewerPage />
{:else}
<main>
  <header>
    <h1>⚡ API Compare Tool</h1>
    <p class="subtitle">
      Compare API performance with real-time analytics and statistical insights
    </p>
  </header>

  <ApiConfigForm bind:apis={$apis} bind:testConfig={$testConfig} />

  <div class="actions">
    <button 
      class="primary" 
      on:click={runComparison} 
      disabled={$isRunning}
    >
      {$isRunning ? '⏳ Running...' : '▶️ Run Comparison'}
    </button>
    
    {#if $comparisonResult || $isRunning}
      <button 
        class="secondary" 
        on:click={resetComparison}
        disabled={$isRunning}
      >
        🔄 Reset
      </button>
    {/if}

    {#if !$isRunning}
      <ReportImporter />
    {/if}
  </div>

  {#if errorMessage}
    <div class="error">
      ❌ {errorMessage}
    </div>
  {/if}

  {#if $isRunning}
    <ComparisonProgress progress={$progress} apis={$apis} />
  {/if}

  {#if $comparisonResult}
    <ReportView result={$comparisonResult} />
  {/if}

  {#if !$isRunning && !$comparisonResult}
    <div class="info-box">
      <h3>🚀 Get Started</h3>
      <ol>
        <li>Add one or more API endpoints above</li>
        <li>Configure test parameters (iterations, concurrency, timeout)</li>
        <li>Click "Run Comparison" to start testing</li>
        <li>View real-time progress and detailed results</li>
        <li>Export reports in JSON or CSV format</li>
      </ol>
      
      <h3>💡 Tips</h3>
      <ul>
        <li>All APIs are tested in parallel for fair comparison</li>
        <li>Use 100+ iterations for reliable statistics</li>
        <li>Start with low concurrency (5-10) and increase if needed</li>
        <li>Headers and body must be valid JSON format</li>
      </ul>
    </div>
  {/if}
</main>
{/if}

<style>
  main {
    max-width: 1400px;
    margin: 0 auto;
  }

  header {
    text-align: center;
    margin-bottom: 3rem;
  }

  .subtitle {
    color: rgba(255, 255, 255, 0.7);
    font-size: 1.1em;
    margin-top: 0.5rem;
  }

  .actions {
    display: flex;
    gap: 1rem;
    justify-content: center;
    margin: 2rem 0;
  }

  .actions button {
    font-size: 1.1em;
    padding: 0.8em 2em;
  }

  .info-box {
    background: rgba(255, 255, 255, 0.05);
    padding: 2rem;
    border-radius: 12px;
    margin-top: 2rem;
  }

  .info-box h3 {
    margin-top: 1.5rem;
    margin-bottom: 1rem;
  }

  .info-box h3:first-child {
    margin-top: 0;
  }

  .info-box ol,
  .info-box ul {
    margin-left: 1.5rem;
  }

  .info-box li {
    margin-bottom: 0.5rem;
    line-height: 1.6;
  }

  .error {
    text-align: center;
    padding: 1rem;
    margin: 1rem 0;
    background: rgba(255, 68, 68, 0.1);
    border: 1px solid #ff4444;
    border-radius: 8px;
  }

  @media (prefers-color-scheme: light) {
    .subtitle {
      color: rgba(0, 0, 0, 0.7);
    }

    .info-box {
      background: rgba(0, 0, 0, 0.03);
    }

    .error {
      background: rgba(255, 68, 68, 0.1);
    }
  }
</style>
