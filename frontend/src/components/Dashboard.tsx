
import React, { useRef, useState } from 'react';
import { VideoData, UserRole, Course, DashboardTab, Assignment } from '../types';
import AdminTools from './AdminTools';
import { generateAudioBlobFromText } from '../services/geminiService';
import { 
    PlayCircleIcon, 
    CloudArrowUpIcon, 
    ClockIcon, 
    ArrowPathIcon, 
    DocumentTextIcon, 
    AcademicCapIcon, 
    SpeakerWaveIcon,
    BookOpenIcon,
    CheckCircleIcon,
    ExclamationCircleIcon,
    CalendarIcon,
    ArrowRightIcon,
    DocumentDuplicateIcon,
    SparklesIcon,
    CheckIcon,
    DocumentArrowUpIcon,
    Square2StackIcon,
    ListBulletIcon,
    ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { CheckCircleIcon as CheckCircleIconSolid } from '@heroicons/react/24/solid';

interface DashboardProps {
  activeTab: DashboardTab;
  videos: VideoData[];
  courses: Course[];
  enrolledCourseIds: string[];
  completedContentIds: string[];
  userRole: UserRole;
  userName: string;
  users: any[];
  onSelectVideo: (video: VideoData) => void;
  onUploadFiles: (files: File[]) => Promise<void>;
  onEnrollCourse: (courseId: string) => void;
  onAdmitUser: (userId: string) => void;
  onCreateCourse: (course: Course) => void;
  onUpdateCourse: (course: Course) => void;
  onAddContent: (video: VideoData) => void;
  onChangeTab: (tab: DashboardTab) => void;
  onToggleComplete: (contentId: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
    activeTab,
    videos, 
    courses,
    enrolledCourseIds,
    completedContentIds = [],
    userRole, 
    userName, 
    users,
    onSelectVideo, 
    onUploadFiles,
    onEnrollCourse,
    onAdmitUser,
    onCreateCourse,
    onUpdateCourse,
    onAddContent,
    onChangeTab,
    onToggleComplete
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStep, setUploadStep] = useState<string>('');
  const [progress, setProgress] = useState(0);
  const [isDragOver, setIsDragOver] = useState(false);

  // Student Tools State
  const [aiText, setAiText] = useState('');
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [isConvertingPdf, setIsConvertingPdf] = useState(false);
  const [toolSuccessMsg, setToolSuccessMsg] = useState<string | null>(null);
  const [toolErrorMsg, setToolErrorMsg] = useState<string | null>(null);

  // Filter courses
  const enrolledCourses = courses.filter(c => enrolledCourseIds.includes(c.id));
  const availableCourses = courses.filter(c => !enrolledCourseIds.includes(c.id));

  // Generate Mock Assignments based on enrolled courses
  const assignments: Assignment[] = enrolledCourses.flatMap((c, idx) => {
      return c.units.map((u, uIdx) => ({
          id: `a-${c.id}-${u.id}`,
          title: `Complete Quiz: ${u.title}`,
          courseId: c.title,
          dueDate: new Date(Date.now() + (idx + uIdx + 1) * 86400000).toLocaleDateString(),
          status: uIdx === 0 ? 'PENDING' : 'COMPLETED'
      } as Assignment));
  }).filter(a => a.status === 'PENDING');

  // Calculate Progress Helpers
  const calculateCourseProgress = (course: Course) => {
      const allVideoIds = course.units.flatMap(u => u.videoIds);
      if (allVideoIds.length === 0) return 0;
      const completedCount = allVideoIds.filter(id => completedContentIds.includes(id)).length;
      return Math.round((completedCount / allVideoIds.length) * 100);
  };

  const calculateUnitProgress = (unitVideoIds: string[]) => {
      if (unitVideoIds.length === 0) return 0;
      const completedCount = unitVideoIds.filter(id => completedContentIds.includes(id)).length;
      return Math.round((completedCount / unitVideoIds.length) * 100);
  };


  const processUploads = async (files: File[]) => {
      if (files.length === 0) return;

      // Validate files
      const validFiles = files.filter(f => f.type.startsWith('video/') || f.type === 'application/pdf');
      if (validFiles.length === 0) {
          alert('Please upload valid Video (MP4, WebM) or PDF files.');
          return;
      }

      if (validFiles.length < files.length) {
          alert(`Skipping ${files.length - validFiles.length} invalid files. Only Video and PDF are supported.`);
      }

      setIsUploading(true);
      setProgress(10);
      setUploadStep(`Preparing ${validFiles.length} file(s)...`);
      
      // Simulate a step to show UI
      await new Promise(r => setTimeout(r, 500));
      setProgress(30);
      setUploadStep('Processing and generating AI metadata...');

      // Call App handler
      await onUploadFiles(validFiles);
      
      setProgress(100);
      setUploadStep('Upload Complete!');
      await new Promise(r => setTimeout(r, 800));

      setIsUploading(false);
      setUploadStep('');
      setProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      await processUploads(Array.from(e.target.files));
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
          await processUploads(Array.from(e.dataTransfer.files));
      }
  };

  // --- TOOL HANDLERS ---
  const handleGenerateAudioFromText = async () => {
      if (!aiText) return;
      setIsGeneratingAudio(true);
      setToolSuccessMsg(null);
      setToolErrorMsg(null);
      
      // Frontend check for key
      if (!import.meta.env.VITE_API_KEY) {
          setToolErrorMsg("API Key missing. Please check your local environment (.env).");
          setIsGeneratingAudio(false);
          return;
      }

      try {
          const audioBlob = await generateAudioBlobFromText(aiText);
          if (audioBlob) {
              const url = URL.createObjectURL(audioBlob);
              const newContent: VideoData = {
                  id: 'gen-' + Date.now(),
                  title: "AI Audio: " + (aiText.substring(0, 20) + "..."),
                  description: "Generated from text input via AI Studio.",
                  url: url,
                  thumbnail: "https://placehold.co/600x400/4f46e5/ffffff?text=AI+Audio",
                  duration: 60, // Mock duration
                  transcripts: { en: [{id:'1', startTime:0, endTime:60, text: aiText}], es: [], fr: [] },
                  uploadedAt: new Date().toISOString(),
                  type: 'audio'
              };
              onAddContent(newContent);
              setAiText('');
              setToolSuccessMsg("Audio generated and added to your Library!");
          } else {
              setToolErrorMsg("Failed to generate audio. The API Key may be invalid or service unavailable.");
          }
      } catch (e) {
          setToolErrorMsg("An unexpected error occurred during generation.");
      }
      setIsGeneratingAudio(false);
  };

  const handlePdfToAudio = async (e: React.ChangeEvent<HTMLInputElement>) => {
      if (!e.target.files || e.target.files.length === 0) return;
      const file = e.target.files[0];
      
      setIsConvertingPdf(true);
      setToolSuccessMsg(null);
      setToolErrorMsg(null);

       if (!import.meta.env.VITE_API_KEY) {
          setToolErrorMsg("API Key missing. Cannot generate audio summary.");
          setIsConvertingPdf(false);
          if (pdfInputRef.current) pdfInputRef.current.value = '';
          return;
      }

      // 1. Simulate PDF Text Extraction
      await new Promise(r => setTimeout(r, 1500)); // Fake extraction delay
      const mockExtractedText = `This is an audio summary of the uploaded PDF document: ${file.name}. The document covers key topics regarding educational technology and AI integration. It discusses how accessibility is improved through tools like text-to-speech and automated transcription.`;

      // 2. Generate Audio
      try {
          const audioBlob = await generateAudioBlobFromText(mockExtractedText);
          if (audioBlob) {
              const url = URL.createObjectURL(audioBlob);
              const newContent: VideoData = {
                  id: 'pdf-audio-' + Date.now(),
                  title: "Audiobook: " + file.name,
                  description: "Converted from PDF upload.",
                  url: url,
                  thumbnail: "https://placehold.co/600x400/db2777/ffffff?text=PDF+Audio",
                  duration: 45,
                  transcripts: { en: [{id:'1', startTime:0, endTime:45, text: mockExtractedText}], es: [], fr: [] },
                  uploadedAt: new Date().toISOString(),
                  type: 'audio'
              };
              onAddContent(newContent);
              setToolSuccessMsg(`PDF converted! "${file.name}" is now in your library.`);
          } else {
              setToolErrorMsg("Failed to convert PDF to audio. Check your API configuration.");
          }
      } catch (e) {
           setToolErrorMsg("Error processing PDF.");
      }
      
      setIsConvertingPdf(false);
      if (pdfInputRef.current) pdfInputRef.current.value = '';
  };


  // --- VIEW: HOME ---
  if (activeTab === 'home') {
      return (
        <div className="min-h-full animate-fade-in">
            <div className="bg-slate-900 text-white p-10 md:p-16 relative overflow-hidden mb-8">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-3xl translate-x-1/3 -translate-y-1/4 animate-pulse"></div>
                <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-purple-600/20 rounded-full blur-3xl -translate-x-1/3 translate-y-1/4"></div>
                
                <div className="relative z-10 max-w-5xl mx-auto text-center md:text-left">
                    <h1 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">
                        Hello, {userName}! <span className="text-blue-400">Ready to learn?</span>
                    </h1>
                    <p className="text-slate-300 max-w-2xl text-lg leading-relaxed mb-10 md:mx-0 mx-auto">
                        Your AI-powered learning dashboard is ready. You have <span className="text-white font-semibold">{assignments.length} pending assignments</span> and access to <span className="text-white font-semibold">{videos.length} resources</span>.
                    </p>
                    
                    <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                        <button 
                            onClick={() => onChangeTab('assignments')}
                            className="bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-all transform hover:scale-105 shadow-lg shadow-blue-900/30 flex items-center justify-center gap-2"
                        >
                            View Dashboard <ArrowRightIcon className="h-4 w-4" />
                        </button>
                        <button 
                            onClick={() => onChangeTab('catalog')}
                            className="bg-white/10 backdrop-blur-sm border border-white/20 text-white px-6 py-3 rounded-xl font-semibold hover:bg-white/20 transition-all flex items-center justify-center gap-2"
                        >
                            Browse Courses
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-6 pb-12">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                     {/* Quick Stat 1 */}
                     <div onClick={() => onChangeTab('my-courses')} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all cursor-pointer group">
                        <div className="flex items-center justify-between mb-4">
                            <div className="bg-blue-100 p-3 rounded-xl text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                <AcademicCapIcon className="h-6 w-6" />
                            </div>
                            <span className="text-2xl font-bold text-slate-800">{enrolledCourses.length}</span>
                        </div>
                        <h3 className="text-slate-600 font-medium">Active Courses</h3>
                        <p className="text-xs text-slate-400 mt-1">In Progress</p>
                     </div>

                     {/* Quick Stat 2 */}
                     <div onClick={() => onChangeTab('assignments')} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all cursor-pointer group">
                        <div className="flex items-center justify-between mb-4">
                            <div className="bg-orange-100 p-3 rounded-xl text-orange-600 group-hover:bg-orange-500 group-hover:text-white transition-colors">
                                <ExclamationCircleIcon className="h-6 w-6" />
                            </div>
                            <span className="text-2xl font-bold text-slate-800">{assignments.length}</span>
                        </div>
                        <h3 className="text-slate-600 font-medium">Pending Tasks</h3>
                        <p className="text-xs text-slate-400 mt-1">Due soon</p>
                     </div>

                     {/* Quick Stat 3 */}
                     <div onClick={() => onChangeTab('tools')} className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all cursor-pointer group">
                        <div className="flex items-center justify-between mb-4">
                            <div className="bg-emerald-100 p-3 rounded-xl text-emerald-600 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                                <SparklesIcon className="h-6 w-6" />
                            </div>
                            <span className="text-2xl font-bold text-slate-800">AI</span>
                        </div>
                        <h3 className="text-slate-600 font-medium">Media Generator</h3>
                        <p className="text-xs text-slate-400 mt-1">Text/PDF to Audio</p>
                     </div>
                </div>
            </div>
        </div>
      );
  }

  // --- VIEW: ASSIGNMENTS (Dashboard) ---
  if (activeTab === 'assignments') {
      return (
          <div className="p-8 max-w-6xl mx-auto animate-fade-in">
              <div className="flex items-center justify-between mb-8">
                  <div>
                    <h2 className="text-3xl font-bold text-slate-900">Pending Assignments</h2>
                    <p className="text-slate-500 mt-1">Track your due dates and progress.</p>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm font-medium text-slate-600">
                      {new Date().toLocaleDateString()}
                  </div>
              </div>

              {assignments.length === 0 ? (
                  <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-slate-300">
                      <CheckCircleIcon className="h-16 w-16 text-green-400 mx-auto mb-4" />
                      <h3 className="text-xl font-semibold text-slate-900">All caught up!</h3>
                      <p className="text-slate-500 mt-2">You have no pending assignments.</p>
                  </div>
              ) : (
                  <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
                      <div className="overflow-x-auto">
                          <table className="w-full">
                              <thead className="bg-slate-50 border-b border-slate-200">
                                  <tr>
                                      <th className="text-left py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Assignment</th>
                                      <th className="text-left py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Course</th>
                                      <th className="text-left py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Due Date</th>
                                      <th className="text-left py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                                      <th className="text-right py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Action</th>
                                  </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                  {assignments.map((assignment) => (
                                      <tr key={assignment.id} className="hover:bg-slate-50 transition-colors">
                                          <td className="py-4 px-6">
                                              <div className="font-medium text-slate-900">{assignment.title}</div>
                                          </td>
                                          <td className="py-4 px-6 text-sm text-slate-500">
                                              {assignment.courseId}
                                          </td>
                                          <td className="py-4 px-6">
                                              <div className="flex items-center gap-2 text-sm text-slate-600">
                                                  <CalendarIcon className="h-4 w-4 text-slate-400" />
                                                  {assignment.dueDate}
                                              </div>
                                          </td>
                                          <td className="py-4 px-6">
                                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                                                  Pending
                                              </span>
                                          </td>
                                          <td className="py-4 px-6 text-right">
                                              <button className="text-blue-600 hover:text-blue-800 text-sm font-medium hover:underline">
                                                  Start
                                              </button>
                                          </td>
                                      </tr>
                                  ))}
                              </tbody>
                          </table>
                      </div>
                  </div>
              )}
          </div>
      );
  }

  // --- VIEW: MY COURSES ---
  if (activeTab === 'my-courses') {
      return (
          <div className="p-8 max-w-7xl mx-auto animate-fade-in">
              <h2 className="text-3xl font-bold text-slate-900 mb-8">My Courses</h2>
              
              {enrolledCourses.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-2xl shadow-sm border border-slate-200">
                        <BookOpenIcon className="h-16 w-16 text-slate-300 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-slate-900">No courses yet</h3>
                        <p className="text-slate-500 mb-6">Browse the catalog to start learning.</p>
                        <button 
                            onClick={() => onChangeTab('catalog')}
                            className="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-blue-700"
                        >
                            Browse Catalog
                        </button>
                    </div>
              ) : (
                  <div className="space-y-8">
                      {enrolledCourses.map(course => {
                          const progress = calculateCourseProgress(course);
                          return (
                          <div key={course.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col md:flex-row">
                              <div className="md:w-64 h-48 md:h-auto relative">
                                  <img src={course.thumbnail} alt="" className="w-full h-full object-cover" />
                                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent md:hidden"></div>
                                  <h3 className="absolute bottom-4 left-4 text-white font-bold text-lg md:hidden">{course.title}</h3>
                              </div>
                              <div className="flex-1 p-6">
                                  <div className="hidden md:block">
                                    <div className="flex justify-between items-start">
                                        <h3 className="text-2xl font-bold text-slate-900 mb-2">{course.title}</h3>
                                        <span className="text-sm font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">{progress}% Complete</span>
                                    </div>
                                    <p className="text-slate-600 mb-6">{course.description}</p>
                                  </div>

                                  <div className="space-y-4">
                                      <div className="w-full bg-slate-100 rounded-full h-2.5 mb-6 overflow-hidden">
                                          <div className="bg-blue-600 h-2.5 rounded-full transition-all duration-1000" style={{ width: `${progress}%` }}></div>
                                      </div>

                                      <h4 className="font-bold text-slate-800 text-sm uppercase tracking-wide mb-3 flex items-center gap-2">
                                        <Square2StackIcon className="h-4 w-4" /> Course Units
                                      </h4>
                                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                          {course.units.length === 0 && <p className="text-slate-400 text-sm italic">No units available.</p>}
                                          {course.units.map(unit => {
                                              const isUnitComplete = unit.videoIds.length > 0 && unit.videoIds.every(id => completedContentIds.includes(id));
                                              return (
                                              <div key={unit.id} className={`border rounded-xl p-4 transition-all bg-slate-50/50 ${isUnitComplete ? 'border-green-200 bg-green-50/30' : 'border-slate-200 hover:border-blue-300'}`}>
                                                  <div className="flex justify-between items-center mb-2">
                                                    <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                                                        {isUnitComplete ? <CheckCircleIconSolid className="h-5 w-5 text-green-500" /> : <ListBulletIcon className="h-4 w-4 text-slate-400" />}
                                                        {unit.title}
                                                    </div>
                                                  </div>
                                                  <div className="space-y-1">
                                                      {unit.videoIds.map(vidId => {
                                                          const vid = videos.find(v => v.id === vidId);
                                                          const isCompleted = completedContentIds.includes(vidId);
                                                          if (!vid) return null;
                                                          return (
                                                              <div key={vid.id} className="flex items-center justify-between group p-1.5 rounded hover:bg-white transition-colors">
                                                                  <button 
                                                                      onClick={() => onSelectVideo(vid)}
                                                                      className="flex-1 flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 text-left truncate mr-2"
                                                                  >
                                                                      {vid.type === 'video' && <PlayCircleIcon className="h-4 w-4 shrink-0" />}
                                                                      {vid.type === 'pdf' && <DocumentTextIcon className="h-4 w-4 shrink-0" />}
                                                                      {vid.type === 'audio' && <SpeakerWaveIcon className="h-4 w-4 shrink-0" />}
                                                                      <span className="truncate">{vid.title}</span>
                                                                  </button>
                                                                  <button 
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        onToggleComplete(vidId);
                                                                    }}
                                                                    className={`shrink-0 h-5 w-5 rounded border flex items-center justify-center transition-colors ${isCompleted ? 'bg-green-500 border-green-500 text-white' : 'border-slate-300 text-transparent hover:border-slate-400'}`}
                                                                    title={isCompleted ? "Mark as incomplete" : "Mark as complete"}
                                                                  >
                                                                      <CheckIcon className="h-3.5 w-3.5" />
                                                                  </button>
                                                              </div>
                                                          );
                                                      })}
                                                  </div>
                                              </div>
                                          )})}
                                      </div>
                                  </div>
                              </div>
                          </div>
                      )})}
                  </div>
              )}
          </div>
      );
  }

  // --- VIEW: CATALOG ---
  if (activeTab === 'catalog') {
      return (
          <div className="p-8 max-w-7xl mx-auto animate-fade-in">
             <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-bold text-slate-900">Course Catalog</h2>
                <div className="flex gap-2">
                    <input type="text" placeholder="Search courses..." className="px-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                </div>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {availableCourses.length === 0 ? (
                    <div className="col-span-full text-center py-20 bg-white rounded-2xl border border-slate-200">
                         <p className="text-slate-500">No new courses available at the moment.</p>
                    </div>
                ) : (
                    availableCourses.map(course => (
                        <div key={course.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col">
                            <div className="h-48 overflow-hidden">
                                <img src={course.thumbnail} alt={course.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                            </div>
                            <div className="p-6 flex-1 flex flex-col">
                                <h3 className="font-bold text-xl text-slate-900 mb-3">{course.title}</h3>
                                <p className="text-sm text-slate-600 line-clamp-3 mb-6 flex-1 leading-relaxed">{course.description}</p>
                                <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-100">
                                    <span className="text-xs text-slate-500 font-semibold bg-slate-100 px-2.5 py-1 rounded-full">{course.units.length} Units</span>
                                    <button 
                                        onClick={() => onEnrollCourse(course.id)}
                                        className="text-sm bg-slate-900 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-blue-600 transition-colors shadow-sm"
                                    >
                                        Enroll Now
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
          </div>
      );
  }

  // --- VIEW: STUDENT TOOLS (AI Studio) ---
  if (activeTab === 'tools') {
      return (
        <div className="p-8 max-w-5xl mx-auto animate-fade-in">
            <h2 className="text-3xl font-bold text-slate-900 mb-8 flex items-center gap-3">
                <SparklesIcon className="h-8 w-8 text-indigo-600" /> Media Generator
            </h2>
            <p className="text-slate-600 mb-8 text-lg">Create custom audio learning materials from text or documents.</p>

            {toolSuccessMsg && (
                <div className="bg-green-100 border border-green-200 text-green-800 px-6 py-4 rounded-xl flex items-center gap-3 mb-8 shadow-sm animate-fade-in">
                    <CheckCircleIcon className="h-6 w-6" />
                    {toolSuccessMsg}
                    <button onClick={() => onChangeTab('library')} className="ml-auto text-sm underline font-semibold hover:text-green-900">Go to Library</button>
                </div>
            )}

             {toolErrorMsg && (
                <div className="bg-red-50 border border-red-200 text-red-800 px-6 py-4 rounded-xl flex items-center gap-3 mb-8 shadow-sm animate-fade-in">
                    <ExclamationTriangleIcon className="h-6 w-6" />
                    {toolErrorMsg}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Text to Audio Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                    <div className="flex items-center gap-3 mb-4">
                         <div className="bg-indigo-100 p-2 rounded-lg text-indigo-600">
                            <SpeakerWaveIcon className="h-6 w-6" />
                         </div>
                         <h3 className="text-xl font-bold text-slate-800">Text to Audio</h3>
                    </div>
                    <p className="text-sm text-slate-500 mb-4">
                        Paste study notes or summaries, and generate an audio lesson to listen to on the go.
                    </p>
                    <textarea 
                        value={aiText}
                        onChange={(e) => setAiText(e.target.value)}
                        placeholder="Paste text here..."
                        className="w-full h-40 p-3 border border-slate-200 rounded-lg mb-4 text-sm resize-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                        onClick={handleGenerateAudioFromText}
                        disabled={isGeneratingAudio || !aiText}
                        className="w-full py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-50 transition-all"
                    >
                        {isGeneratingAudio ? 'Generating...' : 'Generate Audio'}
                    </button>
                </div>

                {/* PDF to Audio Card */}
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
                     <div className="flex items-center gap-3 mb-4">
                         <div className="bg-pink-100 p-2 rounded-lg text-pink-600">
                            <DocumentArrowUpIcon className="h-6 w-6" />
                         </div>
                         <h3 className="text-xl font-bold text-slate-800">PDF to Audio</h3>
                    </div>
                    <p className="text-sm text-slate-500 mb-4">
                        Upload a PDF document. We'll extract the key content and convert it into an audiobook format.
                    </p>
                    
                    <div 
                        onClick={() => !isConvertingPdf && pdfInputRef.current?.click()}
                        className={`border-2 border-dashed border-slate-300 rounded-xl h-40 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition-colors ${isConvertingPdf ? 'opacity-50 cursor-default' : ''}`}
                    >
                         <input 
                            type="file" 
                            ref={pdfInputRef} 
                            className="hidden" 
                            accept="application/pdf"
                            onChange={handlePdfToAudio}
                        />
                         {isConvertingPdf ? (
                             <div className="text-center">
                                <ArrowPathIcon className="h-8 w-8 text-pink-500 animate-spin mx-auto mb-2" />
                                <span className="text-sm font-medium text-slate-600">Converting...</span>
                             </div>
                         ) : (
                            <>
                                <CloudArrowUpIcon className="h-8 w-8 text-slate-400 mb-2" />
                                <span className="text-sm font-medium text-slate-600">Click to upload PDF</span>
                            </>
                         )}
                    </div>
                </div>
            </div>
        </div>
      );
  }

  // --- VIEW: ADMIN ---
  if (activeTab === 'admin' && userRole === UserRole.ADMIN) {
      return (
          <div className="p-8 max-w-7xl mx-auto space-y-10 animate-fade-in">
              <h2 className="text-3xl font-bold text-slate-900">Admin Console</h2>
              <AdminTools 
                    users={users} 
                    courses={courses}
                    videos={videos}
                    onAdmitUser={onAdmitUser}
                    onCreateCourse={onCreateCourse}
                    onUpdateCourse={onUpdateCourse}
                    onAddContent={onAddContent}
                    onUploadFiles={onUploadFiles}
                />
                
                 {/* Upload Area for Admins */}
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
                    <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                        <CloudArrowUpIcon className="h-5 w-5 text-blue-600" /> Bulk Content Upload
                    </h3>
                    <div 
                        className={`border-2 border-dashed rounded-xl p-12 transition-all text-center cursor-pointer relative overflow-hidden
                            ${isUploading ? 'border-blue-200 bg-blue-50 cursor-default' : 
                            isDragOver ? 'border-blue-500 bg-blue-50 scale-[1.01] shadow-md' : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50 hover:shadow-sm'
                            }`}
                        onDragOver={!isUploading ? handleDragOver : undefined}
                        onDragLeave={!isUploading ? handleDragLeave : undefined}
                        onDrop={!isUploading ? handleDrop : undefined}
                        onClick={() => !isUploading && fileInputRef.current?.click()}
                    >
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            className="hidden" 
                            accept="video/*,application/pdf"
                            multiple
                            onChange={handleFileSelect}
                        />

                        {isUploading ? (
                            <div className="max-w-md mx-auto py-4 relative z-10">
                                <div className="flex items-center justify-center mb-4">
                                    <div className="bg-blue-100 p-3 rounded-full animate-pulse">
                                        <ArrowPathIcon className="h-8 w-8 text-blue-600 animate-spin" />
                                    </div>
                                </div>
                                <div className="flex justify-between text-sm font-medium text-blue-900 mb-2">
                                    <span>{uploadStep}</span>
                                    <span>{progress}%</span>
                                </div>
                                <div className="w-full bg-blue-200 rounded-full h-2.5 overflow-hidden">
                                    <div 
                                        className="bg-blue-600 h-2.5 rounded-full transition-all duration-500 ease-out" 
                                        style={{ width: `${progress}%` }}
                                    ></div>
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center">
                                <div className="h-20 w-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-6 border border-blue-100 shadow-sm relative">
                                    <DocumentDuplicateIcon className="h-8 w-8 absolute top-4 right-4 opacity-50" />
                                    <CloudArrowUpIcon className="h-10 w-10 z-10" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-900">Drag & Drop Videos or PDFs</h3>
                                <p className="text-slate-500 text-sm mt-3 max-w-sm leading-relaxed">
                                    Upload multiple course materials at once. <br/>Supported formats: MP4, WebM, PDF.
                                </p>
                                <button className="mt-6 px-6 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
                                    Select Files
                                </button>
                            </div>
                        )}
                    </div>
                </div>
          </div>
      );
  }

  // --- VIEW: LIBRARY (Default/Fallback) ---
  return (
      <div className="p-8 max-w-7xl mx-auto animate-fade-in">
        <h2 className="text-3xl font-bold text-slate-900 mb-8">Resource Library</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {videos.map((video) => (
            <div 
                key={video.id}
                onClick={() => onSelectVideo(video)}
                className="group bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-xl hover:shadow-blue-900/5 transition-all duration-300 cursor-pointer flex flex-col h-full transform hover:-translate-y-1"
            >
                <div className="relative aspect-video bg-slate-900 overflow-hidden flex items-center justify-center">
                    {video.type === 'video' ? (
                        <>
                            <img 
                                src={video.thumbnail} 
                                alt={video.title}
                                className="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-60"></div>
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 backdrop-blur-[2px] bg-black/20">
                                <div className="w-14 h-14 bg-white/95 rounded-full flex items-center justify-center shadow-lg transform scale-75 group-hover:scale-100 transition-transform duration-300">
                                    <PlayCircleIcon className="h-9 w-9 text-blue-600 ml-1" />
                                </div>
                            </div>
                            <span className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-sm text-white text-xs font-medium px-2 py-1 rounded-md font-mono">
                                {Math.floor(video.duration / 60)}:{(video.duration % 60).toFixed(0).padStart(2, '0')}
                            </span>
                        </>
                    ) : video.type === 'pdf' ? (
                        <div className="w-full h-full bg-slate-100 flex items-center justify-center relative group-hover:bg-slate-200 transition-colors">
                            <DocumentTextIcon className="h-16 w-16 text-slate-400 group-hover:text-red-400 transition-colors" />
                            <span className="absolute bottom-3 right-3 bg-slate-800/70 text-white text-xs font-medium px-2 py-1 rounded-md font-mono">PDF</span>
                        </div>
                    ) : (
                        <div className="w-full h-full bg-slate-100 flex items-center justify-center relative group-hover:bg-slate-200 transition-colors">
                            <SpeakerWaveIcon className="h-16 w-16 text-slate-400 group-hover:text-indigo-500 transition-colors" />
                            <span className="absolute bottom-3 right-3 bg-slate-800/70 text-white text-xs font-medium px-2 py-1 rounded-md font-mono">AUDIO</span>
                        </div>
                    )}
                </div>
                
                <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-start justify-between mb-2 gap-2">
                            <h3 className="font-bold text-slate-900 line-clamp-2 group-hover:text-blue-600 transition-colors text-lg">
                            {video.title}
                        </h3>
                        {video.type === 'pdf' && <span className="shrink-0 px-2 py-0.5 bg-red-50 text-red-600 text-[10px] uppercase font-bold rounded border border-red-100">PDF</span>}
                        {video.type === 'audio' && <span className="shrink-0 px-2 py-0.5 bg-indigo-50 text-indigo-600 text-[10px] uppercase font-bold rounded border border-indigo-100">AUDIO</span>}
                    </div>
                    
                    <p className="text-slate-500 text-sm mb-4 line-clamp-2 flex-1 leading-relaxed">
                        {video.description || "No description available."}
                    </p>
                    
                    <div className="flex items-center justify-between text-xs text-slate-400 pt-4 border-t border-slate-100 mt-auto">
                        <div className="flex items-center gap-1.5">
                            <ClockIcon className="h-4 w-4" />
                            <span>{new Date(video.uploadedAt).toLocaleDateString()}</span>
                        </div>
                    </div>
                </div>
            </div>
            ))}
        </div>
      </div>
  );
};

export default Dashboard;
