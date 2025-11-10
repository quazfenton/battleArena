// backend/services/ChallengeService.js
const db = require('../db/connection');
const { VM } = require('vm2');

class ChallengeService {
  constructor() {
    this.challenges = new Map(); // Store active challenges
    this.challengeLeaderboards = new Map(); // Store leaderboards per challenge
    this.userSubmissions = new Map(); // Store user submissions per challenge
    
    this.initDefaultChallenges();
  }

  // Initialize default coding challenges
  initDefaultChallenges() {
    const defaultChallenges = [
      {
        id: 'fizzbuzz',
        title: 'FizzBuzz',
        description: 'Write a function that returns an array of numbers from 1 to n with special rules',
        category: 'algorithms',
        difficulty: 'easy',
        initialCode: `// Return array of strings following FizzBuzz rules
// Multiples of 3 -> "Fizz"
// Multiples of 5 -> "Buzz" 
// Multiples of both -> "FizzBuzz"
// Otherwise -> number as string
function fizzBuzz(n) {
  // Your code here
}`,
        constraints: {
          maxChars: 85,
          allowedFunctions: ['parseInt', 'toString', 'length', 'charAt', 'substring', 'slice', 'toUpperCase', 'toLowerCase', 'replace', 'split', 'join', 'push', 'pop', 'shift', 'unshift', 'concat', 'reverse', 'sort', 'filter', 'map', 'reduce', 'forEach', 'every', 'some', 'includes', 'indexOf', 'lastIndexOf', 'find', 'findIndex', 'Array', 'Object', 'String', 'Number', 'Boolean', 'Math']
        },
        testCases: [
          { input: [3], expected: ['1', '2', 'Fizz'] },
          { input: [5], expected: ['1', '2', 'Fizz', '4', 'Buzz'] },
          { input: [15], expected: ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz'] }
        ],
        starterTemplate: `function fizzBuzz(n) {
  const result = [];
  for(let i = 1; i <= n; i++) {
    if(i % 15 === 0) result.push('FizzBuzz');
    else if(i % 3 === 0) result.push('Fizz');
    else if(i % 5 === 0) result.push('Buzz');
    else result.push(String(i));
  }
  return result;
}`,
        apiFunctions: [
          'Array.push()', 'Array.pop()', 'for loop', 'if statements', 
          'modulo (%)', 'String conversions'
        ]
      },
      {
        id: 'anagram-checker',
        title: 'Anagram Checker',
        description: 'Check if two strings are anagrams of each other',
        category: 'strings',
        difficulty: 'easy',
        initialCode: `// Return true if str1 and str2 are anagrams
function isAnagram(str1, str2) {
  // Your code here
}`,
        constraints: {
          maxChars: 100,
          allowedFunctions: ['sort', 'toLowerCase', 'replace', 'split', 'join', 'Array', 'String', 'Math']
        },
        testCases: [
          { input: ['listen', 'silent'], expected: true },
          { input: ['hello', 'bello'], expected: false },
          { input: ['race', 'care'], expected: true },
          { input: ['', ''], expected: true },
          { input: ['rat', 'car'], expected: false }
        ],
        starterTemplate: `function isAnagram(str1, str2) {
  return str1.toLowerCase().replace(/[^\\w]/g,'').split('').sort().join('') ===
         str2.toLowerCase().replace(/[^\\w]/g,'').split('').sort().join('');
}`,
        apiFunctions: [
          'String.toLowerCase()', 'String.replace()', 'String.split()',
          'Array.sort()', 'Array.join()'
        ]
      },
      {
        id: 'binary-search',
        title: 'Binary Search',
        description: 'Implement binary search to find target in sorted array',
        category: 'algorithms',
        difficulty: 'medium',
        initialCode: `// Return index of target in sorted array, or -1 if not found
function binarySearch(arr, target) {
  // Your code here
}`,
        constraints: {
          maxChars: 120,
          allowedFunctions: ['Math', 'Array']
        },
        testCases: [
          { input: [[1,3,5,6], 5], expected: 2 },
          { input: [[1,3,5,6], 2], expected: -1 },
          { input: [[1,3,5,6], 7], expected: -1 },
          { input: [[1,3,5,6], 0], expected: -1 },
          { input: [[-1,0,3,5,9,12], 9], expected: 4 }
        ],
        starterTemplate: `function binarySearch(nums, target) {
  let left = 0, right = nums.length - 1;
  while(left <= right) {
    const mid = Math.floor((left + right) / 2);
    if(nums[mid] === target) return mid;
    else if(nums[mid] < target) left = mid + 1;
    else right = mid - 1;
  }
  return -1;
}`,
        apiFunctions: [
          'Array access', 'while loop', 'Math.floor()',
          'comparison operators', 'arithmetic operations'
        ]
      },
      {
        id: 'merge-intervals',
        title: 'Merge Intervals',
        description: 'Merge overlapping intervals in an array',
        category: 'algorithms',
        difficulty: 'hard',
        initialCode: `// Return array of merged intervals
function merge(intervals) {
  // Your code here
}`,
        constraints: {
          maxChars: 200,
          allowedFunctions: ['sort', 'push', 'Math', 'Array']
        },
        testCases: [
          { input: [[[1,3],[2,6],[8,10],[15,18]]], expected: [[1,6],[8,10],[15,18]] },
          { input: [[[1,4],[4,5]]], expected: [[1,5]] },
          { input: [[[1,4],[0,4]]], expected: [[0,4]] },
          { input: [[[1,4],[2,3]]], expected: [[1,4]] },
          { input: [[[1,4],[0,1]]], expected: [[0,1],[1,4]] }
        ],
        starterTemplate: `function merge(intervals) {
  if(intervals.length <= 1) return intervals;
  intervals.sort((a,b) => a[0] - b[0]);
  const result = [intervals[0]];
  for(let i = 1; i < intervals.length; i++) {
    if(result[result.length-1][1] >= intervals[i][0]) {
      result[result.length-1][1] = Math.max(result[result.length-1][1], intervals[i][1]);
    } else {
      result.push(intervals[i]);
    }
  }
  return result;
}`,
        apiFunctions: [
          'Array.sort()', 'Array.push()', 'Math.max()',
          'for loop', 'if statements', 'array access'
        ]
      },
      {
        id: 'word-break',
        title: 'Word Break',
        description: 'Check if string can be segmented into words from dictionary',
        category: 'dynamic-programming',
        difficulty: 'hard',
        initialCode: `// Return true if string can be segmented using words
function wordBreak(s, wordDict) {
  // Your code here
}`,
        constraints: {
          maxChars: 250,
          allowedFunctions: ['includes', 'substring', 'slice', 'Array', 'Boolean']
        },
        testCases: [
          { input: ['leetcode', ['leet','code']], expected: true },
          { input: ['applepenapple', ['apple','pen']], expected: true },
          { input: ['catsandog', ['cats','dog','sand','and','cat']], expected: false },
          { input: ['a', ['b']], expected: false },
          { input: ['cars', ['car','ca','rs']], expected: true }
        ],
        starterTemplate: `function wordBreak(s, wordDict) {
  const dp = new Array(s.length + 1).fill(false);
  dp[0] = true;
  for(let i = 1; i <= s.length; i++) {
    for(const word of wordDict) {
      if(i >= word.length && s.substring(i-word.length, i) === word && dp[i-word.length]) {
        dp[i] = true;
        break;
      }
    }
  }
  return dp[s.length];
}`,
        apiFunctions: [
          'String.substring()', 'Array.fill()', 'for loops',
          'if statements', 'Boolean operations'
        ]
      },
      {
        id: 'island-perimeter',
        title: 'Island Perimeter',
        description: 'Calculate the perimeter of the island in a grid',
        category: 'grid',
        difficulty: 'easy',
        initialCode: `// Return perimeter of the island
function islandPerimeter(grid) {
  // Your code here
}`,
        constraints: {
          maxChars: 150,
          allowedFunctions: ['Array', 'Number']
        },
        testCases: [
          { 
            input: [[[0,1,0,0],[1,1,1,0],[0,1,0,0],[1,1,0,0]]], 
            expected: 16 
          },
          { input: [[[1]]], expected: 4 },
          { input: [[[1,0]]], expected: 4 }
        ],
        starterTemplate: `function islandPerimeter(grid) {
  let perimeter = 0;
  for(let r = 0; r < grid.length; r++) {
    for(let c = 0; c < grid[0].length; c++) {
      if(grid[r][c] === 1) {
        perimeter += 4;
        if(r > 0 && grid[r-1][c] === 1) perimeter -= 2;
        if(c > 0 && grid[r][c-1] === 1) perimeter -= 2;
      }
    }
  }
  return perimeter;
}`,
        apiFunctions: [
          'for loops', 'if statements', 'arithmetic operations',
          'array access', 'comparison operations'
        ]
      }
    ];
    
    defaultChallenges.forEach(challenge => {
      this.challenges.set(challenge.id, challenge);
      this.challengeLeaderboards.set(challenge.id, []);
      this.userSubmissions.set(challenge.id, new Map());
    });
    
    // Load additional challenges
    this.loadAdditionalChallenges();
  }
  
  // Load additional challenges from separate file
  loadAdditionalChallenges() {
    try {
      // Import additional challenges
      const moreChallenges = require('../data/moreChallenges').moreChallenges;
      
      moreChallenges.forEach(challenge => {
        // Only add if not already in default challenges
        if (!this.challenges.has(challenge.id)) {
          this.challenges.set(challenge.id, challenge);
          this.challengeLeaderboards.set(challenge.id, []);
          this.userSubmissions.set(challenge.id, new Map());
        }
      });
    } catch (error) {
      console.warn('Could not load additional challenges:', error.message);
      // Continue with default challenges if additional ones fail to load
    }
  }

  // Get challenges with optional filtering
  getChallenges(filters = {}) {
    let challenges = Array.from(this.challenges.values());
    
    if (filters.category) {
      challenges = challenges.filter(c => c.category === filters.category);
    }
    
    if (filters.difficulty) {
      challenges = challenges.filter(c => c.difficulty === filters.difficulty);
    }
    
    if (filters.search) {
      const term = filters.search.toLowerCase();
      challenges = challenges.filter(c => 
        c.title.toLowerCase().includes(term) || 
        c.description.toLowerCase().includes(term)
      );
    }
    
    return challenges;
  }

  // Get a specific challenge
  getChallenge(challengeId) {
    return this.challenges.get(challengeId);
  }

  // Attempt a coding challenge
  attemptChallenge(userId, challengeId, code) {
    const challenge = this.challenges.get(challengeId);
    if (!challenge) {
      throw new Error(`Challenge ${challengeId} not found`);
    }

    // Validate character count
    const charCount = code.replace(/\s/g, '').length; // Count without whitespace
    if (charCount > challenge.constraints.maxChars) {
      return {
        success: false,
        error: `Code too long. Max: ${challenge.constraints.maxChars} chars, yours: ${charCount} chars`,
        charCount,
        maxChars: challenge.constraints.maxChars
      };
    }

    // Run test cases
    const testResults = this.runTestCases(code, challenge.testCases, challenge.apiFunctions);
    
    // Save submission
    this.saveSubmission(userId, challengeId, code, testResults, charCount);
    
    if (testResults.allPassed) {
      // Update leaderboard if this is a better solution
      this.updateLeaderboard(challengeId, userId, charCount);
      
      return {
        success: true,
        message: 'Challenge solved!',
        charCount,
        allTestsPassed: true,
        testResults: testResults.results,
        isBestSolution: this.isBestSolution(challengeId, userId, charCount)
      };
    } else {
      return {
        success: false,
        message: 'Some tests failed',
        charCount,
        allTestsPassed: false,
        testResults: testResults.results
      };
    }
  }

  // Execute challenge code in safe environment
  executeChallenge(userId, challengeId, code) {
    const challenge = this.challenges.get(challengeId);
    if (!challenge) {
      throw new Error(`Challenge ${challengeId} not found`);
    }

    // Validate character count
    const charCount = code.replace(/\s/g, '').length;
    if (charCount > challenge.constraints.maxChars) {
      return {
        success: false,
        error: `Code exceeds character limit: ${charCount}/${challenge.constraints.maxChars}`,
        charCount
      };
    }

    // Create safe execution environment
    const api = this.createChallengeAPI(challenge.apiFunctions);
    
    const vm = new VM({
      timeout: 1000, // 1 second timeout
      sandbox: {
        ...api,
        console: { log: () => {} } // Disable logging
      },
      builtin: [], // No built-in modules
      external: false, // No external modules
      allowAsync: false // No async operations
    });

    try {
      // Create the function from user code
      const func = vm.run(`(function() { ${code}; return arguments.callee; })()`);
      
      // Run each test case
      const testResults = [];
      let allPassed = true;
      
      for (const testCase of challenge.testCases) {
        try {
          const result = func(...testCase.input);
          const passed = this.deepEqual(result, testCase.expected);
          
          testResults.push({
            input: testCase.input,
            expected: testCase.expected,
            actual: result,
            passed
          });
          
          if (!passed) {
            allPassed = false;
          }
        } catch (error) {
          testResults.push({
            input: testCase.input,
            expected: testCase.expected,
            actual: null,
            passed: false,
            error: error.message
          });
          allPassed = false;
        }
      }
      
      const result = {
        success: allPassed,
        charCount,
        allTestsPassed: allPassed,
        testResults
      };
      
      // Save the submission to database
      this.saveSubmissionToDB(userId, challengeId, code, result, charCount);
      
      // Update leaderboard if successful and improved solution
      if (allPassed) {
        this.updateChallengeLeaderboard(challengeId, userId, charCount);
      }
      
      return result;
    } catch (error) {
      return {
        success: false,
        error: `Execution error: ${this.sanitizeError(error.message)}`,
        charCount
      };
    }
  }

  // Create safe API for challenges
  createChallengeAPI(allowedFunctions) {
    const api = {};
    
    // Add whitelisted functions
    if (allowedFunctions.includes('Array.push')) {
      api.push = Array.prototype.push;
    }
    if (allowedFunctions.includes('Array.pop')) {
      api.pop = Array.prototype.pop;
    }
    if (allowedFunctions.includes('Array.sort')) {
      api.sort = Array.prototype.sort;
    }
    if (allowedFunctions.includes('Array.filter')) {
      api.filter = Array.prototype.filter;
    }
    if (allowedFunctions.includes('Array.map')) {
      api.map = Array.prototype.map;
    }
    if (allowedFunctions.includes('Array.reduce')) {
      api.reduce = Array.prototype.reduce;
    }
    if (allowedFunctions.includes('Math.floor')) {
      api.floor = Math.floor;
    }
    if (allowedFunctions.includes('Math.max')) {
      api.max = Math.max;
    }
    if (allowedFunctions.includes('String.toLowerCase')) {
      api.toLowerCase = String.prototype.toLowerCase;
    }
    if (allowedFunctions.includes('String.replace')) {
      api.replace = String.prototype.replace;
    }
    if (allowedFunctions.includes('String.substring')) {
      api.substring = String.prototype.substring;
    }
    if (allowedFunctions.includes('String.split')) {
      api.split = String.prototype.split;
    }
    if (allowedFunctions.includes('String.join')) {
      api.join = String.prototype.join;
    }
    if (allowedFunctions.includes('Array.includes')) {
      api.includes = Array.prototype.includes;
    }
    
    return api;
  }

  // Run test cases against submitted code
  runTestCases(code, testCases, allowedFunctions) {
    const results = { results: [], allPassed: true };
    
    for (const testCase of testCases) {
      try {
        // Create a safe execution environment for each test case
        const vm = new VM({
          timeout: 500, // 500ms timeout per test
          sandbox: {
            input: testCase.input,
            expected: testCase.expected,
            ...this.createChallengeAPI(allowedFunctions),
            console: { log: () => {} }
          },
          builtin: [],
          external: false,
          allowAsync: false
        });

        // Execute the user code on this test case
        const testFunction = vm.run(`
          ${code}
          // Return the result of the function call with input
          arguments.callee(${testCase.input.map(arg => JSON.stringify(arg)).join(', ')})
        `);
        
        const passed = this.deepEqual(testFunction, testCase.expected);
        results.results.push({
          input: testCase.input,
          expected: testCase.expected,
          actual: testFunction,
          passed
        });
        
        if (!passed) {
          results.allPassed = false;
        }
      } catch (error) {
        results.results.push({
          input: testCase.input,
          expected: testCase.expected,
          actual: null,
          passed: false,
          error: error.message
        });
        results.allPassed = false;
      }
    }
    
    return results;
  }

  // Deep equality comparison
  deepEqual(obj1, obj2) {
    if (obj1 === obj2) return true;
    
    if (obj1 === null || obj2 === null) return obj1 === obj2;
    
    if (typeof obj1 !== 'object' || typeof obj2 !== 'object') {
      return obj1 === obj2;
    }
    
    if (Array.isArray(obj1) && Array.isArray(obj2)) {
      if (obj1.length !== obj2.length) return false;
      for (let i = 0; i < obj1.length; i++) {
        if (!this.deepEqual(obj1[i], obj2[i])) return false;
      }
      return true;
    }
    
    const keys1 = Object.keys(obj1);
    const keys2 = Object.keys(obj2);
    
    if (keys1.length !== keys2.length) return false;
    
    for (const key of keys1) {
      if (!keys2.includes(key) || !this.deepEqual(obj1[key], obj2[key])) return false;
    }
    
    return true;
  }

  // Save submission to in-memory store
  saveSubmission(userId, challengeId, code, testResults, charCount) {
    if (!this.userSubmissions.has(challengeId)) {
      this.userSubmissions.set(challengeId, new Map());
    }
    
    const challengeSubmissions = this.userSubmissions.get(challengeId);
    const submissions = challengeSubmissions.get(userId) || [];
    
    submissions.push({
      userId,
      challengeId,
      code,
      testResults,
      charCount,
      timestamp: new Date()
    });
    
    challengeSubmissions.set(userId, submissions);
  }

  // Save submission to database
  async saveSubmissionToDB(userId, challengeId, code, result, charCount) {
    const query = `
      INSERT INTO challenge_submissions 
        (challenge_id, user_id, code_submission, char_count, test_results, passed_all_tests, execution_time_ms)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    
    await db.query(query, [
      challengeId, 
      userId, 
      code, 
      charCount, 
      JSON.stringify(result.testResults),
      result.allTestsPassed,
      Date.now() // Placeholder for execution time
    ]);
  }

  // Update challenge leaderboard
  updateChallengeLeaderboard(challengeId, userId, charCount) {
    const leaderboard = this.challengeLeaderboards.get(challengeId) || [];
    
    // Check if user has a better solution already
    const existingIndex = leaderboard.findIndex(entry => entry.userId === userId);
    
    if (existingIndex !== -1) {
      // If current solution is better (fewer chars), update it
      if (leaderboard[existingIndex].charCount > charCount) {
        leaderboard[existingIndex] = { userId, charCount, timestamp: new Date() };
      }
    } else {
      // Add new entry
      leaderboard.push({ userId, charCount, timestamp: new Date() });
    }
    
    // Sort by character count (ascending - fewer chars is better)
    leaderboard.sort((a, b) => a.charCount - b.charCount);
    
    this.challengeLeaderboards.set(challengeId, leaderboard);
  }

  // Get challenge leaderboard
  getChallengeLeaderboard(challengeId, limit = 10) {
    const leaderboard = this.challengeLeaderboards.get(challengeId) || [];
    return leaderboard.slice(0, limit).map((entry, index) => ({
      rank: index + 1,
      userId: entry.userId,
      charCount: entry.charCount,
      timestamp: entry.timestamp
    }));
  }

  // Check if this is the user's best solution
  isBestSolution(challengeId, userId, charCount) {
    const leaderboard = this.challengeLeaderboards.get(challengeId) || [];
    const userEntry = leaderboard.find(entry => entry.userId === userId);
    
    // If user doesn't have a previous solution, this is automatically best
    if (!userEntry) return true;
    
    // Otherwise check if current solution is better
    return charCount < userEntry.charCount;
  }

  // Get user's completed challenges
  getUserCompletedChallenges(userId) {
    const completed = [];
    
    for (const [challengeId, submissions] of this.userSubmissions) {
      const userSubmissions = submissions.get(userId);
      if (userSubmissions) {
        const successfulSubmission = userSubmissions.find(sub => sub.testResults.allPassed);
        if (successfulSubmission) {
          const challenge = this.challenges.get(challengeId);
          completed.push({
            challengeId,
            title: challenge.title,
            charCount: successfulSubmission.charCount,
            timestamp: successfulSubmission.timestamp,
            difficulty: challenge.difficulty
          });
        }
      }
    }
    
    return completed;
  }

  // Get user's attempted challenges
  getUserAttemptedChallenges(userId) {
    const attempted = [];
    
    for (const [challengeId, submissions] of this.userSubmissions) {
      const userSubmissions = submissions.get(userId);
      if (userSubmissions && userSubmissions.length > 0) {
        const challenge = this.challenges.get(challengeId);
        const lastSubmission = userSubmissions[userSubmissions.length - 1];
        
        attempted.push({
          challengeId,
          title: challenge.title,
          lastTry: lastSubmission.timestamp,
          attempts: userSubmissions.length,
          success: userSubmissions.some(sub => sub.testResults.allPassed),
          bestCharCount: Math.min(...userSubmissions.filter(sub => sub.testResults.allPassed).map(sub => sub.charCount))
        });
      }
    }
    
    return attempted;
  }
  
  // Sanitize error messages to prevent information leakage
  sanitizeError(errorMessage) {
    return errorMessage
      .replace(/\/.*?\//g, '[PATH_REDACTED]/')  // Remove file paths
      .replace(/\b[\w\d_]{10,}\b/g, '[IDENTIFIER]') // Remove long identifiers that might be internal
      .replace(/eval at <anonymous>/g, 'eval')
      .substring(0, 500); // Limit error message length
  }
}

module.exports = new ChallengeService();