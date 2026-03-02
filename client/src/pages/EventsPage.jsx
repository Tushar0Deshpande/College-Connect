import React, { useState } from 'react';
import EventCard from '../components/EventCard.jsx';
import Spinner from '../components/common/Spinner.jsx';
import Modal from '../components/common/Modal.jsx';
import Button from '../components/common/Button.jsx';
import { useApi } from '../hooks/useApi.js';
import { api } from '../services/api.js';
import { PlusIcon } from '../components/common/Icons.jsx';

const EventsPage = () => {
    const { data: events, isLoading, error, setData: setEvents } = useApi(api.getEvents);
    
    // Create modal state
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [date, setDate] = useState('');
    const [location, setLocation] = useState('');
    const [creating, setCreating] = useState(false);

    // Edit modal state
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingEvent, setEditingEvent] = useState(null);
    const [editTitle, setEditTitle] = useState('');
    const [editDescription, setEditDescription] = useState('');
    const [editDate, setEditDate] = useState('');
    const [editLocation, setEditLocation] = useState('');
    const [updating, setUpdating] = useState(false);

    const handleCreateEvent = async (e) => {
        e.preventDefault();
        if (!title.trim() || !description.trim() || !date || !location.trim()) return;

        setCreating(true);
        try {
            const newEvent = await api.createEvent({ title, description, date, location });
            setEvents([newEvent, ...(events || [])]);
            setTitle('');
            setDescription('');
            setDate('');
            setLocation('');
            setIsCreateModalOpen(false);
        } catch (error) {
            console.error("Failed to create event:", error);
        } finally {
            setCreating(false);
        }
    };

    const handleEditClick = (event) => {
        setEditingEvent(event);
        setEditTitle(event.title);
        setEditDescription(event.description);
        // Format date for datetime-local input
        const d = new Date(event.date);
        const formatted = d.toISOString().slice(0, 16);
        setEditDate(formatted);
        setEditLocation(event.location);
        setIsEditModalOpen(true);
    };

    const handleUpdateEvent = async (e) => {
        e.preventDefault();
        if (!editTitle.trim() || !editDescription.trim() || !editDate || !editLocation.trim()) return;

        setUpdating(true);
        try {
            const updatedEvent = await api.updateEvent(editingEvent._id, {
                title: editTitle,
                description: editDescription,
                date: editDate,
                location: editLocation,
            });
            // Replace the event in the list
            setEvents(events.map(ev => ev._id === updatedEvent._id ? updatedEvent : ev));
            setIsEditModalOpen(false);
            setEditingEvent(null);
        } catch (error) {
            console.error("Failed to update event:", error);
            alert(error?.response?.data?.message || 'Failed to update event.');
        } finally {
            setUpdating(false);
        }
    };

    const handleDeleteEvent = (eventId) => {
        setEvents(events.filter(ev => ev._id !== eventId));
    };

    return (
        <>
            <div className="animate-fade-in">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-3xl font-bold text-white tracking-tight">Upcoming Events</h2>
                    <button 
                        onClick={() => setIsCreateModalOpen(true)}
                        className="flex items-center bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold py-2 px-5 rounded-full shadow-lg transition-transform transform hover:scale-105"
                    >
                        <PlusIcon /> Create
                    </button>
                </div>

                {isLoading && <Spinner />}
                {error && <p className="text-red-400 text-center">Failed to load events.</p>}
                
                <div className="space-y-6">
                    {events && events.length === 0 && (
                        <p className="text-gray-500 text-center py-12">No upcoming events. Create the first one!</p>
                    )}
                    {events && events.map(event => (
                        <EventCard 
                            key={event._id} 
                            event={event} 
                            onEdit={handleEditClick}
                            onDelete={handleDeleteEvent}
                        />
                    ))}
                </div>
            </div>

            {/* Create Event Modal */}
            <Modal title="Create a New Event" isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)}>
                <form onSubmit={handleCreateEvent} className="space-y-4">
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
                        placeholder="Event Title"
                        required
                    />
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full h-24 bg-gray-700 text-white px-4 py-3 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
                        placeholder="Event Description"
                        required
                    />
                    <input
                        type="datetime-local"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
                        required
                    />
                    <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg focus:ring-2 focus:ring-purple-500 focus:outline-none"
                        placeholder="Location"
                        required
                    />
                    <Button type="submit" fullWidth disabled={creating}>
                        {creating ? 'Creating...' : 'Create Event'}
                    </Button>
                </form>
            </Modal>

            {/* Edit Event Modal */}
            <Modal title="Edit Event" isOpen={isEditModalOpen} onClose={() => { setIsEditModalOpen(false); setEditingEvent(null); }}>
                <form onSubmit={handleUpdateEvent} className="space-y-4">
                    <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                        placeholder="Event Title"
                        required
                    />
                    <textarea
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        className="w-full h-24 bg-gray-700 text-white px-4 py-3 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                        placeholder="Event Description"
                        required
                    />
                    <input
                        type="datetime-local"
                        value={editDate}
                        onChange={(e) => setEditDate(e.target.value)}
                        className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                        required
                    />
                    <input
                        type="text"
                        value={editLocation}
                        onChange={(e) => setEditLocation(e.target.value)}
                        className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                        placeholder="Location"
                        required
                    />
                    <Button type="submit" fullWidth disabled={updating}>
                        {updating ? 'Saving...' : '✏️ Save Changes'}
                    </Button>
                </form>
            </Modal>
        </>
    );
};

export default EventsPage;