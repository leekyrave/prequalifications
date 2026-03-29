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

export function DropZone({onFile, disabled = false}: Props) {
    const [error, setError] = useState<string | null>(null);
    const [selectedFileName, setSelectedFileName] = useState<string | null>(null);

    const onDrop = useCallback(
        (acceptedFiles: File[]) => {
            if (!acceptedFiles.length) return;
            const file = acceptedFiles[0];
            const validationError = validateFile(file);
            if (validationError) {
                setError(validationError);
                setSelectedFileName(null);
                return;
            }
            setError(null);
            setSelectedFileName(file.name);
            onFile(file);
        },
        [onFile]
    );

    const {getRootProps, getInputProps, isDragActive} = useDropzone({
        onDrop,
        disabled,
        multiple: false,
    });

    return (
        <div className="flex flex-col gap-2">
            <div
                {...getRootProps()}
                className={[
                    'border-2 border-dashed rounded-xl px-6 py-10 text-center cursor-pointer transition-all duration-200 select-none',
                    isDragActive
                        ? 'border-blue-500 bg-blue-50 scale-[1.01]'
                        : 'border-slate-300 bg-slate-50 hover:border-slate-400 hover:bg-slate-100',
                    disabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : '',
                ].join(' ')}
            >
                <input {...getInputProps()} />

                {/* Icon */}
                <div className="flex justify-center mb-3">
                    <LuUpload
                        size={50}
                        color={isDragActive ? '#3b82f6' : '#94a3b8'}
                    />
                </div>

                {isDragActive ? (
                    <p className="text-blue-600 font-semibold text-sm">Release the file here...</p>
                ) : selectedFileName ? (
                    <div>
                        <p className="text-slate-700 font-semibold text-sm truncate">{selectedFileName}</p>
                        <p className="text-slate-400 text-xs mt-1">Click or drag another file</p>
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

            {/* Validation error */}
            {error && (
                <p className="text-red-500 text-xs flex items-center gap-1">
                    <MdError size={26}/>
                    {error}
                </p>
            )}
        </div>
    );
}