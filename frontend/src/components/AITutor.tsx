
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, TranscriptSegment, Course, VideoData } from '../types';
import { generateChatResponse } from '../services/geminiService';
import { PaperAirplaneIcon, SparklesIcon } from '@heroicons/react/24/solid';

interface AITutorProps {
  transcript: TranscriptSegment[];
  translations: any;
  currentCourse?: Course;
  allVideos?: VideoData[];
}

const AITutor: React.FC<AITutorProps> = ({ transcript, translations, currentCourse, allVideos }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Hello! I am your AI Tutor. Ask me anything about the video content, and I will help you understand it better.',
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Helper to serialize course structure into a readable prompt for AI
  const getCourseContextString = (): string | undefined => {
      if (!currentCourse || !allVideos) return undefined;

      let context = `Course Title: ${currentCourse.title}\n`;
      context += `Course Description: ${currentCourse.description}\n\n`;
      context += `Course Curriculum Structure:\n`;
      
      currentCourse.units.forEach((unit, index) => {
          context += `Unit ${index + 1}: ${unit.title}\n`;
          if (unit.videoIds.length > 0) {
              unit.videoIds.forEach(vidId => {
                  const video = allVideos.find(v => v.id === vidId);
                  if (video) {
                      context += `  - Video: ${video.title} (${video.description || 'No description'})\n`;
                  }
              });
          } else {
              context += `  (No videos in this unit yet)\n`;
          }
      });
      return context;
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    const courseContext = getCourseContextString();
    const responseText = await generateChatResponse(messages, input, transcript, courseContext);

    const aiMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: responseText,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, aiMsg]);
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white flex items-center gap-2 shadow-sm">
        <SparklesIcon className="h-5 w-5 text-yellow-300" />
        <div className="flex flex-col">
            <h3 className="font-semibold text-sm tracking-wide">{translations.tab_ai_tutor}</h3>
            {currentCourse && (
                <span className="text-[10px] opacity-80 font-medium">Context: {currentCourse.title}</span>
            )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[85%] rounded-2xl p-3 text-sm shadow-sm ${
              msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-br-none' 
                : 'bg-white text-slate-700 border border-slate-100 rounded-bl-none'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white text-slate-500 p-3 rounded-2xl rounded-bl-none text-xs flex items-center gap-1 shadow-sm border border-slate-100">
              <span className="animate-bounce">●</span>
              <span className="animate-bounce delay-100">●</span>
              <span className="animate-bounce delay-200">●</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-3 bg-white border-t border-slate-100">
        <div className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={translations.placeholder_ask_ai}
            className="w-full pl-4 pr-10 py-3 bg-slate-50 border border-slate-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !input.trim()}
            className="absolute right-2 p-1.5 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 disabled:opacity-50 disabled:hover:bg-indigo-600 transition-colors"
          >
            <PaperAirplaneIcon className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AITutor;
