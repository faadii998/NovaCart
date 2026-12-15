import { Router } from 'express';
import { pool } from '../db.js';
const router = Router();
router.get('/', async (req,res) => {
  try {
    const {search='',category=''} = req.query;
    const values=[]; let where=[];
    if(search){values.push(`%${search}%`); where.push(`(p.name ILIKE $${values.length} OR p.description ILIKE $${values.length})`);}
    if(category){values.push(category); where.push(`c.name=$${values.length}`);}
    const sql=`SELECT p.id,p.name,p.description,p.price,p.image_url,p.stock,p.category_id,c.name AS category
      FROM products p LEFT JOIN categories c ON c.id=p.category_id
      ${where.length?'WHERE '+where.join(' AND '):''} ORDER BY p.id DESC`;
    const result=await pool.query(sql,values); res.json(result.rows);
  } catch(e){console.error(e);res.status(500).json({message:'Could not load products.'});}
});
router.get('/categories',async(req,res)=>{
  try{const r=await pool.query('SELECT id,name FROM categories ORDER BY name');res.json(r.rows);}
  catch(e){res.status(500).json({message:'Could not load categories.'});}
});
export default router;
