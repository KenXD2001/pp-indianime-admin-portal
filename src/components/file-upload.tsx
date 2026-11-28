'use client';

import { useRef, useState } from 'react';
import { Upload, Loader2, X, FileVideo, FileImage, FileText } from 'lucide-react';
import { uploadsService } from '@/services/uploads';

interface FileUploadProps {
  accept?: string;
  folder: string;
  label: string;
  currentUrl?: string | null;
  onUploadComplete: (url: string) => void;
  onDelete?: () => void;
  maxSizeMB?: number;
  className?: string;
}

const FILE_ICONS: Record<string, typeof FileVideo> = {
  video: FileVideo,
  image: FileImage,
  text: FileText,
};

function getFileCategory(mimetype: string): string {
  if (mimetype.startsWith('video/')) return 'video';
  if (mimetype.startsWith('image/')) return 'image';
  return 'text';
}

export function FileUpload({
  accept = '*/*',
  folder,
  label,
  currentUrl,
  onUploadComplete,
  onDelete,
  maxSizeMB = 2048,
  className = '',
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`File too large. Max size: ${maxSizeMB}MB`);
      return;
    }

    setError(null);
    setUploading(true);
    setUploadProgress(0);

    try {
      const isLargeFile = file.size > 10 * 1024 * 1024;

      if (isLargeFile) {
        const presigned = await uploadsService.requestPresignedUrl(
          folder,
          file.name,
          file.type,
        );

        const xhr = new XMLHttpRequest();
        const url = await new Promise<string>((resolve, reject) => {
          xhr.upload.addEventListener('progress', (event) => {
            if (event.lengthComputable) {
              setUploadProgress(Math.round((event.loaded / event.total) * 100));
            }
          });

          xhr.addEventListener('load', () => {
            if (xhr.status >= 200 && xhr.status < 300) {
              resolve(presigned.publicUrl);
            } else {
              reject(new Error(`Upload failed: ${xhr.statusText}`));
            }
          });

          xhr.addEventListener('error', () => reject(new Error('Upload failed')));

          xhr.open('PUT', presigned.uploadUrl);
          xhr.setRequestHeader('Content-Type', file.type);
          xhr.send(file);
        });

        onUploadComplete(url);
      } else {
        const formData = new FormData();
        formData.append('file', file);

        const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : '';

        const url = await new Promise<string>((resolve, reject) => {
          const xhr = new XMLHttpRequest();

          xhr.upload.addEventListener('progress', (event) => {
            if (event.lengthComputable) {
              setUploadProgress(Math.round((event.loaded / event.total) * 100));
            }
          });

          xhr.addEventListener('load', () => {
            if (xhr.status >= 200 && xhr.status < 300) {
              const response = JSON.parse(xhr.responseText);
              resolve(response.data.url);
            } else {
              reject(new Error(`Upload failed: ${xhr.statusText}`));
            }
          });

          xhr.addEventListener('error', () => reject(new Error('Upload failed')));

          xhr.open('POST', `${process.env.NEXT_PUBLIC_API_URL}/api/v1/uploads/${folder}`);
          if (token) {
            xhr.setRequestHeader('Authorization', `Bearer ${token}`);
          }
          xhr.send(formData);
        });

        onUploadComplete(url);
      }
    } catch (err: unknown) {
      setError(err instanceof Error && err.message ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      setUploadProgress(0);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const hasFile = !!currentUrl;
  const FileIcon = hasFile ? FILE_ICONS[getFileCategory(accept)] ?? FileVideo : Upload;

  return (
    <div className={className}>
      <label className="mb-1.5 block text-sm font-medium text-muted-foreground">{label}</label>

      {hasFile ? (
        <div className="flex items-center gap-3 rounded-md border border-border bg-secondary p-3">
          <FileIcon className="h-8 w-8 shrink-0 text-muted-foreground" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm text-foreground">{currentUrl.split('/').pop()}</p>
            <p className="text-xs text-muted-foreground">Uploaded</p>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="rounded p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
              title="Replace"
            >
              <Upload className="h-4 w-4" />
            </button>
            {onDelete && (
              <button
                type="button"
                onClick={onDelete}
                disabled={uploading}
                className="rounded p-1.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                title="Remove"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex w-full items-center justify-center gap-2 rounded-md border-2 border-dashed border-border bg-secondary/50 px-4 py-6 text-sm text-muted-foreground transition-colors hover:border-brand/60/50 hover:bg-secondary hover:text-foreground disabled:opacity-50"
        >
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Uploading... {uploadProgress}%
            </>
          ) : (
            <>
              <Upload className="h-4 w-4" />
              Click to upload
            </>
          )}
        </button>
      )}

      {uploading && (
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-brand transition-all duration-300"
            style={{ width: `${uploadProgress}%` }}
          />
        </div>
      )}

      {error && <p className="mt-1.5 text-xs text-destructive">{error}</p>}

      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
