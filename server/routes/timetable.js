const express = require('express');
const router = express.Router();
const Timetable = require('../models/Timetable');

// --- GET ALL SLOTS ---
router.get('/', async (req, res) => {
  try {
    const schedule = await Timetable.find().sort({ startTime: 1 });
    res.status(200).json(schedule);
  } catch (err) {
    res.status(500).json({ message: "Error fetching schedule", error: err.message });
  }
});

// --- ADD NEW SLOT ---
router.post('/', async (req, res) => {
  try {
    const { day, startTime, endTime, subject, faculty, room } = req.body;

    if (!day || !subject || !startTime || !faculty) {
      return res.status(400).json({ message: "Required fields are missing" });
    }

    const newSlot = new Timetable({
      day,
      startTime,
      endTime,
      subject,
      faculty, // Matches the updated Model
      room
    });

    const savedSlot = await newSlot.save();
    res.status(201).json(savedSlot);
  } catch (err) {
    console.error("Timetable Save Error:", err);
    res.status(400).json({ message: "Failed to create slot", error: err.message });
  }
});

// --- DELETE SLOT ---
router.delete('/:id', async (req, res) => {
  try {
    await Timetable.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Slot removed" });
  } catch (err) {
    res.status(500).json({ message: "Delete failed" });
  }
});

module.exports = router;