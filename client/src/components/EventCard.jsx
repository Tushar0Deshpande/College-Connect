import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';

const EventCard = ({ event }) => {
    const { user: currentUser } = useAuth();
    const [isRsvpd, setIsRsvpd] = useState(event.rsvps.includes(currentUser.id));

    const handleRsvp = () => setIsRsvpd(!isRsvpd);

    return (
        // ... The JSX for the card is the same
        <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-2xl p-6 shadow-lg flex items-center justify-between transition-all duration-300 hover:shadow-cyan-500/20 hover:-translate-y-1"> <div className="flex items-center"> <div className="bg-gray-700 text-purple-300 font-bold rounded-lg p-4 text-center mr-6"> <p className="text-3xl">{event.date.split(' ')[1]}</p> <p className="text-sm uppercase">{event.date.split(' ')[0]}</p> </div> <div> <h3 className="text-xl font-bold text-white">{event.title}</h3> <p className="text-gray-400">{event.location}</p> </div> </div> <button onClick={handleRsvp} className={`font-bold py-2 px-6 rounded-full transition-all duration-300 transform hover:scale-105 ${isRsvpd ? 'bg-gray-700 text-white' : 'bg-purple-600 hover:bg-purple-700 text-white'}`}> {isRsvpd ? '✓ Going' : 'RSVP'} </button> </div>
    );
};

export default EventCard;