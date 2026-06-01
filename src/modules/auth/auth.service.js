const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../../config/env');
const authRepository = require('./auth.repository');

const BCRYPT_ROUNDS = 10;

function mapUser(user) {
  return {
    id: String(user.id),
    email: user.email,
    displayName: user.displayName,
  };
}

function signToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

async function register({ email, password, displayName }) {
  const existing = await authRepository.findByEmail(email);
  if (existing) {
    const err = new Error('Bu e-posta zaten kayitli');
    err.statusCode = 409;
    throw err;
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const user = await authRepository.createUser({ email, passwordHash, displayName });
  const token = signToken(user);

  return {
    user: mapUser(user),
    token,
  };
}

async function login({ email, password }) {
  const user = await authRepository.findByEmail(email);
  if (!user) {
    const err = new Error('Hatali e-posta veya sifre');
    err.statusCode = 401;
    throw err;
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    const err = new Error('Hatali e-posta veya sifre');
    err.statusCode = 401;
    throw err;
  }

  const token = signToken(user);

  return {
    user: mapUser(user),
    token,
  };
}

module.exports = {
  register,
  login,
};
