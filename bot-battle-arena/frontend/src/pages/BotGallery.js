import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import '../styles/BotGallery.css';

const BotGallery = () => {
  const [bots, setBots] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBots();
  }, []);

  const fetchBots = async () => {
    try {
      const response = await axios.get('/api/bots');
      setBots(response.data);
    } catch (error) {
      console.error('Error fetching bots:', error);
    } finally {
      setLoading(false);
    }
  };

  const deleteBot = async (botId) => {
    if (window.confirm('Are you sure you want to delete this bot?')) {
      try {
        await axios.delete(`/api/bots/${botId}`);
        setBots(bots.filter(bot => bot.id !== botId));
      } catch (error) {
        console.error('Error deleting bot:', error);
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading bots...</div>;
  }

  return (
    <div className="bot-gallery-container">
      <div className="gallery-header">
        <h2>My Bots</h2>
        <Link to="/bots/new" className="btn btn-primary">Create New Bot</Link>
      </div>
      
      <div className="bot-grid">
        {bots.length === 0 ? (
          <p>No bots found. <Link to="/bots/new">Create your first bot</Link>!</p>
        ) : (
          bots.map(bot => (
            <div key={bot.id} className="bot-card">
              <h3>{bot.name}</h3>
              <p className="bot-language">Language: {bot.language}</p>
              <p className="bot-stats">
                Wins: {bot.wins} | Losses: {bot.losses} | Draws: {bot.draws}
              </p>
              <div className="bot-actions">
                <Link to={`/bots/${bot.id}`} className="btn btn-secondary">Edit</Link>
                <button 
                  onClick={() => deleteBot(bot.id)} 
                  className="btn btn-danger"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default BotGallery;