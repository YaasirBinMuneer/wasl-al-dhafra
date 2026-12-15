// Mock-only helpers. In production the backend generates ids and QR tokens.
export function generateToken(): string {
  const bytes = new Uint8Array(16); // 128 bits, non-guessable
  crypto.getRandomValues(bytes);
  let binary = '';
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function generateId(prefix: string): string {
  return `${prefix}-${generateToken().slice(0, 10)}`;
}
