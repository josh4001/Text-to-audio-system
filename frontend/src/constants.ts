
import { Language, TranscriptSegment, UserRole, VideoData, Course, User } from "./types";

export const TRANSLATIONS = {
  [Language.EN]: {
    nav_dashboard: "Dashboard",
    nav_videos: "Videos",
    nav_settings: "Settings",
    role_admin: "Admin",
    role_student: "Student",
    tab_transcript: "Transcript",
    tab_notes: "Notes",
    tab_ai_tutor: "AI Tutor",
    tab_quiz: "Quiz",
    btn_add_note: "Add Note at",
    placeholder_note: "Type your note here...",
    placeholder_search: "Search transcript...",
    placeholder_ask_ai: "Ask about this video...",
    header_welcome: "Welcome back,",
    label_language: "Language",
  },
  [Language.ES]: {
    nav_dashboard: "Tablero",
    nav_videos: "Videos",
    nav_settings: "Configuración",
    role_admin: "Admin",
    role_student: "Estudiante",
    tab_transcript: "Transcripción",
    tab_notes: "Notas",
    tab_ai_tutor: "Tutor IA",
    tab_quiz: "Prueba",
    btn_add_note: "Añadir nota en",
    placeholder_note: "Escribe tu nota aquí...",
    placeholder_search: "Buscar transcripción...",
    placeholder_ask_ai: "Pregunta sobre este video...",
    header_welcome: "Bienvenido,",
    label_language: "Idioma",
  },
  [Language.FR]: {
    nav_dashboard: "Tableau de bord",
    nav_videos: "Vidéos",
    nav_settings: "Paramètres",
    role_admin: "Admin",
    role_student: "Étudiant",
    tab_transcript: "Transcription",
    tab_notes: "Notes",
    tab_ai_tutor: "Tuteur IA",
    tab_quiz: "Quiz",
    btn_add_note: "Ajouter note à",
    placeholder_note: "Tapez votre note ici...",
    placeholder_search: "Rechercher...",
    placeholder_ask_ai: "Posez une question...",
    header_welcome: "Bienvenue,",
    label_language: "Langue",
  }
};

const MOCK_TRANSCRIPT_EN: TranscriptSegment[] = [
  { id: '1', startTime: 0, endTime: 5, text: "Welcome to this introduction to React performance optimization." },
  { id: '2', startTime: 5, endTime: 10, text: "Today we are going to discuss memoization and the useMemo hook." },
  { id: '3', startTime: 10, endTime: 18, text: "It is crucial to understand when to use these tools to avoid premature optimization." },
  { id: '4', startTime: 18, endTime: 25, text: "Let's start by looking at a common pitfall: re-rendering heavy components unnecessarily." },
  { id: '5', startTime: 25, endTime: 30, text: "Notice how the list updates every time I type in this input field." },
  { id: '6', startTime: 30, endTime: 40, text: "We can fix this by wrapping the expensive calculation in useMemo." },
  { id: '7', startTime: 40, endTime: 50, text: "However, remember that memoization itself has a cost. Use it wisely." },
  { id: '8', startTime: 50, endTime: 60, text: "Now, let's switch gears and talk about useCallback." },
];

const MOCK_TRANSCRIPT_ES: TranscriptSegment[] = [
  { id: '1', startTime: 0, endTime: 5, text: "Bienvenidos a esta introducción a la optimización de rendimiento en React." },
  { id: '2', startTime: 5, endTime: 10, text: "Hoy vamos a discutir la memorización y el hook useMemo." },
  { id: '3', startTime: 10, endTime: 18, text: "Es crucial entender cuándo usar estas herramientas para evitar optimización prematura." },
  { id: '4', startTime: 18, endTime: 25, text: "Empecemos mirando un error común: re-renderizar componentes pesados innecesariamente." },
  { id: '5', startTime: 25, endTime: 30, text: "Noten cómo la lista se actualiza cada vez que escribo en este campo." },
  { id: '6', startTime: 30, endTime: 40, text: "Podemos arreglar esto envolviendo el cálculo costoso en useMemo." },
  { id: '7', startTime: 40, endTime: 50, text: "Sin embargo, recuerden que la memorización en sí tiene un costo. Úsenla sabiamente." },
  { id: '8', startTime: 50, endTime: 60, text: "Ahora, cambiemos de tema y hablemos de useCallback." },
];

export const MOCK_VIDEO: VideoData = {
  id: 'v1',
  title: 'React Performance Patterns',
  description: 'A comprehensive guide to optimizing React applications using memoization techniques.',
  url: 'http://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', 
  thumbnail: 'https://picsum.photos/800/450',
  duration: 600,
  uploadedAt: new Date().toISOString(),
  type: 'video',
  transcripts: {
    [Language.EN]: MOCK_TRANSCRIPT_EN,
    [Language.ES]: MOCK_TRANSCRIPT_ES,
    [Language.FR]: MOCK_TRANSCRIPT_EN,
  }
};

export const MOCK_COURSES: Course[] = [
    {
        id: 'c1',
        title: 'Advanced React Development',
        description: 'Master the art of building scalable React applications. Covers hooks, performance, and state management.',
        thumbnail: 'https://picsum.photos/seed/react/600/400',
        units: [
            { id: 'u1', title: 'Performance Fundamentals', videoIds: ['v1'] },
            { id: 'u2', title: 'State Management', videoIds: [] }
        ]
    },
    {
        id: 'c2',
        title: 'Introduction to AI Engineering',
        description: 'Learn how to integrate LLMs into your applications. Covers prompt engineering and API integration.',
        thumbnail: 'https://picsum.photos/seed/ai/600/400',
        units: [
            { id: 'u3', title: 'Prompt Engineering Basics', videoIds: [] }
        ]
    }
];

export const PENDING_USERS: User[] = [
    {
        id: 'admin1',
        name: 'System Admin',
        email: 'admin@edu.com',
        password: 'admin123',
        role: UserRole.ADMIN,
        avatar: 'https://ui-avatars.com/api/?name=System+Admin&background=000000&color=fff',
        status: 'ACTIVE',
        enrolledCourseIds: [],
        completedContentIds: []
    },
    {
        id: 'p1',
        name: 'Sarah Conner',
        email: 'sarah@edu.com',
        password: 'password123',
        role: UserRole.STUDENT,
        avatar: 'https://ui-avatars.com/api/?name=Sarah+Conner&background=random',
        status: 'PENDING',
        enrolledCourseIds: [],
        completedContentIds: []
    },
    {
        id: 'p2',
        name: 'John Doe',
        email: 'john@edu.com',
        password: 'password123',
        role: UserRole.STUDENT,
        avatar: 'https://ui-avatars.com/api/?name=John+Doe&background=random',
        status: 'PENDING',
        enrolledCourseIds: [],
        completedContentIds: []
    }
];
