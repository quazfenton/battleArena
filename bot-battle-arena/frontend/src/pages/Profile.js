import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import '../styles/Profile.css';

const Profile = () => {
  const { user, logout } = useAuth();
  const [profileData, setProfileData] = useState({ username: '', email: '' });
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ username: '', email: '' });
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (user) {
      setProfileData({ username: user.username, email: user.email });
      setEditData({ username: user.username, email: user.email });
    }
  }, [user]);

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditData({ username: profileData.username, email: profileData.email });
    setMessage('');
  };

  const handleSave = async () => {
    try {
      await axios.put('/api/auth/profile', editData);
      setProfileData(editData);
      setIsEditing(false);
      setMessage('Profile updated successfully!');
      
      // Update user in localStorage
      const updatedUser = { ...user, username: editData.username, email: editData.email };
      localStorage.setItem('user', JSON.stringify(updatedUser));
    } catch (error) {
      setMessage(error.response?.data?.error || 'Failed to update profile');
    }
  };

  const handleInputChange = (e) => {
    setEditData({
      ...editData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="profile-container">
      <h2>User Profile</h2>
      
      {message && <div className="message">{message}</div>}
      
      <div className="profile-info">
        <p><strong>Username:</strong> {isEditing ? (
          <input
            type="text"
            name="username"
            value={editData.username}
            onChange={handleInputChange}
          />
        ) : (
          profileData.username
        )}</p>
        
        <p><strong>Email:</strong> {isEditing ? (
          <input
            type="email"
            name="email"
            value={editData.email}
            onChange={handleInputChange}
          />
        ) : (
          profileData.email
        )}</p>
        
        <p><strong>Member Since:</strong> {user?.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}</p>
      </div>
      
      <div className="profile-actions">
        {isEditing ? (
          <>
            <button onClick={handleSave} className="btn btn-primary">Save</button>
            <button onClick={handleCancel} className="btn btn-secondary">Cancel</button>
          </>
        ) : (
          <>
            <button onClick={handleEdit} className="btn btn-primary">Edit Profile</button>
            <button onClick={logout} className="btn btn-danger">Logout</button>
          </>
        )}
      </div>
    </div>
  );
};

export default Profile;