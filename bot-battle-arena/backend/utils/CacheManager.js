// backend/utils/CacheManager.js
const NodeCache = require('node-cache');

class CacheManager {
  constructor() {
    // Initialize cache with default TTL (time-to-live) of 10 minutes
    this.cache = new NodeCache({ stdTTL: 600, checkperiod: 120 });
    
    // Cache configuration
    this.config = {
      challengeCache: { ttl: 3600 },      // 1 hour for challenges (they don't change often)
      leaderboardCache: { ttl: 300 },    // 5 minutes for leaderboards
      userCache: { ttl: 600 },           // 10 minutes for user data
      solutionCache: { ttl: 900 },       // 15 minutes for solutions
    };
  }

  // Set a value in cache
  set(key, value, ttl) {
    const actualTTL = ttl || this.config[key.split(':')[0]]?.ttl || 600;
    return this.cache.set(key, value, actualTTL);
  }

  // Get a value from cache
  get(key) {
    return this.cache.get(key);
  }

  // Delete a value from cache
  del(key) {
    return this.cache.del(key);
  }

  // Flush all cache
  flush() {
    return this.cache.flushAll();
  }

  // Get all matching keys
  getMatching(pattern) {
    const keys = this.cache.keys();
    return keys.filter(key => key.includes(pattern));
  }

  // Cache challenge data
  cacheChallenge(challengeId, challenge) {
    const key = `challenge:${challengeId}`;
    return this.set(key, challenge, this.config.challengeCache.ttl);
  }

  // Get cached challenge
  getCachedChallenge(challengeId) {
    const key = `challenge:${challengeId}`;
    return this.get(key);
  }

  // Cache leaderboard data
  cacheLeaderboard(challengeId, leaderboard) {
    const key = `leaderboard:${challengeId}`;
    return this.set(key, leaderboard, this.config.leaderboardCache.ttl);
  }

  // Get cached leaderboard
  getCachedLeaderboard(challengeId) {
    const key = `leaderboard:${challengeId}`;
    return this.get(key);
  }

  // Cache user solutions
  cacheUserSolutions(userId, solutions) {
    const key = `userSolutions:${userId}`;
    return this.set(key, solutions, this.config.userCache.ttl);
  }

  // Get cached user solutions
  getCachedUserSolutions(userId) {
    const key = `userSolutions:${userId}`;
    return this.get(key);
  }

  // Cache individual solution
  cacheSolution(solutionId, solution) {
    const key = `solution:${solutionId}`;
    return this.set(key, solution, this.config.solutionCache.ttl);
  }

  // Get cached solution
  getCachedSolution(solutionId) {
    const key = `solution:${solutionId}`;
    return this.get(key);
  }

  // Invalidate challenge cache when a challenge is updated
  invalidateChallengeCache(challengeId) {
    this.del(`challenge:${challengeId}`);
    this.del(`leaderboard:${challengeId}`); // Leaderboard likely needs refresh too
  }

  // Invalidate user cache
  invalidateUserCache(userId) {
    this.del(`userSolutions:${userId}`);
  }

  // Get cache stats
  getStats() {
    return this.cache.getStats();
  }

  // Get cached key count
  getKeyCount() {
    return this.cache.get('!keys').length;
  }
}

module.exports = new CacheManager();