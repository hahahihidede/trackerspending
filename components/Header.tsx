import React from 'react';
import { Currency, User } from '../types';
import { UserIcon } from './icons';

interface HeaderProps {
    totalSpending: Record<Currency, number>;
    user: User | null;
}

const formatCurrency = (amount: number, currency: Currency) => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

export const Header: React.FC<HeaderProps> = ({ totalSpending, user }) => {
    const hasSpending = Object.keys(totalSpending).length > 0;
    
    return (
        <header className="bg-white dark:bg-slate-800 shadow-md">
            <div className="container mx-auto p-4 max-w-2xl">
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-2xl font-bold text-blue-600 dark:text-blue-400">Daily Spending</h1>
                        <p className="text-slate-500 dark:text-slate-400">Track your expenses with ease.</p>
                    </div>
                    {user && (
                        <div className="flex items-center gap-3 text-right">
                            <div>
                                <p className="font-semibold text-sm text-slate-700 dark:text-slate-300">{user.name || user.email}</p>
                                {user.name && <p className="text-xs text-slate-500 dark:text-slate-400">{user.email}</p>}
                            </div>
                            {user.profilePicture ? (
                                <img src={user.profilePicture} alt="Profile" className="h-10 w-10 rounded-full object-cover"/>
                            ) : (
                                <div className="h-10 w-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-500">
                                    <UserIcon className="h-6 w-6" />
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {hasSpending && (
                     <div className="mt-4 p-4 bg-slate-100 dark:bg-slate-700 rounded-lg">
                        <h2 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-2">Total Logged Expenses</h2>
                        <div className="flex flex-wrap gap-x-6 gap-y-2">
                            {Object.entries(totalSpending).map(([currency, amount]) => (
                                <p key={currency} className="text-xl font-mono text-emerald-600 dark:text-emerald-400">
                                    {formatCurrency(amount as number, currency as Currency)}
                                </p>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
};