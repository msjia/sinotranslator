import React, { useState, useCallback, useRef, useEffect } from 'react';
import { TranslationStatus, FileData, TranslationItem } from './types';
import { translateContent } from './services/geminiService';
import Header from './components/Header';
import FileUpload from './components/FileUpload';
import TranslationView from './components/TranslationView';
import FileSidebar from './components/FileSidebar';
import { Sparkles } from 'lucide-react';
import JSZip from 'jszip';

const App: React.FC = () => {
  const [items, setItems] = useState<TranslationItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Ref to track if we are actively processing to prevent duplicate effect runs
  const isProcessingRef = useRef(false);

  // Effect to process the queue sequentially
  useEffect(() => {
    const processNextItem = async () => {
      // 1. Check if paused. If paused, do not pick up new tasks.
      if (isPaused) return;

      // If we are already processing a file, wait for it to finish.
      // We determine this by checking if any item is currently in TRANSLATING state.
      const isAnyTranslating = items.some(i => i.status === TranslationStatus.TRANSLATING);
      if (isAnyTranslating) return;

      // Find the next pending item
      const nextItem = items.find(i => i.status === TranslationStatus.PENDING);
      if (!nextItem) return;

      // Start processing
      try {
        // Mark as TRANSLATING
        setItems(prev => prev.map(i => 
          i.id === nextItem.id ? { ...i, status: TranslationStatus.TRANSLATING } : i
        ));

        // Call API
        const translatedText = await translateContent(nextItem.file.content);
        
        // Rate Limiting: Wait a bit to respect Gemini Free Tier limits (approx 15 RPM).
        // The limit is 15 requests per minute, which is 1 request every 4 seconds.
        // We use 5000ms (5s) to be safe and account for network latency and burst handling.
        await new Promise(resolve => setTimeout(resolve, 5000));

        // Mark as SUCCESS
        setItems(prev => prev.map(i => 
          i.id === nextItem.id ? { ...i, status: TranslationStatus.SUCCESS, translatedContent: translatedText } : i
        ));
      } catch (error: any) {
        // Even on error, wait a bit before moving to next to let quota cool down
        await new Promise(resolve => setTimeout(resolve, 5000));

        // Mark as ERROR
        setItems(prev => prev.map(i => 
          i.id === nextItem.id ? { ...i, status: TranslationStatus.ERROR, errorMessage: error.message || "Failed" } : i
        ));
      }
    };

    processNextItem();
  }, [items, isPaused]);

  const handleFileSelect = useCallback((files: FileData[]) => {
    const newItems: TranslationItem[] = files.map(file => ({
      id: crypto.randomUUID(),
      file,
      status: TranslationStatus.PENDING,
      translatedContent: ''
    }));

    setItems(prev => {
      const updated = [...prev, ...newItems];
      // If nothing selected yet, select the first new item
      if (!selectedId && newItems.length > 0) {
        setSelectedId(newItems[0].id);
      }
      return updated;
    });
    
    // Auto-select the first file if none selected (backup check)
    if (!selectedId && newItems.length > 0) {
      setSelectedId(newItems[0].id);
    }
    
    // Ensure we are not paused when adding new files so they start processing
    setIsPaused(false);

  }, [selectedId]);

  const handleClearAll = useCallback(() => {
    setItems([]);
    setSelectedId(null);
    setIsPaused(false);
  }, []);

  const handleRetry = useCallback((id: string) => {
    setItems(prev => prev.map(item => 
      item.id === id 
        ? { ...item, status: TranslationStatus.PENDING, errorMessage: undefined }
        : item
    ));
    // Auto-resume if retrying
    setIsPaused(false);
  }, []);

  const handleTogglePause = useCallback(() => {
    setIsPaused(prev => !prev);
  }, []);

  const handleDownloadAll = useCallback(async () => {
    const successItems = items.filter(i => i.status === TranslationStatus.SUCCESS);
    if (successItems.length === 0) return;

    const zip = new JSZip();
    successItems.forEach(item => {
      // Prepare filename: "translated_originalName.ext"
      const fileName = `translated_${item.file.name}`;
      zip.file(fileName, item.translatedContent);
    });

    try {
      const content = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = "translated_files.zip";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to generate zip file", err);
    }
  }, [items]);

  // Hidden input logic for "Add Files" from sidebar
  const handleAddMoreClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleHiddenInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files: File[] = Array.from(e.target.files);
      const validFiles: FileData[] = [];
      
      const promises = files.map(file => {
        return new Promise<void>((resolve) => {
           if (file.size <= 6 * 1024 * 1024) {
             const reader = new FileReader();
             reader.onload = (ev) => {
               validFiles.push({
                 name: file.name,
                 size: file.size,
                 content: ev.target?.result as string
               });
               resolve();
             };
             reader.readAsText(file);
           } else {
             resolve(); // Skip large files silently for "Add More" or show alert
           }
        });
      });

      Promise.all(promises).then(() => {
        if (validFiles.length > 0) {
          handleFileSelect(validFiles);
        }
        // Reset input
        if (fileInputRef.current) fileInputRef.current.value = '';
      });
    }
  };

  const selectedItem = items.find(i => i.id === selectedId);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Header />

      <main className={`flex-1 flex flex-col ${items.length === 0 ? 'container mx-auto px-4 py-8 md:py-12' : ''}`}>
        
        {/* State: Empty - Show Upload */}
        {items.length === 0 && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] animate-fade-in-up">
            <div className="text-center mb-10 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-100 text-primary-700 text-xs font-semibold mb-4">
                <Sparkles size={12} />
                <span>AI-Powered Translation</span>
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4 tracking-tight">
                Translate Text Files <br/>
                <span className="text-primary-600">Instantly & Accurately</span>
              </h2>
              <p className="text-lg text-slate-600">
                Upload your Chinese text documents and get professional-grade English translations while preserving formatting.
              </p>
            </div>
            <FileUpload onFileSelect={handleFileSelect} />
          </div>
        )}

        {/* State: Has Files - Show Sidebar & View */}
        {items.length > 0 && (
          <div className="flex flex-col md:flex-row flex-1 h-full">
             <FileSidebar 
               items={items} 
               selectedId={selectedId} 
               onSelect={setSelectedId}
               onAddFiles={handleAddMoreClick}
               onClearAll={handleClearAll}
               onDownloadAll={handleDownloadAll}
               onRetry={handleRetry}
               isPaused={isPaused}
               onTogglePause={handleTogglePause}
             />
             
             <div className="flex-1 bg-slate-50 overflow-hidden min-h-[calc(100vh-4rem)]">
               {selectedItem ? (
                 <TranslationView 
                    item={selectedItem} 
                    onRetry={() => handleRetry(selectedItem.id)}
                 />
               ) : (
                 <div className="flex items-center justify-center h-full text-slate-400">
                   Select a file to view details
                 </div>
               )}
             </div>

             {/* Hidden input for "Add More" */}
             <input 
               type="file" 
               multiple 
               accept=".txt,.md,.json,.csv,.yaml,.yml"
               className="hidden" 
               ref={fileInputRef}
               onChange={handleHiddenInputChange}
             />
          </div>
        )}

      </main>
    </div>
  );
};

export default App;