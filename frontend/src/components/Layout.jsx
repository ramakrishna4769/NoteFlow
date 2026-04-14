import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, useParams, Outlet } from 'react-router-dom';
import { AuthContext } from '../App';
import client from '../api/client';
import Sidebar from './Sidebar';
import { FiLogOut, FiMoon, FiSun, FiMenu } from 'react-icons/fi';

function Layout() {
  const { user, logout, theme, toggleTheme } = useContext(AuthContext);
  const [notes, setNotes] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const navigate = useNavigate();
  const { id } = useParams();

  // Fetch notes
  useEffect(() => {
    fetchNotes();
  }, [searchTerm]);

  const fetchNotes = async () => {
    setLoading(true);
    try {
      const { data } = await client.get('/notes', { params: { search: searchTerm } });
      setNotes(data);
    } catch (err) {
      console.error('Error fetching notes', err);
    } finally {
      setLoading(false);
    }
  };

  const createNote = async () => {
    try {
      const { data } = await client.post('/notes', { title: 'Untitled Note', content: '' });
      setNotes([data, ...notes]);
      navigate(`/note/${data.id}`);
    } catch (err) {
      console.error('Error creating note', err);
    }
  };

  const deleteNote = async (noteId, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this note?')) return;
    try {
      await client.delete(`/notes/${noteId}`);
      setNotes(notes.filter(n => n.id !== noteId));
      if (id === String(noteId)) {
        navigate('/');
      }
    } catch (err) {
      console.error('Error deleting note', err);
    }
  };

  // We pass this function to child via Outlet context to update the list 
  // when a note is renamed or updated
  const triggerUpdate = () => {
    fetchNotes();
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      {sidebarOpen && (
        <Sidebar 
          notes={notes} 
          searchTerm={searchTerm} 
          setSearchTerm={setSearchTerm} 
          createNote={createNote}
          deleteNote={deleteNote}
          currentNoteId={id}
          loading={loading}
        />
      )}

      {/* Main Content */}
      <main className="main-content">
        <header className="app-header">
          <div className="flex items-center" style={{gap: '1rem'}}>
            <button className="btn-icon" onClick={() => setSidebarOpen(!sidebarOpen)}>
              <FiMenu size={20} />
            </button>
            <span style={{ fontWeight: '600' }}>Hello, {user?.username}</span>
          </div>

          <div className="flex items-center" style={{gap: '0.5rem'}}>
            <button className="btn-icon" onClick={toggleTheme}>
              {theme === 'light' ? <FiMoon size={20} /> : <FiSun size={20} />}
            </button>
            <button className="btn-icon" onClick={logout} title="Logout">
              <FiLogOut size={20} />
            </button>
          </div>
        </header>

        {/* Content Rendered by Route */}
        <Outlet context={{ triggerUpdate }} />
      </main>
    </div>
  );
}

export default Layout;
