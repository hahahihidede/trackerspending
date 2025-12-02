import React, { useState } from 'react';
import { CloseIcon } from './icons';

interface InstructionModalProps {
    sqlStatement: string;
    onClose: () => void;
    title: string;
}

const mysqlTableSchema = `
CREATE TABLE expenses (
  id BIGINT PRIMARY KEY,
  date DATE NOT NULL,
  description VARCHAR(255) NOT NULL,
  category VARCHAR(50),
  amount DECIMAL(10, 2) NOT NULL,
  currency VARCHAR(3) NOT NULL,
  note VARCHAR(255) NULL,
  invoiceImage LONGTEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
`.trim();

export const InstructionModal: React.FC<InstructionModalProps> = ({ sqlStatement, onClose, title }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(sqlStatement);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6 sticky top-0 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{title}</h2>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100">
                        <CloseIcon />
                    </button>
                </div>
                
                <div className="p-6 space-y-4 text-slate-700 dark:text-slate-300">
                    <p>Your expense has been formatted as a SQL statement. To add it to your MySQL database, follow these steps.</p>
                    
                    <div className="space-y-2">
                        <h3 className="font-semibold text-lg">Step 1: Your SQL Statement</h3>
                        <p>This is the SQL command generated for your expense. Run this in your MySQL client to save the record.</p>
                        <div className="relative">
                            <pre className="bg-slate-100 dark:bg-slate-900 p-4 rounded-md text-sm overflow-x-auto">
                                <code>{sqlStatement}</code>
                            </pre>
                             <button
                                onClick={handleCopy}
                                className="absolute top-2 right-2 px-3 py-1 text-sm bg-blue-500 text-white rounded-md hover:bg-blue-600"
                            >
                                {copied ? 'Copied!' : 'Copy'}
                            </button>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <h3 className="font-semibold text-lg">Step 2: MySQL Table Setup (One-time)</h3>
                        <p>If you haven't already, create a table in your database with the following schema:</p>
                        <pre className="bg-slate-100 dark:bg-slate-900 p-4 rounded-md text-sm overflow-x-auto">
                           <code>{mysqlTableSchema}</code>
                        </pre>
                    </div>

                     <div className="space-y-2">
                         <h3 className="font-semibold text-lg">Step 3: Connect and Execute</h3>
                        <p>1. Connect to your MySQL database using a command-line client or a GUI tool (like MySQL Workbench, DBeaver, or TablePlus).</p>
                        <p>2. Select the database where you created your <code className="bg-slate-200 dark:bg-slate-700 px-1 rounded">expenses</code> table.</p>
                        <p>3. Paste and run the SQL statement from Step 1.</p>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Note: For a production app, you would build a backend API to handle the database connection and execute these queries securely.</p>
                    </div>
                </div>

                <div className="p-6 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-700 text-right">
                    <button 
                        onClick={onClose} 
                        className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                        Got it
                    </button>
                </div>
            </div>
        </div>
    );
};
