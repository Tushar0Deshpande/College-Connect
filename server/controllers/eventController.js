const Event = require('../models/Event');

// @desc    Create new event
// @route   POST /api/events
const createEvent = async (req, res) => {
  const { title, description, date, location } = req.body;
  const event = new Event({
    title,
    description,
    date,
    location,
    creator: req.user._id,
  });
  const createdEvent = await event.save();
  // Populate creator name before sending back
  await createdEvent.populate('creator', 'name');
  res.status(201).json(createdEvent);
};

// @desc    Get all upcoming events (auto-deletes expired ones)
// @route   GET /api/events
const getEvents = async (req, res) => {
  // Auto-delete expired events from the database
  await Event.deleteMany({ date: { $lt: new Date() } });

  const events = await Event.find({})
    .populate('creator', 'name')
    .sort({ date: 1 });
  res.json(events);
};

// @desc    Update an event (creator only)
// @route   PUT /api/events/:id
const updateEvent = async (req, res) => {
  const event = await Event.findById(req.params.id);

  if (!event) {
    return res.status(404).json({ message: 'Event not found' });
  }

  // Ownership check
  if (!event.creator.equals(req.user._id)) {
    return res.status(403).json({ message: 'Not authorized to edit this event' });
  }

  const { title, description, date, location } = req.body;
  if (title) event.title = title;
  if (description) event.description = description;
  if (date) event.date = date;
  if (location) event.location = location;

  const updatedEvent = await event.save();
  await updatedEvent.populate('creator', 'name');
  res.json(updatedEvent);
};

// @desc    Delete an event (creator only)
// @route   DELETE /api/events/:id
const deleteEvent = async (req, res) => {
  const event = await Event.findById(req.params.id);

  if (!event) {
    return res.status(404).json({ message: 'Event not found' });
  }

  // Ownership check
  if (!event.creator.equals(req.user._id)) {
    return res.status(403).json({ message: 'Not authorized to delete this event' });
  }

  await Event.findByIdAndDelete(req.params.id);
  res.json({ message: 'Event deleted successfully' });
};

// @desc    RSVP/un-RSVP to an event
// @route   PUT /api/events/:id/rsvp
const rsvpToEvent = async (req, res) => {
  const event = await Event.findById(req.params.id);

  if (event) {
    if (event.rsvps.some(rsvp => rsvp.equals(req.user._id))) {
      event.rsvps = event.rsvps.filter(rsvp => !rsvp.equals(req.user._id));
    } else {
      event.rsvps.push(req.user._id);
    }
    await event.save();
    res.json(event.rsvps);
  } else {
    res.status(404).json({ message: 'Event not found' });
  }
};

module.exports = { createEvent, getEvents, updateEvent, deleteEvent, rsvpToEvent };