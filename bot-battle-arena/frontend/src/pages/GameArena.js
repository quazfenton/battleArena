import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';
import '../styles/GameArena.css';

const GameArena = () => {
  const [gameState, setGameState] = useState(null);
  const [matchId, setMatchId] = useState(null);
  const [selectedBot, setSelectedBot] = useState('');
  const [bots, setBots] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const canvasRef = useRef(null);
  const socketRef = useRef(null);

  useEffect(() => {
    // Fetch user's bots
    const fetchBots = async () => {
      try {
        const response = await axios.get('/api/bots');
        setBots(response.data);
      } catch (error) {
        console.error('Error fetching bots:', error);
      }
    };
    
    fetchBots();
    
    // Initialize socket connection
    socketRef.current = io();
    
    socketRef.current.on('connect', () => {
      setIsConnected(true);
    });
    
    socketRef.current.on('disconnect', () => {
      setIsConnected(false);
    });
    
    socketRef.current.on('game_state_update', (state) => {
      setGameState(state);
      drawGame(state);
    });
    
    socketRef.current.on('match_ended', (result) => {
      console.log('Match ended:', result);
      setGameStarted(false);
    });
    
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  const drawGame = (state) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw arena
    ctx.fillStyle = '#27ae60';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw bots
    if (state.bots) {
      state.bots.forEach(bot => {
        // Calculate drawing position based on arena size
        const x = (bot.x / state.width) * canvas.width;
        const y = (bot.y / state.height) * canvas.height;
        
        // Draw bot as a triangle facing its orientation
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((bot.orientation * Math.PI) / 180);
        
        // Bot shape
        ctx.fillStyle = bot.id === selectedBot ? '#f39c12' : '#3498db';
        ctx.beginPath();
        ctx.moveTo(10, 0);
        ctx.lineTo(-10, -7);
        ctx.lineTo(-5, 0);
        ctx.lineTo(-10, 7);
        ctx.closePath();
        ctx.fill();
        
        // Draw health bar
        ctx.fillStyle = '#e74c3c';
        ctx.fillRect(-10, -12, 20, 3);
        ctx.fillStyle = '#2ecc71';
        ctx.fillRect(-10, -12, 20 * (bot.health / 100), 3);
        
        ctx.restore();
      });
    }
    
    // Draw obstacles
    if (state.obstacles) {
      state.obstacles.forEach(obstacle => {
        const x = (obstacle.x / state.width) * canvas.width;
        const y = (obstacle.y / state.height) * canvas.height;
        const width = (obstacle.width / state.width) * canvas.width;
        const height = (obstacle.height / state.height) * canvas.height;
        
        ctx.fillStyle = '#7f8c8d';
        ctx.fillRect(x, y, width, height);
      });
    }
  };

  const startGame = async () => {
    if (!selectedBot) {
      alert('Please select a bot to use in the game');
      return;
    }
    
    try {
      const response = await axios.post('/api/matches', {
        botIds: [selectedBot],
        gameMode: 'battle_royale'
      });
      
      const newMatchId = response.data.matchId;
      setMatchId(newMatchId);
      setGameStarted(true);
      
      // Join the match room
      socketRef.current.emit('join_match', newMatchId);
    } catch (error) {
      console.error('Error starting game:', error);
      alert('Error starting game: ' + error.response?.data?.error || error.message);
    }
  };

  const joinMatch = async () => {
    const matchIdInput = prompt('Enter match ID:');
    if (matchIdInput) {
      setMatchId(matchIdInput);
      setGameStarted(true);
      
      // Join the match room
      socketRef.current.emit('join_match', matchIdInput);
    }
  };

  return (
    <div className="game-arena-container">
      <div className="game-header">
        <h2>Game Arena</h2>
        <div className="connection-status">
          Status: <span className={isConnected ? 'connected' : 'disconnected'}>
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </div>
      
      <div className="game-controls">
        <div className="bot-selection">
          <label htmlFor="bot-select">Select Bot:</label>
          <select 
            id="bot-select" 
            value={selectedBot} 
            onChange={(e) => setSelectedBot(e.target.value)}
          >
            <option value="">Choose a bot</option>
            {bots.map(bot => (
              <option key={bot.id} value={bot.id}>{bot.name}</option>
            ))}
          </select>
        </div>
        
        <div className="game-actions">
          <button onClick={startGame} disabled={!selectedBot || gameStarted} className="btn btn-primary">
            {gameStarted ? 'Game in Progress' : 'Start New Game'}
          </button>
          <button onClick={joinMatch} className="btn btn-secondary">
            Join Existing Match
          </button>
        </div>
      </div>
      
      <div className="game-visualization">
        <canvas 
          ref={canvasRef} 
          width={800} 
          height={600}
          className="game-canvas"
        />
        
        {gameState && (
          <div className="game-info">
            <h3>Game Info</h3>
            <p>Match ID: {matchId}</p>
            <p>Bots in game: {gameState.bots?.length || 0}</p>
            <p>Tick: {gameState.tick || 0}</p>
            {gameState.winner && (
              <p className="winner">Winner: {gameState.winner}</p>
            )}
          </div>
        )}
      </div>
      
      {gameStarted && !gameState && (
        <div className="waiting-message">
          Waiting for game to start...
        </div>
      )}
    </div>
  );
};

export default GameArena;