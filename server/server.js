const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// --- MIDDLEWARE ---
app.use(cors());
app.use(express.json());

// --- DATABASE CONNECTION ---
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/edutrack_erp';

mongoose.connect(MONGO_URI)
  .then(() => console.log("SUCCESS: Database edutrack_erp is ready"))
  .catch(err => console.error("CONNECTION ERROR:", err));

// --- ROUTE MAPPING (Keep your modular structure) ---
app.use('/api/students', require('./routes/students'));
app.use('/api/faculties', require('./routes/faculties'));
app.use('/api/exams', require('./routes/exams'));
app.use('/api/attendance', require('./routes/attendance'));
app.use('/api/library', require('./routes/library'));
app.use('/api/timetable', require('./routes/timetable'));
app.use('/api/notices', require('./routes/notices'));
app.use('/api/resources', require('./routes/resources'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/auth', require('./routes/auth'));

// --- UPDATED UNIFIED LOGIN (Ensures Profile accuracy) ---
app.post('/api/login', async (req, res) => {
  const { identifier, password } = req.body;
  const Student = require('./models/Student'); 
  const Faculty = require('./models/Faculty'); 
  
  try {
    // 1. Check Student Collection (Captures Bio-data for Profile)
    let user = await Student.findOne({ id: identifier });
    
    // 2. Check Faculty Collection if not a student
    if (!user) {
        user = await Faculty.findOne({ id: identifier });
    }
    
    // 3. Simple Password Check (We'll add Bcrypt later)
    if (user && user.password === password) {
      return res.json({ success: true, user });
    }
    
    // 4. Emergency Admin Bypass
    if (identifier.startsWith("ADM") && password === "Admin@123") {
      return res.json({ success: true, user: { id: identifier, name: "Administrator", role: "ADM" } });
    }
    
    res.status(401).json({ success: false, message: "Invalid ID or Password" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server Error" });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`EduTrack Running on Port ${PORT}`));