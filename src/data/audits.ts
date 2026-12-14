export interface AuditEntry {
  firstName: string;
  companyName: string;
  lang?: 'de' | 'en';
  videoSrc: string;
  posterSrc: string;
  calLink: string;
}

export const AUDITS: Record<string, AuditEntry> = {
  demo: {
    firstName: 'Alex',
    companyName: 'Apex Roofing Ltd',
    lang: 'en',
    videoSrc: '/audits/demo.mp4',
    posterSrc: '',
    calLink: 'https://cal.com/veltorcore/15min',
  },
};
