import { CommonModule } from '@angular/common';
import { Component, Input, inject } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Coordinates, resolveLocationCoordinates } from '../../models/data';

@Component({
  selector: 'app-location-map',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section
      class="rounded-2xl border overflow-hidden shadow-sm"
      [ngClass]="dark ? 'bg-[#16171F] border-white/10 text-white' : 'bg-white border-zinc-200 text-zinc-900'"
    >
      <div
        class="p-4 sm:p-5 border-b flex flex-wrap items-center justify-between gap-3"
        [ngClass]="dark ? 'border-white/10 bg-black/20' : 'border-zinc-100 bg-zinc-50'"
      >
        <div>
          <span class="text-[0.65rem] font-bold uppercase tracking-widest text-red-600 block">
            Interactive Corridor Map
          </span>
          <h3 class="font-serif text-xl sm:text-2xl font-medium mt-0.5">
            {{ title || resolved.district }}
          </h3>
          <p class="text-xs mt-0.5" [ngClass]="dark ? 'text-zinc-400' : 'text-zinc-500'">
            {{ address || location || resolved.district }} · GPS {{ resolved.lat.toFixed(4) }}° N, {{ resolved.lng.toFixed(4) }}° E
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            (click)="adjustZoom(-1)"
            class="px-2.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition-colors"
            [ngClass]="dark ? 'border-white/15 bg-white/5 hover:bg-white/10 text-white' : 'border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-800'"
            aria-label="Zoom out map"
          >
            -
          </button>
          <span class="px-2 text-[0.7rem] font-semibold tabular-nums" [ngClass]="dark ? 'text-zinc-300' : 'text-zinc-600'">
            Zoom {{ zoomLevel }}x
          </span>
          <button
            type="button"
            (click)="adjustZoom(1)"
            class="px-2.5 py-1.5 rounded-lg border text-xs font-bold cursor-pointer transition-colors"
            [ngClass]="dark ? 'border-white/15 bg-white/5 hover:bg-white/10 text-white' : 'border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-800'"
            aria-label="Zoom in map"
          >
            +
          </button>
          <button
            type="button"
            (click)="copyCoordinates()"
            class="ml-1 px-3 py-1.5 rounded-lg text-[0.68rem] font-bold uppercase tracking-wider cursor-pointer transition-colors"
            [ngClass]="copied ? 'bg-emerald-600 text-white' : 'bg-red-600 hover:bg-red-700 text-white'"
          >
            {{ copied ? 'GPS Copied' : 'Copy GPS' }}
          </button>
        </div>
      </div>

      <div class="relative w-full h-72 sm:h-80 bg-zinc-900">
        <iframe
          [src]="safeEmbedUrl"
          [title]="'Interactive map for ' + (title || resolved.district)"
          loading="lazy"
          referrerpolicy="no-referrer-when-downgrade"
          class="w-full h-full border-0"
        ></iframe>
      </div>

      <div
        *ngIf="landmarks.length > 0"
        class="p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 border-t"
        [ngClass]="dark ? 'border-white/10 bg-black/20' : 'border-zinc-100 bg-zinc-50/70'"
      >
        <div
          *ngFor="let lm of landmarks"
          class="p-2.5 rounded-xl border text-center"
          [ngClass]="dark ? 'border-white/10 bg-white/5' : 'border-zinc-200 bg-white'"
        >
          <span class="font-bold text-sm text-red-500 block">{{ lm.time }}</span>
          <span class="text-[0.68rem] block mt-0.5" [ngClass]="dark ? 'text-zinc-300' : 'text-zinc-600'">{{ lm.place }}</span>
        </div>
      </div>
    </section>
  `
})
export class LocationMapComponent {
  private readonly sanitizer = inject(DomSanitizer);

  @Input() title = '';
  @Input() location = '';
  @Input() address = '';
  @Input() coordinates?: Coordinates;
  @Input() landmarks: { place: string; time: string }[] = [];
  @Input() dark = false;

  zoomLevel = 14;
  copied = false;

  get resolved(): { lat: number; lng: number; district: string } {
    return resolveLocationCoordinates(this.location, this.address, this.coordinates);
  }

  get safeEmbedUrl(): SafeResourceUrl {
    const { lat, lng } = this.resolved;
    const delta = 0.08 / Math.pow(1.6, Math.max(10, Math.min(18, this.zoomLevel)) - 12);
    const left = (lng - delta).toFixed(5);
    const bottom = (lat - delta * 0.65).toFixed(5);
    const right = (lng + delta).toFixed(5);
    const top = (lat + delta * 0.65).toFixed(5);
    const url = `https://www.openstreetmap.org/export/embed.html?bbox=${left}%2C${bottom}%2C${right}%2C${top}&layer=mapnik&marker=${lat.toFixed(5)}%2C${lng.toFixed(5)}`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  adjustZoom(delta: number): void {
    this.zoomLevel = Math.max(11, Math.min(17, this.zoomLevel + delta));
  }

  copyCoordinates(): void {
    const { lat, lng } = this.resolved;
    const coords = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(coords).catch(() => {});
    }
    this.copied = true;
    setTimeout(() => {
      this.copied = false;
    }, 2200);
  }
}
