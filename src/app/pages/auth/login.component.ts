import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { LogoComponent } from '../../components/logo/logo.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, LogoComponent],
  template: `
    <div class="min-h-dvh grid lg:grid-cols-12 bg-white text-zinc-900 font-sans">
      <!-- Left Visual Hero (5 cols) -->
      <div class="hidden lg:flex lg:col-span-5 bg-[#0B0C10] text-white p-12 flex-col justify-between relative overflow-hidden">
        <img src="/assets/hero.jpg" alt="Nigson Penthouse" class="absolute inset-0 w-full h-full object-cover filter brightness-[0.4]" />
        <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>

        <div class="relative z-10">
          <a routerLink="/" class="cursor-pointer" aria-label="Nigson Properties Limited">
            <app-logo [isLight]="true" size="md"></app-logo>
          </a>
        </div>

        <div class="relative z-10 space-y-4">
          <p class="kicker text-red-500">Executive Access</p>
          <h2 class="font-serif text-3xl md:text-4xl font-medium leading-tight">
            Nigson Operations &amp; Executive CRM Console
          </h2>
          <p class="text-xs text-zinc-300 font-light leading-relaxed">
            Manage prime residences, master developments, short-stay hospitality suites, client inquiries, and live website content.
          </p>
        </div>

        <div class="relative z-10 text-[0.65rem] text-zinc-400">
          © {{ year }} Nigson Properties Limited · CAMA RC 1894231
        </div>
      </div>

      <!-- Right Form Area (7 cols) -->
      <div class="lg:col-span-7 flex items-center justify-center p-5 sm:p-10 lg:p-16">
        <div class="max-w-md w-full space-y-8">
          <div>
            <a routerLink="/" class="lg:hidden inline-block mb-5 cursor-pointer" aria-label="Nigson Properties Limited">
              <app-logo [isLight]="false" size="md"></app-logo>
            </a>
            <div class="flex items-center justify-between">
              <a routerLink="/" class="text-xs font-semibold text-zinc-400 hover:text-red-600 transition-colors">
                ← Back to Home
              </a>
              <span class="text-xs text-zinc-400">RC 1894231</span>
            </div>
            <h1 class="font-serif text-3xl font-medium text-zinc-950 mt-4">Executive &amp; User Sign In</h1>
            <p class="text-xs text-zinc-500 mt-1">Sign in as Admin or an authorized Nigson Staff User to enter the console.</p>
          </div>

          <!-- Demo Quick Fill Buttons -->
          <div class="p-3.5 bg-zinc-50 border border-zinc-200 rounded-xl space-y-2.5">
            <span class="text-[0.65rem] font-bold tracking-wider text-zinc-500 block">
              QUICK DEMO CREDENTIALS (Password: <code class="font-mono font-bold text-zinc-900 bg-zinc-200/80 px-1.5 py-0.5 rounded">admin123</code>)
            </span>
            <div class="grid grid-cols-2 gap-2">
              <button
                type="button"
                (click)="fillDemo('ijeoma.odunukwe@nigson.com')"
                class="py-2 px-2.5 text-[11px] font-semibold rounded text-center transition-colors cursor-pointer"
                [ngClass]="isDemoSelected('ijeoma.odunukwe@nigson.com') || isDemoSelected('admin@nigson.com')
                  ? 'bg-zinc-950 text-white'
                  : 'bg-white hover:bg-zinc-100 text-zinc-800 border border-zinc-200'"
              >
                Super Admin
              </button>
              <button
                type="button"
                (click)="fillDemo('adedamola.adeyemi@nigson.com')"
                class="py-2 px-2.5 text-[11px] font-semibold rounded text-center transition-colors cursor-pointer"
                [ngClass]="isDemoSelected('adedamola.adeyemi@nigson.com')
                  ? 'bg-zinc-950 text-white'
                  : 'bg-white hover:bg-zinc-100 text-zinc-800 border border-zinc-200'"
              >
                Project Director
              </button>
              <button
                type="button"
                (click)="fillDemo('olubukola.ladeinde@nigson.com')"
                class="py-2 px-2.5 text-[11px] font-semibold rounded text-center transition-colors cursor-pointer"
                [ngClass]="isDemoSelected('olubukola.ladeinde@nigson.com')
                  ? 'bg-zinc-950 text-white'
                  : 'bg-white hover:bg-zinc-100 text-zinc-800 border border-zinc-200'"
              >
                Sales Advisor
              </button>
              <button
                type="button"
                (click)="fillDemo('hospitality@nigson.com')"
                class="py-2 px-2.5 text-[11px] font-semibold rounded text-center transition-colors cursor-pointer"
                [ngClass]="isDemoSelected('hospitality@nigson.com')
                  ? 'bg-zinc-950 text-white'
                  : 'bg-white hover:bg-zinc-100 text-zinc-800 border border-zinc-200'"
              >
                Hospitality Desk
              </button>
              <button
                type="button"
                (click)="fillDemo('facilities@nigson.com')"
                class="py-2 px-2.5 text-[11px] font-semibold rounded text-center transition-colors cursor-pointer"
                [ngClass]="isDemoSelected('facilities@nigson.com')
                  ? 'bg-zinc-950 text-white'
                  : 'bg-white hover:bg-zinc-100 text-zinc-800 border border-zinc-200'"
              >
                Facility Manager
              </button>
              <button
                type="button"
                (click)="fillDemo('user@nigson.com')"
                class="py-2 px-2.5 text-[11px] font-semibold rounded text-center transition-colors cursor-pointer"
                [ngClass]="isDemoSelected('user@nigson.com')
                  ? 'bg-zinc-950 text-white'
                  : 'bg-white hover:bg-zinc-100 text-zinc-800 border border-zinc-200'"
              >
                Standard User
              </button>
            </div>
          </div>

          <div *ngIf="errorMessage()" class="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
            {{ errorMessage() }}
          </div>

          <form (ngSubmit)="handleLogin()" class="space-y-4 text-xs font-medium text-zinc-700">
            <div>
              <label class="block uppercase tracking-wider text-zinc-400 mb-1">Admin / Staff Email Address</label>
              <input
                type="email"
                required
                [(ngModel)]="email"
                name="email"
                placeholder="admin@nigson.com or user@nigson.com"
                class="w-full border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs outline-none focus:border-red-600 focus:bg-white rounded"
              />
            </div>

            <div>
              <div class="flex justify-between items-center mb-1">
                <label class="uppercase tracking-wider text-zinc-400">Password</label>
                <a routerLink="/forgot-password" class="text-red-600 hover:underline">Forgot password?</a>
              </div>
              <input
                type="password"
                required
                [(ngModel)]="password"
                name="password"
                placeholder="••••••••"
                class="w-full border border-zinc-300 bg-zinc-50 px-3.5 py-2.5 text-xs outline-none focus:border-red-600 focus:bg-white rounded"
              />
            </div>

            <button
              type="submit"
              class="btn-sweep w-full py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-widest rounded transition-all cursor-pointer"
            >
              Authenticate &amp; Enter Console
            </button>

            <p class="text-[11px] text-zinc-400 text-center pt-1">
              Staff accounts created in Admin → Users, Roles &amp; Permissions can also sign in with password <code class="font-mono text-zinc-600">admin123</code>.
            </p>
          </form>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  router = inject(Router);
  authService = inject(AuthService);

  email = 'ijeoma.odunukwe@nigson.com';
  password = 'admin123';
  errorMessage = signal<string | null>(null);
  year = new Date().getFullYear();

  isDemoSelected(demoEmail: string): boolean {
    return (this.email || '').trim().toLowerCase() === demoEmail.toLowerCase();
  }

  fillDemo(email: string = 'ijeoma.odunukwe@nigson.com') {
    this.email = email;
    this.password = 'admin123';
    this.errorMessage.set(null);
  }

  handleLogin() {
    this.errorMessage.set(null);
    const result = this.authService.authenticate(this.email, this.password);
    if (!result.ok) {
      this.errorMessage.set(result.error || 'Authentication failed.');
    }
  }
}
