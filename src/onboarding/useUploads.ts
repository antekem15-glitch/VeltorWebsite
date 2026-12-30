import { useEffect, useRef, useState } from 'react';
import {
  MAX_LOGO_UPLOADS,
  MAX_PHOTO_UPLOADS,
  MAX_UPLOADS,
  type UploadKind,
  type UploadedFile,
} from './types';
import {
  isMimeAllowedForKind,
  prepareUploadFile,
  resolveUploadMime,
  uploadPreparedFile,
  type PreparedUpload,
} from './api';

export interface ActiveUpload {
  localId: string;
  kind: UploadKind;
  name: string;
  size: number;
  previewUrl?: string;
  status: 'queued' | 'processing' | 'uploading' | 'error';
  error?: string;
}

interface UseOnboardingUploadsOptions {
  uploads: UploadedFile[];
  onAdd: (file: UploadedFile) => void;
  onRemove: (id: string) => void;
}

interface PendingEntry {
  file: File;
  kind: UploadKind;
}

const MAX_ORIGINAL_BYTES = 40 * 1024 * 1024;

function createLocalId(): string {
  return `tmp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export function useOnboardingUploads({ uploads, onAdd, onRemove }: UseOnboardingUploadsOptions) {
  const [active, setActive] = useState<ActiveUpload[]>([]);
  const activeRef = useRef<ActiveUpload[]>([]);
  const uploadsRef = useRef(uploads);
  const onAddRef = useRef(onAdd);
  const onRemoveRef = useRef(onRemove);
  const filesRef = useRef(new Map<string, PendingEntry>());
  const previewsRef = useRef(new Map<string, string>());
  const cancelledRef = useRef(new Set<string>());
  const queueRef = useRef<Promise<void>>(Promise.resolve());

  uploadsRef.current = uploads;
  onAddRef.current = onAdd;
  onRemoveRef.current = onRemove;

  const applyActive = (updater: (prev: ActiveUpload[]) => ActiveUpload[]) => {
    activeRef.current = updater(activeRef.current);
    setActive(activeRef.current);
  };

  const countUsed = (kind?: UploadKind): number => {
    const completed = uploadsRef.current.filter((entry) => !kind || entry.kind === kind).length;
    const pending = activeRef.current.filter(
      (entry) => entry.status !== 'error' && (!kind || entry.kind === kind)
    ).length;
    return completed + pending;
  };

  const processOne = async (localId: string): Promise<void> => {
    const entry = filesRef.current.get(localId);
    if (!entry || cancelledRef.current.has(localId)) return;
    const { file, kind } = entry;

    const patchItem = (patch: Partial<ActiveUpload>) => {
      if (cancelledRef.current.has(localId)) return;
      applyActive((prev) =>
        prev.map((item) => (item.localId === localId ? { ...item, ...patch } : item))
      );
    };

    patchItem({ status: 'processing', error: undefined });

    let prepared: PreparedUpload;
    try {
      prepared = await prepareUploadFile(file, kind);
    } catch (err) {
      patchItem({
        status: 'error',
        error:
          err instanceof Error && err.message
            ? err.message
            : 'Die Datei konnte nicht vorbereitet werden.',
      });
      return;
    }
    if (cancelledRef.current.has(localId)) return;

    const previewUrl = URL.createObjectURL(prepared.blob);
    const previousPreview = previewsRef.current.get(localId);
    if (previousPreview && previousPreview !== previewUrl) {
      URL.revokeObjectURL(previousPreview);
    }
    previewsRef.current.set(localId, previewUrl);
    patchItem({
      status: 'uploading',
      name: prepared.name,
      size: prepared.blob.size,
      previewUrl,
    });

    try {
      const uploaded = await uploadPreparedFile(prepared, kind);
      if (cancelledRef.current.has(localId)) return;
      previewsRef.current.delete(localId);
      filesRef.current.delete(localId);
      applyActive((prev) => prev.filter((item) => item.localId !== localId));
      onAddRef.current({
        ...uploaded,
        name: prepared.name,
        previewUrl,
      });
    } catch (err) {
      patchItem({
        status: 'error',
        error: err instanceof Error && err.message ? err.message : 'Upload fehlgeschlagen.',
      });
    }
  };

  const enqueue = (localId: string) => {
    queueRef.current = queueRef.current
      .then(() => processOne(localId))
      .catch(() => {
        // Individual errors are surfaced on the upload item itself.
      });
  };

  const addFiles = (fileList: FileList | File[], kind: UploadKind) => {
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    for (const file of incoming) {
      const localId = createLocalId();
      const displayName = (file.name || 'Datei').replace(/[\\/]/g, '_').slice(0, 160);
      const mime = resolveUploadMime(file);

      if (!mime || !isMimeAllowedForKind(mime, kind)) {
        applyActive((prev) => [
          ...prev,
          {
            localId,
            kind,
            name: displayName,
            size: file.size,
            status: 'error',
            error:
              kind === 'logo'
                ? 'Dateiformat nicht unterstützt. Für das Logo sind JPG, PNG, WebP und SVG möglich.'
                : 'Dateiformat nicht unterstützt. Für Fotos sind JPG, PNG, WebP und HEIC möglich.',
          },
        ]);
        continue;
      }

      if (file.size > MAX_ORIGINAL_BYTES) {
        applyActive((prev) => [
          ...prev,
          {
            localId,
            kind,
            name: displayName,
            size: file.size,
            status: 'error',
            error: 'Die Datei ist sehr groß (über 40 MB). Bitte ein anderes Bild wählen.',
          },
        ]);
        continue;
      }

      const maxKind = kind === 'logo' ? MAX_LOGO_UPLOADS : MAX_PHOTO_UPLOADS;
      if (countUsed() >= MAX_UPLOADS) {
        applyActive((prev) => [
          ...prev,
          {
            localId,
            kind,
            name: displayName,
            size: file.size,
            status: 'error',
            error: `Maximal ${MAX_UPLOADS} Dateien insgesamt. Bitte zuerst eine Datei entfernen.`,
          },
        ]);
        continue;
      }
      if (countUsed(kind) >= maxKind) {
        applyActive((prev) => [
          ...prev,
          {
            localId,
            kind,
            name: displayName,
            size: file.size,
            status: 'error',
            error:
              kind === 'logo'
                ? `Maximal ${MAX_LOGO_UPLOADS} Logo-Dateien. Bitte zuerst eine Datei entfernen.`
                : `Maximal ${MAX_PHOTO_UPLOADS} Fotos. Bitte zuerst eine Datei entfernen.`,
          },
        ]);
        continue;
      }

      filesRef.current.set(localId, { file, kind });
      cancelledRef.current.delete(localId);
      applyActive((prev) => [
        ...prev,
        {
          localId,
          kind,
          name: displayName,
          size: file.size,
          status: 'queued',
        },
      ]);
      enqueue(localId);
    }
  };

  const retry = (localId: string) => {
    if (!filesRef.current.has(localId)) return;
    const previousPreview = previewsRef.current.get(localId);
    if (previousPreview) {
      URL.revokeObjectURL(previousPreview);
      previewsRef.current.delete(localId);
    }
    cancelledRef.current.delete(localId);
    applyActive((prev) =>
      prev.map((item) =>
        item.localId === localId
          ? { ...item, status: 'queued', error: undefined, previewUrl: undefined }
          : item
      )
    );
    enqueue(localId);
  };

  const removeActive = (localId: string) => {
    cancelledRef.current.add(localId);
    const item = activeRef.current.find((entry) => entry.localId === localId);
    const preview = previewsRef.current.get(localId) ?? item?.previewUrl;
    if (preview) URL.revokeObjectURL(preview);
    previewsRef.current.delete(localId);
    filesRef.current.delete(localId);
    applyActive((prev) => prev.filter((entry) => entry.localId !== localId));
  };

  const removeUploaded = (upload: UploadedFile) => {
    if (upload.previewUrl) URL.revokeObjectURL(upload.previewUrl);
    onRemoveRef.current(upload.id);
  };

  useEffect(() => {
    const previews = previewsRef.current;
    return () => {
      for (const url of previews.values()) {
        URL.revokeObjectURL(url);
      }
      previews.clear();
    };
  }, []);

  const busy = active.some(
    (item) => item.status === 'queued' || item.status === 'processing' || item.status === 'uploading'
  );

  return { active, busy, addFiles, retry, removeActive, removeUploaded };
}
