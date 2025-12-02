import React from 'react';
import { Expense } from '../types';
import { ExpenseItem } from './ExpenseItem';

interface ExpenseListProps {
    expenses: Expense[];
    onEdit: (expense: Expense) => void;
    onViewDetails: (expense: Expense) => void;
    onDelete: (expenseId: number) => void;
}

export const ExpenseList: React.FC<ExpenseListProps> = ({ expenses, onEdit, onViewDetails, onDelete }) => {
    if (expenses.length === 0) {
        return (
            <div className="text-center py-16 px-4">
                <img src="https://picsum.photos/seed/empty/300/200" alt="Empty state" className="mx-auto rounded-lg mb-4 opacity-70"/>
                <h3 className="text-xl font-semibold text-slate-700 dark:text-slate-300">No Expenses Yet</h3>
                <p className="text-slate-500 dark:text-slate-400 mt-2">Use the form above to add your first expense.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">Recent Expenses</h2>
            {expenses.map((expense, index) => (
                <ExpenseItem 
                    key={expense.id} 
                    expense={expense} 
                    index={index} 
                    onEdit={onEdit} 
                    onViewDetails={onViewDetails}
                    onDelete={onDelete}
                />
            ))}
        </div>
    );
};
