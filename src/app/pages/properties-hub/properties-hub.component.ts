import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SubpageHeroComponent } from '../../components/subpage-hero/subpage-hero.component';
import { ModalService } from '../../services/modal.service';
import { properties, Property, naira, waLink } from '../../models/data';
import { CmsService } from '../../services/cms.service';

@Component({
  selector: 'app-properties-hub',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, SubpageHeroComponent],
  template: `
    <div class="min-h-dvh bg-white text-zinc-900 font-sans flex flex-col">
      <div *ngIf="cmsService.isSectionVisible('properties', 'hero')">
        <app-subpage-hero
          [kicker]="cms.hero.kicker"
          [title]="cms.hero.title"
          [highlight]="cms.hero.highlight"
          [subtitle]="cms.hero.subtitle"
          [breadcrumbs]="[{ label: 'Properties' }]"
          [bgImage]="cms.hero.bgImage"
        >
          <div class="flex flex-wrap items-center justify-center gap-6 text-xs text-zinc-300 font-medium">
            <span *ngFor="let b of cms.hero.badges" class="flex items-center gap-1.5">
              <span class="w-1.5 h-1.5 rounded-full bg-red-500"></span> {{ b }}
            </span>
          </div>
        </app-subpage-hero>
      </div>

      <main class="flex-1 mx-auto max-w-7xl px-4 sm:px-6 md:px-12 py-8 sm:py-12 w-full">
        <!-- Hub Header -->
        <div
          id="hub-header"
          *ngIf="cmsService.isSectionVisible('properties', 'hubHeader')"
          class="mb-6 sm:mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4"
        >
          <div>
            <h2 class="font-serif text-2xl sm:text-3xl md:text-4xl font-medium text-zinc-950">{{ cms.hubHeader.title }}</h2>
            <p class="mt-1.5 text-sm text-zinc-500 max-w-2xl">{{ cms.hubHeader.subtitle }}</p>
          </div>
        </div>
        <!-- Sticky Filter Bar -->
        <div class="lg:sticky lg:top-[68px] z-30 rounded-2xl border border-zinc-200/90 bg-white/95 p-4 sm:p-5 shadow-lg backdrop-blur-md mb-8 sm:mb-10">
          <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-zinc-100">
            <!-- Search Input -->
            <div class="relative flex-1 lg:max-w-md w-full">
              <svg class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
              <input
                type="text"
                [(ngModel)]="search"
                placeholder="Search by residence title, neighborhood..."
                class="w-full rounded-full border border-zinc-200 bg-zinc-50 pl-10 pr-4 py-2 text-xs outline-none focus:border-red-600 focus:bg-white"
              />
            </div>

            <!-- Category Pills -->
            <div class="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                *ngFor="let cat of categories"
                (click)="selectedCategory.set(cat)"
                class="px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all"
                [ngClass]="selectedCategory() === cat ? 'bg-red-600 text-white shadow-sm' : 'bg-zinc-100 text-zinc-600 hover:text-zinc-950'"
              >
                {{ cat }}
              </button>
            </div>
          </div>

          <!-- Secondary Filters & Controls -->
          <div class="flex flex-wrap items-center justify-between gap-4 pt-4 text-xs font-medium text-zinc-600">
            <div class="flex flex-wrap items-center gap-3">
              <!-- Location Filter -->
              <select
                [(ngModel)]="selectedLocation"
                class="rounded border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs outline-none focus:border-red-600"
              >
                <option value="All">All Locations</option>
                <option *ngFor="let loc of locations" [value]="loc">{{ loc }}</option>
              </select>

              <!-- Bedroom Filter -->
              <select
                [(ngModel)]="selectedBeds"
                class="rounded border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs outline-none focus:border-red-600"
              >
                <option value="All">All Bedrooms</option>
                <option value="3">3+ Bedrooms</option>
                <option value="4">4+ Bedrooms</option>
                <option value="5">5+ Bedrooms</option>
              </select>

              <!-- Status Filter -->
              <select
                [(ngModel)]="selectedStatus"
                class="rounded border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs outline-none focus:border-red-600"
              >
                <option value="All">All Statuses</option>
                <option value="Ready for Handover">Ready for Handover</option>
                <option value="Off-Plan">Off-Plan</option>
              </select>

              <!-- Price Range Filter -->
              <select
                [(ngModel)]="selectedPriceRange"
                class="rounded border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs outline-none focus:border-red-600"
              >
                <option value="All">All Price Ranges</option>
                <option value="under-300m">Under ₦300M</option>
                <option value="300m-600m">₦300M – ₦600M</option>
                <option value="600m-1.5b">₦600M – ₦1.5B</option>
                <option value="1.5b-plus">₦1.5B+</option>
              </select>

              <button
                *ngIf="hasActiveFilters()"
                type="button"
                (click)="resetFilters()"
                class="px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
              >
                Reset
              </button>
            </div>

            <div class="flex items-center gap-4">
              <!-- Sort -->
              <div class="flex items-center gap-2">
                <span class="text-zinc-400">Sort by:</span>
                <select
                  [(ngModel)]="sortBy"
                  class="rounded border border-zinc-200 bg-zinc-50 px-2 py-1.5 text-xs outline-none focus:border-red-600"
                >
                  <option value="featured">Featured</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="price-asc">Price: Low to High</option>
                </select>
              </div>

              <!-- View Mode Toggle -->
              <div class="flex items-center bg-zinc-100 rounded p-0.5 border border-zinc-200">
                <button
                  (click)="viewMode.set('grid')"
                  class="p-1 rounded transition-colors"
                  [ngClass]="viewMode() === 'grid' ? 'bg-white shadow-sm text-zinc-950' : 'text-zinc-400 hover:text-zinc-700'"
                  title="Grid View"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"></path></svg>
                </button>
                <button
                  (click)="viewMode.set('list')"
                  class="p-1 rounded transition-colors"
                  [ngClass]="viewMode() === 'list' ? 'bg-white shadow-sm text-zinc-950' : 'text-zinc-400 hover:text-zinc-700'"
                  title="List View"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Result Stats -->
        <div class="mb-6 flex justify-between items-center text-xs text-zinc-500 font-semibold uppercase tracking-wider">
          <span>Showing {{ filtered().length }} Exclusive Residences</span>
        </div>

        <!-- Grid View -->
        <div *ngIf="viewMode() === 'grid'" class="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <article
            *ngFor="let p of filtered()"
            class="lux-card group bg-white border border-zinc-200/90 rounded-sm overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div class="relative aspect-[4/3] overflow-hidden bg-zinc-950 group/media">
                <img [src]="getCardPhoto(p)" [alt]="p.title" class="zoom-img h-full w-full object-cover" />
                <div class="absolute left-4 top-4 flex gap-2">
                  <span class="flex items-center gap-1 bg-white/95 px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.15em] text-zinc-900 shadow-sm">
                    {{ p.location }}
                  </span>
                  <span
                    class="px-2.5 py-1 text-[0.62rem] font-bold uppercase tracking-[0.15em] text-white shadow-sm"
                    [ngClass]="p.status === 'Off-Plan' ? 'bg-red-600' : 'bg-zinc-950'"
                  >
                    {{ p.status }}
                  </span>
                </div>
                @if (getCardPhotos(p).length > 1) {
                  <button
                    type="button"
                    (click)="cycleCardPhoto($event, p, -1)"
                    class="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/60 hover:bg-red-600 text-white flex items-center justify-center text-lg leading-none transition-colors shadow-md"
                    aria-label="Previous property photo"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    (click)="cycleCardPhoto($event, p, 1)"
                    class="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/60 hover:bg-red-600 text-white flex items-center justify-center text-lg leading-none transition-colors shadow-md"
                    aria-label="Next property photo"
                  >
                    ›
                  </button>
                  <span class="absolute bottom-3 left-3 z-10 bg-black/70 backdrop-blur-sm text-white text-[0.62rem] font-bold uppercase tracking-widest px-2.5 py-1 rounded">
                    Photo {{ getCardPhotoIdx(p) + 1 }} / {{ getCardPhotos(p).length }}
                  </span>
                }
              </div>
              @if (getCardPhotos(p).length > 1) {
                <div class="flex items-center gap-1.5 overflow-x-auto p-1.5 bg-zinc-950 border-t border-zinc-800/80">
                  @for (img of getCardPhotos(p); track img; let idx = $index) {
                    <button
                      type="button"
                      (click)="setCardPhoto($event, p, idx)"
                      class="relative shrink-0 w-16 h-11 overflow-hidden rounded border transition-all"
                      [ngClass]="getCardPhotoIdx(p) === idx ? 'border-red-500 ring-1 ring-red-500 opacity-100' : 'border-transparent opacity-60 hover:opacity-100'"
                      [attr.aria-label]="'View photo ' + (idx + 1) + ' for ' + p.title"
                    >
                      <img [src]="img" [alt]="p.title + ' photo ' + (idx + 1)" loading="lazy" class="w-full h-full object-cover" />
                    </button>
                  }
                </div>
              }

              <div class="p-6">
                <p class="text-[0.65rem] uppercase tracking-[0.25em] text-zinc-400 font-semibold">{{ p.category }}</p>
                <h3 class="mt-2 text-2xl font-serif text-zinc-950 leading-tight group-hover:text-red-600 transition-colors">
                  <a [routerLink]="['/properties', p.id]">{{ p.title }}</a>
                </h3>
                <p class="mt-2 text-xs text-zinc-600 line-clamp-2 leading-relaxed">{{ p.summary }}</p>

                <div class="mt-5 flex items-center gap-4 border-y border-zinc-100 py-3 text-xs text-zinc-500">
                  <span>{{ p.beds }} Beds</span>
                  <span>{{ p.baths }} Baths</span>
                  <span>{{ p.size }} sqm</span>
                  <span class="ml-auto text-red-600 font-semibold">Solar Redundant</span>
                </div>
              </div>
            </div>

            <div class="p-6 pt-0">
              <div class="flex items-center justify-between mb-4">
                <span class="font-sans font-bold text-2xl tracking-tight text-red-600 tabular-nums">
                  {{ naira(p.price) }}
                </span>
                <span class="text-xs text-zinc-400">{{ p.titleDeed?.includes('Federal') ? 'Federal C of O' : 'Governor Consent' }}</span>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  (click)="modalService.openInspection(p)"
                  class="btn-sweep py-2.5 text-center text-xs font-bold uppercase tracking-wider bg-zinc-950 text-white hover:bg-red-600 rounded transition-colors"
                >
                  Schedule Tour
                </button>
                <a
                  [routerLink]="['/properties', p.id]"
                  class="py-2.5 text-center text-xs font-bold uppercase tracking-wider border border-zinc-300 text-zinc-700 hover:border-red-600 hover:text-red-600 rounded transition-colors"
                >
                  View Details
                </a>
              </div>
            </div>
          </article>
        </div>

        <!-- List View -->
        <div *ngIf="viewMode() === 'list'" class="space-y-6">
          <article
            *ngFor="let p of filtered()"
            class="group bg-white border border-zinc-200/90 rounded-sm overflow-hidden flex flex-col md:flex-row hover:border-red-500/40 hover:shadow-lg transition-all"
          >
            <div class="relative md:w-80 md:shrink-0 aspect-[4/3] md:aspect-auto overflow-hidden bg-zinc-950 group/media">
              <img [src]="getCardPhoto(p)" [alt]="p.title" class="zoom-img h-full w-full object-cover" />
              <div class="absolute left-3 top-3 flex items-center gap-1.5">
                <span class="px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wider bg-red-600 text-white rounded">
                  {{ p.status }}
                </span>
                @if (getCardPhotos(p).length > 1) {
                  <span class="px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wider bg-black/70 text-white rounded">
                    {{ getCardPhotoIdx(p) + 1 }} / {{ getCardPhotos(p).length }}
                  </span>
                }
              </div>
              @if (getCardPhotos(p).length > 1) {
                <button
                  type="button"
                  (click)="cycleCardPhoto($event, p, -1)"
                  class="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-black/60 hover:bg-red-600 text-white flex items-center justify-center text-base leading-none transition-colors shadow"
                  aria-label="Previous property photo"
                >
                  ‹
                </button>
                <button
                  type="button"
                  (click)="cycleCardPhoto($event, p, 1)"
                  class="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-black/60 hover:bg-red-600 text-white flex items-center justify-center text-base leading-none transition-colors shadow"
                  aria-label="Next property photo"
                >
                  ›
                </button>
                <div class="absolute inset-x-0 bottom-0 z-10 p-1.5 bg-gradient-to-t from-black/85 via-black/55 to-transparent flex items-center gap-1.5 overflow-x-auto">
                  @for (img of getCardPhotos(p); track img; let idx = $index) {
                    <button
                      type="button"
                      (click)="setCardPhoto($event, p, idx)"
                      class="relative shrink-0 w-12 h-8 overflow-hidden rounded border transition-all"
                      [ngClass]="getCardPhotoIdx(p) === idx ? 'border-red-500 opacity-100' : 'border-white/25 opacity-65 hover:opacity-100'"
                      [attr.aria-label]="'View photo ' + (idx + 1) + ' for ' + p.title"
                    >
                      <img [src]="img" [alt]="p.title + ' photo ' + (idx + 1)" loading="lazy" class="w-full h-full object-cover" />
                    </button>
                  }
                </div>
              }
            </div>

            <div class="p-6 flex-1 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between text-xs text-zinc-400 uppercase tracking-widest font-semibold mb-1">
                  <span>{{ p.category }}</span>
                  <span class="text-red-600">{{ p.location }}</span>
                </div>
                <h3 class="font-serif text-2xl md:text-3xl font-medium text-zinc-950 group-hover:text-red-600 transition-colors">
                  <a [routerLink]="['/properties', p.id]">{{ p.title }}</a>
                </h3>
                <p class="mt-2 text-xs md:text-sm text-zinc-600 leading-relaxed">{{ p.summary }}</p>

                <div class="mt-4 flex flex-wrap gap-4 text-xs text-zinc-500">
                  <span><strong>{{ p.beds }}</strong> Bedrooms</span>
                  <span><strong>{{ p.baths }}</strong> Bathrooms</span>
                  <span><strong>{{ p.size }}</strong> sqm Built</span>
                  <span><strong>Title:</strong> {{ p.titleDeed || 'Governor Consent' }}</span>
                </div>
              </div>

              <div class="mt-6 pt-4 border-t border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p class="font-sans font-bold text-2xl text-red-600 tabular-nums">
                  {{ naira(p.price) }}
                </p>
                <div class="flex gap-2">
                  <button
                    (click)="modalService.openInspection(p)"
                    class="px-4 py-2 bg-zinc-950 text-white text-xs font-bold uppercase tracking-wider rounded hover:bg-red-600 transition-colors"
                  >
                    Schedule Tour
                  </button>
                  <a
                    [routerLink]="['/properties', p.id]"
                    class="px-4 py-2 border border-zinc-300 text-zinc-800 text-xs font-bold uppercase tracking-wider rounded hover:border-red-600 hover:text-red-600 transition-colors"
                  >
                    Full Dossier →
                  </a>
                </div>
              </div>
            </div>
          </article>
        </div>

        <!-- Off-Market CTA Banner -->
        <section
          id="cta-banner"
          *ngIf="cmsService.isSectionVisible('properties', 'ctaBanner')"
          class="mt-12 sm:mt-16 relative rounded-3xl overflow-hidden bg-zinc-950 text-white p-6 sm:p-8 md:p-14 shadow-xl border border-zinc-800"
        >
          <img
            [src]="cms.ctaBanner.bgImage || '/assets/villa.jpg'"
            [alt]="cms.ctaBanner.title"
            class="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none"
          />
          <div class="relative z-10 max-w-2xl space-y-4">
            <span class="text-xs font-bold uppercase tracking-widest text-red-500 block">Private Client Advisory</span>
            <h2 class="font-serif text-3xl md:text-4xl font-medium leading-tight">{{ cms.ctaBanner.title }}</h2>
            <p class="text-sm text-zinc-300 font-light leading-relaxed">{{ cms.ctaBanner.subtitle }}</p>
            <div class="pt-2">
              <button
                (click)="modalService.openInspection()"
                class="btn-sweep px-7 py-3.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold uppercase tracking-widest rounded transition-all cursor-pointer"
              >
                {{ cms.ctaBanner.buttonText || 'Request VIP Advisory Consultation' }}
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  `
})
export class PropertiesHubComponent {
  modalService = inject(ModalService);
  cmsService = inject(CmsService);
  get cms() {
    return this.cmsService.cmsData().properties;
  }

  allProperties = properties;
  search = '';
  selectedCategory = signal('All');
  selectedLocation = 'All';
  selectedBeds = 'All';
  selectedStatus = 'All';
  selectedPriceRange = 'All';
  sortBy = 'featured';
  viewMode = signal<'grid' | 'list'>('grid');
  cardPhotoIndex = signal<Record<string, number>>({});

  get publishedProperties(): Property[] {
    return this.allProperties.filter(p => p.isPublished !== false);
  }

  get categories(): string[] {
    return ['All', ...Array.from(new Set(this.publishedProperties.map(p => p.category)))];
  }

  get locations(): string[] {
    return Array.from(new Set(this.publishedProperties.map(p => p.location).filter(Boolean)));
  }

  hasActiveFilters(): boolean {
    return Boolean(
      this.search ||
      this.selectedCategory() !== 'All' ||
      this.selectedLocation !== 'All' ||
      this.selectedBeds !== 'All' ||
      this.selectedStatus !== 'All' ||
      this.selectedPriceRange !== 'All'
    );
  }

  resetFilters() {
    this.search = '';
    this.selectedCategory.set('All');
    this.selectedLocation = 'All';
    this.selectedBeds = 'All';
    this.selectedStatus = 'All';
    this.selectedPriceRange = 'All';
  }

  naira = naira;
  waLink = waLink;

  getCardPhotos(p: (typeof properties)[number]): string[] {
    return Array.from(new Set([p.image, ...(p.gallery || [])].filter(Boolean)));
  }

  getCardPhotoIdx(p: (typeof properties)[number]): number {
    const photos = this.getCardPhotos(p);
    if (!photos.length) return 0;
    const raw = this.cardPhotoIndex()[p.id] ?? 0;
    return ((raw % photos.length) + photos.length) % photos.length;
  }

  getCardPhoto(p: (typeof properties)[number]): string {
    const photos = this.getCardPhotos(p);
    return photos[this.getCardPhotoIdx(p)] || p.image;
  }

  setCardPhoto(event: Event, p: (typeof properties)[number], idx: number) {
    event.preventDefault();
    event.stopPropagation();
    const photos = this.getCardPhotos(p);
    if (!photos.length) return;
    const normalized = ((idx % photos.length) + photos.length) % photos.length;
    this.cardPhotoIndex.update(curr => ({ ...curr, [p.id]: normalized }));
  }

  cycleCardPhoto(event: Event, p: (typeof properties)[number], delta: number) {
    this.setCardPhoto(event, p, this.getCardPhotoIdx(p) + delta);
  }

  filtered(): Property[] {
    return this.publishedProperties
      .filter(p => {
        const matchesSearch =
          !this.search ||
          p.title.toLowerCase().includes(this.search.toLowerCase()) ||
          p.location.toLowerCase().includes(this.search.toLowerCase()) ||
          p.summary.toLowerCase().includes(this.search.toLowerCase());

        const matchesCategory =
          this.selectedCategory() === 'All' || p.category === this.selectedCategory();

        const matchesLocation =
          this.selectedLocation === 'All' || p.location === this.selectedLocation;

        const matchesBeds =
          this.selectedBeds === 'All' || p.beds >= Number(this.selectedBeds);

        const matchesStatus =
          this.selectedStatus === 'All' || p.status === this.selectedStatus;

        const matchesPrice =
          this.selectedPriceRange === 'All' ||
          (this.selectedPriceRange === 'under-300m' && p.price < 300_000_000) ||
          (this.selectedPriceRange === '300m-600m' && p.price >= 300_000_000 && p.price <= 600_000_000) ||
          (this.selectedPriceRange === '600m-1.5b' && p.price > 600_000_000 && p.price <= 1_500_000_000) ||
          (this.selectedPriceRange === '1.5b-plus' && p.price > 1_500_000_000);

        return matchesSearch && matchesCategory && matchesLocation && matchesBeds && matchesStatus && matchesPrice;
      })
      .sort((a, b) => {
        if (this.sortBy === 'price-desc') return b.price - a.price;
        if (this.sortBy === 'price-asc') return a.price - b.price;
        return 0;
      });
  }
}
