import jwt from 'jsonwebtoken';

const DEFAULT_EXPIRY = '2h';

export const createToken = (payload, expiresIn = DEFAULT_EXPIRY) => {
  const secret = process.env.JWT_SECRET || 'dev-secret';
  return jwt.sign(payload, secret, { expiresIn });
};

export const verifyToken = (token) => {
  const secret = process.env.JWT_SECRET || 'dev-secret';
  return jwt.verify(token, secret);
};

