import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Auth from './components/Auth';
import Layout from './components/Layout';
import EditorView from './components/EditorView';
import './index.css';

// Small context to manage auth state
export const AuthContext = React.createContext(null);

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');

  useEffect(() => {
    // Check if token exists on mount
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    // Apply theme
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const login = (userData, token) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  if (loading) {
    return <div className="app-container" style={{justifyContent: 'center', alignItems: 'center'}}><div className="spinner"></div></div>;
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, theme, toggleTheme }}>
      <Router>
        <Routes>
          <Route 
            path="/login" 
            element={!user ? <Auth /> : <Navigate to="/" />} 
          />
          <Route 
            path="/" 
            element={user ? <Layout /> : <Navigate to="/login" />}
          >
            {/* The Layout component contains Sidebar and renders Outlet for main content */}
            <Route index element={<div style={{padding: '2rem', textAlign: 'center', color: 'var(--text-tertiary)'}}>Select or create a note to begin</div>} />
            <Route path="note/:id" element={<EditorView />} />
          </Route>
        </Routes>
      </Router>
    </AuthContext.Provider>
  );
}

export default App;
