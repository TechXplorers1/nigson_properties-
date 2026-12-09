import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SubpageHeroComponent } from '../../components/subpage-hero/subpage-hero.component';
import { suites, Suite, naira, waLink } from '../../models/data';
import { CmsService } from '../../services/cms.service';

@Component({
  selector: 'app-short-stay-hub',
  standalone: true,
  imports: [CommonModule, RouterLink, SubpageHeroComponent],
  template: `
    <div class="min-h-dvh bg-[#0B0C10] text-white font-sans flex flex-col">
      <div *ngIf="cmsService.isSectionVisible('shortStay', 'hero')">
        <app-subpage-hero
          [kicker]="cms.hero.kicker"
          [title]="cms.hero.title"
          [highlight]="cms.hero.highlight"
          [subtitle]="cms.hero.subtitle"
          [breadcrumbs]="[{ label: 'Short Stay' }]"
          [bgImage]="cms.hero.bgImage"
        >
          <div class="flex flex-wrap items-center justify-center gap-6 text-xs text-zinc-300 font-medium">
            <span *ngFor="let b of cms.hero.badges" class="flex items-center gap-1.5">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> {{ b }}
            </span>
          </div>
        </app-subpage-hero>
      </div>

      <main class="flex-1 mx-auto max-w-7xl px-4 sm:px-6 md:px-12 py-10 sm:py-12 w-full">
        <div class="grid gap-6 sm:gap-8 lg:gap-10 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          <article
            *ngFor="let s of allSuites"
            class="lux-card group border border-white/10 bg-[#16171F] rounded-2xl overflow-hidden flex flex-col justify-between shadow-xl"
          >
            <div>
              <div class="relative aspect-[4/3] overflow-hidden bg-black group/media">
                <img [src]="getSuitePhoto(s)" [alt]="s.name" class="zoom-img h-full w-full object-cover" />
                <div class="absolute left-4 top-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded text-xs uppercase tracking-widest text-zinc-300 font-semibold border border-white/10">
                  {{ s.location }}
                </div>
                <img
                  src="/assets/nigson-shortlet-logo.png"
                  alt="Nigson Shortlet"
                  class="absolute right-3 top-3 h-7 w-auto rounded bg-white/95 px-2 py-1 shadow-sm object-contain"
                />
                @if (getSuitePhotos(s).length > 1) {
                  <button
                    type="button"
                    (click)="cycleSuitePhoto($event, s, -1)"
                    class="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/65 hover:bg-red-600 text-white flex items-center justify-center text-lg leading-none transition-colors shadow"
                    aria-label="Previous suite photo"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    (click)="cycleSuitePhoto($event, s, 1)"
                    class="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-black/65 hover:bg-red-600 text-white flex items-center justify-center text-lg leading-none transition-colors shadow"
                    aria-label="Next suite photo"
                  >
                    ›
                  </button>
                  <span class="absolute bottom-3 left-3 z-10 bg-black/75 backdrop-blur-sm text-white text-[0.62rem] font-bold uppercase tracking-widest px-2.5 py-1 rounded">
                    Photo {{ getSuitePhotoIdx(s) + 1 }} / {{ getSuitePhotos(s).length }}
                  </span>
                }
              </div>
              @if (getSuitePhotos(s).length > 1) {
                <div class="flex items-center gap-1.5 overflow-x-auto p-1.5 bg-black/90 border-t border-white/10">
                  @for (img of getSuitePhotos(s); track img; let idx = $index) {
                    <button
                      type="button"
                      (click)="setSuitePhoto($event, s, idx)"
                      class="relative shrink-0 w-14 h-10 overflow-hidden rounded border transition-all"
                      [ngClass]="getSuitePhotoIdx(s) === idx ? 'border-red-500 ring-1 ring-red-500 opacity-100' : 'border-white/20 opacity-60 hover:opacity-100'"
                      [attr.aria-label]="'View suite photo ' + (idx + 1)"
                    >
                      <img [src]="img" [alt]="s.name + ' photo ' + (idx + 1)" loading="lazy" class="w-full h-full object-cover" />
                    </button>
                  }
                </div>
              }

              <div class="p-6">
                <h3 class="font-serif text-2xl md:text-3xl font-medium text-white group-hover:text-red-500 transition-colors">
                  <a [routerLink]="['/short-stay', s.id]">{{ s.name }}</a>
                </h3>
                <p class="mt-2 text-xs text-zinc-400 leading-relaxed font-light line-clamp-2">
                  {{ s.description }}
                </p>

                <!-- Amenities Badges -->
                <div class="mt-4 flex flex-wrap gap-1.5">
                  <span *ngFor="let am of s.amenities.slice(0, 4)" class="px-2.5 py-1 text-[0.65rem] uppercase tracking-wider bg-white/5 border border-white/10 rounded text-zinc-300">
                    {{ am }}
                  </span>
                </div>

                <!-- Specs -->
                <div class="mt-5 flex items-center gap-4 text-xs text-zinc-400 border-t border-white/10 pt-4">
                  <span>{{ s.beds }} Bedrooms</span>
                  <span>{{ s.baths }} Bathrooms</span>
                  <span>Max {{ s.maxGuests }} Guests</span>
                </div>
              </div>
            </div>

            <div class="p-6 pt-0">
              <div class="flex items-baseline justify-between mb-4">
                <div>
                  <span class="font-sans font-bold text-2xl text-white tracking-tight tabular-nums">
                    {{ naira(s.rate) }}
                  </span>
                  <span class="text-xs text-zinc-400"> / night</span>
                </div>
                <span class="text-[0.65rem] text-zinc-500 uppercase tracking-widest">Deposit: {{ naira(s.securityDeposit) }}</span>
              </div>

              <div class="grid grid-cols-2 gap-2">
                <a
                  [href]="waLink('Hello Nigson Concierge, I would like to reserve the ' + s.name + ' (' + s.location + ') at ' + naira(s.rate) + '/night.')"
                  target="_blank"
                  class="btn-sweep py-2.5 bg-[#25D366] hover:bg-emerald-600 text-white font-bold text-xs uppercase tracking-wider rounded text-center transition-all"
                >
                  WhatsApp
                </a>
                <a
                  [routerLink]="['/short-stay', s.id]"
                  class="py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider rounded text-center transition-colors"
                >
                  Suite Details →
                </a>
              </div>
            </div>
          </article>
        </div>

        <!-- VIP Hospitality Concierge Banner -->
        <section
          id="concierge-banner"
          *ngIf="cmsService.isSectionVisible('shortStay', 'conciergeBanner')"
          class="mt-12 sm:mt-16 p-6 sm:p-8 md:p-12 rounded-3xl bg-[#16171F] border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 sm:gap-8 shadow-2xl"
        >
          <div class="max-w-2xl">
            <div class="inline-flex items-center gap-3 mb-3">
              <img src="/assets/nigson-shortlet-logo.png" alt="Nigson Shortlet" class="h-10 w-auto rounded-xl bg-white/95 px-3 py-1.5 object-contain shadow-sm" />
              <span class="text-xs font-bold uppercase tracking-widest text-red-500">{{ cms.conciergeBanner.kicker }}</span>
            </div>
            <h2 class="font-serif text-3xl md:text-4xl font-medium text-white">{{ cms.conciergeBanner.title }}</h2>
            <p class="mt-3 text-sm text-zinc-400 font-light leading-relaxed">{{ cms.conciergeBanner.subtitle }}</p>
          </div>
          <div class="flex flex-wrap items-center gap-3 shrink-0">
            <a
              [href]="'tel:' + cms.conciergeBanner.phone"
              class="px-5 py-3.5 rounded-xl border border-white/20 hover:border-white text-xs font-bold uppercase tracking-wider text-white transition-colors"
            >
              Call {{ cms.conciergeBanner.phone }}
            </a>
            <a
              [href]="waLink(cms.conciergeBanner.waText)"
              target="_blank"
              class="px-6 py-3.5 rounded-xl bg-[#25D366] hover:bg-emerald-600 text-white text-xs font-bold uppercase tracking-wider transition-colors"
            >
              WhatsApp Concierge
            </a>
          </div>
        </section>
      </main>
    </div>
  `
})
export class ShortStayHubComponent {
  cmsService = inject(CmsService);
  get cms() {
    return this.cmsService.cmsData().shortStay;
  }

  allSuites = suites;
  cardPhotoIndex = signal<Record<string, number>>({});
  naira = naira;
  waLink = waLink;

  getSuitePhotos(s: Suite): string[] {
    return Array.from(new Set([s.image, ...(s.gallery || [])].filter(Boolean)));
  }

  getSuitePhotoIdx(s: Suite): number {
    const photos = this.getSuitePhotos(s);
    if (!photos.length) return 0;
    const raw = this.cardPhotoIndex()[s.id] ?? 0;
    return ((raw % photos.length) + photos.length) % photos.length;
  }

  getSuitePhoto(s: Suite): string {
    const photos = this.getSuitePhotos(s);
    return photos[this.getSuitePhotoIdx(s)] || s.image;
  }

  setSuitePhoto(event: Event, s: Suite, idx: number) {
    event.preventDefault();
    event.stopPropagation();
    const photos = this.getSuitePhotos(s);
    if (!photos.length) return;
    const normalized = ((idx % photos.length) + photos.length) % photos.length;
    this.cardPhotoIndex.update(curr => ({ ...curr, [s.id]: normalized }));
  }

  cycleSuitePhoto(event: Event, s: Suite, delta: number) {
    this.setSuitePhoto(event, s, this.getSuitePhotoIdx(s) + delta);
  }
}
