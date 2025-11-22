
import React, { useState } from 'react';
import { TranscriptSegment, QuizQuestion } from '../types';
import { generateQuizFromTranscript } from '../services/geminiService';
import { 
    AcademicCapIcon, 
    ArrowPathIcon, 
    CheckCircleIcon, 
    XCircleIcon, 
    TrophyIcon 
} from '@heroicons/react/24/outline';

interface QuizPanelProps {
    transcript: TranscriptSegment[];
    translations: any;
}

const QuizPanel: React.FC<QuizPanelProps> = ({ transcript, translations }) => {
    const [questions, setQuestions] = useState<QuizQuestion[]>([]);
    const [loading, setLoading] = useState(false);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedOption, setSelectedOption] = useState<number | null>(null);
    const [score, setScore] = useState(0);
    const [showResult, setShowResult] = useState(false);
    const [quizComplete, setQuizComplete] = useState(false);

    const handleGenerateQuiz = async () => {
        setLoading(true);
        const newQuestions = await generateQuizFromTranscript(transcript);
        setQuestions(newQuestions);
        setLoading(false);
        setCurrentQuestionIndex(0);
        setScore(0);
        setQuizComplete(false);
        setShowResult(false);
    };

    const handleOptionClick = (index: number) => {
        if (selectedOption !== null) return; // Prevent changing answer
        setSelectedOption(index);
    };

    const handleNext = () => {
        if (selectedOption === questions[currentQuestionIndex].correctIndex) {
            setScore(s => s + 1);
        }
        
        setSelectedOption(null);
        setShowResult(false);

        if (currentQuestionIndex < questions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
        } else {
            setQuizComplete(true);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center">
                <div className="bg-indigo-100 p-4 rounded-full mb-4 animate-pulse">
                    <AcademicCapIcon className="h-8 w-8 text-indigo-600" />
                </div>
                <h3 className="text-lg font-semibold text-slate-800">Generating Quiz...</h3>
                <p className="text-sm text-slate-500 mt-2">The AI is analyzing the video content to create custom questions for you.</p>
            </div>
        );
    }

    if (questions.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center bg-white">
                <div className="bg-slate-100 p-4 rounded-full mb-4">
                    <TrophyIcon className="h-10 w-10 text-slate-400" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Knowledge Check</h3>
                <p className="text-slate-500 mb-6 leading-relaxed">
                    Ready to test your understanding? Generate a quick AI-powered quiz based on this video's transcript.
                </p>
                <button 
                    onClick={handleGenerateQuiz}
                    className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 flex items-center gap-2"
                >
                    <AcademicCapIcon className="h-5 w-5" />
                    Generate Quiz
                </button>
            </div>
        );
    }

    if (quizComplete) {
        return (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center animate-fade-in">
                <div className="bg-yellow-100 p-4 rounded-full mb-4">
                    <TrophyIcon className="h-12 w-12 text-yellow-600" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-2">Quiz Complete!</h3>
                <p className="text-slate-600 mb-6">
                    You scored <span className="font-bold text-indigo-600 text-xl">{score}</span> out of <span className="font-bold">{questions.length}</span>
                </p>
                
                <div className="w-full bg-slate-100 rounded-full h-4 mb-8 overflow-hidden">
                    <div 
                        className={`h-full transition-all duration-1000 ${score === questions.length ? 'bg-green-500' : score > 0 ? 'bg-yellow-400' : 'bg-red-400'}`}
                        style={{ width: `${(score / questions.length) * 100}%` }}
                    ></div>
                </div>

                <button 
                    onClick={() => { setQuestions([]); }}
                    className="text-indigo-600 font-medium hover:text-indigo-800 flex items-center gap-2"
                >
                    <ArrowPathIcon className="h-4 w-4" /> Try Another Quiz
                </button>
            </div>
        );
    }

    const currentQ = questions[currentQuestionIndex];

    return (
        <div className="flex flex-col h-full bg-slate-50">
            <div className="p-4 bg-white border-b border-slate-200 flex justify-between items-center shadow-sm">
                <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">Question {currentQuestionIndex + 1} of {questions.length}</span>
                <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md">Score: {score}</span>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
                <h4 className="text-lg font-semibold text-slate-800 mb-6 leading-relaxed">
                    {currentQ.question}
                </h4>

                <div className="space-y-3">
                    {currentQ.options.map((option, idx) => {
                        let optionClass = "border-slate-200 hover:border-indigo-300 hover:bg-white";
                        let icon = null;

                        if (selectedOption !== null) {
                            if (idx === currentQ.correctIndex) {
                                optionClass = "border-green-500 bg-green-50 text-green-800";
                                icon = <CheckCircleIcon className="h-5 w-5 text-green-600" />;
                            } else if (idx === selectedOption && idx !== currentQ.correctIndex) {
                                optionClass = "border-red-300 bg-red-50 text-red-800";
                                icon = <XCircleIcon className="h-5 w-5 text-red-500" />;
                            } else {
                                optionClass = "border-slate-200 opacity-50";
                            }
                        }

                        return (
                            <button
                                key={idx}
                                onClick={() => handleOptionClick(idx)}
                                disabled={selectedOption !== null}
                                className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center justify-between ${optionClass} ${selectedOption === null ? 'bg-white shadow-sm' : ''}`}
                            >
                                <span>{option}</span>
                                {icon}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="p-4 bg-white border-t border-slate-200">
                <button
                    onClick={handleNext}
                    disabled={selectedOption === null}
                    className="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md"
                >
                    {currentQuestionIndex === questions.length - 1 ? "Finish Quiz" : "Next Question"}
                </button>
            </div>
        </div>
    );
};

export default QuizPanel;
