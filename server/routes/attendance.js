const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');

// 1. Get a specific attendance session (Checks if it exists and is locked)
router.post('/session', async (req, res) => {
  const { date, semester, subject } = req.body;
  try {
    const session = await Attendance.findOne({ date, semester, subject });
    res.json({ success: true, session });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// 2. Faculty Marks & Saves Attendance (Automatically Locks it)
router.post('/save', async (req, res) => {
  const { date, semester, subject, records } = req.body;
  try {
    // findOneAndUpdate with upsert: true will update the existing session or create a new one
    const session = await Attendance.findOneAndUpdate(
      { date, semester, subject },
      { records, isLocked: true, unlockRequested: false }, // Locks immediately upon saving
      { new: true, upsert: true }
    );
    res.json({ success: true, message: "Attendance Locked and Saved", session });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to save attendance" });
  }
});

// 3. Faculty requests an unlock from the Admin
router.post('/request-unlock', async (req, res) => {
  const { sessionId } = req.body;
  try {
    const session = await Attendance.findByIdAndUpdate(
      sessionId, 
      { unlockRequested: true }, 
      { new: true }
    );
    res.json({ success: true, message: "Unlock request sent to Admin", session });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to request unlock" });
  }
});

// 4. ADMIN ONLY: Approve Unlock
router.post('/admin-unlock', async (req, res) => {
  const { sessionId } = req.body;
  try {
    const session = await Attendance.findByIdAndUpdate(
      sessionId, 
      { isLocked: false, unlockRequested: false }, 
      { new: true }
    );
    res.json({ success: true, message: "Session unlocked for faculty", session });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to unlock" });
  }
});

// 5. Get Student Attendance (For the Student's Personal Dashboard view)
router.get('/student/:id', async (req, res) => {
  try {
    // Find all sessions where this student is in the records array
    const sessions = await Attendance.find({ "records.studentId": req.params.id });
    
    // Clean up the data so the frontend gets exactly what it needs
    const studentRecords = sessions.map(session => {
      const studentData = session.records.find(r => r.studentId === req.params.id);
      return {
        date: session.date,
        semester: session.semester,
        subject: session.subject,
        status: studentData ? studentData.status : 'Unknown'
      };
    });

    res.json(studentRecords);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 6. ADMIN ONLY: Get all attendance sessions to view unlock requests
router.get('/all-sessions', async (req, res) => {
  try {
    const sessions = await Attendance.find().sort({ date: -1 }); // Newest first
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;