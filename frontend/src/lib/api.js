const API_BASE_URL = '/api';

export async function startComparison(apis, config) {
  const response = await fetch(`${API_BASE_URL}/compare`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ apis, config }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to start comparison');
  }

  return response.json();
}

export function subscribeToProgress(comparisonId, onUpdate, onComplete, onError) {
  const eventSource = new EventSource(
    `${API_BASE_URL}/compare/${comparisonId}/status`
  );

  eventSource.onmessage = (event) => {
    try {
      // Skip heartbeat messages
      if (event.data.startsWith(':')) {
        return;
      }
      
      const data = JSON.parse(event.data);
      
      if (data.status === 'completed') {
        eventSource.close();
        onComplete();
      } else if (data.status === 'failed') {
        eventSource.close();
        onError(new Error('Comparison failed'));
      } else if (data.apiName !== 'init') {
        // Skip init message, only process actual progress updates
        onUpdate(data);
      }
    } catch (error) {
      console.error('Error parsing SSE data:', error, event.data);
    }
  };

  eventSource.onerror = (error) => {
    console.error('SSE error:', error);
    eventSource.close();
    onError(error);
  };

  return () => {
    eventSource.close();
  };
}

export async function getResults(comparisonId) {
  const response = await fetch(`${API_BASE_URL}/compare/${comparisonId}/results`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Failed to get results');
  }

  return response.json();
}

export function getExportUrl(comparisonId, format = 'json') {
  return `${API_BASE_URL}/compare/${comparisonId}/export?format=${format}`;
}

/**
 * Export comparison data as JSON (client-side)
 */
export function exportAsJSON(data, filename = 'comparison-report.json') {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Export comparison data as CSV (client-side)
 */
export function exportAsCSV(data, filename = 'comparison-report.csv') {
  const lines = [];
  
  // Header
  lines.push('API Name,URL,Total Requests,Successful,Failed,Success Rate %,Min (ms),Max (ms),Mean (ms),Median (ms),P95 (ms),P99 (ms),Std Dev (ms),Avg Payload (bytes)');
  
  // Data rows
  data.results.forEach(api => {
    lines.push([
      `"${api.name}"`,
      `"${api.url}"`,
      api.totalRequests,
      api.successfulRequests,
      api.failedRequests,
      api.successRate.toFixed(2),
      api.responseTimes.min.toFixed(2),
      api.responseTimes.max.toFixed(2),
      api.responseTimes.mean.toFixed(2),
      api.responseTimes.median.toFixed(2),
      api.responseTimes.p95.toFixed(2),
      api.responseTimes.p99.toFixed(2),
      api.responseTimes.stdDev.toFixed(2),
      api.averagePayloadSize.toFixed(0)
    ].join(','));
  });
  
  const csv = lines.join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
