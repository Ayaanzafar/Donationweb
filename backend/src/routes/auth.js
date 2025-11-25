import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { authenticate } from '../middleware/auth.js';
import { store } from '../data/store.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'supersecret';
const USE_MONGODB = process.env.USE_MONGODB === 'true';

/**
 * UC-01: User Registration/Signup
 * POST /auth/signup
 */
router.post('/signup', async (req, res) => {
  try {
    const { email, password, role, name, phone, organizationName, location } = req.body;

    // Validation
    if (!email || !password || !role || !name) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    if (!['donor', 'charity', 'recipient', 'driver', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    if (USE_MONGODB) {
      // Check if user exists
      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        return res.status(409).json({ message: 'Email already registered' });
      }

      // Create user
      const user = await User.create({
        email: email.toLowerCase(),
        password,
        role,
        name,
        phone,
        organizationName,
        location,
      });

      // Generate token
      const token = jwt.sign(
        { id: user._id.toString(), email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      return res.status(201).json({
        token,
        user: user.toJSON(),
      });
    } else {
      // In-memory fallback
      const existingUser = store.users.find((u) => u.email === email.toLowerCase());
      if (existingUser) {
        return res.status(409).json({ message: 'Email already registered' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const user = {
        id: `user-${Date.now()}`,
        email: email.toLowerCase(),
        password: hashedPassword,
        role,
        name,
        phone,
        organizationName,
        location,
        verified: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      store.users.push(user);

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      const { password: _, ...safeUser } = user;
      return res.status(201).json({ token, user: safeUser });
    }
  } catch (error) {
    console.error('Signup error:', error);
    return res.status(500).json({ message: 'Registration failed', error: error.message });
  }
});

/**
 * UC-01: User Login
 * POST /auth/login
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    if (USE_MONGODB) {
      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const token = jwt.sign(
        { id: user._id.toString(), email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      return res.json({
        token,
        user: user.toJSON(),
      });
    } else {
      // In-memory fallback
      const user = store.users.find((u) => u.email === email.toLowerCase());
      if (!user) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      const { password: _, ...safeUser } = user;
      return res.json({ token, user: safeUser });
    }
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Login failed', error: error.message });
  }
});

/**
 * UC-02: User Logout
 * POST /auth/logout
 */
router.post('/logout', authenticate, (_req, res) => {
  // With JWT, logout is handled client-side by removing the token
  // Server can optionally maintain a blacklist for invalidated tokens
  res.json({ message: 'Logged out successfully' });
});

/**
 * Get current authenticated user
 * GET /auth/me
 */
router.get('/me', authenticate, async (req, res) => {
  try {
    if (USE_MONGODB) {
      const user = await User.findById(req.user.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      return res.json(user.toJSON());
    } else {
      const user = store.users.find((u) => u.id === req.user.id);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      const { password, ...safeUser } = user;
      return res.json(safeUser);
    }
  } catch (error) {
    console.error('Get user error:', error);
    return res.status(500).json({ message: 'Failed to fetch user' });
  }
});

/**
 * Password reset request (placeholder)
 * POST /auth/reset-password
 */
router.post('/reset-password', async (req, res) => {
  const { email } = req.body;
  
  if (!email) {
    return res.status(400).json({ message: 'Email required' });
  }

  // TODO: Implement email sending logic
  // For now, just acknowledge the request
  res.json({ 
    message: 'If an account exists with this email, a password reset link has been sent.',
  });
});

export default router;

