import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SubpageHeroComponent } from '../../components/subpage-hero/subpage-hero.component';
import { ModalService } from '../../services/modal.service';
import { projects, Project } from '../../models/data';
import { CmsService } from '../../services/cms.service';

type StatusFilter = 'all' | 'completed' | 'ongoing';

@Component({
  selector: 'app-projects-hub',
  standalone: true,
  imports: [CommonModule, RouterLink, SubpageHeroComponent],
  template: `
    <div class="min-h-dvh bg-zinc-50 text-zinc-900 font-sans flex flex-col">
      <!-- Subpage Hero -->
      <div id="hero" *ngIf="cmsService.isSectionVisible('projects', 'hero')">
        <app-subpage-hero
          [kicker]="cms.hero.kicker"
          [title]="cms.hero.title"
          [highlight]="cms.hero.highlight"
          [subtitle]="cms.hero.subtitle"
          [breadcrumbs]="[{ label: 'Portfolio' }]"
          [bgImage]="cms.hero.bgImage"
        >
          <div class="flex flex-wrap items-center justify-center gap-6 text-xs text-zinc-300 font-medium">
            <span *ngFor="let b of cms.hero.badges" class="flex items-center gap-1.5">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> {{ b }}
            </span>
          </div>
        </app-subpage-hero>
      </div>

      <!-- Main Content Container -->
      <main class="flex-1 mx-auto max-w-7xl px-4 sm:px-6 md:px-12 py-8 sm:py-10 w-full">

        <!-- Portfolio Stats & Matrix Header -->
        <div
          id="stats"
          *ngIf="cmsService.isSectionVisible('projects', 'stats')"
          class="grid sm:grid-cols-2 gap-5 mb-8"
        >
          <div class="bg-white border border-zinc-200/90 rounded-2xl p-6 shadow-xs flex items-center justify-between">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-zinc-400">{{ cms.stats.unitsLabel }}</span>
              <p class="font-serif text-4xl font-bold text-zinc-950 mt-1 tabular-nums">{{ cms.stats.units }}</p>
              <span class="text-xs text-zinc-500 mt-1 block">{{ cms.stats.unitsSub }}</span>
            </div>
            <div class="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center font-bold text-lg">
              🏢
            </div>
          </div>

          <div class="bg-white border border-zinc-200/90 rounded-2xl p-6 shadow-xs flex items-center justify-between">
            <div>
              <span class="text-xs font-bold uppercase tracking-wider text-zinc-400">{{ cms.stats.rateLabel }}</span>
              <p class="font-serif text-4xl font-bold text-emerald-600 mt-1 tabular-nums">{{ cms.stats.rate }}</p>
              <span class="text-xs text-zinc-500 mt-1 block">{{ cms.stats.rateSub }}</span>
            </div>
            <div class="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-lg">
              ✓
            </div>
          </div>
        </div>

        <div
          id="matrixHeader"
          *ngIf="cmsService.isSectionVisible('projects', 'matrixHeader')"
          class="mb-6"
        >
          <h2 class="font-serif text-3xl md:text-4xl font-medium text-zinc-950">{{ cms.matrixHeader.title }}</h2>
          <p class="mt-1.5 text-sm text-zinc-500 max-w-2xl">{{ cms.matrixHeader.subtitle }}</p>
        </div>

        <!-- Filter Controls Header -->
        <div class="bg-white border border-zinc-200/90 rounded-2xl p-5 sm:p-6 shadow-sm mb-10">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
            
            <!-- Status Tabs (Completed vs Ongoing vs All) -->
            <div>
              <label class="text-[0.65rem] font-bold uppercase tracking-wider text-zinc-400 block mb-2">Development Status</label>
              <div class="inline-flex flex-wrap p-1 bg-zinc-100 rounded-xl gap-1">
                <button
                  (click)="setStatusFilter('all')"
                  class="px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer"
                  [ngClass]="statusFilter() === 'all' ? 'bg-zinc-950 text-white shadow-sm' : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-200/70'"
                >
                  All Projects ({{ allProjects.length }})
                </button>
                <button
                  (click)="setStatusFilter('completed')"
                  class="px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                  [ngClass]="statusFilter() === 'completed' ? 'bg-emerald-600 text-white shadow-sm' : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-200/70'"
                >
                  <span class="w-1.5 h-1.5 rounded-full" [ngClass]="statusFilter() === 'completed' ? 'bg-white' : 'bg-emerald-500'"></span>
                  Completed Projects ({{ completedCount() }})
                </button>
                <button
                  (click)="setStatusFilter('ongoing')"
                  class="px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                  [ngClass]="statusFilter() === 'ongoing' ? 'bg-red-600 text-white shadow-sm' : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-200/70'"
                >
                  <span class="w-1.5 h-1.5 rounded-full" [ngClass]="statusFilter() === 'ongoing' ? 'bg-white' : 'bg-red-500'"></span>
                  Ongoing Developments ({{ ongoingCount() }})
                </button>
              </div>
            </div>

            <div class="text-xs font-semibold text-zinc-500 self-start md:self-end">
              Showing <strong class="text-zinc-900">{{ filteredProjects().length }}</strong> of {{ allProjects.length }} developments
            </div>
          </div>
        </div>

        <!-- ARCHITECTURAL PROJECT CARDS -->
        <div class="space-y-16">
          <article
            *ngFor="let pr of filteredProjects(); let i = index"
            class="group bg-white border border-zinc-200/90 rounded-3xl overflow-hidden shadow-sm hover:border-red-500/40 hover:shadow-2xl transition-all duration-300"
          >
            <div class="grid lg:grid-cols-12 gap-0">
              
              <!-- Visual Gallery Preview (7 cols) -->
              <div class="lg:col-span-7 relative bg-zinc-950 flex flex-col justify-between overflow-hidden">
                <!-- Main Image Preview with Aspect Ratio -->
                <div class="relative aspect-[16/10] sm:aspect-[16/9] lg:aspect-auto lg:h-[480px] overflow-hidden">
                  <img
                    [src]="activeImages[pr.id] || pr.image"
                    [alt]="pr.name"
                    class="w-full h-full object-cover zoom-img transition-all duration-500"
                  />

                  <!-- Gradient Overlay -->
                  <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none"></div>

                  <button
                    *ngIf="pr.renderings && pr.renderings.length > 1"
                    type="button"
                    (click)="cycleProjectImage(pr, -1)"
                    class="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-black/60 hover:bg-red-600 text-white flex items-center justify-center text-xl transition-colors border border-white/15 cursor-pointer"
                    aria-label="Previous project photo"
                  >
                    ‹
                  </button>
                  <button
                    *ngIf="pr.renderings && pr.renderings.length > 1"
                    type="button"
                    (click)="cycleProjectImage(pr, 1)"
                    class="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-black/60 hover:bg-red-600 text-white flex items-center justify-center text-xl transition-colors border border-white/15 cursor-pointer"
                    aria-label="Next project photo"
                  >
                    ›
                  </button>

                  <!-- ROI / Appreciation Tag -->
                  <div class="absolute left-3 top-3 sm:left-6 sm:top-6 bg-red-600 text-white px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl text-center shadow-lg">
                    <div class="font-sans font-bold text-lg sm:text-2xl leading-none tabular-nums">+{{ pr.roi }}%</div>
                    <div class="text-[0.55rem] sm:text-[0.58rem] font-bold uppercase tracking-widest mt-0.5">Annual Appreciation</div>
                  </div>

                  <!-- Status Badge Overlay -->
                  <div class="absolute right-3 top-3 sm:right-6 sm:top-6">
                    <span
                      class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider shadow-md backdrop-blur-md"
                      [ngClass]="{
                        'bg-emerald-600/95 text-white': pr.status === 'Completed & Sold Out',
                        'bg-teal-700/95 text-white': pr.status === 'Completed',
                        'bg-amber-500/95 text-white': pr.status === 'Shortlet',
                        'bg-red-600/95 text-white': pr.status === 'Under Construction' || pr.status === 'Ongoing'
                      }"
                    >
                      <span *ngIf="pr.status.includes('Completed')">✓</span>
                      <span *ngIf="pr.status === 'Shortlet'">★</span>
                      <span *ngIf="pr.status.includes('Construction')">⚡</span>
                      {{ pr.status }}
                    </span>
                  </div>

                  <!-- Category & Location Floating Pill -->
                  <div class="absolute left-6 bottom-20 right-6 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
                    <span class="bg-black/70 backdrop-blur-md px-3.5 py-1.5 rounded-lg text-white text-xs font-bold uppercase tracking-wider border border-white/10">
                      {{ pr.category }}
                    </span>
                    <span class="bg-white/20 backdrop-blur-md px-3 py-1 rounded-lg text-white text-xs font-medium flex items-center gap-1 border border-white/10">
                      <svg class="w-3.5 h-3.5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/></svg>
                      {{ pr.location }}
                    </span>
                  </div>
                </div>

                <!-- Interactive Multi-Photo Gallery Thumbnail Strip -->
                <div *ngIf="pr.renderings && pr.renderings.length > 1" class="p-3 bg-zinc-900 border-t border-zinc-800 flex items-center gap-2.5 overflow-x-auto">
                  <span class="text-[0.65rem] font-bold uppercase tracking-wider text-zinc-400 px-2 shrink-0">
                    Site Photos ({{ getActivePhotoIndex(pr) + 1 }}/{{ pr.renderings.length }}):
                  </span>
                  <button
                    *ngFor="let photo of pr.renderings; let idx = index"
                    (click)="setActiveImage(pr.id, photo)"
                    class="relative w-16 h-12 rounded-lg overflow-hidden border-2 transition-all shrink-0 cursor-pointer"
                    [ngClass]="(activeImages[pr.id] || pr.image) === photo ? 'border-red-500 scale-105' : 'border-zinc-700 opacity-60 hover:opacity-100'"
                  >
                    <img [src]="photo" [alt]="pr.name + ' Photo ' + (idx + 1)" loading="lazy" class="w-full h-full object-cover" />
                  </button>
                </div>
              </div>

              <!-- Data & Specifications Matrix (5 cols) -->
              <div class="lg:col-span-5 p-5 sm:p-8 lg:p-10 flex flex-col justify-between bg-white">
                <div>
                  <!-- Location Kicker & Title -->
                  <div class="flex items-center gap-2">
                    <p class="kicker text-red-600">{{ pr.location }}</p>
                    <span class="text-zinc-300">·</span>
                    <span class="text-xs font-bold text-zinc-500 uppercase tracking-wider">{{ pr.units }}</span>
                  </div>

                  <h2 class="font-serif text-3xl sm:text-4xl font-medium text-zinc-950 mt-1">
                    <a [routerLink]="['/projects', pr.id]" class="hover:text-red-600 transition-colors">
                      {{ pr.name }}
                    </a>
                  </h2>

                  <p class="mt-2 text-xs text-zinc-400 italic font-serif">
                    "{{ pr.tagline }}"
                  </p>

                  <p class="mt-4 text-xs md:text-sm text-zinc-600 leading-relaxed font-light">
                    {{ pr.description }}
                  </p>

                  <!-- Construction Progress / Delivery Box -->
                  <div class="mt-6 p-4 bg-zinc-50 border border-zinc-200/80 rounded-2xl">
                    <div class="flex justify-between items-center text-xs font-semibold uppercase tracking-wider text-zinc-700 mb-2">
                      <span class="flex items-center gap-1.5">
                        <span class="w-2 h-2 rounded-full" [ngClass]="pr.progress === 100 ? 'bg-emerald-500' : 'bg-red-500'"></span>
                        {{ pr.progress === 100 ? 'Turnkey Delivery Status' : 'Live Site Execution' }}
                      </span>
                      <span class="font-bold font-sans tabular-nums" [ngClass]="pr.progress === 100 ? 'text-emerald-600' : 'text-red-600'">
                        {{ pr.progress }}%
                      </span>
                    </div>

                    <div class="h-2 w-full bg-zinc-200 rounded-full overflow-hidden">
                      <div
                        class="h-full rounded-full transition-all duration-1000"
                        [ngClass]="pr.progress === 100 ? 'bg-emerald-500' : 'bg-red-600'"
                        [style.width.%]="pr.progress"
                      ></div>
                    </div>

                    <div class="mt-3 flex justify-between items-center text-[0.7rem] text-zinc-500 border-t border-zinc-200/60 pt-2">
                      <span class="font-semibold text-zinc-700 flex items-center gap-1">
                        <strong class="text-zinc-900">{{ pr.unitCount ? pr.unitCount : pr.units }}</strong>
                      </span>
                      <span class="font-bold px-2 py-0.5 rounded text-[0.68rem]" [ngClass]="pr.progress === 100 ? 'bg-emerald-100 text-emerald-800' : 'bg-zinc-200 text-zinc-800'">
                        {{ pr.handover }}
                      </span>
                    </div>
                  </div>

                  <!-- Key Engineering Features -->
                  <div class="mt-6">
                    <span class="text-[0.68rem] font-bold uppercase tracking-wider text-zinc-400 block mb-2.5">Key Pillars & Specifications</span>
                    <ul class="space-y-2 text-xs text-zinc-700">
                      <li *ngFor="let f of pr.features.slice(0, 4)" class="flex items-start gap-2.5">
                        <svg class="w-4 h-4 text-red-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                        <span>{{ f }}</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <!-- Action CTA Row -->
                <div class="mt-8 pt-6 border-t border-zinc-100 flex flex-col sm:flex-row items-center gap-3">
                  <a
                    [routerLink]="['/projects', pr.id]"
                    class="btn-sweep flex-1 w-full text-center py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-all block cursor-pointer shadow-sm"
                  >
                    View Project Dossier →
                  </a>
                  <a
                    *ngIf="pr.driveLink"
                    [href]="pr.driveLink"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="w-full sm:w-auto px-4 py-3.5 bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer text-center border border-amber-300/60 flex items-center justify-center gap-1.5"
                    title="View client Google Drive media assets"
                  >
                    <svg class="w-3.5 h-3.5 text-amber-600" viewBox="0 0 24 24" fill="currentColor"><path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM17 13l-5 5-5-5h3V9h4v4h3z"/></svg>
                    Drive Folder
                  </a>
                  <button
                    (click)="modalService.openInspection()"
                    class="w-full sm:w-auto px-5 py-3.5 bg-zinc-950 hover:bg-zinc-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-sm text-center"
                  >
                    Schedule Tour
                  </button>
                </div>
              </div>
            </div>
          </article>
        </div>

        <!-- Diaspora & Institutional Consultation Banner -->
        <section class="mt-20 p-8 sm:p-12 bg-zinc-950 text-white rounded-3xl shadow-xl relative overflow-hidden border border-white/10">
          <div class="absolute -right-20 -bottom-20 w-80 h-80 bg-red-600/20 rounded-full blur-3xl pointer-events-none"></div>
          <div class="max-w-2xl relative z-10">
            <span class="text-xs font-bold uppercase tracking-widest text-red-500 block mb-2">Institutional Advisory</span>
            <h2 class="font-serif text-3xl sm:text-4xl font-medium">Looking to Partner on Upcoming Developments?</h2>
            <p class="mt-3 text-sm text-zinc-400 font-light leading-relaxed">
              From syndicated off-plan bulk acquisitions and JV land developments to institutional facility management, Nigson Properties provides institutional rigor and transparent title heritage.
            </p>
            <div class="mt-8 flex flex-wrap gap-4">
              <button
                (click)="modalService.openConsultation()"
                class="px-6 py-3.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-all cursor-pointer shadow-md"
              >
                Book Executive Consultation
              </button>
              <a
                routerLink="/contact"
                class="px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-widest rounded-xl transition-all cursor-pointer border border-white/20"
              >
                Contact Investment Desk
              </a>
            </div>
          </div>
        </section>

      </main>
    </div>
  `
})
export class ProjectsHubComponent {
  modalService = inject(ModalService);
  cmsService = inject(CmsService);
  get cms() {
    return this.cmsService.cmsData().projects;
  }

  allProjects: Project[] = projects;

  // Active status filter: 'all' | 'completed' | 'ongoing'
  statusFilter = signal<StatusFilter>('all');

  // Map of active image preview per project
  activeImages: { [id: string]: string } = {};

  completedCount = computed(() => {
    return this.allProjects.filter(p => p.statusType === 'completed' || p.progress === 100).length;
  });

  ongoingCount = computed(() => {
    return this.allProjects.filter(p => p.statusType === 'ongoing' || p.progress < 100).length;
  });

  filteredProjects = computed(() => {
    let list = this.allProjects;

    // Filter by status
    const status = this.statusFilter();
    if (status === 'completed') {
      list = list.filter(p => p.statusType === 'completed' || p.progress === 100);
    } else if (status === 'ongoing') {
      list = list.filter(p => p.statusType === 'ongoing' || p.progress < 100);
    }

    return list;
  });

  setStatusFilter(status: StatusFilter) {
    this.statusFilter.set(status);
  }

  setActiveImage(projectId: string, imageUrl: string) {
    this.activeImages[projectId] = imageUrl;
  }

  getActivePhotoIndex(pr: Project): number {
    const photos = pr.renderings || [];
    if (!photos.length) return 0;
    const cur = this.activeImages[pr.id] || pr.image;
    const idx = photos.indexOf(cur);
    return idx >= 0 ? idx : 0;
  }

  cycleProjectImage(pr: Project, delta: number) {
    const photos = pr.renderings || [];
    if (!photos.length) return;
    const nextIdx = (this.getActivePhotoIndex(pr) + delta + photos.length) % photos.length;
    this.activeImages[pr.id] = photos[nextIdx];
  }
}
