import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';

export interface AuthUser {
  name: string;
  initials: string;
  email: string;
  role: 'admin';
  tier: string;
}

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
          const user = JSON.parse(stored);
          if (user && user.role === 'admin') {
            this.currentUser.set(user);
            this.isLoggedIn.set(true);
          } else {
            localStorage.removeItem(this.STORAGE_KEY);
          }
        } catch {
          localStorage.removeItem(this.STORAGE_KEY);
        }
      }
    }
  }

  login(email: string = 'admin@nigson.com') {
    const user: AuthUser = {
      name: 'Executive Admin',
      initials: 'EA',
      email: email || 'admin@nigson.com',
      role: 'admin',
      tier: 'System Director'
    };

    this.currentUser.set(user);
    this.isLoggedIn.set(true);

    if (typeof window !== 'undefined') {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(user));
    }

    this.router.navigate(['/admin']);
  }

  logout() {
    this.currentUser.set(null);
    this.isLoggedIn.set(false);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(this.STORAGE_KEY);
    }
    this.router.navigate(['/']);
  }
}
