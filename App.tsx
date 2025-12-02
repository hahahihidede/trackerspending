import React, { useState, useCallback, useEffect } from 'react';
import { Expense, Currency, User } from './types';
import { Header } from './components/Header';
import { ExpenseForm } from './components/ExpenseForm';
import { ExpenseList } from './components/ExpenseList';
import { InstructionModal } from './components/InstructionModal';
import { generateSqlForExpense, generateSqlForUpdate, generateRegistrationEmail, generateSqlForDelete } from './services/geminiService';
import { RecapView } from './components/RecapView';
import { LandingPage } from './components/LandingPage';
import { ExpenseDetailModal } from './components/ExpenseDetailModal';
import { AccountView } from './components/AccountView';
import { AuthModal } from './components/AuthModal';


type View = 'expense' | 'recap' | 'account';

const App: React.FC = () => {
    // Global State
    const [allExpenses, setAllExpenses] = useState<Expense[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [currentUser, setCurrentUser] = useState<User | null>(null);

    // UI State
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [showInstructions, setShowInstructions] = useState<boolean>(false);
    const [sqlStatement, setSqlStatement] = useState<string>('');
    const [modalTitle, setModalTitle] = useState<string>('');
    const [view, setView] = useState<View>('expense');
    const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
    const [exchangeRate, setExchangeRate] = useState<number>(4000);
    const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [authModalContent, setAuthModalContent] = useState('');

    // Load data from localStorage on initial render
    useEffect(() => {
        const storedUsers = localStorage.getItem('spending_tracker_users');
        const storedExpenses = localStorage.getItem('spending_tracker_expenses');
        const loggedInUserEmail = localStorage.getItem('spending_tracker_currentUser');
        
        const loadedUsers = storedUsers ? JSON.parse(storedUsers) : [];
        setUsers(loadedUsers);
        setAllExpenses(storedExpenses ? JSON.parse(storedExpenses) : []);
        
        if (loggedInUserEmail && loadedUsers.length > 0) {
            const user = loadedUsers.find((u: User) => u.email === loggedInUserEmail);
            if (user) {
                setCurrentUser(user);
            }
        }
    }, []);

    // Save data to localStorage whenever it changes
    useEffect(() => {
        localStorage.setItem('spending_tracker_users', JSON.stringify(users));
    }, [users]);
    
    useEffect(() => {
        localStorage.setItem('spending_tracker_expenses', JSON.stringify(allExpenses));
    }, [allExpenses]);

    // Handle user-specific expenses
    const userExpenses = currentUser ? allExpenses.filter(expense => expense.userId === currentUser.email) : [];

    const handleRegister = async (email: string) => {
        if (users.find(u => u.email === email)) {
            alert("This email is already registered.");
            return;
        }
        
        // In a real app, this would be a call to a secure backend.
        const response = await fetch('https://example.com/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email }),
        });

        // The following is the frontend simulation for this example app.
        // The backend would handle password generation and email sending.
        console.log("Simulating registration for:", email);
        console.log("In a real app, a backend would now generate a password and send an email.");
        
        const password = Math.random().toString(36).slice(-8);
        const newUser: User = { email, password, name: email.split('@')[0] };

        try {
            const emailContent = await generateRegistrationEmail(email, password);
            setAuthModalContent(emailContent);
            setShowAuthModal(true);
            setUsers(prev => [...prev, newUser]);
        } catch(e) {
            console.error("Failed to generate registration email:", e);
            alert(`Registration successful! Your password is ${password}. (Could not generate welcome email).`);
            setUsers(prev => [...prev, newUser]);
        }
    };

    const handleLogin = (email: string, password: string): boolean => {
        const user = users.find(u => u.email === email && u.password === password);
        if (user) {
            setCurrentUser(user);
            localStorage.setItem('spending_tracker_currentUser', user.email);
            return true;
        }
        return false;
    };

    const handleLogout = () => {
        setCurrentUser(null);
        localStorage.removeItem('spending_tracker_currentUser');
        setView('expense');
    };
    
    const handleUpdateUser = (updatedUser: User) => {
        setUsers(prevUsers => prevUsers.map(u => u.email === updatedUser.email ? updatedUser : u));
        setCurrentUser(updatedUser);
    };

    const handleSaveExpense = useCallback(async (data: Omit<Expense, 'id' | 'date' | 'userId'> & { id?: number }) => {
        if (!currentUser) return;

        setIsSubmitting(true);
        setError(null);

        try {
            if (data.id && editingExpense) { // Editing existing expense
                const updatedExpense: Expense = {
                    ...editingExpense,
                    ...data,
                    userId: currentUser.email,
                };
                const formattedSql = await generateSqlForUpdate(updatedExpense);
                setAllExpenses(prev => prev.map(e => e.id === updatedExpense.id ? updatedExpense : e));
                setSqlStatement(formattedSql);
                setModalTitle("Update Expense in Database");
            } else { // Adding new expense
                const newExpense: Expense = {
                    ...data,
                    id: Date.now(),
                    date: new Date().toISOString().split('T')[0],
                    userId: currentUser.email,
                };
                const formattedSql = await generateSqlForExpense(newExpense);
                setAllExpenses(prev => [newExpense, ...prev]);
                setSqlStatement(formattedSql);
                setModalTitle("Save New Expense to Database");
            }

            setShowInstructions(true);
            setEditingExpense(null);
        } catch (err) {
            console.error("Failed to generate SQL:", err);
            setError('Could not generate SQL for the database. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    }, [editingExpense, currentUser]);

    const handleDeleteExpense = async (expenseId: number) => {
        const isConfirmed = window.confirm('Are you sure you want to delete this expense? This action cannot be undone.');
        if (!isConfirmed) {
            return;
        }

        try {
            const formattedSql = await generateSqlForDelete(expenseId);
            setSqlStatement(formattedSql);
            setModalTitle("Delete Expense from Database");
            setShowInstructions(true);
            
            setAllExpenses(prev => prev.filter(e => e.id !== expenseId));
            if(selectedExpense?.id === expenseId) {
                setSelectedExpense(null);
            }

        } catch (err) {
            console.error("Failed to generate SQL for deletion:", err);
            setError('Could not generate SQL to delete the expense. Please try again.');
        }
    };
    
    const handleStartEdit = (expense: Expense) => {
        setSelectedExpense(null);
        setEditingExpense(expense);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    
    const handleCancelForm = () => {
        setEditingExpense(null);
    }

    const handleViewDetails = (expense: Expense) => {
        setSelectedExpense(expense);
    };

    const handleCloseDetails = () => {
        setSelectedExpense(null);
    };
    
    const totalSpending = userExpenses.reduce((acc, expense) => {
        if (!acc[expense.currency]) {
            acc[expense.currency] = 0;
        }
        acc[expense.currency] += expense.amount;
        return acc;
    }, {} as Record<Currency, number>);

    if (!currentUser) {
        return (
            <>
              <LandingPage onLogin={handleLogin} onRegister={handleRegister} />
              {showAuthModal && (
                <AuthModal
                  emailContent={authModalContent}
                  onClose={() => setShowAuthModal(false)}
                />
              )}
            </>
          );
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 font-sans">
            <Header totalSpending={totalSpending} user={currentUser} />

            <nav className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 sticky top-0 z-10">
                <div className="container mx-auto max-w-2xl flex">
                    <button 
                        onClick={() => setView('expense')} 
                        className={`px-4 py-3 text-sm font-medium transition-colors ${view === 'expense' ? 'border-b-2 border-blue-600 text-blue-600 dark:text-blue-400' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`}
                    >
                        Expense
                    </button>
                    <button 
                        onClick={() => setView('recap')} 
                        className={`px-4 py-3 text-sm font-medium transition-colors ${view === 'recap' ? 'border-b-2 border-blue-600 text-blue-600 dark:text-blue-400' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`}
                    >
                        Recap
                    </button>
                    <button 
                        onClick={() => setView('account')} 
                        className={`px-4 py-3 text-sm font-medium transition-colors ${view === 'account' ? 'border-b-2 border-blue-600 text-blue-600 dark:text-blue-400' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`}
                    >
                        Account
                    </button>
                </div>
            </nav>
            
            <main className="container mx-auto p-4 pb-24 max-w-2xl">
                {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">{error}</div>}

                {view === 'expense' && (
                    <>
                        <ExpenseForm 
                            onSave={handleSaveExpense} 
                            isSubmitting={isSubmitting} 
                            onCancel={handleCancelForm}
                            expenseToEdit={editingExpense}
                        />
                        <div className="mt-8">
                            <ExpenseList 
                                expenses={userExpenses} 
                                onEdit={handleStartEdit} 
                                onViewDetails={handleViewDetails}
                                onDelete={handleDeleteExpense}
                            />
                        </div>
                    </>
                )}

                {view === 'recap' && (
                    <RecapView 
                        expenses={userExpenses} 
                        initialRate={exchangeRate} 
                        onRateUpdate={setExchangeRate} 
                    />
                )}

                {view === 'account' && (
                   <AccountView 
                        user={currentUser}
                        onLogout={handleLogout}
                        onUpdateUser={handleUpdateUser}
                   />
                )}
            </main>

            {selectedExpense && (
                <ExpenseDetailModal
                    expense={selectedExpense}
                    onClose={handleCloseDetails}
                    onEdit={handleStartEdit}
                    onDelete={handleDeleteExpense}
                />
            )}

            {showInstructions && (
                <InstructionModal 
                    sqlStatement={sqlStatement} 
                    onClose={() => setShowInstructions(false)} 
                    title={modalTitle}
                />
            )}
        </div>
    );
};

export default App;
