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
      const data = JSON.parse(event.data);
      
      if (data.status === 'completed') {
        eventSource.close();
        onComplete();
      } else if (data.status === 'failed') {
        eventSource.close();
        onError(new Error('Comparison failed'));
      } else {
        onUpdate(data);
      }
    } catch (error) {
      console.error('Error parsing SSE data:', error);
    }
  };

  eventSource.onerror = (error) => {
    console.error('SSE error:', error);
    eventSource.close();
    onError(error);
  };

  return () => eventSource.close();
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
