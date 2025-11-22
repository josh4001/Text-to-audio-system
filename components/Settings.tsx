
import React, { useState } from 'react';
import { User, UserRole, Language } from '../types';
import { CheckCircleIcon, UserIcon } from '@heroicons/react/24/solid';

interface SettingsProps {
  user: User;
  onUpdateProfile: (name: string) => void;
  currentLanguage: Language;
  onUpdateLanguage: (lang: Language) => void;
}

const Settings: React.FC<SettingsProps> = ({ user, onUpdateProfile, currentLanguage, onUpdateLanguage }) => {
  const [name, setName] = useState(user.name);
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(name);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="max-w-3xl mx-auto p-8">
        <h2 className="text-3xl font-bold text-slate-900 mb-8">Settings</h2>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-8">
            <div className="p-6 border-b border-slate-100 bg-slate-50">
                <h3 className="text-lg font-semibold text-slate-800">Profile Settings</h3>
                <p className="text-sm text-slate-500">Manage your public profile information.</p>
            </div>
            <div className="p-6">
                <form onSubmit={handleSave} className="space-y-6">
                    <div className="flex items-center gap-6">
                        <img src={user.avatar} alt="Avatar" className="h-20 w-20 rounded-full ring-4 ring-slate-50" />
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                {user.role}
                            </span>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Display Name</label>
                        <div className="relative">
                            <UserIcon className="h-5 w-5 text-slate-400 absolute left-3 top-2.5" />
                            <input 
                                type="text" 
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-end gap-4 pt-4">
                        {isSaved && (
                            <span className="flex items-center gap-1 text-sm text-emerald-600 font-medium animate-fade-in">
                                <CheckCircleIcon className="h-5 w-5" /> Saved Successfully
                            </span>
                        )}
                        <button 
                            type="submit"
                            className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            Save Changes
                        </button>
                    </div>
                </form>
            </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
             <div className="p-6 border-b border-slate-100 bg-slate-50">
                <h3 className="text-lg font-semibold text-slate-800">Application Preferences</h3>
                <p className="text-sm text-slate-500">Customize your experience.</p>
            </div>
            <div className="p-6">
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Default Language</label>
                    <select 
                        value={currentLanguage}
                        onChange={(e) => onUpdateLanguage(e.target.value as Language)}
                        className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                        <option value={Language.EN}>English (EN)</option>
                        <option value={Language.ES}>Español (ES)</option>
                        <option value={Language.FR}>Français (FR)</option>
                    </select>
                    <p className="text-xs text-slate-500 mt-2">This will update the interface language and default transcript preference.</p>
                </div>
            </div>
        </div>
    </div>
  );
};

export default Settings;
