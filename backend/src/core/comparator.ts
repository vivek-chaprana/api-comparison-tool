import pLimit from 'p-limit';
import { ApiConfig, ApiTestResult, ApiStats, TestConfig } from '../types';
import { createRequester } from './requester';
import { calculateStats, countOccurrences } from './statistics';
import { Timer } from './timer';

export type ProgressCallback = (
  apiName: string,
  current: number,
  total: number
) => void;

/**
 * Main comparator orchestrating API tests
 */
export class ApiComparator {
  private requester = createRequester();

  /**
   * Run comparison for multiple APIs in parallel
   */
  async runComparison(
    apis: ApiConfig[],
    config: TestConfig,
    onProgress?: ProgressCallback
  ): Promise<ApiStats[]> {
    const timer = new Timer();
    timer.start();

    // Create a limiter to control concurrency
    const limit = pLimit(config.concurrency);

    // Run all APIs in parallel
    const allResults = await Promise.all(
      apis.map(api =>
        limit(async () => {
          return this.testSingleApi(api, config, onProgress);
        })
      )
    );

    const duration = timer.stop();
    console.log(`Total comparison duration: ${duration.toFixed(2)}ms`);

    return allResults;
  }

  /**
   * Test a single API endpoint
   */
  private async testSingleApi(
    api: ApiConfig,
    config: TestConfig,
    onProgress?: ProgressCallback
  ): Promise<ApiStats> {
    const results: ApiTestResult[] = [];

    // Run iterations with progress tracking
    for (let i = 0; i < config.iterations; i++) {
      const result = await this.requester.makeRequest(api, config.timeout);
      results.push(result);

      if (onProgress) {
        onProgress(api.name, i + 1, config.iterations);
      }

      // Small delay to avoid overwhelming the server
      if (i < config.iterations - 1) {
        await this.delay(10);
      }
    }

    // Calculate statistics
    return this.calculateApiStats(api, results);
  }

  /**
   * Calculate statistics from test results
   */
  private calculateApiStats(
    api: ApiConfig,
    results: ApiTestResult[]
  ): ApiStats {
    const successfulResults = results.filter(r => r.success);
    const failedResults = results.filter(r => !r.success);

    // Extract response times
    const responseTimes = results.map(r => r.responseTime);

    // Calculate payload sizes
    const payloadSizes = results
      .filter(r => r.payloadSize !== undefined)
      .map(r => r.payloadSize!);
    const avgPayloadSize =
      payloadSizes.length > 0
        ? payloadSizes.reduce((a, b) => a + b, 0) / payloadSizes.length
        : 0;

    // Count status codes
    const statusCodes = countOccurrences(
      results
        .filter(r => r.statusCode !== undefined)
        .map(r => r.statusCode!)
    );

    // Count errors
    const errors = countOccurrences(
      results
        .filter(r => r.error !== undefined)
        .map(r => r.error!)
    );

    return {
      name: api.name,
      url: api.url,
      totalRequests: results.length,
      successfulRequests: successfulResults.length,
      failedRequests: failedResults.length,
      successRate:
        results.length > 0
          ? (successfulResults.length / results.length) * 100
          : 0,
      responseTimes: calculateStats(responseTimes),
      averagePayloadSize: avgPayloadSize,
      statusCodes,
      errors
    };
  }

  /**
   * Utility delay function
   */
  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

/**
 * Create a comparator instance
 */
export function createComparator(): ApiComparator {
  return new ApiComparator();
}
