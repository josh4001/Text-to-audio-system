
export enum UserRole {
  ADMIN = 'ADMIN',
  STUDENT = 'STUDENT',
  INSTRUCTOR = 'INSTRUCTOR'
}

export enum Language {
  EN = 'en',
  ES = 'es',
  FR = 'fr'
}

export type UserStatus = 'ACTIVE' | 'PENDING';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  avatar: string;
  status: UserStatus;
  enrolledCourseIds: string[];
  completedContentIds: string[];
}

export interface TranscriptSegment {
  id: string;
  startTime: number; // in seconds
  endTime: number;
  text: string;
}

export interface Note {
  id: string;
  userId: string;
  timestamp: number; // video time in seconds
  content: string;
  createdAt: string;
}

export type MediaType = 'video' | 'pdf' | 'audio';

export interface VideoData {
  id: string;
  title: string;
  description?: string;
  url: string;
  thumbnail: string;
  duration: number;
  transcripts: Record<Language, TranscriptSegment[]>;
  uploadedAt: string;
  type: MediaType;
}

export interface Unit {
    id: string;
    title: string;
    description?: string;
    videoIds: string[];
}

export interface Course {
    id: string;
    title: string;
    description: string;
    thumbnail: string;
    units: Unit[];
}

export interface Assignment {
    id: string;
    title: string;
    courseId: string;
    dueDate: string;
    status: 'PENDING' | 'COMPLETED';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface Quiz {
  questions: QuizQuestion[];
}

export type ViewState = 'LOGIN' | 'DASHBOARD' | 'PLAYER' | 'SETTINGS';

export type DashboardTab = 'home' | 'assignments' | 'my-courses' | 'catalog' | 'admin' | 'library' | 'tools';
