import { writable } from 'svelte/store';

export const apis = writable([
  {
    id: 1,
    name: 'API 1',
    url: '',
    method: 'GET',
    headers: '',
    body: ''
  }
]);

export const testConfig = writable({
  iterations: 10,
  concurrency: 5,
  timeout: 10000
});

export const comparisonResult = writable(null);
export const isRunning = writable(false);
export const progress = writable({});
