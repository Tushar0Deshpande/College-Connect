import React, { useState, useEffect, useRef } from 'react';
import { api } from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';
import Spinner from '../components/common/Spinner.jsx';

const ChatPage = () => {
    const { user: currentUser } = useAuth();
    const [conversations, setConversations] = useState([]);
    const [friends, setFriends] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [sendingMessage, setSendingMessage] = useState(false);
    const messagesEndRef = useRef(null);
    const pollRef = useRef(null);

    // Load conversations and friends on mount
    useEffect(() => {
        const loadData = async () => {
            try {
                const [convos, friendsList] = await Promise.all([
                    api.getConversations(),
                    api.getFriends(),
                ]);
                setConversations(convos);
                setFriends(friendsList);
            } catch (error) {
                console.error('Failed to load conversations:', error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    // Load messages when a user is selected
    useEffect(() => {
        if (!selectedUser) return;

        const loadMessages = async () => {
            try {
                const msgs = await api.getMessages(selectedUser._id);
                setMessages(msgs);
            } catch (error) {
                console.error('Failed to load messages:', error);
            }
        };
        loadMessages();

        // Poll for new messages every 3 seconds
        pollRef.current = setInterval(loadMessages, 3000);
        return () => clearInterval(pollRef.current);
    }, [selectedUser]);

    // Auto-scroll to bottom when messages change
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedUser) return;

        setSendingMessage(true);
        try {
            const msg = await api.sendMessage(selectedUser._id, newMessage.trim());
            setMessages(prev => [...prev, msg]);
            setNewMessage('');
            // Refresh conversations to update last message
            const convos = await api.getConversations();
            setConversations(convos);
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to send message');
        } finally {
            setSendingMessage(false);
        }
    };

    const selectUser = (user) => {
        setSelectedUser(user);
        setMessages([]);
    };

    // Build sidebar: merge conversations with friends who have no conversation yet
    const conversationUserIds = new Set(conversations.map(c => c.user._id));
    const friendsWithoutConvo = friends.filter(f => !conversationUserIds.has(f._id));

    if (loading) return <Spinner />;

    return (
        <div className="animate-fade-in flex h-[calc(100vh-5rem)] bg-gray-800 rounded-2xl border border-gray-700 overflow-hidden">
            {/* Left: Conversations Sidebar */}
            <div className="w-80 border-r border-gray-700 flex flex-col flex-shrink-0">
                <div className="p-4 border-b border-gray-700">
                    <h2 className="text-xl font-bold text-white">Messages</h2>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {conversations.length === 0 && friendsWithoutConvo.length === 0 && (
                        <p className="text-gray-500 text-center text-sm p-6">
                            No conversations yet. Connect with people first!
                        </p>
                    )}
                    
                    {/* Active conversations */}
                    {conversations.map((convo) => (
                        <div
                            key={convo.user._id}
                            onClick={() => selectUser(convo.user)}
                            className={`flex items-center p-4 cursor-pointer transition-colors hover:bg-gray-700 ${
                                selectedUser?._id === convo.user._id ? 'bg-gray-700' : ''
                            }`}
                        >
                            <img src={convo.user.profilePicture} className="w-12 h-12 rounded-full mr-3 flex-shrink-0" alt={convo.user.name} />
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                    <p className="font-semibold text-white truncate">{convo.user.name}</p>
                                    {convo.unreadCount > 0 && (
                                        <span className="bg-purple-600 text-white text-xs px-2 py-0.5 rounded-full ml-2">{convo.unreadCount}</span>
                                    )}
                                </div>
                                <p className="text-gray-400 text-sm truncate">
                                    {convo.lastMessage.sender._id === currentUser._id ? 'You: ' : ''}
                                    {convo.lastMessage.text}
                                </p>
                            </div>
                        </div>
                    ))}
                    
                    {/* Friends without conversations */}
                    {friendsWithoutConvo.length > 0 && (
                        <>
                            <div className="px-4 py-2 text-xs text-gray-500 uppercase tracking-wide border-t border-gray-700 mt-2">
                                Friends
                            </div>
                            {friendsWithoutConvo.map(friend => (
                                <div
                                    key={friend._id}
                                    onClick={() => selectUser(friend)}
                                    className={`flex items-center p-4 cursor-pointer transition-colors hover:bg-gray-700 ${
                                        selectedUser?._id === friend._id ? 'bg-gray-700' : ''
                                    }`}
                                >
                                    <img src={friend.profilePicture} className="w-12 h-12 rounded-full mr-3 flex-shrink-0" alt={friend.name} />
                                    <div>
                                        <p className="font-semibold text-white">{friend.name}</p>
                                        <p className="text-gray-500 text-sm">Start a conversation</p>
                                    </div>
                                </div>
                            ))}
                        </>
                    )}
                </div>
            </div>

            {/* Right: Chat Window */}
            <div className="flex-1 flex flex-col">
                {!selectedUser ? (
                    <div className="flex-1 flex items-center justify-center text-gray-500">
                        <div className="text-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto mb-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                            <p className="text-lg">Select a conversation to start messaging</p>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Chat Header */}
                        <div className="flex items-center p-4 border-b border-gray-700">
                            <img src={selectedUser.profilePicture} className="w-10 h-10 rounded-full mr-3" alt={selectedUser.name} />
                            <h3 className="font-bold text-white text-lg">{selectedUser.name}</h3>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-3">
                            {messages.length === 0 && (
                                <p className="text-gray-500 text-center text-sm py-8">No messages yet. Say hello! 👋</p>
                            )}
                            {messages.map((msg) => {
                                const isMine = msg.sender._id === currentUser._id;
                                return (
                                    <div key={msg._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
                                            isMine
                                                ? 'bg-purple-600 text-white rounded-br-md'
                                                : 'bg-gray-700 text-gray-200 rounded-bl-md'
                                        }`}>
                                            <p className="text-sm">{msg.text}</p>
                                            <p className={`text-xs mt-1 ${isMine ? 'text-purple-200' : 'text-gray-500'}`}>
                                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Message Input */}
                        <form onSubmit={handleSend} className="p-4 border-t border-gray-700 flex space-x-3">
                            <input
                                type="text"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                className="flex-1 bg-gray-700 text-white px-4 py-3 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-500"
                                placeholder="Type a message..."
                            />
                            <button
                                type="submit"
                                disabled={sendingMessage || !newMessage.trim()}
                                className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-full font-semibold transition-colors disabled:opacity-50"
                            >
                                Send
                            </button>
                        </form>
                    </>
                )}
            </div>
        </div>
    );
};

export default ChatPage;
