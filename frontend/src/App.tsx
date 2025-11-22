
import React, { useState, useMemo, useEffect } from 'react';
import { Language, Note, UserRole, VideoData, User, ViewState, TranscriptSegment, MediaType, Course, DashboardTab } from './types';
import { MOCK_VIDEO, TRANSLATIONS, MOCK_COURSES, PENDING_USERS } from './constants';
import VideoPlayer from './components/VideoPlayer';
import TranscriptViewer from './components/TranscriptViewer';
import NotesPanel from './components/NotesPanel';
import AITutor from './components/AITutor';
import QuizPanel from './components/QuizPanel';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Settings from './components/Settings';
import { 
    VideoCameraIcon, 
    BookOpenIcon, 
    Cog6ToothIcon, 
    ArrowLeftIcon, 
    ArrowDownTrayIcon, 
    PowerIcon,
    LanguageIcon,
    ExclamationTriangleIcon,
    HomeIcon,
    ClipboardDocumentListIcon,
    RectangleStackIcon,
    SparklesIcon
} from '@heroicons/react/24/outline';

function App() {
  // --- PERSISTENT STATE INITIALIZATION ---
  // Using v2 key to ensure default Admin user is loaded for this update
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('edustream_users_v2');
    return saved ? JSON.parse(saved) : PENDING_USERS;
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('edustream_current_user_v2');
    return saved ? JSON.parse(saved) : null;
  });

  const [view, setView] = useState<ViewState>(() => {
     return localStorage.getItem('edustream_current_user_v2') ? 'DASHBOARD' : 'LOGIN';
  });

  const [dashboardTab, setDashboardTab] = useState<DashboardTab>('home');
  const [authError, setAuthError] = useState<string | null>(null);
  
  // Data Stores
  const [courses, setCourses] = useState<Course[]>(MOCK_COURSES);
  const [videos, setVideos] = useState<VideoData[]>([{...MOCK_VIDEO, type: 'video'}]);

  const [language, setLanguage] = useState<Language>(Language.EN);
  const [currentTime, setCurrentTime] = useState(0);
  const [seekRequest, setSeekRequest] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'transcript' | 'notes' | 'ai' | 'quiz'>('transcript');
  const [notes, setNotes] = useState<Note[]>([]);
  
  const [currentVideoId, setCurrentVideoId] = useState<string | null>(null);

  // --- PERSISTENCE EFFECTS ---
  useEffect(() => {
    localStorage.setItem('edustream_users_v2', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('edustream_current_user_v2', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('edustream_current_user_v2');
    }
  }, [currentUser]);

  const t = TRANSLATIONS[language];
  const activeVideo = useMemo(() => videos.find(v => v.id === currentVideoId) || videos[0], [videos, currentVideoId]);
  const transcript = activeVideo.transcripts[language] || activeVideo.transcripts[Language.EN] || [];

  // Determine which course the active video belongs to (for AI context)
  const activeCourse = useMemo(() => {
    if (!currentVideoId) return undefined;
    return courses.find(c => c.units.some(u => u.videoIds.includes(currentVideoId)));
  }, [courses, currentVideoId]);

  // --- AUTH HANDLERS ---
  const handleSignIn = (email: string, password: string) => {
    setAuthError(null);
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (user) {
      if (user.password === password) {
        setCurrentUser(user);
        setDashboardTab(user.role === UserRole.ADMIN ? 'admin' : 'home');
        setView('DASHBOARD');
      } else {
        setAuthError("Incorrect password.");
      }
    } else {
      setAuthError("Account not found. Please sign up.");
    }
  };

  const handleSignUp = (email: string, password: string, name: string, role: UserRole) => {
    setAuthError(null);
    const existingUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (existingUser) {
      setAuthError("An account with this email already exists.");
      return;
    }

    const newUser: User = {
      id: Date.now().toString(),
      name,
      email,
      password,
      role,
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0D8ABC&color=fff`,
      status: role === UserRole.STUDENT ? 'PENDING' : 'ACTIVE', 
      enrolledCourseIds: [],
      completedContentIds: []
    };

    setUsers(prev => [...prev, newUser]);
    setCurrentUser(newUser);
    setDashboardTab(role === UserRole.ADMIN ? 'admin' : 'home');
    setView('DASHBOARD');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setView('LOGIN');
    setCurrentVideoId(null);
    setAuthError(null);
  };

  const handleUpdateProfile = (name: string) => {
    if (currentUser) {
      setCurrentUser({ ...currentUser, name });
    }
  };

  // --- ADMIN ACTIONS ---
  const handleAdmitUser = (userId: string) => {
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, status: 'ACTIVE' } : u));
  };

  const handleCreateCourse = (newCourse: Course) => {
      setCourses(prev => [...prev, newCourse]);
  };

  const handleUpdateCourse = (updatedCourse: Course) => {
      setCourses(prev => prev.map(c => c.id === updatedCourse.id ? updatedCourse : c));
  };

  const handleAddContent = (content: VideoData) => {
      setVideos(prev => [content, ...prev]);
  };

  // --- STUDENT ACTIONS ---
  const handleEnrollCourse = (courseId: string) => {
      if (!currentUser) return;
      const updatedUser = { 
          ...currentUser, 
          enrolledCourseIds: [...currentUser.enrolledCourseIds, courseId] 
      };
      setCurrentUser(updatedUser);
      setUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
  };

  const handleToggleComplete = (contentId: string) => {
    if (!currentUser) return;
    
    let newCompletedIds = [...currentUser.completedContentIds];
    if (newCompletedIds.includes(contentId)) {
      newCompletedIds = newCompletedIds.filter(id => id !== contentId);
    } else {
      newCompletedIds.push(contentId);
    }

    const updatedUser = { ...currentUser, completedContentIds: newCompletedIds };
    setCurrentUser(updatedUser);
    setUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
  };

  const handleNavClick = (tab: DashboardTab) => {
      setDashboardTab(tab);
      setView('DASHBOARD');
  };

  // --- VIDEO HANDLERS ---
  const handleSelectVideo = (video: VideoData) => {
    setCurrentVideoId(video.id);
    setCurrentTime(0);
    setNotes([]);
    setView('PLAYER');
  };

  const handleUploadFiles = async (files: File[]) => {
    // Simulate processing delay per file count
    await new Promise(resolve => setTimeout(resolve, 1500 * Math.min(files.length, 3)));

    const newVideos: VideoData[] = [];

    for (const file of files) {
        const url = URL.createObjectURL(file);
        const isVideo = file.type.startsWith('video/');
        const isPdf = file.type === 'application/pdf';
        let duration = 0;

        if (isVideo) {
            const videoElement = document.createElement('video');
            videoElement.src = url;
            await new Promise((resolve) => {
                videoElement.onloadedmetadata = () => resolve(true);
                setTimeout(() => resolve(true), 1000);
            });
            duration = videoElement.duration;
        } else {
            duration = 300; // Default mock duration for PDF reading time
        }

        // Create specific mock transcript based on type
        let mockTranscript: TranscriptSegment[] = [];
        
        if (isPdf) {
            mockTranscript = [
                { id: '1', startTime: 0, endTime: 30, text: "PDF Document Structure: Abstract and Executive Summary." },
                { id: '2', startTime: 30, endTime: 60, text: "Page 1: Introduction to the core concepts and methodology." },
                { id: '3', startTime: 60, endTime: 120, text: "Page 2-3: Detailed analysis of data and key findings." },
                { id: '4', startTime: 120, endTime: 180, text: "Page 4: Discussion of results and implications." },
                { id: '5', startTime: 180, endTime: 240, text: "Page 5: Recommendations for future work and conclusion." },
                { id: '6', startTime: 240, endTime: 300, text: "References and Citations." },
            ];
        } else {
            mockTranscript = [
                { id: '1', startTime: 0, endTime: 5, text: "Starting playback of the uploaded content." },
                { id: '2', startTime: 5, endTime: 10, text: "This is an auto-generated transcript for your video." },
                { id: '3', startTime: 10, endTime: 20, text: "The AI system analyzes the content to generate this text." },
                { id: '4', startTime: 20, endTime: 30, text: "You can now use search, notes, and the AI tutor with this content." },
            ];
        }

        const newVideo: VideoData = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            title: file.name.replace(/\.[^/.]+$/, ""),
            description: `Uploaded by ${currentUser?.name}. ${isPdf ? 'PDF Document' : 'Video File'}.`,
            url: url,
            thumbnail: isPdf ? 'https://placehold.co/600x400/e2e8f0/475569?text=PDF+Document' : 'https://picsum.photos/800/450?grayscale',
            duration: duration || 180,
            uploadedAt: new Date().toISOString(),
            type: isPdf ? 'pdf' : (isVideo ? 'video' : 'audio'),
            transcripts: {
                [Language.EN]: mockTranscript,
                [Language.ES]: [],
                [Language.FR]: []
            }
        };
        
        newVideos.push(newVideo);
    }

    setVideos(prev => [...newVideos, ...prev]);
  };

  const handleDownloadVideo = () => {
    if (!activeVideo) return;
    const link = document.createElement('a');
    link.href = activeVideo.url;
    link.download = activeVideo.title;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- NOTE HANDLERS ---
  const handleAddNote = (content: string, time: number) => {
    if (!currentUser) return;
    const newNote: Note = {
      id: Date.now().toString(),
      userId: currentUser.id,
      timestamp: time,
      content,
      createdAt: new Date().toISOString()
    };
    setNotes([...notes, newNote]);
  };

  const handleEditNote = (id: string, newContent: string) => {
    setNotes(prevNotes => prevNotes.map(note => 
        note.id === id ? { ...note, content: newContent } : note
    ));
  };

  const handleDeleteNote = (id: string) => {
    setNotes(notes.filter(n => n.id !== id));
  };

  const handleSeek = (time: number) => {
    setSeekRequest(time);
    setTimeout(() => setSeekRequest(null), 100);
  };

  // --- RENDER HELPERS ---
  if (view === 'LOGIN') {
    return (
      <Login 
        onSignIn={handleSignIn} 
        onSignUp={handleSignUp}
        authError={authError}
        onClearError={() => setAuthError(null)}
      />
    );
  }

  if (currentUser?.status === 'PENDING' && currentUser.role === UserRole.STUDENT) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-100">
            <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md text-center animate-fade-in">
                <div className="w-16 h-16 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ExclamationTriangleIcon className="h-8 w-8" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 mb-2">Admission Pending</h2>
                <p className="text-slate-600 mb-6">
                    Your account has been created but is awaiting administrator approval. Please check back later.
                </p>
                <button onClick={handleLogout} className="text-blue-600 hover:underline">Back to Login</button>
            </div>
        </div>
      );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row font-sans">
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-slate-900 text-slate-300 flex flex-col flex-shrink-0 transition-all z-20 shadow-xl">
        <div className="p-6 border-b border-slate-800 flex items-center gap-3 cursor-pointer" onClick={() => handleNavClick('home')}>
            <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-blue-900/20">
              <span className="text-lg font-bold text-white">E</span>
            </div>
            <span className="text-lg font-bold text-white tracking-tight">EduStream</span>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {currentUser?.role === UserRole.STUDENT ? (
            <>
              <button 
                onClick={() => handleNavClick('home')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${dashboardTab === 'home' ? 'bg-blue-600 text-white shadow-md shadow-blue-900/20' : 'hover:bg-slate-800 hover:text-white'}`}
              >
                <HomeIcon className="h-5 w-5" />
                Home
              </button>
              <button 
                onClick={() => handleNavClick('assignments')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${dashboardTab === 'assignments' ? 'bg-blue-600 text-white shadow-md shadow-blue-900/20' : 'hover:bg-slate-800 hover:text-white'}`}
              >
                <ClipboardDocumentListIcon className="h-5 w-5" />
                Dashboard
              </button>
              <button 
                onClick={() => handleNavClick('my-courses')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${dashboardTab === 'my-courses' ? 'bg-blue-600 text-white shadow-md shadow-blue-900/20' : 'hover:bg-slate-800 hover:text-white'}`}
              >
                <BookOpenIcon className="h-5 w-5" />
                My Courses
              </button>
               <button 
                onClick={() => handleNavClick('catalog')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${dashboardTab === 'catalog' ? 'bg-blue-600 text-white shadow-md shadow-blue-900/20' : 'hover:bg-slate-800 hover:text-white'}`}
              >
                <RectangleStackIcon className="h-5 w-5" />
                Browse
              </button>
              <button 
                onClick={() => handleNavClick('library')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${dashboardTab === 'library' ? 'bg-blue-600 text-white shadow-md shadow-blue-900/20' : 'hover:bg-slate-800 hover:text-white'}`}
              >
                <VideoCameraIcon className="h-5 w-5" />
                Video Library
              </button>
              <button 
                onClick={() => handleNavClick('tools')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${dashboardTab === 'tools' ? 'bg-blue-600 text-white shadow-md shadow-blue-900/20' : 'hover:bg-slate-800 hover:text-white'}`}
              >
                <SparklesIcon className="h-5 w-5" />
                Media Generator
              </button>
            </>
          ) : (
             <>
               <button 
                onClick={() => handleNavClick('admin')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${dashboardTab === 'admin' ? 'bg-blue-600 text-white shadow-md shadow-blue-900/20' : 'hover:bg-slate-800 hover:text-white'}`}
              >
                <BookOpenIcon className="h-5 w-5" />
                Admin Console
              </button>
              <button 
                onClick={() => handleNavClick('library')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${dashboardTab === 'library' ? 'bg-blue-600 text-white shadow-md shadow-blue-900/20' : 'hover:bg-slate-800 hover:text-white'}`}
              >
                <RectangleStackIcon className="h-5 w-5" />
                Video Library
              </button>
             </>
          )}

          {currentUser?.role === UserRole.ADMIN && (
            <button 
                onClick={() => setView('SETTINGS')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${view === 'SETTINGS' ? 'bg-blue-600 text-white shadow-md shadow-blue-900/20' : 'hover:bg-slate-800 hover:text-white'}`}
            >
              <Cog6ToothIcon className="h-5 w-5" />
              {t.nav_settings}
            </button>
          )}
        </nav>

        <div className="p-4 border-t border-slate-800 bg-slate-900">
           <div className="flex items-center gap-3 mb-6 px-2">
              <img src={currentUser?.avatar} alt="User" className="w-10 h-10 rounded-full ring-2 ring-slate-700 object-cover" />
              <div className="overflow-hidden">
                <p className="text-sm font-semibold text-white truncate">{currentUser?.name}</p>
                <p className="text-xs text-slate-500 capitalize">{currentUser?.role.toLowerCase()}</p>
              </div>
           </div>

           <div className="space-y-3">
             <div className="flex items-center justify-between bg-slate-800 rounded-lg p-2 px-3">
                <div className="flex items-center gap-2 text-slate-400">
                  <LanguageIcon className="h-4 w-4" />
                  <span className="text-xs">{t.label_language}</span>
                </div>
                <select 
                  value={language} 
                  onChange={(e) => setLanguage(e.target.value as Language)}
                  className="bg-transparent text-xs text-white focus:outline-none cursor-pointer w-20 text-right"
                >
                  <option value={Language.EN}>English</option>
                  <option value={Language.ES}>Español</option>
                  <option value={Language.FR}>Français</option>
                </select>
             </div>

             <button 
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 py-2 text-xs text-red-400 hover:bg-red-900/20 rounded-lg transition-colors"
             >
                <PowerIcon className="h-3.5 w-3.5" />
                Sign Out
             </button>
           </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* Mobile Header */}
        <div className="md:hidden bg-white p-4 border-b flex justify-between items-center z-10 sticky top-0">
           <span className="font-bold text-slate-900 flex items-center gap-2">
             <div className="w-6 h-6 bg-blue-600 rounded text-white flex items-center justify-center text-xs">E</div>
             EduStream
           </span>
           <button onClick={() => setView(view === 'DASHBOARD' ? 'PLAYER' : 'DASHBOARD')} className="text-blue-600 text-sm font-medium">
             {view === 'DASHBOARD' ? 'Back to Player' : 'Dashboard'}
           </button>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-hide bg-slate-100 relative">
            {view === 'DASHBOARD' ? (
                <Dashboard 
                    activeTab={dashboardTab}
                    videos={videos} 
                    courses={courses}
                    enrolledCourseIds={currentUser?.enrolledCourseIds || []}
                    completedContentIds={currentUser?.completedContentIds || []}
                    userRole={currentUser?.role || UserRole.STUDENT} 
                    userName={currentUser?.name || 'User'}
                    users={users}
                    onSelectVideo={handleSelectVideo}
                    onUploadFiles={handleUploadFiles}
                    onEnrollCourse={handleEnrollCourse}
                    onAdmitUser={handleAdmitUser}
                    onCreateCourse={handleCreateCourse}
                    onUpdateCourse={handleUpdateCourse}
                    onAddContent={handleAddContent}
                    onChangeTab={setDashboardTab}
                    onToggleComplete={handleToggleComplete}
                />
            ) : view === 'SETTINGS' && currentUser ? (
                <div className="animate-fade-in">
                    <Settings 
                        user={currentUser} 
                        onUpdateProfile={handleUpdateProfile}
                        currentLanguage={language}
                        onUpdateLanguage={setLanguage}
                    />
                </div>
            ) : (
                <div className="p-4 md:p-8 max-w-[1600px] mx-auto animate-fade-in">
                    <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-start gap-4">
                            <button 
                                onClick={() => setView('DASHBOARD')}
                                className="mt-1 p-2 hover:bg-white rounded-full transition-colors text-slate-500 hover:shadow-sm"
                            >
                                <ArrowLeftIcon className="h-6 w-6" />
                            </button>
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900 leading-tight">{activeVideo.title}</h2>
                                <div className="flex items-center gap-4 text-sm text-slate-500 mt-1">
                                    <span className="bg-slate-200 px-2 py-0.5 rounded text-xs font-medium text-slate-700 uppercase">{activeVideo.type}</span>
                                    <span>{activeVideo.type === 'video' ? Math.floor(activeVideo.duration / 60) + ' min' : activeVideo.type === 'audio' ? 'Audio Lesson' : 'Document'}</span>
                                    <span>•</span>
                                    <span>{activeVideo.description}</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-3">
                             <button 
                                onClick={handleDownloadVideo}
                                className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium shadow-sm hover:shadow-md"
                             >
                                <ArrowDownTrayIcon className="h-4 w-4" />
                                Download Content
                             </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 h-[calc(100vh-180px)] min-h-[600px]">
                        {/* Left Column: Video */}
                        <div className="xl:col-span-2 flex flex-col h-full gap-4">
                            <VideoPlayer 
                                video={activeVideo} 
                                onTimeUpdate={setCurrentTime} 
                                seekTo={seekRequest} 
                            />
                             <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex-1 overflow-y-auto">
                                <h3 className="font-semibold text-lg mb-2 text-slate-800">About this content</h3>
                                <p className="text-slate-600 leading-relaxed text-sm">
                                    {activeVideo.description || "No description provided for this content."}
                                </p>
                            </div>
                        </div>

                        {/* Right Column: Tools */}
                        <div className="flex flex-col h-full bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                            <div className="flex border-b border-slate-200">
                                <button
                                    onClick={() => setActiveTab('transcript')}
                                    className={`flex-1 py-4 text-sm font-medium border-b-2 transition-all ${activeTab === 'transcript' ? 'border-blue-600 text-blue-600 bg-blue-50/30' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}
                                >
                                    {t.tab_transcript}
                                </button>
                                <button
                                    onClick={() => setActiveTab('notes')}
                                    className={`flex-1 py-4 text-sm font-medium border-b-2 transition-all ${activeTab === 'notes' ? 'border-blue-600 text-blue-600 bg-blue-50/30' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}
                                >
                                    {t.tab_notes}
                                </button>
                                <button
                                    onClick={() => setActiveTab('ai')}
                                    className={`flex-1 py-4 text-sm font-medium border-b-2 transition-all ${activeTab === 'ai' ? 'border-indigo-600 text-indigo-600 bg-indigo-50/30' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}
                                >
                                    {t.tab_ai_tutor}
                                </button>
                                <button
                                    onClick={() => setActiveTab('quiz')}
                                    className={`flex-1 py-4 text-sm font-medium border-b-2 transition-all ${activeTab === 'quiz' ? 'border-purple-600 text-purple-600 bg-purple-50/30' : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50'}`}
                                >
                                    {t.tab_quiz}
                                </button>
                            </div>

                            <div className="flex-1 relative overflow-hidden">
                                {activeTab === 'transcript' && (
                                    <div className="absolute inset-0 animate-fade-in">
                                        <TranscriptViewer 
                                            segments={transcript} 
                                            currentTime={currentTime} 
                                            onSeek={handleSeek}
                                            searchPlaceholder={t.placeholder_search}
                                        />
                                    </div>
                                )}
                                {activeTab === 'notes' && (
                                    <div className="absolute inset-0 animate-fade-in">
                                        <NotesPanel 
                                            notes={notes}
                                            currentTime={currentTime}
                                            onAddNote={handleAddNote}
                                            onDeleteNote={handleDeleteNote}
                                            onEditNote={handleEditNote}
                                            onSeek={handleSeek}
                                            translations={t}
                                        />
                                    </div>
                                )}
                                {activeTab === 'ai' && (
                                    <div className="absolute inset-0 animate-fade-in">
                                        <AITutor 
                                            transcript={transcript}
                                            translations={t}
                                            currentCourse={activeCourse}
                                            allVideos={videos}
                                        />
                                    </div>
                                )}
                                {activeTab === 'quiz' && (
                                    <div className="absolute inset-0 animate-fade-in">
                                        <QuizPanel 
                                            transcript={transcript}
                                            translations={t}
                                        />
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
      </main>
    </div>
  );
}

export default App;
