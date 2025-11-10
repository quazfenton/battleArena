// backend/utils/performanceMonitor.js
class PerformanceMonitor {
  constructor() {
    this.metrics = {
      requestCount: 0,
      errorCount: 0,
      avgResponseTime: 0,
      memoryUsage: {},
      gamePerformance: {},
      botExecutionStats: {},
      activeConnections: 0
    };
    this.responseTimes = [];
    this.maxResponseTimes = 1000; // Keep last 1000 response times for averaging
    
    this.startMonitoring();
  }

  // Start performance monitoring
  startMonitoring() {
    // Monitor memory usage
    setInterval(() => {
      this.metrics.memoryUsage = process.memoryUsage();
      this.metrics.memoryUsage.percentUsed = 
        this.metrics.memoryUsage.heapUsed / this.metrics.memoryUsage.heapTotal * 100;
    }, 5000); // Every 5 seconds

    // Monitor active connections
    this.monitorConnections();
    
    // Log performance metrics periodically
    setInterval(() => {
      this.logMetrics();
    }, 30000); // Every 30 seconds
  }

  // Monitor active connections
  monitorConnections() {
    // This would be connected to socket.io or express to track active connections
    // For now, we'll just mock the functionality
    // In a real implementation, this would be linked to the socket connection tracking
  }

  // Track response time for a request
  trackResponseTime(startTime, endpoint, method = 'GET') {
    const responseTime = Date.now() - startTime;
    
    this.responseTimes.push({
      timestamp: Date.now(),
      endpoint,
      method,
      responseTime
    });
    
    // Keep only last maxResponseTimes entries
    if (this.responseTimes.length > this.maxResponseTimes) {
      this.responseTimes.shift();
    }
    
    // Update average response time
    this.updateAvgResponseTime();
  }

  // Update average response time calculation
  updateAvgResponseTime() {
    if (this.responseTimes.length === 0) {
      this.metrics.avgResponseTime = 0;
      return;
    }
    
    const recentResponses = this.responseTimes.slice(-100); // Last 100 requests
    const totalResponseTime = recentResponses.reduce((sum, resp) => sum + resp.responseTime, 0);
    this.metrics.avgResponseTime = totalResponseTime / recentResponses.length;
  }

  // Track request
  trackRequest(endpoint, method = 'GET') {
    this.metrics.requestCount++;
    
    // Track endpoint performance
    if (!this.metrics.endpointPerformance) {
      this.metrics.endpointPerformance = {};
    }
    
    const key = `${method}:${endpoint}`;
    if (!this.metrics.endpointPerformance[key]) {
      this.metrics.endpointPerformance[key] = {
        count: 0,
        totalResponseTime: 0,
        avgResponseTime: 0,
        errors: 0
      };
    }
    
    this.metrics.endpointPerformance[key].count++;
  }

  // Track error
  trackError(endpoint, method = 'GET') {
    this.metrics.errorCount++;
    
    const key = `${method}:${endpoint}`;
    if (this.metrics.endpointPerformance[key]) {
      this.metrics.endpointPerformance[key].errors++;
    }
  }

  // Track bot execution performance
  trackBotExecution(botId, executionTime, success = true) {
    if (!this.metrics.botExecutionStats[botId]) {
      this.metrics.botExecutionStats[botId] = {
        executions: 0,
        successfulExecutions: 0,
        avgExecutionTime: 0,
        totalExecutionTime: 0,
        minExecutionTime: Infinity,
        maxExecutionTime: 0
      };
    }
    
    const stats = this.metrics.botExecutionStats[botId];
    stats.executions++;
    
    if (success) {
      stats.successfulExecutions++;
    }
    
    stats.totalExecutionTime += executionTime;
    stats.avgExecutionTime = stats.totalExecutionTime / stats.executions;
    
    if (executionTime < stats.minExecutionTime) {
      stats.minExecutionTime = executionTime;
    }
    if (executionTime > stats.maxExecutionTime) {
      stats.maxExecutionTime = executionTime;
    }
  }

  // Track game performance
  trackGamePerformance(gameId, gameType, duration) {
    if (!this.metrics.gamePerformance[gameType]) {
      this.metrics.gamePerformance[gameType] = {
        gamesPlayed: 0,
        avgDuration: 0,
        totalDuration: 0,
        minDuration: Infinity,
        maxDuration: 0
      };
    }
    
    const stats = this.metrics.gamePerformance[gameType];
    stats.gamesPlayed++;
    stats.totalDuration += duration;
    stats.avgDuration = stats.totalDuration / stats.gamesPlayed;
    
    if (duration < stats.minDuration) {
      stats.minDuration = duration;
    }
    if (duration > stats.maxDuration) {
      stats.maxDuration = duration;
    }
  }

  // Get performance metrics
  getMetrics() {
    return {
      ...this.metrics,
      responseTimeSamples: this.responseTimes.slice(-20), // Last 20 response times
      totalSamples: this.responseTimes.length,
      timestamp: new Date().toISOString()
    };
  }

  // Get endpoint performance metrics
  getEndpointMetrics() {
    return this.metrics.endpointPerformance || {};
  }

  // Log metrics for monitoring
  logMetrics() {
    const now = new Date().toISOString();
    console.log(`[${now}] Performance Metrics:`);
    console.log(`  Requests: ${this.metrics.requestCount}`);
    console.log(`  Errors: ${this.metrics.errorCount}`);
    console.log(`  Avg Response Time: ${this.metrics.avgResponseTime.toFixed(2)}ms`);
    console.log(`  Heap Used: ${(this.metrics.memoryUsage.heapUsed / 1024 / 1024).toFixed(2)} MB`);
    console.log(`  Heap Total: ${(this.metrics.memoryUsage.heapTotal / 1024 / 1024).toFixed(2)} MB`);
    console.log(`  Heap % Used: ${this.metrics.memoryUsage.percentUsed?.toFixed(2)}%`);
    
    // Log top 5 slowest endpoints
    const endpoints = Object.entries(this.metrics.endpointPerformance || {})
      .sort(([,a], [,b]) => b.avgResponseTime - a.avgResponseTime)
      .slice(0, 5);
    
    console.log('  Top 5 Slowest Endpoints:');
    for (const [endpoint, stats] of endpoints) {
      if (stats.count > 0 && stats.avgResponseTime > 0) {
        console.log(`    ${endpoint}: ${stats.avgResponseTime.toFixed(2)}ms avg (${stats.count} calls)`);
      }
    }
  }

  // Get endpoint performance statistics
  getEndpointStats() {
    const endpointStats = {};
    
    for (const [endpoint, stats] of Object.entries(this.metrics.endpointPerformance || {})) {
      if (stats.count > 0) {
        endpointStats[endpoint] = {
          ...stats,
          errorRate: stats.errors / stats.count * 100,
          successRate: (stats.count - stats.errors) / stats.count * 100
        };
      }
    }
    
    return endpointStats;
  }

  // Reset metrics
  reset() {
    this.metrics = {
      requestCount: 0,
      errorCount: 0,
      avgResponseTime: 0,
      memoryUsage: {},
      gamePerformance: {},
      botExecutionStats: {},
      activeConnections: 0
    };
    this.responseTimes = [];
  }
}

module.exports = new PerformanceMonitor();