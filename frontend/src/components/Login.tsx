
import React, { useState } from 'react';
import { UserRole } from '../types';
import { UserCircleIcon, AcademicCapIcon, ShieldCheckIcon, EnvelopeIcon, LockClosedIcon, ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline';

interface LoginProps {
  onSignIn: (email: string, password: string) => void;
  onSignUp: (email: string, password: string, name: string, role: UserRole) => void;
  authError?: string | null;
  onClearError?: () => void;
}

const Login: React.FC<LoginProps> = ({ onSignIn, onSignUp, authError, onClearError }) => {
  const [isLogin, setIsLogin] = useState(true);
  
  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.STUDENT);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      onSignIn(email, password);
    } else {
      if (email && password && name) {
        onSignUp(email, password, name, role);
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 relative overflow-hidden font-sans">
      {/* Background decoration */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-3xl animate-pulse"></div>

      <div className="bg-white/5 backdrop-blur-lg border border-white/10 p-8 rounded-2xl shadow-2xl w-full max-w-md relative z-10 transition-all duration-500">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl mx-auto flex items-center justify-center mb-4 shadow-lg transform rotate-3 hover:rotate-6 transition-transform">
            <span className="text-3xl font-bold text-white">E</span>
          </div>
          <h1 className="text-2xl font-bold text-white">
             {isLogin ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="text-slate-400 text-sm mt-2">
            {isLogin ? 'Sign in to access your learning portal' : 'Join EduStream to start learning'}
          </p>
        </div>

        {authError && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-200 text-sm p-3 rounded-lg mb-6 text-center animate-fade-in flex items-center justify-center gap-2">
             <span className="font-bold">!</span> {authError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Register-only fields */}
          {!isLogin && (
            <div className="animate-fade-in space-y-5">
               <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setRole(UserRole.STUDENT)}
                  className={`p-3 rounded-xl border transition-all flex flex-col items-center gap-1 ${
                    role === UserRole.STUDENT
                      ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/20'
                      : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  <AcademicCapIcon className="h-5 w-5" />
                  <span className="text-xs font-medium">Student</span>
                </button>
                
                <button
                  type="button"
                  onClick={() => setRole(UserRole.ADMIN)}
                  className={`p-3 rounded-xl border transition-all flex flex-col items-center gap-1 ${
                    role === UserRole.ADMIN
                      ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-900/20'
                      : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:bg-slate-800'
                  }`}
                >
                  <ShieldCheckIcon className="h-5 w-5" />
                  <span className="text-xs font-medium">Admin</span>
                </button>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 uppercase mb-1">Full Name</label>
                <div className="relative">
                  <UserCircleIcon className="h-5 w-5 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required={!isLogin}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full bg-slate-800/50 border border-slate-700 rounded-lg py-2.5 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300 uppercase mb-1">Email Address</label>
            <div className="relative">
              <EnvelopeIcon className="h-5 w-5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@edustream.com"
                className="w-full bg-slate-800/50 border border-slate-700 rounded-lg py-2.5 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 uppercase mb-1">Password</label>
            <div className="relative">
              <LockClosedIcon className="h-5 w-5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-800/50 border border-slate-700 rounded-lg py-2.5 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold py-3 rounded-lg hover:from-blue-500 hover:to-indigo-500 transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg mt-6 flex items-center justify-center gap-2"
          >
            {isLogin ? 'Sign In' : 'Create Account'} <ArrowRightOnRectangleIcon className="h-4 w-4" />
          </button>

          <div className="text-center pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                  setIsLogin(!isLogin);
                  if (onClearError) onClearError();
              }}
              className="text-sm text-slate-400 hover:text-white transition-colors"
            >
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <span className="text-blue-400 font-medium underline decoration-blue-400/30 hover:decoration-blue-400">
                {isLogin ? 'Sign Up' : 'Sign In'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
