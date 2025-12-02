import React, { useState } from 'react';
import { LockIcon, UserIcon } from './icons';

interface LandingPageProps {
    onLogin: (email: string, password: string) => boolean;
    onRegister: (email: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onLogin, onRegister }) => {
    const [isLoginView, setIsLoginView] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleLoginSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (!onLogin(email, password)) {
            setError('Invalid email or password.');
        }
    };
    
    const handleRegisterSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (!email || !email.includes('@')) {
            setError('Please enter a valid email address.');
            return;
        }
        onRegister(email);
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 p-4 animate-fade-in">
            <div className="w-full max-w-sm bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-2xl">
                <div className="text-center mb-6">
                    <h1 className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                        {isLoginView ? 'Welcome Back' : 'Create Account'}
                    </h1>
                    <p className="mt-2 text-slate-500 dark:text-slate-400">
                        {isLoginView ? 'Log in to track your spending' : 'Get started with your personal finance companion'}
                    </p>
                </div>
                
                <form onSubmit={isLoginView ? handleLoginSubmit : handleRegisterSubmit} className="space-y-4 w-full">
                    <div className="relative">
                         <UserIcon className="h-5 w-5 text-slate-400 absolute top-1/2 left-3 transform -translate-y-1/2" />
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Email Address"
                            required
                            className="w-full pl-10 pr-3 py-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    {isLoginView && (
                        <div className="relative">
                            <LockIcon className="h-5 w-5 text-slate-400 absolute top-1/2 left-3 transform -translate-y-1/2" />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Password"
                                required
                                className="w-full pl-10 pr-3 py-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                    )}
                    {error && <p className="text-red-500 text-sm">{error}</p>}
                    <button
                        type="submit"
                        className="w-full py-3 bg-blue-600 text-white font-bold rounded-md hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800 transition-transform transform hover:scale-105"
                    >
                        {isLoginView ? 'Login' : 'Register'}
                    </button>
                </form>
                
                <div className="mt-6 text-center">
                    <button
                        onClick={() => { setIsLoginView(!isLoginView); setError(''); }}
                        className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
                    >
                        {isLoginView ? "Don't have an account? Register" : "Already have an account? Login"}
                    </button>
                </div>
            </div>
            <footer className="absolute bottom-4 text-sm text-slate-500 dark:text-slate-400">
                <p>&copy; {new Date().getFullYear()} Spending Tracker. All rights reserved.</p>
            </footer>
        </div>
    );
};