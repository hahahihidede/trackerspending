import React from 'react';
import { CloseIcon } from './icons';

interface AuthModalProps {
    emailContent: string;
    onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ emailContent, onClose }) => {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-lg w-full">
                <div className="p-6 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Registration Successful!</h2>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100">
                        <CloseIcon />
                    </button>
                </div>
                
                <div className="p-6 space-y-4 text-slate-700 dark:text-slate-300">
                    <p>Welcome! Your account has been created. For your convenience, here are your login details. Please save them securely.</p>
                    
                    <div className="bg-slate-100 dark:bg-slate-900 p-4 rounded-md text-sm whitespace-pre-wrap font-mono">
                        {emailContent}
                    </div>

                    <p className="text-sm text-slate-500 dark:text-slate-400">
                        In a real application, this information would be sent to your email address.
                    </p>
                </div>

                <div className="p-6 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-700 text-right">
                    <button 
                        onClick={onClose} 
                        className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700"
                    >
                        Got it, let me log in!
                    </button>
                </div>
            </div>
        </div>
    );
};