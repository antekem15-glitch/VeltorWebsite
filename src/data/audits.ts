export interface AuditEntry {
  firstName: string;
  companyName: string;
  lang?: 'de' | 'en';
  /** Loom share or embed URL (e.g. https://www.loom.com/share/<id>) */
  loomUrl?: string;
  /** Optional self-hosted MP4 fallback (e.g. /audits/demo.mp4) */
  videoSrc?: string;
  posterSrc?: string;
  /** WebVTT captions. Required for WCAG 1.2.2 whenever the video has audio. */
  captionsSrc?: string;
  /** Optional 2-3 specific findings highlighted directly below the 60-second video */
  highlights?: string[];
  calLink: string;
}

export const AUDITS: Record<string, AuditEntry> = {
  demo: {
    firstName: 'Alex',
    companyName: 'Apex Roofing Ltd',
    lang: 'en',
    videoSrc: '/audits/demo.mp4',
    posterSrc: '',
    // demo.mp4 has an audio track: add a WebVTT file here before go-live
    // (or publish a silent screencast plus a transcript).
    captionsSrc: '',
    highlights: [
      'Mobile landing load time and first-fold CTA hierarchy',
      'Automated 60-second lead triage and instant callback routing',
      'Direct Cal.com booking path with zero manual inbox lag',
    ],
    calLink: 'https://cal.com/veltorcore/15min',
  },
  // Beispiel für einen neuen Kunden-Slug (/audit/muster-gmbh):
  // 'muster-gmbh': {
  //   firstName: 'Thomas',
  //   companyName: 'Muster Bau GmbH',
  //   lang: 'de',
  //   loomUrl: 'https://www.loom.com/share/HIER_LOOM_ID_EINTRAGEN',
  //   highlights: [
  //     'Mobile Ladezeit auf bezahlten Google-Ads-Seiten',
  //     'Fehlende Vorqualifizierung vor dem Erstgespräch',
  //     'Automatische Sofort-Bestätigung & Kalenderbuchung in < 60 Sek.',
  //   ],
  //   calLink: 'https://cal.com/veltorcore/15min',
  // },
};
