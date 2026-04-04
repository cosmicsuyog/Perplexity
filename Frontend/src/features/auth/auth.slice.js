import { createSlice } from "@reduxjs/toolkit";


const authSlice = createSlice({
    name:"auth",
    initialState:{
        user:null,
        loading:true,
        error:null,
        isUnverified:false,
    },

    reducers:{
         setUser:(state,action) =>{
            state.user = action.payload
         },
         setLoading:(state,action) =>{
            state.loading = action.payload
            },
         setError:(state,action) =>{
            state.error = action.payload
         },
         setIsUnverified:(state,action) =>{
            state.isUnverified = action.payload
         }
    }
})

export const {setUser,setLoading,setError,setIsUnverified} = authSlice.actions;
export default authSlice.reducer;