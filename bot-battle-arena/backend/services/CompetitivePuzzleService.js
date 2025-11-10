// backend/services/CompetitivePuzzleService.js
const PuzzleGameService = require('./PuzzleGameService');

class CompetitivePuzzleService {
  constructor() {
    this.activeCompetitions = new Map(); // Store active competitions
    this.competitionLeaderboards = new Map(); // Store competition leaderboards
    this.playerResults = new Map(); // Store player results per competition
  }

  // Create a new competitive puzzle challenge
  createCompetition(competitionType, options = {}) {
    const competitionId = this.generateCompetitionId();
    
    const competition = {
      id: competitionId,
      type: competitionType,
      title: this.getCompetitionTitle(competitionType),
      description: this.getCompetitionDescription(competitionType),
      host: options.host || 'system',
      maxPlayers: options.maxPlayers || 10,
      startTime: new Date(options.startTime || Date.now()),
      endTime: new Date(Date.now() + (options.duration || 3600000)), // Default 1 hour
      status: 'signup', // signup, active, completed
      players: [],
      winningCondition: this.getWinningCondition(competitionType),
      constraints: this.getCompetitionConstraints(competitionType),
      puzzles: this.generateCompetitionPuzzles(competitionType, options)
    };
    
    this.activeCompetitions.set(competitionId, competition);
    this.competitionLeaderboards.set(competitionId, []);
    
    return competition;
  }

  // Get competition title based on type
  getCompetitionTitle(competitionType) {
    const titles = {
      'maze-runner': 'Maze Runner Championship',
      'path-finder': 'Path Finding Masters',
      'code-golf': 'Code Golf Tournament',
      'algorithm-arena': 'Algorithm Arena',
      'puzzle-sprint': 'Puzzle Sprint Challenge',
      'block-stacking': 'Block Stacking Contest',
      'sokoban': 'Sokoban Masters',
      'tower-defense': 'Tower Defense Challenge'
    };
    
    return titles[competitionType] || `${competitionType.replace('-', ' ')} Competition`;
  }

  // Get competition description based on type
  getCompetitionDescription(competitionType) {
    const descriptions = {
      'maze-runner': 'Navigate complex mazes using your bot in the fastest time with the fewest moves',
      'path-finder': 'Find the most efficient paths through challenging grids',
      'code-golf': 'Solve coding challenges using the fewest characters possible',
      'algorithm-arena': 'Compete in various algorithmic challenges',
      'puzzle-sprint': 'Complete as many puzzles as possible in the time limit',
      'block-stacking': 'Build structures efficiently with limited moves',
      'sokoban': 'Solve Sokoban puzzles with optimal strategies',
      'tower-defense': 'Defend against waves of enemies with effective tower placement'
    };
    
    return descriptions[competitionType] || `Competitive challenge for ${competitionType.replace('-', ' ')}`;
  }

  // Get winning condition for competition type
  getWinningCondition(competitionType) {
    const conditions = {
      'maze-runner': 'least-moves', // Fewest moves wins
      'path-finder': 'shortest-path', // Shortest path wins
      'code-golf': 'least-chars', // Fewest characters wins
      'algorithm-arena': 'most-correct', // Most correct solutions wins
      'puzzle-sprint': 'most-solved', // Most puzzles solved wins
      'block-stacking': 'target-completion', // Completing target pattern wins
      'sokoban': 'least-moves', // Fewest moves wins
      'tower-defense': 'longest-survival' // Longest survival wins
    };
    
    return conditions[competitionType] || 'most-correct';
  }

  // Get competition constraints
  getCompetitionConstraints(competitionType) {
    const constraints = {
      'maze-runner': {
        maxMoves: 500,
        timeLimit: 600, // 10 minutes
        allowedFunctions: ['moveForward', 'moveBackward', 'turnLeft', 'turnRight', 'scan', 'getPosition']
      },
      'path-finder': {
        maxSteps: 100,
        timeLimit: 300, // 5 minutes
        allowedFunctions: ['findPath', 'moveTo', 'getGrid', 'getNeighbors']
      },
      'code-golf': {
        charLimit: 100,
        timeLimit: 1800, // 30 minutes
        allowedFunctions: ['charAt', 'length', 'Array', 'String', 'Math', 'Number']
      },
      'puzzle-sprint': {
        timeLimit: 900, // 15 minutes
        puzzleCount: 10,
        allowedFunctions: ['solvePuzzle', 'getHint', 'skipPuzzle']
      }
    };
    
    return constraints[competitionType] || {};
  }

  // Generate competition puzzles
  generateCompetitionPuzzles(competitionType, options) {
    const puzzles = [];
    const puzzleCount = options.puzzleCount || 5;
    
    for (let i = 0; i < puzzleCount; i++) {
      const basePuzzle = {
        id: `${competitionType}-${i}`,
        index: i,
        difficulty: this.getDifficultyByIndex(i, puzzleCount),
        constraints: this.getCompetitionConstraints(competitionType)
      };
      
      switch(competitionType) {
        case 'maze-runner':
          puzzles.push({
            ...basePuzzle,
            type: 'maze',
            data: this.generateMazePuzzle(10 + i, 10 + i) // Increasing difficulty
          });
          break;
        case 'path-finder':
          puzzles.push({
            ...basePuzzle,
            type: 'pathfinding',
            data: this.generatePathfindingPuzzle(8 + i, 8 + i)
          });
          break;
        case 'code-golf':
          puzzles.push({
            ...basePuzzle,
            type: 'code-challenge',
            data: this.generateCodeChallenge(i)
          });
          break;
        default:
          puzzles.push({
            ...basePuzzle,
            type: 'generic',
            data: { size: 5, complexity: i + 1 }
          });
      }
    }
    
    return puzzles;
  }

  // Generate a maze puzzle
  generateMazePuzzle(width, height) {
    // Create a random maze
    const maze = Array(height).fill().map(() => Array(width).fill(1));
    
    // Use a simple algorithm to create paths (simplified implementation)
    for (let y = 1; y < height - 1; y += 2) {
      for (let x = 1; x < width - 1; x += 2) {
        maze[y][x] = 0; // Path
        
        // Randomly create connections
        if (x > 1 && Math.random() > 0.3) maze[y][x-1] = 0;
        if (y > 1 && Math.random() > 0.3) maze[y-1][x] = 0;
      }
    }
    
    // Ensure start and end are clear
    maze[1][1] = 0;
    maze[height-2][width-2] = 0;
    
    return {
      maze,
      start: { x: 1, y: 1 },
      end: { x: width-2, y: height-2 },
      width,
      height
    };
  }

  // Generate a pathfinding puzzle
  generatePathfindingPuzzle(width, height) {
    const grid = Array(height).fill().map(() => Array(width).fill(0));
    
    // Add some obstacles
    for (let i = 0; i < Math.floor(width * height * 0.2); i++) {
      const x = Math.floor(Math.random() * (width - 2)) + 1;
      const y = Math.floor(Math.random() * (height - 2)) + 1;
      grid[y][x] = 1;
    }
    
    return {
      grid,
      start: { x: 0, y: 0 },
      end: { x: width-1, y: height-1 },
      width,
      height
    };
  }

  // Generate a code challenge
  generateCodeChallenge(index) {
    const challenges = [
      {
        id: 'reverse-string',
        title: 'Reverse String',
        description: 'Write a function to reverse a string',
        initialCode: '// Return reversed string\nfunction reverse(str) {\n  // Your code here\n}',
        constraints: { maxChars: 40 }
      },
      {
        id: 'fibonacci',
        title: 'Fibonacci',
        description: 'Calculate the nth Fibonacci number',
        initialCode: '// Return nth Fibonacci number\nfunction fib(n) {\n  // Your code here\n}',
        constraints: { maxChars: 50 }
      },
      {
        id: 'palindrome',
        title: 'Palindrome Check',
        description: 'Check if string is a palindrome',
        initialCode: '// Return true if palindrome\nfunction isPalindrome(str) {\n  // Your code here\n}',
        constraints: { maxChars: 45 }
      },
      {
        id: 'array-sum',
        title: 'Array Sum',
        description: 'Calculate sum of array elements',
        initialCode: '// Return sum of array\nfunction sum(arr) {\n  // Your code here\n}',
        constraints: { maxChars: 35 }
      },
      {
        id: 'factorial',
        title: 'Factorial',
        description: 'Calculate factorial of n',
        initialCode: '// Return n!\nfunction factorial(n) {\n  // Your code here\n}',
        constraints: { maxChars: 45 }
      }
    ];
    
    const challengeIndex = index % challenges.length;
    return challenges[challengeIndex];
  }

  // Get difficulty based on index
  getDifficultyByIndex(index, total) {
    const ratio = index / total;
    
    if (ratio < 0.3) return 'easy';
    if (ratio < 0.7) return 'medium';
    return 'hard';
  }

  // Get all competitions
  getCompetitions(status = null) {
    let competitions = Array.from(this.activeCompetitions.values());
    
    if (status) {
      competitions = competitions.filter(comp => comp.status === status);
    }
    
    return competitions;
  }

  // Get a specific competition
  getCompetition(competitionId) {
    return this.activeCompetitions.get(competitionId);
  }

  // Register a player for a competition
  registerPlayer(competitionId, userId) {
    const competition = this.activeCompetitions.get(competitionId);
    if (!competition) {
      throw new Error(`Competition ${competitionId} not found`);
    }

    if (competition.status !== 'signup') {
      throw new Error('Registration is closed for this competition');
    }

    if (competition.players.length >= competition.maxPlayers) {
      throw new Error('Competition is full');
    }

    if (competition.players.includes(userId)) {
      throw new Error('Player already registered');
    }

    competition.players.push(userId);
    
    // Initialize player results
    if (!this.playerResults.has(competitionId)) {
      this.playerResults.set(competitionId, new Map());
    }
    this.playerResults.get(competitionId).set(userId, {
      userId,
      scores: [],
      timeSpent: 0,
      completedPuzzles: 0,
      totalScore: 0
    });
    
    return competition;
  }

  // Submit a puzzle solution in competition
  submitPuzzleSolution(competitionId, userId, puzzleId, solution, executionTime) {
    const competition = this.activeCompetitions.get(competitionId);
    if (!competition) {
      throw new Error(`Competition ${competitionId} not found`);
    }

    if (!competition.players.includes(userId)) {
      throw new Error('Player not registered for this competition');
    }

    // Calculate score based on competition type
    const score = this.calculateScore(competition.type, solution, executionTime);
    
    // Update player results
    const playerResults = this.playerResults.get(competitionId);
    if (playerResults.has(userId)) {
      const playerResult = playerResults.get(userId);
      playerResult.scores.push({ puzzleId, score, executionTime });
      playerResult.timeSpent += executionTime;
      playerResult.completedPuzzles += 1;
      playerResult.totalScore += score;
      
      // Update leaderboard
      this.updateLeaderboard(competitionId, userId, playerResult.totalScore);
    }
    
    return { success: true, score, totalScore: this.getPlayerTotalScore(competitionId, userId) };
  }

  // Calculate score based on competition type
  calculateScore(competitionType, solution, executionTime) {
    switch(competitionType) {
      case 'maze-runner':
        // Score based on fewest moves and time
        return 1000 - (solution.moves || 0) - (executionTime / 1000);
      case 'path-finder':
        // Score based on path length and time
        return 1000 - (solution.pathLength || 0) - (executionTime / 1000);
      case 'code-golf':
        // Score based on fewest characters
        return 1000 - (solution.charCount || 0);
      case 'puzzle-sprint':
        // Score based on number of puzzles solved
        return solution.correctPuzzles * 100;
      default:
        return 100; // Default score
    }
  }

  // Update competition leaderboard
  updateLeaderboard(competitionId, userId, score) {
    const leaderboard = this.competitionLeaderboards.get(competitionId) || [];
    
    // Find existing entry for user
    const existingIndex = leaderboard.findIndex(entry => entry.userId === userId);
    
    if (existingIndex !== -1) {
      // Update existing entry
      leaderboard[existingIndex].score = score;
    } else {
      // Add new entry
      leaderboard.push({ userId, score, timestamp: new Date() });
    }
    
    // Sort by score (descending)
    leaderboard.sort((a, b) => b.score - a.score);
    
    this.competitionLeaderboards.set(competitionId, leaderboard);
  }

  // Get competition leaderboard
  getLeaderboard(competitionId) {
    return this.competitionLeaderboards.get(competitionId) || [];
  }

  // Get player total score
  getPlayerTotalScore(competitionId, userId) {
    const playerResults = this.playerResults.get(competitionId);
    if (playerResults && playerResults.has(userId)) {
      return playerResults.get(userId).totalScore;
    }
    return 0;
  }

  // End a competition
  endCompetition(competitionId) {
    const competition = this.activeCompetitions.get(competitionId);
    if (!competition) {
      throw new Error(`Competition ${competitionId} not found`);
    }

    competition.status = 'completed';
    competition.endTime = new Date();
    
    // Determine winners based on leaderboard
    const leaderboard = this.getLeaderboard(competitionId);
    competition.winners = leaderboard.slice(0, 3); // Top 3
    
    return competition;
  }

  // Get player results for a competition
  getPlayerResults(competitionId, userId) {
    const playerResults = this.playerResults.get(competitionId);
    if (playerResults && playerResults.has(userId)) {
      return playerResults.get(userId);
    }
    return null;
  }

  // Generate unique competition ID
  generateCompetitionId() {
    return `comp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

module.exports = new CompetitivePuzzleService();