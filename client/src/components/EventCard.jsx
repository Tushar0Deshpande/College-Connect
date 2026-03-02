import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { api } from '../services/api.js';
import { EditIcon, DeleteIcon } from './common/Icons.jsx';

const EventCard = ({ event, onEdit, onDelete }) => {
    const { user: currentUser } = useAuth();
    const [isRsvpd, setIsRsvpd] = useState(
        event.rsvps.some(rsvp => rsvp === currentUser._id || rsvp._id === currentUser._id)
    );
    const [rsvpCount, setRsvpCount] = useState(event.rsvps.length);
    const [showConfirmDelete, setShowConfirmDelete] = useState(false);

    const isCreator = event.creator && (event.creator._id === currentUser._id || event.creator === currentUser._id);

    const handleRsvp = async () => {
        setIsRsvpd(!isRsvpd);
        setRsvpCount(isRsvpd ? rsvpCount - 1 : rsvpCount + 1);

        try {
            await api.rsvpToEvent(event._id);
        } catch (error) {
            console.error("Failed to RSVP:", error);
            setIsRsvpd(isRsvpd);
            setRsvpCount(rsvpCount);
        }
    };

    const handleDelete = async () => {
        try {
            await api.deleteEvent(event._id);
            if (onDelete) onDelete(event._id);
        } catch (error) {
            console.error("Failed to delete event:", error);
            alert(error?.response?.data?.message || 'Failed to delete event.');
        }
        setShowConfirmDelete(false);
    };

    const eventDate = new Date(event.date);
    const day = eventDate.getDate();
    const month = eventDate.toLocaleString('default', { month: 'short' }).toUpperCase();

    return (
        <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 rounded-2xl p-6 shadow-lg transition-all duration-300 hover:shadow-cyan-500/20 hover:-translate-y-1">
            <div className="flex items-center justify-between">
                <div className="flex items-center">
                    <div className="bg-gray-700 text-purple-300 font-bold rounded-lg p-4 text-center mr-6">
                        <p className="text-3xl">{day}</p>
                        <p className="text-sm uppercase">{month}</p>
                    </div>
                    <div>
                        <h3 className="text-xl font-bold text-white">{event.title}</h3>
                        <p className="text-gray-400">{event.location}</p>
                        <p className="text-gray-500 text-sm mt-1">{rsvpCount} going</p>
                        {event.creator?.name && (
                            <p className="text-gray-500 text-xs mt-1">by {event.creator.name}</p>
                        )}
                    </div>
                </div>

                <div className="flex items-center space-x-3">
                    {/* Creator actions */}
                    {isCreator && (
                        <div className="flex items-center space-x-2 mr-2">
                            <button
                                onClick={() => onEdit && onEdit(event)}
                                className="p-2 rounded-lg text-gray-400 hover:text-cyan-400 hover:bg-gray-700 transition-all"
                                title="Edit Event"
                            >
                                <EditIcon />
                            </button>
                            <button
                                onClick={() => setShowConfirmDelete(true)}
                                className="p-2 rounded-lg text-gray-400 hover:text-red-400 hover:bg-gray-700 transition-all"
                                title="Delete Event"
                            >
                                <DeleteIcon />
                            </button>
                        </div>
                    )}

                    <button 
                        onClick={handleRsvp} 
                        className={`font-bold py-2 px-6 rounded-full transition-all duration-300 transform hover:scale-105 ${
                            isRsvpd ? 'bg-gray-700 text-white' : 'bg-purple-600 hover:bg-purple-700 text-white'
                        }`}
                    >
                        {isRsvpd ? '✓ Going' : 'RSVP'}
                    </button>
                </div>
            </div>

            {/* Description line */}
            {event.description && (
                <p className="text-gray-400 text-sm mt-4 border-t border-gray-700 pt-3">{event.description}</p>
            )}

            {/* Delete Confirmation */}
            {showConfirmDelete && (
                <div className="mt-4 p-4 bg-red-900/30 border border-red-700 rounded-xl animate-fade-in">
                    <p className="text-red-300 font-semibold mb-3">Are you sure you want to delete this event?</p>
                    <div className="flex space-x-3">
                        <button onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-colors">Delete</button>
                        <button onClick={() => setShowConfirmDelete(false)} className="bg-gray-700 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded-lg transition-colors">Cancel</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default EventCard;