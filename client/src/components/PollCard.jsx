import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { api } from '../services/api.js';

const ANON_AVATAR = 'https://placehold.co/100x100/1F2937/9CA3AF?text=%3F&font=inter';

const PollCard = ({ post, allUsers = [] }) => {
    const { user: currentUser } = useAuth();
    const [pollOptions, setPollOptions] = useState(post.pollOptions || []);
    const [hasVoted, setHasVoted] = useState(
        post.pollOptions?.some(opt => opt.votes?.some(v => v === currentUser._id || v._id === currentUser._id)) || false
    );

    const isAnonymousPost = post.isAnonymous;
    const author = isAnonymousPost
        ? { _id: 'anonymous', name: 'Anonymous DRAITian', profilePicture: ANON_AVATAR }
        : allUsers.find(u => u._id === post.user._id || u.id === post.user._id);

    const totalVotes = pollOptions.reduce((sum, opt) => sum + (opt.votes?.length || 0), 0);

    const handleVote = async (optionIndex) => {
        if (hasVoted) return;
        try {
            const updatedOptions = await api.votePoll(post._id, optionIndex);
            setPollOptions(updatedOptions);
            setHasVoted(true);
        } catch (error) {
            console.error("Failed to vote:", error);
            alert(error?.response?.data?.message || 'Failed to vote.');
        }
    };

    if (!author) return <div className="text-gray-500">Loading...</div>;

    return (
        <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 shadow-lg">
            {/* Header */}
            <div className="flex items-center mb-4">
                <img src={author.profilePicture} className="w-12 h-12 rounded-full mr-4" alt={author.name} />
                <div>
                    <div className="flex items-center space-x-2">
                        <p className="font-bold text-white">{author.name}</p>
                        {isAnonymousPost && <span className="text-lg">🎭</span>}
                        <span className="bg-purple-600/30 text-purple-300 text-xs px-2 py-0.5 rounded-full">📊 Poll</span>
                    </div>
                    <p className="text-sm text-gray-400">{new Date(post.createdAt).toLocaleString()}</p>
                </div>
            </div>

            {/* Poll Question */}
            <h3 className="text-lg font-bold text-white mb-4">{post.pollQuestion}</h3>

            {/* Poll Options */}
            <div className="space-y-3">
                {pollOptions.map((option, index) => {
                    const voteCount = option.votes?.length || 0;
                    const percentage = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
                    const userVotedThis = option.votes?.some(v => v === currentUser._id || v._id === currentUser._id);

                    return (
                        <button
                            key={index}
                            onClick={() => handleVote(index)}
                            disabled={hasVoted}
                            className={`relative w-full text-left p-3 rounded-xl border transition-all duration-300 overflow-hidden ${
                                hasVoted
                                    ? userVotedThis 
                                        ? 'border-purple-500 bg-gray-700/50' 
                                        : 'border-gray-600 bg-gray-700/30'
                                    : 'border-gray-600 bg-gray-700/30 hover:border-purple-400 hover:bg-gray-700/60 cursor-pointer'
                            }`}
                        >
                            {/* Animated fill bar */}
                            {hasVoted && (
                                <div
                                    className="absolute inset-0 bg-gradient-to-r from-purple-600/30 to-indigo-600/20 rounded-xl transition-all duration-1000 ease-out"
                                    style={{ width: `${percentage}%` }}
                                />
                            )}
                            <div className="relative flex justify-between items-center">
                                <span className={`font-medium ${userVotedThis ? 'text-purple-300' : 'text-gray-200'}`}>
                                    {userVotedThis && '✓ '}{option.text}
                                </span>
                                {hasVoted && (
                                    <span className="text-sm font-bold text-gray-300 ml-2">
                                        {percentage}%
                                    </span>
                                )}
                            </div>
                        </button>
                    );
                })}
            </div>

            {/* Total votes */}
            <p className="text-gray-500 text-sm mt-3">
                {totalVotes} vote{totalVotes !== 1 ? 's' : ''}
                {!hasVoted && ' • Click to vote'}
            </p>
        </div>
    );
};

export default PollCard;
