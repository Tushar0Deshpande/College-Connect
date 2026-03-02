import React, { useState, useRef } from 'react';
import { useAuth } from '../hooks/useAuth.js';
import { api } from '../services/api.js';
import Button from '../components/common/Button.jsx';

const ProfilePage = () => {
    const { user, updateUserState } = useAuth();

    const [name, setName] = useState(user.name);
    const [bio, setBio] = useState(user.bio || '');
    const [interests, setInterests] = useState((user.interests || []).join(', '));
    const [profilePicPreview, setProfilePicPreview] = useState(null);
    const [profilePicBase64, setProfilePicBase64] = useState(null);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');
    const fileInputRef = useRef(null);

    const handleProfilePicSelect = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.size > 2 * 1024 * 1024) {
            alert('Profile picture must be under 2MB.');
            return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
            setProfilePicPreview(reader.result);
            setProfilePicBase64(reader.result);
        };
        reader.readAsDataURL(file);
        e.target.value = '';
    };

    const removeSelectedPic = () => {
        setProfilePicPreview(null);
        setProfilePicBase64(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setMessage('');
        try {
            const interestsArray = interests.split(',').map(item => item.trim()).filter(Boolean);
            const profileData = { name, bio, interests: interestsArray };
            
            if (profilePicBase64) {
                profileData.profilePicture = profilePicBase64;
            }

            const updatedUser = await api.updateProfile(profileData);
            updateUserState(updatedUser);
            setProfilePicPreview(null);
            setProfilePicBase64(null);
            setMessage('Profile updated successfully!');
        } catch (error) {
            setMessage('Failed to update profile');
            console.error("Failed to update profile", error);
        } finally {
            setSaving(false);
        }
    };

    const badge = user.badge || '🥉';
    const badgeTitle = user.badgeTitle || 'Fresher';
    const karma = user.karma || 0;
    const streak = user.streak || 0;

    return (
        <div className="animate-fade-in max-w-2xl mx-auto">
            <div className="bg-gray-800 rounded-2xl shadow-lg border border-gray-700 overflow-hidden">
                {/* Cover / Header */}
                <div className="h-32 bg-gradient-to-r from-purple-600 to-indigo-600"></div>
                
                <form onSubmit={handleSubmit} className="px-8 pb-8">
                    {/* Profile Picture with File Picker */}
                    <div className="flex flex-col items-center -mt-16 mb-6">
                        <div className="relative group">
                            <img 
                                src={profilePicPreview || user.profilePicture} 
                                className="w-32 h-32 rounded-full border-4 border-gray-800 shadow-lg object-cover" 
                                alt="My Profile"
                            />
                            <button 
                                type="button"
                                onClick={() => fileInputRef.current.click()}
                                className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                            >
                                <span className="text-white text-sm font-medium">📷 Change</span>
                            </button>
                            <input 
                                type="file" 
                                ref={fileInputRef} 
                                onChange={handleProfilePicSelect} 
                                accept="image/*" 
                                className="hidden" 
                            />
                        </div>
                        {profilePicPreview && (
                            <button type="button" onClick={removeSelectedPic}
                                className="mt-2 text-xs text-red-400 hover:text-red-300">
                                ✕ Remove new photo
                            </button>
                        )}
                        <p className="text-xs text-gray-500 mt-2">Click on photo to change (max 2MB)</p>
                    </div>

                    {/* Karma & Badge Stats */}
                    <div className="grid grid-cols-3 gap-3 mb-6">
                        <div className="bg-gray-700/50 rounded-xl p-4 text-center">
                            <p className="text-2xl font-bold text-purple-400">{badge}</p>
                            <p className="text-sm text-gray-400">{badgeTitle}</p>
                        </div>
                        <div className="bg-gray-700/50 rounded-xl p-4 text-center">
                            <p className="text-2xl font-bold text-purple-400">{karma}</p>
                            <p className="text-sm text-gray-400">Karma ✨</p>
                        </div>
                        <div className="bg-gray-700/50 rounded-xl p-4 text-center">
                            <p className="text-2xl font-bold text-orange-400">{streak > 0 ? `🔥 ${streak}` : '—'}</p>
                            <p className="text-sm text-gray-400">Streak</p>
                        </div>
                    </div>

                    {/* Name */}
                    <div className="mb-4">
                        <label className="text-sm font-medium text-gray-400 block mb-2">Display Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full bg-gray-700 text-white text-lg font-semibold px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                        />
                    </div>

                    {/* Email (read-only) */}
                    <div className="mb-4">
                        <label className="text-sm font-medium text-gray-400 block mb-2">Email</label>
                        <input
                            type="email"
                            value={user.email}
                            disabled
                            className="w-full bg-gray-700/50 text-gray-400 px-4 py-3 rounded-lg cursor-not-allowed"
                        />
                    </div>

                    {/* Bio */}
                    <div className="mb-4">
                        <label className="text-sm font-medium text-gray-400 block mb-2">Bio</label>
                        <textarea
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 h-24"
                            placeholder="Tell everyone a bit about yourself..."
                        />
                    </div>

                    {/* Interests */}
                    <div className="mb-6">
                        <label className="text-sm font-medium text-gray-400 block mb-2">Interests (comma separated)</label>
                        <input
                            type="text"
                            value={interests}
                            onChange={(e) => setInterests(e.target.value)}
                            className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
                            placeholder="e.g., Coding, Music, Gaming, Cricket"
                        />
                        {/* Show interest tags */}
                        <div className="flex flex-wrap gap-2 mt-3">
                            {interests.split(',').map((int, i) => int.trim() && (
                                <span key={i} className="bg-purple-600/20 text-purple-300 text-sm px-3 py-1 rounded-full">
                                    {int.trim()}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="bg-gray-700/50 rounded-lg p-4 text-center">
                            <p className="text-2xl font-bold text-purple-400">{(user.friends || []).length}</p>
                            <p className="text-sm text-gray-400">Friends</p>
                        </div>
                        <div className="bg-gray-700/50 rounded-lg p-4 text-center">
                            <p className="text-2xl font-bold text-purple-400">{(user.interests || []).length}</p>
                            <p className="text-sm text-gray-400">Interests</p>
                        </div>
                    </div>

                    {/* Success/Error Message */}
                    {message && (
                        <div className={`mb-4 px-4 py-3 rounded-lg text-sm text-center ${
                            message.includes('success') 
                                ? 'bg-green-900/50 border border-green-500 text-green-300' 
                                : 'bg-red-900/50 border border-red-500 text-red-300'
                        }`}>
                            {message}
                        </div>
                    )}

                    <Button type="submit" fullWidth disabled={saving}>
                        {saving ? 'Saving...' : 'Save Changes'}
                    </Button>
                </form>
            </div>
        </div>
    );
};

export default ProfilePage;