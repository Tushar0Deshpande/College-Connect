import React, { useState, useEffect } from 'react';
import { api } from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';
import Spinner from '../components/common/Spinner.jsx';

const ConnectionCard = ({ user, status, requestId, direction, onAction }) => {
    const [loading, setLoading] = useState(false);

    const handleSendRequest = async () => {
        setLoading(true);
        try {
            await api.sendConnectionRequest(user._id);
            onAction();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to send request');
        } finally {
            setLoading(false);
        }
    };

    const handleAccept = async () => {
        setLoading(true);
        try {
            await api.acceptConnectionRequest(requestId);
            onAction();
        } catch (error) {
            console.error('Failed to accept:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleReject = async () => {
        setLoading(true);
        try {
            await api.rejectConnectionRequest(requestId);
            onAction();
        } catch (error) {
            console.error('Failed to reject:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-gray-800 rounded-2xl shadow-lg p-6 text-center transform transition-all duration-300 hover:-translate-y-1 border border-gray-700">
            <img src={user.profilePicture} className="w-20 h-20 rounded-full mx-auto mb-3 border-4 border-gray-700" alt={user.name}/>
            <h3 className="text-lg font-bold text-white">{user.name}</h3>
            <p className="text-gray-400 text-sm mb-4">{(user.interests || []).slice(0, 2).join(', ') || 'No interests yet'}</p>
            
            {status === 'none' && (
                <button onClick={handleSendRequest} disabled={loading}
                    className="w-full font-semibold py-2 px-4 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white transition-colors disabled:opacity-50">
                    {loading ? 'Sending...' : 'Connect'}
                </button>
            )}
            {status === 'pending' && direction === 'sent' && (
                <button disabled className="w-full font-semibold py-2 px-4 rounded-full bg-gray-700 text-gray-400 cursor-not-allowed">
                    Request Sent
                </button>
            )}
            {status === 'pending' && direction === 'received' && (
                <div className="flex space-x-2">
                    <button onClick={handleAccept} disabled={loading}
                        className="flex-1 font-semibold py-2 px-3 rounded-full bg-green-600 hover:bg-green-700 text-white transition-colors disabled:opacity-50">
                        Accept
                    </button>
                    <button onClick={handleReject} disabled={loading}
                        className="flex-1 font-semibold py-2 px-3 rounded-full bg-red-600 hover:bg-red-700 text-white transition-colors disabled:opacity-50">
                        Reject
                    </button>
                </div>
            )}
            {status === 'accepted' && (
                <span className="inline-block w-full font-semibold py-2 px-4 rounded-full bg-gray-700 text-green-400">
                    ✓ Connected
                </span>
            )}
        </div>
    );
};

const ConnectionsPage = () => {
    const { user: currentUser } = useAuth();
    const [activeTab, setActiveTab] = useState('discover');
    const [allUsers, setAllUsers] = useState([]);
    const [pendingRequests, setPendingRequests] = useState([]);
    const [sentRequests, setSentRequests] = useState([]);
    const [friends, setFriends] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [users, pending, sent, friendsList] = await Promise.all([
                api.getAllUsers(),
                api.getPendingRequests(),
                api.getSentRequests(),
                api.getFriends(),
            ]);
            setAllUsers(users.filter(u => u._id !== currentUser._id));
            setPendingRequests(pending);
            setSentRequests(sent);
            setFriends(friendsList);
        } catch (error) {
            console.error('Failed to load data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    if (loading) return <Spinner />;

    // Build status map for discover tab
    const sentIds = new Set(sentRequests.map(r => r.to._id));
    const pendingFromIds = new Map(pendingRequests.map(r => [r.from._id, r._id]));
    const friendIds = new Set(friends.map(f => f._id));

    // Discover: users not yet connected and no pending request from them
    const discoverUsers = allUsers.filter(u => !friendIds.has(u._id));

    const tabs = [
        { id: 'discover', label: 'Discover', count: discoverUsers.length },
        { id: 'requests', label: 'Requests', count: pendingRequests.length },
        { id: 'friends', label: 'Friends', count: friends.length },
    ];

    return (
        <div className="animate-fade-in">
            <h2 className="text-3xl font-bold text-white tracking-tight mb-6">Connections</h2>
            
            {/* Tabs */}
            <div className="flex space-x-2 mb-6">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-5 py-2 rounded-full font-semibold transition-colors ${
                            activeTab === tab.id
                                ? 'bg-purple-600 text-white'
                                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                        }`}
                    >
                        {tab.label} {tab.count > 0 && <span className="ml-1 bg-gray-700 px-2 py-0.5 rounded-full text-xs">{tab.count}</span>}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {activeTab === 'discover' && discoverUsers.map(user => {
                    let status = 'none';
                    let direction = null;
                    let requestId = null;

                    if (sentIds.has(user._id)) {
                        status = 'pending';
                        direction = 'sent';
                    } else if (pendingFromIds.has(user._id)) {
                        status = 'pending';
                        direction = 'received';
                        requestId = pendingFromIds.get(user._id);
                    }

                    return (
                        <ConnectionCard
                            key={user._id}
                            user={user}
                            status={status}
                            direction={direction}
                            requestId={requestId}
                            onAction={fetchData}
                        />
                    );
                })}
                
                {activeTab === 'requests' && pendingRequests.length === 0 && (
                    <p className="text-gray-500 col-span-full text-center py-8">No pending requests</p>
                )}
                {activeTab === 'requests' && pendingRequests.map(req => (
                    <ConnectionCard
                        key={req._id}
                        user={req.from}
                        status="pending"
                        direction="received"
                        requestId={req._id}
                        onAction={fetchData}
                    />
                ))}

                {activeTab === 'friends' && friends.length === 0 && (
                    <p className="text-gray-500 col-span-full text-center py-8">No friends yet. Start connecting!</p>
                )}
                {activeTab === 'friends' && friends.map(friend => (
                    <ConnectionCard
                        key={friend._id}
                        user={friend}
                        status="accepted"
                        onAction={fetchData}
                    />
                ))}
            </div>
        </div>
    );
};

export default ConnectionsPage;