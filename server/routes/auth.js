const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const Faculty = require('../models/Faculty');

// POST: Change Password for Students, Parents, and Faculty
router.post('/change-password', async (req, res) => {
  const { id, oldPassword, newPassword, role } = req.body;

  try {
    let user;
    // Route the request to the correct collection based on the user's role
    if (role === 'STU' || role === 'PARENT') {
      user = await Student.findOne({ id: id });
    } else if (role === 'FAC') {
      user = await Faculty.findOne({ id: id });
    }

    // Security check: Verify the old password matches what is in the DB
    if (!user || user.password !== oldPassword) {
      return res.status(401).json({ message: "Incorrect current password" });
    }

    // Update the record with the new password
    user.password = newPassword;
    await user.save();
    res.json({ message: "Password updated successfully" });
  } catch (err) {
    res.status(500).json({ error: "Server error during password update" });
  }
});

module.exports = router;