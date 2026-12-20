import { clampJurisdiction, type JurisdictionId } from '../config/offerVariants';
import type { TrafficChannel } from './attribution';

export interface LeadSubmissionResult {
  referenceId: string;
  routingQueue: string;
  responseSla: string;
  fullName: string;
  channel: TrafficChannel;
  jurisdiction?: JurisdictionId;
}

const LAST_SUBMISSION_STORAGE_KEY = 'veltor_last_submission_v1';

export function saveLastSubmission(result: LeadSubmissionResult): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(LAST_SUBMISSION_STORAGE_KEY, JSON.stringify(result));
  } catch {
    // Ignore storage restriction
  }
}

export function readLastSubmission(): LeadSubmissionResult | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(LAST_SUBMISSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LeadSubmissionResult>;
    if (typeof parsed.referenceId !== 'string' || typeof parsed.fullName !== 'string') {
      return null;
    }
    const channel: TrafficChannel =
      parsed.channel === 'cold-paid' ||
      parsed.channel === 'warm-outreach' ||
      parsed.channel === 'high-intent-search'
        ? parsed.channel
        : 'direct';
    return {
      referenceId: parsed.referenceId,
      routingQueue:
        typeof parsed.routingQueue === 'string' ? parsed.routingQueue : 'VELTOR_STANDARD_DISCOVERY',
      responseSla: typeof parsed.responseSla === 'string' ? parsed.responseSla : '',
      fullName: parsed.fullName,
      channel,
      jurisdiction:
        parsed.jurisdiction === 'dach' ||
        parsed.jurisdiction === 'uk' ||
        parsed.jurisdiction === 'ie' ||
        parsed.jurisdiction === 'us'
          ? clampJurisdiction(parsed.jurisdiction)
          : undefined,
    };
  } catch {
    return null;
  }
}

export function clearLastSubmission(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(LAST_SUBMISSION_STORAGE_KEY);
  } catch {
    // Ignore storage failure
  }
}
