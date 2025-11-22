
import React, { useEffect, useRef, useState } from 'react';
import { TranscriptSegment } from '../types';
import { MagnifyingGlassIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';

interface TranscriptViewerProps {
  segments: TranscriptSegment[];
  currentTime: number;
  onSeek: (time: number) => void;
  searchPlaceholder: string;
}

const TranscriptViewer: React.FC<TranscriptViewerProps> = ({ 
  segments, 
  currentTime, 
  onSeek,
  searchPlaceholder 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const activeRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to active segment
  useEffect(() => {
    if (activeRef.current && containerRef.current && !searchQuery) {
      // Only auto-scroll if user isn't searching to avoid jumping
      activeRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [currentTime, searchQuery]);

  const filteredSegments = segments.filter(seg => 
    seg.text.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDownloadTranscript = () => {
    if (segments.length === 0) return;

    const textContent = segments.map(s => {
        const time = `${Math.floor(s.startTime / 60)}:${(s.startTime % 60).toFixed(0).padStart(2, '0')}`;
        return `[${time}] ${s.text}`;
    }).join('\n\n');

    const blob = new Blob([textContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'transcript.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-4 border-b border-slate-100 bg-slate-50 flex flex-col gap-3">
        <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-700">Transcript</h3>
            <button 
                onClick={handleDownloadTranscript}
                title="Download Transcript"
                className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            >
                <ArrowDownTrayIcon className="h-4 w-4" />
            </button>
        </div>
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input 
            type="text"
            placeholder={searchPlaceholder}
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div 
        ref={containerRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide"
      >
        {filteredSegments.length > 0 ? (
          filteredSegments.map((seg) => {
            const isActive = currentTime >= seg.startTime && currentTime < seg.endTime;
            return (
              <div
                key={seg.id}
                ref={isActive ? activeRef : null}
                onClick={() => onSeek(seg.startTime)}
                className={`p-3 rounded-lg cursor-pointer transition-all duration-200 text-sm leading-relaxed group
                  ${isActive 
                    ? 'bg-blue-50 text-blue-900 border-l-4 border-blue-500 shadow-sm' 
                    : 'hover:bg-slate-50 text-slate-600 border-l-4 border-transparent'
                  }`}
              >
                <span className="text-xs font-mono text-slate-400 mb-1 block group-hover:text-blue-400">
                  {Math.floor(seg.startTime / 60)}:{(seg.startTime % 60).toFixed(0).padStart(2, '0')}
                </span>
                <p>{seg.text}</p>
              </div>
            );
          })
        ) : (
          <div className="text-center text-slate-400 py-8 text-sm">
            No results found.
          </div>
        )}
      </div>
    </div>
  );
};

export default TranscriptViewer;
