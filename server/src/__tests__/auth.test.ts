import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { setupTestDb, teardownTestDb, clearTestDb } from './testSetup.js';
import { User } from '../models/User.js';

const app = createApp();

describe('Auth API & Real MongoDB Integration Tests', () => {
  beforeAll(async () => {
    await setupTestDb();
  });

  afterAll(async () => {
    await teardownTestDb();
  });

  beforeEach(async () => {
    await clearTestDb();
    // Initialize Mongoose indexes for real E11000 testing
    await User.init();
  });

  it('successfully registers a user and stores document in real MongoMemoryServer', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Anand Sharma',
        email: 'anand@example.com',
        password: 'password123',
        timezone: 'Asia/Kolkata',
      });

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('token');
    expect(response.body.user).toHaveProperty('id');
    expect(response.body.user.email).toBe('anand@example.com');
    expect(response.body.user.timezone).toBe('Asia/Kolkata');
    expect(response.body.user).not.toHaveProperty('passwordHash');

    // Verify document actually exists in MongoDB database
    const dbUser = await User.findOne({ email: 'anand@example.com' });
    expect(dbUser).not.toBeNull();
    expect(dbUser?.name).toBe('Anand Sharma');
  });

  it('triggers real MongoDB E11000 email unique index error and converts to 409 EMAIL_EXISTS', async () => {
    // First registration
    const firstRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'User 1',
        email: 'duplicate@example.com',
        password: 'password123',
        timezone: 'Asia/Kolkata',
      });
    expect(firstRes.status).toBe(201);

    // Second registration with same email triggers MongoDB E11000
    const secondRes = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'User 2',
        email: 'duplicate@example.com',
        password: 'password123',
        timezone: 'America/New_York',
      });

    expect(secondRes.status).toBe(409);
    expect(secondRes.body).toEqual({
      error: 'EMAIL_EXISTS',
      message: 'An account with this email address already exists.',
    });
  });

  it('rejects registration with invalid IANA timezone', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123',
        timezone: 'Invalid/Timezone_123',
      });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('error', 'VALIDATION_ERROR');
    expect(response.body.message).toMatch(/timezone/i);
  });

  it('successfully logs in with valid credentials verified against real MongoDB document', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Login User',
      email: 'login@example.com',
      password: 'password123',
      timezone: 'Asia/Kolkata',
    });

    const response = await request(app).post('/api/auth/login').send({
      email: 'login@example.com',
      password: 'password123',
    });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('token');
    expect(response.body.user.email).toBe('login@example.com');
  });

  it('rejects login with incorrect password', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Login User',
      email: 'wrongpass@example.com',
      password: 'password123',
      timezone: 'Asia/Kolkata',
    });

    const response = await request(app).post('/api/auth/login').send({
      email: 'wrongpass@example.com',
      password: 'wrongpassword',
    });

    expect(response.status).toBe(401);
    expect(response.body).toHaveProperty('error', 'UNAUTHORIZED');
  });

  it('rejects accessing protected /api/auth/me without token', async () => {
    const response = await request(app).get('/api/auth/me');

    expect(response.status).toBe(401);
    expect(response.body).toHaveProperty('error', 'UNAUTHORIZED');
  });
});
