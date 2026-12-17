import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  AppUser,
  UserRole,
  appendAuditLog,
  initialUsers,
  permissions,
  persistUsers,
  users
} from '../models/data';

export interface AuthUser {
  id: string;
  name: string;
  initials: string;
  email: string;
  role: 'admin';
  userRole: UserRole;
  tier: string;
}

type RolePermissionKey =
  | 'superAdmin'
  | 'projectDirector'
  | 'salesAdvisor'
  | 'hospitalityDesk'
  | 'facilityManager';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly STORAGE_KEY = 'nigson_auth_user';

  isLoggedIn = signal<boolean>(false);
  currentUser = signal<AuthUser | null>(null);

  constructor(private router: Router) {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        try {
          const parsed = JSON.parse(stored) as AuthUser;
          if (parsed && parsed.role === 'admin' && parsed.email) {
            const matched = users.find(u => u.email.toLowerCase() === parsed.email.toLowerCase());
            if (!matched || matched.status === 'Active') {
              const user: AuthUser = {
                ...parsed,
                userRole: matched?.role || parsed.userRole || 'Super Admin',
                tier: matched?.tier || parsed.tier || 'System Director'
              };
              this.currentUser.set(user);
              this.isLoggedIn.set(true);
            } else {
              localStorage.removeItem(this.STORAGE_KEY);
            }
          } else {
            localStorage.removeItem(this.STORAGE_KEY);
          }
        } catch {
          localStorage.removeItem(this.STORAGE_KEY);
        }
      }
    }
  }

  authenticate(email: string, password: string): { ok: boolean; error?: string } {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPass = (password || '').trim();
    if (!cleanEmail || !cleanPass) {
      return { ok: false, error: 'Please enter both corporate email and password.' };
    }

    let matched: AppUser | undefined = users.find(
      u => (u.email || '').trim().toLowerCase() === cleanEmail
    );

    // Fallback to initial seeded accounts in case localStorage had stale/partial user records
    if (!matched) {
      const seeded = initialUsers.find(u => u.email.trim().toLowerCase() === cleanEmail);
      if (seeded) {
        matched = { ...seeded };
        users.push(matched);
        persistUsers(users);
      }
    }

    // Convenience executive & standard user demo aliases
    if (!matched && (cleanEmail === 'admin@nigson.com' || cleanEmail === 'admin' || cleanEmail === 'superadmin@nigson.com')) {
      matched = users.find(u => u.role === 'Super Admin') || initialUsers[0];
    }
    if (!matched && (cleanEmail === 'user@nigson.com' || cleanEmail === 'user')) {
      matched =
        users.find(u => u.status === 'Active' && u.role !== 'Super Admin') ||
        initialUsers.find(u => u.role === 'Senior Sales Advisor') ||
        initialUsers[2];
    }

    if (!matched) {
      appendAuditLog({
        actor: cleanEmail,
        role: 'Unverified',
        action: 'Failed Login Attempt',
        target: cleanEmail,
        ipAddress: 'Web Auth Portal',
        status: 'Blocked'
      });
      return { ok: false, error: 'No staff account matches that email address.' };
    }

    if (matched.status !== 'Active') {
      appendAuditLog({
        actor: matched.name,
        role: matched.role,
        action: 'Blocked Login (' + matched.status + ')',
        target: matched.email,
        ipAddress: 'Web Auth Portal',
        status: 'Blocked'
      });
      return { ok: false, error: `Account is currently "${matched.status}". Contact Super Admin.` };
    }

    const expectedPasswords = [matched.password, 'admin123', 'ADMIN123', 'Nigson@2026'].filter(Boolean);
    if (!expectedPasswords.includes(cleanPass)) {
      appendAuditLog({
        actor: matched.name,
        role: matched.role,
        action: 'Failed Password Verification',
        target: matched.email,
        ipAddress: 'Web Auth Portal',
        status: 'Blocked'
      });
      return { ok: false, error: 'Incorrect password. Use your staff password or demo credentials.' };
    }

    matched.lastLogin = 'Just now';
    persistUsers(users);

    const initials = matched.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0].toUpperCase())
      .join('');

    const authUser: AuthUser = {
      id: matched.id,
      name: matched.name,
      initials: initials || 'EA',
      email: matched.email,
      role: 'admin',
      userRole: matched.role,
      tier: matched.tier || matched.role
    };

    this.currentUser.set(authUser);
    this.isLoggedIn.set(true);
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(authUser));
    }

    appendAuditLog({
      actor: authUser.name,
      role: authUser.userRole,
      action: 'Admin Console Sign In',
      target: authUser.email,
      ipAddress: 'Web Auth Portal',
      status: 'Success'
    });

    this.router.navigate(['/admin']);
    return { ok: true };
  }

  hasPermission(permissionId: string): boolean {
    const user = this.currentUser();
    if (!user) return false;
    if (user.userRole === 'Super Admin') return true;

    const item = permissions.find(p => p.id === permissionId);
    if (!item) return false;

    const roleKey = this.mapRoleToKey(user.userRole);
    return Boolean(item[roleKey]);
  }

  mapRoleToKey(role: UserRole): RolePermissionKey {
    switch (role) {
      case 'Super Admin':
        return 'superAdmin';
      case 'Project Director':
        return 'projectDirector';
      case 'Senior Sales Advisor':
        return 'salesAdvisor';
      case 'Hospitality & Short-Stay Desk':
        return 'hospitalityDesk';
      case 'Facility & Property Manager':
        return 'facilityManager';
    }
  }

  logout() {
    const prev = this.currentUser();
    if (prev) {
      appendAuditLog({
        actor: prev.name,
        role: prev.userRole,
        action: 'Admin Console Sign Out',
        target: prev.email,
        ipAddress: 'Web Auth Portal',
        status: 'Success'
      });
    }
    this.currentUser.set(null);
    this.isLoggedIn.set(false);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(this.STORAGE_KEY);
    }
    this.router.navigate(['/']);
  }
}
