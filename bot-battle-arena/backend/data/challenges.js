// backend/data/challenges.js
const challenges = [
  {
    id: 'fizz-buzz-golf',
    title: 'Fizz Buzz Golf',
    description: 'Return an array of Fizz Buzz strings for 1 to n, in under 100 characters',
    category: 'algorithms',
    difficulty: 'easy',
    initialCode: `// Return Fizz Buzz for 1 to n
function fizzBuzz(n) {
  // Your code here (under 100 chars)
}`,
    constraints: {
      maxChars: 100,
      allowedFunctions: ['parseInt', 'toString', 'Array', 'push', 'modulus', 'conditionals']
    },
    testCases: [
      { input: [3], expected: ['1', '2', 'Fizz'] },
      { input: [5], expected: ['1', '2', 'Fizz', '4', 'Buzz'] },
      { input: [15], expected: ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz'] }
    ],
    tags: ['strings', 'loops', 'conditionals'],
    apiFunctions: [
      'Array.push()', 'modulo (%)', 'conditionals', 'for loops'
    ]
  },
  {
    id: 'fibonacci-short',
    title: 'Fibonacci Short Circuit',
    description: 'Return the nth Fibonacci number in under 85 characters',
    category: 'math',
    difficulty: 'medium',
    initialCode: `// Return nth Fibonacci number
function fibonacci(n) {
  // Your code here (under 85 chars)
}`,
    constraints: {
      maxChars: 85,
      allowedFunctions: ['conditionals', 'arithmetic', 'variables']
    },
    testCases: [
      { input: [0], expected: 0 },
      { input: [1], expected: 1 },
      { input: [5], expected: 5 },
      { input: [10], expected: 55 },
      { input: [15], expected: 610 }
    ],
    tags: ['math', 'sequences', 'recursion'],
    apiFunctions: [
      'conditionals', 'arithmetic', 'variables'
    ]
  },
  {
    id: 'two-sum-optimized',
    title: 'Two Sum Optimized',
    description: 'Find two numbers that sum to target in under 120 characters',
    category: 'algorithms',
    difficulty: 'medium',
    initialCode: `// Find two numbers that sum to target
function twoSum(nums, target) {
  // Your code here (under 120 chars)
}`,
    constraints: {
      maxChars: 120,
      allowedFunctions: ['Array', 'Map', 'for', 'conditionals']
    },
    testCases: [
      { input: [[2,7,11,15], 9], expected: [0,1] },
      { input: [[3,2,4], 6], expected: [1,2] },
      { input: [[3,3], 6], expected: [0,1] },
      { input: [[-1,-2,-3,-4,-5], -8], expected: [2,4] },
      { input: [[1,2,3,4,5], 8], expected: [2,4] }
    ],
    tags: ['arrays', 'hashmaps', 'search'],
    apiFunctions: [
      'Array methods', 'Map methods', 'for loops', 'conditionals'
    ]
  },
  {
    id: 'palindrome-checker-mini',
    title: 'Minimal Palindrome Checker',
    description: 'Check if string is palindrome in under 70 characters',
    category: 'strings',
    difficulty: 'easy',
    initialCode: `// Check if string is palindrome
function isPalindrome(s) {
  // Your code here (under 70 chars)
}`,
    constraints: {
      maxChars: 70,
      allowedFunctions: ['toLowerCase', 'replace', 'split', 'reverse', 'join', 'conditionals']
    },
    testCases: [
      { input: ['racecar'], expected: true },
      { input: ['hello'], expected: false },
      { input: ['A man a plan a canal Panama'], expected: true },
      { input: ['race a car'], expected: false },
      { input: [''], expected: true }
    ],
    tags: ['strings', 'validation'],
    apiFunctions: [
      'String methods', 'Array methods', 'conditionals'
    ]
  },
  {
    id: 'valid-parentheses-golf',
    title: 'Valid Parentheses Golf',
    description: 'Validate parentheses in under 90 characters',
    category: 'algorithms',
    difficulty: 'medium',
    initialCode: `// Check if parentheses are valid
function isValid(s) {
  // Your code here (under 90 chars)
}`,
    constraints: {
      maxChars: 90,
      allowedFunctions: ['Array', 'push', 'pop', 'for', 'conditionals']
    },
    testCases: [
      { input: ['()'], expected: true },
      { input: ['()[]{}'], expected: true },
      { input: ['(]'], expected: false },
      { input: ['([)]'], expected: false },
      { input: ['{[]}'], expected: true }
    ],
    tags: ['stack', 'validation', 'strings'],
    apiFunctions: [
      'Array.push/pop', 'for loops', 'conditionals'
    ]
  },
  {
    id: 'merge-sorted-arrays',
    title: 'Merge Sorted Arrays',
    description: 'Merge two sorted arrays in under 150 characters',
    category: 'algorithms',
    difficulty: 'medium',
    initialCode: `// Merge two sorted arrays
function mergeSorted(arr1, arr2) {
  // Your code here (under 150 chars)
}`,
    constraints: {
      maxChars: 150,
      allowedFunctions: ['Array', 'push', 'shift', 'while', 'conditionals']
    },
    testCases: [
      { input: [[1,2,4], [1,3,4]], expected: [1,1,2,3,4,4] },
      { input: [[], []], expected: [] },
      { input: [[], [0]], expected: [0] },
      { input: [[1], []], expected: [1] },
      { input: [[1,3,5], [2,4,6]], expected: [1,2,3,4,5,6] }
    ],
    tags: ['arrays', 'sorting', 'merging'],
    apiFunctions: [
      'Array methods', 'while loops', 'conditionals'
    ]
  },
  {
    id: 'linked-list-cycle',
    title: 'Linked List Cycle Detection',
    description: 'Detect cycle in linked list under 140 characters',
    category: 'data-structures',
    difficulty: 'hard',
    initialCode: `// Detect if linked list has a cycle
function hasCycle(head) {
  // Your code here (under 140 chars)
}`,
    constraints: {
      maxChars: 140,
      allowedFunctions: ['while', 'conditionals', 'pointers']
    },
    testCases: [
      { input: [[3,2,0,-4], 1], expected: true }, // Simulating cycle at pos 1
      { input: [[1,2], 0], expected: true },
      { input: [[1]], expected: false },
      { input: [[]], expected: false },
      { input: [[1,2,3,4,5], -1], expected: false } // No cycle
    ],
    tags: ['linked-list', 'fast-pointer', 'two-pointers'],
    apiFunctions: [
      'while loops', 'conditionals', 'pointer traversal'
    ]
  },
  {
    id: 'reverse-linked-list',
    title: 'Reverse Linked List Minimal',
    description: 'Reverse a linked list in under 120 characters',
    category: 'data-structures',
    difficulty: 'medium',
    initialCode: `// Reverse a linked list
function reverseList(head) {
  // Your code here (under 120 chars)
}`,
    constraints: {
      maxChars: 120,
      allowedFunctions: ['while', 'variables', 'pointers']
    },
    testCases: [
      { input: [[1,2,3,4,5]], expected: [5,4,3,2,1] },
      { input: [[1,2]], expected: [2,1] },
      { input: [[]], expected: [] },
      { input: [[1]], expected: [1] },
      { input: [[1,2,3]], expected: [3,2,1] }
    ],
    tags: ['linked-list', 'iteration', 'pointers'],
    apiFunctions: [
      'while loops', 'variable assignment', 'pointer manipulation'
    ]
  },
  {
    id: 'binary-tree-traversal',
    title: 'Binary Tree Traversal Golf',
    description: 'Return in-order traversal of binary tree in under 160 characters',
    category: 'data-structures',
    difficulty: 'hard',
    initialCode: `// In-order traversal of binary tree
function inorderTraversal(root) {
  // Your code here (under 160 chars)
}`,
    constraints: {
      maxChars: 160,
      allowedFunctions: ['Array', 'push', 'recursion', 'conditionals']
    },
    testCases: [
      { input: [[1,null,2,3]], expected: [1,3,2] },
      { input: [[1]], expected: [1] },
      { input: [[]], expected: [] },
      { input: [[1,2]], expected: [2,1] },
      { input: [[1,null,2]], expected: [1,2] }
    ],
    tags: ['trees', 'recursion', 'traversal'],
    apiFunctions: [
      'Array.push', 'recursion', 'conditionals', 'tree traversal'
    ]
  },
  {
    id: 'max-subarray',
    title: 'Maximum Subarray Sum',
    description: 'Find maximum sum of contiguous subarray in under 130 characters',
    category: 'algorithms',
    difficulty: 'hard',
    initialCode: `// Maximum sum of contiguous subarray
function maxSubArray(nums) {
  // Your code here (under 130 chars)
}`,
    constraints: {
      maxChars: 130,
      allowedFunctions: ['for', 'Math', 'conditionals', 'variables']
    },
    testCases: [
      { input: [[-2,1,-3,4,-1,2,1,-5,4]], expected: 6 }, // [4,-1,2,1] = 6
      { input: [[1]], expected: 1 },
      { input: [[5,4,-1,7,8]], expected: 23 },
      { input: [[-1]], expected: -1 },
      { input: [[-2,-1]], expected: -1 }
    ],
    tags: ['arrays', 'dynamic-programming', 'kadane-algorithm'],
    apiFunctions: [
      'for loops', 'Math functions', 'conditionals', 'variables'
    ]
  },
  {
    id: 'climbing-stairs',
    title: 'Climbing Stairs Golf',
    description: 'Number of ways to climb stairs in under 95 characters',
    category: 'algorithms',
    difficulty: 'easy',
    initialCode: `// Ways to climb n stairs (1 or 2 steps)
function climbStairs(n) {
  // Your code here (under 95 chars)
}`,
    constraints: {
      maxChars: 95,
      allowedFunctions: ['conditionals', 'arithmetic', 'variables']
    },
    testCases: [
      { input: [2], expected: 2 },
      { input: [3], expected: 3 },
      { input: [4], expected: 5 },
      { input: [5], expected: 8 },
      { input: [6], expected: 13 }
    ],
    tags: ['dynamic-programming', 'fibonacci', 'sequences'],
    apiFunctions: [
      'conditionals', 'arithmetic', 'variables'
    ]
  },
  {
    id: 'house-robber',
    title: 'House Robber Optimized',
    description: 'Max money without robbing adjacent houses in under 140 chars',
    category: 'algorithms',
    difficulty: 'medium',
    initialCode: `// Max money without adjacent houses
function rob(nums) {
  // Your code here (under 140 chars)
}`,
    constraints: {
      maxChars: 140,
      allowedFunctions: ['for', 'Math', 'conditionals', 'variables']
    },
    testCases: [
      { input: [[1,2,3,1]], expected: 4 }, // Rob house 1 and 3 (1+3=4)
      { input: [[2,7,9,3,1]], expected: 12 }, // Rob house 1, 3, 5 (2+9+1=12)
      { input: [[2,1,1,2]], expected: 4 }, // Rob house 1 and 4
      { input: [[1]], expected: 1 },
      { input: [[5,1,3,9]], expected: 14 } // Rob house 1 and 4 (5+9=14)
    ],
    tags: ['dynamic-programming', 'optimization', 'arrays'],
    apiFunctions: [
      'for loops', 'Math functions', 'conditionals', 'variables'
    ]
  },
  {
    id: 'valid-sudoku',
    title: 'Valid Sudoku Validator',
    description: 'Validate Sudoku board in under 200 characters',
    category: 'algorithms',
    difficulty: 'hard',
    initialCode: `// Validate if Sudoku board is valid
function isValidSudoku(board) {
  // Your code here (under 200 chars)
}`,
    constraints: {
      maxChars: 200,
      allowedFunctions: ['Array', 'Set', 'for', 'conditionals']
    },
    testCases: [
      { 
        input: [[["5","3",".",".","7",".",".",".","."],
                 ["6",".",".","1","9","5",".",".","."],
                 [".","9","8",".",".",".",".","6","."],
                 ["8",".",".",".","6",".",".",".","3"],
                 ["4",".",".","8",".","3",".",".","1"],
                 ["7",".",".",".","2",".",".",".","6"],
                 [".","6",".",".",".",".","2","8","."],
                 [".",".",".","4","1","9",".",".","5"],
                 [".",".",".",".","8",".",".","7","9"]]],
        expected: true
      },
      {
        input: [[["8","3",".",".","7",".",".",".","."],
                 ["6",".",".","1","9","5",".",".","."],
                 [".","9","8",".",".",".",".","6","."],
                 ["8",".",".",".","6",".",".",".","3"],
                 ["4",".",".","8",".","3",".",".","1"],
                 ["7",".",".",".","2",".",".",".","6"],
                 [".","6",".",".",".",".","2","8","."],
                 [".",".",".","4","1","9",".",".","5"],
                 [".",".",".",".","8",".",".","7","9"]]],
        expected: false // Two 8's in first column
      },
      {
        input: [[[".",".",".",".","5",".",".","1","."],
                 [".",".",".","1",".",".",".",".","."],
                 [".",".",".",".",".","3",".",".","1"],
                 ["8",".",".",".",".",".",".","2","."],
                 [".",".","2",".","7",".",".",".","."],
                 [".","1","5",".",".",".",".",".","."],
                 [".",".",".",".",".","2",".",".","."],
                 [".","2",".","9",".",".",".",".","."],
                 [".",".","4",".",".",".",".",".","."]],
        expected: false
      }
    ],
    tags: ['arrays', 'validation', 'hash-tables'],
    apiFunctions: [
      'Array methods', 'Set methods', 'for loops', 'conditionals'
    ]
  },
  {
    id: 'three-sum',
    title: 'Three Sum Solution',
    description: 'Find all unique triplets that sum to 0 in under 180 chars',
    category: 'algorithms',
    difficulty: 'hard',
    initialCode: `// Find all unique triplets that sum to 0
function threeSum(nums) {
  // Your code here (under 180 chars)
}`,
    constraints: {
      maxChars: 180,
      allowedFunctions: ['Array', 'sort', 'push', 'conditionals', 'while']
    },
    testCases: [
      { input: [[-1,0,1,2,-1,-4]], expected: [[-1,-1,2],[-1,0,1]] },
      { input: [[0,1,1]], expected: [] },
      { input: [[0,0,0]], expected: [[0,0,0]] },
      { input: [[-2,0,1,1,2]], expected: [[-2,-1,3],[-2,0,2]] },
      { input: [[1,-1,0]], expected: [[-1,0,1]] }
    ],
    tags: ['arrays', 'two-pointers', 'sorting'],
    apiFunctions: [
      'Array methods', 'sort', 'push', 'for/while loops', 'conditionals'
    ]
  },
  {
    id: 'longest-palindromic-substring',
    title: 'Longest Palindromic Substring',
    description: 'Find longest palindromic substring in under 220 chars',
    category: 'strings',
    difficulty: 'hard',
    initialCode: `// Return longest palindromic substring
function longestPalindrome(s) {
  // Your code here (under 220 chars)
}`,
    constraints: {
      maxChars: 220,
      allowedFunctions: ['for', 'conditionals', 'string methods']
    },
    testCases: [
      { input: ['babad'], expected: 'bab' }, // 'aba' is also valid
      { input: ['cbbd'], expected: 'bb' },
      { input: ['a'], expected: 'a' },
      { input: ['ac'], expected: 'a' }, // 'c' is also valid
      { input: ['racecar'], expected: 'racecar' }
    ],
    tags: ['strings', 'palindromes', 'expansion'],
    apiFunctions: [
      'for loops', 'conditionals', 'string methods'
    ]
  },
  {
    id: 'longest-common-prefix',
    title: 'Longest Common Prefix',
    description: 'Find longest common prefix among strings in under 130 chars',
    category: 'strings',
    difficulty: 'easy',
    initialCode: `// Find longest common prefix
function longestCommonPrefix(strs) {
  // Your code here (under 130 chars)
}`,
    constraints: {
      maxChars: 130,
      allowedFunctions: ['for', 'conditionals', 'string methods']
    },
    testCases: [
      { input: [['flower','flow','flight']], expected: 'fl' },
      { input: [['dog','racecar','car']], expected: '' },
      { input: [['interspecies','interstellar','interstate']], expected: 'inters' },
      { input: [['']], expected: '' },
      { input: [['a']], expected: 'a' }
    ],
    tags: ['strings', 'arrays', 'comparison'],
    apiFunctions: [
      'for loops', 'conditionals', 'string methods'
    ]
  }
];

module.exports = { challenges };