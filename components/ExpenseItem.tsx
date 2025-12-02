import React from 'react';
import { Expense } from '../types';
import { FoodIcon, TransportIcon, ShoppingIcon, BillsIcon, OtherIcon, EditIcon, CameraIcon, TrashIcon } from './icons';

interface ExpenseItemProps {
    expense: Expense;
    index: number;
    onEdit: (expense: Expense) => void;
    onViewDetails: (expense: Expense) => void;
    onDelete: (expenseId: number) => void;
}

const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
        case 'food':
            return <FoodIcon />;
        case 'transport':
            return <TransportIcon />;
        case 'shopping':
            return <ShoppingIcon />;
        case 'bills':
            return <BillsIcon />;
        default:
            return <OtherIcon />;
    }
};

const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(amount);
};


export const ExpenseItem: React.FC<ExpenseItemProps> = ({ expense, index, onEdit, onViewDetails, onDelete }) => {
    const icon = getCategoryIcon(expense.category);
    const animationDelay = `${index * 50}ms`;

    return (
        <div 
            className="flex items-start p-4 bg-white dark:bg-slate-800 rounded-xl shadow-md space-x-4 animate-fade-in-up cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors"
            style={{ animationDelay }}
            onClick={() => onViewDetails(expense)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && onViewDetails(expense)}
        >
            <div className="flex-shrink-0 pt-1">
                <div className="p-3 bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 rounded-full">
                    {icon}
                </div>
            </div>
            <div className="flex-grow">
                <div className="flex items-center gap-2">
                    <p className="text-lg font-semibold text-slate-900 dark:text-slate-100">{expense.description}</p>
                    {expense.invoiceImage && <CameraIcon />}
                </div>
                <p className="text-sm text-slate-500 dark:text-slate-400">{expense.category} &bull; {expense.date}</p>
                {expense.note && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 italic pl-1 border-l-2 border-slate-200 dark:border-slate-600">
                        {expense.note}
                    </p>
                )}
            </div>
            <div className="flex items-center space-x-0.5 self-start">
                <div className="text-right">
                    <p className="text-lg font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(expense.amount, expense.currency)}
                    </p>
                </div>
                 <button 
                    onClick={(e) => { e.stopPropagation(); onEdit(expense); }}
                    className="p-2 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                    aria-label="Edit expense"
                >
                    <EditIcon />
                </button>
                 <button 
                    onClick={(e) => { e.stopPropagation(); onDelete(expense.id); }}
                    className="p-2 text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                    aria-label="Delete expense"
                >
                    <TrashIcon />
                </button>
            </div>
        </div>
    );
};
