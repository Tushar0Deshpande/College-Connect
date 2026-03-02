import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { HeartIcon, CommentIcon } from './common/Icons.jsx';
import { api } from '../services/api.js';

const ANON_AVATAR = 'https://placehold.co/100x100/1F2937/9CA3AF?text=%3F&font=inter';

const PostCard = ({ post, allUsers = [] }) => {
    const { user: currentUser } = useAuth();
    const [isLiked, setIsLiked] = useState(post.likes.some(like => like === currentUser._id || like._id === currentUser._id));
    const [likeCount, setLikeCount] = useState(post.likes.length);
    const [comments, setComments] = useState(post.comments || []);
    const [commentText, setCommentText] = useState('');
    const [isAnonComment, setIsAnonComment] = useState(false);
    
    const isAnonymousPost = post.isAnonymous;

    const author = isAnonymousPost 
        ? { _id: 'anonymous', name: 'Anonymous DRAITian', profilePicture: ANON_AVATAR }
        : allUsers.find(u => u._id === post.user._id || u.id === post.user._id);

    // Get badge for the author
    const authorBadge = !isAnonymousPost && author ? (author.badge || '') : '';
    const authorStreak = !isAnonymousPost && author ? (author.streak || 0) : 0;

    const handleLike = async () => {
        setIsLiked(!isLiked);
        setLikeCount(isLiked ? likeCount - 1 : likeCount + 1);
        try {
            await api.likePost(post._id);
        } catch (error) {
            console.error("Failed to like post:", error);
            setIsLiked(isLiked);
            setLikeCount(likeCount);
        }
    };

    const handleCommentSubmit = async (e) => {
        e.preventDefault();
        if (!commentText.trim()) return;
        try {
            const newCommentList = await api.commentOnPost(post._id, commentText, isAnonComment);
            setComments(newCommentList);
            setCommentText('');
            setIsAnonComment(false);
        } catch (error) {
            console.error("Failed to add comment:", error);
        }
    };

    if (!author) return <div className="text-gray-500">Loading author...</div>;

    return (
        <div className="bg-gray-800 border border-gray-700 rounded-2xl p-6 shadow-lg">
            {/* POST HEADER */}
            <div className="flex items-center mb-4">
                <img src={author.profilePicture} className="w-12 h-12 rounded-full mr-4" alt={author.name} />
                <div>
                    <div className="flex items-center space-x-2">
                        <p className="font-bold text-white">{author.name}</p>
                        {authorBadge && <span className="text-sm" title={author.badgeTitle}>{authorBadge}</span>}
                        {authorStreak > 0 && <span className="text-xs bg-orange-500/20 text-orange-400 px-1.5 py-0.5 rounded-full">🔥{authorStreak}</span>}
                        {isAnonymousPost && <span className="text-lg" title="Anonymous post">🎭</span>}
                    </div>
                    <p className="text-sm text-gray-400">{new Date(post.createdAt).toLocaleString()}</p>
                </div>
            </div>
            <p className="text-gray-300 mb-4">{post.content}</p>

            {/* POST IMAGES */}
            {post.images && post.images.length > 0 && (
                <div className={`mb-4 gap-2 rounded-xl overflow-hidden ${post.images.length === 1 ? '' : 'grid grid-cols-2'}`}>
                    {post.images.map((img, idx) => (
                        <img key={idx} src={img} alt={`Post attachment ${idx + 1}`}
                            className="w-full h-64 object-cover rounded-xl cursor-pointer hover:opacity-90 transition-opacity"
                            onClick={() => window.open(img, '_blank')} />
                    ))}
                </div>
            )}

            {/* LIKE/COMMENT BUTTONS */}
            <div className="flex items-center text-gray-400 space-x-6 border-b border-gray-700 pb-4">
                <button onClick={handleLike} className={`flex items-center space-x-2 hover:text-pink-500 transition-colors ${isLiked ? 'text-pink-500' : ''}`}>
                    <HeartIcon filled={isLiked} /> <span>{likeCount}</span>
                </button>
                <button className="flex items-center space-x-2 hover:text-cyan-400 transition-colors">
                    <CommentIcon /> <span>{comments.length}</span>
                </button>
            </div>

            {/* COMMENTS */}
            <div className="space-y-4 mt-4 max-h-48 overflow-y-auto pr-2">
                {comments.map((comment) => (
                    <div key={comment._id} className="flex items-start space-x-3">
                        <img src={comment.isAnonymous ? ANON_AVATAR : comment.profilePicture} className="w-8 h-8 rounded-full" alt={comment.isAnonymous ? 'Anonymous' : comment.name} />
                        <div className="bg-gray-700 rounded-lg p-3 w-full">
                            <div className="flex items-center space-x-2">
                                <p className="font-semibold text-white text-sm">{comment.isAnonymous ? 'Anonymous DRAITian' : comment.name}</p>
                                {comment.isAnonymous && <span className="text-xs">🎭</span>}
                            </div>
                            <p className="text-gray-300 text-sm">{comment.text}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* COMMENT FORM */}
            <form onSubmit={handleCommentSubmit} className="flex items-center space-x-3 mt-4">
                <img src={isAnonComment ? ANON_AVATAR : currentUser.profilePicture} className="w-10 h-10 rounded-full" alt="Your avatar" />
                <div className="flex-1 flex items-center bg-gray-700 rounded-full overflow-hidden">
                    <input type="text" value={commentText} onChange={(e) => setCommentText(e.target.value)}
                        className="flex-1 bg-transparent text-white px-4 py-2 focus:outline-none"
                        placeholder={isAnonComment ? "Comment anonymously..." : "Write a comment..."} />
                    <button type="button" onClick={() => setIsAnonComment(!isAnonComment)}
                        className={`px-2 py-1 mr-1 rounded-full text-sm transition-all ${isAnonComment ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-purple-400'}`}
                        title={isAnonComment ? 'Commenting anonymously' : 'Click to comment anonymously'}>
                        🎭
                    </button>
                </div>
                <button type="submit" className="bg-purple-600 text-white px-4 py-2 rounded-full font-semibold hover:bg-purple-700">Send</button>
            </form>
        </div>
    );
};

export default PostCard;