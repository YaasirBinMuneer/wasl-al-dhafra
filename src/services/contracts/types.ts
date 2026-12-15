export type Role = 'admin' | 'farmer' | 'customer';
export type AccountStatus = 'active' | 'pending' | 'suspended';
export type Language = 'en' | 'ar';

/** Bilingual content. Either language may be missing; use localized() to read it. */
export interface LocalizedText {
  en?: string;
  ar?: string;
}

export interface User {
  id: string;
  role: Role;
  status: AccountStatus;
  email: string;
  name: LocalizedText;
  createdAt: string;
}
