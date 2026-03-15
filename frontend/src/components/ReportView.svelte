<script>
  import { onMount } from 'svelte';
  import { exportAsJSON, exportAsCSV } from '../lib/api.js';
  
  export let result;
  // eslint-disable-next-line no-unused-vars
  export let showPrintButton = false;
  
  let Chart;
  let chartCanvas;
  let chartInstance;

  onMount(async () => {
    // Dynamically import Chart.js
    const ChartModule = await import('chart.js/auto');
    Chart = ChartModule.default;
    
    if (result && chartCanvas) {
      createChart();
    }
  });

  $: if (result && Chart && chartCanvas && !chartInstance) {
    createChart();
  }

  function createChart() {
    if (chartInstance) {
      chartInstance.destroy();
    }

    const ctx = chartCanvas.getContext('2d');
    const labels = result.results.map(r => r.name);
    
    chartInstance = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Mean (ms)',
            data: result.results.map(r => r.responseTimes.mean),
            backgroundColor: 'rgba(100, 108, 255, 0.6)',
            borderColor: 'rgba(100, 108, 255, 1)',
            borderWidth: 1
          },
          {
            label: 'Median (ms)',
            data: result.results.map(r => r.responseTimes.median),
            backgroundColor: 'rgba(83, 91, 242, 0.6)',
            borderColor: 'rgba(83, 91, 242, 1)',
            borderWidth: 1
          },
          {
            label: 'P95 (ms)',
            data: result.results.map(r => r.responseTimes.p95),
            backgroundColor: 'rgba(255, 99, 132, 0.6)',
            borderColor: 'rgba(255, 99, 132, 1)',
            borderWidth: 1
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: {
            display: true,
            text: 'Response Time Comparison',
            color: '#fff'
          },
          legend: {
            labels: {
              color: '#fff'
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: 'Time (ms)',
              color: '#fff'
            },
            ticks: {
              color: '#fff'
            },
            grid: {
              color: 'rgba(255, 255, 255, 0.1)'
            }
          },
          x: {
            ticks: {
              color: '#fff'
            },
            grid: {
              color: 'rgba(255, 255, 255, 0.1)'
            }
          }
        }
      }
    });
  }

  function formatNumber(num, decimals = 2) {
    return num.toFixed(decimals);
  }

  function downloadJSON() {
    const filename = `comparison-${result.comparisonId || 'imported'}-${Date.now()}.json`;
    exportAsJSON(result, filename);
  }

  function downloadCSV() {
    const filename = `comparison-${result.comparisonId || 'imported'}-${Date.now()}.csv`;
    exportAsCSV(result, filename);
  }

  function printReport() {
    window.print();
  }
</script>

<div class="report-container">
  <div class="print-only-header">
    <h1 style="margin: 0 0 0.5rem 0;">API Comparison Report</h1>
    <p style="margin: 0; color: #666;">Generated: {new Date(result.timestamp).toLocaleString()}</p>
  </div>

  <div class="report-header">
    <h2>📈 Comparison Results</h2>
    <div class="export-buttons">
      {#if showPrintButton}
        <button on:click={printReport} class="secondary no-print">
          🖨️ Print
        </button>
      {/if}
      <button on:click={downloadJSON} class="secondary no-print">
        📥 Export JSON
      </button>
      <button on:click={downloadCSV} class="secondary no-print">
        📥 Export CSV
      </button>
    </div>
  </div>

  <div class="summary">
    <div class="summary-card">
      <div class="summary-label">Total Duration</div>
      <div class="summary-value">{formatNumber(result.duration / 1000)} s</div>
    </div>
    <div class="summary-card">
      <div class="summary-label">APIs Tested</div>
      <div class="summary-value">{result.results.length}</div>
    </div>
    <div class="summary-card">
      <div class="summary-label">Total Requests</div>
      <div class="summary-value">
        {result.results.reduce((sum, r) => sum + r.totalRequests, 0)}
      </div>
    </div>
  </div>

  <div class="chart-container">
    <canvas bind:this={chartCanvas}></canvas>
  </div>

  <div class="results-table">
    <h3>Detailed Statistics</h3>
    <div class="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>API Name</th>
            <th>Success Rate</th>
            <th>Min (ms)</th>
            <th>Mean (ms)</th>
            <th>Median (ms)</th>
            <th>Max (ms)</th>
            <th>P95 (ms)</th>
            <th>P99 (ms)</th>
            <th>Std Dev</th>
          </tr>
        </thead>
        <tbody>
          {#each result.results as api}
            <tr>
              <td class="api-name">{api.name}</td>
              <td class="success-rate">
                <span class:high={api.successRate >= 99} 
                      class:medium={api.successRate >= 90 && api.successRate < 99}
                      class:low={api.successRate < 90}>
                  {formatNumber(api.successRate)}%
                </span>
              </td>
              <td>{formatNumber(api.responseTimes.min)}</td>
              <td>{formatNumber(api.responseTimes.mean)}</td>
              <td>{formatNumber(api.responseTimes.median)}</td>
              <td>{formatNumber(api.responseTimes.max)}</td>
              <td>{formatNumber(api.responseTimes.p95)}</td>
              <td>{formatNumber(api.responseTimes.p99)}</td>
              <td>{formatNumber(api.responseTimes.stdDev)}</td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </div>

  <div class="detailed-info">
    {#each result.results as api}
      <div class="detail-card">
        <h4>{api.name}</h4>
        <div class="detail-grid">
          <div>
            <strong>URL:</strong> 
            <span class="url">{api.url}</span>
          </div>
          <div>
            <strong>Success Rate:</strong> {formatNumber(api.successRate)}%
            ({api.successfulRequests}/{api.totalRequests})
          </div>
          <div>
            <strong>Avg Payload Size:</strong> {formatNumber(api.averagePayloadSize, 0)} bytes
          </div>
          
          {#if Object.keys(api.statusCodes).length > 0}
            <div>
              <strong>Status Codes:</strong>
              {#each Object.entries(api.statusCodes) as [code, count]}
                <span class="badge">{code}: {count}</span>
              {/each}
            </div>
          {/if}
          
          {#if Object.keys(api.errors).length > 0}
            <div class="errors">
              <strong>Errors:</strong>
              {#each Object.entries(api.errors) as [error, count]}
                <div class="error-item">{error}: {count}</div>
              {/each}
            </div>
          {/if}
        </div>
      </div>
    {/each}
  </div>
</div>

<style>
  .report-container {
    background: rgba(255, 255, 255, 0.05);
    padding: 2rem;
    border-radius: 12px;
  }

  .print-only-header {
    display: none;
  }

  .report-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 2rem;
  }

  .export-buttons {
    display: flex;
    gap: 0.5rem;
  }

  .summary {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
    margin-bottom: 2rem;
  }

  .summary-card {
    background: rgba(255, 255, 255, 0.03);
    padding: 1.5rem;
    border-radius: 8px;
    text-align: center;
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  .summary-label {
    font-size: 0.9em;
    color: rgba(255, 255, 255, 0.7);
    margin-bottom: 0.5rem;
  }

  .summary-value {
    font-size: 2em;
    font-weight: bold;
    color: #646cff;
  }

  .chart-container {
    height: 400px;
    margin-bottom: 2rem;
    background: rgba(255, 255, 255, 0.03);
    padding: 1rem;
    border-radius: 8px;
  }

  .results-table {
    margin-bottom: 2rem;
  }

  .table-wrapper {
    overflow-x: auto;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    background: rgba(255, 255, 255, 0.03);
    border-radius: 8px;
    overflow: hidden;
  }

  th, td {
    padding: 1rem;
    text-align: left;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  }

  th {
    background: rgba(255, 255, 255, 0.05);
    font-weight: 600;
  }

  .api-name {
    font-weight: 500;
  }

  .success-rate .high {
    color: #44ff44;
  }

  .success-rate .medium {
    color: #ffaa44;
  }

  .success-rate .low {
    color: #ff4444;
  }

  .detailed-info {
    display: grid;
    gap: 1rem;
  }

  .detail-card {
    background: rgba(255, 255, 255, 0.03);
    padding: 1.5rem;
    border-radius: 8px;
    border: 1px solid rgba(255, 255, 255, 0.1);
  }

  .detail-card h4 {
    margin-bottom: 1rem;
    color: #646cff;
  }

  .detail-grid {
    display: grid;
    gap: 0.8rem;
  }

  .url {
    word-break: break-all;
    color: rgba(255, 255, 255, 0.7);
    font-size: 0.9em;
  }

  .badge {
    display: inline-block;
    background: rgba(100, 108, 255, 0.2);
    padding: 0.2rem 0.6rem;
    border-radius: 4px;
    font-size: 0.85em;
    margin-right: 0.5rem;
  }

  .errors {
    color: #ff4444;
  }

  .error-item {
    margin-top: 0.3rem;
    font-size: 0.9em;
  }

  @media (prefers-color-scheme: light) {
    .report-container,
    .summary-card,
    .chart-container,
    table,
    .detail-card {
      background: rgba(0, 0, 0, 0.03);
      border-color: rgba(0, 0, 0, 0.1);
    }

    th {
      background: rgba(0, 0, 0, 0.05);
    }

    th, td {
      border-bottom-color: rgba(0, 0, 0, 0.1);
    }

    .summary-label,
    .url {
      color: rgba(0, 0, 0, 0.7);
    }
  }

  /* Print-specific styles */
  @media print {
    .print-only-header {
      display: block !important;
      border-bottom: 2px solid #333;
      padding-bottom: 1rem;
      margin-bottom: 1.5rem;
    }

    .report-container {
      background: white !important;
      padding: 1rem !important;
      border-radius: 0 !important;
    }

    .chart-container {
      display: none !important;
    }

    .report-header {
      border-bottom: 2px solid #333;
      padding-bottom: 1rem;
      margin-bottom: 1rem;
    }

    .summary-card {
      background: white !important;
      border: 1px solid #ccc !important;
      page-break-inside: avoid;
    }

    .summary-label {
      color: #666 !important;
    }

    .summary-value {
      color: #333 !important;
    }

    .chart-container {
      background: white !important;
      padding: 0.5rem !important;
      page-break-inside: avoid;
      margin-bottom: 1rem;
    }

    .results-table {
      page-break-inside: avoid;
    }

    table {
      background: white !important;
    }

    th {
      background: #f0f0f0 !important;
      color: black !important;
    }

    td {
      background: white !important;
      color: black !important;
    }

    .api-name {
      color: black !important;
    }

    .success-rate .high {
      color: #006600 !important;
    }

    .success-rate .medium {
      color: #996600 !important;
    }

    .success-rate .low {
      color: #990000 !important;
    }

    .detail-card {
      background: white !important;
      border: 1px solid #ccc !important;
      page-break-inside: avoid;
      margin-bottom: 1rem;
    }

    .detail-card h4 {
      color: #333 !important;
    }

    .url {
      color: #666 !important;
    }

    .badge {
      background: #f0f0f0 !important;
      color: black !important;
      border: 1px solid #ccc !important;
    }

    .errors {
      color: #990000 !important;
    }

    .error-item {
      color: #990000 !important;
    }
  }
</style>
