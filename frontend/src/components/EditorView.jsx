import React, { useState, useEffect, useRef } from 'react';
import { useParams, useOutletContext } from 'react-router-dom';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import client from '../api/client';
import { FiSave, FiCheck } from 'react-icons/fi';

// Configure marked with options
marked.setOptions({
  gfm: true,
  breaks: true,
  headerIds: true,
});

function EditorView() {
  const { id } = useParams();
  const { triggerUpdate } = useOutletContext();
  
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  
  const timerRef = useRef(null);
  const initialLoadRef = useRef(true);

  // Fetch specific note
  useEffect(() => {
    const fetchNote = async () => {
      setLoading(true);
      try {
        const { data } = await client.get(`/notes/${id}`);
        setTitle(data.title || '');
        setContent(data.content || '');
        setLastSaved(new Date(data.updated_at));
        initialLoadRef.current = true; // prevent immediate autosave on load
      } catch (err) {
        console.error('Error fetching note', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchNote();
  }, [id]);

  // Debounced auto-save
  useEffect(() => {
    // Skip saving on initial load
    if (initialLoadRef.current) {
      if (!loading) initialLoadRef.current = false;
      return;
    }

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      saveNote(false);
    }, 1500); // 1.5s debounce

    return () => clearTimeout(timerRef.current);
  }, [title, content]);

  const saveNote = async (explicit = false) => {
    setSaving(true);
    try {
      const { data } = await client.put(`/notes/${id}`, { 
        title, 
        content,
        saveVersion: explicit // save to versions table if explicit save
      });
      setLastSaved(new Date());
      triggerUpdate(); // Refresh sidebar list
    } catch (err) {
      console.error('Error saving note', err);
    } finally {
      setTimeout(() => setSaving(false), 500); // UI visual cue delay
    }
  };

  const handleManualSave = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    saveNote(true);
  };

  const createMarkup = () => {
    const rawMarkup = marked.parse(content || '');
    return { __html: DOMPurify.sanitize(rawMarkup) };
  };

  if (loading) {
    return <div className="app-container" style={{justifyContent: 'center', alignItems: 'center'}}><div className="spinner"></div></div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, backgroundColor: 'var(--bg-primary)' }}>
      {/* Editor Header */}
      <div style={{ 
        padding: '0.75rem 1.5rem', 
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: 'var(--bg-secondary)'
      }}>
        <input 
          type="text" 
          value={title} 
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Note Title"
          style={{ 
            fontSize: '1.25rem', 
            fontWeight: '600', 
            border: 'none', 
            background: 'transparent',
            padding: '0',
            width: '50%'
          }}
        />

        <div className="flex items-center" style={{ gap: '1rem', color: 'var(--text-tertiary)', fontSize: '0.85rem' }}>
          <span>
            {saving ? 'Saving...' : lastSaved ? `Last saved: ${lastSaved.toLocaleTimeString()}` : ''}
          </span>
          <button 
            className="btn btn-secondary" 
            onClick={handleManualSave}
            disabled={saving}
            style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}
          >
            {saving ? <FiCheck /> : <FiSave />} Save Version
          </button>
        </div>
      </div>

      {/* Split Screen Editor */}
      <div className="editor-container">
        {/* Editor Pane */}
        <div className="editor-pane">
          <textarea
            className="editor-textarea"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your markdown here... Use # for headings, **bold**, *italic*, [links](url), and triple backticks for code blocks."
          />
        </div>

        {/* Preview Pane */}
        <div className="preview-pane">
          <div 
            className="markdown-body"
            dangerouslySetInnerHTML={createMarkup()} 
          />
        </div>
      </div>
    </div>
  );
}

export default EditorView;
