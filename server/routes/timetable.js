const express = require('express');
const router = express.Router();
const TimeTable = require('../models/TimeTable');

// Get timetable for a specific Dept/Sem
router.get('/:dept/:sem', async (req, res) => {
  const { dept, sem } = req.params;
  const schedule = await TimeTable.find({ department: dept, semester: sem });
  res.json(schedule);
});

module.exports = router;