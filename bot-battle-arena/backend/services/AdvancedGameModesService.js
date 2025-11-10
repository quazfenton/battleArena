// backend/services/AdvancedGameModesService.js
const BotExecutionService = require('./BotExecutionService');
const GameService = require('./GameService');

class AdvancedGameModesService {
  constructor() {
    this.activeTournaments = new Map();
    this.tournamentLeaderboards = new Map();
    this.gameModes = new Map();
    
    this.initAdvancedGameModes();
  }

  // Initialize advanced game modes
  initAdvancedGameModes() {
    const advancedModes = [
      {
        id: 'battle-royale',
        title: 'Battle Royale',
        description: 'All vs All survival battle',
        baseGame: 'bot-combat',
        rules: {
          elimination: true,
          survival: true,
          lastBotStanding: true
        },
        mechanics: [
          'healthSystem', 'damageCalculation', 'weaponSystem', 
          'powerUps', 'environmentHazards'
        ]
      },
      {
        id: 'cooperative-missions',
        title: 'Cooperative Missions',
        description: 'Bots work together to complete objectives',
        baseGame: 'mission-based',
        rules: {
          teamBased: true,
          objectiveBased: true,
          collaborationRequired: true
        },
        mechanics: [
          'teamCoordination', 'sharedHealthPool', 'objectiveTracking',
          'resourceSharing', 'communicationProtocol'
        ]
      },
      {
        id: 'king-of-the-hill',
        title: 'King of the Hill',
        description: 'Control the central point for the longest time',
        baseGame: 'territory-control',
        rules: {
          territoryControl: true,
          scoringOverTime: true,
          dynamicRewards: true
        },
        mechanics: [
          'territoryPoints', 'controlDuration', 'zoneModifiers',
          'captureMechanics', 'timeScoring'
        ]
      },
      {
        id: 'resource-war',
        title: 'Resource War',
        description: 'Collect and defend resources while attacking opponents',
        baseGame: 'strategy-economy',
        rules: {
          resourceManagement: true,
          economyBased: true,
          expansionRequired: true
        },
        mechanics: [
          'resourceCollection', 'baseBuilding', 'economyManagement',
          'expansionStrategy', 'defenseMechanics'
        ]
      },
      {
        id: 'capture-the-flag',
        title: 'Capture the Flag',
        description: 'Team-based objective game to capture opponents flag',
        baseGame: 'team-based',
        rules: {
          teamBased: true,
          objectiveBased: true,
          roleBased: true
        },
        mechanics: [
          'flagSystem', 'roleAssignment', 'teamCoordination',
          'defensiveStrategies', 'offensiveStrategies'
        ]
      },
      {
        id: 'time-attack',
        title: 'Time Attack',
        description: 'Complete objectives as quickly as possible',
        baseGame: 'speed-based',
        rules: {
          timeBased: true,
          performanceScored: true,
          efficiencyMatters: true
        },
        mechanics: [
          'timerSystem', 'efficiencyMetrics', 'checkpointSystem',
          'performanceBonus', 'timePenalties'
        ]
      },
      {
        id: 'survival-wave',
        title: 'Survival Wave',
        description: 'Survive increasing waves of enemies',
        baseGame: 'survival-defense',
        rules: {
          waveBased: true,
          survival: true,
          increasingDifficulty: true
        },
        mechanics: [
          'waveSystem', 'difficultyScaling', 'upgradesBetweenWaves',
          'healthRegeneration', 'progressiveChallenges'
        ]
      },
      {
        id: 'treasure-hunt',
        title: 'Treasure Hunt',
        description: 'Find hidden treasures while avoiding traps',
        baseGame: 'exploration',
        rules: {
          explorationBased: true,
          hiddenObjectives: true,
          riskReward: true
        },
        mechanics: [
          'treasureSystem', 'trapMechanics', 'clueSystem',
          'discoveryRewards', 'pathFinding'
        ]
      }
    ];

    advancedModes.forEach(mode => {
      this.gameModes.set(mode.id, mode);
    });
  }

  // Create a tournament with specific game mode
  createTournament(tournamentType, options = {}) {
    const tournamentId = this.generateTournamentId();
    
    const tournament = {
      id: tournamentId,
      type: tournamentType,
      gameMode: this.gameModes.get(tournamentType),
      title: options.title || `${tournamentType.replace('-', ' ')} Tournament`,
      description: options.description || this.getTournamentDescription(tournamentType),
      host: options.host || 'system',
      maxPlayers: options.maxPlayers || 16,
      registrationStart: new Date(options.registrationStart || Date.now()),
      startTime: new Date(Date.now() + (options.startDelay || 300000)), // 5 min delay default
      endTime: new Date(Date.now() + (options.duration || 7200000)), // 2 hours default
      status: 'registration', // registration, active, completed
      players: [],
      rounds: [],
      currentRound: 0,
      prizes: options.prizes || this.getDefaultPrizes(tournamentType),
      rules: this.gameModes.get(tournamentType)?.rules || {},
      entryFee: options.entryFee || 0,
      rewardPool: options.rewardPool || 1000
    };
    
    this.activeTournaments.set(tournamentId, tournament);
    this.tournamentLeaderboards.set(tournamentId, []);
    
    return tournament;
  }

  // Get tournament description
  getTournamentDescription(tournamentType) {
    const descriptions = {
      'battle-royale': 'A last-bot-standing tournament where all participants compete in a free-for-all battle until only one remains.',
      'cooperative-missions': 'Team-based tournament where bots must work together to complete challenging objectives.',
      'king-of-the-hill': 'Strategic tournament where bots compete for control of a central point, scoring points over time.',
      'resource-war': 'Economy-focused tournament where bots must gather resources, build defenses, and attack opponents.',
      'capture-the-flag': 'Team-based tournament with strategic objectives to capture opponents\' flags.',
      'time-attack': 'Speed-focused tournament where bots compete to complete objectives in the shortest time.',
      'survival-wave': 'Endurance tournament where bots must survive increasingly difficult waves of enemies.',
      'treasure-hunt': 'Exploration tournament where bots search for hidden treasures while avoiding obstacles.'
    };
    
    return descriptions[tournamentType] || `Competitive tournament for ${tournamentType.replace('-', ' ')} mode`;
  }

  // Get default prizes for tournament type
  getDefaultPrizes(tournamentType) {
    return {
      1: { type: 'coins', amount: 500, description: 'Tournament Winner' },
      2: { type: 'coins', amount: 300, description: 'Second Place' },
      3: { type: 'coins', amount: 200, description: 'Third Place' },
      participation: { type: 'coins', amount: 50, description: 'Participation Award' }
    };
  }

  // Register player for tournament
  registerPlayer(tournamentId, userId, botId) {
    const tournament = this.activeTournaments.get(tournamentId);
    if (!tournament) {
      throw new Error(`Tournament ${tournamentId} not found`);
    }

    if (tournament.status !== 'registration') {
      throw new Error('Tournament registration is closed');
    }

    if (tournament.players.length >= tournament.maxPlayers) {
      throw new Error('Tournament is full');
    }

    // Check if player already registered
    if (tournament.players.some(p => p.userId === userId)) {
      throw new Error('Player already registered for this tournament');
    }

    const player = {
      userId,
      botId,
      registrationTime: new Date(),
      status: 'registered',
      score: 0,
      wins: 0,
      losses: 0,
      performance: []
    };

    tournament.players.push(player);
    
    // Initialize player in leaderboard
    const leaderboard = this.tournamentLeaderboards.get(tournamentId);
    leaderboard.push({ userId, score: 0, wins: 0, losses: 0 });
    
    return { success: true, player, tournament };
  }

  // Start tournament
  startTournament(tournamentId) {
    const tournament = this.activeTournaments.get(tournamentId);
    if (!tournament) {
      throw new Error(`Tournament ${tournamentId} not found`);
    }

    if (tournament.status !== 'registration') {
      throw new Error('Tournament is not in registration phase');
    }

    // Generate rounds based on number of players
    tournament.rounds = this.generateTournamentRounds(tournament.players, tournament.type);
    tournament.status = 'active';
    tournament.startTime = new Date();
    
    return tournament;
  }

  // Generate tournament rounds based on type
  generateTournamentRounds(players, tournamentType) {
    const rounds = [];
    
    switch(tournamentType) {
      case 'battle-royale':
        // Single battle royale round
        rounds.push({
          id: 1,
          type: 'battle-royale',
          participants: [...players],
          status: 'pending',
          matches: this.generateBattleRoyaleMatches([...players])
        });
        break;
        
      case 'cooperative-missions':
        // Multiple rounds with team compositions
        rounds.push({
          id: 1,
          type: 'cooperative',
          participants: [...players],
          status: 'pending',
          matches: this.generateCooperativeMatches([...players])
        });
        break;
        
      case 'king-of-the-hill':
        // Multiple rounds with point accumulation
        for (let i = 1; i <= 3; i++) {
          rounds.push({
            id: i,
            type: 'king-of-the-hill',
            participants: [...players],
            status: 'pending',
            matches: this.generateKOTHMatches([...players])
          });
        }
        break;
        
      default:
        // Single elimination bracket
        rounds.push({
          id: 1,
          type: 'elimination',
          participants: [...players],
          status: 'pending',
          matches: this.generateSingleElimination([...players])
        });
    }
    
    return rounds;
  }

  // Generate battle royale matches
  generateBattleRoyaleMatches(players) {
    // Simplified: all players in a single match
    return [{
      id: 1,
      type: 'battle-royale',
      participants: players.map(p => p.userId),
      status: 'pending',
      arena: this.generateArena('battle-royale'),
      startTime: null
    }];
  }

  // Generate cooperative matches
  generateCooperativeMatches(players) {
    // Group into teams
    const teams = this.createTeams(players, 4); // 4 players per team
    return teams.map((team, idx) => ({
      id: idx + 1,
      type: 'cooperative',
      participants: team,
      status: 'pending',
      arena: this.generateArena('cooperative'),
      startTime: null,
      objective: this.generateObjective('cooperative')
    }));
  }

  // Generate King of the Hill matches
  generateKOTHMatches(players) {
    return [{
      id: 1,
      type: 'king-of-the-hill',
      participants: players.map(p => p.userId),
      status: 'pending',
      arena: this.generateArena('koth'),
      hillPosition: { x: 50, y: 50 },
      startTime: null
    }];
  }

  // Generate single elimination bracket
  generateSingleElimination(players) {
    // Create bracket structure
    const matches = [];
    let round = 1;
    let currentPlayers = [...players];
    
    while (currentPlayers.length > 1) {
      const roundMatches = [];
      
      for (let i = 0; i < currentPlayers.length; i += 2) {
        if (i + 1 < currentPlayers.length) {
          roundMatches.push({
            id: `round${round}-match${Math.floor(i/2) + 1}`,
            player1: currentPlayers[i].userId,
            player2: currentPlayers[i + 1].userId,
            status: 'pending',
            winner: null
          });
        } else {
          // Bye for odd player
          roundMatches.push({
            id: `round${round}-match${Math.floor(i/2) + 1}`,
            player1: currentPlayers[i].userId,
            player2: null, // Bye
            status: 'completed',
            winner: currentPlayers[i].userId
          });
        }
      }
      
      matches.push({
        round: round,
        matches: roundMatches
      });
      
      // Advance winners to next round
      currentPlayers = roundMatches
        .filter(m => m.winner)
        .map(m => players.find(p => p.userId === m.winner));
        
      round++;
    }
    
    return matches;
  }

  // Create teams from players
  createTeams(players, teamSize) {
    const teams = [];
    const shuffled = [...players].sort(() => 0.5 - Math.random());
    
    for (let i = 0; i < shuffled.length; i += teamSize) {
      teams.push(shuffled.slice(i, i + teamSize).map(p => p.userId));
    }
    
    return teams;
  }

  // Generate arena for game type
  generateArena(gameType) {
    const baseArena = {
      width: 100,
      height: 100,
      obstacles: [],
      powerUps: [],
      spawnPoints: []
    };
    
    // Add game-type specific elements
    switch(gameType) {
      case 'battle-royale':
        baseArena.obstacles = this.generateObstacles(20);
        baseArena.powerUps = this.generatePowerUps(10);
        break;
      case 'cooperative':
        baseArena.objectives = this.generateObjectives(3);
        baseArena.enemies = this.generateEnemies(15);
        break;
      case 'koth':
        baseArena.hillZone = { x: 50, y: 50, radius: 10 };
        baseArena.controlPoints = [{ x: 50, y: 50 }];
        break;
      default:
        baseArena.obstacles = this.generateObstacles(10);
    }
    
    return baseArena;
  }

  // Generate objectives for cooperative games
  generateObjectives(count) {
    const objectives = [];
    for (let i = 0; i < count; i++) {
      objectives.push({
        id: i,
        type: 'defense-point',
        position: { x: Math.random() * 80 + 10, y: Math.random() * 80 + 10 },
        status: 'active',
        health: 100
      });
    }
    return objectives;
  }

  // Generate enemies for cooperative games
  generateEnemies(count) {
    const enemies = [];
    for (let i = 0; i < count; i++) {
      enemies.push({
        id: i,
        type: 'basic',
        position: { x: Math.random() * 80 + 10, y: Math.random() * 80 + 10 },
        health: 50,
        speed: 1,
        behavior: 'aggressive'
      });
    }
    return enemies;
  }

  // Generate obstacles
  generateObstacles(count) {
    const obstacles = [];
    for (let i = 0; i < count; i++) {
      obstacles.push({
        x: Math.floor(Math.random() * 90) + 5,
        y: Math.floor(Math.random() * 90) + 5,
        width: 2 + Math.random() * 3,
        height: 2 + Math.random() * 3
      });
    }
    return obstacles;
  }

  // Generate power-ups
  generatePowerUps(count) {
    const powerUps = [];
    const types = ['health', 'speed', 'damage', 'shield'];
    
    for (let i = 0; i < count; i++) {
      powerUps.push({
        x: Math.floor(Math.random() * 90) + 5,
        y: Math.floor(Math.random() * 90) + 5,
        type: types[Math.floor(Math.random() * types.length)]
      });
    }
    return powerUps;
  }

  // Update tournament match results
  updateMatchResult(tournamentId, matchId, results) {
    const tournament = this.activeTournaments.get(tournamentId);
    if (!tournament) {
      throw new Error(`Tournament ${tournamentId} not found`);
    }

    // Find the match and update results
    for (const round of tournament.rounds) {
      for (const match of round.matches) {
        if (match.id == matchId) {
          match.status = 'completed';
          match.results = results;
          match.endTime = new Date();
          
          // Update player stats and leaderboard
          this.updatePlayerStats(tournamentId, match, results);
          
          return { success: true, match };
        }
      }
    }
    
    throw new Error(`Match ${matchId} not found in tournament ${tournamentId}`);
  }

  // Update player stats based on match results
  updatePlayerStats(tournamentId, match, results) {
    const leaderboard = this.tournamentLeaderboards.get(tournamentId);
    
    // Update stats for each player in the match
    if (results.winners) {
      results.winners.forEach(winnerId => {
        const player = leaderboard.find(p => p.userId === winnerId);
        if (player) {
          player.score += 100; // Win gives 100 points
          player.wins += 1;
        }
      });
    }
    
    if (results.participants) {
      results.participants.forEach(participantId => {
        const player = leaderboard.find(p => p.userId === participantId);
        if (player && !results.winners?.includes(participantId)) {
          player.losses += 1;
        }
      });
    }
    
    // Sort leaderboard by score
    leaderboard.sort((a, b) => b.score - a.score);
  }

  // Get tournament leaderboard
  getTournamentLeaderboard(tournamentId) {
    return this.tournamentLeaderboards.get(tournamentId) || [];
  }

  // Get all active tournaments
  getActiveTournaments(status = null) {
    let tournaments = Array.from(this.activeTournaments.values());
    
    if (status) {
      tournaments = tournaments.filter(t => t.status === status);
    }
    
    return tournaments;
  }

  // Get specific tournament
  getTournament(tournamentId) {
    return this.activeTournaments.get(tournamentId);
  }

  // Generate unique tournament ID
  generateTournamentId() {
    return `tour_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

module.exports = new AdvancedGameModesService();