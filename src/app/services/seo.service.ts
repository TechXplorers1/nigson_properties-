import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

export interface SeoConfig {
  title: string;
  description: string;
  path?: string;
  image?: string;
  schema?: Record<string, unknown> | null;
}

@Injectable({
  providedIn: 'root'
})
export class SeoService {
  private readonly titleService = inject(Title);
  private readonly metaService = inject(Meta);
  private readonly document = inject(DOCUMENT);
  private readonly baseUrl = 'https://nigsonproperties.com';

  update(config: SeoConfig): void {
    this.titleService.setTitle(config.title);
    this.metaService.updateTag({ name: 'description', content: config.description });
    this.metaService.updateTag({ property: 'og:title', content: config.title });
    this.metaService.updateTag({ property: 'og:description', content: config.description });
    this.metaService.updateTag({ property: 'og:type', content: 'website' });

    const canonicalUrl = config.path
      ? `${this.baseUrl}${config.path.startsWith('/') ? config.path : '/' + config.path}`
      : this.baseUrl;
    this.metaService.updateTag({ property: 'og:url', content: canonicalUrl });

    if (config.image) {
      const fullImg = config.image.startsWith('http')
        ? config.image
        : `${this.baseUrl}${config.image.startsWith('/') ? config.image : '/' + config.image}`;
      this.metaService.updateTag({ property: 'og:image', content: fullImg });
    }

    this.updateCanonicalLink(canonicalUrl);
    this.updateStructuredData(config.schema || null);
  }

  private updateCanonicalLink(href: string): void {
    let link = this.document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', href);
  }

  private updateStructuredData(schema: Record<string, unknown> | null): void {
    const existing = this.document.getElementById('nigson-jsonld');
    if (existing) {
      existing.remove();
    }
    if (!schema) return;
    const script = this.document.createElement('script');
    script.id = 'nigson-jsonld';
    script.type = 'application/ld+json';
    script.text = JSON.stringify(schema);
    this.document.head.appendChild(script);
  }
}
