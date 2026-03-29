import {useCallback, useState} from 'react';
import {useDropzone} from 'react-dropzone';
import {LuUpload} from "react-icons/lu";
import {MdError} from "react-icons/md";
import {FILE_SIZE_LIMIT} from "../../../shared/constants.ts";


const ALLOWED_TYPES = [
    'application/pdf',
    'text/plain',
    'text/csv',
    'text/markdown',
    'image/jpeg',
    'image/png',
    'image/svg+xml',
];

export function validateFile(file: File): string | null {
    if (!ALLOWED_TYPES.includes(file.type)) {
        return `Invalid file type: ${file.type || 'unknown'}. Allowed: PDF, TXT, CSV, MD, JPEG, PNG, SVG.`;
    }
    if (file.size > FILE_SIZE_LIMIT) {
        return `File is too large. Maximum — ${FILE_SIZE_LIMIT / 1024 / 1024}MB.`;
    }
    return null;
}

interface Props {
    onFile: (file: File) => void;
    disabled?: boolean;
}

export function DropZone({ onFile, disabled = false }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (!acceptedFiles.length) return;
      const file = acceptedFiles[0];
      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        setSelectedFileName(null);
        setPreview(null);
        return;
      }
      setError(null);
      setSelectedFileName(file.name);
      onFile(file);

      if (file.type.startsWith('image/')) {
        setPreview(URL.createObjectURL(file));
      } else {
        setPreview(null);
      }
    },
    [onFile]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    disabled,
    multiple: false,
  });

  const hasPreview = !!preview;

  return (
    <div className="flex flex-col gap-2">
      <div
        {...getRootProps()}
        className={[
          'relative border-2 border-dashed rounded-xl px-6 py-10 text-center cursor-pointer transition-all duration-200 select-none overflow-hidden',
          isDragActive
            ? 'border-blue-500 scale-[1.01]'
            : hasPreview
            ? 'border-slate-300 hover:border-slate-400'
            : 'border-slate-300 bg-slate-50 hover:border-slate-400 hover:bg-slate-100',
          disabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : '',
        ].join(' ')}
      >
        <input {...getInputProps()} />

        {/* Blurred background preview */}
        {hasPreview && (
          <>
            <img
              src={preview}
              alt=""
              aria-hidden
              className="absolute inset-0 w-full h-full object-cover"
              style={{ filter: 'blur(3px)', transform: 'scale(1)' }}
            />

            <div className="absolute inset-0 bg-black/40" />
          </>
        )}

        <div className="relative z-10">
          <div className="flex justify-center mb-3">
            <LuUpload
              size={50}
              color={isDragActive ? '#3b82f6' : hasPreview ? '#ffffff' : '#94a3b8'}
              style={{ filter: hasPreview ? 'drop-shadow(0 1px 4px rgba(0,0,0,0.6))' : 'none' }}
            />
          </div>

          {isDragActive ? (
            <p className={`font-semibold text-sm ${hasPreview ? 'text-white' : 'text-blue-600'}`}>
              Release the file here...
            </p>
          ) : selectedFileName ? (
            <div>
              <p className={`font-semibold text-sm truncate ${hasPreview ? 'text-white drop-shadow' : 'text-slate-700'}`}>
                {selectedFileName}
              </p>
              <p className={`text-xs mt-1 ${hasPreview ? 'text-white/70' : 'text-slate-400'}`}>
                Click or drag another file
              </p>
            </div>
          ) : (
            <div>
              <p className="text-slate-600 font-medium text-sm">
                Drag a file here or{' '}
                <span className="text-blue-600 underline underline-offset-2">click to select</span>
              </p>
              <p className="text-slate-400 text-xs mt-1">
                PDF, TXT, CSV, MD, JPEG, PNG, SVG · up to 10MB
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Validation error */}
      {error && (
        <p className="text-red-500 text-xs flex items-center gap-1">
          <MdError size={26} />
          {error}
        </p>
      )}
    </div>
  );
}