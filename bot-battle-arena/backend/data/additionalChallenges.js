// backend/data/additionalChallenges.js
const additionalChallenges = [
  {
    id: 'balanced-parentheses',
    title: 'Balanced Parentheses',
    description: 'Determine if a string has balanced parentheses in under 75 chars',
    category: 'algorithms',
    difficulty: 'easy',
    initialCode: `// Check if parentheses are balanced
function isBalanced(str) {
  // Your code here (under 75 chars)
}`,
    constraints: {
      maxChars: 75,
      allowedFunctions: ['for', 'if', 'Array', 'push', 'pop', 'conditionals']
    },
    testCases: [
      { input: ['()'], expected: true },
      { input: ['()[]{}'], expected: true },
      { input: ['([{}])'], expected: true },
      { input: ['(]'], expected: false },
      { input: ['([)]'], expected: false }
    ],
    tags: ['strings', 'stack', 'validation'],
    apiFunctions: [
      'for loops', 'conditionals', 'Array.push/pop', 'String methods'
    ]
  },
  {
    id: 'remove-duplicates',
    title: 'Remove Duplicates',
    description: 'Remove duplicates from sorted array in place in under 60 chars',
    category: 'arrays',
    difficulty: 'medium',
    initialCode: `// Remove duplicates from sorted array in place
function removeDuplicates(nums) {
  // Your code here (under 60 chars)
}`,
    constraints: {
      maxChars: 60,
      allowedFunctions: ['for', 'if', 'Array', 'conditionals']
    },
    testCases: [
      { input: [[1,1,2]], expected: 2 },
      { input: [[0,0,1,1,1,2,2,3,3,4]], expected: 5 },
      { input: [[1]], expected: 1 },
      { input: [[]], expected: 0 },
      { input: [[1,2,3]], expected: 3 }
    ],
    tags: ['arrays', 'in-place', 'sorting'],
    apiFunctions: [
      'for loops', 'conditionals', 'Array operations'
    ]
  },
  {
    id: 'merge-k-sorted',
    title: 'Merge K Sorted Lists',
    description: 'Merge k sorted linked lists in under 200 chars',
    category: 'algorithms',
    difficulty: 'hard',
    initialCode: `// Merge k sorted linked lists
function mergeKLists(lists) {
  // Your code here (under 200 chars)
}`,
    constraints: {
      maxChars: 200,
      allowedFunctions: ['Array', 'sort', 'flat', 'conditionals']
    },
    testCases: [
      { input: [[[1,4,5],[1,3,4],[2,6]]], expected: [1,1,2,3,4,4,5,6] },
      { input: [[]], expected: [] },
      { input: [[[]]], expected: [] },
      { input: [[[-1,1],[-3,1,4],[2,6]]], expected: [-3,-1,1,1,2,4,6] },
      { input: [[[],[-1,5,11],[],[6,6]]], expected: [-1,5,6,6,11] }
    ],
    tags: ['linked-list', 'sorting', 'divide-conquer'],
    apiFunctions: [
      'Array methods', 'sort', 'conditionals'
    ]
  },
  {
    id: 'longest-substring',
    title: 'Longest Unique Substring',
    description: 'Find longest substring without repeating characters in under 100 chars',
    category: 'strings',
    difficulty: 'medium',
    initialCode: `// Find longest unique substring
function longestUnique(s) {
  // Your code here (under 100 chars)
}`,
    constraints: {
      maxChars: 100,
      allowedFunctions: ['for', 'Map', 'conditionals', 'Math', 'String']
    },
    testCases: [
      { input: ['abcabcbb'], expected: 3 }, // 'abc'
      { input: ['bbbbb'], expected: 1 }, // 'b'
      { input: ['pwwkew'], expected: 3 }, // 'wke'
      { input: [''], expected: 0 },
      { input: ['dvdf'], expected: 3 } // 'vdf'
    ],
    tags: ['strings', 'sliding-window', 'hash-table'],
    apiFunctions: [
      'for loops', 'Map', 'conditionals', 'Math functions'
    ]
  },
  {
    id: 'valid-sudoku',
    title: 'Valid Sudoku Validator',
    description: 'Validate a partially filled Sudoku board in under 180 chars',
    category: 'arrays',
    difficulty: 'medium',
    initialCode: `// Validate partially filled Sudoku board
function isValidSudoku(board) {
  // Your code here (under 180 chars)
}`,
    constraints: {
      maxChars: 180,
      allowedFunctions: ['for', 'conditionals', 'Set', 'Math']
    },
    testCases: [
      { 
        input: [[
          ["5","3",".",".","7",".",".",".","."],
          ["6",".",".","1","9","5",".",".","."],
          [".","9","8",".",".",".",".","6","."],
          ["8",".",".",".","6",".",".",".","3"],
          ["4",".",".","8",".","3",".",".","1"],
          ["7",".",".",".","2",".",".",".","6"],
          [".","6",".",".",".",".","2","8","."],
          [".",".",".","4","1","9",".",".","5"],
          [".",".",".",".","8",".",".","7","9"]
        ]], 
        expected: true 
      },
      {
        input: [[
          ["8","3",".",".","7",".",".",".","."],
          ["6",".",".","1","9","5",".",".","."],
          [".","9","8",".",".",".",".","6","."],
          ["8",".",".",".","6",".",".",".","3"],
          ["4",".",".","8",".","3",".",".","1"],
          ["7",".",".",".","2",".",".",".","6"],
          [".","6",".",".",".",".","2","8","."],
          [".",".",".","4","1","9",".",".","5"],
          [".",".",".",".","8",".",".","7","9"]
        ]], 
        expected: false 
      },
      {
        input: [[
          [".",".",".",".","5",".",".","1","."],
          [".",".",".","1",".",".",".",".","."],
          [".",".",".",".",".","3",".",".","1"],
          ["8",".",".",".",".",".",".","2","."],
          [".",".","2",".","7",".",".",".","."],
          [".","1","5",".",".",".",".",".","."],
          [".",".",".",".",".","2",".",".","."],
          [".","2",".","9",".",".",".",".","."],
          [".",".","4",".",".",".",".",".","."]
        ]], 
        expected: false 
      }
    ],
    tags: ['arrays', 'validation', 'hash-table'],
    apiFunctions: [
      'for loops', 'conditionals', 'Set', 'Math operations'
    ]
  },
  {
    id: 'coin-change',
    title: 'Coin Change Problem',
    description: 'Find minimum coins needed for amount in under 160 chars',
    category: 'algorithms',
    difficulty: 'hard',
    initialCode: `// Find minimum coins needed for amount
function coinChange(coins, amount) {
  // Your code here (under 160 chars)
}`,
    constraints: {
      maxChars: 160,
      allowedFunctions: ['for', 'Math', 'Array', 'conditionals']
    },
    testCases: [
      { input: [[1,3,4], 6], expected: 2 }, // 3+3
      { input: [[2], 3], expected: -1 }, // Impossible
      { input: [[1], 1], expected: 1 },
      { input: [[1], 0], expected: 0 },
      { input: [[1,2,5], 11], expected: 3 } // 5+5+1
    ],
    tags: ['dynamic-programming', 'greedy', 'optimization'],
    apiFunctions: [
      'for loops', 'Math.min/max', 'Array operations', 'conditionals'
    ]
  },
  {
    id: 'word-search',
    title: 'Word Search Solver',
    description: 'Find word in grid in under 220 chars',
    category: 'algorithms',
    difficulty: 'medium',
    initialCode: `// Find if word exists in grid
function exist(board, word) {
  // Your code here (under 220 chars)
}`,
    constraints: {
      maxChars: 220,
      allowedFunctions: ['for', 'conditionals', 'String', 'Array', 'DFS']
    },
    testCases: [
      { 
        input: [
          [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], 
          "ABCCED"
        ], 
        expected: true 
      },
      { 
        input: [
          [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], 
          "SEE"
        ], 
        expected: true 
      },
      { 
        input: [
          [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], 
          "ABCB"
        ], 
        expected: false 
      },
      { 
        input: [
          [["a","a"]], 
          "aaa"
        ], 
        expected: false 
      },
      { 
        input: [
          [["A","B","C","E"],["S","F","E","S"],["A","D","E","E"]], 
          "ABCESEEEFS"
        ], 
        expected: true 
      }
    ],
    tags: ['dfs', 'matrix', 'backtracking'],
    apiFunctions: [
      'for loops', 'conditionals', 'DFS', 'String methods'
    ]
  },
  {
    id: 'jump-game',
    title: 'Jump Game',
    description: 'Can reach the last index in under 120 chars',
    category: 'algorithms',
    difficulty: 'medium',
    initialCode: `// Can reach the last index?
function canJump(nums) {
  // Your code here (under 120 chars)
}`,
    constraints: {
      maxChars: 120,
      allowedFunctions: ['for', 'Math', 'conditionals', 'variables']
    },
    testCases: [
      { input: [[2,3,1,1,4]], expected: true },
      { input: [[3,2,1,0,4]], expected: false },
      { input: [[0]], expected: true },
      { input: [[1,0]], expected: true },
      { input: [[1,0,1]], expected: false }
    ],
    tags: ['greedy', 'arrays', 'dynamic-programming'],
    apiFunctions: [
      'for loops', 'Math operations', 'conditionals'
    ]
  },
  {
    id: 'unique-paths',
    title: 'Unique Paths',
    description: 'Count paths in grid in under 130 chars',
    category: 'algorithms',
    difficulty: 'medium',
    initialCode: `// Count unique paths in grid
function uniquePaths(m, n) {
  // Your code here (under 130 chars)
}`,
    constraints: {
      maxChars: 130,
      allowedFunctions: ['for', 'Math', 'Array', 'conditionals']
    },
    testCases: [
      { input: [3, 7], expected: 28 },
      { input: [3, 2], expected: 3 },
      { input: [7, 3], expected: 28 },
      { input: [3, 3], expected: 6 },
      { input: [1, 1], expected: 1 }
    ],
    tags: ['dynamic-programming', 'grid', 'math'],
    apiFunctions: [
      'for loops', 'Math operations', 'Array operations'
    ]
  },
  {
    id: 'climbing-stairs',
    title: 'Climbing Stairs',
    description: 'Ways to climb n stairs in under 70 chars',
    category: 'algorithms',
    difficulty: 'easy',
    initialCode: `// Ways to climb n stairs
function climbStairs(n) {
  // Your code here (under 70 chars)
}`,
    constraints: {
      maxChars: 70,
      allowedFunctions: ['conditionals', 'arithmetic', 'variables']
    },
    testCases: [
      { input: [2], expected: 2 },
      { input: [3], expected: 3 },
      { input: [4], expected: 5 },
      { input: [5], expected: 8 },
      { input: [6], expected: 13 }
    ],
    tags: ['dynamic-programming', 'fibonacci', 'math'],
    apiFunctions: [
      'conditionals', 'arithmetic', 'variables'
    ]
  }
];

module.exports = { additionalChallenges };