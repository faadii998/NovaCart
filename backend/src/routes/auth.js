import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool } from '../db.js';
const router = Router();
router.post('/register', async (req,res) => {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !email?.trim() || !password || password.length < 6)
      return res.status(400).json({message:'Name, email and a password of at least 6 characters are required.'});
    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3) RETURNING id,name,email',
      [name.trim(), email.toLowerCase().trim(), hash]);
    const user = result.rows[0];
    const token = jwt.sign({id:user.id,email:user.email}, process.env.JWT_SECRET, {expiresIn:'7d'});
    res.status(201).json({user,token});
  } catch(e) {
    if(e.code === '23505') return res.status(409).json({message:'This email is already registered.'});
    console.error(e); res.status(500).json({message:'Could not create account.'});
  }
});
router.post('/login', async (req,res) => {
  try {
    const {email,password} = req.body;
    const result = await pool.query('SELECT * FROM users WHERE email=$1',[String(email||'').toLowerCase().trim()]);
    const user = result.rows[0];
    if(!user || !(await bcrypt.compare(password||'',user.password_hash)))
      return res.status(401).json({message:'Invalid email or password.'});
    const token = jwt.sign({id:user.id,email:user.email},process.env.JWT_SECRET,{expiresIn:'7d'});
    res.json({user:{id:user.id,name:user.name,email:user.email},token});
  } catch(e) { console.error(e); res.status(500).json({message:'Login failed.'}); }
});
export default router;
