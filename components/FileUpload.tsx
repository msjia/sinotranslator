import React, { useCallback, useState } from 'react';
import { UploadCloud, FileText, AlertCircle, Files } from 'lucide-react';
import { FileData } from '../types';

interface FileUploadProps {
  onFileSelect: (files: FileData[]) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const readFile = (file: File): Promise<FileData> => {
    return new Promise((resolve, reject) => {
      if (file.size > 6 * 1024 * 1024) { // 6MB limit
        reject(new Error(`File "${file.name}" is too large (Max 6MB).`));
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target?.result as string;
        resolve({
          name: file.name,
          size: file.size,
          content
        });
      };
      reader.onerror = () => {
        reject(new Error(`Failed to read file "${file.name}".`));
      };
      reader.readAsText(file);
    });
  };

  const processFiles = useCallback(async (fileList: FileList) => {
    setError(null);
    const filesArray = Array.from(fileList);
    
    if (filesArray.length === 0) return;

    try {
      const processedFiles: FileData[] = [];
      const errors: string[] = [];

      // Process all files
      const results = await Promise.allSettled(filesArray.map(f => readFile(f)));

      results.forEach((result) => {
        if (result.status === 'fulfilled') {
          processedFiles.push(result.value);
        } else {
          errors.push(result.reason.message);
        }
      });

      if (errors.length > 0) {
        // If some failed, show the first error but still proceed with valid ones
        setError(errors[0] + (errors.length > 1 ? ` (+${errors.length - 1} more errors)` : ''));
      }

      if (processedFiles.length > 0) {
        onFileSelect(processedFiles);
      }
    } catch (err: any) {
      setError("An unexpected error occurred while processing files.");
    }
  }, [onFileSelect]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  }, [processFiles]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
    }
  }, [processFiles]);

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300
          flex flex-col items-center justify-center gap-4 group cursor-pointer
          ${isDragging 
            ? 'border-primary-500 bg-primary-50 scale-[1.01]' 
            : 'border-slate-300 hover:border-primary-400 hover:bg-slate-50 bg-white'
          }
        `}
      >
        <input
          type="file"
          multiple
          accept=".txt,.md,.json,.csv,.yaml,.yml"
          onChange={handleInputChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        
        <div className={`
          p-4 rounded-full transition-colors duration-300
          ${isDragging ? 'bg-primary-100 text-primary-600' : 'bg-slate-100 text-slate-400 group-hover:bg-primary-50 group-hover:text-primary-500'}
        `}>
          <Files size={40} />
        </div>

        <div className="space-y-1">
          <p className="text-lg font-semibold text-slate-700">
            Click to upload or drag and drop
          </p>
          <p className="text-sm text-slate-500">
            Supported: .txt, .md, .json, .yaml (Max 6MB)
            <br/>
            <span className="text-xs text-primary-600 font-medium">Multiple files supported</span>
          </p>
        </div>
      </div>

      {error && (
        <div className="mt-4 p-4 bg-red-50 text-red-700 rounded-lg flex items-center gap-2 animate-fade-in">
          <AlertCircle size={20} />
          <span className="text-sm font-medium">{error}</span>
        </div>
      )}

      {/* Demo helper */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
            <FileText size={20} />
          </div>
          <div>
            <p className="text-sm font-medium text-slate-900">Upload Files</p>
            <p className="text-xs text-slate-500">Batch processing</p>
          </div>
        </div>
         <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="p-2 bg-purple-50 text-purple-600 rounded-lg">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 21h5v-5"/></svg>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-900">AI Processing</p>
            <p className="text-xs text-slate-500">Parallel translation</p>
          </div>
        </div>
         <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm flex items-center gap-3">
          <div className="p-2 bg-green-50 text-green-600 rounded-lg">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-900">Export</p>
            <p className="text-xs text-slate-500">Download results</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;