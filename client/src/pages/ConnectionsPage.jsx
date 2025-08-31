import React from 'react';
import { useApi } from '../hooks/useApi.js';
import { api } from '../services/api.js';
import { useAuth } from '../hooks/useAuth.js';
import Spinner from '../components/common/Spinner.jsx';

const ConnectionCard = ({ user, isFriend }) => (
    // ... same as before
    <div className="bg-gray-800 rounded-2xl shadow-lg p-6 text-center transform transition-all duration-300 hover:-translate-y-2"> <img src={user.profilePicture} className="w-24 h-24 rounded-full mx-auto mb-4 border-4 border-gray-700" alt={user.name}/> <h3 className="text-xl font-bold text-white">{user.name}</h3> <p className="text-gray-400 text-sm mb-4">Mutual Interests: 3</p> <button className={`mt-2 w-full font-semibold py-2 px-4 rounded-full transition-colors ${isFriend ? 'bg-gray-700 hover:bg-gray-600 text-white' : 'bg-indigo-600 hover:bg-indigo-700 text-white'}`}> {isFriend ? 'Message' : 'Connect'} </button> </div>
);

const ConnectionsPage = () => {
    const { user: currentUser } = useAuth();
    const { data: users, isLoading, error } = useApi(api.getUsers);
    
    if (isLoading) return <Spinner />;
    if (error) return <p className="text-red-400">Failed to load users.</p>;

    // Real-world logic would be much more complex, this is just a simulation
    const friends = users.filter(u => u.id !== currentUser.id && u.id < 3);
    const suggestions = users.filter(u => u.id !== currentUser.id && u.id >= 3);
    
    return (
        <div className="animate-fade-in">
            <h2 className="text-3xl font-bold text-white tracking-tight mb-6">My Connections ({friends.length})</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {friends.map(user => <ConnectionCard key={user.id} user={user} isFriend={true} />)}
            </div>

            <h2 className="text-3xl font-bold text-white tracking-tight mt-12 mb-6">Suggestions for You</h2>
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {suggestions.map(user => <ConnectionCard key={user.id} user={user} isFriend={false} />)}
            </div>
        </div>
    );
};

export default ConnectionsPage;