import React from 'react';
import PostCard from '../components/PostCard.jsx';
import PostCardSkeleton from '../components/common/PostCardSkeleton.jsx';
import { useApi } from '../hooks/useApi.js';
import { api } from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';

const HomePage = () => {
    const { data: posts, isLoading: postsLoading } = useApi(api.getPosts);
    const { data: allUsers, isLoading: usersLoading } = useApi(api.getUsers);
    const { user: currentUser } = useAuth();

    const isLoading = postsLoading || usersLoading;

    return (
        <div className="animate-fade-in space-y-6">
            <div className="bg-gray-800 p-4 rounded-xl shadow-lg flex items-center">
                <img src={currentUser.profilePicture} className="w-12 h-12 rounded-full mr-4" alt="My Avatar" />
                <button className="w-full text-left bg-gray-700 hover:bg-gray-600 text-gray-400 font-semibold py-3 px-4 rounded-full transition-colors">
                    What's the buzz, {currentUser.name}?
                </button>
            </div>
            
            {isLoading ? (
                <>
                    <PostCardSkeleton />
                    <PostCardSkeleton />
                </>
            ) : (
                posts.map(post => 
                    <PostCard key={post.id} post={post} allUsers={allUsers} />
                )
            )}
        </div>
    );
};

// --- ENSURING CORRECT EXPORT ---
export default HomePage;