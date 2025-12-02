import React, { useState, useMemo } from 'react';
import { Expense, Currency } from '../types';
import { EditIcon } from './icons';

interface RecapViewProps {
    expenses: Expense[];
    initialRate: number;
    onRateUpdate: (newRate: number) => void;
}

const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(amount);
};

const getWeekId = (dateString: string): string => {
    const date = new Date(dateString);
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
    return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
};

const getMonthId = (dateString: string): string => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    return `${year}-${month}`;
};

const getPeriodLabel = (periodId: string, period: Period): string => {
    if (period === 'monthly') {
        const [year, month] = periodId.split('-');
        const date = new Date(parseInt(year), parseInt(month) - 1, 1);
        return date.toLocaleString('default', { month: 'long', year: 'numeric' });
    }
    if (period === 'weekly') {
        const [year, week] = periodId.split('-W');
        return `Week ${parseInt(week)}, ${year}`;
    }
    return periodId;
};

const getCategoryColor = (category: string) => {
    const colors = ['bg-blue-500', 'bg-emerald-500', 'bg-amber-500', 'bg-violet-500', 'bg-rose-500'];
    let hash = 0;
    for (let i = 0; i < category.length; i++) {
        hash = category.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash % colors.length);
    return colors[index];
};

type Period = 'weekly' | 'monthly' | 'overall';

export const RecapView: React.FC<RecapViewProps> = ({ expenses, initialRate, onRateUpdate }) => {
    const [period, setPeriod] = useState<Period>('monthly');
    const [rateInput, setRateInput] = useState<string>(String(initialRate));
    const [isEditingRate, setIsEditingRate] = useState<boolean>(false);
    const [selectedMonth, setSelectedMonth] = useState('all');
    const [selectedWeek, setSelectedWeek] = useState('all');

    const { availableMonths, availableWeeks } = useMemo(() => {
        const months = new Set<string>();
        const weeks = new Set<string>();
        expenses.forEach(exp => {
            months.add(getMonthId(exp.date));
            weeks.add(getWeekId(exp.date));
        });
        return {
            availableMonths: Array.from(months).sort().reverse(),
            availableWeeks: Array.from(weeks).sort().reverse(),
        };
    }, [expenses]);
    
    const handleRateSave = () => {
        const newRate = parseFloat(rateInput);
        if (!isNaN(newRate) && newRate > 0) {
            onRateUpdate(newRate);
            setIsEditingRate(false);
        } else {
            alert('Please enter a valid exchange rate.');
        }
    };
    
    const recapData = useMemo(() => {
        const filteredExpenses = expenses.filter(exp => {
            if (selectedMonth !== 'all' && getMonthId(exp.date) !== selectedMonth) return false;
            if (selectedWeek !== 'all' && getWeekId(exp.date) !== selectedWeek) return false;
            return true;
        });

        const grouper = (expense: Expense): string => {
            if (period === 'weekly') return getWeekId(expense.date);
            if (period === 'monthly') return getMonthId(expense.date);
            return 'All-Time Summary';
        };

        const groupedByPeriod: Record<string, Expense[]> = filteredExpenses.reduce((acc, expense) => {
            const key = grouper(expense);
            if (!acc[key]) acc[key] = [];
            acc[key].push(expense);
            return acc;
        }, {} as Record<string, Expense[]>);

        return Object.entries(groupedByPeriod)
            .map(([periodKey, periodExpenses]) => {
                let totalIdr = 0;
                let totalMyr = 0;
                
                periodExpenses.forEach(exp => {
                    if (exp.currency === Currency.IDR) totalIdr += exp.amount;
                    else totalMyr += exp.amount;
                });
                
                const grandTotalInIdr = totalIdr + (totalMyr * initialRate);
                const grandTotalInMyr = totalMyr + (totalIdr / initialRate);

                const totalsByCategory = periodExpenses.reduce((acc, expense) => {
                    if (!acc[expense.category]) acc[expense.category] = { idr: 0, myr: 0 };
                    if (expense.currency === Currency.IDR) acc[expense.category].idr += expense.amount;
                    else acc[expense.category].myr += expense.amount;
                    return acc;
                }, {} as Record<string, { idr: number; myr: number }>);

                return { periodKey, grandTotalInIdr, grandTotalInMyr, totalsByCategory, periodExpenses };
            }).sort((a, b) => b.periodKey.localeCompare(a.periodKey));
    }, [expenses, period, initialRate, selectedMonth, selectedWeek]);

    if (expenses.length === 0) {
        return (
            <div className="text-center py-16 px-4">
                 <img src="https://picsum.photos/seed/empty-recap/300/200" alt="Empty state" className="mx-auto rounded-lg mb-4 opacity-70"/>
                <h3 className="text-xl font-semibold text-slate-700 dark:text-slate-300">No Data for Recap</h3>
                <p className="text-slate-500 dark:text-slate-400 mt-2">Add some expenses to see a summary.</p>
            </div>
        );
    }
    
    return (
        <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-white dark:bg-slate-800 rounded-xl shadow-lg space-y-2">
                    <h3 className="text-md font-semibold text-slate-700 dark:text-slate-300">Filters</h3>
                    <div className="flex flex-col sm:flex-row gap-2">
                        <select value={selectedMonth} onChange={e => { setSelectedMonth(e.target.value); setSelectedWeek('all');}} className="w-full text-sm p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md">
                            <option value="all">All Months</option>
                            {availableMonths.map(m => <option key={m} value={m}>{getPeriodLabel(m, 'monthly')}</option>)}
                        </select>
                        <select value={selectedWeek} onChange={e => { setSelectedWeek(e.target.value); setSelectedMonth('all');}} className="w-full text-sm p-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md">
                            <option value="all">All Weeks</option>
                            {availableWeeks.map(w => <option key={w} value={w}>{getPeriodLabel(w, 'weekly')}</option>)}
                        </select>
                    </div>
                </div>
                <div className="p-4 bg-white dark:bg-slate-800 rounded-xl shadow-lg">
                    <h3 className="text-md font-semibold text-slate-700 dark:text-slate-300 mb-2">Exchange Rate</h3>
                    <div className="flex items-center justify-between">
                         <span className="text-sm text-slate-600 dark:text-slate-400">1 MYR equals:</span>
                        {isEditingRate ? (
                            <div className="flex items-center gap-2">
                                 <input type="number" value={rateInput} onChange={(e) => setRateInput(e.target.value)} className="w-28 px-2 py-1 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md shadow-sm text-sm" />
                                 <button onClick={handleRateSave} className="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700">Save</button>
                                 <button onClick={() => setIsEditingRate(false)} className="px-3 py-1 text-sm bg-slate-200 dark:bg-slate-600 rounded-md hover:bg-slate-300 dark:hover:bg-slate-500">X</button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-2">
                                <span className="font-mono text-slate-800 dark:text-slate-200">{formatCurrency(initialRate, 'IDR')}</span>
                                <button onClick={() => setIsEditingRate(true)} className="p-1.5 text-slate-500 hover:text-blue-600 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700"><EditIcon /></button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="flex justify-center bg-slate-200 dark:bg-slate-800 rounded-full p-1">
                {(['weekly', 'monthly', 'overall'] as Period[]).map(p => (
                    <button key={p} onClick={() => setPeriod(p)} className={`w-full capitalize px-4 py-2 text-sm font-semibold rounded-full transition-colors ${period === p ? 'bg-white dark:bg-slate-700 text-blue-600 shadow' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700/50'}`}>
                        {p}
                    </button>
                ))}
            </div>

            {recapData.map(({ periodKey, grandTotalInIdr, grandTotalInMyr, totalsByCategory, periodExpenses }) => {
                const idrExpenses = periodExpenses.filter(e => e.currency === Currency.IDR).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
                const myrExpenses = periodExpenses.filter(e => e.currency === Currency.MYR).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

                return (
                <div key={periodKey} className="p-6 bg-white dark:bg-slate-800 rounded-xl shadow-lg">
                    <h2 className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-4">{getPeriodLabel(periodKey, period)}</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4 pb-4 border-b border-slate-200 dark:border-slate-700">
                        <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-lg">
                            <h3 className="text-md font-semibold text-slate-600 dark:text-slate-300 mb-1">Total Spent (IDR)</h3>
                            <p className="text-2xl font-mono text-emerald-600 dark:text-emerald-400">{formatCurrency(grandTotalInIdr, 'IDR')}</p>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-700/50 p-4 rounded-lg">
                            <h3 className="text-md font-semibold text-slate-600 dark:text-slate-300 mb-1">Total Spent (MYR)</h3>
                            <p className="text-2xl font-mono text-emerald-600 dark:text-emerald-400">{formatCurrency(grandTotalInMyr, 'MYR')}</p>
                        </div>
                    </div>
                    
                    <div className="mb-6">
                        <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-3">Breakdown by Category</h3>
                        <div className="space-y-4">
                            {Object.entries(totalsByCategory).sort(([a], [b]) => a.localeCompare(b)).map(([category, amounts]) => {
                                const typedAmounts = amounts as { idr: number; myr: number };
                                const totalInCategoryAsIdr = typedAmounts.idr + (typedAmounts.myr * initialRate);
                                const percentage = grandTotalInIdr > 0 ? (totalInCategoryAsIdr / grandTotalInIdr) * 100 : 0;
                                const categoryColor = getCategoryColor(category);

                                return (
                                <div key={category}>
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="font-semibold text-sm text-slate-700 dark:text-slate-300">{category}</span>
                                        <div className="flex items-baseline gap-2">
                                            <span className="font-mono text-sm text-slate-800 dark:text-slate-200">{formatCurrency(totalInCategoryAsIdr, 'IDR')}</span>
                                            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{percentage.toFixed(1)}%</span>
                                        </div>
                                    </div>
                                    <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5">
                                        <div className={`${categoryColor} h-2.5 rounded-full`} style={{ width: `${percentage}%` }}></div>
                                    </div>
                                </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                        <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-3">Transaction Details</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             <div>
                                <h4 className="font-semibold text-slate-600 dark:text-slate-400 mb-2 pb-1 border-b-2 border-emerald-500">IDR Expenses</h4>
                                {idrExpenses.length > 0 ? (
                                    <ul className="space-y-2 max-h-60 overflow-y-auto pr-2">
                                        {idrExpenses.map(exp => (
                                            <li key={exp.id} className="flex justify-between items-center text-sm p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700/50">
                                                <div>
                                                    <p className="font-medium text-slate-700 dark:text-slate-300">{exp.description}</p>
                                                    <p className="text-xs text-slate-500">{exp.date}</p>
                                                </div>
                                                <p className="font-mono">{formatCurrency(exp.amount, exp.currency)}</p>
                                            </li>
                                        ))}
                                    </ul>
                                ) : <p className="text-sm text-slate-500 dark:text-slate-400 italic">No expenses in IDR for this period.</p>}
                            </div>
                             <div>
                                <h4 className="font-semibold text-slate-600 dark:text-slate-400 mb-2 pb-1 border-b-2 border-sky-500">MYR Expenses</h4>
                                {myrExpenses.length > 0 ? (
                                    <ul className="space-y-2 max-h-60 overflow-y-auto pr-2">
                                        {myrExpenses.map(exp => (
                                            <li key={exp.id} className="flex justify-between items-center text-sm p-2 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700/50">
                                                 <div>
                                                    <p className="font-medium text-slate-700 dark:text-slate-300">{exp.description}</p>
                                                    <p className="text-xs text-slate-500">{exp.date}</p>
                                                </div>
                                                <p className="font-mono">{formatCurrency(exp.amount, exp.currency)}</p>
                                            </li>
                                        ))}
                                    </ul>
                                ) : <p className="text-sm text-slate-500 dark:text-slate-400 italic">No expenses in MYR for this period.</p>}
                            </div>
                        </div>
                    </div>
                </div>
            )})}
        </div>
    );
};
