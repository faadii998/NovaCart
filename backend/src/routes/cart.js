import { Router } from 'express';
import { pool } from '../db.js';
import { auth } from '../middleware/auth.js';
const router=Router(); router.use(auth);
async function getCart(userId){
 const c=await pool.query('INSERT INTO carts(user_id) VALUES($1) ON CONFLICT(user_id) DO UPDATE SET updated_at=CURRENT_TIMESTAMP RETURNING id',[userId]);
 return c.rows[0].id;
}
router.get('/',async(req,res)=>{
 try{const id=await getCart(req.user.id);
 const r=await pool.query(`SELECT p.id,p.name,p.price,p.image_url,p.stock,c.name AS category,ci.quantity
 FROM cart_items ci JOIN products p ON p.id=ci.product_id LEFT JOIN categories c ON c.id=p.category_id WHERE ci.cart_id=$1 ORDER BY ci.id`,[id]);
 res.json(r.rows);}catch(e){console.error(e);res.status(500).json({message:'Could not load cart.'});}
});
router.post('/',async(req,res)=>{
 try{const {productId,quantity=1}=req.body; const qty=Math.max(1,Math.min(99,Number(quantity)||1));
 const p=await pool.query('SELECT id,stock FROM products WHERE id=$1',[productId]);
 if(!p.rowCount)return res.status(404).json({message:'Product not found.'});
 if(p.rows[0].stock<qty)return res.status(400).json({message:'Not enough stock available.'});
 const id=await getCart(req.user.id);
 await pool.query(`INSERT INTO cart_items(cart_id,product_id,quantity) VALUES($1,$2,$3)
 ON CONFLICT(cart_id,product_id) DO UPDATE SET quantity=LEAST(cart_items.quantity+EXCLUDED.quantity,99)`,[id,productId,qty]);
 res.status(201).json({message:'Added to cart.'});
 }catch(e){console.error(e);res.status(500).json({message:'Could not update cart.'});}
});
router.patch('/:productId',async(req,res)=>{
 try{const id=await getCart(req.user.id),qty=Number(req.body.quantity);
 if(!Number.isInteger(qty)||qty<1||qty>99)return res.status(400).json({message:'Quantity must be between 1 and 99.'});
 await pool.query('UPDATE cart_items SET quantity=$1 WHERE cart_id=$2 AND product_id=$3',[qty,id,req.params.productId]);
 res.json({message:'Quantity updated.'});}catch(e){res.status(500).json({message:'Could not update quantity.'});}
});
router.delete('/:productId',async(req,res)=>{
 try{const id=await getCart(req.user.id);await pool.query('DELETE FROM cart_items WHERE cart_id=$1 AND product_id=$2',[id,req.params.productId]);res.json({message:'Item removed.'});}
 catch(e){res.status(500).json({message:'Could not remove item.'});}
});
export default router;
