import { Router } from 'express';
import { pool } from '../db.js';
import { auth } from '../middleware/auth.js';
const router=Router();router.use(auth);
router.get('/',async(req,res)=>{
 try{const r=await pool.query(`SELECT o.id,o.total,o.status,o.payment_status,o.created_at,
 COALESCE(json_agg(json_build_object('name',oi.product_name,'price',oi.unit_price,'quantity',oi.quantity)) FILTER(WHERE oi.id IS NOT NULL),'[]') AS items
 FROM orders o LEFT JOIN order_items oi ON oi.order_id=o.id WHERE o.user_id=$1
 GROUP BY o.id ORDER BY o.created_at DESC`,[req.user.id]);res.json(r.rows);}
 catch(e){console.error(e);res.status(500).json({message:'Could not load orders.'});}
});
router.post('/checkout',async(req,res)=>{
 const client=await pool.connect();
 try{
  await client.query('BEGIN');
  const cart=await client.query(`SELECT ci.product_id,ci.quantity,p.name,p.price,p.stock FROM carts c JOIN cart_items ci ON ci.cart_id=c.id JOIN products p ON p.id=ci.product_id WHERE c.user_id=$1 FOR UPDATE OF p`,[req.user.id]);
  if(!cart.rowCount){await client.query('ROLLBACK');return res.status(400).json({message:'Your cart is empty.'});}
  for(const item of cart.rows) if(item.stock<item.quantity){throw new Error(`Insufficient stock for ${item.name}.`);}
  const total=cart.rows.reduce((s,i)=>s+Number(i.price)*i.quantity,0);
  const order=(await client.query(`INSERT INTO orders(user_id,total,payment_method,payment_status,status) VALUES($1,$2,'mock','paid','confirmed') RETURNING *`,[req.user.id,total])).rows[0];
  for(const item of cart.rows){
   await client.query('INSERT INTO order_items(order_id,product_id,product_name,unit_price,quantity) VALUES($1,$2,$3,$4,$5)',[order.id,item.product_id,item.name,item.price,item.quantity]);
   await client.query('UPDATE products SET stock=stock-$1 WHERE id=$2',[item.quantity,item.product_id]);
  }
  await client.query('DELETE FROM cart_items WHERE cart_id=(SELECT id FROM carts WHERE user_id=$1)',[req.user.id]);
  await client.query('COMMIT');res.status(201).json({message:'Order confirmed. Mock payment successful.',order});
 }catch(e){await client.query('ROLLBACK');res.status(400).json({message:e.message||'Checkout failed.'});}
 finally{client.release();}
});
export default router;
