import { Injectable, signal } from '@angular/core';

export type AnalyticsEventName =
  | 'page_view'
  | 'property_view'
  | 'project_view'
  | 'suite_view'
  | 'inspection_requested'
  | 'dossier_requested'
  | 'lead_submitted'
  | 'short_stay_booking_confirmed'
  | 'whatsapp_click';

export interface AnalyticsSummary {
  pageViews: number;
  listingViews: number;
  whatsappClicks: number;
  bookingsConfirmed: number;
  bookingRevenue: number;
  lastEventAt: string | null;
}

const STORAGE_KEY_ANALYTICS = 'nigson_phase1_analytics';

const DEFAULT_SUMMARY: AnalyticsSummary = {
  pageViews: 148,
  listingViews: 64,
  whatsappClicks: 19,
  bookingsConfirmed: 2,
  bookingRevenue: 4200000,
  lastEventAt: null
};

@Injectable({
  providedIn: 'root'
})
export class AnalyticsService {
  readonly summary = signal<AnalyticsSummary>(this.loadSummary());

  track(eventName: AnalyticsEventName, payload: Record<string, unknown> = {}): void {
    const current = this.summary();
    const next: AnalyticsSummary = {
      ...current,
      pageViews: eventName === 'page_view' ? current.pageViews + 1 : current.pageViews,
      listingViews:
        eventName === 'property_view' || eventName === 'project_view' || eventName === 'suite_view'
          ? current.listingViews + 1
          : current.listingViews,
      whatsappClicks: eventName === 'whatsapp_click' ? current.whatsappClicks + 1 : current.whatsappClicks,
      bookingsConfirmed:
        eventName === 'short_stay_booking_confirmed' ? current.bookingsConfirmed + 1 : current.bookingsConfirmed,
      bookingRevenue:
        eventName === 'short_stay_booking_confirmed' && typeof payload['value'] === 'number'
          ? current.bookingRevenue + payload['value']
          : current.bookingRevenue,
      lastEventAt: new Date().toISOString()
    };

    this.summary.set(next);
    this.saveSummary(next);
    this.pushToDataLayer(eventName, payload);
  }

  private pushToDataLayer(eventName: string, payload: Record<string, unknown>): void {
    if (typeof window === 'undefined') return;
    const win = window as Window & {
      dataLayer?: Array<Record<string, unknown>>;
      gtag?: (...args: unknown[]) => void;
    };
    win.dataLayer = win.dataLayer || [];
    win.dataLayer.push({ event: eventName, ...payload });
    if (typeof win.gtag === 'function') {
      win.gtag('event', eventName, payload);
    }
  }

  private loadSummary(): AnalyticsSummary {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { ...DEFAULT_SUMMARY };
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEY_ANALYTICS);
      if (!raw) return { ...DEFAULT_SUMMARY };
      return { ...DEFAULT_SUMMARY, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_SUMMARY };
    }
  }

  private saveSummary(summary: AnalyticsSummary): void {
    if (typeof window === 'undefined' || !window.localStorage) return;
    try {
      localStorage.setItem(STORAGE_KEY_ANALYTICS, JSON.stringify(summary));
    } catch {
      // Ignore storage quota errors
    }
  }
}
