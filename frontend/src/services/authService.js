import { apiRequest } from './apiClient';
import { resetSessionExpiry } from './sessionExpiry';

const STORAGE_KEY_USER = 'collegecart_user';
const STORAGE_KEY_TOKEN = 'collegecart_token';

const VALID_ROLES = new Set(['student', 'vendor', 'admin']);

const LOGGED_OUT_USER = { isLoggedIn: false };

function isOfflineError(err) {
  if (!err) return true;

  const message = String(err.message || '').toLowerCase();

  return (
    err.name === 'AbortError' ||
    message.includes('failed to fetch') ||
    message.includes('networkerror') ||
    message.includes('network') ||
    message.includes('timed out') ||
    message.includes('aborted')
  );
}

function authError(err, offlineMessage) {
  if (isOfflineError(err)) {
    return new Error(offlineMessage);
  }

  const message = String(err?.message || '');

  if (err?.status === 401 || message.includes('401')) {
    return new Error('The email or password is incorrect.');
  }

  if (err?.status === 403 || message.includes('403')) {
    return new Error('This account is not allowed to sign in.');
  }

  return new Error(message || 'Authentication failed. Please try again.');
}

function sessionUser(raw) {
  const role = String(raw?.role || '')
    .toLowerCase()
    .replace('role_', '');

  if (!VALID_ROLES.has(role)) return null;

  return {
    ...raw,
    isLoggedIn: true,
    role,
    approvalStatus:
      raw?.approvalStatus ||
      raw?.status ||
      (role === 'vendor' ? 'pending' : 'approved'),
  };
}

export const authService = {
  getCurrentUser() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_USER);
      const token = localStorage.getItem(STORAGE_KEY_TOKEN);

      if (!stored || !token) {
        localStorage.removeItem(STORAGE_KEY_USER);
        localStorage.removeItem(STORAGE_KEY_TOKEN);
        return LOGGED_OUT_USER;
      }

      const user = JSON.parse(stored);

      if (
        !user ||
        user.isLoggedIn === false ||
        !(user.email || user.id || user.name) ||
        !VALID_ROLES.has(
          String(user.role || '').toLowerCase().replace('role_', '')
        )
      ) {
        this.logout();
        return LOGGED_OUT_USER;
      }

      return sessionUser(user) || LOGGED_OUT_USER;
    } catch {
      this.logout();
      return LOGGED_OUT_USER;
    }
  },

  setSession(user, token) {
    resetSessionExpiry();
    if (typeof token === 'string' && token.length > 0) {
      localStorage.setItem(STORAGE_KEY_TOKEN, token);
    }
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
  },

  async login(email, password) {
    return this.authenticate(email, password, {
      expectedRole: 'student',
    });
  },

  async authenticate(email, password, { expectedRole } = {}) {
    try {
      const data = await apiRequest('/auth/login', {
        method: 'POST',
        includeAuth: false,
        body: { email, password },
      });

      const rawUser = {
        id: data.userId,
        userId: data.userId,
        fullName: data.fullName,
        name: data.fullName,
        email: data.email,
        role: data.role,
        approvalStatus: data.approvalStatus,
      };

      const user = sessionUser(rawUser);

      if (!user) {
        throw new Error(
          'The server response is missing a valid account role.'
        );
      }

      if (expectedRole && user.role !== expectedRole) {
        throw new Error(
          `This account is registered as ${user.role}. Please use the ${user.role} login page.`
        );
      }

      if (!data.token || typeof data.token !== 'string') {
        throw new Error('The server did not return an authentication token.');
      }

      return {
        success: true,
        pending:
          user.role === 'vendor' &&
          String(user.approvalStatus).toLowerCase() !== 'approved',
        user,
        token: data.token,
        source: 'backend',
      };
    } catch (err) {
      throw authError(
        err,
        'Cannot connect to CollegeCart. Make sure the backend is running.'
      );
    }
  },

  async register(userData) {
    try {
      const data = await apiRequest('/auth/register/student', {
        method: 'POST',
        includeAuth: false,
        body: {
          fullName: userData.fullName || userData.name,
          email: userData.email,
          password: userData.password,
          phoneNumber: userData.phoneNumber || null,
        },
      });

      return {
        success: true,
        message: data.message || 'Student registration successful. Please sign in.',
        source: 'backend',
      };
    } catch (err) {
      throw authError(
        err,
        'Student registration failed because the backend is unavailable.'
      );
    }
  },

  async registerVendor(userData) {
    try {
      const body = new FormData();
      body.append('application', new Blob([JSON.stringify({
        fullName: userData.fullName || userData.contactName,
        email: userData.email,
        password: userData.password,
        phoneNumber: userData.phoneNumber || userData.phone || null,
        shopName: userData.shopName || userData.businessName,
        shopDescription: userData.shopDescription || '',
        shopAddress: userData.shopAddress || '',
        governmentIdType: userData.governmentIdType,
        gstNumber: userData.gstNumber || null,
      })], { type: 'application/json' }));
      body.append('governmentId', userData.governmentId);
      body.append('businessProof', userData.businessProof);
      body.append('shopPhoto', userData.shopPhoto);
      const data = await apiRequest('/auth/register/vendor', {
        method: 'POST',
        includeAuth: false,
        body,
      });

      return {
        success: true,
        pending: true,
        message:
          data.message ||
          'Vendor registration submitted successfully. Awaiting admin approval.',
        source: 'backend',
      };
    } catch (err) {
      throw authError(
        err,
        'Vendor registration failed because the backend is unavailable.'
      );
    }
  },

  async forgotPassword(email) {
    try {
      await apiRequest('/auth/forgot-password', {
        method: 'POST',
        includeAuth: false,
        body: { email },
      });

      return {
        success: true,
        message: 'If an active account matches that address, password reset instructions will be sent.',
        source: 'backend',
      };
    } catch (err) {
      throw authError(err, 'Password reset is unavailable right now.');
    }
  },

  async resetPassword(token, newPassword) {
    return apiRequest('/auth/reset-password', { method: 'POST', includeAuth: false, body: { token, newPassword } });
  },

  async verifyCollegeEmail(email, code) {
    try {
      const res = await apiRequest('/auth/verify-college-email', {
        method: 'POST',
        body: { email, code },
      });

      return { success: true, ...res, source: 'backend' };
    } catch (err) {
      throw authError(err, 'Email verification is unavailable right now.');
    }
  },

  logout() {
    localStorage.removeItem(STORAGE_KEY_TOKEN);
    localStorage.removeItem(STORAGE_KEY_USER);
  },
};
