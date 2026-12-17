import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ModalService } from '../../services/modal.service';
import { SeoService } from '../../services/seo.service';
import { AnalyticsService } from '../../services/analytics.service';
import { LocationMapComponent } from '../../components/location-map/location-map.component';
import { MediaVideoComponent } from '../../components/media-video/media-video.component';
import { properties, Property, FloorPlan, naira, usd, gbp, waLink } from '../../models/data';

@Component({
  selector: 'app-property-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, LocationMapComponent, MediaVideoComponent],
  template: `
    <div *ngIf="property()" class="min-h-dvh bg-white text-zinc-900 font-sans flex flex-col pt-16 sm:pt-20">
      <!-- Sticky Action Subheader -->
      <div class="sm:sticky sm:top-[64px] md:top-[68px] z-30 border-b border-zinc-200 bg-white/95 backdrop-blur-md py-3 px-4 sm:px-6 md:px-12 shadow-sm">
        <div class="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2.5 min-w-0">
            <a routerLink="/properties" class="flex items-center gap-1 text-xs text-zinc-500 hover:text-red-600 transition-colors font-semibold shrink-0">
              ← <span class="hidden sm:inline">Back to Properties</span><span class="sm:hidden">Properties</span>
            </a>
            <span class="text-zinc-300">|</span>
            <span class="text-xs font-semibold text-zinc-950 truncate max-w-[140px] sm:max-w-xs md:max-w-md">{{ property()!.title }}</span>
          </div>

          <div class="flex items-center gap-2 sm:gap-3">
            <!-- Currency Switcher -->
            <div class="flex items-center bg-zinc-100 rounded-full p-0.5 border border-zinc-200 text-xs font-semibold">
              <button
                *ngFor="let c of ['NGN', 'USD', 'GBP']"
                (click)="currency.set(c)"
                class="px-2.5 py-1 rounded-full transition-all text-[0.7rem]"
                [ngClass]="currency() === c ? 'bg-red-600 text-white shadow-sm' : 'text-zinc-500 hover:text-zinc-900'"
              >
                {{ c }}
              </button>
            </div>

            <button
              (click)="modalService.openInspection(property())"
              class="btn-sweep bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-xs font-bold uppercase tracking-wider transition-all"
            >
              Schedule Tour
            </button>
          </div>
        </div>
      </div>

      <!-- Main Layout -->
      <main class="mx-auto max-w-7xl px-4 sm:px-6 md:px-12 py-6 sm:py-8 w-full flex-1">
        <!-- Title & Location Header -->
        <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-zinc-100">
          <div>
            <div class="flex items-center gap-2 mb-2">
              <span class="px-2.5 py-0.5 text-[0.65rem] font-bold uppercase tracking-widest bg-red-600 text-white rounded">
                {{ property()!.status }}
              </span>
              <span class="text-xs uppercase tracking-widest font-semibold text-zinc-500">
                {{ property()!.category }} · {{ property()!.location }}
              </span>
            </div>
            <h1 class="font-serif text-3xl sm:text-4xl md:text-5xl font-medium text-zinc-950">
              {{ property()!.title }}
            </h1>
            <p *ngIf="property()!.tagline" class="mt-2 text-sm md:text-base text-zinc-600 font-light">
              {{ property()!.tagline }}
            </p>
          </div>

          <div class="text-left lg:text-right">
            <span class="text-xs uppercase tracking-widest font-semibold text-zinc-400 block">Acquisition Valuation</span>
            <span class="font-sans font-bold text-3xl sm:text-4xl text-red-600 tracking-tight tabular-nums">
              {{ formatPrice(property()!.price) }}
            </span>
            <span class="block text-xs text-zinc-500 mt-1">{{ property()!.titleDeed }}</span>
          </div>
        </div>

        <!-- Gallery Mosaic -->
        <div class="mt-8 grid gap-3 md:gap-4 grid-cols-2 md:grid-cols-4 md:grid-rows-2 md:h-[540px] rounded-2xl overflow-hidden bg-zinc-950">
          <!-- Main Hero Image (Col 1-2, Row 1-2) -->
          <div class="col-span-2 h-64 sm:h-80 md:h-full md:row-span-2 relative group overflow-hidden cursor-pointer" (click)="openLightbox(activeHeroIndex())">
            <img [src]="activeHeroImg()" [alt]="property()!.title" class="w-full h-full object-cover zoom-img" />
            <div class="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent"></div>
            <span class="absolute bottom-4 left-4 text-xs font-semibold text-white uppercase tracking-widest bg-black/55 backdrop-blur-md px-3 py-1 rounded">
              Photo {{ activeHeroIndex() + 1 }} of {{ allPhotos().length }}
            </span>
            <span class="absolute bottom-4 right-4 text-[0.68rem] font-bold text-white uppercase tracking-widest bg-black/65 group-hover:bg-red-600 transition-colors backdrop-blur-md px-3 py-1.5 rounded flex items-center gap-1.5">
              Expand View
            </span>
          </div>

          <!-- Secondary Image 1 -->
          <div class="h-28 sm:h-36 md:h-full relative group overflow-hidden cursor-pointer" (click)="openLightbox(allPhotos().length > 1 ? 1 : 0)">
            <img [src]="allPhotos()[1] || allPhotos()[0]" [alt]="property()!.title + ' perspective 2'" class="w-full h-full object-cover zoom-img" />
          </div>

          <!-- Secondary Image 2 -->
          <div class="h-28 sm:h-36 md:h-full relative group overflow-hidden cursor-pointer" (click)="openLightbox(allPhotos().length > 2 ? 2 : 0)">
            <img [src]="allPhotos()[2] || allPhotos()[0]" [alt]="property()!.title + ' perspective 3'" class="w-full h-full object-cover zoom-img" />
          </div>

          <!-- Secondary Image 3 -->
          <div class="h-28 sm:h-36 md:h-full relative group overflow-hidden cursor-pointer" (click)="openLightbox(allPhotos().length > 3 ? 3 : 0)">
            <img [src]="allPhotos()[3] || allPhotos()[0]" [alt]="property()!.title + ' perspective 4'" class="w-full h-full object-cover zoom-img" />
          </div>

          <!-- Secondary Image 4 with View All counter -->
          <div class="h-28 sm:h-36 md:h-full relative group overflow-hidden cursor-pointer bg-zinc-900" (click)="openLightbox(allPhotos().length > 4 ? 4 : 0)">
            <img [src]="allPhotos()[4] || allPhotos()[1] || allPhotos()[0]" [alt]="property()!.title + ' full gallery'" class="w-full h-full object-cover zoom-img filter brightness-75" />
            <div class="absolute inset-0 flex items-center justify-center bg-black/45 group-hover:bg-black/30 transition-colors text-white font-bold text-xs uppercase tracking-widest text-center px-2">
              View All Photos ({{ allPhotos().length }})
            </div>
          </div>
        </div>

        <!-- Complete Gallery Thumbnail Strip -->
        @if (allPhotos().length > 1) {
          <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-2.5 overflow-x-auto pb-1 max-w-full">
              @for (img of allPhotos(); track img; let idx = $index) {
                <button
                  type="button"
                  (click)="selectPreviewImg(img)"
                  (dblclick)="openLightbox(idx)"
                  class="relative shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition-all"
                  [ngClass]="activeHeroImg() === img ? 'border-red-600 ring-2 ring-red-600/25' : 'border-zinc-200 opacity-80 hover:opacity-100'"
                  [attr.aria-label]="'View photo ' + (idx + 1) + ' of ' + allPhotos().length"
                >
                  <img [src]="img" [alt]="property()!.title + ' photo ' + (idx + 1)" class="w-full h-full object-cover" />
                  <span class="absolute bottom-1 right-1 bg-black/70 text-white text-[0.6rem] font-bold px-1.5 rounded">
                    {{ idx + 1 }}
                  </span>
                </button>
              }
            </div>
            <button
              type="button"
              (click)="openLightbox(activeHeroIndex())"
              class="shrink-0 px-4 py-2 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 text-xs font-bold uppercase tracking-wider text-zinc-800 transition-colors"
            >
              Open Fullscreen Gallery ({{ allPhotos().length }})
            </button>
          </div>
        }

        <!-- 4-Column Key Metrics Banner -->
        <div class="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4 p-6 bg-zinc-50 border border-zinc-200/80 rounded-xl text-center">
          <div>
            <span class="text-[0.65rem] font-bold uppercase tracking-widest text-zinc-400 block">Bedrooms</span>
            <span class="font-sans font-bold text-2xl text-zinc-950 mt-1 block">{{ property()!.beds }} Suites</span>
          </div>
          <div>
            <span class="text-[0.65rem] font-bold uppercase tracking-widest text-zinc-400 block">Bathrooms</span>
            <span class="font-sans font-bold text-2xl text-zinc-950 mt-1 block">{{ property()!.baths }} En-Suite</span>
          </div>
          <div>
            <span class="text-[0.65rem] font-bold uppercase tracking-widest text-zinc-400 block">Gross Area</span>
            <span class="font-sans font-bold text-2xl text-zinc-950 mt-1 block">{{ property()!.size }} m²</span>
          </div>
          <div>
            <span class="text-[0.65rem] font-bold uppercase tracking-widest text-zinc-400 block">Delivery</span>
            <span class="font-sans font-bold text-2xl text-red-600 mt-1 block">{{ property()!.completionDate || 'Immediate' }}</span>
          </div>
        </div>

        <!-- Two-Column Editorial Details -->
        <div class="mt-12 grid gap-12 lg:grid-cols-3">
          <!-- Left Main Body (2 cols) -->
          <div class="lg:col-span-2 space-y-12">
            <!-- Architectural Summary -->
            <div>
              <p class="kicker text-red-600">Architectural Narrative</p>
              <h2 class="font-serif text-3xl font-medium text-zinc-950 mt-2">Bespoke Design & Living Standards</h2>
              <p class="mt-4 text-zinc-600 leading-relaxed text-base">
                {{ property()!.description || property()!.summary }}
              </p>
            </div>

            <!-- Key Amenities Grid -->
            <div>
              <p class="kicker text-red-600">Specifications</p>
              <h2 class="font-serif text-2xl font-medium text-zinc-950 mt-1 mb-4">Turnkey Luxury Amenities</h2>
              <div class="grid sm:grid-cols-2 gap-3">
                <div *ngFor="let am of property()!.amenities" class="flex items-center gap-3 p-3.5 bg-zinc-50 border border-zinc-200/80 rounded">
                  <div class="w-2 h-2 rounded-full bg-red-600 shrink-0"></div>
                  <span class="text-xs font-semibold text-zinc-800">{{ am }}</span>
                </div>
              </div>
            </div>

            <!-- Interactive Floor Plans -->
            <div *ngIf="property()!.floorPlans && property()!.floorPlans!.length > 0">
              <p class="kicker text-red-600">Architectural Layout</p>
              <h2 class="font-serif text-2xl font-medium text-zinc-950 mt-1 mb-4">Floor Plans & Room Matrix</h2>

              <div class="flex flex-wrap gap-2 border-b border-zinc-200 mb-6 pb-2">
                <button
                  *ngFor="let fp of property()!.floorPlans!; let idx = index"
                  (click)="activeFloorIdx.set(idx)"
                  class="px-4 py-2 text-xs font-bold uppercase tracking-wider rounded transition-all"
                  [ngClass]="activeFloorIdx() === idx ? 'bg-zinc-950 text-white' : 'bg-zinc-100 text-zinc-600 hover:text-zinc-900'"
                >
                  {{ fp.level }}
                </button>
              </div>

              <div class="p-4 sm:p-6 bg-zinc-50 border border-zinc-200 rounded-xl">
                <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <h3 class="font-serif text-xl sm:text-2xl font-medium text-zinc-950">{{ currentFloor()!.name }}</h3>
                  <span class="font-sans font-bold text-red-600 text-base">{{ currentFloor()!.sqm }} m²</span>
                </div>
                <p class="text-xs text-zinc-600 leading-relaxed mb-4">{{ currentFloor()!.description }}</p>
                <div class="flex flex-wrap gap-2">
                  <span *ngFor="let r of currentFloor()!.rooms" class="px-3 py-1 bg-white border border-zinc-200 rounded text-xs font-medium text-zinc-700">
                    {{ r }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Video Walkthrough -->
            <app-media-video
              [videoUrl]="property()!.videoUrl"
              [title]="property()!.title + ' Video Walkthrough'"
            ></app-media-video>

            <!-- Travel Times -->
            <div *ngIf="property()!.travelTimes && property()!.travelTimes!.length > 0">
              <p class="kicker text-red-600">Connectivity</p>
              <h2 class="font-serif text-2xl font-medium text-zinc-950 mt-1 mb-4">Prime Corridor Travel Times</h2>
              <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div *ngFor="let tt of property()!.travelTimes!" class="p-4 bg-zinc-50 border border-zinc-200 rounded text-center">
                  <span class="font-sans font-bold text-xl text-red-600 block">{{ tt.time }}</span>
                  <span class="text-xs text-zinc-500 font-medium mt-1 block">{{ tt.place }}</span>
                </div>
              </div>
            </div>

            <!-- Interactive Map -->
            <app-location-map
              [title]="property()!.title"
              [location]="property()!.location"
              [address]="property()!.address || ''"
              [coordinates]="property()!.coordinates"
            ></app-location-map>
          </div>

          <!-- Right Sidebar (1 col) -->
          <div class="space-y-6">
            <!-- Inspection Card -->
            <div class="p-6 bg-zinc-950 text-white rounded-xl shadow-lg border border-white/10">
              <p class="kicker text-red-500">Private Viewing</p>
              <h3 class="font-serif text-2xl font-medium mt-1">Book an On-Site Inspection</h3>
              <p class="text-xs text-zinc-400 mt-2 leading-relaxed">
                Experience the residence with an executive portfolio manager. In-person or 4K live video tour available.
              </p>
              <button
                (click)="modalService.openInspection(property())"
                class="w-full mt-6 py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-widest rounded transition-all"
              >
                Schedule VIP Inspection
              </button>
              <a
                [href]="waLink('Hello Nigson Concierge, I would like to schedule a viewing for ' + property()!.title + '.')"
                target="_blank"
                class="w-full mt-3 py-3 border border-zinc-700 hover:border-zinc-500 text-zinc-300 font-bold text-xs uppercase tracking-widest rounded text-center block transition-all"
              >
                WhatsApp Advisor
              </a>
            </div>

            <!-- Land Title Assurance -->
            <div class="p-6 bg-zinc-50 border border-zinc-200 rounded-xl">
              <div class="flex items-center gap-2 text-red-600 text-xs font-bold uppercase tracking-wider mb-2">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
                Title Perfection
              </div>
              <p class="text-xs text-zinc-600 leading-relaxed">
                All Nigson land titles hold unassailable Governor’s Consent and Federal/State C of O. Conveyancing backed by legal indemnity protection.
              </p>
            </div>
          </div>
        </div>
      </main>

      <!-- Fullscreen Photo Gallery Lightbox -->
      @if (lightboxOpen() && property()) {
        <div
          class="fixed inset-0 z-[100] bg-zinc-950/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6"
          (click)="closeLightbox()"
          (window:keydown.escape)="closeLightbox()"
          (window:keydown.arrowleft)="prevPhoto()"
          (window:keydown.arrowright)="nextPhoto()"
        >
          <!-- Header -->
          <div class="flex items-center justify-between text-white max-w-6xl w-full mx-auto" (click)="$event.stopPropagation()">
            <div>
              <p class="text-[0.68rem] uppercase tracking-[0.2em] text-zinc-400 font-semibold">
                {{ property()!.location }} · Property Gallery
              </p>
              <h3 class="font-display text-lg sm:text-xl font-bold text-white">
                {{ property()!.title }}
              </h3>
            </div>
            <div class="flex items-center gap-3">
              <span class="px-3 py-1 rounded-full bg-white/10 text-xs font-bold tracking-wider">
                {{ lightboxIndex() + 1 }} / {{ allPhotos().length }}
              </span>
              <button
                type="button"
                (click)="closeLightbox()"
                class="w-10 h-10 rounded-full bg-white/10 hover:bg-red-600 text-white flex items-center justify-center text-xl font-bold transition-colors"
                aria-label="Close gallery"
              >
                ×
              </button>
            </div>
          </div>

          <!-- Main Stage -->
          <div class="relative flex-1 flex items-center justify-center my-4 max-w-6xl w-full mx-auto min-h-0" (click)="$event.stopPropagation()">
            @if (allPhotos().length > 1) {
              <button
                type="button"
                (click)="prevPhoto()"
                class="absolute left-2 sm:left-4 z-10 w-11 h-11 rounded-full bg-black/60 hover:bg-red-600 text-white flex items-center justify-center text-2xl transition-colors border border-white/15"
                aria-label="Previous photo"
              >
                ‹
              </button>
            }

            <img
              [src]="allPhotos()[lightboxIndex()]"
              [alt]="property()!.title + ' gallery image ' + (lightboxIndex() + 1)"
              class="max-h-full max-w-full object-contain rounded-xl shadow-2xl select-none"
            />

            @if (allPhotos().length > 1) {
              <button
                type="button"
                (click)="nextPhoto()"
                class="absolute right-2 sm:right-4 z-10 w-11 h-11 rounded-full bg-black/60 hover:bg-red-600 text-white flex items-center justify-center text-2xl transition-colors border border-white/15"
                aria-label="Next photo"
              >
                ›
              </button>
            }
          </div>

          <!-- Thumbnail Strip -->
          <div class="flex items-center justify-center gap-2.5 overflow-x-auto py-1 max-w-5xl w-full mx-auto" (click)="$event.stopPropagation()">
            @for (img of allPhotos(); track img; let idx = $index) {
              <button
                type="button"
                (click)="openLightbox(idx)"
                class="relative shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition-all"
                [ngClass]="lightboxIndex() === idx ? 'border-red-600 scale-105 opacity-100' : 'border-white/20 opacity-55 hover:opacity-90'"
                [attr.aria-label]="'Select gallery photo ' + (idx + 1)"
              >
                <img [src]="img" [alt]="property()!.title + ' thumbnail ' + (idx + 1)" class="w-full h-full object-cover" />
              </button>
            }
          </div>
        </div>
      }
    </div>
  `
})
export class PropertyDetailComponent {
  route = inject(ActivatedRoute);
  modalService = inject(ModalService);
  seoService = inject(SeoService);
  analyticsService = inject(AnalyticsService);

  property = signal<Property | null>(null);
  currency = signal<string>('NGN');
  selectedImg = signal<string>('');
  activeFloorIdx = signal<number>(0);
  lightboxOpen = signal<boolean>(false);
  lightboxIndex = signal<number>(0);

  waLink = waLink;

  constructor() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      const found =
        properties.find(p => p.id === id) ||
        properties.find(p => p.isPublished !== false) ||
        properties[0];
      this.property.set(found);
      this.selectedImg.set(found.image);
      this.activeFloorIdx.set(0);
      this.lightboxOpen.set(false);
      this.lightboxIndex.set(0);

      this.analyticsService.track('property_view', {
        id: found.id,
        title: found.title,
        price: found.price
      });
      this.seoService.update({
        title: `${found.title} (${found.location}) — Nigson Properties Limited`,
        description: found.summary || found.tagline || found.title,
        path: `/properties/${found.id}`,
        image: found.image,
        schema: {
          '@context': 'https://schema.org',
          '@type': 'RealEstateListing',
          name: found.title,
          description: found.description || found.summary,
          url: `https://nigsonproperties.com/properties/${found.id}`,
          offers: {
            '@type': 'Offer',
            price: found.price,
            priceCurrency: 'NGN'
          }
        }
      });
    });
  }

  allPhotos(): string[] {
    const p = this.property();
    if (!p) return [];
    return Array.from(new Set([p.image, ...(p.gallery || [])].filter(Boolean)));
  }

  activeHeroImg(): string {
    const photos = this.allPhotos();
    return this.selectedImg() || photos[0] || '';
  }

  activeHeroIndex(): number {
    const photos = this.allPhotos();
    const idx = photos.indexOf(this.activeHeroImg());
    return idx >= 0 ? idx : 0;
  }

  selectPreviewImg(img: string) {
    this.selectedImg.set(img);
  }

  openLightbox(index: number) {
    const photos = this.allPhotos();
    if (!photos.length) return;
    const normalized = ((index % photos.length) + photos.length) % photos.length;
    this.lightboxIndex.set(normalized);
    this.selectedImg.set(photos[normalized]);
    this.lightboxOpen.set(true);
  }

  closeLightbox() {
    this.lightboxOpen.set(false);
  }

  prevPhoto() {
    this.openLightbox(this.lightboxIndex() - 1);
  }

  nextPhoto() {
    this.openLightbox(this.lightboxIndex() + 1);
  }

  currentFloor(): FloorPlan | null {
    const p = this.property();
    if (!p || !p.floorPlans || p.floorPlans.length === 0) return null;
    return p.floorPlans[this.activeFloorIdx()] || p.floorPlans[0];
  }

  formatPrice(price: number): string {
    if (this.currency() === 'USD') return usd(this.property()?.usdPrice || Math.round(price / 1500));
    if (this.currency() === 'GBP') return gbp(this.property()?.gbpPrice || Math.round(price / 1920));
    return naira(price);
  }
}
