const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors()); 
app.use(express.json());

// --- DATABASE CONNECTION ---
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/edutrack_erp';
mongoose.connect(MONGO_URI)
  .then(() => console.log("SUCCESS: Database Connected to EduTrack ERP"))
  .catch(err => console.error("CONNECTION ERROR:", err));

// --- MODELS ---
const Student = require('./models/Student'); 
const Faculty = require('./models/Faculty'); 

// --- EXAM RESULTS API (Saves to nested History Array) ---
app.post('/api/exams/update-marks', async (req, res) => {
  const { studentId, semester, subject, score } = req.body;
  
  try {
    const student = await Student.findOne({ id: studentId });
    if (!student) return res.status(404).json({ success: false, message: "Student not found in DB." });

    // Check if the semester already exists for this student
    const semIndex = student.history.findIndex(h => h.semester === semester);
    let updateAction;

    if (semIndex !== -1) {
      // Semester exists -> Update the specific subject inside it
      const updatePath = `history.${semIndex}.subjects.${subject}`;
      updateAction = { $set: { [updatePath]: score } };
    } else {
      // Semester does not exist -> Push a brand new semester object
      updateAction = { 
        $push: { history: { semester: semester, subjects: { [subject]: score } } } 
      };
    }

    // Save to database
    await Student.findOneAndUpdate({ id: studentId }, updateAction, { new: true, strict: false });
    res.json({ success: true, message: "Mark saved successfully!" });
  } catch (err) {
    console.error("Database Save Error:", err);
    res.status(500).json({ success: false, message: "Server Error while saving." });
  }
});

// --- GENERAL STUDENT FETCH ---
app.get('/api/students', async (req, res) => {
  try {
    const list = await Student.find();
    res.json(list);
  } catch (err) {
    res.status(500).json([]);
  }
});

// --- ROUTE MAPPING (All 10 Files included) ---
app.use('/api/attendance', require('./routes/attendance'));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/exams', require('./routes/exams')); // Added this back!
app.use('/api/faculties', require('./routes/faculties'));
app.use('/api/library', require('./routes/library'));
app.use('/api/notices', require('./routes/notices'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/resources', require('./routes/resources'));
app.use('/api/students', require('./routes/students'));
app.use('/api/timetable', require('./routes/timetable'));

// --- UNIFIED LOGIN ---
app.post('/api/login', async (req, res) => {
  const { identifier, password } = req.body;
  try {
    // Admin Login
    if (identifier === "ADM001" && password === "Admin@123") {
      return res.json({ success: true, user: { id: identifier, name: "System Admin", role: "ADM" } });
    }
    
    // Student / Parent Login
    let user = await Student.findOne({ id: identifier });
    if (user && user.password === password) {
      const role = identifier.startsWith('PAR') ? 'PARENT' : 'STU';
      return res.json({ success: true, user: { ...user.toObject(), role } });
    }
    
    // Faculty Login
    user = await Faculty.findOne({ id: identifier });
    if (user && user.password === password) {
      return res.json({ success: true, user: { ...user.toObject(), role: 'FAC' } });
    }
    
    res.status(401).json({ success: false, message: "Invalid Credentials" });
  } catch (err) { 
    res.status(500).json({ success: false, message: "Login Error" }); 
  }
});

const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));