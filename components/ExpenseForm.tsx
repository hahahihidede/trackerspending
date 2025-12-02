import React, { useState, useEffect } from 'react';
import { Currency, Expense } from '../types';

interface ExpenseFormProps {
    onSave: (data: Omit<Expense, 'id' | 'date'> & { id?: number }) => void;
    isSubmitting: boolean;
    onCancel: () => void;
    expenseToEdit?: Expense | null;
}

const categories = ["Food", "Transport", "Shopping", "Bills", "Other"];

export const ExpenseForm: React.FC<ExpenseFormProps> = ({ onSave, isSubmitting, onCancel, expenseToEdit }) => {
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [currency, setCurrency] = useState<Currency>(Currency.IDR);
    const [category, setCategory] = useState(categories[0]);
    const [note, setNote] = useState('');
    const [invoiceImage, setInvoiceImage] = useState<string | null>(null);


    const isEditMode = !!expenseToEdit;

    const resetForm = () => {
        setDescription('');
        setAmount('');
        setCurrency(Currency.IDR);
        setCategory(categories[0]);
        setNote('');
        setInvoiceImage(null);
    }

    useEffect(() => {
        if (isEditMode && expenseToEdit) {
            setDescription(expenseToEdit.description);
            setAmount(String(expenseToEdit.amount));
            setCurrency(expenseToEdit.currency);
            setCategory(expenseToEdit.category);
            setNote(expenseToEdit.note || '');
            setInvoiceImage(expenseToEdit.invoiceImage || null);
        } else {
            resetForm();
        }
    }, [expenseToEdit, isEditMode]);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setInvoiceImage(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!description || !amount || parseFloat(amount) <= 0) {
            alert("Please fill in all fields with valid values.");
            return;
        }
        onSave({
            id: expenseToEdit?.id,
            description,
            amount: parseFloat(amount),
            currency,
            category,
            note: category === 'Other' ? note : undefined,
            invoiceImage: invoiceImage || undefined,
        });
        
        if (!isEditMode) {
            resetForm();
        }
    };

    return (
        <div className="p-6 bg-white dark:bg-slate-800 rounded-xl shadow-lg mt-8">
            <h2 className="text-xl font-bold mb-4 text-slate-800 dark:text-slate-200">
                {isEditMode ? 'Edit Expense' : 'Add New Expense'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="description" className="block text-sm font-medium text-slate-600 dark:text-slate-400">Description</label>
                    <input
                        id="description"
                        type="text"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="e.g., Lunch with colleagues"
                        className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        required
                    />
                </div>

                <div className="flex space-x-4">
                    <div className="flex-grow">
                        <label htmlFor="amount" className="block text-sm font-medium text-slate-600 dark:text-slate-400">Amount</label>
                        <input
                            id="amount"
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            placeholder="e.g., 50000"
                            className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="currency" className="block text-sm font-medium text-slate-600 dark:text-slate-400">Currency</label>
                        <select
                            id="currency"
                            value={currency}
                            onChange={(e) => setCurrency(e.target.value as Currency)}
                            className="mt-1 block w-full pl-3 pr-10 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        >
                            <option value={Currency.IDR}>IDR</option>
                            <option value={Currency.MYR}>MYR</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label htmlFor="category" className="block text-sm font-medium text-slate-600 dark:text-slate-400">Category</label>
                    <select
                        id="category"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="mt-1 block w-full pl-3 pr-10 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    >
                        {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                </div>
                
                {category === 'Other' && (
                    <div className="animate-fade-in">
                        <label htmlFor="note" className="block text-sm font-medium text-slate-600 dark:text-slate-400">Note</label>
                        <input
                            id="note"
                            type="text"
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            placeholder="Add a specific note for this expense"
                            className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm placeholder-slate-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                        />
                    </div>
                )}

                <div>
                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-400">Invoice (Optional)</label>
                    <div className="mt-1 flex items-center space-x-4">
                        <input
                            type="file"
                            id="invoice-upload"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                        />
                        <label htmlFor="invoice-upload" className="cursor-pointer px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-600 rounded-md hover:bg-slate-200 dark:hover:bg-slate-500">
                            Upload Image
                        </label>
                        {invoiceImage && (
                            <div className="relative">
                                <img src={invoiceImage} alt="Invoice preview" className="h-16 w-16 object-cover rounded-md" />
                                <button type="button" onClick={() => setInvoiceImage(null)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full h-6 w-6 flex items-center justify-center text-xs font-bold">&times;</button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex justify-end space-x-3 pt-2">
                    { isEditMode && (
                        <button
                            type="button"
                            onClick={onCancel}
                            disabled={isSubmitting}
                            className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-600 rounded-md hover:bg-slate-200 dark:hover:bg-slate-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-500 disabled:opacity-50"
                        >
                            Cancel
                        </button>
                    )}
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? 'Saving...' : (isEditMode ? 'Save Changes' : 'Add Expense')}
                    </button>
                </div>
            </form>
        </div>
    );
};
