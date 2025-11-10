// backend/services/BotService.js
const Bot = require('../models/Bot');
const fs = require('fs').promises;
const path = require('path');

class BotService {
  // Create a new bot
  async createBot(userId, name, code, language = 'javascript') {
    const botData = {
      user_id: userId,
      name,
      code,
      language,
      description: `${name} - Created by user ${userId}`
    };
    
    const bot = await Bot.create(botData);
    return bot;
  }

  // Get a bot by ID
  async getBot(botId) {
    return await Bot.findById(botId);
  }

  // Update a bot
  async updateBot(botId, updates) {
    const bot = await Bot.findById(botId);
    if (!bot) return null;
    
    // Only update allowed fields
    const allowedUpdates = {};
    if (updates.name) allowedUpdates.name = updates.name;
    if (updates.code) allowedUpdates.code = updates.code;
    if (updates.language) allowedUpdates.language = updates.language;
    if (updates.description) allowedUpdates.description = updates.description;
    
    return await bot.update(allowedUpdates);
  }

  // Delete a bot
  async deleteBot(botId) {
    const bot = await Bot.findById(botId);
    if (!bot) return false;
    
    await bot.delete();
    return true;
  }

  // Get all bots for a user
  async getUserBots(userId) {
    return await Bot.findByUser(userId);
  }

  // Get all public bots (for casual play)
  getPublicBots() {
    // In a real implementation, this would return bots marked as public
    // For now, return an empty array or placeholder implementation
    return [];
  }

  // Validate bot code
  validateBotCode(code, language = 'javascript') {
    try {
      if (language === 'javascript') {
        new Function(code);
        return { valid: true, error: null };
      }
      return { valid: false, error: 'Unsupported language' };
    } catch (e) {
      return { valid: false, error: e.message };
    }
  }

  // Save bot to persistent storage (now uses database)
  async saveBotToStorage(bot) {
    // This is now handled by the create/update methods in the Bot model
    // Keep this for compatibility
    return bot;
  }

  // Load bots from persistent storage (now uses database)
  async loadBotsFromStorage(userId) {
    // This is now handled by the findByUser method in the Bot model
    return await Bot.findByUser(userId);
  }
}

module.exports = new BotService();