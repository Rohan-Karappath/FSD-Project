import React, { useState, useEffect } from 'react';
import { Library, Plus, Trash2, CheckCircle, xCircle, Search } from 'lucide-react';

export default function LibraryView({ user }) {
  const [books, setBooks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newBook, setNewBook] = useState({ title: '', author: '', isbn: '', category: '' });

  useEffect(() => { fetchBooks(); }, []);

  const fetchBooks = async () => {
    const res = await fetch('http://localhost:5000/api/library');
    const data = await res.json();
    setBooks(data);
  };

  const handleAddBook = async (e) => {
    e.preventDefault();
    const res = await fetch('http://localhost:5000/api/library/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newBook, status: 'Available' })
    });
    if (res.ok) {
      setShowAddForm(false);
      setNewBook({ title: '', author: '', isbn: '', category: '' });
      fetchBooks();
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'Available' ? 'Issued' : 'Available';
    await fetch(`http://localhost:5000/api/library/status/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    });
    fetchBooks();
  };

  const deleteBook = async (id) => {
    if (window.confirm("Delete this book from registry?")) {
      await fetch(`http://localhost:5000/api/library/${id}`, { method: 'DELETE' });
      fetchBooks();
    }
  };

  const filteredBooks = books.filter(b => 
    b.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    b.author.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fade-in">
      <div className="flex-between mb-6">
        <h1 className="flex-gap"><Library size={28} className="text-primary" /> Campus Library</h1>
        {user.role === 'ADM' && (
          <button className="btn-primary flex-gap" onClick={() => setShowAddForm(!showAddForm)}>
            <Plus size={18} /> {showAddForm ? 'Close' : 'Add Book'}
          </button>
        )}
      </div>

      {/* Admin Add Form */}
      {showAddForm && user.role === 'ADM' && (
        <div className="glass-effect mb-6 border-2 border-primary/20">
          <form onSubmit={handleAddBook} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input className="input-field-alt" placeholder="Book Title" required value={newBook.title} onChange={e => setNewBook({...newBook, title: e.target.value})} />
            <input className="input-field-alt" placeholder="Author" required value={newBook.author} onChange={e => setNewBook({...newBook, author: e.target.value})} />
            <input className="input-field-alt" placeholder="ISBN" required value={newBook.isbn} onChange={e => setNewBook({...newBook, isbn: e.target.value})} />
            <button className="btn-primary">Save to Registry</button>
          </form>
        </div>
      )}

      {/* Search Bar */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-4 text-slate-400" size={18} />
        <input 
          className="input-field-alt pl-12" 
          placeholder="Search by title or author..." 
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Book Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredBooks.map(book => (
          <div key={book._id} className="glass-effect hover:translate-y-[-5px] transition-transform">
            <div className="flex-between mb-2">
              <span className={`badge ${book.status === 'Available' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {book.status}
              </span>
              {user.role === 'ADM' && (
                <div className="flex gap-2">
                  <button onClick={() => toggleStatus(book._id, book.status)} className="text-primary hover:bg-indigo-50 p-1 rounded">
                    <CheckCircle size={18} />
                  </button>
                  <button onClick={() => deleteBook(book._id)} className="text-red-500 hover:bg-red-50 p-1 rounded">
                    <Trash2 size={18} />
                  </button>
                </div>
              )}
            </div>
            <h3 className="font-bold text-lg">{book.title}</h3>
            <p className="text-sm opacity-70">Author: {book.author}</p>
            <p className="text-xs mt-2 font-mono">ISBN: {book.isbn}</p>
          </div>
        ))}
      </div>
    </div>
  );
}