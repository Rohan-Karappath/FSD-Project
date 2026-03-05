const express = require('express');
const router = express.Router();
const Book = require('../models/Book');

// Get all books
router.get('/', async (req, res) => {
  try {
    const books = await Book.find();
    res.json(books);
  } catch (err) { res.status(500).json(err); }
});

// Admin Only: Add a book
router.post('/add', async (req, res) => {
  try {
    const book = new Book(req.body);
    await book.save();
    res.status(201).json(book);
  } catch (err) { res.status(400).json(err); }
});

// Admin Only: Change status (Available <-> Issued)
router.patch('/status/:id', async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(
      req.params.id, 
      { status: req.body.status }, 
      { new: true }
    );
    res.json(book);
  } catch (err) { res.status(400).json(err); }
});

// Admin Only: Delete a book
router.delete('/:id', async (req, res) => {
  try {
    await Book.findByIdAndDelete(req.params.id);
    res.json({ message: "Book removed from library" });
  } catch (err) { res.status(500).json(err); }
});

module.exports = router;