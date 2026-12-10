import { Component, signal, computed, inject, output, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import {
  CmsService,
  CmsContent,
  CmsPageKey,
  CmsPageMeta,
  DEFAULT_CMS_CONTENT
} from '../../services/cms.service';

export type CmsPageId = CmsPageKey;
export type CmsViewport = 'desktop' | 'laptop' | 'tablet' | 'mobile';
export type CmsScreenMode = 'list' | 'editor';
export type CmsStudioView = 'edit' | 'preview';

export interface CmsSectionDef {
  id: string;
  label: string;
  anchor: string;
  hideable?: boolean;
}

export interface CmsPageTab {
  id: CmsPageId;
  name: string;
  route: string;
  description: string;
  sections: CmsSectionDef[];
}

@Component({
  selector: 'app-admin-cms',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- ========================================================= -->
    <!-- VIEW 1: PAGES DIRECTORY GRID (IMAGE 2 ARCHITECTURE)       -->
    <!-- ========================================================= -->
    <div *ngIf="screenMode() === 'list'" class="space-y-8 animate-fadeIn pb-12">
      <!-- Top Header & Search Bar -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 class="text-3xl font-bold text-zinc-950 tracking-tight font-sans">Pages</h2>
          <p class="text-xs text-zinc-500 mt-1">
            Full website CMS — edit every section of each page, then publish
          </p>
        </div>

        <!-- Search Pages Input -->
        <div class="relative w-full sm:w-72">
          <svg
            class="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            [(ngModel)]="pageSearch"
            placeholder="Search pages..."
            class="w-full rounded-full border border-zinc-200 bg-white pl-10 pr-8 py-2.5 text-xs text-zinc-900 placeholder:text-zinc-400 shadow-2xs outline-none focus:border-red-600 transition-colors"
          />
          <button
            *ngIf="pageSearch"
            type="button"
            (click)="pageSearch = ''"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 text-xs font-bold cursor-pointer"
            aria-label="Clear search"
          >
            &times;
          </button>
        </div>
      </div>

      <!-- 3-Column Pages Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        <article
          *ngFor="let page of filteredPages()"
          class="bg-white rounded-2xl border border-zinc-200/80 p-6 shadow-xs hover:shadow-md hover:border-zinc-300/90 transition-all flex flex-col justify-between gap-6"
        >
          <!-- Top Row: Icon + Name/Route + Status Pill -->
          <div class="flex items-start justify-between gap-3">
            <div class="flex items-center gap-3.5 min-w-0">
              <div class="w-11 h-11 rounded-full bg-red-50 text-[#DC2626] flex items-center justify-center shrink-0">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div class="min-w-0">
                <h3 class="text-base font-bold text-zinc-950 leading-snug truncate font-sans">
                  {{ page.name }}
                </h3>
                <span class="text-xs text-zinc-400 font-normal block truncate mt-0.5">
                  {{ page.route }}
                </span>
              </div>
            </div>

            <!-- Status Pill -->
            <span
              *ngIf="getPageMeta(page.id).status === 'published'"
              class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase tracking-wider shrink-0"
            >
              <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Published</span>
            </span>

            <span
              *ngIf="getPageMeta(page.id).status === 'draft'"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200/80 text-[10px] font-bold uppercase tracking-wider shrink-0"
            >
              <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
              <span>Draft</span>
            </span>
          </div>

          <!-- Middle Row: Sections Count & Last Updated -->
          <div class="space-y-0.5">
            <p class="text-xs font-semibold text-zinc-800">
              {{ page.sections.length }} sections
            </p>
            <p class="text-xs text-zinc-400">
              Updated {{ getPageMeta(page.id).updatedAt }}
            </p>
          </div>

          <!-- Bottom Row: Edit Page & Live Page Pills -->
          <div class="flex items-center gap-2.5">
            <button
              type="button"
              (click)="openPageEditor(page.id)"
              class="px-5 py-2 rounded-full bg-[#DC2626] hover:bg-red-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
            >
              Edit Page
            </button>

            <button
              type="button"
              (click)="openLiveRoute(page.route)"
              class="px-4 py-2 rounded-full border border-zinc-200 hover:border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Live Page</span>
              <svg class="w-3.5 h-3.5 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </button>
          </div>
        </article>
      </div>

      <!-- Empty Search State -->
      <div
        *ngIf="filteredPages().length === 0"
        class="bg-white rounded-2xl border border-zinc-200 p-12 text-center space-y-3"
      >
        <p class="text-sm font-bold text-zinc-900">No pages match "{{ pageSearch }}"</p>
        <p class="text-xs text-zinc-500">Try searching for Home, Properties, Short Stay, Projects, Services, About, or Contact.</p>
        <button
          type="button"
          (click)="pageSearch = ''"
          class="px-4 py-2 rounded-full bg-zinc-950 text-white text-xs font-semibold cursor-pointer"
        >
          Show All 7 Pages
        </button>
      </div>
    </div>

    <!-- ========================================================= -->
    <!-- VIEW 2: 3-PANE PAGE EDITOR STUDIO (IMAGE 3 ARCHITECTURE)  -->
    <!-- ========================================================= -->
    <div *ngIf="screenMode() === 'editor'" class="flex flex-col min-h-dvh bg-zinc-100 animate-fadeIn">
      <!-- TOP STUDIO HEADER BAR -->
      <header class="bg-white border-b border-zinc-200 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-30 shadow-2xs">
        <!-- Left: Back Arrow + Page Title + Status Pill + Live Route -->
        <div class="flex items-center gap-3 min-w-0">
          <button
            type="button"
            (click)="closePageEditor()"
            class="p-2 rounded-lg text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors cursor-pointer shrink-0"
            title="Back to Pages"
            aria-label="Back to Pages"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </button>

          <img
            src="/assets/nigson-properties-brand.png"
            alt="Nigson Properties"
            class="hidden sm:block h-7 w-auto object-contain shrink-0"
          />

          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <h2 class="text-sm font-bold text-zinc-950 truncate font-sans">{{ activePageTab.name }}</h2>
              <span
                *ngIf="getPageMeta(selectedPage()).status === 'published'"
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase tracking-wider shrink-0"
              >
                <svg class="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.4" d="M5 13l4 4L19 7" />
                </svg>
                <span>Published</span>
              </span>
              <span
                *ngIf="getPageMeta(selectedPage()).status === 'draft'"
                class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold uppercase tracking-wider shrink-0"
              >
                <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                <span>Draft</span>
              </span>
            </div>

            <button
              type="button"
              (click)="openLiveRoute(activePageTab.route)"
              class="text-[11px] text-zinc-400 hover:text-zinc-700 inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>nigsonproperties.com{{ activePageTab.route }}</span>
              <svg class="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </button>
          </div>
        </div>

        <!-- Right: Refresh, Edit/Preview Toggle, Reset, Save Draft, Publish -->
        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            (click)="reloadPreview()"
            class="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors cursor-pointer"
            title="Reload live preview"
            aria-label="Reload live preview"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>

          <!-- Segmented Edit / Preview Toggle -->
          <div class="flex items-center bg-zinc-100 p-1 rounded-xl border border-zinc-200/70">
            <button
              type="button"
              (click)="studioView.set('edit')"
              class="px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer"
              [ngClass]="studioView() === 'edit' ? 'bg-white text-zinc-950 shadow-2xs' : 'text-zinc-500 hover:text-zinc-900'"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
              <span>Edit</span>
            </button>
            <button
              type="button"
              (click)="studioView.set('preview')"
              class="px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer"
              [ngClass]="studioView() === 'preview' ? 'bg-white text-zinc-950 shadow-2xs' : 'text-zinc-500 hover:text-zinc-900'"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              <span>Preview</span>
            </button>
          </div>

          <button
            type="button"
            (click)="resetCurrentPage()"
            class="px-3 py-2 rounded-xl border border-zinc-200 bg-white hover:bg-red-50 hover:border-red-200 text-zinc-600 hover:text-red-700 text-xs font-semibold transition-colors cursor-pointer"
            title="Restore default copy and visibility for this page"
          >
            Reset
          </button>

          <button
            type="button"
            (click)="saveDraft()"
            class="px-3.5 py-2 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-800 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <svg class="w-3.5 h-3.5 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
            </svg>
            <span>Save Draft</span>
          </button>

          <button
            type="button"
            (click)="publishCurrentPage()"
            class="px-4 py-2 rounded-xl bg-[#10B981] hover:bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
            </svg>
            <span>Publish</span>
          </button>
        </div>
      </header>

      <!-- MAIN 3-PANE STUDIO WORKSPACE -->
      <div class="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100dvh-65px)]">

        <!-- PANE 1: LEFT PAGE SECTIONS LIST -->
        <aside
          *ngIf="studioView() === 'edit'"
          class="order-1 lg:order-none lg:col-span-2 bg-white border-b lg:border-b-0 lg:border-r border-zinc-200 flex flex-col lg:max-h-[calc(100dvh-65px)] lg:overflow-y-auto"
        >
          <div class="px-4 py-3 border-b border-zinc-100 flex items-center justify-between">
            <span class="text-xs font-bold text-zinc-900">Page Sections</span>
            <span class="text-[10px] font-semibold text-zinc-400">{{ activePageTab.sections.length }}</span>
          </div>

          <nav class="p-2 sm:p-2.5 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible">
            <div
              *ngFor="let sec of activePageTab.sections"
              (click)="selectSection(sec)"
              class="shrink-0 lg:w-full flex items-center justify-between gap-2 px-3 py-2 lg:py-2.5 rounded-xl text-xs transition-all cursor-pointer select-none"
              [ngClass]="selectedSection() === sec.id
                ? 'bg-blue-50/90 text-blue-700 font-semibold'
                : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950 font-medium'"
            >
              <span
                class="truncate"
                [ngClass]="!isSectionVisible(sec.id) ? 'opacity-45 line-through' : ''"
              >
                {{ sec.label }}
              </span>

              <button
                type="button"
                (click)="toggleSectionVisibility(sec.id, $event)"
                class="p-1 rounded-md hover:bg-white/70 transition-colors cursor-pointer shrink-0"
                [title]="isSectionVisible(sec.id) ? 'Hide section on page' : 'Show section on page'"
                [attr.aria-label]="isSectionVisible(sec.id) ? 'Hide ' + sec.label : 'Show ' + sec.label"
              >
                <!-- Open Eye Icon -->
                <svg
                  *ngIf="isSectionVisible(sec.id)"
                  class="w-3.5 h-3.5"
                  [ngClass]="selectedSection() === sec.id ? 'text-blue-600' : 'text-zinc-400'"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                <!-- Slashed Eye Icon -->
                <svg
                  *ngIf="!isSectionVisible(sec.id)"
                  class="w-3.5 h-3.5 text-zinc-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                </svg>
              </button>
            </div>
          </nav>
        </aside>

        <!-- PANE 2: CENTER LIVE PAGE PREVIEW -->
        <section
          class="order-3 lg:order-none bg-zinc-100/90 p-3 sm:p-4 flex flex-col items-center lg:max-h-[calc(100dvh-65px)] min-w-0"
          [ngClass]="studioView() === 'edit' ? 'lg:col-span-6' : 'lg:col-span-12'"
        >
          <!-- Viewport Switcher shown in Full Preview Mode -->
          <div *ngIf="studioView() === 'preview'" class="mb-3 flex flex-wrap justify-center items-center gap-1 bg-white p-1 rounded-xl border border-zinc-200 shadow-2xs max-w-full">
            <button
              *ngFor="let vp of viewportOptions"
              type="button"
              (click)="viewport.set(vp.id)"
              class="px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer"
              [ngClass]="viewport() === vp.id ? 'bg-zinc-950 text-white' : 'text-zinc-600 hover:text-zinc-950'"
            >
              {{ vp.label }}
            </button>
          </div>

          <div
            class="w-full flex-1 bg-white rounded-xl border border-zinc-200/90 shadow-sm overflow-x-auto flex flex-col transition-all duration-300"
            [ngClass]="studioView() === 'preview' ? getViewportClass() : 'w-full'"
          >
            <iframe
              #previewIframe
              [src]="currentSafeUrl()"
              class="w-full flex-1 border-none min-h-[380px] sm:min-h-[520px] lg:min-h-[640px]"
              title="Live Website Page Preview"
            ></iframe>
          </div>
        </section>

        <!-- PANE 3: RIGHT SELECTED SECTION INSPECTOR -->
        <aside
          *ngIf="studioView() === 'edit'"
          class="order-2 lg:order-none lg:col-span-4 bg-white border-t lg:border-t-0 lg:border-l border-zinc-200 flex flex-col lg:max-h-[calc(100dvh-65px)] lg:overflow-y-auto"
        >
          <!-- Sticky Inspector Header -->
          <div class="px-5 py-3.5 border-b border-zinc-100 sticky top-0 bg-white/95 backdrop-blur-xs z-10 flex items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-bold text-zinc-950">Edit {{ activeSectionDef.label }}</h3>
              <span class="text-[11px] text-zinc-400">{{ activePageTab.name }} · {{ activePageTab.route }}</span>
            </div>
            <span
              *ngIf="!isSectionVisible(selectedSection())"
              class="px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-500 text-[10px] font-bold uppercase tracking-wider"
            >
              Hidden
            </span>
          </div>

          <!-- Inspector Form Controls -->
          <div class="p-5 space-y-5 text-xs">

            <!-- =================================================== -->
            <!-- SECTION: HERO HEADER (ALL 7 PAGES)                  -->
            <!-- =================================================== -->
            <ng-container *ngIf="selectedSection() === 'hero'">
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">
                  Eyebrow / Kicker Tag
                </label>
                <input
                  type="text"
                  [(ngModel)]="activeHero.kicker"
                  (ngModelChange)="onModelChange()"
                  placeholder="e.g. Luxury Real Estate · Lagos & Abuja"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs text-zinc-900 focus:border-blue-500 outline-none"
                />
              </div>

              <!-- Home-Specific 3-Part Hero Headline -->
              <ng-container *ngIf="selectedPage() === 'home'">
                <div>
                  <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">
                    Title Line 1
                  </label>
                  <input
                    type="text"
                    [(ngModel)]="draft.home.hero.titleLine1"
                    (ngModelChange)="onModelChange()"
                    class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs text-zinc-900 focus:border-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label class="block text-[11px] font-bold text-red-600 uppercase tracking-wider mb-1.5">
                    Highlighted Phrase
                  </label>
                  <input
                    type="text"
                    [(ngModel)]="draft.home.hero.titleHighlight"
                    (ngModelChange)="onModelChange()"
                    class="w-full px-3.5 py-2.5 rounded-xl border border-red-200 bg-red-50/30 text-xs text-zinc-900 focus:border-red-500 outline-none font-medium"
                  />
                </div>

                <div>
                  <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">
                    Title Line 2
                  </label>
                  <input
                    type="text"
                    [(ngModel)]="draft.home.hero.titleLine2"
                    (ngModelChange)="onModelChange()"
                    class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs text-zinc-900 focus:border-blue-500 outline-none"
                  />
                </div>
              </ng-container>

              <!-- Subpage Hero Title & Highlight -->
              <div *ngIf="selectedPage() !== 'home'" class="grid sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">
                    Main Title
                  </label>
                  <input
                    type="text"
                    [(ngModel)]="activeHero.title"
                    (ngModelChange)="onModelChange()"
                    class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs text-zinc-900 focus:border-blue-500 outline-none"
                  />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-red-600 uppercase tracking-wider mb-1.5">
                    Highlight Word
                  </label>
                  <input
                    type="text"
                    [(ngModel)]="activeHero.highlight"
                    (ngModelChange)="onModelChange()"
                    class="w-full px-3.5 py-2.5 rounded-xl border border-red-200 bg-red-50/30 text-xs text-zinc-900 focus:border-red-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">
                  Subtitle / Description
                </label>
                <textarea
                  rows="3"
                  [(ngModel)]="activeHero.subtitle"
                  (ngModelChange)="onModelChange()"
                  class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs text-zinc-900 focus:border-blue-500 outline-none leading-relaxed"
                ></textarea>
              </div>

              <!-- Hero Background Media -->
              <div class="p-4 rounded-xl border border-zinc-200 bg-zinc-50/70 space-y-3">
                <label class="block text-[11px] font-bold text-zinc-600 uppercase tracking-wider">
                  Hero Background Image
                </label>
                <div class="relative aspect-video rounded-lg overflow-hidden border border-zinc-200 bg-zinc-900">
                  <img [src]="activeHero.bgImage || '/assets/hero.jpg'" alt="Hero Preview" class="w-full h-full object-cover" />
                </div>

                <div class="grid grid-cols-3 gap-1.5">
                  <button
                    *ngFor="let p of quickHeroPresets"
                    type="button"
                    (click)="setHeroBgImage(p.url)"
                    class="p-1.5 rounded-lg border text-left transition-all cursor-pointer truncate flex items-center gap-1.5"
                    [ngClass]="activeHero.bgImage === p.url ? 'bg-zinc-900 text-white border-zinc-900' : 'bg-white hover:bg-zinc-100 text-zinc-700 border-zinc-200'"
                  >
                    <img [src]="p.url" class="w-4 h-4 rounded object-cover shrink-0" alt="" />
                    <span class="text-[10px] truncate">{{ p.label }}</span>
                  </button>
                </div>

                <div class="flex items-center gap-2">
                  <input
                    type="text"
                    [(ngModel)]="activeHero.bgImage"
                    (ngModelChange)="onModelChange()"
                    placeholder="/assets/villa.jpg or https://..."
                    class="flex-1 px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs font-mono outline-none focus:border-blue-500"
                  />
                  <label class="px-3 py-2 bg-zinc-200 hover:bg-zinc-300 text-zinc-800 text-xs font-semibold rounded-xl cursor-pointer shrink-0 transition-colors">
                    Upload
                    <input type="file" accept="image/*" class="hidden" (change)="onUploadHeroImage($event)" />
                  </label>
                </div>
              </div>

              <!-- Home CTA Buttons -->
              <ng-container *ngIf="selectedPage() === 'home'">
                <div class="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">
                      Primary CTA Label
                    </label>
                    <input
                      type="text"
                      [(ngModel)]="draft.home.hero.cta1Text"
                      (ngModelChange)="onModelChange()"
                      class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">
                      Primary CTA Link
                    </label>
                    <input
                      type="text"
                      [(ngModel)]="draft.home.hero.cta1Link"
                      (ngModelChange)="onModelChange()"
                      placeholder="/properties"
                      class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-mono outline-none focus:border-blue-500"
                    />
                  </div>
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">
                    Secondary CTA Label
                  </label>
                  <input
                    type="text"
                    [(ngModel)]="draft.home.hero.cta2Text"
                    (ngModelChange)="onModelChange()"
                    class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500"
                  />
                </div>
              </ng-container>

              <!-- Subpage Badges -->
              <div *ngIf="activeHero.badges" class="space-y-2 pt-1">
                <div class="flex items-center justify-between">
                  <label class="text-[11px] font-bold text-zinc-500 uppercase tracking-wider">
                    Assurance Badges ({{ activeHero.badges.length }})
                  </label>
                  <button
                    type="button"
                    (click)="addHeroBadge()"
                    class="text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer"
                  >
                    + Add Badge
                  </button>
                </div>
                <div *ngFor="let badge of activeHero.badges; let idx = index; trackBy: trackByIndex" class="flex items-center gap-2">
                  <input
                    type="text"
                    [(ngModel)]="activeHero.badges[idx]"
                    (ngModelChange)="onModelChange()"
                    class="flex-1 px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500"
                  />
                  <button
                    *ngIf="activeHero.badges.length > 1"
                    type="button"
                    (click)="removeHeroBadge(idx)"
                    class="p-2 text-zinc-400 hover:text-red-600 cursor-pointer"
                    title="Remove badge"
                  >
                    ✕
                  </button>
                </div>
              </div>
            </ng-container>

            <!-- =================================================== -->
            <!-- HOME: THE NIGSON STANDARD                           -->
            <!-- =================================================== -->
            <ng-container *ngIf="selectedPage() === 'home' && selectedSection() === 'standard'">
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Section Kicker</label>
                <input type="text" [(ngModel)]="draft.home.standard.kicker" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Featured Quote Lead</label>
                <input type="text" [(ngModel)]="draft.home.standard.quote" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-red-600 uppercase tracking-wider mb-1.5">Quote Highlight Text</label>
                <input type="text" [(ngModel)]="draft.home.standard.quoteHighlight" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-red-200 bg-red-50/30 text-xs outline-none focus:border-red-500" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Quote Suffix</label>
                <input type="text" [(ngModel)]="draft.home.standard.quoteSuffix" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Paragraph 1</label>
                <textarea rows="3" [(ngModel)]="draft.home.standard.p1" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500 leading-relaxed"></textarea>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Paragraph 2</label>
                <textarea rows="3" [(ngModel)]="draft.home.standard.p2" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500 leading-relaxed"></textarea>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Consultation Link Text</label>
                <input type="text" [(ngModel)]="draft.home.standard.consultationText" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-semibold outline-none focus:border-blue-500" />
              </div>
            </ng-container>

            <!-- =================================================== -->
            <!-- HOME: PROPERTIES SHOWCASE                           -->
            <!-- =================================================== -->
            <ng-container *ngIf="selectedPage() === 'home' && selectedSection() === 'propertiesSection'">
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Section Kicker</label>
                <input type="text" [(ngModel)]="draft.home.propertiesSection.kicker" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Section Title</label>
                <input type="text" [(ngModel)]="draft.home.propertiesSection.title" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-semibold outline-none focus:border-blue-500" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Section Subtitle</label>
                <textarea rows="3" [(ngModel)]="draft.home.propertiesSection.subtitle" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500 leading-relaxed"></textarea>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">"View All" Button Label</label>
                <input type="text" [(ngModel)]="draft.home.propertiesSection.viewAllText" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
              </div>
            </ng-container>

            <!-- =================================================== -->
            <!-- HOME: PROJECTS MATRIX                               -->
            <!-- =================================================== -->
            <ng-container *ngIf="selectedPage() === 'home' && selectedSection() === 'projectsSection'">
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Section Kicker</label>
                <input type="text" [(ngModel)]="draft.home.projectsSection.kicker" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
              </div>
              <div class="grid sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Title Prefix</label>
                  <input type="text" [(ngModel)]="draft.home.projectsSection.title" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-red-600 uppercase tracking-wider mb-1.5">Highlight Phrase</label>
                  <input type="text" [(ngModel)]="draft.home.projectsSection.highlight" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-red-200 bg-red-50/30 text-xs outline-none focus:border-red-500" />
                </div>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Section Subtitle</label>
                <textarea rows="3" [(ngModel)]="draft.home.projectsSection.subtitle" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500 leading-relaxed"></textarea>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">"View All" Button Label</label>
                <input type="text" [(ngModel)]="draft.home.projectsSection.viewAllText" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
              </div>
            </ng-container>

            <!-- =================================================== -->
            <!-- HOME: SHORT-STAY SUITES                             -->
            <!-- =================================================== -->
            <ng-container *ngIf="selectedPage() === 'home' && selectedSection() === 'shortStaySection'">
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Section Kicker</label>
                <input type="text" [(ngModel)]="draft.home.shortStaySection.kicker" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
              </div>
              <div class="grid sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Title Prefix</label>
                  <input type="text" [(ngModel)]="draft.home.shortStaySection.title" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-red-600 uppercase tracking-wider mb-1.5">Highlight Phrase</label>
                  <input type="text" [(ngModel)]="draft.home.shortStaySection.highlight" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-red-200 bg-red-50/30 text-xs outline-none focus:border-red-500" />
                </div>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Section Subtitle</label>
                <textarea rows="3" [(ngModel)]="draft.home.shortStaySection.subtitle" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500 leading-relaxed"></textarea>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">"View All" Button Label</label>
                <input type="text" [(ngModel)]="draft.home.shortStaySection.viewAllText" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
              </div>
            </ng-container>

            <!-- =================================================== -->
            <!-- HOME: CORE CAPABILITIES                             -->
            <!-- =================================================== -->
            <ng-container *ngIf="selectedPage() === 'home' && selectedSection() === 'servicesSection'">
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Section Kicker</label>
                <input type="text" [(ngModel)]="draft.home.servicesSection.kicker" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
              </div>
              <div class="grid sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Title Prefix</label>
                  <input type="text" [(ngModel)]="draft.home.servicesSection.title" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-red-600 uppercase tracking-wider mb-1.5">Highlight Phrase</label>
                  <input type="text" [(ngModel)]="draft.home.servicesSection.highlight" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-red-200 bg-red-50/30 text-xs outline-none focus:border-red-500" />
                </div>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Section Subtitle</label>
                <textarea rows="2" [(ngModel)]="draft.home.servicesSection.subtitle" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500 leading-relaxed"></textarea>
              </div>

              <div class="pt-2 space-y-3">
                <span class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider">
                  Capability Cards ({{ draft.home.servicesSection.items.length }})
                </span>

                <div
                  *ngFor="let s of draft.home.servicesSection.items; let idx = index"
                  class="p-3.5 rounded-xl border border-zinc-200 bg-zinc-50/60 space-y-2.5"
                >
                  <div class="flex items-center justify-between">
                    <span class="text-xs font-bold text-zinc-900">{{ s.num }} · {{ s.title }}</span>
                    <span class="text-[10px] font-semibold text-zinc-500 bg-white px-2 py-0.5 rounded border border-zinc-200">{{ s.tag }}</span>
                  </div>
                  <div class="grid sm:grid-cols-2 gap-2">
                    <input type="text" [(ngModel)]="s.title" (ngModelChange)="onModelChange()" placeholder="Title" class="w-full px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs font-semibold outline-none" />
                    <input type="text" [(ngModel)]="s.tag" (ngModelChange)="onModelChange()" placeholder="Tag" class="w-full px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs outline-none" />
                  </div>
                  <textarea rows="2" [(ngModel)]="s.desc" (ngModelChange)="onModelChange()" placeholder="Description" class="w-full px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs outline-none leading-relaxed"></textarea>
                  <div class="flex items-center gap-2">
                    <img [src]="s.image" [alt]="s.title" class="w-10 h-8 rounded object-cover border border-zinc-200 shrink-0" />
                    <input type="text" [(ngModel)]="s.image" (ngModelChange)="onModelChange()" class="flex-1 px-2.5 py-1.5 rounded-lg border border-zinc-200 bg-white text-[11px] font-mono outline-none" />
                    <input type="file" accept="image/*" class="hidden" #cardFileInput (change)="onUploadHomeServiceImage($event, idx)" />
                    <button type="button" (click)="cardFileInput.click()" class="px-2.5 py-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-100 text-[11px] font-semibold cursor-pointer">
                      Upload
                    </button>
                  </div>
                </div>
              </div>
            </ng-container>

            <!-- =================================================== -->
            <!-- HOME: WHY CHOOSE NIGSON                             -->
            <!-- =================================================== -->
            <ng-container *ngIf="selectedPage() === 'home' && selectedSection() === 'whyChooseSection'">
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Section Kicker</label>
                <input type="text" [(ngModel)]="draft.home.whyChooseSection.kicker" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
              </div>
              <div class="grid sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Title Prefix</label>
                  <input type="text" [(ngModel)]="draft.home.whyChooseSection.title" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-red-600 uppercase tracking-wider mb-1.5">Highlight Phrase</label>
                  <input type="text" [(ngModel)]="draft.home.whyChooseSection.highlight" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-red-200 bg-red-50/30 text-xs outline-none focus:border-red-500" />
                </div>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Section Subtitle</label>
                <textarea rows="2" [(ngModel)]="draft.home.whyChooseSection.subtitle" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500 leading-relaxed"></textarea>
              </div>

              <div class="pt-2 space-y-2.5">
                <span class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider">
                  Institutional Pillars ({{ draft.home.whyChooseSection.items.length }})
                </span>
                <div
                  *ngFor="let item of draft.home.whyChooseSection.items; let idx = index"
                  class="p-3.5 rounded-xl border border-zinc-200 bg-zinc-50/60 space-y-2"
                >
                  <span class="text-[11px] font-bold text-zinc-500">Item #{{ idx + 1 }}</span>
                  <input type="text" [(ngModel)]="item.title" (ngModelChange)="onModelChange()" class="w-full px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs font-semibold outline-none" />
                  <textarea rows="2" [(ngModel)]="item.desc" (ngModelChange)="onModelChange()" class="w-full px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs outline-none leading-relaxed"></textarea>
                </div>
              </div>
            </ng-container>

            <!-- =================================================== -->
            <!-- HOME: CLIENT TESTIMONIALS                           -->
            <!-- =================================================== -->
            <ng-container *ngIf="selectedPage() === 'home' && selectedSection() === 'testimonialsSection'">
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Section Kicker</label>
                <input type="text" [(ngModel)]="draft.home.testimonialsSection.kicker" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Section Title</label>
                <input type="text" [(ngModel)]="draft.home.testimonialsSection.title" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-semibold outline-none focus:border-blue-500" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Section Subtitle</label>
                <textarea rows="2" [(ngModel)]="draft.home.testimonialsSection.subtitle" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500 leading-relaxed"></textarea>
              </div>

              <div class="pt-2 space-y-3">
                <div class="flex items-center justify-between">
                  <span class="text-[11px] font-bold text-zinc-500 uppercase tracking-wider">
                    Client Reviews ({{ draft.home.testimonialsSection.items.length }})
                  </span>
                  <button
                    type="button"
                    (click)="addHomeTestimonial()"
                    class="px-3 py-1 rounded-lg bg-zinc-950 hover:bg-red-600 text-white text-[11px] font-bold cursor-pointer transition-colors"
                  >
                    + Add Review
                  </button>
                </div>

                <div
                  *ngFor="let t of draft.home.testimonialsSection.items; let idx = index"
                  class="p-3.5 rounded-xl border border-zinc-200 bg-zinc-50/60 space-y-2.5"
                >
                  <div class="flex items-center justify-between">
                    <span class="text-[11px] font-bold text-zinc-700">Review #{{ idx + 1 }}</span>
                    <button type="button" (click)="removeHomeTestimonial(idx)" class="text-[11px] text-red-600 hover:underline font-semibold cursor-pointer">
                      Delete
                    </button>
                  </div>
                  <div class="grid sm:grid-cols-2 gap-2">
                    <input type="text" [(ngModel)]="t.name" (ngModelChange)="onModelChange()" placeholder="Client Name" class="w-full px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs font-semibold outline-none" />
                    <input type="text" [(ngModel)]="t.role" (ngModelChange)="onModelChange()" placeholder="Role" class="w-full px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs outline-none" />
                  </div>
                  <div class="grid sm:grid-cols-2 gap-2">
                    <select [(ngModel)]="t.category" (ngModelChange)="onModelChange()" class="w-full px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs outline-none">
                      <option value="Homeowner">Homeowner</option>
                      <option value="Investor">Investor</option>
                      <option value="Short-Stay Guest">Short-Stay Guest</option>
                      <option value="Property Management">Property Management</option>
                    </select>
                    <input type="text" [(ngModel)]="t.location" (ngModelChange)="onModelChange()" placeholder="Location" class="w-full px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs outline-none" />
                  </div>
                  <input type="text" [(ngModel)]="t.project" (ngModelChange)="onModelChange()" placeholder="Project Referenced" class="w-full px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs outline-none" />
                  <textarea rows="3" [(ngModel)]="t.quote" (ngModelChange)="onModelChange()" placeholder="Testimonial quote..." class="w-full px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs outline-none leading-relaxed italic"></textarea>
                </div>
              </div>
            </ng-container>

            <!-- =================================================== -->
            <!-- PROPERTIES: HUB HEADER & OFF-MARKET CTA BANNER      -->
            <!-- =================================================== -->
            <ng-container *ngIf="selectedPage() === 'properties' && selectedSection() === 'hubHeader'">
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Portfolio Header Title</label>
                <input type="text" [(ngModel)]="draft.properties.hubHeader.title" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-semibold outline-none focus:border-blue-500" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Portfolio Header Subtitle</label>
                <textarea rows="3" [(ngModel)]="draft.properties.hubHeader.subtitle" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500 leading-relaxed"></textarea>
              </div>
            </ng-container>

            <ng-container *ngIf="selectedPage() === 'properties' && selectedSection() === 'ctaBanner'">
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Banner Title</label>
                <input type="text" [(ngModel)]="draft.properties.ctaBanner.title" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-semibold outline-none focus:border-blue-500" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Banner Subtitle</label>
                <textarea rows="3" [(ngModel)]="draft.properties.ctaBanner.subtitle" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500 leading-relaxed"></textarea>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Button Label</label>
                <input type="text" [(ngModel)]="draft.properties.ctaBanner.buttonText" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
              </div>
              <div class="p-3.5 rounded-xl border border-zinc-200 bg-zinc-50/70 space-y-2.5">
                <label class="block text-[11px] font-bold text-zinc-600 uppercase tracking-wider">Banner Background Image</label>
                <div class="aspect-video rounded-lg overflow-hidden border border-zinc-200 bg-zinc-900">
                  <img [src]="draft.properties.ctaBanner.bgImage || '/assets/villa.jpg'" alt="CTA Banner" class="w-full h-full object-cover" />
                </div>
                <div class="flex items-center gap-2">
                  <input type="text" [(ngModel)]="draft.properties.ctaBanner.bgImage" (ngModelChange)="onModelChange()" class="flex-1 px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs font-mono outline-none" />
                  <label class="px-3 py-2 bg-zinc-200 hover:bg-zinc-300 text-zinc-800 text-xs font-semibold rounded-xl cursor-pointer shrink-0">
                    Upload
                    <input type="file" accept="image/*" class="hidden" (change)="onUploadPropertiesBannerImage($event)" />
                  </label>
                </div>
              </div>
            </ng-container>

            <!-- =================================================== -->
            <!-- SHORT STAY: VIP CONCIERGE BANNER                    -->
            <!-- =================================================== -->
            <ng-container *ngIf="selectedPage() === 'shortStay' && selectedSection() === 'conciergeBanner'">
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Kicker</label>
                <input type="text" [(ngModel)]="draft.shortStay.conciergeBanner.kicker" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Banner Title</label>
                <input type="text" [(ngModel)]="draft.shortStay.conciergeBanner.title" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-semibold outline-none focus:border-blue-500" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Description</label>
                <textarea rows="3" [(ngModel)]="draft.shortStay.conciergeBanner.subtitle" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500 leading-relaxed"></textarea>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Concierge Phone</label>
                <input type="text" [(ngModel)]="draft.shortStay.conciergeBanner.phone" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-mono outline-none focus:border-blue-500" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">WhatsApp Pre-Filled Message</label>
                <textarea rows="2" [(ngModel)]="draft.shortStay.conciergeBanner.waText" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500 leading-relaxed"></textarea>
              </div>
            </ng-container>

            <!-- =================================================== -->
            <!-- PROJECTS: PORTFOLIO STATS & MATRIX HEADER           -->
            <!-- =================================================== -->
            <ng-container *ngIf="selectedPage() === 'projects' && selectedSection() === 'stats'">
              <div class="p-3.5 rounded-xl border border-zinc-200 bg-zinc-50/70 space-y-2.5">
                <span class="text-[11px] font-bold text-zinc-600 uppercase tracking-wider block">Stat Card #1 (Units)</span>
                <input type="text" [(ngModel)]="draft.projects.stats.units" (ngModelChange)="onModelChange()" placeholder="500+" class="w-full px-3 py-2 rounded-lg border border-zinc-200 bg-white text-xs font-bold outline-none" />
                <input type="text" [(ngModel)]="draft.projects.stats.unitsLabel" (ngModelChange)="onModelChange()" placeholder="Label" class="w-full px-3 py-2 rounded-lg border border-zinc-200 bg-white text-xs outline-none" />
                <input type="text" [(ngModel)]="draft.projects.stats.unitsSub" (ngModelChange)="onModelChange()" placeholder="Sublabel" class="w-full px-3 py-2 rounded-lg border border-zinc-200 bg-white text-xs outline-none" />
              </div>

              <div class="p-3.5 rounded-xl border border-zinc-200 bg-zinc-50/70 space-y-2.5">
                <span class="text-[11px] font-bold text-zinc-600 uppercase tracking-wider block">Stat Card #2 (Track Record)</span>
                <input type="text" [(ngModel)]="draft.projects.stats.rate" (ngModelChange)="onModelChange()" placeholder="100%" class="w-full px-3 py-2 rounded-lg border border-zinc-200 bg-white text-xs font-bold outline-none" />
                <input type="text" [(ngModel)]="draft.projects.stats.rateLabel" (ngModelChange)="onModelChange()" placeholder="Label" class="w-full px-3 py-2 rounded-lg border border-zinc-200 bg-white text-xs outline-none" />
                <input type="text" [(ngModel)]="draft.projects.stats.rateSub" (ngModelChange)="onModelChange()" placeholder="Sublabel" class="w-full px-3 py-2 rounded-lg border border-zinc-200 bg-white text-xs outline-none" />
              </div>
            </ng-container>

            <ng-container *ngIf="selectedPage() === 'projects' && selectedSection() === 'matrixHeader'">
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Matrix Heading</label>
                <input type="text" [(ngModel)]="draft.projects.matrixHeader.title" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-semibold outline-none focus:border-blue-500" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Matrix Subtitle</label>
                <textarea rows="3" [(ngModel)]="draft.projects.matrixHeader.subtitle" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500 leading-relaxed"></textarea>
              </div>
            </ng-container>

            <!-- =================================================== -->
            <!-- SERVICES: INDIVIDUAL SERVICE INSPECTOR (01 - 07)    -->
            <!-- =================================================== -->
            <ng-container *ngIf="selectedPage() === 'services' && activeServiceIndex() !== null">
              <ng-container *ngIf="draft.services.servicesList[activeServiceIndex()!] as svc">
                <div class="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Service Title</label>
                    <input type="text" [(ngModel)]="svc.title" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-semibold outline-none focus:border-blue-500" />
                  </div>
                  <div>
                    <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Tagline</label>
                    <input type="text" [(ngModel)]="svc.tagline" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
                  </div>
                </div>

                <div>
                  <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Summary</label>
                  <textarea rows="3" [(ngModel)]="svc.summary" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500 leading-relaxed"></textarea>
                </div>

                <div class="p-3.5 rounded-xl border border-zinc-200 bg-zinc-50/70 space-y-2.5">
                  <label class="block text-[11px] font-bold text-zinc-600 uppercase tracking-wider">Service Image</label>
                  <div class="aspect-video rounded-lg overflow-hidden border border-zinc-200 bg-zinc-900">
                    <img [src]="svc.image" [alt]="svc.title" class="w-full h-full object-cover" />
                  </div>
                  <div class="flex items-center gap-2">
                    <input type="text" [(ngModel)]="svc.image" (ngModelChange)="onModelChange()" class="flex-1 px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs font-mono outline-none" />
                    <input type="file" accept="image/*" class="hidden" #servicePageFileInput (change)="onUploadServicesPageItemImage($event, activeServiceIndex()!)" />
                    <button type="button" (click)="servicePageFileInput.click()" class="px-3 py-2 bg-zinc-200 hover:bg-zinc-300 text-zinc-800 text-xs font-semibold rounded-xl cursor-pointer shrink-0">
                      Upload
                    </button>
                  </div>
                </div>

                <div class="pt-1 space-y-2.5">
                  <div class="flex items-center justify-between">
                    <span class="text-[11px] font-bold text-zinc-500 uppercase tracking-wider">
                      Execution Phases ({{ svc.process.length }})
                    </span>
                    <button type="button" (click)="addServiceProcessStep(activeServiceIndex()!)" class="text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer">
                      + Add Phase
                    </button>
                  </div>

                  <div *ngFor="let p of svc.process; let pIdx = index" class="p-3 rounded-xl border border-zinc-200 bg-zinc-50/70 space-y-2">
                    <div class="flex items-center gap-2">
                      <input type="text" [(ngModel)]="p.step" (ngModelChange)="onModelChange()" class="w-20 px-2.5 py-1 rounded-lg border border-zinc-200 bg-white text-[11px] font-bold text-red-600 outline-none" />
                      <input type="text" [(ngModel)]="p.title" (ngModelChange)="onModelChange()" class="flex-1 px-2.5 py-1 rounded-lg border border-zinc-200 bg-white text-xs font-semibold outline-none" />
                      <button
                        *ngIf="svc.process.length > 1"
                        type="button"
                        (click)="removeServiceProcessStep(activeServiceIndex()!, pIdx)"
                        class="text-zinc-400 hover:text-red-600 px-1 cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                    <textarea rows="2" [(ngModel)]="p.desc" (ngModelChange)="onModelChange()" class="w-full px-2.5 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs outline-none leading-relaxed"></textarea>
                  </div>
                </div>
              </ng-container>
            </ng-container>

            <!-- =================================================== -->
            <!-- ABOUT: NARRATIVE, STATS, BOARD, MISSION, VALUES     -->
            <!-- =================================================== -->
            <ng-container *ngIf="selectedPage() === 'about' && selectedSection() === 'narrative'">
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Section Kicker</label>
                <input type="text" [(ngModel)]="draft.about.narrative.kicker" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Narrative Headline</label>
                <input type="text" [(ngModel)]="draft.about.narrative.title" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-semibold outline-none focus:border-blue-500" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Paragraph 1</label>
                <textarea rows="3" [(ngModel)]="draft.about.narrative.p1" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500 leading-relaxed"></textarea>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Paragraph 2</label>
                <textarea rows="3" [(ngModel)]="draft.about.narrative.p2" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500 leading-relaxed"></textarea>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Paragraph 3</label>
                <textarea rows="3" [(ngModel)]="draft.about.narrative.p3" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500 leading-relaxed"></textarea>
              </div>
            </ng-container>

            <ng-container *ngIf="selectedPage() === 'about' && selectedSection() === 'stats'">
              <div class="p-3.5 rounded-xl border border-zinc-200 bg-zinc-50/70 space-y-2">
                <span class="text-[11px] font-bold text-zinc-600 uppercase tracking-wider block">Metric #1</span>
                <input type="text" [(ngModel)]="draft.about.stats.decadeLabel" (ngModelChange)="onModelChange()" class="w-full px-3 py-2 rounded-lg border border-zinc-200 bg-white text-xs font-bold outline-none" />
                <input type="text" [(ngModel)]="draft.about.stats.decadeSub" (ngModelChange)="onModelChange()" class="w-full px-3 py-2 rounded-lg border border-zinc-200 bg-white text-xs outline-none" />
              </div>
              <div class="p-3.5 rounded-xl border border-zinc-200 bg-zinc-50/70 space-y-2">
                <span class="text-[11px] font-bold text-zinc-600 uppercase tracking-wider block">Metric #2</span>
                <input type="text" [(ngModel)]="draft.about.stats.dueDiligenceLabel" (ngModelChange)="onModelChange()" class="w-full px-3 py-2 rounded-lg border border-zinc-200 bg-white text-xs font-bold outline-none" />
                <input type="text" [(ngModel)]="draft.about.stats.dueDiligenceSub" (ngModelChange)="onModelChange()" class="w-full px-3 py-2 rounded-lg border border-zinc-200 bg-white text-xs outline-none" />
              </div>
              <div class="p-3.5 rounded-xl border border-zinc-200 bg-zinc-50/70 space-y-2">
                <span class="text-[11px] font-bold text-zinc-600 uppercase tracking-wider block">Metric #3</span>
                <input type="text" [(ngModel)]="draft.about.stats.litigationLabel" (ngModelChange)="onModelChange()" class="w-full px-3 py-2 rounded-lg border border-zinc-200 bg-white text-xs font-bold outline-none" />
                <input type="text" [(ngModel)]="draft.about.stats.litigationSub" (ngModelChange)="onModelChange()" class="w-full px-3 py-2 rounded-lg border border-zinc-200 bg-white text-xs outline-none" />
              </div>
            </ng-container>

            <ng-container *ngIf="selectedPage() === 'about' && selectedSection() === 'boardCard'">
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Tag</label>
                <input type="text" [(ngModel)]="draft.about.boardCard.tag" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Board Card Title</label>
                <input type="text" [(ngModel)]="draft.about.boardCard.title" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-semibold outline-none focus:border-blue-500" />
              </div>
              <div class="p-3.5 rounded-xl border border-zinc-200 bg-zinc-50/70 space-y-2.5">
                <label class="block text-[11px] font-bold text-zinc-600 uppercase tracking-wider">Card Image</label>
                <div class="aspect-video rounded-lg overflow-hidden border border-zinc-200 bg-zinc-900">
                  <img [src]="draft.about.boardCard.image" [alt]="draft.about.boardCard.title" class="w-full h-full object-cover" />
                </div>
                <div class="flex items-center gap-2">
                  <input type="text" [(ngModel)]="draft.about.boardCard.image" (ngModelChange)="onModelChange()" class="flex-1 px-3 py-2 rounded-xl border border-zinc-200 bg-white text-xs font-mono outline-none" />
                  <label class="px-3 py-2 bg-zinc-200 hover:bg-zinc-300 text-zinc-800 text-xs font-semibold rounded-xl cursor-pointer shrink-0">
                    Upload
                    <input type="file" accept="image/*" class="hidden" (change)="onUploadAboutBoardImage($event)" />
                  </label>
                </div>
              </div>
            </ng-container>

            <ng-container *ngIf="selectedPage() === 'about' && selectedSection() === 'missionVision'">
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Our Mission</label>
                <textarea rows="4" [(ngModel)]="draft.about.missionVision.mission" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500 leading-relaxed"></textarea>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Our Vision</label>
                <textarea rows="3" [(ngModel)]="draft.about.missionVision.vision" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500 leading-relaxed"></textarea>
              </div>
            </ng-container>

            <ng-container *ngIf="selectedPage() === 'about' && selectedSection() === 'coreValues'">
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-bold text-zinc-500 uppercase tracking-wider">
                  Core Values ({{ draft.about.coreValues.length }})
                </span>
                <button type="button" (click)="addCoreValue()" class="px-3 py-1 rounded-lg bg-zinc-950 hover:bg-red-600 text-white text-[11px] font-bold cursor-pointer">
                  + Add Value
                </button>
              </div>

              <div *ngFor="let val of draft.about.coreValues; let idx = index; trackBy: trackByIndex" class="p-3.5 rounded-xl border border-zinc-200 bg-zinc-50/70 space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-[11px] font-bold text-zinc-600">Value #{{ idx + 1 }}</span>
                  <button *ngIf="draft.about.coreValues.length > 1" type="button" (click)="removeCoreValue(idx)" class="text-[11px] text-red-600 hover:underline font-semibold cursor-pointer">
                    Remove
                  </button>
                </div>
                <input type="text" [(ngModel)]="val.title" (ngModelChange)="onModelChange()" class="w-full px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs font-semibold outline-none" />
                <textarea rows="2" [(ngModel)]="val.desc" (ngModelChange)="onModelChange()" class="w-full px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs outline-none leading-relaxed"></textarea>
              </div>
            </ng-container>

            <ng-container *ngIf="selectedPage() === 'about' && selectedSection() === 'whyChoose'">
              <div class="flex items-center justify-between">
                <span class="text-[11px] font-bold text-zinc-500 uppercase tracking-wider">
                  Value Pillars ({{ draft.about.whyChoose.length }})
                </span>
                <button type="button" (click)="addWhyChoose()" class="px-3 py-1 rounded-lg bg-zinc-950 hover:bg-red-600 text-white text-[11px] font-bold cursor-pointer">
                  + Add Reason
                </button>
              </div>

              <div *ngFor="let pillar of draft.about.whyChoose; let idx = index; trackBy: trackByIndex" class="p-3.5 rounded-xl border border-zinc-200 bg-zinc-50/70 space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-[11px] font-bold text-zinc-600">Pillar #{{ idx + 1 }}</span>
                  <button *ngIf="draft.about.whyChoose.length > 1" type="button" (click)="removeWhyChoose(idx)" class="text-[11px] text-red-600 hover:underline font-semibold cursor-pointer">
                    Remove
                  </button>
                </div>
                <input type="text" [(ngModel)]="pillar.title" (ngModelChange)="onModelChange()" class="w-full px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs font-semibold outline-none" />
                <textarea rows="2" [(ngModel)]="pillar.desc" (ngModelChange)="onModelChange()" class="w-full px-3 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs outline-none leading-relaxed"></textarea>
              </div>
            </ng-container>

            <!-- =================================================== -->
            <!-- CONTACT: OFFICE, VIP DESK, INQUIRY FORM             -->
            <!-- =================================================== -->
            <ng-container *ngIf="selectedPage() === 'contact' && selectedSection() === 'office'">
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Section Kicker</label>
                <input type="text" [(ngModel)]="draft.contact.office.kicker" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Office Heading</label>
                <input type="text" [(ngModel)]="draft.contact.office.title" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-semibold outline-none focus:border-blue-500" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Office Subtitle</label>
                <textarea rows="2" [(ngModel)]="draft.contact.office.desc" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500 leading-relaxed"></textarea>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Headquarters Card Label</label>
                <input type="text" [(ngModel)]="draft.contact.office.headquartersTitle" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
              </div>
              <div class="grid sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Address Line 1</label>
                  <input type="text" [(ngModel)]="draft.contact.office.addressLine1" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Address Line 2</label>
                  <input type="text" [(ngModel)]="draft.contact.office.addressLine2" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
                </div>
              </div>
              <div class="grid sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Primary Phone</label>
                  <input type="text" [(ngModel)]="draft.contact.office.phones[0]" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-mono outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Secondary Phone</label>
                  <input type="text" [(ngModel)]="draft.contact.office.phones[1]" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-mono outline-none focus:border-blue-500" />
                </div>
              </div>
              <div class="grid sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Email Address</label>
                  <input type="email" [(ngModel)]="draft.contact.office.email" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-mono outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Office Hours</label>
                  <input type="text" [(ngModel)]="draft.contact.office.hours" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
                </div>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">WhatsApp Line</label>
                <input type="text" [(ngModel)]="draft.contact.office.whatsapp" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-mono outline-none focus:border-blue-500" />
              </div>
            </ng-container>

            <ng-container *ngIf="selectedPage() === 'contact' && selectedSection() === 'vipNotice'">
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">VIP Notice Title</label>
                <input type="text" [(ngModel)]="draft.contact.office.vipNoticeTitle" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-semibold outline-none focus:border-blue-500" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">VIP Notice Description</label>
                <textarea rows="4" [(ngModel)]="draft.contact.office.vipNoticeDesc" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500 leading-relaxed"></textarea>
              </div>
            </ng-container>

            <ng-container *ngIf="selectedPage() === 'contact' && selectedSection() === 'inquiryForm'">
              <div class="grid sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Form Kicker</label>
                  <input type="text" [(ngModel)]="draft.contact.inquiryForm.kicker" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
                </div>
                <div>
                  <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Submit Button Text</label>
                  <input type="text" [(ngModel)]="draft.contact.inquiryForm.buttonText" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
                </div>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Form Title</label>
                <input type="text" [(ngModel)]="draft.contact.inquiryForm.title" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs font-semibold outline-none focus:border-blue-500" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Form Instructions</label>
                <textarea rows="3" [(ngModel)]="draft.contact.inquiryForm.desc" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500 leading-relaxed"></textarea>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Success Title</label>
                <input type="text" [(ngModel)]="draft.contact.inquiryForm.successTitle" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500" />
              </div>
              <div>
                <label class="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-1.5">Success Confirmation Note</label>
                <textarea rows="2" [(ngModel)]="draft.contact.inquiryForm.successMessage" (ngModelChange)="onModelChange()" class="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 bg-white text-xs outline-none focus:border-blue-500 leading-relaxed"></textarea>
              </div>
            </ng-container>

          </div>
        </aside>
      </div>
    </div>
  `
})
export class AdminCmsComponent {
  cmsService = inject(CmsService);
  sanitizer = inject(DomSanitizer);

  @ViewChild('previewIframe') previewIframe?: ElementRef<HTMLIFrameElement>;

  logAction = output<{ action: string; target: string }>();
  showToastMsg = output<string>();
  editorModeActive = output<boolean>();

  screenMode = signal<CmsScreenMode>('list');
  studioView = signal<CmsStudioView>('edit');
  selectedPage = signal<CmsPageId>('home');
  selectedSection = signal<string>('hero');
  viewport = signal<CmsViewport>('desktop');
  previewNonce = signal<number>(Date.now());
  pageSearch = '';

  viewportOptions: { id: CmsViewport; label: string }[] = [
    { id: 'desktop', label: 'Desktop' },
    { id: 'laptop', label: 'Laptop' },
    { id: 'tablet', label: 'Tablet' },
    { id: 'mobile', label: 'Mobile' }
  ];

  // Deep clone of draft CMS content for instant preview binding
  draft: CmsContent = JSON.parse(JSON.stringify(this.cmsService.draftData()));

  pages: CmsPageTab[] = [
    {
      id: 'home',
      name: 'Home',
      route: '/',
      description: 'Hero, Nigson Standard, Featured Showcase & Reviews',
      sections: [
        { id: 'hero', label: 'Hero Header', anchor: 'hero' },
        { id: 'standard', label: 'The Nigson Standard', anchor: 'standard' },
        { id: 'propertiesSection', label: 'Properties Showcase', anchor: 'properties' },
        { id: 'projectsSection', label: 'Projects Matrix', anchor: 'projects' },
        { id: 'shortStaySection', label: 'Short-Stay Suites', anchor: 'shortstay' },
        { id: 'servicesSection', label: '7 Core Capabilities', anchor: 'services' },
        { id: 'whyChooseSection', label: 'Why Choose Nigson', anchor: 'why-choose' },
        { id: 'testimonialsSection', label: 'Testimonials', anchor: 'testimonials' }
      ]
    },
    {
      id: 'properties',
      name: 'Properties',
      route: '/properties',
      description: 'Portfolio Hero, Header & Advisory Banner',
      sections: [
        { id: 'hero', label: 'Hero Header', anchor: 'hero' },
        { id: 'hubHeader', label: 'Portfolio Header', anchor: 'hub-header' },
        { id: 'ctaBanner', label: 'Off-Market CTA Banner', anchor: 'cta-banner' }
      ]
    },
    {
      id: 'shortStay',
      name: 'Short Stay',
      route: '/short-stay',
      description: 'Serviced Suites Hero & VIP Hospitality Desk',
      sections: [
        { id: 'hero', label: 'Hero Header', anchor: 'hero' },
        { id: 'conciergeBanner', label: 'VIP Concierge Banner', anchor: 'concierge-banner' }
      ]
    },
    {
      id: 'projects',
      name: 'Projects',
      route: '/projects',
      description: 'Developments Hero, Stats & Matrix Header',
      sections: [
        { id: 'hero', label: 'Hero Header', anchor: 'hero' },
        { id: 'stats', label: 'Portfolio Stats', anchor: 'stats' },
        { id: 'matrixHeader', label: 'Matrix Header', anchor: 'matrixHeader' }
      ]
    },
    {
      id: 'services',
      name: 'Services',
      route: '/services',
      description: 'Services Hero & 7 Core Capabilities Matrix',
      sections: [
        { id: 'hero', label: 'Hero Header', anchor: 'hero' },
        { id: 'service-0', label: '01. Building Construction', anchor: 'service-0' },
        { id: 'service-1', label: '02. Project Development', anchor: 'service-1' },
        { id: 'service-2', label: '03. Property Management', anchor: 'service-2' },
        { id: 'service-3', label: '04. Project Management', anchor: 'service-3' },
        { id: 'service-4', label: '05. Facility Management', anchor: 'service-4' },
        { id: 'service-5', label: '06. Sales & Leasing', anchor: 'service-5' },
        { id: 'service-6', label: '07. Short-Stay Suites', anchor: 'service-6' }
      ]
    },
    {
      id: 'about',
      name: 'About',
      route: '/about',
      description: 'Heritage, Narrative, Mission, Vision & Values',
      sections: [
        { id: 'hero', label: 'Hero Header', anchor: 'hero' },
        { id: 'narrative', label: 'Brand Origin & Narrative', anchor: 'narrative' },
        { id: 'stats', label: 'Track Record Stats', anchor: 'stats' },
        { id: 'boardCard', label: 'Executive Board Card', anchor: 'board-card' },
        { id: 'missionVision', label: 'Mission & Vision', anchor: 'mission-vision' },
        { id: 'coreValues', label: '7 Core Values', anchor: 'core-values' },
        { id: 'whyChoose', label: 'Why Choose Nigson', anchor: 'why-choose' }
      ]
    },
    {
      id: 'contact',
      name: 'Contact',
      route: '/contact',
      description: 'Office Locations, VIP Desk & Inquiry Form',
      sections: [
        { id: 'hero', label: 'Hero Header', anchor: 'hero' },
        { id: 'office', label: 'Corporate Office', anchor: 'office' },
        { id: 'vipNotice', label: 'VIP Advisory Notice', anchor: 'vip-notice' },
        { id: 'inquiryForm', label: 'Property Inquiry Form', anchor: 'inquiry-form' }
      ]
    }
  ];

  quickHeroPresets = [
    { label: 'Lagoon Estate', url: '/assets/hero.jpg' },
    { label: 'Waterfront Villa', url: '/assets/villa.jpg' },
    { label: 'Sky Penthouse', url: '/assets/penthouse.jpg' },
    { label: 'Banana Island', url: '/assets/banana-1.jpg' },
    { label: 'Whitesand Enclave', url: '/assets/projects/whitesand-1.jpg' },
    { label: 'Fatai Bankole', url: '/assets/fatai-bankole-1.jpg' },
    { label: 'White Oaks', url: '/assets/white-oaks-1.jpg' },
    { label: 'Olufemi Olatunji', url: '/assets/olufemi-olatunji-1.jpg' },
    { label: 'Shortlet Suite', url: '/assets/benson-close-1.jpg' },
    { label: 'Executive Board', url: '/assets/consultation.jpg' }
  ];

  constructor() {
    this.ensureDraftIntegrity();
  }

  filteredPages(): CmsPageTab[] {
    const q = this.pageSearch.trim().toLowerCase();
    if (!q) return this.pages;
    return this.pages.filter(
      p => p.name.toLowerCase().includes(q) || p.route.toLowerCase().includes(q)
    );
  }

  getPageMeta(pageId: CmsPageId): CmsPageMeta {
    return this.cmsService.pageMeta()[pageId];
  }

  get activePageTab(): CmsPageTab {
    return this.pages.find(p => p.id === this.selectedPage()) || this.pages[0];
  }

  get activeSectionDef(): CmsSectionDef {
    return (
      this.activePageTab.sections.find(s => s.id === this.selectedSection()) ||
      this.activePageTab.sections[0]
    );
  }

  get activeHero(): any {
    const page = this.selectedPage();
    return this.draft[page].hero;
  }

  activeServiceIndex(): number | null {
    const sec = this.selectedSection();
    if (!sec.startsWith('service-')) return null;
    const idx = Number(sec.replace('service-', ''));
    return Number.isNaN(idx) ? null : idx;
  }

  readonly currentSafeUrl = computed<SafeResourceUrl>(() => {
    const pageId = this.selectedPage();
    const tab = this.pages.find(p => p.id === pageId) || this.pages[0];
    const url = `${tab.route}?preview=1&v=${this.previewNonce()}`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  });

  trackByIndex(index: number): number {
    return index;
  }

  openPageEditor(pageId: CmsPageId) {
    this.draft = JSON.parse(JSON.stringify(this.cmsService.draftData()));
    this.ensureDraftIntegrity();
    this.selectedPage.set(pageId);
    this.selectedSection.set('hero');
    this.studioView.set('edit');
    this.viewport.set('desktop');
    this.screenMode.set('editor');
    this.previewNonce.set(Date.now());
    this.editorModeActive.emit(true);
  }

  closePageEditor() {
    this.screenMode.set('list');
    this.editorModeActive.emit(false);
  }

  openLiveRoute(route: string) {
    if (typeof window !== 'undefined') {
      window.open(route, '_blank');
    }
  }

  selectSection(sec: CmsSectionDef) {
    this.selectedSection.set(sec.id);
    this.scrollPreviewToAnchor(sec.anchor);
  }

  isSectionVisible(sectionId: string): boolean {
    return this.cmsService.isDraftSectionVisible(this.selectedPage(), sectionId);
  }

  toggleSectionVisibility(sectionId: string, event: Event) {
    event.stopPropagation();
    const visible = this.cmsService.toggleDraftSectionVisibility(this.selectedPage(), sectionId);
    const sec = this.activePageTab.sections.find(s => s.id === sectionId);
    this.showToastMsg.emit(
      `${sec?.label || 'Section'} ${visible ? 'shown' : 'hidden'} in preview. Click Publish to apply live.`
    );
  }

  getViewportClass(): string {
    switch (this.viewport()) {
      case 'laptop':
        return 'max-w-[1024px]';
      case 'tablet':
        return 'max-w-[768px]';
      case 'mobile':
        return 'max-w-[390px]';
      default:
        return 'w-full';
    }
  }

  scrollPreviewToAnchor(anchorId: string) {
    if (typeof document === 'undefined') return;
    try {
      const iframeEl = this.previewIframe?.nativeElement || (document.querySelector('iframe') as HTMLIFrameElement | null);
      const doc = iframeEl?.contentDocument || iframeEl?.contentWindow?.document;
      const target = doc?.getElementById(anchorId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } catch {
      // Ignore cross-origin scroll errors
    }
  }

  reloadPreview() {
    this.previewNonce.set(Date.now());
    this.showToastMsg.emit(`Refreshed preview of ${this.activePageTab.name}.`);
  }

  onModelChange() {
    const page = this.selectedPage();
    this.cmsService.updateDraftPage(page, this.draft[page], true);
  }

  saveDraft() {
    const page = this.selectedPage();
    this.cmsService.updateDraftPage(page, this.draft[page], true);

    this.logAction.emit({
      action: 'CMS Draft Saved',
      target: `CMS: ${this.activePageTab.name} (${this.activePageTab.route}) saved as draft.`
    });
    this.showToastMsg.emit(`Draft saved for "${this.activePageTab.name}".`);
  }

  publishCurrentPage() {
    const page = this.selectedPage();
    this.cmsService.updatePage(page, this.draft[page]);
    this.previewNonce.set(Date.now());

    this.logAction.emit({
      action: 'Page Content Published',
      target: `CMS: ${this.activePageTab.name} (${this.activePageTab.route}) published live.`
    });
    this.showToastMsg.emit(`Published "${this.activePageTab.name}" to live website!`);
  }

  resetCurrentPage() {
    const page = this.selectedPage();
    if (
      confirm(
        `Restore "${this.activePageTab.name}" back to corporate defaults? Unsaved draft edits will be discarded.`
      )
    ) {
      this.cmsService.resetPage(page);
      this.draft[page] = JSON.parse(JSON.stringify(DEFAULT_CMS_CONTENT[page]));
      this.ensureDraftIntegrity();
      this.previewNonce.set(Date.now());

      this.logAction.emit({
        action: 'Page Content Reset',
        target: `CMS: ${this.activePageTab.name} restored to default values.`
      });
      this.showToastMsg.emit(`Restored "${this.activePageTab.name}" to defaults.`);
    }
  }

  setHeroBgImage(url: string) {
    this.activeHero.bgImage = url;
    this.onModelChange();
  }

  onUploadHeroImage(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        this.activeHero.bgImage = reader.result;
        this.onModelChange();
        this.showToastMsg.emit('Hero image updated in draft.');
      }
    };
    reader.readAsDataURL(file);
  }

  onUploadHomeServiceImage(event: Event, itemIndex: number) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        this.draft.home.servicesSection.items[itemIndex].image = reader.result;
        this.onModelChange();
        this.showToastMsg.emit(`Capability #${itemIndex + 1} image uploaded.`);
      }
    };
    reader.readAsDataURL(file);
  }

  onUploadServicesPageItemImage(event: Event, itemIndex: number) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        this.draft.services.servicesList[itemIndex].image = reader.result;
        this.onModelChange();
        this.showToastMsg.emit(`Service #${itemIndex + 1} image uploaded.`);
      }
    };
    reader.readAsDataURL(file);
  }

  onUploadPropertiesBannerImage(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        this.draft.properties.ctaBanner.bgImage = reader.result;
        this.onModelChange();
        this.showToastMsg.emit('CTA banner image uploaded.');
      }
    };
    reader.readAsDataURL(file);
  }

  onUploadAboutBoardImage(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        this.draft.about.boardCard.image = reader.result;
        this.onModelChange();
        this.showToastMsg.emit('Board card image uploaded.');
      }
    };
    reader.readAsDataURL(file);
  }

  addHeroBadge() {
    if (!this.activeHero.badges) this.activeHero.badges = [];
    this.activeHero.badges.push('New Highlight');
    this.onModelChange();
  }

  removeHeroBadge(idx: number) {
    this.activeHero.badges?.splice(idx, 1);
    this.onModelChange();
  }

  addHomeTestimonial() {
    if (!this.draft.home.testimonialsSection.items) {
      this.draft.home.testimonialsSection.items = [];
    }
    this.draft.home.testimonialsSection.items.push({
      name: 'New Client Reviewer',
      role: 'Verified Homeowner',
      project: 'Signature Ikoyi Residence',
      location: 'Lagos, Nigeria',
      category: 'Homeowner',
      rating: 5,
      quote: 'Exceptional build quality, reliable power, and a truly effortless property transaction.'
    });
    this.onModelChange();
    this.showToastMsg.emit('Added new testimonial card.');
  }

  removeHomeTestimonial(idx: number) {
    if (confirm('Remove this client review?')) {
      this.draft.home.testimonialsSection.items.splice(idx, 1);
      this.onModelChange();
      this.showToastMsg.emit('Removed testimonial review.');
    }
  }

  addServiceProcessStep(serviceIdx: number) {
    const service = this.draft.services.servicesList[serviceIdx];
    if (service) {
      if (!service.process) service.process = [];
      const phaseNum =
        ['Phase I', 'Phase II', 'Phase III', 'Phase IV', 'Phase V', 'Phase VI'][
        service.process.length
        ] || `Phase ${service.process.length + 1}`;
      service.process.push({
        step: phaseNum,
        title: 'New Phase',
        desc: 'Phase execution and quality delivery details.'
      });
      this.onModelChange();
      this.showToastMsg.emit(`Added ${phaseNum} to ${service.title}.`);
    }
  }

  removeServiceProcessStep(serviceIdx: number, pIdx: number) {
    const service = this.draft.services.servicesList[serviceIdx];
    if (service?.process) {
      service.process.splice(pIdx, 1);
      this.onModelChange();
      this.showToastMsg.emit('Removed phase step.');
    }
  }

  addCoreValue() {
    if (!this.draft.about.coreValues) this.draft.about.coreValues = [];
    this.draft.about.coreValues.push({
      title: 'New Core Value',
      desc: 'Commitment to excellence and client satisfaction.'
    });
    this.onModelChange();
    this.showToastMsg.emit('Added new core value.');
  }

  removeCoreValue(idx: number) {
    if (confirm('Remove this core value?')) {
      this.draft.about.coreValues.splice(idx, 1);
      this.onModelChange();
      this.showToastMsg.emit('Removed core value.');
    }
  }

  addWhyChoose() {
    if (!this.draft.about.whyChoose) this.draft.about.whyChoose = [];
    this.draft.about.whyChoose.push({
      title: 'New Value Proposition',
      desc: 'Delivering exceptional real estate quality and long-term value.'
    });
    this.onModelChange();
    this.showToastMsg.emit('Added new value proposition.');
  }

  removeWhyChoose(idx: number) {
    if (confirm('Remove this pillar?')) {
      this.draft.about.whyChoose.splice(idx, 1);
      this.onModelChange();
      this.showToastMsg.emit('Removed pillar.');
    }
  }

  ensureDraftIntegrity() {
    if (!this.draft.contact) {
      this.draft.contact = JSON.parse(JSON.stringify(DEFAULT_CMS_CONTENT.contact));
    }
    if (!this.draft.contact.office) {
      this.draft.contact.office = { ...DEFAULT_CMS_CONTENT.contact.office };
    }
    if (!this.draft.contact.office.phones || !this.draft.contact.office.phones.length) {
      this.draft.contact.office.phones = [...DEFAULT_CMS_CONTENT.contact.office.phones];
    }
    if (!this.draft.contact.office.phones[0]) this.draft.contact.office.phones[0] = '08073467809';
    if (!this.draft.contact.office.phones[1]) this.draft.contact.office.phones[1] = '09134446722';
    if (!this.draft.contact.office.whatsapp) this.draft.contact.office.whatsapp = '2348073467809';
    if (!this.draft.contact.inquiryForm) {
      this.draft.contact.inquiryForm = { ...DEFAULT_CMS_CONTENT.contact.inquiryForm };
    }

    if (!this.draft.about) {
      this.draft.about = JSON.parse(JSON.stringify(DEFAULT_CMS_CONTENT.about));
    }
    if (!this.draft.about.missionVision) {
      this.draft.about.missionVision = { ...DEFAULT_CMS_CONTENT.about.missionVision };
    }
    if (!this.draft.about.coreValues || !this.draft.about.coreValues.length) {
      this.draft.about.coreValues = JSON.parse(JSON.stringify(DEFAULT_CMS_CONTENT.about.coreValues));
    }
    if (!this.draft.about.whyChoose || !this.draft.about.whyChoose.length) {
      this.draft.about.whyChoose = JSON.parse(JSON.stringify(DEFAULT_CMS_CONTENT.about.whyChoose));
    }

    if (!this.draft.services) {
      this.draft.services = JSON.parse(JSON.stringify(DEFAULT_CMS_CONTENT.services));
    }
    if (!this.draft.services.servicesList || this.draft.services.servicesList.length < 7) {
      this.draft.services.servicesList = JSON.parse(
        JSON.stringify(DEFAULT_CMS_CONTENT.services.servicesList)
      );
    } else {
      const defaultServices = DEFAULT_CMS_CONTENT.services.servicesList;
      this.draft.services.servicesList.forEach((s, idx) => {
        if (!s.process || s.process.length === 0) {
          s.process = defaultServices[idx]?.process
            ? JSON.parse(JSON.stringify(defaultServices[idx].process))
            : [
              { step: 'Phase I', title: 'Consultation & Discovery', desc: 'Initial scoping and needs assessment.' },
              { step: 'Phase II', title: 'Strategy & Framework', desc: 'Developing the execution roadmap.' },
              { step: 'Phase III', title: 'Operational Execution', desc: 'On-site execution with quality control.' },
              { step: 'Phase IV', title: 'Delivery & Ongoing Care', desc: 'Commissioning and ongoing client satisfaction.' }
            ];
        }
      });
    }
  }
}
