import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from '../app.js';
import { setupTestDb, teardownTestDb, clearTestDb } from './testSetup.js';
import { User } from '../models/User.js';
import { Habit } from '../models/Habit.js';
import { CheckIn } from '../models/CheckIn.js';
import { generateToken } from '../utils/jwt.js';

const app = createApp();

describe('Check-In API & Real MongoDB Index Verification', () => {
  beforeAll(async () => {
    await setupTestDb();
  });

  afterAll(async () => {
    await teardownTestDb();
  });

  beforeEach(async () => {
    await clearTestDb();
    // Ensure Mongoose builds compound unique index { habitId: 1, localDate: 1 } in real MongoDB instance
    await CheckIn.init();
    await Habit.init();
    await User.init();
  });

  it('verifies real MongoDB compound unique index { habitId: 1, localDate: 1 } triggers E11000 and converts to 409 DUPLICATE_CHECKIN', async () => {
    // 1. Create real test user in MongoMemoryServer
    const user = await User.create({
      name: 'Anand',
      email: 'anand@example.com',
      passwordHash: 'hashedpassword123',
      timezone: 'Asia/Kolkata',
    });

    // 2. Create real test habit in MongoMemoryServer
    const habit = await Habit.create({
      userId: user._id,
      name: 'Study Java',
    });

    const token = generateToken({ userId: user._id.toString() });
    const localDate = '2026-08-25';

    // 3. First check-in succeeds and inserts document into MongoDB
    const firstRes = await request(app)
      .post(`/api/habits/${habit._id}/check-ins`)
      .set('Authorization', `Bearer ${token}`)
      .send({ date: localDate });

    expect(firstRes.status).toBe(201);
    expect(firstRes.body.checkIn.localDate).toBe(localDate);

    // Verify document actually exists in real MongoDB
    const checkInInDb = await CheckIn.findOne({ habitId: habit._id, localDate });
    expect(checkInInDb).not.toBeNull();

    // 4. Attempt direct Mongoose insert to verify raw MongoDB E11000 error
    let rawMongoError: any = null;
    try {
      await CheckIn.create({ habitId: habit._id, localDate });
    } catch (err: any) {
      rawMongoError = err;
    }
    expect(rawMongoError).not.toBeNull();
    expect(rawMongoError.name).toBe('MongoServerError');
    expect(rawMongoError.code).toBe(11000); // Verify exact E11000 MongoDB duplicate code

    // 5. Attempt second check-in via Express API endpoint for same habit and localDate
    const secondRes = await request(app)
      .post(`/api/habits/${habit._id}/check-ins`)
      .set('Authorization', `Bearer ${token}`)
      .send({ date: localDate });

    // 6. Verify Express middleware cleanly converts E11000 to HTTP 409 DUPLICATE_CHECKIN
    expect(secondRes.status).toBe(409);
    expect(secondRes.body).toEqual({
      error: 'DUPLICATE_CHECKIN',
      message: 'This habit already has a check-in for this local day.',
    });
  });

  it('rejects future local date check-in with 400 FUTURE_DATE', async () => {
    const user = await User.create({
      name: 'User A',
      email: 'usera@example.com',
      passwordHash: 'hashedpwd',
      timezone: 'Asia/Kolkata',
    });

    const habit = await Habit.create({
      userId: user._id,
      name: 'Exercise',
    });

    const token = generateToken({ userId: user._id.toString() });

    const tomorrowYear = new Date().getFullYear() + 1;
    const futureDate = `${tomorrowYear}-01-01`;

    const response = await request(app)
      .post(`/api/habits/${habit._id}/check-ins`)
      .set('Authorization', `Bearer ${token}`)
      .send({ date: futureDate });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: 'FUTURE_DATE',
      message: 'You cannot check in for a future local date.',
    });
  });

  it('prevents cross-user authorization: User A cannot check in to User B habit in real MongoDB', async () => {
    const userA = await User.create({
      name: 'User A',
      email: 'usera@example.com',
      passwordHash: 'hashedpwd',
      timezone: 'Asia/Kolkata',
    });

    const userB = await User.create({
      name: 'User B',
      email: 'userb@example.com',
      passwordHash: 'hashedpwd',
      timezone: 'America/New_York',
    });

    const habitB = await Habit.create({
      userId: userB._id,
      name: 'Habit of User B',
    });

    const tokenA = generateToken({ userId: userA._id.toString() });

    const response = await request(app)
      .post(`/api/habits/${habitB._id}/check-ins`)
      .set('Authorization', `Bearer ${tokenA}`)
      .send({ date: '2026-08-20' });

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      error: 'HABIT_NOT_FOUND',
      message: 'Habit not found or access denied',
    });
  });
});
