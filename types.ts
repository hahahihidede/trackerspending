export enum Currency {
    IDR = 'IDR',
    MYR = 'MYR',
}

export interface Expense {
    id: number;
    userId: string; // User's email
    date: string;
    description: string;
    amount: number;
    currency: Currency;
    category: string;
    note?: string;
    invoiceImage?: string;
}

export interface User {
    email: string;
    password: string;
    name?: string;
    profilePicture?: string;
}