import {configureStore} from '@reduxjs/toolkit';
import counterReducer from './counterSlice';
import productsReducer from './productsSlice';
import cartReducer from './cartSlice';
export const store=configureStore({reducer:{counter:counterReducer,products:productsReducer,cart:cartReducer}});
