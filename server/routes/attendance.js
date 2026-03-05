const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');

// 1. Faculty Marks Attendance (Sets isLocked to true)
router.post('/mark', async (req, res) => {
  try {
    const newRecord = new Attendance({
      ...req.body,
      isLocked: true 
    });
    await newRecord.save();
    res.status(201).json({ message: "Attendance marked and locked." });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 2. Admin Unlocks Attendance (Required for corrections)
router.patch('/unlock/:id', async (req, res) => {
  try {
    const record = await Attendance.findByIdAndUpdate(
      req.params.id, 
      { isLocked: false }, 
      { new: true }
    );
    res.json({ message: "Attendance unlocked for edit", record });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// 3. Get Student Attendance (For Rohan K's PersonalStudent.js view)
router.get('/student/:id', async (req, res) => {
  try {
    const records = await Attendance.find({ studentId: req.params.id });
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;