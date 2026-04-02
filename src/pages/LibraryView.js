import React, { useState, useEffect } from 'react';
import { Book as BookIcon, Search, Hash, Bookmark, Trash2 } from 'lucide-react';

export default function LibraryView({ user }) {
  const [books, setBooks] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  // --- FETCH BOOKS FROM COMPASS ---
  useEffect(() => {
    const fetchBooks = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/library/books');
        const data = await res.json();
        // Ensure data is an array before setting state
        setBooks(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Library fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBooks();
  }, []);

  // --- FILTER LOGIC ---
  const filteredBooks = books.filter(book => 
    book.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    book.author?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="text-center py-10">Connecting to Library...</div>;

  return (
    <div className="animate-fade-in">
      {/* HEADER SECTION */}
      <div className="flex-between mb-8">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-blue-600 text-white rounded-2xl">
            <BookIcon size={24} />
          </div>
          <h2 className="text-3xl font-black text-slate-800">Campus Library</h2>
        </div>
      </div>

      {/* SEARCH BAR (FIXED RAW LOOK) */}
      <div className="relative mb-10 max-w-2xl">
        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input 
          type="text" 
          placeholder="Search by title, author, or ISBN..." 
          className="search-input w-full"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* BOOKS GRID (SEPARATE HIGHLIGHTS) */}
      {filteredBooks.length > 0 ? (
        <div className="grid-container">
          {filteredBooks.map((book) => (
            <div key={book._id} className="asset-card border-l-4 border-l-blue-600">
              <div className="flex justify-between items-start mb-4">
                <span className={`status-pill ${book.status?.toLowerCase() === 'available' ? 'returned' : 'issued'}`}>
                  {book.status || 'Available'}
                </span>
                <Bookmark className="text-slate-200" size={20} />
              </div>

              <h3 className="text-xl font-black text-slate-800 mb-1">{book.title}</h3>
              <p className="text-slate-500 font-medium mb-4">by {book.author}</p>

              <div className="space-y-2 mt-auto pt-4 border-t border-slate-50">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
                  <Hash size={14} /> ISBN: {book.isbn || 'N/A'}
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase">
                  Category: {book.category || 'General'}
                </div>
              </div>

              {/* ADMIN DELETE BUTTON */}
              {user?.role === 'ADM' && (
                <button 
                  className="mt-4 text-red-400 hover:text-red-600 flex items-center gap-2 text-xs font-bold"
                  onClick={async () => {
                    if(window.confirm("Delete book?")) {
                      await fetch(`http://localhost:5000/api/library/${book._id}`, { method: 'DELETE' });
                      setBooks(books.filter(b => b._id !== book._id));
                    }
                  }}
                >
                  <Trash2 size={14} /> Remove Book
                </button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 opacity-30">
          <BookIcon size={60} className="mx-auto mb-4" />
          <p className="text-xl font-bold">No books found in the catalog</p>
        </div>
      )}
    </div>
  );
}