import React, { useState } from 'react';
import ConfessionCard from '../components/ConfessionCard.jsx';
import Spinner from '../components/common/Spinner.jsx';
import Modal from '../components/common/Modal.jsx';
import Button from '../components/common/Button.jsx';
import { useApi } from '../hooks/useApi.js';
import { api } from '../services/api.js';

const ConfessionsPage = () => {
    const { data: confessions, isLoading, error, setData: setConfessions } = useApi(api.getConfessions);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [content, setContent] = useState('');
    const [creating, setCreating] = useState(false);

    const handleCreateConfession = async (e) => {
        e.preventDefault();
        if (!content.trim()) return;

        setCreating(true);
        try {
            const newConfession = await api.createConfession(content);
            setConfessions([newConfession, ...(confessions || [])]);
            setContent('');
            setIsModalOpen(false);
        } catch (error) {
            console.error("Failed to create confession:", error);
        } finally {
            setCreating(false);
        }
    };

    return (
        <>
            <div className="animate-fade-in">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex justify-between items-center mb-2">
                        <div>
                            <h2 className="text-3xl font-bold text-white tracking-tight">
                                Confessions Wall 🎭
                            </h2>
                            <p className="text-gray-400 mt-1">Spill the tea anonymously. Your identity is never revealed.</p>
                        </div>
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="flex items-center bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-bold py-2 px-5 rounded-full shadow-lg transition-transform transform hover:scale-105"
                        >
                            🎭 Confess
                        </button>
                    </div>
                    <div className="h-1 w-20 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"></div>
                </div>

                {isLoading && <Spinner />}
                {error && <p className="text-red-400 text-center">Failed to load confessions.</p>}

                <div className="space-y-5">
                    {confessions && confessions.length === 0 && (
                        <div className="text-center py-16">
                            <p className="text-6xl mb-4">🤫</p>
                            <p className="text-gray-400 text-lg">No confessions yet. Be the first to spill!</p>
                        </div>
                    )}
                    {confessions && confessions.map(confession => (
                        <ConfessionCard key={confession._id} confession={confession} />
                    ))}
                </div>
            </div>

            {/* Create Confession Modal */}
            <Modal title="🎭 New Confession" isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
                <form onSubmit={handleCreateConfession} className="space-y-4">
                    <div className="bg-purple-900/20 border border-purple-700/30 rounded-lg p-3 text-sm text-purple-300">
                        🔒 Your identity will never be revealed. Confessions are 100% anonymous.
                    </div>
                    <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        className="w-full h-36 bg-gray-700 text-white p-4 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
                        placeholder="What's your confession, DRAITian? 👀"
                        required
                    />
                    <Button type="submit" fullWidth disabled={creating}>
                        {creating ? 'Posting...' : '🎭 Post Anonymously'}
                    </Button>
                </form>
            </Modal>
        </>
    );
};

export default ConfessionsPage;
