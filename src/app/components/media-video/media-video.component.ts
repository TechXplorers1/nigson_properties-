import { CommonModule } from '@angular/common';
import { Component, Input, inject } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-media-video',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section *ngIf="videoUrl && videoUrl.trim()" class="space-y-3">
      <div>
        <p class="text-[0.68rem] font-bold uppercase tracking-widest text-red-600">Video Walkthrough</p>
        <h2
          class="font-serif text-2xl font-medium mt-1"
          [ngClass]="dark ? 'text-white' : 'text-zinc-950'"
        >
          {{ title || 'Architectural Video Tour' }}
        </h2>
      </div>

      <div class="aspect-video w-full rounded-2xl overflow-hidden bg-zinc-950 border border-white/10 shadow-lg">
        <iframe
          *ngIf="safeEmbedUrl as embedUrl; else nativeVideo"
          [src]="embedUrl"
          [title]="title || 'Architectural Video Walkthrough'"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen
          class="w-full h-full border-0"
        ></iframe>
        <ng-template #nativeVideo>
          <video
            [src]="videoUrl"
            controls
            playsinline
            preload="metadata"
            class="w-full h-full object-cover"
          ></video>
        </ng-template>
      </div>
    </section>
  `
})
export class MediaVideoComponent {
  private readonly sanitizer = inject(DomSanitizer);

  @Input() videoUrl?: string;
  @Input() title = '';
  @Input() dark = false;

  get safeEmbedUrl(): SafeResourceUrl | null {
    const raw = this.videoUrl?.trim();
    if (!raw) return null;

    const ytMatch = raw.match(
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,15})/
    );
    if (ytMatch) {
      return this.sanitizer.bypassSecurityTrustResourceUrl(`https://www.youtube.com/embed/${ytMatch[1]}`);
    }

    const vimeoMatch = raw.match(/vimeo\.com\/(?:video\/)?(\d{5,12})/);
    if (vimeoMatch) {
      return this.sanitizer.bypassSecurityTrustResourceUrl(`https://player.vimeo.com/video/${vimeoMatch[1]}`);
    }

    return null;
  }
}
