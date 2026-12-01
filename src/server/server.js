const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const express = require('express');
const mongoose = require('mongoose');

const app = express();
const port = process.env.PORT || 5000;

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    isbn: { type: String, required: true, trim: true, unique: true },
    available: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Book = mongoose.model('Book', bookSchema);

app.use(express.json());

app.use('/api', (request, response, next) => {
  if (mongoose.connection.readyState !== 1) {
    return response.status(503).json({
      message:
        'MongoDB is not connected. Put MONGODB_URI=your Atlas connection string in miniproject/.env. Do not put it in .env.example.',
    });
  }
  next();
});

app.get('/api/books', async (request, response, next) => {
  try {
    const books = await Book.find().sort({ title: 1 });
    response.json(books);
  } catch (error) {
    next(error);
  }
});

app.post('/api/books', async (request, response, next) => {
  try {
    const { title, author, isbn } = request.body;
    if (
      typeof title !== 'string' ||
      typeof author !== 'string' ||
      typeof isbn !== 'string' ||
      !title.trim() ||
      !author.trim() ||
      !isbn.trim()
    ) {
      return response
        .status(400)
        .json({ message: 'Title, author, and ISBN are required.' });
    }

    const book = await Book.create({ title, author, isbn });
    response.status(201).json(book);
  } catch (error) {
    next(error);
  }
});

app.patch('/api/books/:id', async (request, response, next) => {
  try {
    const updates = {};
    for (const field of ['title', 'author', 'isbn']) {
      if (field in request.body) {
        if (
          typeof request.body[field] !== 'string' ||
          !request.body[field].trim()
        ) {
          return response
            .status(400)
            .json({ message: `${field} cannot be empty.` });
        }
        updates[field] = request.body[field].trim();
      }
    }

    if ('available' in request.body) {
      if (typeof request.body.available !== 'boolean') {
        return response
          .status(400)
          .json({ message: 'Availability must be true or false.' });
      }
      updates.available = request.body.available;
    }

    if (Object.keys(updates).length === 0) {
      return response
        .status(400)
        .json({ message: 'Provide at least one book field to update.' });
    }

    const book = await Book.findByIdAndUpdate(request.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!book) {
      return response.status(404).json({ message: 'Book not found.' });
    }
    response.json(book);
  } catch (error) {
    next(error);
  }
});

app.delete('/api/books/:id', async (request, response, next) => {
  try {
    const book = await Book.findByIdAndDelete(request.params.id);
    if (!book) {
      return response.status(404).json({ message: 'Book not found.' });
    }
    response.json({ message: 'Book removed.' });
  } catch (error) {
    next(error);
  }
});

app.use('/api', (request, response) => {
  response.status(404).json({ message: 'API route not found.' });
});

app.use(express.static(path.join(__dirname, '../../build')));
app.use((request, response) => {
  response.sendFile(path.join(__dirname, '../../build', 'index.html'));
});

app.use((error, request, response, next) => {
  if (response.headersSent) {
    return next(error);
  }

  if (error.code === 11000) {
    return response.status(409).json({ message: 'That ISBN is already in use.' });
  }

  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return response.status(400).json({ message: 'Invalid book details.' });
  }

  if (error.status === 400) {
    return response.status(400).json({ message: 'Invalid request body.' });
  }

  console.error(error);
  response.status(500).json({ message: 'Server error. Please try again.' });
});

function startServer() {
  app.listen(port, () => {
    console.log(`Library server is running on port ${port}.`);
  });

  if (!process.env.MONGODB_URI) {
    console.error(
      'MONGODB_URI is missing. Add it to miniproject/.env to enable book storage.'
    );
    return;
  }

  mongoose
    .connect(process.env.MONGODB_URI)
    .then(() => console.log('Connected to MongoDB.'))
    .catch((error) => console.error('Could not connect to MongoDB:', error.message));
}

startServer();
