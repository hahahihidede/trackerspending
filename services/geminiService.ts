import { GoogleGenAI } from "@google/genai";
import { Expense, User } from '../types';

const ai = new GoogleGenAI({apiKey: process.env.API_KEY});

const escapeSqlString = (value: string | number | undefined | null) => {
    if (typeof value === 'string') {
        return value.replace(/'/g, "''");
    }
    if (value === undefined || value === null) {
        return 'NULL';
    }
    return value;
};

export const generateSqlForExpense = async (expense: Expense): Promise<string> => {
    try {
        const prompt = `
            Generate a SQL INSERT statement for a table named 'expenses'.
            The table has the following columns: id (BIGINT), userId (VARCHAR), date (DATE), description (VARCHAR), category (VARCHAR), amount (DECIMAL), currency (VARCHAR), note (VARCHAR), invoiceImage (LONGTEXT).
            Here is the data for the new row:
            - id: ${expense.id}
            - userId: '${escapeSqlString(expense.userId)}'
            - date: '${expense.date}'
            - description: '${escapeSqlString(expense.description)}'
            - category: '${escapeSqlString(expense.category)}'
            - amount: ${expense.amount}
            - currency: '${expense.currency}'
            - note: ${expense.note ? `'${escapeSqlString(expense.note)}'` : 'NULL'}
            - invoiceImage: ${expense.invoiceImage ? `'${escapeSqlString(expense.invoiceImage)}'` : 'NULL'}
            
            Provide only the SQL statement as a single line of code, without any explanation or markdown formatting.
        `;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });
        
        const sqlText = response.text?.trim();
        if (!sqlText) throw new Error("Received empty response from API");
        return sqlText;

    } catch (error) {
        console.error('Error calling Gemini API for INSERT:', error);
        const noteValue = expense.note ? `'${escapeSqlString(expense.note)}'` : 'NULL';
        const imageValue = expense.invoiceImage ? `'${escapeSqlString(expense.invoiceImage)}'` : 'NULL';
        return `INSERT INTO expenses (id, userId, date, description, category, amount, currency, note, invoiceImage) VALUES (${expense.id}, '${escapeSqlString(expense.userId)}', '${expense.date}', '${escapeSqlString(expense.description)}', '${escapeSqlString(expense.category)}', ${expense.amount}, '${expense.currency}', ${noteValue}, ${imageValue});`;
    }
};

export const generateSqlForUpdate = async (expense: Expense): Promise<string> => {
    try {
        const prompt = `
            Generate a SQL UPDATE statement for a table named 'expenses'.
            Update the row with id = ${expense.id}.
            The table has the following columns: date (DATE), description (VARCHAR), category (VARCHAR), amount (DECIMAL), currency (VARCHAR), note (VARCHAR), invoiceImage (LONGTEXT).
            Set the following new values:
            - date: '${expense.date}'
            - description: '${escapeSqlString(expense.description)}'
            - category: '${escapeSqlString(expense.category)}'
            - amount: ${expense.amount}
            - currency: '${expense.currency}'
            - note: ${expense.note ? `'${escapeSqlString(expense.note)}'` : 'NULL'}
            - invoiceImage: ${expense.invoiceImage ? `'${escapeSqlString(expense.invoiceImage)}'` : 'NULL'}
            
            Provide only the SQL statement as a single line of code, without any explanation or markdown formatting.
        `;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });

        const sqlText = response.text?.trim();
        if (!sqlText) throw new Error("Received empty response from API");
        return sqlText;
    } catch (error) {
        console.error('Error calling Gemini API for UPDATE:', error);
        const noteValue = expense.note ? `'${escapeSqlString(expense.note)}'` : 'NULL';
        const imageValue = expense.invoiceImage ? `'${escapeSqlString(expense.invoiceImage)}'` : 'NULL';
        return `UPDATE expenses SET date = '${expense.date}', description = '${escapeSqlString(expense.description)}', category = '${escapeSqlString(expense.category)}', amount = ${expense.amount}, currency = '${expense.currency}', note = ${noteValue}, invoiceImage = ${imageValue} WHERE id = ${expense.id};`;
    }
};

export const generateSqlForDelete = async (expenseId: number): Promise<string> => {
    try {
        const prompt = `Generate a SQL DELETE statement for a table named 'expenses' to delete the row where the id is ${expenseId}. Provide only the SQL statement as a single line of code, without any explanation or markdown formatting.`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });

        const sqlText = response.text?.trim();
        if (!sqlText) throw new Error("Received empty response from API");
        return sqlText;
    } catch (error) {
        console.error('Error calling Gemini API for DELETE:', error);
        return `DELETE FROM expenses WHERE id = ${expenseId};`;
    }
};


export const generateRegistrationEmail = async (email: string, password: string): Promise<string> => {
    try {
        const prompt = `
            Generate a friendly and concise welcome email body for a new user of the "Daily Spending Tracker" application.
            The user's email is: ${email}
            The user's temporary password is: ${password}
            The tone should be welcoming and informative.
            The output should be plain text, suitable for displaying in a simple text area. Do not use markdown.
            Include the email and password clearly.
        `;
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
        });
        const emailText = response.text?.trim();
        if (!emailText) throw new Error("Received empty response from API");
        return emailText;
    } catch (error) {
        console.error('Error calling Gemini API for registration email:', error);
        return `Welcome to Daily Spending Tracker!\n\nYour account has been created successfully.\n\nEmail: ${email}\nPassword: ${password}\n\nYou can now log in to the application.`;
    }
};
