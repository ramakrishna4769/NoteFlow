import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FiPlus, FiSearch, FiTrash2, FiFileText } from 'react-icons/fi';

function Sidebar({ notes, searchTerm, setSearchTerm, createNote, deleteNote, currentNoteId, loading }) {
  const navigate = useNavigate();

  return (
    <aside className="sidebar">
      <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)' }}>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1rem' }}>My Notes</h2>
        
        <button 
          className="btn btn-primary" 
          style={{ width: '100%', marginBottom: '1rem', padding: '0.6rem' }}
          onClick={createNote}
        >
          <FiPlus size={18} /> New Note
        </button>

        <div style={{ position: 'relative' }}>
          <FiSearch style={{ position: 'absolute', top: '12px', left: '12px', color: 'var(--text-tertiary)' }} />
          <input
            type="text"
            placeholder="Search notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: '100%', paddingLeft: '2.5rem', fontSize: '0.9rem' }}
          />
        </div>
      </div>

      <div style={{ overflowY: 'auto', flex: 1 }}>
        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center' }}>
            <div className="spinner" style={{ margin: '0 auto' }}></div>
          </div>
        ) : notes.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-tertiary)' }}>
            <FiFileText size={40} style={{ marginBottom: '1rem', opacity: 0.5 }} />
            <p>No notes found.</p>
          </div>
        ) : (
          notes.map(note => (
            <div 
              key={note.id} 
              className={`note-item flex justify-between items-center ${currentNoteId === String(note.id) ? 'active' : ''}`}
              onClick={() => navigate(`/note/${note.id}`)}
            >
              <div style={{ overflow: 'hidden', paddingRight: '1rem' }}>
                <div className="note-title">{note.title || 'Untitled Note'}</div>
                <div className="note-date">
                  {new Date(note.updated_at).toLocaleDateString()}
                </div>
              </div>
              <button 
                className="btn-icon btn-danger" 
                onClick={(e) => deleteNote(note.id, e)}
                style={{ padding: '0.4rem' }}
              >
                <FiTrash2 size={16} />
              </button>
            </div>
          ))
        )}
      </div>
    </aside>
  );
}

export default Sidebar;
