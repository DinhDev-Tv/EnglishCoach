import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { createUser, findUserById, findUserByIdentifier } from '../db/queries.js';
import { requireAuth, signToken } from '../middleware/auth.js';

const router = Router();

const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Tên đăng nhập tối thiểu 3 ký tự')
    .max(40)
    .regex(/^[a-zA-Z0-9_.-]+$/, 'Tên đăng nhập chỉ gồm chữ, số và _ . -'),
  email: z.string().trim().email('Email không hợp lệ').max(160),
  displayName: z.string().trim().min(2, 'Tên hiển thị tối thiểu 2 ký tự').max(120),
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự').max(120),
  dailyGoalMinutes: z.number().int().min(5).max(240).optional()
});

const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'Vui lòng nhập tên đăng nhập hoặc email'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu')
});

router.post('/register', async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Dữ liệu không hợp lệ' });
    }

    const { username, email, displayName, password, dailyGoalMinutes } = parsed.data;

    const existingUsername = await findUserByIdentifier(username);
    if (existingUsername) {
      return res.status(409).json({ error: 'Tên đăng nhập đã tồn tại.' });
    }
    const existingEmail = await findUserByIdentifier(email);
    if (existingEmail) {
      return res.status(409).json({ error: 'Email đã được sử dụng.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await createUser({
      username,
      email,
      displayName,
      passwordHash,
      dailyGoalMinutes: dailyGoalMinutes ?? 25
    });

    const token = signToken(user);
    return res.status(201).json({ token, user });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.issues[0]?.message || 'Thông tin đăng nhập không hợp lệ' });
    }

    const { identifier, password } = parsed.data;
    const row = await findUserByIdentifier(identifier);
    if (!row) {
      return res.status(401).json({ error: 'Sai tên đăng nhập hoặc mật khẩu.' });
    }

    const ok = await bcrypt.compare(password, row.PasswordHash);
    if (!ok) {
      return res.status(401).json({ error: 'Sai tên đăng nhập hoặc mật khẩu.' });
    }

    const user = {
      id: row.Id,
      username: row.Username,
      email: row.Email,
      displayName: row.DisplayName,
      dailyGoalMinutes: row.DailyGoalMinutes,
      createdAt: row.CreatedAt
    };
    const token = signToken(user);
    return res.json({ token, user });
  } catch (err) {
    return next(err);
  }
});

router.post('/logout', (_req, res) => {
  return res.json({ ok: true });
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'Không tìm thấy người dùng.' });
    }
    return res.json({ user });
  } catch (err) {
    return next(err);
  }
});

export default router;
