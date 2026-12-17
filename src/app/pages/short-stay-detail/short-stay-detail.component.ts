import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { LocationMapComponent } from '../../components/location-map/location-map.component';
import { MediaVideoComponent } from '../../components/media-video/media-video.component';
import { SeoService } from '../../services/seo.service';
import { AnalyticsService } from '../../services/analytics.service';
import {
  suites,
  Suite,
  naira,
  waLink,
  addLead,
  calculateNights,
  getSuiteBookingConflicts,
  getSuiteReservedWindows,
  SuiteAvailabilityConflict
} from '../../models/data';

@Component({
  selector: 'app-short-stay-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, LocationMapComponent, MediaVideoComponent],
  template: `
    <div *ngIf="suite()" class="min-h-dvh bg-[#0B0C10] text-white font-sans flex flex-col pt-16 sm:pt-20">
      <!-- Sticky Action Subheader -->
      <div class="sm:sticky sm:top-[64px] md:top-[68px] z-30 border-b border-white/10 bg-[#16171F]/95 backdrop-blur-md py-3 px-4 sm:px-6 md:px-12 shadow-sm">
        <div class="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2.5 min-w-0">
            <a routerLink="/short-stay" class="flex items-center gap-1 text-xs text-zinc-400 hover:text-red-500 transition-colors font-semibold shrink-0">
              ← <span class="hidden sm:inline">Back to Short Stay</span><span class="sm:hidden">Short Stay</span>
            </a>
            <span class="text-white/20">|</span>
            <span class="text-xs font-semibold text-white truncate max-w-[140px] sm:max-w-xs md:max-w-md">{{ suite()!.name }}</span>
          </div>

          <div class="flex items-center gap-4">
            <div class="hidden sm:block text-right">
              <span class="text-[0.65rem] uppercase text-zinc-400 block">Nightly Rate</span>
              <span class="font-bold text-base text-white tabular-nums">{{ naira(suite()!.rate) }} / night</span>
            </div>
            <button
              type="button"
              (click)="scrollToBooking()"
              class="btn-sweep bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
            >
              Reserve Suite
            </button>
          </div>
        </div>
      </div>

      <main class="mx-auto max-w-7xl px-4 sm:px-6 md:px-12 py-6 sm:py-8 w-full flex-1">
        <!-- Header Title -->
        <div class="pb-6 sm:pb-8 border-b border-white/10">
          <div class="flex flex-wrap items-center gap-2 mb-2">
            <span class="text-red-500 font-bold text-xs uppercase tracking-widest">Serviced Luxury Suite</span>
            <span class="text-white/20">·</span>
            <span class="bg-white/10 px-2.5 py-0.5 rounded text-xs text-zinc-300 font-medium">
              {{ suite()!.location }}
            </span>
            <span class="text-amber-400 text-xs font-bold ml-2">★ 5.0 (24 Executive Reviews)</span>
          </div>
          <h1 class="font-serif text-3xl sm:text-4xl md:text-5xl font-medium text-white tracking-tight">
            {{ suite()!.name }}
          </h1>
          <p class="text-sm md:text-base text-zinc-300 mt-2 font-light max-w-3xl leading-relaxed">
            {{ suite()!.tagline || suite()!.description }}
          </p>
        </div>

        <!-- Gallery Grid & Fullscreen Viewer -->
        <div class="my-8">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4 md:h-[480px] rounded-3xl overflow-hidden bg-black">
            <div
              class="md:col-span-2 h-72 sm:h-96 md:h-full overflow-hidden bg-zinc-900 relative cursor-pointer group"
              (click)="openLightbox(activeHeroIndex())"
            >
              <img [src]="activeHeroImg()" [alt]="suite()!.name" class="w-full h-full object-cover zoom-img" />
              <div class="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent"></div>
              <span class="absolute bottom-4 left-4 text-xs font-semibold text-white uppercase tracking-widest bg-black/60 backdrop-blur-md px-3 py-1 rounded">
                Photo {{ activeHeroIndex() + 1 }} of {{ allPhotos().length }}
              </span>
              <span class="absolute bottom-4 right-4 text-[0.68rem] font-bold text-white uppercase tracking-widest bg-black/65 group-hover:bg-red-600 transition-colors backdrop-blur-md px-3 py-1.5 rounded">
                Expand Gallery
              </span>
            </div>
            <div class="grid grid-cols-2 md:grid-cols-1 md:grid-rows-2 gap-4 h-36 md:h-full">
              <div
                class="overflow-hidden bg-zinc-900 relative cursor-pointer group"
                (click)="openLightbox(allPhotos().length > 1 ? 1 : 0)"
              >
                <img [src]="allPhotos()[1] || allPhotos()[0]" [alt]="suite()!.name + ' view 2'" class="w-full h-full object-cover zoom-img" />
              </div>
              <div
                class="overflow-hidden bg-zinc-900 relative cursor-pointer group"
                (click)="openLightbox(allPhotos().length > 2 ? 2 : 0)"
              >
                <img [src]="allPhotos()[2] || allPhotos()[0]" [alt]="suite()!.name + ' full gallery'" class="w-full h-full object-cover zoom-img filter brightness-75" />
                <div class="absolute inset-0 flex items-center justify-center bg-black/45 group-hover:bg-black/30 transition-colors text-white font-bold text-xs uppercase tracking-widest text-center px-2">
                  View All Photos ({{ allPhotos().length }})
                </div>
              </div>
            </div>
          </div>

          @if (allPhotos().length > 1) {
            <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center gap-2.5 overflow-x-auto pb-1 max-w-full">
                @for (img of allPhotos(); track img; let idx = $index) {
                  <button
                    type="button"
                    (click)="selectedImg.set(img)"
                    (dblclick)="openLightbox(idx)"
                    class="relative shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition-all"
                    [ngClass]="activeHeroImg() === img ? 'border-red-600 ring-2 ring-red-600/30 opacity-100' : 'border-white/15 opacity-65 hover:opacity-100'"
                    [attr.aria-label]="'View suite photo ' + (idx + 1)"
                  >
                    <img [src]="img" [alt]="suite()!.name + ' photo ' + (idx + 1)" class="w-full h-full object-cover" />
                    <span class="absolute bottom-1 right-1 bg-black/75 text-white text-[0.6rem] font-bold px-1.5 rounded">
                      {{ idx + 1 }}
                    </span>
                  </button>
                }
              </div>
              <button
                type="button"
                (click)="openLightbox(activeHeroIndex())"
                class="shrink-0 px-4 py-2 rounded-lg border border-white/15 bg-white/5 hover:bg-white/15 text-xs font-bold uppercase tracking-wider text-white transition-colors"
              >
                Open Fullscreen Gallery ({{ allPhotos().length }})
              </button>
            </div>
          }
        </div>

        <div class="grid gap-12 lg:grid-cols-3">
          <!-- Left Details (2 cols) -->
          <div class="lg:col-span-2 space-y-12">
            <div>
              <p class="kicker text-red-500">The Residence Experience</p>
              <h2 class="font-serif text-3xl font-medium text-white mt-2">Executive Comfort & Discretion</h2>
              <p class="mt-4 text-zinc-300 leading-relaxed text-base font-light">
                {{ suite()!.description }}
              </p>
            </div>

            <!-- Curated Inclusions -->
            <div>
              <p class="kicker text-red-500">Suite Inclusions</p>
              <h2 class="font-serif text-2xl font-medium text-white mt-1 mb-4">Five-Star Amenities</h2>
              <div class="grid sm:grid-cols-2 gap-3">
                <div *ngFor="let am of suite()!.amenities" class="flex items-center gap-3 p-3.5 bg-white/5 border border-white/10 rounded-xl">
                  <div class="w-2 h-2 rounded-full bg-emerald-400 shrink-0"></div>
                  <span class="text-xs font-semibold text-zinc-200">{{ am }}</span>
                </div>
              </div>
            </div>

            <!-- Key Reservation Protocols (Client PDF 1) -->
            <div class="p-6 rounded-2xl bg-gradient-to-br from-white/5 to-white/0 border border-white/10 space-y-4">
              <div class="flex items-center gap-2">
                <span class="text-red-500 text-base">📋</span>
                <h3 class="font-serif text-xl font-medium text-white">Booking, Check-In & Caution Protocol</h3>
              </div>
              <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                <div class="p-4 rounded-xl bg-black/40 border border-white/10">
                  <span class="text-zinc-400 block text-[0.68rem] uppercase font-bold tracking-wider">Check-In / Out</span>
                  <span class="text-white font-bold block mt-1 text-sm">Check-in: {{ suite()!.checkInTime || '1:00 PM' }}</span>
                  <span class="text-zinc-300 block text-[0.72rem]">Check-out: {{ suite()!.checkOutTime || '12:00 PM' }}</span>
                  <span class="text-[0.65rem] text-zinc-500 block mt-1">Early/Late check: 10% fee (subject to availability)</span>
                </div>

                <div class="p-4 rounded-xl bg-black/40 border border-white/10">
                  <span class="text-zinc-400 block text-[0.68rem] uppercase font-bold tracking-wider">Caution Fee Deposit</span>
                  <span class="text-emerald-400 font-bold block mt-1 text-sm">{{ naira(suite()!.securityDeposit) }}</span>
                  <span class="text-[0.68rem] text-zinc-300 block">Fully refundable after inspection</span>
                  <span class="text-[0.65rem] text-zinc-500 block mt-1">Processed within 24 hours if no damages</span>
                </div>

                <div class="p-4 rounded-xl bg-black/40 border border-white/10">
                  <span class="text-zinc-400 block text-[0.68rem] uppercase font-bold tracking-wider">Occupancy & Security</span>
                  <span class="text-white font-bold block mt-1 text-sm">Max 2 Guests</span>
                  <span class="text-[0.68rem] text-zinc-300 block">Valid Govt-issued ID required</span>
                  <span class="text-[0.65rem] text-zinc-500 block mt-1">Key lost fee: ₦50,000 deduction</span>
                </div>
              </div>
            </div>

            <!-- Cancellation Policy (Client PDF 1 Section B) -->
            <div *ngIf="suite()!.cancellationPolicy" class="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-6">
              <div>
                <p class="kicker text-red-500">Cancellation & Refund Policy</p>
                <h3 class="font-serif text-2xl font-medium text-white mt-1">Transparent Cancellation Terms</h3>
                <p class="text-xs text-zinc-400 mt-1 leading-relaxed">
                  {{ suite()!.cancellationPolicy!.general }}
                </p>
              </div>

              <!-- Cancellation Tiers Table -->
              <div tabindex="0" role="region" aria-label="Cancellation refund terms" class="overflow-x-auto">
                <table class="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr class="border-b border-white/10 text-zinc-400 uppercase tracking-wider text-[0.68rem]">
                      <th class="py-2.5 px-3">Cancellation Timing</th>
                      <th class="py-2.5 px-3">Accommodation Fee Refund</th>
                      <th class="py-2.5 px-3">Caution Fee Refund</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-white/5 text-zinc-300">
                    <tr *ngFor="let tier of suite()!.cancellationPolicy!.tiers" class="hover:bg-white/5">
                      <td class="py-3 px-3 font-semibold text-white">{{ tier.period }}</td>
                      <td class="py-3 px-3">
                        <span class="inline-block px-2.5 py-0.5 rounded text-[0.68rem] font-bold"
                          [ngClass]="tier.accommodationRefund.includes('100%') ? 'bg-emerald-500/20 text-emerald-300' : tier.accommodationRefund.includes('50%') ? 'bg-amber-500/20 text-amber-300' : 'bg-red-500/20 text-red-300'"
                        >
                          {{ tier.accommodationRefund }}
                        </span>
                      </td>
                      <td class="py-3 px-3 text-emerald-400 font-medium">{{ tier.cautionRefund }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <!-- Rescheduling & Processing Sub-notes -->
              <div class="grid sm:grid-cols-2 gap-3 text-xs pt-2">
                <div class="p-3 bg-black/30 border border-white/5 rounded-xl">
                  <span class="text-red-400 font-bold block mb-1">Date Change / Rescheduling:</span>
                  <p class="text-zinc-400 text-[0.72rem] leading-relaxed">{{ suite()!.cancellationPolicy!.rescheduling }}</p>
                </div>
                <div class="p-3 bg-black/30 border border-white/5 rounded-xl">
                  <span class="text-emerald-400 font-bold block mb-1">Refund Processing Time:</span>
                  <p class="text-zinc-400 text-[0.72rem] leading-relaxed">{{ suite()!.cancellationPolicy!.refundProcessingTime }}</p>
                </div>
              </div>
            </div>

            <!-- House Rules & Conducts (Client PDF 1 Section C) -->
            <div class="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-6">
              <div>
                <p class="kicker text-red-500">Official House Rules & Conduct</p>
                <h3 class="font-serif text-2xl font-medium text-white mt-1">Peaceful & Respectful Living Guidelines</h3>
                <p class="text-xs text-zinc-400 mt-1">Imperative information for all registered guests staying at Benson Close.</p>
              </div>

              <div *ngIf="suite()!.detailedRules" class="grid sm:grid-cols-2 gap-4 text-xs">
                <!-- Conduct & Noise -->
                <div class="p-4 bg-black/40 border border-white/10 rounded-xl space-y-2">
                  <h4 class="font-bold text-white flex items-center gap-2">
                    <span>🔇</span> 1. Conduct & Noise Control
                  </h4>
                  <ul class="space-y-1.5 text-zinc-400 text-[0.72rem] list-disc list-inside">
                    <li *ngFor="let item of suite()!.detailedRules!.conductNoise">{{ item }}</li>
                  </ul>
                </div>

                <!-- Visitors Policy -->
                <div class="p-4 bg-black/40 border border-white/10 rounded-xl space-y-2">
                  <h4 class="font-bold text-white flex items-center gap-2">
                    <span>👥</span> 2. Visitors Policy
                  </h4>
                  <ul class="space-y-1.5 text-zinc-400 text-[0.72rem] list-disc list-inside">
                    <li *ngFor="let item of suite()!.detailedRules!.visitors">{{ item }}</li>
                  </ul>
                </div>

                <!-- Smoking, Alcohol & Substances -->
                <div class="p-4 bg-black/40 border border-white/10 rounded-xl space-y-2">
                  <h4 class="font-bold text-white flex items-center gap-2">
                    <span>🚭</span> 3. Smoking & Substances
                  </h4>
                  <ul class="space-y-1.5 text-zinc-400 text-[0.72rem] list-disc list-inside">
                    <li *ngFor="let item of suite()!.detailedRules!.smokingSubstances">{{ item }}</li>
                  </ul>
                </div>

                <!-- Fire Safety -->
                <div class="p-4 bg-black/40 border border-white/10 rounded-xl space-y-2">
                  <h4 class="font-bold text-white flex items-center gap-2">
                    <span>🧯</span> 4. Fire Safety & Prevention
                  </h4>
                  <ul class="space-y-1.5 text-zinc-400 text-[0.72rem] list-disc list-inside">
                    <li *ngFor="let item of suite()!.detailedRules!.fireSafety">{{ item }}</li>
                  </ul>
                </div>

                <!-- Property Care & Damages -->
                <div class="p-4 bg-black/40 border border-white/10 rounded-xl space-y-2">
                  <h4 class="font-bold text-white flex items-center gap-2">
                    <span>🛡️</span> 5. Property Care & Damages
                  </h4>
                  <ul class="space-y-1.5 text-zinc-400 text-[0.72rem] list-disc list-inside">
                    <li *ngFor="let item of suite()!.detailedRules!.propertyCare">{{ item }}</li>
                  </ul>
                </div>

                <!-- Cleaning & Hygiene -->
                <div class="p-4 bg-black/40 border border-white/10 rounded-xl space-y-2">
                  <h4 class="font-bold text-white flex items-center gap-2">
                    <span>✨</span> 6. Cleaning & Hygiene
                  </h4>
                  <ul class="space-y-1.5 text-zinc-400 text-[0.72rem] list-disc list-inside">
                    <li *ngFor="let item of suite()!.detailedRules!.cleaningHygiene">{{ item }}</li>
                  </ul>
                </div>

                <!-- Cooking & Kitchen Use -->
                <div class="p-4 bg-black/40 border border-white/10 rounded-xl space-y-2">
                  <h4 class="font-bold text-white flex items-center gap-2">
                    <span>🍳</span> 7. Cooking & Kitchen Use
                  </h4>
                  <ul class="space-y-1.5 text-zinc-400 text-[0.72rem] list-disc list-inside">
                    <li *ngFor="let item of suite()!.detailedRules!.kitchenUse">{{ item }}</li>
                  </ul>
                </div>

                <!-- Utilities, Pets & Violations -->
                <div class="p-4 bg-black/40 border border-white/10 rounded-xl space-y-2">
                  <h4 class="font-bold text-white flex items-center gap-2">
                    <span>🐾</span> 8. Pets, Utilities & Penalties
                  </h4>
                  <p class="text-[0.72rem] text-zinc-300 font-semibold">Pets: {{ suite()!.detailedRules!.pets }}</p>
                  <ul class="space-y-1 text-zinc-400 text-[0.72rem] list-disc list-inside">
                    <li *ngFor="let p of suite()!.detailedRules!.penalties">{{ p }}</li>
                  </ul>
                </div>
              </div>
            </div>

            <!-- Video Walkthrough -->
            <app-media-video
              [videoUrl]="suite()!.videoUrl"
              [title]="suite()!.name + ' Video Tour'"
              [dark]="true"
            ></app-media-video>

            <!-- Interactive Suite Location Map -->
            <app-location-map
              [title]="suite()!.name"
              [location]="suite()!.location"
              [address]="suite()!.address"
              [coordinates]="suite()!.coordinates"
              [dark]="true"
            ></app-location-map>

            <!-- Client Reviews -->
            <div *ngIf="suite()!.reviews && suite()!.reviews.length > 0">
              <p class="kicker text-red-500">Testimonials</p>
              <h2 class="font-serif text-2xl font-medium text-white mt-1 mb-6">Verified Executive Reviews</h2>
              <div class="space-y-4">
                <div *ngFor="let rv of suite()!.reviews" class="p-5 bg-white/5 border border-white/10 rounded-xl">
                  <div class="flex items-center justify-between mb-2">
                    <h4 class="font-bold text-sm text-white">{{ rv.name }}</h4>
                    <span class="text-amber-400 text-xs font-bold">★★★★★</span>
                  </div>
                  <span class="text-xs text-zinc-400 block mb-2">{{ rv.title }} · {{ rv.date }}</span>
                  <p class="text-xs text-zinc-300 italic leading-relaxed">“{{ rv.comment }}”</p>
                </div>
              </div>
            </div>

            <!-- Management Contact Card (Client PDF 1 & 2 Contact Us) -->
            <div class="p-6 rounded-2xl bg-zinc-900 border border-white/15 text-xs text-zinc-300 space-y-3">
              <span class="text-[0.68rem] font-bold uppercase tracking-wider text-red-500 block">Shortlet Concierge & Management Desk</span>
              <div class="grid sm:grid-cols-2 gap-4">
                <div>
                  <img
                    src="/assets/nigson-properties-brand.png"
                    alt="Nigson Properties Limited"
                    class="h-8 w-auto rounded bg-white/95 px-2 py-0.5 object-contain mb-2"
                  />
                  <p class="mt-1 text-zinc-400">Plot 30B Block 110 Oladimeji Alo Street, Lekki Phase 1, Lagos</p>
                  <p class="text-zinc-500 mt-0.5">Hours: Open 9:00 AM - 5:00 PM (Monday - Friday)</p>
                </div>
                <div>
                  <span class="text-zinc-400 block">Inquiries & Direct Booking:</span>
                  <a href="mailto:Hello@Nigson.com" class="text-red-400 font-semibold block mt-0.5 hover:underline">Hello&#64;Nigson.com</a>
                  <a href="tel:08073467809" class="text-white font-bold block mt-0.5 hover:text-red-400">Properties Desk: 08073467809</a>
                </div>
              </div>
            </div>
          </div>

          <!-- Right Booking Calculator (1 col) -->
          <div id="booking-panel">
            <div class="sticky top-28 p-6 bg-[#16171F] border border-white/10 rounded-2xl shadow-2xl">
              <span class="text-[0.65rem] font-bold uppercase tracking-widest text-red-500 block">Digital Reservation</span>
              <h3 class="font-serif text-2xl font-medium text-white mt-1">Book Your Stay</h3>

              @if (reservedWindows().length > 0) {
                <div class="mt-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 space-y-1">
                  <span class="font-bold uppercase tracking-wider text-amber-400 block">Unavailable / Reserved Dates</span>
                  @for (w of reservedWindows(); track w.startDate + w.endDate + w.label) {
                    <p class="text-amber-100/90">
                      {{ w.startDate }} → {{ w.endDate }} · {{ w.label }}
                    </p>
                  }
                </div>
              }

              @if (confirmedBooking(); as conf) {
                <div class="mt-5 p-4 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-xs space-y-3">
                  <div class="flex items-center justify-between">
                    <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold uppercase tracking-wider text-[10px]">
                      Reservation Confirmed
                    </span>
                    <span class="font-mono font-bold text-emerald-200">{{ conf.reference }}</span>
                  </div>
                  <div>
                    <p class="font-serif text-lg font-bold text-white">{{ suite()!.name }}</p>
                    <p class="text-emerald-200/90 mt-1">{{ conf.checkIn }} → {{ conf.checkOut }} ({{ conf.nights }} nights · {{ conf.guests }} guests)</p>
                    <p class="text-zinc-300 mt-1">Guest: <strong>{{ conf.guestName }}</strong> ({{ conf.guestEmail }})</p>
                  </div>
                  <div class="pt-2 border-t border-emerald-500/20 flex justify-between font-bold text-sm text-white">
                    <span>{{ conf.paymentMethod === 'online' ? 'Amount Paid' : 'Reserved Estimate' }}</span>
                    <span class="text-emerald-300 tabular-nums">{{ naira(conf.total) }}</span>
                  </div>
                  <div class="flex flex-col gap-2 pt-1">
                    <a
                      [href]="getBookingWaUrl(conf)"
                      target="_blank"
                      class="w-full py-2.5 bg-[#25D366] hover:bg-emerald-600 text-white font-bold text-xs uppercase tracking-wider rounded text-center transition-colors"
                    >
                      Open Concierge WhatsApp →
                    </a>
                    <button
                      type="button"
                      (click)="resetBookingForm()"
                      class="w-full py-2 border border-white/20 text-zinc-300 hover:bg-white/10 text-xs font-semibold rounded cursor-pointer"
                    >
                      Book Another Stay
                    </button>
                  </div>
                </div>
              } @else {
                <form (ngSubmit)="dispatchBooking()" class="mt-5 space-y-4 text-xs">
                  <!-- Check-in & Check-out Dates -->
                  <div class="grid grid-cols-2 gap-2.5">
                    <div>
                      <label class="block font-semibold mb-1 text-zinc-300">Check-In</label>
                      <input
                        type="date"
                        required
                        name="bkCheckIn"
                        [min]="todayIso"
                        [(ngModel)]="checkInDate"
                        class="w-full p-2 bg-black border border-white/20 rounded text-white text-xs outline-none focus:border-red-500"
                      />
                    </div>
                    <div>
                      <label class="block font-semibold mb-1 text-zinc-300">Check-Out</label>
                      <input
                        type="date"
                        required
                        name="bkCheckOut"
                        [min]="checkInDate || todayIso"
                        [(ngModel)]="checkOutDate"
                        class="w-full p-2 bg-black border border-white/20 rounded text-white text-xs outline-none focus:border-red-500"
                      />
                    </div>
                  </div>

                  @if (nights <= 0) {
                    <div class="p-2.5 rounded-lg bg-rose-500/15 border border-rose-500/40 text-rose-300 text-[11px] font-medium">
                      Select a check-out date at least 1 night after check-in.
                    </div>
                  }

                  @if (dateConflicts().length > 0) {
                    <div class="p-3 rounded-xl bg-rose-600/20 border border-rose-500/50 text-rose-200 text-[11px] space-y-1">
                      <span class="font-bold uppercase tracking-wider text-rose-400 block">Date Conflict Detected</span>
                      @for (c of dateConflicts(); track c.startDate + c.endDate + c.reason) {
                        <p>Selected dates overlap {{ c.startDate }} → {{ c.endDate }} ({{ c.reason }}).</p>
                      }
                    </div>
                  }

                  <!-- Guests -->
                  <div class="grid grid-cols-2 gap-2.5 items-center">
                    <div>
                      <label class="block font-semibold mb-1 text-zinc-300">Guests</label>
                      <select
                        name="bkGuests"
                        [(ngModel)]="guests"
                        class="w-full p-2.5 bg-black border border-white/20 rounded text-white text-xs outline-none focus:border-red-500"
                      >
                        @for (count of guestOptions(); track count) {
                          <option [ngValue]="count">
                            {{ count }} {{ count === 1 ? 'Guest' : 'Guests' }}{{ count === suite()!.maxGuests ? ' (Max)' : '' }}
                          </option>
                        }
                      </select>
                    </div>
                    <div class="pt-4 text-right">
                      <span class="text-zinc-400 block text-[11px]">Duration</span>
                      <span class="text-red-500 font-bold text-sm tabular-nums">{{ nights }} {{ nights === 1 ? 'Night' : 'Nights' }}</span>
                    </div>
                  </div>

                  <!-- Guest Details -->
                  <div class="pt-3 border-t border-white/10 space-y-2.5">
                    <span class="block text-[10px] font-bold uppercase tracking-wider text-zinc-400">Primary Guest Details</span>
                    <input
                      type="text"
                      required
                      name="bkGuestName"
                      [(ngModel)]="guestName"
                      placeholder="Full Legal Name *"
                      class="w-full p-2.5 bg-black border border-white/20 rounded text-white text-xs outline-none focus:border-red-500"
                    />
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="email"
                        required
                        name="bkGuestEmail"
                        [(ngModel)]="guestEmail"
                        placeholder="Email Address *"
                        class="w-full p-2.5 bg-black border border-white/20 rounded text-white text-xs outline-none focus:border-red-500"
                      />
                      <input
                        type="tel"
                        required
                        name="bkGuestPhone"
                        [(ngModel)]="guestPhone"
                        placeholder="Phone / WhatsApp *"
                        class="w-full p-2.5 bg-black border border-white/20 rounded text-white text-xs outline-none focus:border-red-500"
                      />
                    </div>
                    <label class="flex items-start gap-2 cursor-pointer text-[11px] text-zinc-400 leading-snug">
                      <input type="checkbox" required name="bkAcceptedId" [(ngModel)]="acceptedIdPolicy" class="mt-0.5 accent-red-600" />
                      <span>I confirm valid government ID will be presented at check-in.</span>
                    </label>
                  </div>

                  <!-- Add-ons -->
                  <div class="pt-3 border-t border-white/10 space-y-2">
                    <label class="flex items-center gap-2 cursor-pointer text-zinc-300">
                      <input type="checkbox" name="bkChef" [(ngModel)]="includeChef" class="accent-red-600" />
                      <span>Private Gourmet Chef (+{{ naira(45000) }}/night)</span>
                    </label>
                    <label class="flex items-center gap-2 cursor-pointer text-zinc-300">
                      <input type="checkbox" name="bkChauffeur" [(ngModel)]="includeChauffeur" class="accent-red-600" />
                      <span>Range Rover Chauffeur (+{{ naira(60000) }}/night)</span>
                    </label>
                    <label class="flex items-center gap-2 cursor-pointer text-zinc-300">
                      <input type="checkbox" name="bkAirport" [(ngModel)]="includeAirport" class="accent-red-600" />
                      <span>VIP Airport Pickup (+{{ naira(35000) }})</span>
                    </label>
                  </div>

                  <!-- Checkout Method -->
                  <div class="pt-3 border-t border-white/10 space-y-1.5">
                    <span class="block text-[10px] font-bold uppercase tracking-wider text-zinc-400">Checkout Option</span>
                    <div class="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        (click)="paymentMethod = 'online'"
                        class="p-2 rounded border text-[11px] font-semibold text-center cursor-pointer transition-colors"
                        [ngClass]="paymentMethod === 'online' ? 'bg-red-600/20 border-red-500 text-white' : 'border-white/15 text-zinc-400 hover:text-white'"
                      >
                        Direct Pay Now
                      </button>
                      <button
                        type="button"
                        (click)="paymentMethod = 'whatsapp'"
                        class="p-2 rounded border text-[11px] font-semibold text-center cursor-pointer transition-colors"
                        [ngClass]="paymentMethod === 'whatsapp' ? 'bg-emerald-600/20 border-emerald-500 text-white' : 'border-white/15 text-zinc-400 hover:text-white'"
                      >
                        WhatsApp Pay
                      </button>
                    </div>
                  </div>

                  <!-- Calculation Summary -->
                  <div class="pt-4 border-t border-white/10 space-y-2 text-zinc-400">
                    <div class="flex justify-between">
                      <span>Accommodation ({{ nights }} nights)</span>
                      <span class="text-white">{{ naira(suite()!.rate * nights) }}</span>
                    </div>
                    <div class="flex justify-between">
                      <span>Cleaning Fee</span>
                      <span class="text-white">{{ naira(suite()!.cleaningFee) }}</span>
                    </div>
                    <div class="flex justify-between">
                      <span class="text-emerald-400 font-medium">Refundable Caution Fee</span>
                      <span class="text-emerald-400 font-bold tabular-nums">{{ naira(suite()!.securityDeposit) }}</span>
                    </div>
                    <p class="text-[0.66rem] text-zinc-500 italic">
                      Caution fee is {{ naira(suite()!.securityDeposit) }} and is fully refunded within 24 hours after inspection upon check-out.
                    </p>
                    <div class="flex justify-between text-base font-bold text-white pt-2 border-t border-white/10">
                      <span>Total Estimate</span>
                      <span class="text-red-500 tabular-nums">{{ naira(calculateTotal()) }}</span>
                    </div>
                  </div>

                  @if (bookingError()) {
                    <p class="text-rose-400 text-[11px] font-semibold">{{ bookingError() }}</p>
                  }

                  <button
                    type="submit"
                    [disabled]="nights <= 0 || dateConflicts().length > 0"
                    class="btn-sweep w-full mt-2 py-3.5 bg-red-600 hover:bg-red-700 disabled:bg-zinc-700 disabled:text-zinc-400 disabled:cursor-not-allowed text-white font-bold text-xs uppercase tracking-widest rounded text-center transition-all cursor-pointer"
                  >
                    {{ paymentMethod === 'online' ? 'Confirm & Reserve Suite' : 'Confirm & Open WhatsApp' }}
                  </button>
                </form>
              }
            </div>
          </div>
        </div>
      </main>

      <!-- Fullscreen Shortlet Photo Gallery Lightbox -->
      @if (lightboxOpen() && suite()) {
        <div
          class="fixed inset-0 z-[100] bg-zinc-950/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6"
          (click)="closeLightbox()"
          (window:keydown.escape)="closeLightbox()"
          (window:keydown.arrowleft)="prevPhoto()"
          (window:keydown.arrowright)="nextPhoto()"
        >
          <div class="flex items-center justify-between text-white max-w-6xl w-full mx-auto" (click)="$event.stopPropagation()">
            <div class="flex items-center gap-3">
              <img src="/assets/nigson-shortlet-logo.png" alt="Nigson Shortlet" class="hidden sm:block h-9 w-auto rounded-lg bg-white/95 px-2.5 py-1 object-contain" />
              <div>
                <p class="text-[0.68rem] uppercase tracking-[0.2em] text-zinc-400 font-semibold">
                  {{ suite()!.location }} · Shortlet Gallery
                </p>
                <h3 class="font-serif text-lg sm:text-xl font-bold text-white">
                  {{ suite()!.name }}
                </h3>
              </div>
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

          <div class="relative flex-1 flex items-center justify-center my-4 max-w-6xl w-full mx-auto min-h-0" (click)="$event.stopPropagation()">
            @if (allPhotos().length > 1) {
              <button
                type="button"
                (click)="prevPhoto()"
                class="absolute left-2 sm:left-4 z-10 w-11 h-11 rounded-full bg-black/65 hover:bg-red-600 text-white flex items-center justify-center text-2xl transition-colors border border-white/15"
                aria-label="Previous photo"
              >
                ‹
              </button>
            }

            <img
              [src]="allPhotos()[lightboxIndex()]"
              [alt]="suite()!.name + ' gallery image ' + (lightboxIndex() + 1)"
              class="max-h-full max-w-full object-contain rounded-xl shadow-2xl select-none"
            />

            @if (allPhotos().length > 1) {
              <button
                type="button"
                (click)="nextPhoto()"
                class="absolute right-2 sm:right-4 z-10 w-11 h-11 rounded-full bg-black/65 hover:bg-red-600 text-white flex items-center justify-center text-2xl transition-colors border border-white/15"
                aria-label="Next photo"
              >
                ›
              </button>
            }
          </div>

          <div class="flex items-center justify-center gap-2.5 overflow-x-auto py-1 max-w-5xl w-full mx-auto" (click)="$event.stopPropagation()">
            @for (img of allPhotos(); track img; let idx = $index) {
              <button
                type="button"
                (click)="openLightbox(idx)"
                class="relative shrink-0 w-20 h-14 rounded-lg overflow-hidden border-2 transition-all"
                [ngClass]="lightboxIndex() === idx ? 'border-red-600 scale-105 opacity-100' : 'border-white/20 opacity-55 hover:opacity-90'"
                [attr.aria-label]="'Select gallery photo ' + (idx + 1)"
              >
                <img [src]="img" [alt]="suite()!.name + ' thumbnail ' + (idx + 1)" class="w-full h-full object-cover" />
              </button>
            }
          </div>
        </div>
      }
    </div>
  `
})
export class ShortStayDetailComponent {
  route = inject(ActivatedRoute);
  seoService = inject(SeoService);
  analyticsService = inject(AnalyticsService);

  suite = signal<Suite | null>(null);
  selectedImg = signal<string>('');
  lightboxOpen = signal<boolean>(false);
  lightboxIndex = signal<number>(0);

  readonly todayIso = new Date().toISOString().slice(0, 10);
  checkInDate = this.addDaysIso(1);
  checkOutDate = this.addDaysIso(4);
  guests = 2;
  guestName = '';
  guestEmail = '';
  guestPhone = '';
  acceptedIdPolicy = false;
  paymentMethod: 'online' | 'whatsapp' = 'online';
  bookingError = signal<string | null>(null);
  confirmedBooking = signal<{
    reference: string;
    checkIn: string;
    checkOut: string;
    nights: number;
    guests: number;
    guestName: string;
    guestEmail: string;
    total: number;
    paymentMethod: 'online' | 'whatsapp';
  } | null>(null);

  includeChef = true;
  includeChauffeur = false;
  includeAirport = true;

  naira = naira;

  constructor() {
    this.route.queryParamMap.subscribe(qp => {
      const qIn = qp.get('checkIn');
      const qOut = qp.get('checkOut');
      if (qIn) this.checkInDate = qIn;
      if (qOut) this.checkOutDate = qOut;
    });

    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      const found =
        suites.find(s => s.id === id) ||
        suites.find(s => s.isPublished !== false) ||
        suites[0];
      this.suite.set(found);
      this.selectedImg.set(found.image);
      this.lightboxOpen.set(false);
      this.lightboxIndex.set(0);
      this.confirmedBooking.set(null);
      this.bookingError.set(null);
      this.guests = Math.min(this.guests, found.maxGuests || 2);

      this.analyticsService.track('suite_view', { id: found.id, name: found.name, rate: found.rate });
      this.seoService.update({
        title: `${found.name} (${found.location}) — Nigson Short-Stay`,
        description: found.description || found.tagline,
        path: `/short-stay/${found.id}`,
        image: found.image,
        schema: {
          '@context': 'https://schema.org',
          '@type': 'LodgingBusiness',
          name: found.name,
          description: found.description,
          url: `https://nigsonproperties.com/short-stay/${found.id}`
        }
      });
    });
  }

  get nights(): number {
    return calculateNights(this.checkInDate, this.checkOutDate);
  }

  guestOptions(): number[] {
    const max = Math.max(1, this.suite()?.maxGuests || 2);
    return Array.from({ length: max }, (_, idx) => idx + 1);
  }

  reservedWindows() {
    const s = this.suite();
    return s ? getSuiteReservedWindows(s) : [];
  }

  dateConflicts(): SuiteAvailabilityConflict[] {
    const s = this.suite();
    if (!s || this.nights <= 0) return [];
    return getSuiteBookingConflicts(s, this.checkInDate, this.checkOutDate);
  }

  scrollToBooking() {
    if (typeof document !== 'undefined') {
      document.getElementById('booking-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  private addDaysIso(days: number): string {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  allPhotos(): string[] {
    const s = this.suite();
    if (!s) return [];
    return Array.from(new Set([s.image, ...(s.gallery || [])].filter(Boolean)));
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

  calculateTotal(): number {
    const s = this.suite();
    if (!s || this.nights <= 0) return 0;
    const chefCost = this.includeChef ? 45000 * this.nights : 0;
    const chauffeurCost = this.includeChauffeur ? 60000 * this.nights : 0;
    const airportCost = this.includeAirport ? 35000 : 0;
    return s.rate * this.nights + s.cleaningFee + s.securityDeposit + chefCost + chauffeurCost + airportCost;
  }

  dispatchBooking() {
    const s = this.suite();
    if (!s) return;
    this.bookingError.set(null);

    if (this.nights <= 0) {
      this.bookingError.set('Please select valid check-in and check-out dates.');
      return;
    }
    const conflicts = this.dateConflicts();
    if (conflicts.length > 0) {
      this.bookingError.set('Selected dates conflict with an existing reservation or blocked window.');
      return;
    }
    if (!this.guestName.trim() || !this.guestEmail.trim() || !this.guestPhone.trim()) {
      this.bookingError.set('Please enter guest name, email address, and WhatsApp/phone number.');
      return;
    }
    if (!this.acceptedIdPolicy) {
      this.bookingError.set('Please confirm the check-in valid government ID policy.');
      return;
    }

    const total = this.calculateTotal();
    const reference = `NIG-SS-${Math.floor(100000 + Math.random() * 900000)}`;
    const methodLabel = this.paymentMethod === 'online' ? 'Direct Online Checkout' : 'WhatsApp Concierge Pay';

    addLead({
      type: 'Booking Details',
      name: this.guestName.trim(),
      email: this.guestEmail.trim(),
      phone: this.guestPhone.trim(),
      property: s.name,
      location: s.location,
      budget: naira(total),
      checkIn: this.checkInDate,
      checkOut: this.checkOutDate,
      nights: this.nights,
      guests: Number(this.guests) || 1,
      status: 'Scheduled',
      checkInStatus: 'Awaiting Arrival',
      depositStatus: this.paymentMethod === 'online' ? 'Held' : 'Pending',
      notes: `Ref: ${reference} | Method: ${methodLabel} | ${this.checkInDate} to ${this.checkOutDate} (${this.nights} nights, ${this.guests} guests). Total: ${naira(total)}. Add-ons: Chef (${this.includeChef}), Chauffeur (${this.includeChauffeur}), Airport (${this.includeAirport}).`,
      source: 'Short-Stay Booking Engine'
    });

    this.analyticsService.track('short_stay_booking_confirmed', {
      suiteId: s.id,
      suiteName: s.name,
      nights: this.nights,
      value: total
    });

    const confirmation = {
      reference,
      checkIn: this.checkInDate,
      checkOut: this.checkOutDate,
      nights: this.nights,
      guests: Number(this.guests) || 1,
      guestName: this.guestName.trim(),
      guestEmail: this.guestEmail.trim(),
      total,
      paymentMethod: this.paymentMethod
    };
    this.confirmedBooking.set(confirmation);

    if (this.paymentMethod === 'whatsapp' && typeof window !== 'undefined') {
      window.open(this.getBookingWaUrl(confirmation), '_blank');
    }
  }

  getBookingWaUrl(conf: {
    reference: string;
    checkIn: string;
    checkOut: string;
    nights: number;
    guests: number;
    guestName: string;
    total: number;
  }): string {
    const s = this.suite();
    const msg = `Hello Nigson Concierge, reservation ${conf.reference} for ${s?.name} (${s?.location}): ${conf.checkIn} to ${conf.checkOut} (${conf.nights} nights, ${conf.guests} guests) under ${conf.guestName}. Total: ${naira(conf.total)}.`;
    return waLink(msg);
  }

  resetBookingForm() {
    this.confirmedBooking.set(null);
    this.bookingError.set(null);
    this.acceptedIdPolicy = false;
  }
}
