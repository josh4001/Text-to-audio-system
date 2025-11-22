
import React, { useEffect, useRef } from 'react';
import { VideoData } from '../types';
import { DocumentTextIcon, SpeakerWaveIcon } from '@heroicons/react/24/outline';

interface VideoPlayerProps {
  video: VideoData;
  onTimeUpdate: (time: number) => void;
  seekTo?: number | null;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ video, onTimeUpdate, seekTo }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const getYoutubeId = (url: string) => {
    if (!url) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const youtubeId = getYoutubeId(video.url);

  useEffect(() => {
    // Native Video/Audio Handling
    if ((video.type === 'video' || video.type === 'audio') && seekTo !== null && seekTo !== undefined && videoRef.current && !youtubeId) {
      videoRef.current.currentTime = seekTo;
      videoRef.current.play().catch(e => console.log("Autoplay prevented", e));
    }

    // YouTube Handling via PostMessage API
    if (youtubeId && seekTo !== null && seekTo !== undefined && iframeRef.current) {
        // Seek
        iframeRef.current.contentWindow?.postMessage(JSON.stringify({
            event: 'command',
            func: 'seekTo',
            args: [seekTo, true]
        }), '*');
        
        // Auto-play after seek
        iframeRef.current.contentWindow?.postMessage(JSON.stringify({
            event: 'command',
            func: 'playVideo',
            args: []
        }), '*');
    }
  }, [seekTo, video.type, youtubeId]);

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      onTimeUpdate(videoRef.current.currentTime);
    }
  };

  // PDF Renderer
  if (video.type === 'pdf') {
    return (
      <div className="relative w-full bg-slate-100 rounded-lg overflow-hidden shadow-xl aspect-video group flex flex-col border border-slate-200">
        <div className="flex items-center justify-between px-4 py-3 bg-slate-800 text-white shrink-0">
            <div className="flex items-center gap-2">
                <DocumentTextIcon className="h-5 w-5 text-red-400" />
                <span className="text-sm font-medium truncate max-w-[300px]">{video.title}</span>
            </div>
            <div className="flex items-center gap-2">
               <span className="text-xs bg-slate-700 px-2 py-0.5 rounded text-slate-300">Read-only Mode</span>
            </div>
        </div>
        <div className="flex-1 bg-slate-200 p-4 flex items-center justify-center overflow-hidden">
             <iframe 
                src={video.url} 
                className="w-full h-full bg-white rounded shadow-sm"
                title="PDF Viewer"
            />
        </div>
      </div>
    );
  }

  // YouTube Renderer
  if (youtubeId) {
      return (
        <div className="relative w-full bg-black rounded-lg overflow-hidden shadow-xl aspect-video group">
           <iframe 
             ref={iframeRef}
             width="100%" 
             height="100%" 
             src={`https://www.youtube.com/embed/${youtubeId}?enablejsapi=1&autoplay=0`} 
             title={video.title} 
             frameBorder="0" 
             allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
             allowFullScreen
           ></iframe>
        </div>
      );
  }

  // Native Video/Audio Renderer
  return (
    <div className="relative w-full bg-black rounded-lg overflow-hidden shadow-xl aspect-video group flex items-center justify-center bg-slate-900">
       {video.type === 'audio' && (
           <div className="absolute inset-0 flex items-center justify-center opacity-50 pointer-events-none">
               <SpeakerWaveIcon className="h-24 w-24 text-slate-600" />
           </div>
       )}
      <video
        ref={videoRef}
        src={video.url} 
        className="w-full h-full object-contain relative z-10"
        controls
        onTimeUpdate={handleTimeUpdate}
        poster={video.thumbnail}
      >
        Your browser does not support the video tag.
      </video>
    </div>
  );
};

export default VideoPlayer;
