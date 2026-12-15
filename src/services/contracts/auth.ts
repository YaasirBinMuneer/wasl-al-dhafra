import type { User } from './types';

export interface SignInCredentials {
  email: string;
  password?: string;
}

/**
 * Contract the real backend adapter must satisfy.
 * Authorization is always enforced by the backend; the frontend only reflects it.
 */
export interface AuthService {
  getCurrentUser(): Promise<User | null>;
  signIn(credentials: SignInCredentials): Promise<User>;
  signOut(): Promise<void>;
}

/** Development-only helpers. Only the mock adapter provides these. */
export interface DevTools {
  listDemoUsers(): User[];
}
