import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { ApiConfig, ApiTestResult, TimingData } from '../types';
import { Timer } from './timer';

/**
 * HTTP requester with high-precision timing
 */
export class ApiRequester {
  private axiosInstance: AxiosInstance;

  constructor() {
    this.axiosInstance = axios.create({
      validateStatus: () => true, // Accept all status codes
      maxRedirects: 5
    });
  }

  /**
   * Make a single API request and measure performance
   */
  async makeRequest(
    config: ApiConfig,
    timeout: number = 30000
  ): Promise<ApiTestResult> {
    const timer = new Timer();
    const timestamp = Date.now();

    try {
      timer.start();

      const axiosConfig: AxiosRequestConfig = {
        url: config.url,
        method: config.method,
        headers: config.headers || {},
        data: config.body,
        timeout,
        responseType: 'arraybuffer' // To accurately measure payload size
      };

      const response: AxiosResponse = await this.axiosInstance.request(axiosConfig);
      const responseTime = timer.stop();

      // Calculate payload size
      const payloadSize = response.data ? response.data.byteLength : 0;

      return {
        success: response.status >= 200 && response.status < 400,
        statusCode: response.status,
        responseTime,
        payloadSize,
        timestamp
      };
    } catch (error: any) {
      const responseTime = timer.stop();

      // Handle different error types
      let errorMessage = 'Unknown error';
      let statusCode: number | undefined;

      if (error.response) {
        // Server responded with error status
        statusCode = error.response.status;
        errorMessage = `HTTP ${statusCode}`;
      } else if (error.code === 'ECONNABORTED') {
        errorMessage = 'Timeout';
      } else if (error.code === 'ENOTFOUND') {
        errorMessage = 'DNS resolution failed';
      } else if (error.code === 'ECONNREFUSED') {
        errorMessage = 'Connection refused';
      } else if (error.message) {
        errorMessage = error.message;
      }

      return {
        success: false,
        statusCode,
        responseTime,
        error: errorMessage,
        timestamp
      };
    }
  }

  /**
   * Make multiple requests sequentially
   */
  async makeRequests(
    config: ApiConfig,
    count: number,
    timeout: number = 30000,
    onProgress?: (current: number, total: number) => void
  ): Promise<ApiTestResult[]> {
    const results: ApiTestResult[] = [];

    for (let i = 0; i < count; i++) {
      const result = await this.makeRequest(config, timeout);
      results.push(result);

      if (onProgress) {
        onProgress(i + 1, count);
      }
    }

    return results;
  }
}

/**
 * Create a configured requester instance
 */
export function createRequester(): ApiRequester {
  return new ApiRequester();
}
