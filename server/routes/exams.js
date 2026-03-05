const express = require('express');
const router = express.Router();
const Student = require('../models/Student');

// POST: Update marks and calculate GPA
router.post('/update-marks', async (req, res) => {
  const { studentId, semester, subjects, gpa } = req.body;

  try {
    // 1. Find the student by their ID
    const student = await Student.findOne({ id: studentId });
    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    // 2. Check if the student already has a record for this semester
    const semIndex = student.history.findIndex(h => h.semester === parseInt(semester));

    if (semIndex > -1) {
      // Update existing semester record
      student.history[semIndex].marks = subjects;
      student.history[semIndex].gpa = gpa;
    } else {
      // Add a new semester record to the history array
      student.history.push({
        semester: parseInt(semester),
        marks: subjects,
        gpa: gpa
      });
    }

    // 3. Mark the history field as modified (required for Mongoose 'Map' or 'Mixed' types)
    student.markModified('history');
    
    // 4. Save the updated student profile
    await student.save();

    res.json({ 
      success: true, 
      message: `Marks updated for Sem ${semester}`, 
      newGPA: gpa 
    });
  } catch (err) {
    console.error("Exam Route Error:", err);
    res.status(500).json({ success: false, message: "Server error during marks update" });
  }
});

module.exports = router;