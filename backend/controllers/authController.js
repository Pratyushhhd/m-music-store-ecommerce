import bcrypt from 'bcryptjs';
import { query } from '../config/db.js';
import { generateAccessToken, generateRefreshToken } from '../utils/generateToken.js';
import { v4 as uuidv4 } from 'uuid';

export const register = async (req, res) => {
  const { email, password, firstName, lastName, phone } = req.body;

  const userExists = await query('SELECT id FROM users WHERE email = $1', [email]);
  if (userExists.rows.length > 0) {
    return res.status(400).json({ message: 'User already exists' });
  }

  const salt = await bcrypt.genSalt(12);
  const passwordHash = await bcrypt.hash(password, salt);

  const result = await query(
    'INSERT INTO users (email, password_hash, first_name, last_name, phone) VALUES ($1, $2, $3, $4, $5) RETURNING id, email, first_name, last_name, role',
    [email, passwordHash, firstName, lastName, phone]
  );

  const user = result.rows[0];
  const accessToken = generateAccessToken(user.id);
  const refreshToken = generateRefreshToken(user.id);

  res.status(201).json({
    user: { id: user.id, email: user.email, firstName: user.first_name, lastName: user.last_name, role: user.role },
    accessToken,
    refreshToken,
  });
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  const result = await query(
    'SELECT id, email, password_hash, first_name, last_name, role, is_active FROM users WHERE email = $1',
    [email]
  );

  if (result.rows.length === 0) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const user = result.rows[0];
  if (!user.is_active) return res.status(401).json({ message: 'Account deactivated' });

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

  const accessToken = generateAccessToken(user.id);
  const refreshToken = generateRefreshToken(user.id);

  await query(
    "INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1, $2, NOW() + INTERVAL '7 days')",
    [user.id, refreshToken]
  );

  res.cookie('jwt', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.json({
    user: { id: user.id, email: user.email, firstName: user.first_name, lastName: user.last_name, role: user.role },
    accessToken,
  });
};

export const refresh = async (req, res) => {
  const refreshToken = req.cookies.jwt || req.body.refreshToken;
  if (!refreshToken) return res.status(401).json({ message: 'No refresh token' });

  const tokenResult = await query(
    'SELECT user_id FROM refresh_tokens WHERE token = $1 AND expires_at > NOW()',
    [refreshToken]
  );

  if (tokenResult.rows.length === 0) {
    return res.status(401).json({ message: 'Invalid refresh token' });
  }

  const userId = tokenResult.rows[0].user_id;
  const accessToken = generateAccessToken(userId);
  res.json({ accessToken });
};

export const logout = async (req, res) => {
  const refreshToken = req.cookies.jwt;
  if (refreshToken) {
    await query('DELETE FROM refresh_tokens WHERE token = $1', [refreshToken]);
  }
  res.clearCookie('jwt');
  res.json({ message: 'Logged out successfully' });
};

export const getMe = async (req, res) => {
  res.json({
    id: req.user.id,
    email: req.user.email,
    firstName: req.user.first_name,
    lastName: req.user.last_name,
    role: req.user.role,
  });
};
