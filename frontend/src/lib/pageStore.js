import { writable } from 'svelte/store';

export const currentPage = writable('main'); // 'main' or 'viewer'
export const viewerData = writable(null);
