const express = require('express');
const router = express.Router();
const Resource = require('../models/Resource');
const Booking = require('../models/Booking');

// --- EXISTING GET ROUTES ---

// Get all campus resources for both Admin and Faculty
router.get('/', async (req, res) => {
  try {
    const resources = await Resource.find();
    res.json(resources);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all active bookings for overview table
router.get('/bookings', async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ date: 1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- FACULTY BOOKING ROUTE ---

// Book a resource with conflict detection
router.post('/book', async (req, res) => {
  const { resourceId, date, slot } = req.body;

  try {
    // Conflict Check: Prevent double-booking for the same resource and time slot
    const existingBooking = await Booking.findOne({ resourceId, date, slot });
    
    if (existingBooking) {
      return res.status(400).json({ message: "This slot is already booked by another faculty member." });
    }

    const newBooking = new Booking(req.body);
    await newBooking.save();
    res.status(201).json(newBooking);
  } catch (err) {
    res.status(500).json({ message: "Server error during booking process." });
  }
});

// --- ENHANCED ADMIN ROUTES ---

/**
 * @route   POST /api/resources/create
 * @desc    Admin action to add a new physical resource
 */
router.post('/create', async (req, res) => {
  try {
    const resource = new Resource({
      name: req.body.name,
      type: req.body.type,
      location: req.body.location,
      status: 'Available' // Default state for new assets
    });
    
    const savedResource = await resource.save();
    res.status(201).json(savedResource);
  } catch (err) {
    res.status(400).json({ message: "Error creating resource: " + err.message });
  }
});

/**
 * @route   PATCH /api/resources/status/:id
 * @desc    Admin action to toggle status and RECORD a maintenance log entry
 */
router.patch('/status/:id', async (req, res) => {
  try {
    const { status, reason } = req.body;
    
    // Find resource first to update logs array
    const resource = await Resource.findById(req.params.id);
    
    if (!resource) {
      return res.status(404).json({ message: "Resource not found" });
    }

    // Update current status
    resource.status = status;

    // Push new log entry into the history array for audit trails
    resource.maintenanceLogs.push({
      status: status,
      reason: reason || (status === 'Maintenance' ? 'Scheduled Maintenance' : 'Returned to Service'),
      changedAt: new Date()
    });

    await resource.save();
    res.json(resource);
  } catch (err) {
    res.status(400).json({ message: "Error updating status: " + err.message });
  }
});

module.exports = router;