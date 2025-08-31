import React from 'react';
// Corrected import path to the hook by removing the file extension
import { useAuth } from '../hooks/useAuth';

const ProfilePage = () => {
    // We get the currently logged-in user from our global auth hook
    const { user } = useAuth();

    // A check to prevent errors if the user data hasn't loaded yet
    if (!user) {
        return null; // Or a loading spinner
    }

    return (
        <div className="bg-gray-800 rounded-2xl shadow-lg p-8 animate-fade-in border border-gray-700">
            <div className="text-center">
                <img src={user.profilePicture} className="w-32 h-32 rounded-full mx-auto border-4 border-purple-500 mb-4" alt="My Profile"/>
                <h2 className="text-4xl font-bold text-white">{user.name}</h2>
                <p className="text-gray-300 mt-4 max-w-md mx-auto">{user.bio}</p>
                <div className="mt-6 flex flex-wrap justify-center gap-2">
                    {user.interests && user.interests.map(interest => (
                        <span key={interest} className="bg-gray-700 text-purple-300 text-sm font-medium px-4 py-2 rounded-full transform transition-transform hover:scale-110 cursor-pointer">{interest}</span>
                    ))}
                </div>
                 <button className="mt-8 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold py-3 px-8 rounded-full shadow-lg transition-transform transform hover:scale-105">
                    Edit Profile
                </button>
            </div>
        </div>
    );
};

// --- THIS WAS THE MISSING LINE ---
export default ProfilePage;

