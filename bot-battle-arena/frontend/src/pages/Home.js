import React from 'react';
import '../styles/Home.css';

const Home = () => {
  return (
    <div className="home">
      <section className="hero">
        <h1>Welcome to Bot Battle Arena</h1>
        <p>Create, program, and battle your custom bots in real-time combat</p>
      </section>
      
      <section className="features">
        <div className="feature-card">
          <h3>Program Your Bot</h3>
          <p>Use our visual editor or code in JavaScript to create your battle bot</p>
        </div>
        <div className="feature-card">
          <h3>Battle in Real-Time</h3>
          <p>Watch your bots compete in live matches with stunning visuals</p>
        </div>
        <div className="feature-card">
          <h3>Climb the Leaderboard</h3>
          <p>Compete against others and become the top bot programmer</p>
        </div>
      </section>
    </div>
  );
};

export default Home;