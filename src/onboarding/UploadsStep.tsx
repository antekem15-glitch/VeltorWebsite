import { useRef, useState, type DragEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileImage,
  ImagePlus,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import {
  MAX_LOGO_UPLOADS,
  MAX_PHOTO_UPLOADS,
  MAX_UPLOADS,
  MAX_UPLOAD_BYTES,
  formatBytes,
  type FieldErrors,
  type UploadKind,
  type UploadedFile,
} from './types';
import type { ActiveUpload } from './useUploads';
import { CheckboxRow } from './Fields';

interface UploadsStepProps {
  uploads: UploadedFile[];
  active: ActiveUpload[];
  noPhotos: boolean;
  errors: FieldErrors;
  onAddFiles: (files: FileList | File[], kind: UploadKind) => void;
  onRetry: (localId: string) => void;
  onRemoveActive: (localId: string) => void;
  onRemoveUploaded: (upload: UploadedFile) => void;
  onToggleNoPhotos: (checked: boolean) => void;
}

const ACCEPT_BY_KIND: Record<UploadKind, string> = {
  logo: '.jpg,.jpeg,.png,.webp,.svg,image/jpeg,image/png,image/webp,image/svg+xml',
  photo: '.jpg,.jpeg,.png,.webp,.heic,.heif,image/jpeg,image/png,image/webp,image/heic,image/heif',
};

interface DropzoneProps {
  kind: UploadKind;
  title: string;
  description: string;
  buttonLabel: string;
  onFiles: (files: FileList | File[], kind: UploadKind) => void;
}

function Dropzone({ kind, title, description, buttonLabel, onFiles }: DropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const inputId = `onboarding-upload-${kind}`;

  const openPicker = () => inputRef.current?.click();

  const handleDragOver = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (!dragging) setDragging(true);
  };
  const handleDragLeave = (event: DragEvent<HTMLButtonElement>) => {
    const next = event.relatedTarget as Node | null;
    if (!next || !event.currentTarget.contains(next)) setDragging(false);
  };
  const handleDrop = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault();
    setDragging(false);
    if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
      onFiles(event.dataTransfer.files, kind);
    }
  };

  return (
    <div>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        multiple
        accept={ACCEPT_BY_KIND[kind]}
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
        onChange={(event) => {
          const files = event.target.files;
          if (files && files.length > 0) onFiles(files, kind);
          event.target.value = '';
        }}
      />
      <button
        type="button"
        onClick={openPicker}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        aria-label={`${title}: Dateien auswählen oder hierher ziehen`}
        className={`flex min-h-[112px] w-full flex-col gap-4 border-2 border-dashed p-4 text-left transition-colors duration-150 sm:flex-row sm:items-center sm:justify-between sm:p-5 ${
          dragging
            ? 'border-basalt bg-brass-soft'
            : 'border-stone-rule bg-ivory hover:border-basalt hover:bg-ivory-paper'
        }`}
      >
        <span className="flex items-start gap-3.5">
          <span
            className={`inline-flex h-11 w-11 shrink-0 items-center justify-center border ${
              dragging ? 'border-basalt bg-basalt text-brass' : 'border-stone-rule bg-ivory-paper text-brass-ink'
            }`}
            aria-hidden="true"
          >
            {kind === 'logo' ? <ImagePlus className="h-5 w-5" /> : <Upload className="h-5 w-5" />}
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-extrabold leading-snug text-ink">{title}</span>
            <span className="mt-1 block max-w-[46ch] text-xs leading-relaxed text-body">
              {description}
            </span>
          </span>
        </span>
        <span
          className={`inline-flex min-h-[44px] shrink-0 items-center justify-center border px-4 text-xs font-bold transition-colors duration-150 ${
            dragging
              ? 'border-basalt bg-basalt text-brass'
              : 'border-basalt bg-ivory-paper text-ink'
          }`}
          aria-hidden="true"
        >
          {buttonLabel}
        </span>
      </button>
    </div>
  );
}

interface UploadRowProps {
  kind: UploadKind;
  name: string;
  size: number;
  previewUrl?: string;
  status: 'done' | ActiveUpload['status'];
  error?: string;
  onRetry?: () => void;
  onRemove: () => void;
}

function UploadRow({ kind, name, size, previewUrl, status, error, onRetry, onRemove }: UploadRowProps) {
  const busy = status === 'queued' || status === 'processing' || status === 'uploading';
  const statusText =
    status === 'queued' || status === 'processing'
      ? 'Wird vorbereitet…'
      : status === 'uploading'
        ? 'Wird hochgeladen…'
        : status === 'error'
          ? error || 'Upload fehlgeschlagen.'
          : 'Hochgeladen';

  return (
    <li className="border border-stone-rule bg-ivory-paper p-2.5">
      <div className="flex items-start gap-3">
        {previewUrl ? (
          <img
            src={previewUrl}
            alt=""
            className={`h-14 w-14 shrink-0 border border-stone-rule bg-ivory ${
              kind === 'logo' ? 'object-contain p-1' : 'object-cover'
            }`}
          />
        ) : (
          <span
            className="inline-flex h-14 w-14 shrink-0 items-center justify-center border border-stone-rule bg-ivory text-muted"
            aria-hidden="true"
          >
            <FileImage className="h-5 w-5" />
          </span>
        )}

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-ink" title={name}>
            {name}
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            {busy && (
              <>
                <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-brass-ink" aria-hidden="true" />
                <span className="text-body">{statusText}</span>
              </>
            )}
            {status === 'done' && (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-signal" aria-hidden="true" />
                <span className="font-semibold text-signal">{statusText}</span>
                <span className="text-muted">{formatBytes(size)}</span>
              </>
            )}
            {status === 'error' && (
              <>
                <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0 text-loss" aria-hidden="true" />
                <span role="alert" className="font-semibold text-loss">
                  {statusText}
                </span>
              </>
            )}
          </div>
          {status === 'error' && (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex min-h-[40px] items-center gap-1.5 border border-stone-rule bg-ivory px-3 text-xs font-bold text-ink hover:border-basalt"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Erneut versuchen
                </button>
              )}
              <button
                type="button"
                onClick={onRemove}
                className="inline-flex min-h-[40px] items-center px-2 text-xs font-bold text-brass-ink underline underline-offset-4 hover:text-ink"
              >
                Entfernen
              </button>
            </div>
          )}
        </div>

        {status !== 'error' && (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`${name} entfernen`}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center border border-transparent text-muted transition-colors hover:border-stone-rule hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </li>
  );
}

export function UploadsStep({
  uploads,
  active,
  noPhotos,
  errors,
  onAddFiles,
  onRetry,
  onRemoveActive,
  onRemoveUploaded,
  onToggleNoPhotos,
}: UploadsStepProps) {
  const logoCount = uploads.filter((item) => item.kind === 'logo').length;
  const photoCount = uploads.filter((item) => item.kind === 'photo').length;
  const activeLogoCount = active.filter((item) => item.kind === 'logo' && item.status !== 'error').length;
  const activePhotoCount = active.filter((item) => item.kind === 'photo' && item.status !== 'error').length;
  const totalUsed = logoCount + photoCount + activeLogoCount + activePhotoCount;
  const hasAnyPhotoItem =
    uploads.some((item) => item.kind === 'photo') || active.some((item) => item.kind === 'photo');

  const renderLists = (kind: UploadKind) => {
    const completed = uploads.filter((item) => item.kind === kind);
    const pending = active.filter((item) => item.kind === kind);
    if (completed.length === 0 && pending.length === 0) return null;
    return (
      <ul className="mt-3 space-y-2">
        {completed.map((item) => (
          <UploadRow
            key={item.id}
            kind={item.kind}
            name={item.name}
            size={item.size}
            previewUrl={item.previewUrl}
            status="done"
            onRemove={() => onRemoveUploaded(item)}
          />
        ))}
        {pending.map((item) => (
          <UploadRow
            key={item.localId}
            kind={item.kind}
            name={item.name}
            size={item.size}
            previewUrl={item.previewUrl}
            status={item.status}
            error={item.error}
            onRetry={item.status === 'error' ? () => onRetry(item.localId) : undefined}
            onRemove={() => onRemoveActive(item.localId)}
          />
        ))}
      </ul>
    );
  };

  return (
    <div className="space-y-7">
      <section>
        <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-extrabold text-ink">Logo</h3>
          <span className="font-mono-num text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
            {Math.min(logoCount + activeLogoCount, MAX_LOGO_UPLOADS)} von {MAX_LOGO_UPLOADS}
          </span>
        </div>
        <Dropzone
          kind="logo"
          title="Logo hochladen"
          description="PNG mit transparentem Hintergrund ist ideal. JPG, WebP und SVG funktionieren ebenfalls. Bis 4 MB pro Datei."
          buttonLabel="Logo auswählen"
          onFiles={onAddFiles}
        />
        {renderLists('logo')}
      </section>

      <section>
        <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-sm font-extrabold text-ink">Fotos und Bilder</h3>
          <span className="font-mono-num text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
            {Math.min(photoCount + activePhotoCount, MAX_PHOTO_UPLOADS)} von {MAX_PHOTO_UPLOADS}
          </span>
        </div>
        <Dropzone
          kind="photo"
          title="Fotos hochladen"
          description="2 bis 4 Fotos sind ideal: Betrieb, Team oder Projekte. Handyfotos genügen, wir verkleinern sie automatisch."
          buttonLabel="Fotos auswählen"
          onFiles={onAddFiles}
        />
        {renderLists('photo')}

        {!hasAnyPhotoItem && (
          <CheckboxRow
            id="onboarding-noPhotos"
            checked={noPhotos}
            onChange={onToggleNoPhotos}
            className="mt-4"
          >
            Ich habe gerade keine Fotos. Bitte verwendet passende Bilder.
          </CheckboxRow>
        )}
      </section>

      {errors.uploads && (
        <div
          role="alert"
          className="flex items-start gap-2.5 border border-loss bg-loss-soft px-4 py-3 text-xs font-semibold leading-relaxed text-loss sm:text-sm"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errors.uploads}</span>
        </div>
      )}

      <div className="flex items-start gap-2.5 border border-stone-rule bg-ivory px-4 py-3 text-xs leading-relaxed text-body">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-signal" aria-hidden="true" />
        <div>
          <p>
            Ihre Dateien werden verschlüsselt übertragen und nur für Ihr Projekt verwendet. Mit dem
            Absenden bestätigen Sie, dass Sie die Rechte an den Bildern besitzen.
          </p>
          <p className="mt-1 text-muted">
            Maximal {MAX_UPLOADS} Dateien insgesamt, je Datei bis {formatBytes(MAX_UPLOAD_BYTES)}. Größere
            Bilder werden automatisch verkleinert.
          </p>
        </div>
      </div>
      <span className="sr-only" aria-live="polite">
        {totalUsed} von {MAX_UPLOADS} Dateien ausgewählt
      </span>
    </div>
  );
}
