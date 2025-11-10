const userRepository = require('../repositories/UserRepository');
const { hashPassword } = require('../utils/auth');

class User {
  constructor(data) {
    this.id = data.id;
    this.email = data.email;
    this.username = data.username;
    this.passwordHash = data.password_hash;
    this.createdAt = data.created_at;
    this.updatedAt = data.updated_at;
    this.lastLogin = data.last_login;
  }

  // Create a new user
  static async create(userData) {
    const { email, username, password } = userData;
    
    // Hash the password
    const passwordHash = await hashPassword(password);
    
    const userRecord = await userRepository.create({
      email,
      username,
      password_hash: passwordHash
    });
    
    return new User(userRecord);
  }

  // Find user by ID
  static async findById(id) {
    const userRecord = await userRepository.findById(id);
    return userRecord ? new User(userRecord) : null;
  }

  // Find user by email
  static async findByEmail(email) {
    const userRecord = await userRepository.findByEmail(email);
    return userRecord ? new User(userRecord) : null;
  }

  // Find user by username
  static async findByUsername(username) {
    const userRecord = await userRepository.findByUsername(username);
    return userRecord ? new User(userRecord) : null;
  }

  // Update user's last login
  async updateLastLogin() {
    const userRecord = await userRepository.updateLastLogin(this.id);
    if (userRecord) {
      Object.assign(this, userRecord);
    }
    return this;
  }

  // Update user profile
  async updateProfile(updates) {
    const userRecord = await userRepository.updateProfile(this.id, updates);
    if (userRecord) {
      return new User(userRecord);
    }
    return null;
  }
}

module.exports = User;