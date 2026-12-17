import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar.component';
import { FooterComponent } from './components/footer/footer.component';
import { InspectionModalComponent } from './components/inspection-modal/inspection-modal.component';
import { BrochureModalComponent } from './components/brochure-modal/brochure-modal.component';
import { AnalyticsService } from './services/analytics.service';
import { SeoService } from './services/seo.service';
import { filter } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    NavbarComponent,
    FooterComponent,
    InspectionModalComponent,
    BrochureModalComponent
  ],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  router = inject(Router);
  analytics = inject(AnalyticsService);
  seo = inject(SeoService);
  isAdminPage = signal<boolean>(false);

  constructor() {
    this.handleRoute(this.router.url);
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      this.handleRoute(event.urlAfterRedirects || event.url);
    });
  }

  private handleRoute(url: string) {
    const cleanUrl = url ? url.split('?')[0].split('#')[0] : '/';
    const isAdmin = cleanUrl.startsWith('/admin');
    this.isAdminPage.set(isAdmin);

    if (!isAdmin) {
      this.analytics.track('page_view', { path: cleanUrl || '/' });
      const routeMeta: Record<string, { title: string; description: string }> = {
        '/': {
          title: 'Nigson Properties Limited — Architectural Luxury Across Lagos & Abuja',
          description: 'Luxury smart terraces, waterfront villas, master-planned communities, and serviced short-stay apartments across Lagos.'
        },
        '/properties': {
          title: 'Exclusive Properties Portfolio — Nigson Properties Limited',
          description: 'Search and filter verified luxury villas and smart terraces across Banana Island, Ikoyi, Ologolo, and Osapa.'
        },
        '/projects': {
          title: 'Master Developments Matrix — Nigson Properties Limited',
          description: 'Explore completed and ongoing Nigson master-planned communities and infrastructure enclaves.'
        },
        '/short-stay': {
          title: 'Executive Short-Stay Suites — Nigson Properties Limited',
          description: 'Reserve serviced luxury short-let apartments in Ikoyi, Lekki, Victoria Island, and Abuja with instant availability checks.'
        },
        '/services': {
          title: 'Core Real Estate Services — Nigson Properties Limited',
          description: 'Building construction, project development, facility management, sales advisory, and luxury hospitality.'
        },
        '/about': {
          title: 'Corporate Pedigree & Leadership — Nigson Properties Limited',
          description: 'Meet Nigson Properties Limited leadership, CAMA governance heritage, values, and official brand identity.'
        },
        '/contact': {
          title: 'Corporate Headquarters & VIP Desk — Nigson Properties Limited',
          description: 'Contact our Lekki Phase 1 headquarters, schedule a private inspection, or connect via WhatsApp concierge.'
        }
      };
      const meta = routeMeta[cleanUrl];
      if (meta) {
        this.seo.update({
          title: meta.title,
          description: meta.description,
          path: cleanUrl
        });
      }
    }
  }
}
