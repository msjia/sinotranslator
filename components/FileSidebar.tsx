import React from 'react';
import { TranslationItem, TranslationStatus } from '../types';
import { FileText, Loader2, CheckCircle2, Plus, Trash2, Download, RotateCw, Pause, Play } from 'lucide-react';
import Button from './Button';

interface FileSidebarProps {
  items: TranslationItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAddFiles: () => void;
  onClearAll: () => void;
  onDownloadAll: () => void;
  onRetry: (id: string) => void;
  isPaused: boolean;
  onTogglePause: () => void;
}

const FileSidebar: React.FC<FileSidebarProps> = ({ 
  items, 
  selectedId, 
  onSelect,
  onAddFiles,
  onClearAll,
  onDownloadAll,
  onRetry,
  isPaused,
  onTogglePause
}) => {
  const hasSuccessItems = items.some(item => item.status === TranslationStatus.SUCCESS);
  const hasPendingOrActive = items.some(item => 
    item.status === TranslationStatus.PENDING || 
    item.status === TranslationStatus.TRANSLATING
  );

  return (
    <div className="w-full md:w-72 bg-white border-r border-slate-200 flex flex-col h-[calc(100vh-4rem)] sticky top-16">
      <div className="p-4 border-b border-slate-100 flex items-center justify-between">
        <h2 className="font-semibold text-slate-800">Files ({items.length})</h2>
        <button 
          onClick={onClearAll}
          className="text-slate-400 hover:text-red-500 transition-colors p-1"
          title="Clear all"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => onSelect(item.id)}
            className={`
              w-full text-left p-3 rounded-lg flex items-center gap-3 transition-all duration-200 group
              ${selectedId === item.id 
                ? 'bg-primary-50 text-primary-900 ring-1 ring-primary-200' 
                : 'hover:bg-slate-50 text-slate-600'
              }
            `}
          >
            <div className={`
              shrink-0 p-1.5 rounded
              ${selectedId === item.id ? 'bg-primary-100 text-primary-600' : 'bg-slate-100 text-slate-500'}
            `}>
              <FileText size={16} />
            </div>
            
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{item.file.name}</p>
              <p className="text-xs opacity-70 truncate">
                {(item.file.size / 1024).toFixed(1)} KB
              </p>
            </div>

            <div className="shrink-0 flex items-center">
              {item.status === TranslationStatus.PENDING && (
                <div className="w-2 h-2 rounded-full bg-slate-300" title="Pending" />
              )}
              {item.status === TranslationStatus.TRANSLATING && (
                <Loader2 size={16} className="animate-spin text-primary-500" title="Translating" />
              )}
              {item.status === TranslationStatus.SUCCESS && (
                <CheckCircle2 size={16} className="text-green-500" title="Done" />
              )}
              {item.status === TranslationStatus.ERROR && (
                <div 
                  onClick={(e) => {
                    e.stopPropagation();
                    onRetry(item.id);
                  }}
                  className="p-1 rounded-full hover:bg-red-100 text-red-500 hover:text-red-600 transition-colors cursor-pointer"
                  title="Retry"
                >
                  <RotateCw size={16} />
                </div>
              )}
            </div>
          </button>
        ))}
      </div>

      <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex flex-col gap-3">
        {hasPendingOrActive && (
          <Button
            variant="secondary"
            className={`w-full justify-center ${isPaused ? 'text-amber-600 border-amber-200 bg-amber-50 hover:bg-amber-100' : ''}`}
            onClick={onTogglePause}
            icon={isPaused ? <Play size={16} /> : <Pause size={16} />}
          >
            {isPaused ? 'Resume Queue' : 'Pause Queue'}
          </Button>
        )}
        
        {hasSuccessItems && (
          <Button 
            variant="primary" 
            className="w-full justify-center" 
            onClick={onDownloadAll}
            icon={<Download size={16} />}
          >
            Download All
          </Button>
        )}
        <Button 
          variant="outline" 
          className="w-full justify-center" 
          onClick={onAddFiles}
          icon={<Plus size={16} />}
        >
          Add Files
        </Button>
      </div>
    </div>
  );
};

export default FileSidebar;