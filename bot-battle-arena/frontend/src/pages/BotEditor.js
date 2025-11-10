import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../styles/BotEditor.css';

const BotEditor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [botData, setBotData] = useState({
    name: '',
    language: 'javascript',
    code: 'function move() {\n  // Your bot logic here\n  return "moveForward";\n}'
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (id) {
      // If editing existing bot
      fetchBot();
    }
  }, [id]);

  const fetchBot = async () => {
    try {
      const response = await axios.get(`/api/bots/${id}`);
      setBotData(response.data);
    } catch (error) {
      console.error('Error fetching bot:', error);
      setMessage('Error loading bot');
    }
  };

  const handleChange = (e) => {
    setBotData({
      ...botData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      let response;
      if (id) {
        // Update existing bot
        response = await axios.put(`/api/bots/${id}`, botData);
      } else {
        // Create new bot
        response = await axios.post('/api/bots', botData);
      }
      
      setMessage(id ? 'Bot updated successfully!' : 'Bot created successfully!');
      if (!id) {
        // Redirect to edit the new bot
        setTimeout(() => {
          navigate(`/bots/${response.data.id}`);
        }, 1500);
      }
    } catch (error) {
      setMessage(error.response?.data?.error || 'Error saving bot');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bot-editor-container">
      <h2>{id ? 'Edit Bot' : 'Create New Bot'}</h2>
      
      {message && <div className={`message ${message.includes('successfully') ? 'success' : 'error'}`}>{message}</div>}
      
      <form onSubmit={handleSubmit} className="bot-editor-form">
        <div className="form-group">
          <label htmlFor="name">Bot Name:</label>
          <input
            type="text"
            id="name"
            name="name"
            value={botData.name}
            onChange={handleChange}
            required
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="language">Language:</label>
          <select
            id="language"
            name="language"
            value={botData.language}
            onChange={handleChange}
            required
          >
            <option value="javascript">JavaScript</option>
          </select>
        </div>
        
        <div className="form-group">
          <label htmlFor="code">Bot Code:</label>
          <textarea
            id="code"
            name="code"
            value={botData.code}
            onChange={handleChange}
            rows={15}
            required
          />
        </div>
        
        <div className="form-actions">
          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? 'Saving...' : (id ? 'Update Bot' : 'Create Bot')}
          </button>
          <button type="button" onClick={() => navigate('/bots')} className="btn btn-secondary">
            Cancel
          </button>
        </div>
      </form>
      
      <div className="bot-editor-info">
        <h3>Bot API Documentation</h3>
        <p>Available functions you can use in your bot code:</p>
        <ul>
          <li><code>moveForward()</code> - Move bot forward</li>
          <li><code>moveBackward()</code> - Move bot backward</li>
          <li><code>turnLeft()</code> - Turn bot left</li>
          <li><code>turnRight()</code> - Turn bot right</li>
          <li><code>shoot()</code> - Shoot weapon</li>
          <li><code>scan()</code> - Scan surroundings</li>
        </ul>
      </div>
    </div>
  );
};

export default BotEditor;