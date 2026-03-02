import React, { useState, useRef } from 'react';
import PostCard from '../components/PostCard.jsx';
import PollCard from '../components/PollCard.jsx';
import PostCardSkeleton from '../components/common/PostCardSkeleton.jsx';
import Modal from '../components/common/Modal.jsx';
import Button from '../components/common/Button.jsx';
import { useApi } from '../hooks/useApi.js';
import { api } from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';
import { ImageIcon, PollIcon } from '../components/common/Icons.jsx';

const ANON_AVATAR = 'https://placehold.co/100x100/1F2937/9CA3AF?text=%3F&font=inter';

const HomePage = () => {
    const { data: posts, isLoading: postsLoading, setData: setPosts } = useApi(api.getPosts);
    const { data: allUsers, isLoading: usersLoading } = useApi(api.getAllUsers);
    const { user: currentUser } = useAuth();
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newPostContent, setNewPostContent] = useState('');
    const [isAnonymous, setIsAnonymous] = useState(false);
    const [selectedImages, setSelectedImages] = useState([]);
    const [imagePreviews, setImagePreviews] = useState([]);
    const fileInputRef = useRef(null);

    // Poll mode state
    const [isPollMode, setIsPollMode] = useState(false);
    const [pollQuestion, setPollQuestion] = useState('');
    const [pollOptions, setPollOptions] = useState(['', '']);

    const isLoading = postsLoading || usersLoading;

    const handleImageSelect = (e) => {
        const files = Array.from(e.target.files);
        if (files.length + selectedImages.length > 2) {
            alert('You can upload a maximum of 2 images.');
            return;
        }
        files.forEach(file => {
            if (file.size > 2 * 1024 * 1024) {
                alert(`"${file.name}" exceeds 2MB limit.`);
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setSelectedImages(prev => [...prev, reader.result]);
                setImagePreviews(prev => [...prev, reader.result]);
            };
            reader.readAsDataURL(file);
        });
        e.target.value = '';
    };

    const removeImage = (index) => {
        setSelectedImages(prev => prev.filter((_, i) => i !== index));
        setImagePreviews(prev => prev.filter((_, i) => i !== index));
    };

    const addPollOption = () => {
        if (pollOptions.length < 5) setPollOptions([...pollOptions, '']);
    };
    const removePollOption = (index) => {
        if (pollOptions.length > 2) setPollOptions(pollOptions.filter((_, i) => i !== index));
    };
    const updatePollOption = (index, value) => {
        const updated = [...pollOptions];
        updated[index] = value;
        setPollOptions(updated);
    };

    const resetModal = () => {
        setNewPostContent('');
        setIsAnonymous(false);
        setSelectedImages([]);
        setImagePreviews([]);
        setIsPollMode(false);
        setPollQuestion('');
        setPollOptions(['', '']);
        setIsModalOpen(false);
    };

    const handleCreatePost = async (e) => {
        e.preventDefault();

        if (isPollMode) {
            if (!pollQuestion.trim()) return alert('Poll question is required.');
            const validOptions = pollOptions.filter(o => o.trim());
            if (validOptions.length < 2) return alert('At least 2 options are required.');
            
            try {
                const newPost = await api.createPost(
                    pollQuestion, isAnonymous, [], 
                    { question: pollQuestion, options: validOptions }
                );
                const postWithUser = isAnonymous
                    ? { ...newPost, user: { _id: 'anonymous', name: 'Anonymous DRAITian', profilePicture: ANON_AVATAR } }
                    : { ...newPost, user: { _id: currentUser._id, name: currentUser.name, profilePicture: currentUser.profilePicture } };
                setPosts([postWithUser, ...(posts || [])]);
                resetModal();
            } catch (error) {
                console.error("Failed to create poll:", error);
                alert(error?.response?.data?.message || 'Failed to create poll.');
            }
        } else {
            if (!newPostContent.trim()) return;
            try {
                const newPost = await api.createPost(newPostContent, isAnonymous, selectedImages);
                const postWithUser = isAnonymous
                    ? { ...newPost, user: { _id: 'anonymous', name: 'Anonymous DRAITian', profilePicture: ANON_AVATAR } }
                    : { ...newPost, user: { _id: currentUser._id, name: currentUser.name, profilePicture: currentUser.profilePicture } };
                setPosts([postWithUser, ...(posts || [])]);
                resetModal();
            } catch (error) {
                console.error("Failed to create post:", error);
                alert(error?.response?.data?.message || 'Failed to create post.');
            }
        }
    };

    return (
        <>
            <div className="animate-fade-in space-y-6">
                <div className="bg-gray-800 p-4 rounded-xl shadow-lg flex items-center">
                    <img src={currentUser.profilePicture} className="w-12 h-12 rounded-full mr-4" alt="My Avatar" />
                    <button 
                        onClick={() => setIsModalOpen(true)}
                        className="w-full text-left bg-gray-700 hover:bg-gray-600 text-gray-400 font-semibold py-3 px-4 rounded-full transition-colors"
                    >
                        What's the buzz, {currentUser.name}?
                    </button>
                </div>
                
                {isLoading && (
                    <div className="space-y-6">
                        <PostCardSkeleton />
                        <PostCardSkeleton />
                        <PostCardSkeleton />
                    </div>
                )}

                {!isLoading && posts && allUsers && posts.map(post => (
                    post.isPoll 
                        ? <PollCard key={post._id} post={post} allUsers={allUsers} />
                        : <PostCard key={post._id} post={post} allUsers={allUsers} />
                ))}

                {!isLoading && posts && posts.length === 0 && (
                    <div className="text-center text-gray-500 py-12">
                        <p className="text-lg">No posts yet. Be the first to share something!</p>
                    </div>
                )}
            </div>

            {/* Create Post Modal */}
            <Modal title={isPollMode ? "📊 Create a Poll" : "Create a New Post"} isOpen={isModalOpen} onClose={resetModal}>
                <form onSubmit={handleCreatePost} className="space-y-4">
                    {/* Mode Toggle: Post vs Poll */}
                    <div className="flex bg-gray-700 rounded-lg p-1">
                        <button type="button" onClick={() => setIsPollMode(false)}
                            className={`flex-1 py-2 px-3 rounded-md text-sm font-semibold transition-all ${!isPollMode ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'}`}>
                            ✍️ Text Post
                        </button>
                        <button type="button" onClick={() => setIsPollMode(true)}
                            className={`flex-1 py-2 px-3 rounded-md text-sm font-semibold transition-all flex items-center justify-center ${isPollMode ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'}`}>
                            <PollIcon /> <span className="ml-1">Poll</span>
                        </button>
                    </div>

                    {/* Anonymous Toggle */}
                    <div 
                        onClick={() => setIsAnonymous(!isAnonymous)}
                        className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all duration-300 border ${
                            isAnonymous 
                                ? 'bg-purple-900/40 border-purple-500 shadow-lg shadow-purple-500/10' 
                                : 'bg-gray-700/50 border-gray-600 hover:border-gray-500'
                        }`}
                    >
                        <div className="flex items-center space-x-3">
                            <span className="text-2xl">🎭</span>
                            <div>
                                <p className={`font-semibold ${isAnonymous ? 'text-purple-300' : 'text-gray-300'}`}>Go Anonymous</p>
                                <p className="text-xs text-gray-400">Post as "Anonymous DRAITian"</p>
                            </div>
                        </div>
                        <div className={`w-12 h-7 rounded-full p-1 transition-colors duration-300 ${isAnonymous ? 'bg-purple-600' : 'bg-gray-600'}`}>
                            <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-300 ${isAnonymous ? 'translate-x-5' : 'translate-x-0'}`}></div>
                        </div>
                    </div>

                    {isPollMode ? (
                        /* Poll Creation */
                        <>
                            <input
                                value={pollQuestion}
                                onChange={(e) => setPollQuestion(e.target.value)}
                                className="w-full bg-gray-700 text-white p-4 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none font-semibold"
                                placeholder="Ask your question..."
                            />
                            <div className="space-y-2">
                                {pollOptions.map((opt, index) => (
                                    <div key={index} className="flex items-center space-x-2">
                                        <input
                                            value={opt}
                                            onChange={(e) => updatePollOption(index, e.target.value)}
                                            className="flex-1 bg-gray-700 text-white px-4 py-2.5 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
                                            placeholder={`Option ${index + 1}`}
                                        />
                                        {pollOptions.length > 2 && (
                                            <button type="button" onClick={() => removePollOption(index)}
                                                className="text-red-400 hover:text-red-300 p-1">✕</button>
                                        )}
                                    </div>
                                ))}
                                {pollOptions.length < 5 && (
                                    <button type="button" onClick={addPollOption}
                                        className="text-purple-400 hover:text-purple-300 text-sm font-medium py-1">
                                        + Add Option
                                    </button>
                                )}
                            </div>
                        </>
                    ) : (
                        /* Text Post Creation */
                        <>
                            <textarea
                                value={newPostContent}
                                onChange={(e) => setNewPostContent(e.target.value)}
                                className="w-full h-32 bg-gray-700 text-white p-4 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
                                placeholder={isAnonymous ? "Spill the tea anonymously... ☕" : "Share your thoughts, news, or gossip..."}
                            />
                            <div>
                                <input type="file" ref={fileInputRef} onChange={handleImageSelect} accept="image/*" multiple className="hidden" />
                                {selectedImages.length < 2 && (
                                    <button type="button" onClick={() => fileInputRef.current.click()}
                                        className="flex items-center space-x-2 text-gray-400 hover:text-purple-400 transition-colors p-2 rounded-lg hover:bg-gray-700">
                                        <ImageIcon />
                                        <span className="text-sm font-medium">Add Photos ({selectedImages.length}/2)</span>
                                    </button>
                                )}
                                {imagePreviews.length > 0 && (
                                    <div className="flex gap-3 mt-3">
                                        {imagePreviews.map((preview, index) => (
                                            <div key={index} className="relative group">
                                                <img src={preview} alt={`Preview ${index + 1}`} className="w-28 h-28 object-cover rounded-lg border border-gray-600" />
                                                <button type="button" onClick={() => removeImage(index)}
                                                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity shadow-lg">
                                                    ✕
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </>
                    )}

                    <Button type="submit" fullWidth>
                        {isPollMode ? '📊 Create Poll' : isAnonymous ? '🎭 Post Anonymously' : 'Create Post'}
                    </Button>
                </form>
            </Modal>
        </>
    );
};

export default HomePage;