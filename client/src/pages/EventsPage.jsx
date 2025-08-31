import React from 'react';
import EventCard from '../components/EventCard.jsx';
import Spinner from '../components/common/Spinner.jsx';
import { useApi } from '../hooks/useApi.js';
import { api } from '../services/api.js';
import { PlusIcon } from '../components/common/Icons.jsx';

const EventsPage = () => {
    const { data: events, isLoading, error } = useApi(api.getEvents);

    return (
         <div className="animate-fade-in">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-white tracking-tight">Upcoming Events</h2>
                <button className="flex items-center bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold py-2 px-5 rounded-full shadow-lg transition-transform transform hover:scale-105">
                    <PlusIcon /> Create
                </button>
            </div>

            {isLoading && <Spinner />}
            {error && <p className="text-red-400 text-center">Failed to load events.</p>}
            
            <div className="space-y-6">
                {events && events.map(event => <EventCard key={event.id} event={event} />)}
            </div>
        </div>
    );
};

// --- ENSURING CORRECT EXPORT ---
export default EventsPage;