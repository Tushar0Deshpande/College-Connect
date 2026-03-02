import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { api } from '../services/api.js';

const ANON_AVATAR = 'https://placehold.co/100x100/1F2937/9CA3AF?text=%3F&font=inter';

const REACTION_MAP = {
    fire: '🔥',
    laugh: '😂',
    cry: '😭',
    skull: '💀',
};

const ConfessionCard = ({ confession }) => {
    const { user: currentUser } = useAuth();
    
    const [reactionCounts, setReactionCounts] = useState({
        fire: confession.reactions?.fire?.length || 0,
        laugh: confession.reactions?.laugh?.length || 0,
        cry: confession.reactions?.cry?.length || 0,
        skull: confession.reactions?.skull?.length || 0,
    });

    const [userReactions, setUserReactions] = useState({
        fire: confession.reactions?.fire?.some(id => id === currentUser._id) || false,
        laugh: confession.reactions?.laugh?.some(id => id === currentUser._id) || false,
        cry: confession.reactions?.cry?.some(id => id === currentUser._id) || false,
        skull: confession.reactions?.skull?.some(id => id === currentUser._id) || false,
    });

    const handleReaction = async (reaction) => {
        // Optimistic UI
        const wasActive = userReactions[reaction];
        setUserReactions(prev => ({ ...prev, [reaction]: !wasActive }));
        setReactionCounts(prev => ({ ...prev, [reaction]: wasActive ? prev[reaction] - 1 : prev[reaction] + 1 }));

        try {
            const result = await api.reactToConfession(confession._id, reaction);
            setReactionCounts(result.reactionCounts);
            setUserReactions(result.userReactions);
        } catch (error) {
            console.error("Failed to react:", error);
            // Revert
            setUserReactions(prev => ({ ...prev, [reaction]: wasActive }));
            setReactionCounts(prev => ({ ...prev, [reaction]: wasActive ? prev[reaction] + 1 : prev[reaction] - 1 }));
        }
    };

    return (
        <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-2xl p-6 shadow-lg transition-all duration-300 hover:shadow-purple-500/10">
            {/* Header */}
            <div className="flex items-center mb-4">
                <img src={ANON_AVATAR} className="w-10 h-10 rounded-full mr-3" alt="Anonymous" />
                <div>
                    <div className="flex items-center space-x-2">
                        <p className="font-bold text-gray-300">Anonymous DRAITian</p>
                        <span className="text-lg">🎭</span>
                    </div>
                    <p className="text-xs text-gray-500">{new Date(confession.createdAt).toLocaleString()}</p>
                </div>
            </div>

            {/* Content */}
            <p className="text-gray-200 text-lg leading-relaxed mb-5 italic">"{confession.content}"</p>

            {/* Reaction Bar */}
            <div className="flex items-center space-x-2 border-t border-gray-700 pt-4">
                {Object.entries(REACTION_MAP).map(([key, emoji]) => (
                    <button
                        key={key}
                        onClick={() => handleReaction(key)}
                        className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-full transition-all duration-200 ${
                            userReactions[key]
                                ? 'bg-purple-600/30 border border-purple-500 scale-105'
                                : 'bg-gray-700/50 border border-gray-600 hover:bg-gray-700 hover:border-gray-500'
                        }`}
                    >
                        <span className="text-lg">{emoji}</span>
                        {reactionCounts[key] > 0 && (
                            <span className={`text-sm font-bold ${userReactions[key] ? 'text-purple-300' : 'text-gray-400'}`}>
                                {reactionCounts[key]}
                            </span>
                        )}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default ConfessionCard;
