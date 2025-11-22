
import React, { useState } from 'react';
import { Note } from '../types';
import { PlusIcon, TrashIcon, SpeakerWaveIcon, PencilSquareIcon, CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { summarizeNotes, generateSpeechFromNotes } from '../services/geminiService';

interface NotesPanelProps {
  notes: Note[];
  currentTime: number;
  onAddNote: (text: string, time: number) => void;
  onDeleteNote: (id: string) => void;
  onEditNote: (id: string, newContent: string) => void;
  onSeek: (time: number) => void;
  translations: any;
}

const NotesPanel: React.FC<NotesPanelProps> = ({ 
  notes, 
  currentTime, 
  onAddNote, 
  onDeleteNote,
  onEditNote,
  onSeek,
  translations
}) => {
  const [input, setInput] = useState('');
  const [summary, setSummary] = useState<string | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // Edit State
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  const handleAdd = () => {
    if (!input.trim()) return;
    onAddNote(input, currentTime);
    setInput('');
  };

  const handleStartEdit = (note: Note) => {
    setEditingNoteId(note.id);
    setEditContent(note.content);
  };

  const handleSaveEdit = () => {
    if (editingNoteId && editContent.trim()) {
      onEditNote(editingNoteId, editContent);
      setEditingNoteId(null);
      setEditContent('');
    }
  };

  const handleCancelEdit = () => {
    setEditingNoteId(null);
    setEditContent('');
  };

  const handleSummarize = async () => {
    if (notes.length === 0) return;
    setIsSummarizing(true);
    const result = await summarizeNotes(notes.map(n => n.content));
    setSummary(result);
    setIsSummarizing(false);
  };

  const handlePlayNotes = async () => {
    if (notes.length === 0) return;
    setIsPlayingAudio(true);
    
    // Combine notes into a script
    const textToSpeak = notes
        .sort((a,b) => a.timestamp - b.timestamp)
        .map(n => n.content)
        .join(". ");
    
    await generateSpeechFromNotes("Here are your notes: " + textToSpeak);
    setIsPlayingAudio(false);
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Input Area */}
      <div className="p-4 bg-slate-50 border-b border-slate-100">
        <div className="flex flex-col gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={translations.placeholder_note}
            className="w-full p-3 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none h-20"
          />
          <div className="flex justify-between items-center">
            <span className="text-xs text-slate-500 font-mono">
              @ {Math.floor(currentTime / 60)}:{(currentTime % 60).toFixed(0).padStart(2, '0')}
            </span>
            <button
              onClick={handleAdd}
              className="bg-blue-600 text-white px-3 py-1.5 rounded-md text-xs font-medium hover:bg-blue-700 transition-colors flex items-center gap-1"
            >
              <PlusIcon className="h-3 w-3" />
              {translations.btn_add_note}
            </button>
          </div>
        </div>
      </div>

      {/* Notes List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 scrollbar-hide">
        {summary && (
             <div className="bg-indigo-50 p-3 rounded-lg border border-indigo-100 mb-4">
                <div className="flex justify-between items-start mb-2">
                    <h4 className="text-xs font-bold text-indigo-800 uppercase tracking-wide">AI Summary</h4>
                    <button onClick={() => setSummary(null)} className="text-indigo-400 hover:text-indigo-600 text-xs">&times;</button>
                </div>
                <p className="text-sm text-indigo-900 leading-relaxed whitespace-pre-line">{summary}</p>
             </div>
        )}
        
        {notes.length === 0 ? (
          <div className="text-center text-slate-400 py-10 text-sm">
            No notes yet. Start watching to add one.
          </div>
        ) : (
          notes.sort((a,b) => a.timestamp - b.timestamp).map(note => (
            <div key={note.id} className="group relative bg-slate-50 p-3 rounded-lg border border-transparent hover:border-slate-200 hover:shadow-sm transition-all">
              <div className="flex justify-between items-start mb-1">
                <button 
                  onClick={() => onSeek(note.timestamp)}
                  className="text-xs font-mono text-blue-500 hover:underline cursor-pointer"
                >
                  {Math.floor(note.timestamp / 60)}:{(note.timestamp % 60).toFixed(0).padStart(2, '0')}
                </button>
                
                {editingNoteId !== note.id && (
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                            onClick={() => handleStartEdit(note)}
                            className="text-slate-300 hover:text-blue-500"
                            title="Edit Note"
                        >
                            <PencilSquareIcon className="h-3.5 w-3.5" />
                        </button>
                        <button 
                            onClick={() => onDeleteNote(note.id)}
                            className="text-slate-300 hover:text-red-500"
                            title="Delete Note"
                        >
                            <TrashIcon className="h-3.5 w-3.5" />
                        </button>
                    </div>
                )}
              </div>
              
              {editingNoteId === note.id ? (
                  <div className="mt-1 animate-fade-in">
                      <textarea
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          className="w-full p-2 border border-blue-300 rounded-md text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
                          rows={3}
                          autoFocus
                      />
                      <div className="flex justify-end gap-2 mt-2">
                          <button 
                              onClick={handleCancelEdit} 
                              className="flex items-center gap-1 px-2 py-1 text-xs text-slate-500 hover:text-slate-700 hover:bg-slate-200 rounded transition-colors"
                          >
                              <XMarkIcon className="h-3 w-3" /> Cancel
                          </button>
                          <button 
                              onClick={handleSaveEdit} 
                              className="flex items-center gap-1 px-2 py-1 text-xs bg-green-100 text-green-700 hover:bg-green-200 rounded transition-colors font-medium"
                          >
                              <CheckIcon className="h-3 w-3" /> Save
                          </button>
                      </div>
                  </div>
              ) : (
                  <p className="text-sm text-slate-700 whitespace-pre-wrap">{note.content}</p>
              )}
            </div>
          ))
        )}
      </div>
      
      {notes.length > 0 && (
        <div className="p-3 border-t border-slate-100 bg-slate-50 flex justify-center gap-4">
            <button 
                onClick={handleSummarize}
                disabled={isSummarizing}
                className="text-xs text-indigo-600 font-medium hover:text-indigo-800 disabled:opacity-50"
            >
                {isSummarizing ? 'Generating Summary...' : '✨ Summarize Notes'}
            </button>
            <div className="w-px bg-slate-300 h-4 self-center"></div>
            <button 
                onClick={handlePlayNotes}
                disabled={isPlayingAudio}
                className="text-xs text-emerald-600 font-medium hover:text-emerald-800 disabled:opacity-50 flex items-center gap-1"
            >
               <SpeakerWaveIcon className="h-3 w-3" />
               {isPlayingAudio ? 'Playing...' : 'Listen to Notes'}
            </button>
        </div>
      )}
    </div>
  );
};

export default NotesPanel;
