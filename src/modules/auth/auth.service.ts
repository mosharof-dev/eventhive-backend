import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import config from "../../config";
import { pool } from "../../db";
import type { UserRole } from "../../types/express";
import { AppError } from "../../utils/AppError";
import type { LoginInput, SignupInput } from "./auth.validation";

interface UserRow {
  id: number;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  created_at: Date;
  updated_at: Date;
}

const SALT_ROUNDS = 10;

const signup = async (payload: SignupInput) => {
  const { name, email, password, role } = payload;

  // 1. Check if email is already registered
  const existingUser = await pool.query(
    "SELECT id FROM users WHERE email = $1",
    [email]
  );

  if (existingUser.rows.length > 0) {
    throw new AppError(409, "Email is already registered");
  }

  // 2. Hash password with bcrypt (salt rounds: 10)
  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  // 3. Insert new user and return public fields only (never password)
  const result = await pool.query<Omit<UserRow, "password">>(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, hashedPassword, role]
  );

  return result.rows[0];
};

const login = async (payload: LoginInput) => {
  const { email, password } = payload;

  // 1. Find user by email
  const result = await pool.query<UserRow>(
    "SELECT id, name, email, password, role FROM users WHERE email = $1",
    [email]
  );

  const user = result.rows[0];

  // Use the exact same 401 message for both invalid email and wrong password
  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  // 2. Compare password with stored hash
  const isPasswordMatch = await bcrypt.compare(password, user.password);

  if (!isPasswordMatch) {
    throw new AppError(401, "Invalid email or password");
  }

  // 3. Generate JWT token with payload { id, role }
  const token = jwt.sign(
    { id: user.id, role: user.role },
    config.jwt_secret,
    { expiresIn: config.jwt_expires_in as jwt.SignOptions["expiresIn"] }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = {
  signup,
  login,
};
