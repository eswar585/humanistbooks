import { STORAGE_KEYS } from './storageKeys';

const DEFAULT_ADMIN_PROFILE = {
  name: 'Dr. K. Prabhakar Rao',
  email: 'admin@mvvedika.org',
  username: 'admin',
  role: 'Publications & Store Administrator',
  phone: '+91 98480 12345',
  bio: 'Managing book publications, reader orders, and payment verification for MANAVA VIKASA VEDIKA.',
  // Phase 1 mock password stored locally solely for frontend simulation
  mockPassword: 'Admin@123',
};

export const mockAuthService = {
  getProfile() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.ADMIN_PROFILE);
      if (!raw) {
        localStorage.setItem(
          STORAGE_KEYS.ADMIN_PROFILE,
          JSON.stringify(DEFAULT_ADMIN_PROFILE)
        );
        return { ...DEFAULT_ADMIN_PROFILE };
      }
      return { ...DEFAULT_ADMIN_PROFILE, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_ADMIN_PROFILE };
    }
  },

  isAuthenticated() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.ADMIN_AUTH);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      return Boolean(parsed?.isLoggedIn);
    } catch {
      return false;
    }
  },

  login(identifier, password) {
    const profile = this.getProfile();
    const idClean = (identifier || '').trim().toLowerCase();
    const validIdentifier =
      idClean === profile.email.toLowerCase() ||
      idClean === profile.username.toLowerCase();

    if (!validIdentifier || password !== profile.mockPassword) {
      throw new Error(
        'Invalid credentials. Use the Phase 1 demo credentials shown below.'
      );
    }

    const session = {
      isLoggedIn: true,
      loggedInAt: new Date().toISOString(),
      email: profile.email,
    };
    localStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, JSON.stringify(session));
    return profile;
  },

  logout() {
    localStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
  },

  updateProfile(updates) {
    const current = this.getProfile();
    const next = {
      ...current,
      name: updates.name?.trim() || current.name,
      email: updates.email?.trim() || current.email,
      phone: updates.phone?.trim() ?? current.phone,
      role: updates.role?.trim() || current.role,
      bio: updates.bio?.trim() ?? current.bio,
    };
    localStorage.setItem(STORAGE_KEYS.ADMIN_PROFILE, JSON.stringify(next));
    return next;
  },

  changePassword(currentPassword, newPassword) {
    const profile = this.getProfile();
    if (currentPassword !== profile.mockPassword) {
      throw new Error('Current password is incorrect.');
    }
    if (!newPassword || newPassword.length < 6) {
      throw new Error('New password must be at least 6 characters long.');
    }
    const next = { ...profile, mockPassword: newPassword };
    localStorage.setItem(STORAGE_KEYS.ADMIN_PROFILE, JSON.stringify(next));
    return true;
  },
};
