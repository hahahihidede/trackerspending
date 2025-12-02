import React from 'react';
import { Expense } from '../types';
import { CloseIcon, EditIcon, TrashIcon } from './icons';

interface ExpenseDetailModalProps {
    expense: Expense;
    onClose: () => void;
    onEdit: (expense: Expense) => void;
    onDelete: (expenseId: number) => void;
}

const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(amount);
};

export const ExpenseDetailModal: React.FC<ExpenseDetailModalProps> = ({ expense, onClose, onEdit, onDelete }) => {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
                <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center sticky top-0 bg-white dark:bg-slate-800 z-10">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Transaction Details</h2>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100">
                        <CloseIcon />
                    </button>
                </div>

                <div className="p-6 space-y-4">
                    {expense.invoiceImage && (
                        <div>
                            <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-2">Invoice</h3>
                            <img src={expense.invoiceImage} alt="Invoice" className="w-full rounded-lg object-contain max-h-80 bg-slate-100 dark:bg-slate-700" />
                        </div>
                    )}
                    
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-400">Description</h3>
                            <p className="text-slate-800 dark:text-slate-200 text-lg">{expense.description}</p>
                        </div>
                         <div className="text-right">
                            <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-400">Amount</h3>
                            <p className="font-mono text-emerald-600 dark:text-emerald-400 text-lg">{formatCurrency(expense.amount, expense.currency)}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-400">Category</h3>
                            <p className="text-slate-800 dark:text-slate-200">{expense.category}</p>
                        </div>
                        <div className="text-right">
                             <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-400">Date</h3>
                            <p className="text-slate-800 dark:text-slate-200">{expense.date}</p>
                        </div>
                    </div>
                    
                     {expense.note && (
                        <div>
                            <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-400">Note</h3>
                            <p className="text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-700/50 p-2 rounded-md italic">{expense.note}</p>
                        </div>
                     )}
                </div>

                 <div className="p-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-700 flex justify-end items-center gap-3 sticky bottom-0">
                    <button
                        onClick={() => onDelete(expense.id)}
                        className="px-4 py-2 bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-400 font-semibold rounded-lg hover:bg-red-200 dark:hover:bg-red-900 flex items-center gap-2"
                    >
                       <TrashIcon />
                       Delete
                    </button>
                    <button 
                        onClick={() => onEdit(expense)} 
                        className="px-4 py-2 bg-slate-200 dark:bg-slate-600 text-slate-800 dark:text-slate-200 font-semibold rounded-lg hover:bg-slate-300 dark:hover:bg-slate-500 flex items-center gap-2"
                    >
                        <EditIcon />
                        Edit
                    </button>
                    <button 
                        onClick={onClose} 
                        className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
};
