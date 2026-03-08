import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, FileSpreadsheet, CheckCircle2 } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

interface UploadZoneProps {
    title: string;
    description: string;
    accept: Record<string, string[]>;
    multiple?: boolean;
    onDropAccepted: (files: File[]) => void;
    files: File[];
}

export const UploadZone: React.FC<UploadZoneProps> = ({
    title, description, accept, multiple = false, onDropAccepted, files
}) => {
    const onDrop = useCallback((acceptedFiles: File[]) => {
        onDropAccepted(acceptedFiles);
    }, [onDropAccepted]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop, accept, multiple
    });

    return (
        <div className="space-y-4">
            <div
                {...getRootProps()}
                className={cn(
                    "relative group overflow-hidden border-2 border-dashed rounded-2xl p-8 transition-all duration-300 cursor-pointer bg-white/50 backdrop-blur-sm",
                    isDragActive
                        ? "border-indigo-500 bg-indigo-50/50 shadow-inner"
                        : "border-slate-300 hover:border-indigo-400 hover:shadow-lg hover:shadow-indigo-100/50"
                )}
            >
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <input {...getInputProps()} />
                <div className="relative flex flex-col items-center justify-center space-y-4 text-center">
                    <div className={cn(
                        "p-4 rounded-full transition-colors duration-300",
                        isDragActive ? "bg-indigo-100 text-indigo-600" : "bg-slate-100 text-slate-500 group-hover:bg-indigo-50 group-hover:text-indigo-500"
                    )}>
                        <UploadCloud size={32} />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
                        <p className="text-sm text-slate-500 mt-1 max-w-xs">{description}</p>
                    </div>
                </div>
            </div>

            {files.length > 0 && (
                <div className="space-y-2">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">Selected Files</h4>
                    <ul className="space-y-2">
                        {files.map((f, i) => (
                            <li key={i} className="flex items-center gap-3 bg-white border border-slate-200 p-3 rounded-lg shadow-sm">
                                <FileSpreadsheet className="text-green-500" size={20} />
                                <span className="text-sm text-slate-700 font-medium truncate flex-1">{f.name}</span>
                                <CheckCircle2 className="text-slate-300" size={16} />
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};
