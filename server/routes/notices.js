const express = require('express');
const router = express.Router();
const Notice = require('../models/Notice');

// 1. GET ALL NOTICES (For all users)
router.get('/', async (req, res) => {
  try {
    const notices = await Notice.find().sort({ createdAt: -1 }); // Newest first
    res.json(notices);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 2. ADD NEW NOTICE (Admin Only Logic)
router.post('/add', async (req, res) => {
  const notice = new Notice({
    content: req.body.content
  });
  try {
    const newNotice = await notice.save();
    res.status(201).json(newNotice);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// 3. DELETE NOTICE (Admin Only Logic)
router.delete('/:id', async (req, res) => {
  try {
    await Notice.findByIdAndDelete(req.params.id);
    res.json({ message: "Announcement removed" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;