import {createAsyncThunk,createSlice} from '@reduxjs/toolkit';
import api from '../api';
export const fetchProducts=createAsyncThunk('products/fetch',async(filters={})=>{
 const params={};if(filters.search)params.search=filters.search;if(filters.category)params.category=filters.category;
 const {data}=await api.get('/products',{params});return data;
});
const slice=createSlice({name:'products',initialState:{items:[],status:'idle',error:null},reducers:{},extraReducers:b=>{
 b.addCase(fetchProducts.pending,s=>{s.status='loading';s.error=null})
 .addCase(fetchProducts.fulfilled,(s,a)=>{s.status='succeeded';s.items=a.payload})
 .addCase(fetchProducts.rejected,(s,a)=>{s.status='failed';s.error=a.error.message});
}});
export default slice.reducer;
