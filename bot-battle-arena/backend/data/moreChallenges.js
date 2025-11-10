// backend/data/moreChallenges.js
const moreChallenges = [
  {
    id: 'longest-palindrome',
    title: 'Longest Palindromic Substring',
    description: 'Find the longest palindromic substring in a string in under 160 characters',
    category: 'strings',
    difficulty: 'medium',
    initialCode: `// Return longest palindromic substring
function longestPalindrome(s) {
  // Your code here (under 160 chars)
}`,
    constraints: {
      maxChars: 160,
      allowedFunctions: ['for', 'while', 'String', 'conditionals', 'Math']
    },
    testCases: [
      { input: ['babad'], expected: 'bab' }, // 'aba' is also valid
      { input: ['cbbd'], expected: 'bb' },
      { input: ['a'], expected: 'a' },
      { input: ['ac'], expected: 'a' }, // or 'c' is also valid
      { input: ['racecar'], expected: 'racecar' }
    ],
    tags: ['strings', 'palindrome', 'expansion'],
    apiFunctions: [
      'for loops', 'while loops', 'conditionals', 'string methods'
    ]
  },
  {
    id: 'valid-parentheses',
    title: 'Valid Parentheses Minimal',
    description: 'Check if parentheses string is valid in under 80 characters',
    category: 'strings',
    difficulty: 'easy',
    initialCode: `// Check if parentheses are valid
function isValid(s) {
  // Your code here (under 80 chars)
}`,
    constraints: {
      maxChars: 80,
      allowedFunctions: ['for', 'Array', 'conditionals', 'push', 'pop']
    },
    testCases: [
      { input: ['()'], expected: true },
      { input: ['()[]{}'], expected: true },
      { input: ['(]'], expected: false },
      { input: ['([)]'], expected: false },
      { input: ['{[]}'], expected: true }
    ],
    tags: ['stack', 'strings', 'validation'],
    apiFunctions: [
      'Array.push/pop', 'for loops', 'conditionals'
    ]
  },
  {
    id: 'remove-nth-node',
    title: 'Remove Nth Node from End',
    description: 'Remove the nth node from the end of linked list in under 100 chars',
    category: 'data-structures',
    difficulty: 'medium',
    initialCode: `// Remove nth node from end
function removeNthFromEnd(head, n) {
  // Your code here (under 100 chars)
}`,
    constraints: {
      maxChars: 100,
      allowedFunctions: ['while', 'conditionals', 'variables', 'pointers']
    },
    testCases: [
      { input: [[[1,2,3,4,5], 2]], expected: [1,2,3,5] },
      { input: [[[1], 1]], expected: [] },
      { input: [[[1,2], 1]], expected: [1] },
      { input: [[[1,2], 2]], expected: [2] },
      { input: [[[1,2,3], 3]], expected: [2,3] }
    ],
    tags: ['linked-list', 'two-pointers', 'iteration'],
    apiFunctions: [
      'while loops', 'conditionals', 'pointer manipulation'
    ]
  },
  {
    id: 'valid-sudoku',
    title: 'Valid Sudoku Validator',
    description: 'Validate if a 9x9 Sudoku board is valid in under 200 chars',
    category: 'arrays',
    difficulty: 'medium',
    initialCode: `// Validate 9x9 Sudoku board
function isValidSudoku(board) {
  // Your code here (under 200 chars)
}`,
    constraints: {
      maxChars: 200,
      allowedFunctions: ['for', 'Set', 'conditionals', 'Math', 'array methods']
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
      }
    ],
    tags: ['arrays', 'validation', 'hash-table'],
    apiFunctions: [
      'for loops', 'Set methods', 'conditionals', 'array access'
    ]
  },
  {
    id: 'merge-k-sorted',
    title: 'Merge K Sorted Lists',
    description: 'Merge k sorted linked lists efficiently in under 250 chars',
    category: 'algorithms',
    difficulty: 'hard',
    initialCode: `// Merge k sorted linked lists
function mergeKLists(lists) {
  // Your code here (under 250 chars)
}`,
    constraints: {
      maxChars: 250,
      allowedFunctions: ['Array', 'sort', 'conditionals', 'Math']
    },
    testCases: [
      { input: [[[1,4,5],[1,3,4],[2,6]]], expected: [1,1,2,3,4,4,5,6] },
      { input: [[]], expected: [] },
      { input: [[[]]], expected: [] },
      { input: [[[-1,1],[-3,1,4],[2,6]]], expected: [-3,-1,1,2,4,6] },
      { input: [[[],[-1,5,11],[],[6,6]]], expected: [-1,5,6,6,11] }
    ],
    tags: ['linked-list', 'sorting', 'heap'],
    apiFunctions: [
      'Array methods', 'sort', 'conditionals', 'iteration'
    ]
  },
  {
    id: 'word-ladder',
    title: 'Word Ladder Minimal',
    description: 'Find shortest transformation sequence in under 220 chars',
    category: 'algorithms',
    difficulty: 'hard',
    initialCode: `// Find shortest transformation sequence
function ladderLength(beginWord, endWord, wordList) {
  // Your code here (under 220 chars)
}`,
    constraints: {
      maxChars: 220,
      allowedFunctions: ['Set', 'for', 'conditionals', 'array methods']
    },
    testCases: [
      { input: ['hit', 'cog', ['hot','dot','dog','lot','log','cog']], expected: 5 }, // hit->hot->dot->dog->cog
      { input: ['hit', 'cog', ['hot','dot','dog','lot','log']], expected: 0 }, // No valid sequence
      { input: ['a', 'c', ['a','b','c']], expected: 2 },
      { input: ['hot', 'dog', ['hot','dog']], expected: 0 }, // Not possible
      { input: ['leet', 'code', ['lest','leet','lose','cols','code']], expected: 6 }
    ],
    tags: ['bfs', 'strings', 'graph'],
    apiFunctions: [
      'Set methods', 'for loops', 'conditionals', 'array methods'
    ]
  },
  {
    id: 'max-profit',
    title: 'Maximum Profit Golf',
    description: 'Find max profit from stock prices in under 90 chars',
    category: 'algorithms',
    difficulty: 'easy',
    initialCode: `// Find max profit from stock prices
function maxProfit(prices) {
  // Your code here (under 90 chars)
}`,
    constraints: {
      maxChars: 90,
      allowedFunctions: ['for', 'Math', 'conditionals', 'variables']
    },
    testCases: [
      { input: [[7,1,5,3,6,4]], expected: 5 }, // Buy at 1, sell at 6
      { input: [[7,6,4,3,1]], expected: 0 }, // No profit possible
      { input: [[1,2,3,4,5]], expected: 4 }, // Buy at 1, sell at 5
      { input: [[2,4,1]], expected: 2 }, // Buy at 2, sell at 4
      { input: [[2,1,2,0,1]], expected: 1 } // Buy at 0, sell at 1
    ],
    tags: ['arrays', 'greedy', 'profit'],
    apiFunctions: [
      'for loops', 'Math.min/max', 'conditionals', 'variables'
    ]
  },
  {
    id: 'three-sum',
    title: 'Three Sum Minimal',
    description: 'Find all unique triplets that sum to zero in under 200 chars',
    category: 'algorithms',
    difficulty: 'medium',
    initialCode: `// Find all triplets that sum to zero
function threeSum(nums) {
  // Your code here (under 200 chars)
}`,
    constraints: {
      maxChars: 200,
      allowedFunctions: ['sort', 'for', 'conditionals', 'Array', 'push']
    },
    testCases: [
      { input: [[-1,0,1,2,-1,-4]], expected: [[-1,-1,2],[-1,0,1]] },
      { input: [[0,1,1]], expected: [] },
      { input: [[0,0,0]], expected: [[0,0,0]] },
      { input: [[-2,0,1,1,2]], expected: [[-2,0,2]] },
      { input: [[-1,0,1,0]], expected: [[-1,0,1]] }
    ],
    tags: ['arrays', 'two-pointers', 'sorting'],
    apiFunctions: [
      'Array methods', 'sort', 'for loops', 'push', 'conditionals'
    ]
  },
  {
    id: 'container-with-most-water',
    title: 'Container With Most Water Golf',
    description: 'Find the container with most water in under 110 chars',
    category: 'algorithms',
    difficulty: 'medium',
    initialCode: `// Find container with most water
function maxArea(height) {
  // Your code here (under 110 chars)
}`,
    constraints: {
      maxChars: 110,
      allowedFunctions: ['for', 'Math', 'conditionals', 'variables']
    },
    testCases: [
      { input: [[1,8,6,2,5,4,8,3,7]], expected: 49 }, // Area between indices 1 and 8
      { input: [[1,1]], expected: 1 },
      { input: [[4,3,2,1,4]], expected: 16 },
      { input: [[1,2,1]], expected: 2 },
      { input: [[2,3,4,5,18,17,6]], expected: 17 } // Between height 5 and 17
    ],
    tags: ['arrays', 'two-pointers', 'optimization'],
    apiFunctions: [
      'for loops', 'Math.max', 'conditionals', 'variables'
    ]
  },
  {
    id: 'longest-substring',
    title: 'Longest Substring Without Repeating',
    description: 'Find longest substring without repeating chars in under 130 chars',
    category: 'strings',
    difficulty: 'medium',
    initialCode: `// Find longest substring without repeating chars
function lengthOfLongestSubstring(s) {
  // Your code here (under 130 chars)
}`,
    constraints: {
      maxChars: 130,
      allowedFunctions: ['for', 'Set', 'conditionals', 'Math', 'string methods']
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
      'for loops', 'Set methods', 'conditionals', 'Math.max'
    ]
  },
  {
    id: 'letter-combinations',
    title: 'Letter Combinations of Phone Number',
    description: 'Generate letter combinations in under 180 chars',
    category: 'algorithms',
    difficulty: 'medium',
    initialCode: `// Generate letter combinations for phone digits
function letterCombinations(digits) {
  // Your code here (under 180 chars)
}`,
    constraints: {
      maxChars: 180,
      allowedFunctions: ['for', 'Array', 'conditionals', 'string methods', 'push']
    },
    testCases: [
      { input: ['23'], expected: ['ad','ae','af','bd','be','bf','cd','ce','cf'] },
      { input: [''], expected: [] },
      { input: ['2'], expected: ['a','b','c'] },
      { input: ['234'], expected: ['adg','adh','adi','aeg','aeh','aei','afg','afh','afi','bdg','bdh','bdi','beg','beh','bei','bfg','bfh','bfi','cdg','cdh','cdi','ceg','ceh','cei','cfg','cfh','cfi'] },
      { input: ['7'], expected: ['p','q','r','s'] }
    ],
    tags: ['strings', 'combinations', 'backtracking'],
    apiFunctions: [
      'Array methods', 'for loops', 'conditionals', 'string operations'
    ]
  },
  {
    id: 'unique-paths',
    title: 'Unique Paths Golf',
    description: 'Count unique paths in grid in under 100 chars',
    category: 'algorithms',
    difficulty: 'medium',
    initialCode: `// Count unique paths in grid
function uniquePaths(m, n) {
  // Your code here (under 100 chars)
}`,
    constraints: {
      maxChars: 100,
      allowedFunctions: ['for', 'conditionals', 'variables', 'array methods']
    },
    testCases: [
      { input: [3, 7], expected: 28 },
      { input: [3, 2], expected: 3 },
      { input: [7, 3], expected: 28 },
      { input: [3, 3], expected: 6 },
      { input: [1, 1], expected: 1 }
    ],
    tags: ['dynamic-programming', 'grid', 'combinatorics'],
    apiFunctions: [
      'for loops', 'conditionals', 'variables'
    ]
  },
  {
    id: 'climbing-stairs',
    title: 'Climbing Stairs Minimal',
    description: 'Calculate ways to climb stairs in under 60 chars',
    category: 'algorithms',
    difficulty: 'easy',
    initialCode: `// Calculate ways to climb n stairs
function climbStairs(n) {
  // Your code here (under 60 chars)
}`,
    constraints: {
      maxChars: 60,
      allowedFunctions: ['conditionals', 'arithmetic', 'variables']
    },
    testCases: [
      { input: [2], expected: 2 },
      { input: [3], expected: 3 },
      { input: [4], expected: 5 },
      { input: [5], expected: 8 },
      { input: [6], expected: 13 }
    ],
    tags: ['dynamic-programming', 'fibonacci', 'recursion'],
    apiFunctions: [
      'conditionals', 'arithmetic', 'variables'
    ]
  },
  {
    id: 'best-time-buy-sell',
    title: 'Best Time to Buy and Sell Stock',
    description: 'Calculate max profit with one transaction in under 70 chars',
    category: 'algorithms',
    difficulty: 'easy',
    initialCode: `// Calculate max profit with one transaction
function maxProfit(prices) {
  // Your code here (under 70 chars)
}`,
    constraints: {
      maxChars: 70,
      allowedFunctions: ['for', 'Math', 'conditionals', 'variables']
    },
    testCases: [
      { input: [[7,1,5,3,6,4]], expected: 5 }, // Buy at 1, sell at 6
      { input: [[7,6,4,3,1]], expected: 0 }, // No profit possible
      { input: [[1,2,3,4,5]], expected: 4 }, // Buy at 1, sell at 5
      { input: [[2,4,1]], expected: 2 }, // Buy at 2, sell at 4
      { input: [[2,1,2]], expected: 1 } // Buy at 1, sell at 2
    ],
    tags: ['arrays', 'dynamic-programming', 'greedy'],
    apiFunctions: [
      'for loops', 'Math.min/max', 'conditionals', 'variables'
    ]
  },
  {
    id: 'rotate-array',
    title: 'Rotate Array Minimal',
    description: 'Rotate array to the right by k steps in under 90 chars',
    category: 'arrays',
    difficulty: 'medium',
    initialCode: `// Rotate array to right by k steps
function rotate(nums, k) {
  // Your code here (under 90 chars)
}`,
    constraints: {
      maxChars: 90,
      allowedFunctions: ['Array', 'for', 'conditionals', 'modulus']
    },
    testCases: [
      { input: [[1,2,3,4,5,6,7], 3], expected: [5,6,7,1,2,3,4] },
      { input: [[-1,-100,3,99], 2], expected: [3,99,-1,-100] },
      { input: [[1], 1], expected: [1] },
      { input: [[1,2], 1], expected: [2,1] },
      { input: [[1,2], 3], expected: [2,1] } // Same as rotating 1 step
    ],
    tags: ['arrays', 'rotation', 'modulus'],
    apiFunctions: [
      'Array methods', 'for loops', 'conditionals', 'modulus operator'
    ]
  },
  {
    id: 'group-anagrams',
    title: 'Group Anagrams Golf',
    description: 'Group anagrams together in under 200 chars',
    category: 'strings',
    difficulty: 'medium',
    initialCode: `// Group anagrams together
function groupAnagrams(strs) {
  // Your code here (under 200 chars)
}`,
    constraints: {
      maxChars: 200,
      allowedFunctions: ['Array', 'sort', 'join', 'conditionals', 'push']
    },
    testCases: [
      { input: [["eat","tea","tan","ate","nat","bat"]], expected: [["bat"],["nat","tan"],["ate","eat","tea"]] },
      { input: [[""]], expected: [[""]] },
      { input: [["a"]], expected: [["a"]] },
      { input: [["abc","bca","cab","xyz","zyx"]], expected: [["abc","bca","cab"],["xyz","zyx"]] },
      { input: [["abc","def","ghi"]], expected: [["abc"],["def"],["ghi"]] }
    ],
    tags: ['strings', 'hash-map', 'sorting'],
    apiFunctions: [
      'Array methods', 'string methods', 'sort/join', 'conditionals'
    ]
  },
  {
    id: 'pascals-triangle',
    title: 'Pascal\'s Triangle Generator',
    description: 'Generate Pascal\'s triangle rows in under 150 chars',
    category: 'algorithms',
    difficulty: 'easy',
    initialCode: `// Generate first numRows of Pascal's triangle
function generate(numRows) {
  // Your code here (under 150 chars)
}`,
    constraints: {
      maxChars: 150,
      allowedFunctions: ['Array', 'for', 'conditionals', 'push']
    },
    testCases: [
      { input: [5], expected: [[1],[1,1],[1,2,1],[1,3,3,1],[1,4,6,4,1]] },
      { input: [1], expected: [[1]] },
      { input: [2], expected: [[1],[1,1]] },
      { input: [3], expected: [[1],[1,2,1]] },
      { input: [4], expected: [[1],[1,1],[1,2,1],[1,3,3,1]] }
    ],
    tags: ['arrays', 'math', 'triangle'],
    apiFunctions: [
      'Array methods', 'for loops', 'conditionals', 'push'
    ]
  },
  {
    id: 'majority-element',
    title: 'Majority Element Finder',
    description: 'Find majority element in array in under 80 chars',
    category: 'arrays',
    difficulty: 'easy',
    initialCode: `// Find majority element (> n/2 times)
function majorityElement(nums) {
  // Your code here (under 80 chars)
}`,
    constraints: {
      maxChars: 80,
      allowedFunctions: ['for', 'conditionals', 'variables', 'Math']
    },
    testCases: [
      { input: [[3,2,3]], expected: 3 },
      { input: [[2,2,1,1,1,2,2]], expected: 2 },
      { input: [[1]], expected: 1 },
      { input: [[1,1,2,2,2]], expected: 2 },
      { input: [[1,2,1,2,1]], expected: 1 }
    ],
    tags: ['arrays', 'hash-map', 'counting'],
    apiFunctions: [
      'for loops', 'conditionals', 'variables', 'Math'
    ]
  },
  {
    id: 'valid-anagram',
    title: 'Valid Anagram Checker',
    description: 'Check if two strings are anagrams in under 70 chars',
    category: 'strings',
    difficulty: 'easy',
    initialCode: `// Check if s and t are anagrams
function isAnagram(s, t) {
  // Your code here (under 70 chars)
}`,
    constraints: {
      maxChars: 70,
      allowedFunctions: ['sort', 'join', 'conditionals', 'string methods']
    },
    testCases: [
      { input: ['anagram', 'nagaram'], expected: true },
      { input: ['rat', 'car'], expected: false },
      { input: ['', ''], expected: true },
      { input: ['a', 'ab'], expected: false },
      { input: ['abc', 'bca'], expected: true }
    ],
    tags: ['strings', 'validation', 'sorting'],
    apiFunctions: [
      'string methods', 'sort', 'join', 'conditionals'
    ]
  },
  {
    id: 'plus-one',
    title: 'Plus One Golf',
    description: 'Increment number represented as array in under 75 chars',
    category: 'arrays',
    difficulty: 'easy',
    initialCode: `// Increment number represented as array
function plusOne(digits) {
  // Your code here (under 75 chars)
}`,
    constraints: {
      maxChars: 75,
      allowedFunctions: ['for', 'conditionals', 'arithmetic', 'Array']
    },
    testCases: [
      { input: [[1,2,3]], expected: [1,2,4] },
      { input: [[4,3,2,1]], expected: [4,3,2,2] },
      { input: [[9]], expected: [1,0] },
      { input: [[1,9,9]], expected: [2,0,0] },
      { input: [[9,9,9]], expected: [1,0,0,0] }
    ],
    tags: ['arrays', 'math', 'carry'],
    apiFunctions: [
      'for loops', 'conditionals', 'arithmetic', 'Array methods'
    ]
  },
  {
    id: 'reverse-linked-list',
    title: 'Reverse Linked List Minimal',
    description: 'Reverse a linked list in under 85 chars',
    category: 'data-structures',
    difficulty: 'easy',
    initialCode: `// Reverse a linked list
function reverseList(head) {
  // Your code here (under 85 chars)
}`,
    constraints: {
      maxChars: 85,
      allowedFunctions: ['while', 'conditionals', 'variables', 'pointers']
    },
    testCases: [
      { input: [[1,2,3,4,5]], expected: [5,4,3,2,1] },
      { input: [[1,2]], expected: [2,1] },
      { input: [[]], expected: [] },
      { input: [[1]], expected: [1] },
      { input: [[1,2,3]], expected: [3,2,1] }
    ],
    tags: ['linked-list', 'iteration', 'pointer'],
    apiFunctions: [
      'while loops', 'conditionals', 'pointer manipulation'
    ]
  },
  {
    id: 'contains-duplicate',
    title: 'Contains Duplicate Check',
    description: 'Check if array contains duplicates in under 50 chars',
    category: 'arrays',
    difficulty: 'easy',
    initialCode: `// Check if array contains duplicates
function containsDuplicate(nums) {
  // Your code here (under 50 chars)
}`,
    constraints: {
      maxChars: 50,
      allowedFunctions: ['Set', 'conditionals', 'for']
    },
    testCases: [
      { input: [[1,2,3,1]], expected: true },
      { input: [[1,2,3,4]], expected: false },
      { input: [[1,1,1,3,3,4,3,2,4,2]], expected: true },
      { input: [[1]], expected: false },
      { input: [[1,2,3,4,5]], expected: false }
    ],
    tags: ['arrays', 'hash-set', 'validation'],
    apiFunctions: [
      'Set methods', 'for loops', 'conditionals'
    ]
  },
  {
    id: 'two-sum',
    title: 'Two Sum Minimal',
    description: 'Find two numbers that sum to target in under 65 chars',
    category: 'algorithms',
    difficulty: 'easy',
    initialCode: `// Find two numbers that sum to target
function twoSum(nums, target) {
  // Your code here (under 65 chars)
}`,
    constraints: {
      maxChars: 65,
      allowedFunctions: ['for', 'conditionals', 'variables']
    },
    testCases: [
      { input: [[2,7,11,15], 9], expected: [0,1] },
      { input: [[3,2,4], 6], expected: [1,2] },
      { input: [[3,3], 6], expected: [0,1] },
      { input: [[1,2,3,4,5], 8], expected: [2,4] },
      { input: [[-1,-2,-3], -5], expected: [1,2] }
    ],
    tags: ['arrays', 'hash-map', 'pair'],
    apiFunctions: [
      'for loops', 'conditionals', 'variables'
    ]
  }
];

module.exports = { moreChallenges };