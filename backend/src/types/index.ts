// Shared TypeScript interfaces and types

export interface ApiConfig {
  name: string;
  url: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  headers?: Record<string, string>;
  body?: any;
}

export interface TestConfig {
  iterations: number;
  concurrency: number;
  timeout: number;
}

export interface ComparisonRequest {
  apis: ApiConfig[];
  config: TestConfig;
}

export interface TimingData {
  dnsLookup: number;
  tcpConnection: number;
  tlsHandshake: number;
  firstByte: number;
  contentTransfer: number;
  total: number;
}

export interface ApiTestResult {
  success: boolean;
  statusCode?: number;
  responseTime: number;
  payloadSize?: number;
  error?: string;
  timing?: Partial<TimingData>;
  timestamp: number;
}

export interface ApiStats {
  name: string;
  url: string;
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  successRate: number;
  responseTimes: {
    min: number;
    max: number;
    mean: number;
    median: number;
    p95: number;
    p99: number;
    stdDev: number;
  };
  averagePayloadSize: number;
  statusCodes: Record<number, number>;
  errors: Record<string, number>;
}

export interface ComparisonResult {
  comparisonId: string;
  timestamp: number;
  config: TestConfig;
  results: ApiStats[];
  duration: number;
  status: 'running' | 'completed' | 'failed';
}

export interface ProgressUpdate {
  comparisonId: string;
  apiName: string;
  progress: number; // 0-100
  currentIteration: number;
  totalIterations: number;
  status: 'running' | 'completed' | 'failed';
}
