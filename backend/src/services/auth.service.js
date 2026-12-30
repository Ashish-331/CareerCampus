const prisma = require('../config/prisma');
const bcrypt = require('bcrypt');
const { generateToken } = require('../utils/jwt');
const { AppError } = require('../middlewares/validate.middleware');

async function register(data) {
  const existingUser = await prisma.users.findUnique({ where: { email: data.email } });
  if (existingUser) {
    throw new AppError(409, 'An account with this email already exists', 'EMAIL_EXISTS');
  }
  const hashedPassword = await bcrypt.hash(data.password, 10);
  return prisma.users.create({
    data: {
      name: data.name,
      email: data.email,
      password: hashedPassword,
      role: 'user',
      age_band: data.age_band || 'high_school'
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      age_band: true
    }
  });
}

async function login(data) {
  const existingUser = await prisma.users.findUnique({ where: { email: data.email } });
  if (!existingUser) {
    throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }

  const isMatch = await bcrypt.compare(data.password, existingUser.password);
  if (!isMatch) {
    throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
  }

  const token = generateToken(existingUser);
  return {
    user: {
      id: existingUser.id,
      name: existingUser.name,
      email: existingUser.email,
      role: existingUser.role,
      age_band: existingUser.age_band
    },
    token
  };
}

async function adminLogin(data) {
  const existingUser = await prisma.users.findUnique({ where: { email: data.email } });
  if (!existingUser || existingUser.role !== 'admin') {
    throw new AppError(401, 'Invalid administrator credentials', 'INVALID_CREDENTIALS');
  }

  const isMatch = await bcrypt.compare(data.password, existingUser.password);
  if (!isMatch) {
    throw new AppError(401, 'Invalid administrator credentials', 'INVALID_CREDENTIALS');
  }

  const token = generateToken(existingUser);
  return {
    user: {
      id: existingUser.id,
      name: existingUser.name,
      email: existingUser.email,
      role: existingUser.role,
      age_band: existingUser.age_band
    },
    token
  };
}

async function getMe(userId) {
  const user = await prisma.users.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      age_band: true,
      created_at: true
    }
  });

  if (!user) {
    throw new AppError(404, 'User not found', 'NOT_FOUND');
  }

  return user;
}

async function updateProfile(userId, data) {
  return prisma.users.update({
    where: { id: userId },
    data: {
      name: data.name,
      ...(data.age_band ? { age_band: data.age_band } : {})
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      age_band: true,
      created_at: true
    }
  });
}

module.exports = { getMe, updateProfile, register, login, adminLogin };
