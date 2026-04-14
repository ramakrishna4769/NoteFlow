const express = require('express');
const db = require('../db/database');
const authenticateToken = require('../middleware/auth');

const router = express.Router();

// Apply auth middleware to all notes routes
router.use(authenticateToken);

// GET /api/notes - List all notes with optional search and tags filter
router.get('/', (req, res) => {
  const userId = req.user.id;
  const { search, tag } = req.query;

  let query = `
    SELECT DISTINCT n.* 
    FROM notes n
    LEFT JOIN note_tags nt ON n.id = nt.note_id
    LEFT JOIN tags t ON nt.tag_id = t.id
    WHERE n.user_id = ?
  `;
  const params = [userId];

  if (search) {
    query += ` AND (n.title LIKE ? OR n.content LIKE ?)`;
    const searchString = `%${search}%`;
    params.push(searchString, searchString);
  }

  if (tag) {
    query += ` AND t.name = ?`;
    params.push(tag);
  }

  query += ` ORDER BY n.updated_at DESC`;

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    // Convert dates if needed, or rely on SQLite standard string format
    res.json(rows);
  });
});

// GET /api/notes/:id - Get a single note
router.get('/:id', (req, res) => {
  const noteId = req.params.id;
  const userId = req.user.id;

  db.get('SELECT * FROM notes WHERE id = ? AND user_id = ?', [noteId, userId], (err, row) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    if (!row) {
      return res.status(404).json({ error: 'Note not found' });
    }
    
    // Fetch associated tags for this note
    db.all(`
      SELECT t.id, t.name 
      FROM tags t
      JOIN note_tags nt ON t.id = nt.tag_id
      WHERE nt.note_id = ?
    `, [noteId], (tagErr, tags) => {
      if (tagErr) {
        return res.status(500).json({ error: 'Database error fetching tags' });
      }
      row.tags = tags;
      res.json(row);
    });
  });
});

// POST /api/notes - Create a note
router.post('/', (req, res) => {
  const { title, content } = req.body;
  const userId = req.user.id;

  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  db.run(
    'INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)',
    [userId, title, content || ''],
    function (err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      
      const newNoteId = this.lastID;
      
      // Save initial version
      db.run('INSERT INTO note_versions (note_id, content) VALUES (?, ?)', [newNoteId, content || '']);
      
      // Fetch the newly created note and return it
      db.get('SELECT * FROM notes WHERE id = ?', [newNoteId], (err, row) => {
        if (!err && row) {
             res.status(201).json(row);
        } else {
             res.status(500).json({ error: 'Failed to retrieve created note' });
        }
      });
    }
  );
});

// PUT /api/notes/:id - Update a note (Also acts as auto-save endpoint)
router.put('/:id', (req, res) => {
  const noteId = req.params.id;
  const userId = req.user.id;
  const { title, content, saveVersion } = req.body; // if saveVersion is true, we create a record in note_versions

  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  // Ensure the note belongs to the user
  db.get('SELECT id FROM notes WHERE id = ? AND user_id = ?', [noteId, userId], (err, row) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (!row) return res.status(404).json({ error: 'Note not found' });

    db.run(
      'UPDATE notes SET title = ?, content = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [title, content || '', noteId],
      function (err) {
        if (err) return res.status(500).json({ error: 'Database error' });

        if (saveVersion) {
          db.run('INSERT INTO note_versions (note_id, content) VALUES (?, ?)', [noteId, content || '']);
        }

        db.get('SELECT * FROM notes WHERE id = ?', [noteId], (err, row) => {
          res.json(row);
        });
      }
    );
  });
});

// DELETE /api/notes/:id - Delete a note
router.delete('/:id', (req, res) => {
  const noteId = req.params.id;
  const userId = req.user.id;

  db.run('DELETE FROM notes WHERE id = ? AND user_id = ?', [noteId, userId], function (err) {
    if (err) return res.status(500).json({ error: 'Database error' });
    if (this.changes === 0) return res.status(404).json({ error: 'Note not found' });
    res.json({ message: 'Note deleted successfully' });
  });
});

module.exports = router;
