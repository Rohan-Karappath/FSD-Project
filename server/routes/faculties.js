const express = require('express');
const router = express.Router();
const Faculty = require('../models/Faculty');

/**
 * @route   GET /api/faculties
 * @desc    Get all faculty members for the HR Management view
 */
router.get('/', async (req, res) => {
  try {
    const faculties = await Faculty.find();
    res.json(faculties);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/**
 * @route   GET /api/faculties/:id
 * @desc    Get a single faculty member by custom 'id' for Login
 */
router.get('/:id', async (req, res) => {
  try {
    const faculty = await Faculty.findOne({ id: req.params.id });
    if (!faculty) {
      return res.status(404).json({ message: "Faculty record not found" });
    }
    res.json(faculty);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @route   POST /api/faculties/add
 * @desc    Add a new faculty member to the system
 */
router.post('/add', async (req, res) => {
  const faculty = new Faculty(req.body);
  try {
    const newFaculty = await faculty.save();
    res.status(201).json(newFaculty);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

/**
 * @route   DELETE /api/faculties/:id
 * @desc    Remove a faculty record via custom 'id'
 */
router.delete('/:id', async (req, res) => {
  try {
    const deletedFaculty = await Faculty.findOneAndDelete({ id: req.params.id });
    if (!deletedFaculty) {
      return res.status(404).json({ message: "Faculty not found" });
    }
    res.json({ message: "Staff record successfully removed" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;