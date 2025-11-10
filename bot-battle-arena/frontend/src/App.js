import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { WebSocketProvider } from './contexts/WebSocketContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import BotEditor from './pages/BotEditor';
import BotGallery from './pages/BotGallery';
import GameArena from './pages/GameArena';
import ProtectedRoute from './components/ProtectedRoute';
import './styles/App.css';

function App() {
  return (
    <AuthProvider>
      <WebSocketProvider>
        <div className="App">
          <Navbar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/profile" element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } />
              <Route path="/bots" element={
                <ProtectedRoute>
                  <BotGallery />
                </ProtectedRoute>
              } />
              <Route path="/bots/new" element={
                <ProtectedRoute>
                  <BotEditor />
                </ProtectedRoute>
              } />
              <Route path="/bots/:id" element={
                <ProtectedRoute>
                  <BotEditor />
                </ProtectedRoute>
              } />
              <Route path="/arena" element={
                <ProtectedRoute>
                  <GameArena />
                </ProtectedRoute>
              } />
            </Routes>
          </main>
        </div>
      </WebSocketProvider>
    </AuthProvider>
  );
}

export default App;