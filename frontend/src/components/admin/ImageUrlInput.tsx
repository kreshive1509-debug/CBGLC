import { useEffect, useRef, useState } from 'react';
import { ImageUp, Loader2, X } from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { apiUrl } from '../../utils/api';

const MAX_IMAGE_SIZE = 3 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

interface ImageUrlInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  inputClassName?: string;
}

export function ImageUrlInput({ label, value, onChange, inputClassName }: ImageUrlInputProps) {
  const { getFreshToken } = useAdminAuth();
  const fileInput = useRef<HTMLInputElement>(null);
  const request = useRef<XMLHttpRequest | null>(null);
  const mounted = useRef(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [localPreview, setLocalPreview] = useState('');
  const [pendingPreviewUrl, setPendingPreviewUrl] = useState('');

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      request.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!localPreview) return;
    return () => URL.revokeObjectURL(localPreview);
  }, [localPreview]);

  const uploadFile = async (file?: File) => {
    if (!file) return;
    setError('');

    if (!ACCEPTED_IMAGE_TYPES.has(file.type)) {
      setError('Choose a JPEG, PNG, WebP, or GIF image.');
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setError('Image must be 3 MB or smaller.');
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setLocalPreview(previewUrl);
    setPendingPreviewUrl('');
    setUploading(true);
    setProgress(0);

    let token: string | null;
    try {
      token = await getFreshToken();
    } catch (uploadError) {
      if (mounted.current) {
        setError(uploadError instanceof Error ? uploadError.message : 'Unable to verify your sign-in.');
        setUploading(false);
        setLocalPreview('');
      }
      return;
    }
    if (!mounted.current) return;
    if (!token) {
      setError('Sign in again before uploading an image.');
      setUploading(false);
      setLocalPreview('');
      return;
    }

    const formData = new FormData();
    formData.append('image', file);
    const xhr = new XMLHttpRequest();
    request.current = xhr;
    xhr.open('POST', apiUrl('/api/upload/image'));
    xhr.timeout = 40000;
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        setProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      let response: { url?: string; error?: string } = {};
      try {
        response = JSON.parse(xhr.responseText);
      } catch {
        request.current = null;
        if (mounted.current) {
          setError('The upload service returned an invalid response.');
          setUploading(false);
          setLocalPreview('');
        }
        return;
      }

      let uploadedUrl = '';
      if (response.url) {
        try {
          const parsedUrl = new URL(response.url);
          if (parsedUrl.protocol === 'https:') uploadedUrl = parsedUrl.toString();
        } catch {
          uploadedUrl = '';
        }
      }

      if (
        xhr.status < 200 ||
        xhr.status >= 300 ||
        !uploadedUrl
      ) {
        request.current = null;
        if (mounted.current) {
          setError(response.error || 'Image upload failed. Please try again.');
          setUploading(false);
          setLocalPreview('');
        }
        return;
      }

      request.current = null;
      if (mounted.current) {
        onChange(uploadedUrl);
        setPendingPreviewUrl(uploadedUrl);
        setUploading(false);
        setProgress(100);
      }
    };

    xhr.onerror = () => {
      request.current = null;
      if (mounted.current) {
        setError('Unable to reach the image upload service.');
        setUploading(false);
        setLocalPreview('');
      }
    };
    xhr.ontimeout = () => {
      request.current = null;
      if (mounted.current) {
        setError('Image upload timed out. Please try again.');
        setUploading(false);
        setLocalPreview('');
      }
    };
    xhr.onabort = () => {
      request.current = null;
      if (mounted.current) {
        setUploading(false);
        setLocalPreview('');
      }
    };
    xhr.send(formData);
  };

  const previewUrl = localPreview || value;

  return (
    <div className="space-y-2">
      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</label>
      <input
        type="url"
        value={value}
        disabled={uploading}
        onChange={(event) => {
          const nextValue = event.target.value;
          if (/^(blob:|data:|file:)/i.test(nextValue.trim())) {
            setError('Temporary local image URLs cannot be saved. Paste a permanent URL or upload the image.');
            return;
          }
          setError('');
          onChange(nextValue);
        }}
        placeholder="Paste an image URL or upload from your computer"
        className={inputClassName || 'w-full px-3 py-2 border border-slate-200 rounded-lg font-mono text-sm'}
      />
      <div className="flex flex-wrap items-center gap-2">
        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="hidden"
          onChange={(event) => {
            void uploadFile(event.target.files?.[0]);
            event.currentTarget.value = '';
          }}
        />
        <button
          type="button"
          onClick={() => fileInput.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
        >
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImageUp className="h-4 w-4" />}
          {uploading ? `Uploading ${progress}%` : value ? 'Replace Image' : 'Upload from Computer'}
        </button>
        {value && !uploading && (
          <button
            type="button"
            onClick={() => {
              setError('');
              onChange('');
            }}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-red-600"
          >
            <X className="h-4 w-4" />
            Clear
          </button>
        )}
      </div>
      {uploading && (
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
        </div>
      )}
      {error && <p className="text-xs font-medium text-red-600" role="alert">{error}</p>}
      {previewUrl && (
        <img
          src={previewUrl}
          alt={`${label} preview`}
          className="mt-2 max-h-36 max-w-full rounded-lg border border-slate-200 object-contain"
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
          onLoad={(event) => {
            event.currentTarget.style.display = '';
          }}
        />
      )}
      {pendingPreviewUrl && (
        <img
          src={pendingPreviewUrl}
          alt=""
          aria-hidden="true"
          className="hidden"
          onLoad={() => {
            setPendingPreviewUrl('');
            setLocalPreview('');
          }}
          onError={() => {
            setPendingPreviewUrl('');
            setLocalPreview('');
            setError('The uploaded image URL could not be previewed.');
          }}
        />
      )}
    </div>
  );
}
