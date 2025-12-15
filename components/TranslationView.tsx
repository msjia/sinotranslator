import React, { useState } from 'react';
import { TranslationItem, TranslationStatus } from '../types';
import { Download, Copy, Check, AlertTriangle, RotateCw } from 'lucide-react';
import Button from './Button';

interface TranslationViewProps {
  item: TranslationItem;
  onRetry: () => void;
}

const TranslationView: React.FC<TranslationViewProps> = ({ item, onRetry }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(item.translatedContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text', err);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([item.translatedContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `translated_${item.file.name}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const isTranslating = item.status === TranslationStatus.TRANSLATING || item.status === TranslationStatus.PENDING;
  const isError = item.status === TranslationStatus.ERROR;
  const isSuccess = item.status === TranslationStatus.SUCCESS;

  return (
    <div className="flex flex-col h-full animate-fade-in px-4 py-6 md:px-8">
      {/* Header for View */}
      <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-4">
        <div className="flex items-center gap-3 self-start sm:self-auto">
          <div>
            <h2 className="text-xl font-bold text-slate-900">{item.file.name}</h2>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <span className={`w-2 h-2 rounded-full ${isSuccess ? 'bg-green-500' : isError ? 'bg-red-500' : 'bg-primary-500 animate-pulse'}`}></span>
              <span>
                {isSuccess ? 'Translation Complete' : isError ? 'Translation Failed' : 'Translating...'}
              </span>
            </div>
          </div>
        </div>

        {isSuccess && (
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button 
              variant="secondary" 
              onClick={handleCopy} 
              icon={copied ? <Check size={16} /> : <Copy size={16} />}
              className="flex-1 sm:flex-none"
            >
              {copied ? 'Copied' : 'Copy'}
            </Button>
            <Button 
              onClick={handleDownload} 
              icon={<Download size={16} />}
              className="flex-1 sm:flex-none"
            >
              Download
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1 min-h-[500px]">
        {/* Original */}
        <div className="flex flex-col h-full bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Original</span>
            <span className="text-[10px] text-slate-400 font-mono">{(item.file.size / 1024).toFixed(1)} KB</span>
          </div>
          <div className="flex-1 p-4 overflow-auto bg-slate-50/50">
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-700">
              {item.file.content}
            </pre>
          </div>
        </div>

        {/* Translated / Loading / Error */}
        <div className={`
          flex flex-col h-full bg-white rounded-xl shadow-lg overflow-hidden
          ${isSuccess ? 'border border-primary-100 ring-1 ring-primary-100' : 'border border-slate-200'}
        `}>
          <div className="px-4 py-3 border-b border-slate-100 bg-primary-50/30 flex items-center justify-between">
             <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-primary-600">Translated</span>
                {isSuccess && <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-primary-100 text-primary-600">AI</span>}
             </div>
          </div>
          
          <div className="flex-1 relative overflow-auto">
            {isSuccess && (
              <div className="p-4">
                <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800">
                  {item.translatedContent}
                </pre>
              </div>
            )}

            {isTranslating && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-white/80">
                <div className="w-10 h-10 border-4 border-primary-100 border-t-primary-600 rounded-full animate-spin mb-4"></div>
                <p className="text-slate-600 font-medium">Generating translation...</p>
                <p className="text-slate-400 text-sm mt-1">Preserving formatting and context</p>
              </div>
            )}

            {isError && (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
                <div className="p-3 bg-red-100 text-red-500 rounded-full mb-4">
                  <AlertTriangle size={24} />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">Translation Failed</h3>
                <p className="text-slate-500 text-sm mt-1 mb-4 max-w-xs mx-auto">
                  {item.errorMessage || "An unexpected error occurred."}
                </p>
                <Button 
                  onClick={onRetry} 
                  icon={<RotateCw size={16} />} 
                  variant="outline"
                  className="border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300"
                >
                  Retry Translation
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TranslationView;