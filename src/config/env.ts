// Central place for environment-specific values. Nothing else reads import.meta.env.
export const env = {
  apiMode: import.meta.env.VITE_API_MODE === 'http' ? 'http' : 'mock',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '',
} as const;
