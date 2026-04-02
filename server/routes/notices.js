const express = require('express');
const router = express.Router();
const Notice = require('../models/Notice');

/**
 * @route   GET /api/notices
 * @desc    Fetch all notices for Dashboard (Admin, Student, Faculty, Parent)
 * @access  Public
 */
router.get('/', async (req, res) => {
  try {
    // Sort by createdAt: -1 ensures the newest "Broadcasts" appear at the top
    const notices = await Notice.find().sort({ createdAt: -1 });
    res.status(200).json(notices);
  } catch (err) {
    console.error("Fetch Notices Error:", err);
    res.status(500).json({ 
      success: false, 
      message: "Could not retrieve notices from Compass", 
      error: err.message 
    });
  }
});

/**
 * @route   POST /api/notices
 * @desc    Save a new notice to the database (Admin Only)
 * @access  Private (Admin)
 */
router.post('/', async (req, res) => {
  try {
    const { title, content, category } = req.body;

    // Validation: Ensure content isn't empty
    if (!title || !content) {
      return res.status(400).json({ 
        success: false, 
        message: "Title and Content are mandatory for broadcasting." 
      });
    }

    const newNotice = new Notice({
      title: title || "Important Announcement",
      content: content,
      category: category || 'General',
      postedBy: 'Administrator',
      date: new Date().toLocaleDateString('en-GB') // Standardized date for cards
    });

    const savedNotice = await newNotice.save();
    res.status(201).json(savedNotice);
  } catch (err) {
    console.error("Post Notice Error:", err);
    res.status(400).json({ 
      success: false, 
      message: "Failed to broadcast notice", 
      error: err.message 
    });
  }
});

/**
 * @route   DELETE /api/notices/:id
 * @desc    Remove an announcement (Admin Only)
 * @access  Private (Admin)
 */
router.delete('/:id', async (req, res) => {
  try {
    const deletedNotice = await Notice.findByIdAndDelete(req.params.id);
    
    if (!deletedNotice) {
      return res.status(404).json({ 
        success: false, 
        message: "Notice not found in database." 
      });
    }

    res.status(200).json({ 
      success: true, 
      message: "Announcement successfully removed from all portals." 
    });
  } catch (err) {
    console.error("Delete Notice Error:", err);
    res.status(500).json({ 
      success: false, 
      message: "Server error during deletion", 
      error: err.message 
    });
  }
});

module.exports = router;