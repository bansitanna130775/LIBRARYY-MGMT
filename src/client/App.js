import { useEffect, useState } from 'react';
const API_BASE = (process.env.REACT_APP_API_URL || '').replace(/\/$/, '');
import './App.css';

const emptyBook = { title: '', author: '', isbn: '' };
const API_BASE = (process.env.REACT_APP_API_URL || '').replace(/\/$/, '');
async function readResponse(response) {
  try {
    return await response.json();
  } catch {
    throw new Error(
      'The API did not return JSON. Start the backend with npm run dev and check that port 5000 is available.'
    );
  }
}

function App() {
  const [books, setBooks] = useState([]);
  const [form, setForm] = useState(emptyBook);
  const [editingId, setEditingId] = useState('');
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadBooks() {
    setLoading(true);
    setError('');

    try {
     const response = await fetch(`${API_BASE}/api/books`);
      const data = await readResponse(response);
      if (!response.ok) {
        throw new Error(data.message || 'Could not load books.');
      }
      setBooks(data);
    } catch (requestError) {
      setError(requestError.message || 'Could not connect to the server.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBooks();
  }, []);

  async function sendRequest(url, options, successMessage) {
    setError('');
    setMessage('');

    try {
      const saved = await sendRequest(
  editingId ? `${API_BASE}/api/books/${editingId}` : `${API_BASE}/api/books`,
  {
    method: editingId ? 'PATCH' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(form),
  },
  editingId ? 'Book updated.' : 'Book added.'
);
      }

      setMessage(successMessage);
      await loadBooks();
      return true;
    } catch (requestError) {
      setError(requestError.message || 'Could not connect to the server.');
      return false;
    }
  }

  async function saveBook(event) {
    event.preventDefault();
    const isEditing = Boolean(editingId);
    const saved = await sendRequest(
      isEditing ? `/api/books/${editingId}` : '/api/books',
      {
        method: isEditing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      },
      isEditing ? 'Book updated.' : 'Book added.'
    );

    if (saved) {
      setForm(emptyBook);
      setEditingId('');
    }
  }

  function editBook(book) {
    setEditingId(book._id);
    setForm({ title: book.title, author: book.author, isbn: book.isbn });
    setError('');
    setMessage('');
  }

  function cancelEdit() {
    setEditingId('');
    setForm(emptyBook);
  }

  function updateBook(id, updates, successMessage) {
    return sendRequest(
      `/api/books/${id}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      },
      successMessage
    );
  }

  function deleteBook(book) {
    if (!window.confirm(`Remove "${book.title}" from the library?`)) {
      return;
    }

    sendRequest(
      `/api/books/${book._id}`,
      { method: 'DELETE' },
      'Book removed.'
    );
  }

  const visibleBooks = books.filter((book) => {
    const query = search.toLowerCase();
    return `${book.title} ${book.author} ${book.isbn}`
      .toLowerCase()
      .includes(query);
  });
  const availableCount = books.filter((book) => book.available).length;

  return (
    <main className="page">
      <header className="page-header">
        <div>
          <p className="eyebrow">LIBRARY RECORDS</p>
          <h1>Library Management</h1>
          <p className="subtitle">Keep track of books in your collection.</p>
        </div>
        <div className="book-count">
          <strong>{availableCount}</strong>
          <span>available of {books.length} books</span>
        </div>
      </header>

      <section className="panel" aria-labelledby="add-book-heading">
        <h2 id="add-book-heading">{editingId ? 'Edit book' : 'Add a book'}</h2>
        <form className="book-form" onSubmit={saveBook}>
          <label>
            Book title
            <input
              required
              value={form.title}
              onChange={(event) =>
                setForm({ ...form, title: event.target.value })
              }
              placeholder="For example, The Alchemist"
            />
          </label>
          <label>
            Author
            <input
              required
              value={form.author}
              onChange={(event) =>
                setForm({ ...form, author: event.target.value })
              }
              placeholder="Author name"
            />
          </label>
          <label>
            ISBN
            <input
              required
              value={form.isbn}
              onChange={(event) =>
                setForm({ ...form, isbn: event.target.value })
              }
              placeholder="Book ISBN"
            />
          </label>
          <div className="form-actions">
            <button type="submit">
              {editingId ? 'Save changes' : 'Add book'}
            </button>
            {editingId && (
              <button
                className="button-secondary"
                type="button"
                onClick={cancelEdit}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="book-section" aria-labelledby="books-heading">
        <div className="section-heading">
          <div>
            <h2 id="books-heading">Books</h2>
            <p>Search, issue, return, or remove a book.</p>
          </div>
          <input
            className="search-input"
            aria-label="Search books"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search books..."
          />
        </div>

        {message && <p className="notice success">{message}</p>}
        {error && <p className="notice error">{error}</p>}
        {loading ? (
          <p className="empty-state">Loading books...</p>
        ) : error ? null : visibleBooks.length === 0 ? (
          <p className="empty-state">
            {books.length === 0
              ? 'No books yet. Add your first book above.'
              : 'No books match your search.'}
          </p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Author</th>
                  <th>ISBN</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleBooks.map((book) => (
                  <tr key={book._id}>
                    <td>{book.title}</td>
                    <td>{book.author}</td>
                    <td>{book.isbn}</td>
                    <td>
                      <span
                        className={
                          book.available
                            ? 'status available'
                            : 'status borrowed'
                        }
                      >
                        {book.available ? 'Available' : 'Issued'}
                      </span>
                    </td>
                    <td className="actions">
                      <button
                        className="button-secondary"
                        type="button"
                        onClick={() => editBook(book)}
                      >
                        Edit
                      </button>
                      <button
                        className="button-secondary"
                        type="button"
                        onClick={() =>
                          updateBook(
                            book._id,
                            { available: !book.available },
                            book.available ? 'Book issued.' : 'Book returned.'
                          )
                        }
                      >
                        {book.available ? 'Issue' : 'Return'}
                      </button>
                      <button
                        className="button-danger"
                        type="button"
                        onClick={() => deleteBook(book)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <footer>Library Management · A student project</footer>
    </main>
  );
}

export default App;
