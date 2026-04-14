const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const notesRoutes = require('./routes/notes');
// const tagsRoutes = require('./routes/tags'); // We'll add later if necessary, but skipping for basic CRUD + search

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Set up routes
app.use('/api/auth', authRoutes);
app.use('/api/notes', notesRoutes);

// Database initialized in db/database.js when required by routes

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() }); // Return 200 OK
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
