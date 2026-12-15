import type { AuthService, DevTools } from '@/services/contracts/auth';
import { ServiceError } from '@/services/contracts/errors';
import { DEMO_USERS } from './seed/users';
import { delay, readStorage, removeStorage, writeStorage } from './storage';

const SESSION_KEY = 'session';

/**
 * DEVELOPMENT ONLY. Signs in by matching a demo email; any password is ignored.
 * Only the demo user id is stored. No passwords or tokens exist in this mock.
 */
export const mockAuthService: AuthService = {
  async getCurrentUser() {
    await delay();
    const id = readStorage<string | null>(SESSION_KEY, null);
    return DEMO_USERS.find((u) => u.id === id) ?? null;
  },
  async signIn({ email }) {
    await delay();
    const user = DEMO_USERS.find((u) => u.email === email.trim().toLowerCase());
    if (!user) throw new ServiceError('invalid_credentials');
    writeStorage(SESSION_KEY, user.id);
    return user;
  },
  async signOut() {
    await delay(40);
    removeStorage(SESSION_KEY);
  },
};

export const mockDevTools: DevTools = {
  listDemoUsers: () => DEMO_USERS,
};
