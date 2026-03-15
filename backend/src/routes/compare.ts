import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { ComparisonRequest, ComparisonResult, ProgressUpdate } from '../types';
import { createComparator } from '../core/comparator';

// In-memory storage for comparison results and active comparisons
const comparisonResults = new Map<string, ComparisonResult>();
const activeComparisons = new Map<string, Set<(data: string) => void>>();

const router = Router();

/**
 * POST /api/compare
 * Start a new API comparison
 */
router.post('/compare', async (req: Request, res: Response) => {
  try {
    const request: ComparisonRequest = req.body;

    // Validate request
    if (!request.apis || !Array.isArray(request.apis) || request.apis.length === 0) {
      return res.status(400).json({
        error: 'Invalid request: apis array is required'
      });
    }

    if (!request.config || !request.config.iterations) {
      return res.status(400).json({
        error: 'Invalid request: config is required'
      });
    }

    // Generate comparison ID
    const comparisonId = uuidv4();

    // Initialize result storage
    const result: ComparisonResult = {
      comparisonId,
      timestamp: Date.now(),
      config: request.config,
      results: [],
      duration: 0,
      status: 'running'
    };
    comparisonResults.set(comparisonId, result);

    // Send immediate response with comparison ID
    res.json({
      comparisonId,
      status: 'running',
      message: 'Comparison started'
    });

    // Run comparison asynchronously
    runComparisonAsync(comparisonId, request);
  } catch (error: any) {
    console.error('Error starting comparison:', error);
    res.status(500).json({
      error: 'Failed to start comparison',
      message: error.message
    });
  }
});

/**
 * GET /api/compare/:id/status
 * Get real-time status updates via Server-Sent Events
 */
router.get('/compare/:id/status', (req: Request, res: Response) => {
  const { id } = req.params;

  // Set headers for SSE
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  // Create client callback
  const sendUpdate = (data: string) => {
    res.write(`data: ${data}\n\n`);
  };

  // Register client
  if (!activeComparisons.has(id)) {
    activeComparisons.set(id, new Set());
  }
  activeComparisons.get(id)!.add(sendUpdate);

  // Send initial status
  const result = comparisonResults.get(id);
  if (result) {
    sendUpdate(JSON.stringify({
      status: result.status,
      progress: 0
    }));
  }

  // Clean up on client disconnect
  req.on('close', () => {
    const clients = activeComparisons.get(id);
    if (clients) {
      clients.delete(sendUpdate);
      if (clients.size === 0) {
        activeComparisons.delete(id);
      }
    }
  });
});

/**
 * GET /api/compare/:id/results
 * Get comparison results
 */
router.get('/compare/:id/results', (req: Request, res: Response) => {
  const { id } = req.params;
  const result = comparisonResults.get(id);

  if (!result) {
    return res.status(404).json({
      error: 'Comparison not found'
    });
  }

  res.json(result);
});

/**
 * GET /api/compare/:id/export
 * Export results in different formats
 */
router.get('/compare/:id/export', (req: Request, res: Response) => {
  const { id } = req.params;
  const { format = 'json' } = req.query;
  const result = comparisonResults.get(id);

  if (!result) {
    return res.status(404).json({
      error: 'Comparison not found'
    });
  }

  if (result.status !== 'completed') {
    return res.status(400).json({
      error: 'Comparison not yet completed'
    });
  }

  switch (format) {
    case 'csv':
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="comparison-${id}.csv"`);
      res.send(exportToCsv(result));
      break;

    case 'json':
    default:
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="comparison-${id}.json"`);
      res.json(result);
      break;
  }
});

/**
 * Run comparison asynchronously
 */
async function runComparisonAsync(
  comparisonId: string,
  request: ComparisonRequest
): Promise<void> {
  const startTime = Date.now();
  const result = comparisonResults.get(comparisonId)!;

  try {
    const comparator = createComparator();

    // Progress callback
    const onProgress = (apiName: string, current: number, total: number) => {
      const progress = Math.round((current / total) * 100);
      broadcastUpdate(comparisonId, {
        comparisonId,
        apiName,
        progress,
        currentIteration: current,
        totalIterations: total,
        status: 'running'
      });
    };

    // Run comparison
    const results = await comparator.runComparison(
      request.apis,
      request.config,
      onProgress
    );

    // Update result
    result.results = results;
    result.duration = Date.now() - startTime;
    result.status = 'completed';

    // Broadcast completion
    broadcastUpdate(comparisonId, {
      comparisonId,
      apiName: 'all',
      progress: 100,
      currentIteration: request.config.iterations,
      totalIterations: request.config.iterations,
      status: 'completed'
    });
  } catch (error: any) {
    console.error('Error running comparison:', error);
    result.status = 'failed';
    result.duration = Date.now() - startTime;

    broadcastUpdate(comparisonId, {
      comparisonId,
      apiName: 'error',
      progress: 0,
      currentIteration: 0,
      totalIterations: 0,
      status: 'failed'
    });
  }
}

/**
 * Broadcast update to all connected clients
 */
function broadcastUpdate(comparisonId: string, update: ProgressUpdate): void {
  const clients = activeComparisons.get(comparisonId);
  if (clients) {
    const data = JSON.stringify(update);
    clients.forEach(sendUpdate => sendUpdate(data));
  }
}

/**
 * Export results to CSV format
 */
function exportToCsv(result: ComparisonResult): string {
  const lines: string[] = [];

  // Header
  lines.push('API Name,URL,Total Requests,Successful,Failed,Success Rate %,Min (ms),Max (ms),Mean (ms),Median (ms),P95 (ms),P99 (ms),Std Dev (ms),Avg Payload (bytes)');

  // Data rows
  result.results.forEach(api => {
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

  return lines.join('\n');
}

export default router;
