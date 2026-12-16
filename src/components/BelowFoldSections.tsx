import type { JurisdictionId, VariantId } from '../config/offerVariants';
import type { ContentBundle, SectorId, TierId } from '../i18n/shared';
import type { LandingMode } from '../utils/attribution';
import ProofMatrix from './ProofMatrix';
import OfferStack from './OfferStack';
import MultiStepFunnel from './MultiStepFunnel';
import FunnelErrorBoundary from './FunnelErrorBoundary';
import LegalFooter from './LegalFooter';
import MobileStickyBar from './MobileStickyBar';
import CookieBanner from './CookieBanner';
import type { EstimatorSelection } from './SystemEstimator';
import type { LeadSubmissionResult } from '../utils/submissionStore';

export interface BelowFoldMainProps {
  landingMode: LandingMode;
  jurisdiction: JurisdictionId;
  variantId: VariantId;
  offerId: string;
  t: ContentBundle;
  estimatorSelection: EstimatorSelection | null;
  preselectedSectorId: SectorId | null;
  preselectedTierId: TierId | null;
  onSelectSector: (sectorId: SectorId, tierId: TierId) => void;
  onStartFunnel: (tierId?: TierId) => void;
  onSubmissionComplete: (result: LeadSubmissionResult) => void;
}

export function BelowFoldMain({
  landingMode,
  jurisdiction,
  variantId,
  offerId,
  t,
  estimatorSelection,
  preselectedSectorId,
  preselectedTierId,
  onSelectSector,
  onStartFunnel,
  onSubmissionComplete,
}: BelowFoldMainProps) {
  return (
    <>
      {landingMode === 'CORPORATE_SITE' && (
        <>
          <ProofMatrix t={t} onSelectSector={onSelectSector} />
          <OfferStack t={t} onStartAudit={onStartFunnel} />
        </>
      )}

      <FunnelErrorBoundary isGerman={jurisdiction === 'dach'}>
        <MultiStepFunnel
          jurisdiction={jurisdiction}
          variantId={variantId}
          offerId={offerId}
          t={t}
          estimatorSelection={estimatorSelection}
          preselectedSectorId={preselectedSectorId}
          preselectedTierId={preselectedTierId}
          onSubmissionComplete={onSubmissionComplete}
        />
      </FunnelErrorBoundary>
    </>
  );
}

export interface BelowFoldChromeProps {
  landingMode: LandingMode;
  jurisdiction: JurisdictionId;
  t: ContentBundle;
  cookieOpenCount: number;
  cookieBannerVisible: boolean;
  onSelectJurisdiction: (next: JurisdictionId) => void;
  onStartFunnel: () => void;
  onOpenCookieSettings: () => void;
  onCookieVisibilityChange: (visible: boolean) => void;
}

export function BelowFoldChrome({
  landingMode,
  jurisdiction,
  t,
  cookieOpenCount,
  cookieBannerVisible,
  onSelectJurisdiction,
  onStartFunnel,
  onOpenCookieSettings,
  onCookieVisibilityChange,
}: BelowFoldChromeProps) {
  return (
    <>
      <LegalFooter
        mode={landingMode}
        jurisdiction={jurisdiction}
        onSelectJurisdiction={onSelectJurisdiction}
        t={t}
        onOpenCookieSettings={onOpenCookieSettings}
      />

      <MobileStickyBar
        t={t}
        cookieBannerVisible={cookieBannerVisible}
        onStartFunnel={onStartFunnel}
      />

      <CookieBanner
        jurisdiction={jurisdiction}
        t={t}
        forceOpenCount={cookieOpenCount}
        onVisibilityChange={onCookieVisibilityChange}
      />
    </>
  );
}
