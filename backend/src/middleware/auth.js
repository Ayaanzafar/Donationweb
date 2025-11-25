import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import { createToken, verifyToken } from '../utils/token.js';
import { store } from '../data/store.js';

export const authenticate = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header) {
    return res.status(401).json({ message: 'Missing authorization header' });
  }

  const token = header.split(' ')[1];
  try {
    const payload = verifyToken(token);
    req.user = payload;
    return next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

export const loginUser = (email, password) => {
  const user = store.users.find((u) => u.email === email);
  if (!user) return null;
  const isValid = bcrypt.compareSync(password, user.password);
  if (!isValid) return null;
  const { password: _, ...rest } = user;
  return {
    token: createToken({ id: user.id, role: user.role, email: user.email }),
    user: rest,
  };
};

export const registerUser = ({ email, password, role, name, organization }) => {
  const existing = store.users.find((u) => u.email === email);
  if (existing) {
    throw new Error('Email already registered');
  }
  const hashed = bcrypt.hashSync(password, 10);
  const newUser = {
    id: crypto.randomUUID(),
    email,
    password: hashed,
    role,
    name,
    organization,
  };
  store.users.push(newUser);
  const { password: _, ...safeUser } = newUser;
  return safeUser;
};

