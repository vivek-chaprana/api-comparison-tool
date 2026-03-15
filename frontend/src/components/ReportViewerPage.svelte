<script>
  import ReportView from './ReportView.svelte';
  import { currentPage, viewerData } from '../lib/pageStore.js';

  function goBack() {
    $currentPage = 'main';
    $viewerData = null;
  }

  function printReport() {
    window.print();
  }
</script>

<div class="viewer-page">
  <div class="viewer-header no-print">
    <button on:click={goBack} class="back-btn no-print">
      ← Back to Main
    </button>
    <h1>📊 Comparison Report Viewer</h1>
    <button on:click={printReport} class="print-btn no-print">
      🖨️ Print Report
    </button>
  </div>

  {#if $viewerData}
    <div class="viewer-content">
      <ReportView result={$viewerData} showPrintButton={true} />
    </div>
  {:else}
    <div class="no-data">
      <p>No report data available</p>
      <button on:click={goBack} class="primary">
        Go Back
      </button>
    </div>
  {/if}
</div>

<style>
  .viewer-page {
    min-height: 100vh;
    padding: 1rem;
  }

  .viewer-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
    padding: 1rem;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 12px;
    flex-wrap: wrap;
    gap: 1rem;
  }

  .viewer-header h1 {
    margin: 0;
    font-size: 2em;
    flex: 1;
    min-width: 250px;
    text-align: center;
  }

  .back-btn,
  .print-btn {
    padding: 0.8em 1.5em;
    font-size: 1em;
    font-weight: 500;
  }

  .back-btn {
    background: rgba(100, 108, 255, 0.2);
    border: 1px solid #646cff;
    color: #646cff;
  }

  .back-btn:hover {
    background: rgba(100, 108, 255, 0.3);
  }

  .print-btn {
    background: rgba(68, 187, 164, 0.2);
    border: 1px solid #44bbaa;
    color: #44bbaa;
  }

  .print-btn:hover {
    background: rgba(68, 187, 164, 0.3);
  }

  .viewer-content {
    max-width: 1400px;
    margin: 0 auto;
  }

  .no-data {
    text-align: center;
    padding: 4rem 2rem;
    background: rgba(255, 255, 255, 0.05);
    border-radius: 12px;
    margin-top: 2rem;
  }

  .no-data p {
    font-size: 1.2em;
    margin-bottom: 2rem;
    color: rgba(255, 255, 255, 0.7);
  }

  /* Print styles */
  @media print {
    .viewer-page {
      padding: 0;
    }

    .no-print {
      display: none !important;
    }

    .viewer-content {
      max-width: 100%;
    }

    /* Ensure charts print properly */
    :global(canvas) {
      max-width: 100% !important;
      height: auto !important;
    }
  }

  @media (prefers-color-scheme: light) {
    .viewer-header {
      background: rgba(0, 0, 0, 0.03);
    }

    .no-data {
      background: rgba(0, 0, 0, 0.03);
    }

    .no-data p {
      color: rgba(0, 0, 0, 0.7);
    }
  }

  @media (max-width: 768px) {
    .viewer-header {
      flex-direction: column;
    }

    .viewer-header h1 {
      order: -1;
      text-align: center;
    }
  }
</style>
