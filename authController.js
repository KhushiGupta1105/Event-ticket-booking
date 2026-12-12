import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../config/db.js";

export async function register(req, res) {
  const { name, email, password } = req.body;
  if (!name?.trim() || !email?.trim() || !password || password.length < 6)
    return res.status(400).json({ message: "Name, valid email and password (minimum 6 characters) are required" });

  const [existing] = await pool.execute("SELECT id FROM users WHERE email = ?", [email.toLowerCase()]);
  if (existing.length) return res.status(409).json({ message: "Email is already registered" });

  const hash = await bcrypt.hash(password, 10);
  const [result] = await pool.execute(
    "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'user')",
    [name.trim(), email.toLowerCase(), hash]
  );
  res.status(201).json({ message: "Registration successful", user: { id: result.insertId, name, email, role: "user" } });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const [rows] = await pool.execute("SELECT * FROM users WHERE email = ?", [(email || "").toLowerCase()]);
  if (!rows.length || !(await bcrypt.compare(password || "", rows[0].password_hash)))
    return res.status(401).json({ message: "Invalid email or password" });

  const user = rows[0];
  const token = jwt.sign({ id: user.id, name: user.name, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1d" });
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
}
