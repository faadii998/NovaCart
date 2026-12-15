import React,{Suspense,lazy,useEffect}from'react';
import{Routes,Route,Link,Navigate,useLocation,useNavigate}from'react-router-dom';
import{useDispatch,useSelector}from'react-redux';
import{ShoppingBag,User,LogOut,Menu,X,ArrowRight,Package,ShieldCheck,Truck,Headphones}from'lucide-react';
import{loadCart}from'./store/cartSlice';
import Home from'./pages/Home';import Products from'./pages/Products';import Dashboard from'./pages/Dashboard';import Cart from'./pages/Cart';import Orders from'./pages/Orders';import Login from'./pages/Login';
const About=lazy(()=>import('./pages/About'));
export function PrivateRoute({children}){return localStorage.getItem('novacart_token')?<>{children}</>:<Navigate to="/login" replace/>}
export function Header(){
 const dispatch=useDispatch(),items=useSelector(s=>s.cart.items);const [open,setOpen]=React.useState(false);
 const user=JSON.parse(localStorage.getItem('novacart_user')||'null');
 useEffect(()=>{if(user)dispatch(loadCart());},[]);
 const logout=()=>{localStorage.removeItem('novacart_token');localStorage.removeItem('novacart_user');window.location.href='/';};
 return <header className="header"><div className="nav wrap"><Link to="/" className="brand"><span className="brand-mark">N</span> nova<span>cart.</span></Link>
 <button className="mobile-toggle" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
 <nav className={open?'nav-links open':'nav-links'}><Link to="/products">Shop</Link><Link to="/about">About</Link>{user&&<><Link to="/dashboard">Dashboard</Link><Link to="/orders">Orders</Link></>}</nav>
 <div className="nav-actions"><Link className="icon-link" to="/cart"><ShoppingBag size={20}/><span className="cart-count">{items.reduce((a,i)=>a+i.quantity,0)}</span></Link>{user?<><span className="welcome">Hi, {user.name.split(' ')[0]}</span><button className="logout" onClick={logout}><LogOut size={17}/></button></>:<Link className="login-link" to="/login"><User size={17}/> Sign in</Link>}</div></div></header>
}
function Footer(){return <footer className="footer"><div className="wrap footer-inner"><div><Link to="/" className="brand footer-brand">nova<span>cart.</span></Link><p>Good finds. Better everyday.</p></div><div className="footer-note">© {new Date().getFullYear()} NovaCart. Built for Web Engineering.</div></div></footer>}
export default function App(){const loc=useLocation();useEffect(()=>{window.scrollTo(0,0)},[loc.pathname]);return <><Header/><Suspense fallback={<main className="wrap loading">Loading page…</main>}><Routes><Route path="/" element={<Home/>}/><Route path="/about" element={<About/>}/><Route path="/products" element={<Products/>}/><Route path="/login" element={<Login/>}/><Route path="/dashboard" element={<PrivateRoute><Dashboard/></PrivateRoute>}/><Route path="/cart" element={<PrivateRoute><Cart/></PrivateRoute>}/><Route path="/orders" element={<PrivateRoute><Orders/></PrivateRoute>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes></Suspense><Footer/></>}
