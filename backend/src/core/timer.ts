import { performance } from 'perf_hooks';

/**
 * High-precision timer utility using performance.now()
 */
export class Timer {
  private startTime: number = 0;
  private endTime: number = 0;

  /**
   * Start the timer
   */
  start(): void {
    this.startTime = performance.now();
  }

  /**
   * Stop the timer and return elapsed time in milliseconds
   */
  stop(): number {
    this.endTime = performance.now();
    return this.getElapsed();
  }

  /**
   * Get elapsed time without stopping the timer
   */
  getElapsed(): number {
    const end = this.endTime || performance.now();
    return end - this.startTime;
  }

  /**
   * Reset the timer
   */
  reset(): void {
    this.startTime = 0;
    this.endTime = 0;
  }
}

/**
 * Measure execution time of an async function
 */
export async function measureAsync<T>(
  fn: () => Promise<T>
): Promise<{ result: T; duration: number }> {
  const timer = new Timer();
  timer.start();
  const result = await fn();
  const duration = timer.stop();
  return { result, duration };
}

/**
 * Create multiple timers for different stages
 */
export class StageTimer {
  private stages: Map<string, { start: number; end?: number }> = new Map();

  startStage(name: string): void {
    this.stages.set(name, { start: performance.now() });
  }

  endStage(name: string): number {
    const stage = this.stages.get(name);
    if (!stage) {
      throw new Error(`Stage "${name}" was not started`);
    }
    stage.end = performance.now();
    return stage.end - stage.start;
  }

  getStage(name: string): number {
    const stage = this.stages.get(name);
    if (!stage) {
      return 0;
    }
    const end = stage.end ?? performance.now();
    return end - stage.start;
  }

  getAllStages(): Record<string, number> {
    const result: Record<string, number> = {};
    this.stages.forEach((stage, name) => {
      const end = stage.end ?? performance.now();
      result[name] = end - stage.start;
    });
    return result;
  }

  reset(): void {
    this.stages.clear();
  }
}
