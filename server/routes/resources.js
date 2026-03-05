const express = require('express');
const router = express.Router();
const Resource = require('../models/Resource');
const Booking = require('../models/Booking'); // Imports the file you just created

// Get all campus resources
router.get('/', async (req, res) => {
  try {
    const resources = await Resource.find();
    res.json(resources);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all active bookings for Admin/Faculty overview
router.get('/bookings', async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ date: 1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Book a resource with conflict detection
router.post('/book', async (req, res) => {
  const { resourceId, date, slot } = req.body;

  try {
    // Conflict Check: Is this resource already taken for this date and slot?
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

module.exports = router;