// Central place for environment-specific values. Nothing else reads import.meta.env.
export const env = {
  apiMode: import.meta.env.VITE_API_MODE === 'http' ? 'http' : 'mock',
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '',
  /**
   * Address written into printed QR codes. Empty means this browser's address (fine on the same
   * computer only). For phone scanning on the same Wi-Fi, set it to http://<your-computer-ip>:5173.
   */
  publicBaseUrl: (import.meta.env.VITE_PUBLIC_BASE_URL ?? '').replace(/\/+$/, ''),
} as const;
