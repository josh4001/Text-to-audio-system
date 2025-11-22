
import React, { useState } from 'react';
import { User, Course, VideoData, Unit } from '../types';
import { generateAudioBlobFromText } from '../services/geminiService';
import { 
    CheckIcon, 
    PlusIcon, 
    UserPlusIcon, 
    SparklesIcon, 
    SpeakerWaveIcon, 
    PencilSquareIcon, 
    LinkIcon, 
    FilmIcon,
    ChevronLeftIcon,
    TrashIcon,
    ArrowUpTrayIcon,
    ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

interface AdminToolsProps {
    users: User[];
    courses: Course[];
    videos: VideoData[];
    onAdmitUser: (userId: string) => void;
    onCreateCourse: (course: Course) => void;
    onUpdateCourse: (course: Course) => void;
    onAddContent: (video: VideoData) => void;
    onUploadFiles: (files: File[]) => Promise<void>;
}

const AdminTools: React.FC<AdminToolsProps> = ({ 
    users, 
    courses, 
    videos, 
    onAdmitUser, 
    onCreateCourse,
    onUpdateCourse,
    onAddContent,
    onUploadFiles
}) => {
    const [activeTab, setActiveTab] = useState<'admissions' | 'courses' | 'ai-content'>('admissions');
    const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
    
    // AI Content State
    const [aiText, setAiText] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [generateSuccess, setGenerateSuccess] = useState(false);
    const [generateError, setGenerateError] = useState<string | null>(null);

    // Upload State
    const fileInputRef = React.useRef<HTMLInputElement>(null);
    const [isUploading, setIsUploading] = useState(false);

    // Course Creation State
    const [newCourseTitle, setNewCourseTitle] = useState('');
    const [newCourseDesc, setNewCourseDesc] = useState('');

    // Unit Editing State
    const [newUnitTitle, setNewUnitTitle] = useState('');

    // Video Adding State (within a unit)
    const [addingVideoToUnitId, setAddingVideoToUnitId] = useState<string | null>(null);
    const [addVideoMode, setAddVideoMode] = useState<'library' | 'url'>('library');
    const [selectedVideoId, setSelectedVideoId] = useState<string>('');
    const [externalUrl, setExternalUrl] = useState('');
    const [externalTitle, setExternalTitle] = useState('');

    const pendingUsers = users.filter(u => u.status === 'PENDING');
    const selectedCourse = courses.find(c => c.id === selectedCourseId);

    // --- HELPERS ---
    const getYoutubeId = (url: string) => {
        const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
        const match = url.match(regExp);
        return (match && match[2].length === 11) ? match[2] : null;
    };

    // --- HANDLERS ---
    const handleUploadClick = () => {
        fileInputRef.current?.click();
    }

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setIsUploading(true);
            await onUploadFiles(Array.from(e.target.files));
            setIsUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
            alert("Files uploaded successfully!");
        }
    }

    const handleGenerateContent = async () => {
        if (!aiText) return;
        setIsGenerating(true);
        setGenerateSuccess(false);
        setGenerateError(null);
        
        // Check if key is configured roughly (optional frontend check)
        if (!import.meta.env.VITE_API_KEY) {
             setGenerateError("API Key is missing from configuration. Check your .env file.");
             setIsGenerating(false);
             return;
        }

        try {
            // 1. Generate Audio Blob
            const audioBlob = await generateAudioBlobFromText(aiText);
            
            if (audioBlob) {
                const url = URL.createObjectURL(audioBlob);
                
                // 2. Create Mock Transcript
                const segments = [{
                    id: '1',
                    startTime: 0,
                    endTime: 10, 
                    text: aiText
                }];

                // 3. Create VideoData object
                const newContent: VideoData = {
                    id: Date.now().toString(),
                    title: "AI Lesson: " + (aiText.length > 20 ? aiText.substring(0, 20) + "..." : aiText),
                    description: "Audio generated from text input.",
                    url: url,
                    thumbnail: "https://placehold.co/600x400/4f46e5/ffffff?text=AI+Audio+Lesson",
                    duration: 30, // Mock
                    transcripts: { en: segments, es: [], fr: [] },
                    uploadedAt: new Date().toISOString(),
                    type: 'audio'
                };

                onAddContent(newContent);
                setAiText('');
                setGenerateSuccess(true);
                setTimeout(() => setGenerateSuccess(false), 3000);
            } else {
                setGenerateError("Failed to generate audio. The API Key may be invalid or the service is unavailable.");
            }
        } catch (error) {
            console.error(error);
            setGenerateError("An unexpected error occurred. Check the console.");
        }
        setIsGenerating(false);
    };

    const handleCreateCourse = () => {
        if (!newCourseTitle) return;
        
        const newCourse: Course = {
            id: Date.now().toString(),
            title: newCourseTitle,
            description: newCourseDesc,
            thumbnail: "https://picsum.photos/seed/" + Date.now() + "/600/400",
            units: []
        };

        onCreateCourse(newCourse);
        setNewCourseTitle('');
        setNewCourseDesc('');
        alert(`Course "${newCourseTitle}" created!`);
    };

    const handleAddUnit = () => {
        if (!selectedCourse || !newUnitTitle) return;
        
        const newUnit: Unit = {
            id: 'u-' + Date.now(),
            title: newUnitTitle,
            videoIds: []
        };

        const updatedCourse = {
            ...selectedCourse,
            units: [...selectedCourse.units, newUnit]
        };

        onUpdateCourse(updatedCourse);
        setNewUnitTitle('');
    };

    const handleAddVideoToUnit = (unitId: string) => {
        if (!selectedCourse) return;
        let videoIdToAdd = selectedVideoId;

        if (addVideoMode === 'url') {
            if (!externalUrl || !externalTitle) return;
            
            // Check if YouTube for thumbnail
            const ytId = getYoutubeId(externalUrl);
            const thumb = ytId 
                ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` 
                : "https://placehold.co/600x400?text=External+Link";

            const newExternalVideo: VideoData = {
                id: 'ext-' + Date.now(),
                title: externalTitle,
                description: "External resource imported via URL.",
                url: externalUrl,
                thumbnail: thumb,
                duration: 0, // Unknown for external
                uploadedAt: new Date().toISOString(),
                type: 'video',
                transcripts: { en: [{id:'1', startTime:0, endTime:5, text: `Content from external link: ${externalUrl}`}], es: [], fr: [] }
            };

            onAddContent(newExternalVideo);
            videoIdToAdd = newExternalVideo.id;
            setExternalUrl('');
            setExternalTitle('');
        }

        if (!videoIdToAdd) return;

        const updatedUnits = selectedCourse.units.map(u => {
            if (u.id === unitId) {
                return { ...u, videoIds: [...u.videoIds, videoIdToAdd] };
            }
            return u;
        });

        onUpdateCourse({ ...selectedCourse, units: updatedUnits });
        setAddingVideoToUnitId(null);
        setSelectedVideoId('');
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="flex border-b border-slate-200 bg-slate-50 items-center justify-between pr-4">
                <div className="flex">
                    <button 
                        onClick={() => setActiveTab('admissions')}
                        className={`px-6 py-3 text-sm font-medium ${activeTab === 'admissions' ? 'text-blue-600 border-b-2 border-blue-600 bg-white' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Admissions <span className="ml-2 bg-red-100 text-red-600 py-0.5 px-2 rounded-full text-xs">{pendingUsers.length}</span>
                    </button>
                    <button 
                        onClick={() => setActiveTab('courses')}
                        className={`px-6 py-3 text-sm font-medium ${activeTab === 'courses' ? 'text-blue-600 border-b-2 border-blue-600 bg-white' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Course Manager
                    </button>
                    <button 
                        onClick={() => setActiveTab('ai-content')}
                        className={`px-6 py-3 text-sm font-medium ${activeTab === 'ai-content' ? 'text-indigo-600 border-b-2 border-indigo-600 bg-white' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        Text-to-Media Generator
                    </button>
                </div>
                
                <div>
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept="video/*,application/pdf"
                        multiple
                        onChange={handleFileChange}
                    />
                    <button 
                        onClick={handleUploadClick}
                        disabled={isUploading}
                        className="flex items-center gap-2 px-4 py-1.5 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors shadow-sm"
                    >
                        {isUploading ? (
                            <span className="animate-pulse">Uploading...</span>
                        ) : (
                            <>
                                <ArrowUpTrayIcon className="h-4 w-4" /> Upload Files
                            </>
                        )}
                    </button>
                </div>
            </div>

            <div className="p-6 min-h-[400px]">
                {/* --- TAB: ADMISSIONS --- */}
                {activeTab === 'admissions' && (
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                            <UserPlusIcon className="h-5 w-5" /> Pending Applications
                        </h3>
                        {pendingUsers.length === 0 ? (
                            <p className="text-slate-500 text-sm">No pending admissions.</p>
                        ) : (
                            <div className="divide-y divide-slate-100 border border-slate-100 rounded-lg">
                                {pendingUsers.map(user => (
                                    <div key={user.id} className="p-4 flex items-center justify-between bg-white">
                                        <div className="flex items-center gap-3">
                                            <img src={user.avatar} className="w-10 h-10 rounded-full" alt="" />
                                            <div>
                                                <p className="font-medium text-slate-900">{user.name}</p>
                                                <p className="text-xs text-slate-500">Student Applicant</p>
                                            </div>
                                        </div>
                                        <button 
                                            onClick={() => onAdmitUser(user.id)}
                                            className="flex items-center gap-1 px-3 py-1.5 bg-green-100 text-green-700 text-xs font-semibold rounded-lg hover:bg-green-200 transition-colors"
                                        >
                                            <CheckIcon className="h-3 w-3" /> Approve
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* --- TAB: COURSE MANAGER --- */}
                {activeTab === 'courses' && (
                    <div className="space-y-6">
                        {!selectedCourse ? (
                            // List View
                            <>
                                <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                                    <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wide mb-4">Create New Course</h4>
                                    <div className="grid grid-cols-1 gap-4">
                                        <input 
                                            type="text" 
                                            placeholder="Course Title"
                                            value={newCourseTitle}
                                            onChange={(e) => setNewCourseTitle(e.target.value)}
                                            className="p-2 border border-slate-300 rounded-lg text-sm"
                                        />
                                        <textarea 
                                            placeholder="Course Description"
                                            value={newCourseDesc}
                                            onChange={(e) => setNewCourseDesc(e.target.value)}
                                            className="p-2 border border-slate-300 rounded-lg text-sm h-20 resize-none"
                                        />
                                        <button 
                                            onClick={handleCreateCourse}
                                            className="bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors w-full sm:w-auto sm:self-start px-6"
                                        >
                                            Create Course
                                        </button>
                                    </div>
                                </div>

                                <div>
                                     <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wide mb-4">Existing Courses</h4>
                                     <div className="grid grid-cols-1 gap-3">
                                        {courses.map(c => (
                                            <div key={c.id} className="border border-slate-200 p-4 rounded-lg flex items-center justify-between bg-white hover:border-blue-300 transition-colors">
                                                <div className="flex items-center gap-4">
                                                    <img src={c.thumbnail} className="w-12 h-12 object-cover rounded-md bg-slate-100" alt="" />
                                                    <div>
                                                        <h5 className="font-semibold text-slate-900">{c.title}</h5>
                                                        <span className="text-xs text-slate-500">{c.units.length} Units • {c.description.substring(0, 50)}...</span>
                                                    </div>
                                                </div>
                                                <button 
                                                    onClick={() => setSelectedCourseId(c.id)}
                                                    className="text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1"
                                                >
                                                    <PencilSquareIcon className="h-4 w-4" /> Edit Structure
                                                </button>
                                            </div>
                                        ))}
                                     </div>
                                </div>
                            </>
                        ) : (
                            // Detail/Edit View
                            <div className="animate-fade-in">
                                <div className="flex items-center gap-2 mb-6">
                                    <button onClick={() => setSelectedCourseId(null)} className="text-slate-400 hover:text-slate-600">
                                        <ChevronLeftIcon className="h-6 w-6" />
                                    </button>
                                    <h3 className="text-xl font-bold text-slate-900">Editing: {selectedCourse.title}</h3>
                                </div>
                                
                                {/* Add Unit Section */}
                                <div className="flex gap-2 mb-6">
                                    <input 
                                        type="text" 
                                        placeholder="New Unit Title (e.g., 'Intro to Physics')"
                                        value={newUnitTitle}
                                        onChange={(e) => setNewUnitTitle(e.target.value)}
                                        className="flex-1 p-2 border border-slate-300 rounded-lg text-sm"
                                    />
                                    <button 
                                        onClick={handleAddUnit}
                                        className="bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-700 whitespace-nowrap"
                                    >
                                        Add Unit
                                    </button>
                                </div>

                                {/* Units List */}
                                <div className="space-y-4">
                                    {selectedCourse.units.length === 0 && <p className="text-slate-400 text-center italic py-4">No units created yet.</p>}
                                    {selectedCourse.units.map(unit => (
                                        <div key={unit.id} className="border border-slate-200 rounded-xl p-4 bg-slate-50">
                                            <div className="flex justify-between items-center mb-3">
                                                <h4 className="font-bold text-slate-800">{unit.title}</h4>
                                                <span className="text-xs bg-slate-200 text-slate-600 px-2 py-1 rounded-full">{unit.videoIds.length} Videos</span>
                                            </div>
                                            
                                            {/* Videos in Unit */}
                                            <div className="space-y-2 mb-4">
                                                {unit.videoIds.map(vidId => {
                                                    const vid = videos.find(v => v.id === vidId);
                                                    return vid ? (
                                                        <div key={vidId} className="flex items-center gap-2 text-sm bg-white p-2 rounded border border-slate-100">
                                                            <FilmIcon className="h-4 w-4 text-slate-400" />
                                                            <span className="truncate flex-1">{vid.title}</span>
                                                        </div>
                                                    ) : null;
                                                })}
                                            </div>

                                            {/* Add Video to Unit */}
                                            {addingVideoToUnitId === unit.id ? (
                                                <div className="bg-white p-3 rounded-lg border border-blue-200 shadow-sm">
                                                    <div className="flex gap-2 mb-3 border-b border-slate-100 pb-2">
                                                        <button 
                                                            onClick={() => setAddVideoMode('library')}
                                                            className={`text-xs font-medium px-2 py-1 rounded ${addVideoMode === 'library' ? 'bg-blue-100 text-blue-700' : 'text-slate-500'}`}
                                                        >
                                                            From Library
                                                        </button>
                                                        <button 
                                                            onClick={() => setAddVideoMode('url')}
                                                            className={`text-xs font-medium px-2 py-1 rounded ${addVideoMode === 'url' ? 'bg-blue-100 text-blue-700' : 'text-slate-500'}`}
                                                        >
                                                            From URL
                                                        </button>
                                                    </div>

                                                    {addVideoMode === 'library' ? (
                                                        <select 
                                                            className="w-full p-2 border border-slate-300 rounded text-sm mb-2"
                                                            value={selectedVideoId}
                                                            onChange={e => setSelectedVideoId(e.target.value)}
                                                        >
                                                            <option value="">Select a video...</option>
                                                            {videos.map(v => <option key={v.id} value={v.id}>{v.title}</option>)}
                                                        </select>
                                                    ) : (
                                                        <div className="space-y-2 mb-2">
                                                            <input 
                                                                type="text" 
                                                                placeholder="Video URL (YouTube, etc.)"
                                                                className="w-full p-2 border border-slate-300 rounded text-sm"
                                                                value={externalUrl}
                                                                onChange={e => setExternalUrl(e.target.value)}
                                                            />
                                                            <input 
                                                                type="text" 
                                                                placeholder="Video Title"
                                                                className="w-full p-2 border border-slate-300 rounded text-sm"
                                                                value={externalTitle}
                                                                onChange={e => setExternalTitle(e.target.value)}
                                                            />
                                                        </div>
                                                    )}

                                                    <div className="flex justify-end gap-2">
                                                        <button onClick={() => setAddingVideoToUnitId(null)} className="text-xs text-slate-500 px-3 py-1 hover:bg-slate-100 rounded">Cancel</button>
                                                        <button 
                                                            onClick={() => handleAddVideoToUnit(unit.id)}
                                                            className="text-xs bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700"
                                                        >
                                                            Add Video
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <button 
                                                    onClick={() => setAddingVideoToUnitId(unit.id)}
                                                    className="w-full border border-dashed border-slate-300 rounded-lg py-2 text-xs text-slate-500 hover:bg-slate-100 hover:border-slate-400 flex items-center justify-center gap-1"
                                                >
                                                    <PlusIcon className="h-3 w-3" /> Add Content to Unit
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* --- TAB: AI CONTENT --- */}
                {activeTab === 'ai-content' && (
                    <div className="space-y-4">
                        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-xl border border-indigo-100">
                            <h3 className="text-xl font-semibold text-indigo-900 flex items-center gap-2 mb-3">
                                <SparklesIcon className="h-6 w-6" /> Text-to-Audio Generator
                            </h3>
                            <p className="text-sm text-indigo-700 mb-6 leading-relaxed max-w-2xl">
                                Transform written educational content into engaging audio lessons using our advanced AI voice technology. 
                                Paste your lesson text below, and we'll generate an audio file and add it to your library automatically.
                            </p>
                            <div className="relative">
                                <textarea 
                                    value={aiText}
                                    onChange={(e) => setAiText(e.target.value)}
                                    placeholder="Paste your lesson text here (e.g., a lecture summary, key concepts, or reading material)..."
                                    className="w-full h-48 p-4 border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none text-sm shadow-sm"
                                />
                                <div className="absolute bottom-3 right-3 text-xs text-indigo-400">
                                    {aiText.length} characters
                                </div>
                            </div>
                            <div className="flex items-center justify-end mt-4 gap-3">
                                {generateError && (
                                    <span className="flex items-center gap-1 text-red-600 text-xs font-medium animate-fade-in">
                                        <ExclamationTriangleIcon className="h-4 w-4" /> {generateError}
                                    </span>
                                )}
                                {generateSuccess && (
                                    <span className="flex items-center gap-1 text-green-600 text-sm font-medium animate-fade-in">
                                        <CheckIcon className="h-5 w-5" /> Library Updated!
                                    </span>
                                )}
                                <button 
                                    onClick={handleGenerateContent}
                                    disabled={isGenerating || !aiText}
                                    className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold transition-all shadow-md
                                        ${isGenerating || !aiText 
                                            ? 'bg-indigo-300 text-white cursor-not-allowed' 
                                            : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-lg transform hover:-translate-y-0.5'
                                        }`}
                                >
                                    {isGenerating ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                            Generating Audio...
                                        </>
                                    ) : (
                                        <>
                                            <SpeakerWaveIcon className="h-5 w-5" /> Generate Audio Lesson
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminTools;