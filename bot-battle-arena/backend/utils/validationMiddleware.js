// backend/utils/validationMiddleware.js
const { body, query, param, validationResult } = require('express-validator');

// Validator for creating a game
const validateCreateGame = [
  body('player1Id')
    .notEmpty().withMessage('Player 1 ID is required')
    .isString().withMessage('Player 1 ID must be a string')
    .isLength({ min: 1, max: 50 }).withMessage('Player 1 ID must be between 1 and 50 characters'),
  body('player2Id')
    .notEmpty().withMessage('Player 2 ID is required')
    .isString().withMessage('Player 2 ID must be a string')
    .isLength({ min: 1, max: 50 }).withMessage('Player 2 ID must be between 1 and 50 characters'),
  body('options')
    .optional()
    .isObject().withMessage('Options must be an object'),
  body('options.templateId')
    .optional()
    .isString().withMessage('Template ID must be a string')
    .isIn(['standard', 'chess960', 'blitz']).withMessage('Invalid template ID'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }
    next();
  }
];

// Validator for making a move
const validateMakeMove = [
  param('gameId')
    .notEmpty().withMessage('Game ID is required')
    .isString().withMessage('Game ID must be a string')
    .isLength({ min: 1, max: 50 }).withMessage('Game ID must be between 1 and 50 characters'),
  body('playerId')
    .notEmpty().withMessage('Player ID is required')
    .isString().withMessage('Player ID must be a string')
    .isLength({ min: 1, max: 50 }).withMessage('Player ID must be between 1 and 50 characters'),
  body('from')
    .isArray({ min: 2, max: 2 }).withMessage('From must be an array of 2 elements [row, col]')
    .custom(value => {
      if (!Array.isArray(value) || value.length !== 2) {
        throw new Error('From must be an array of 2 elements [row, col]');
      }
      if (typeof value[0] !== 'number' || typeof value[1] !== 'number') {
        throw new Error('From coordinates must be numbers');
      }
      if (value[0] < 0 || value[0] > 7 || value[1] < 0 || value[1] > 7) {
        throw new Error('From coordinates must be between 0 and 7');
      }
      return true;
    }),
  body('to')
    .isArray({ min: 2, max: 2 }).withMessage('To must be an array of 2 elements [row, col]')
    .custom(value => {
      if (!Array.isArray(value) || value.length !== 2) {
        throw new Error('To must be an array of 2 elements [row, col]');
      }
      if (typeof value[0] !== 'number' || typeof value[1] !== 'number') {
        throw new Error('To coordinates must be numbers');
      }
      if (value[0] < 0 || value[0] > 7 || value[1] < 0 || value[1] > 7) {
        throw new Error('To coordinates must be between 0 and 7');
      }
      return true;
    }),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }
    next();
  }
];

// Validator for bot execution
const validateBotExecution = [
  param('gameId')
    .notEmpty().withMessage('Game ID is required')
    .isString().withMessage('Game ID must be a string')
    .isLength({ min: 1, max: 50 }).withMessage('Game ID must be between 1 and 50 characters'),
  body('playerId')
    .notEmpty().withMessage('Player ID is required')
    .isString().withMessage('Player ID must be a string')
    .isLength({ min: 1, max: 50 }).withMessage('Player ID must be between 1 and 50 characters'),
  body('botCode')
    .notEmpty().withMessage('Bot code is required')
    .isString().withMessage('Bot code must be a string')
    .isLength({ max: 10000 }).withMessage('Bot code exceeds maximum length of 10000 characters'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }
    next();
  }
];

// Validator for user ID
const validateUserId = [
  param('playerId')
    .notEmpty().withMessage('Player ID is required')
    .isString().withMessage('Player ID must be a string')
    .isLength({ min: 1, max: 50 }).withMessage('Player ID must be between 1 and 50 characters'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Validation failed', details: errors.array() });
    }
    next();
  }
];

// Rate limiter utility
const rateLimit = (maxRequests = 100, windowMs = 15 * 60 * 1000) => {
  const clients = new Map();
  
  return (req, res, next) => {
    const clientId = req.ip;
    const now = Date.now();
    const windowStart = now - windowMs;
    
    if (!clients.has(clientId)) {
      clients.set(clientId, [now]);
      return next();
    }
    
    const requestTimestamps = clients.get(clientId);
    
    // Remove timestamps outside the window
    const validRequests = requestTimestamps.filter(timestamp => timestamp > windowStart);
    
    if (validRequests.length >= maxRequests) {
      return res.status(429).json({ error: 'Too many requests' });
    }
    
    validRequests.push(now);
    clients.set(clientId, validRequests);
    next();
  };
};

module.exports = {
  validateCreateGame,
  validateMakeMove,
  validateBotExecution,
  validateUserId,
  rateLimit
};