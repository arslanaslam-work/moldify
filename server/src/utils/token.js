import jwt from 'jsonwebtoken';
import config from '../config/env.js';

// v = the user's tokenVersion; a password change makes every older token invalid
export const generateToken = (user) =>
  jwt.sign({ id: user._id, v: user.tokenVersion || 0 }, config.jwt.secret, { expiresIn: config.jwt.expiresIn, algorithm: 'HS256' });

export const verifyToken = (token) => jwt.verify(token, config.jwt.secret, { algorithms: ['HS256'] });
