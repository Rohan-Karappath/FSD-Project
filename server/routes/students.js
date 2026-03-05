const express = require('express');
const router = express.Router();
const Student = require('../models/Student');

// Integrated GET by custom ID (STU101, PAR101, etc.)
router.get('/:id', async (req, res) => {
  try {
    const student = await Student.findOne({ id: req.params.id });
    if (!student) return res.status(404).json({ message: "Record not found" });
    res.json(student);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @route   GET /api/students
 * @desc    Get all students for the Admin Registry
 */
router.get('/', async (req, res) => {
  try {
    const students = await Student.find();
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * @route   GET /api/students/:id
 * @desc    Get a single student by custom 'id' for Login & Parent Portal
 * Used for STU101, PAR101, etc.
 */
router.get('/:id', async (req, res) => {
  try {
    // We use findOne to match your custom string ID field
    const student = await Student.findOne({ id: req.params.id });
    if (!student) {
      return res.status(404).json({ message: "Student record not found" });
    }
    res.json(student);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @route   POST /api/students/add
 * @desc    Register a new student into the EduTrack system
 */
router.post('/add', async (req, res) => {
  const student = new Student(req.body);
  try {
    const newStudent = await student.save();
    res.status(201).json(newStudent);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

/**
 * @route   DELETE /api/students/:id
 * @desc    Remove a student record via custom 'id'
 */
router.delete('/:id', async (req, res) => {
  try {
    const deletedStudent = await Student.findOneAndDelete({ id: req.params.id });
    if (!deletedStudent) {
      return res.status(404).json({ message: "Student not found" });
    }
    res.json({ message: "Student record successfully removed" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;