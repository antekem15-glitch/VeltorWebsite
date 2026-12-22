import type { JurisdictionId } from '../config/offerVariants';
import { DACH_CONTENT } from './dach';
import type { ContentBundle } from './shared';

const contentCache: Partial<Record<JurisdictionId, ContentBundle>> = {
  dach: DACH_CONTENT,
};

export function getCachedContent(jurisdiction: JurisdictionId): ContentBundle {
  return contentCache[jurisdiction] || DACH_CONTENT;
}

export async function loadJurisdictionContent(
  jurisdiction: JurisdictionId
): Promise<ContentBundle> {
  const cached = contentCache[jurisdiction];
  if (cached) return cached;

  if (jurisdiction === 'ie') {
    const mod = await import('./ie');
    contentCache.ie = mod.IE_CONTENT;
    return mod.IE_CONTENT;
  }

  if (jurisdiction === 'us') {
    const mod = await import('./us');
    contentCache.us = mod.US_CONTENT;
    return mod.US_CONTENT;
  }

  return DACH_CONTENT;
}
