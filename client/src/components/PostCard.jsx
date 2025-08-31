import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth'; // We need the current user
import { HeartIcon, CommentIcon } from './common/Icons.jsx';

// It now receives ALL necessary data as props
const PostCard = ({ post, allUsers = [] }) => {
    const { user: currentUser } = useAuth();
    const author = allUsers.find(u => u.id === post.authorId);

    // Defensive check in case author isn't found
    if (!author) return null; 

    const [isLiked, setIsLiked] = useState(post.likes.includes(currentUser.id));
    const [likeCount, setLikeCount] = useState(post.likes.length);

    const handleLike = () => {
        setIsLiked(!isLiked);
        setLikeCount(isLiked ? likeCount - 1 : likeCount + 1);
    };

    return (
        // ... The JSX for the card is the same
        <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 shadow-lg transform transition-all duration-300 hover:scale-[1.02] hover:shadow-purple-500/20"> <div className="flex items-center mb-4"> <img src={author.profilePicture} className="w-12 h-12 rounded-full mr-4" alt={author.name} /> <div> <p className="font-bold text-white">{author.name}</p> <p className="text-sm text-gray-400">{post.timestamp}</p> </div> </div> <p className="text-gray-300 mb-4">{post.content}</p> <div className="flex items-center text-gray-400 space-x-6"> <button onClick={handleLike} className={`flex items-center space-x-2 hover:text-pink-500 transition-colors ${isLiked ? 'text-pink-500' : ''}`}> <HeartIcon filled={isLiked} /> <span>{likeCount}</span> </button> <button className="flex items-center space-x-2 hover:text-cyan-400 transition-colors"> <CommentIcon /> <span>{post.comments.length}</span> </button> </div> </div>
    );
};

export default PostCard;