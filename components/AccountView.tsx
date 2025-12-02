import React, { useState } from 'react';
import { User } from '../types';
import { UserIcon, LockIcon, LogoutIcon } from './icons';

interface AccountViewProps {
    user: User;
    onUpdateUser: (updatedUser: User) => void;
    onLogout: () => void;
}

export const AccountView: React.FC<AccountViewProps> = ({ user, onUpdateUser, onLogout }) => {
    const [name, setName] = useState(user.name || '');
    const [profilePicture, setProfilePicture] = useState(user.profilePicture || null);
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const handleProfileUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        onUpdateUser({ ...user, name, profilePicture: profilePicture || undefined });
        alert('Profile updated successfully!');
    };

    const handlePasswordChange = (e: React.FormEvent) => {
        e.preventDefault();
        if (oldPassword !== user.password) {
            alert('Old password is incorrect.');
            return;
        }
        if (newPassword !== confirmPassword) {
            alert('New passwords do not match.');
            return;
        }
        if (newPassword.length < 6) {
            alert('New password must be at least 6 characters long.');
            return;
        }
        onUpdateUser({ ...user, password: newPassword });
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
        alert('Password changed successfully!');
    };
    
    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setProfilePicture(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Profile Details Section */}
            <div className="p-6 bg-white dark:bg-slate-800 rounded-xl shadow-lg">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <UserIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                    Profile Details
                </h2>
                <form onSubmit={handleProfileUpdate} className="space-y-4">
                     <div className="flex items-center space-x-4">
                        {profilePicture ? (
                             <img src={profilePicture} alt="Profile Preview" className="h-20 w-20 rounded-full object-cover"/>
                        ) : (
                             <div className="h-20 w-20 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-500">
                                <UserIcon className="h-10 w-10" />
                            </div>
                        )}
                        <div>
                             <label htmlFor="profile-picture-upload" className="cursor-pointer px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-600 rounded-md hover:bg-slate-200 dark:hover:bg-slate-500">
                                Change Picture
                            </label>
                            <input
                                type="file"
                                id="profile-picture-upload"
                                accept="image/*"
                                onChange={handleImageUpload}
                                className="hidden"
                            />
                        </div>
                    </div>
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-slate-600 dark:text-slate-400">Name</label>
                        <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your Name" className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md"/>
                    </div>
                     <div>
                        <label htmlFor="email" className="block text-sm font-medium text-slate-600 dark:text-slate-400">Email</label>
                        <input id="email" type="email" value={user.email} disabled className="mt-1 block w-full px-3 py-2 bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md text-slate-500 cursor-not-allowed"/>
                    </div>
                    <div className="text-right">
                        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">Save Profile</button>
                    </div>
                </form>
            </div>
            
            {/* Change Password Section */}
            <div className="p-6 bg-white dark:bg-slate-800 rounded-xl shadow-lg">
                <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <LockIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                    Change Password
                </h2>
                <form onSubmit={handlePasswordChange} className="space-y-4">
                    <div>
                        <label htmlFor="old-password" >Old Password</label>
                        <input id="old-password" type="password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md"/>
                    </div>
                    <div>
                        <label htmlFor="new-password">New Password</label>
                        <input id="new-password" type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md"/>
                    </div>
                    <div>
                        <label htmlFor="confirm-password">Confirm New Password</label>
                        <input id="confirm-password" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required className="mt-1 block w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md"/>
                    </div>
                    <div className="text-right">
                        <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700">Change Password</button>
                    </div>
                </form>
            </div>

            {/* Logout Section */}
             <div className="p-6 bg-white dark:bg-slate-800 rounded-xl shadow-lg flex justify-between items-center">
                <div>
                     <h2 className="text-xl font-bold">Logout</h2>
                     <p className="text-slate-500 dark:text-slate-400 text-sm">End your current session.</p>
                </div>
                <button onClick={onLogout} className="px-4 py-2 font-semibold text-red-600 bg-red-100 dark:bg-red-900/50 dark:text-red-400 rounded-md hover:bg-red-200 dark:hover:bg-red-900 flex items-center gap-2">
                    <LogoutIcon className="h-5 w-5" />
                    Logout
                </button>
            </div>
        </div>
    );
};
