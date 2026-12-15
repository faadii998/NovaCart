import {createAsyncThunk,createSlice} from '@reduxjs/toolkit';
import api from '../api';
export const loadCart=createAsyncThunk('cart/load',async()=> (await api.get('/cart')).data);
export const addCartItem=createAsyncThunk('cart/add',async({productId,quantity})=>{await api.post('/cart',{productId,quantity});return (await api.get('/cart')).data;});
export const updateCartItem=createAsyncThunk('cart/update',async({productId,quantity})=>{await api.patch(`/cart/${productId}`,{quantity});return (await api.get('/cart')).data;});
export const removeCartItem=createAsyncThunk('cart/remove',async(productId)=>{await api.delete(`/cart/${productId}`);return (await api.get('/cart')).data;});
const slice=createSlice({name:'cart',initialState:{items:[],status:'idle'},reducers:{clearCart:(s)=>{s.items=[]}},extraReducers:b=>{
 [loadCart,addCartItem,updateCartItem,removeCartItem].forEach(th=>b.addCase(th.fulfilled,(s,a)=>{s.items=a.payload;s.status='ready'}).addCase(th.pending,s=>{s.status='loading'}));
}});
export const {clearCart}=slice.actions;export default slice.reducer;
