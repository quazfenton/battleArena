// backend/repositories/BaseRepository.js
const db = require('../db/connection');

class BaseRepository {
  constructor(tableName, modelName) {
    this.tableName = tableName;
    this.modelName = modelName;
  }

  // Find record by ID
  async findById(id) {
    const query = `SELECT * FROM ${this.tableName} WHERE id = $1`;
    const result = await db.query(query, [id]);
    return result.rows[0] || null;
  }

  // Find all records with optional filtering
  async findAll(filters = {}, options = {}) {
    let query = `SELECT * FROM ${this.tableName}`;
    const params = [];
    const conditions = [];

    // Add filters as WHERE conditions
    Object.keys(filters).forEach((key, index) => {
      conditions.push(`${key} = $${index + 1}`);
      params.push(filters[key]);
    });

    if (conditions.length > 0) {
      query += ` WHERE ${conditions.join(' AND ')}`;
    }

    // Add ordering if specified
    if (options.orderBy) {
      query += ` ORDER BY ${options.orderBy}`;
      if (options.orderDirection) {
        query += ` ${options.orderDirection}`;
      }
    }

    // Add limit if specified
    if (options.limit) {
      query += ` LIMIT $${params.length + 1}`;
      params.push(options.limit);
    }

    const result = await db.query(query, params);
    return result.rows;
  }

  // Create a new record
  async create(data) {
    const columns = Object.keys(data);
    const values = Object.values(data);
    
    if (columns.length === 0) {
      throw new Error('No data provided for creation');
    }

    const placeholders = columns.map((_, index) => `$${index + 1}`).join(', ');
    const columnsStr = columns.join(', ');

    const query = `
      INSERT INTO ${this.tableName} (${columnsStr})
      VALUES (${placeholders})
      RETURNING *
    `;

    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Update a record by ID
  async update(id, data) {
    const columns = Object.keys(data);
    const values = Object.values(data);
    
    if (columns.length === 0) {
      throw new Error('No data provided for update');
    }

    const setClause = columns.map((col, index) => `${col} = $${index + 1}`).join(', ');
    const query = `
      UPDATE ${this.tableName}
      SET ${setClause}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${columns.length + 1}
      RETURNING *
    `;

    const result = await db.query(query, [...values, id]);
    return result.rows[0] || null;
  }

  // Delete a record by ID
  async delete(id) {
    const query = `DELETE FROM ${this.tableName} WHERE id = $1 RETURNING *`;
    const result = await db.query(query, [id]);
    return result.rows[0] || null;
  }

  // Find records with custom WHERE clause
  async findByWhere(whereClause, params = []) {
    const query = `SELECT * FROM ${this.tableName} WHERE ${whereClause}`;
    const result = await db.query(query, params);
    return result.rows;
  }
}

module.exports = BaseRepository;