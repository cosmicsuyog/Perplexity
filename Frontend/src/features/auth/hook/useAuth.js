import { useDispatch } from "react-redux";
import {register ,login ,getMe, logout, resendVerification} from "../service/auth.api"
import {setUser,setLoading,setError,setIsUnverified} from "../auth.slice"


export function useAuth(){


    const dispatch = useDispatch()

    async function handleRegister({email,username,password}){
        try{
            dispatch(setLoading(true))
            const data = await register({email,password,username})
            return data; // Return data for the component to show success message
        }catch(error){
            const message = error.response?.data?.message || "Registration failed";
            dispatch(setError(message));
            throw error; // Re-throw for component to handle
        }finally {
            dispatch(setLoading(false))
        }
    }


    async function handleLogin({email,password}){
        console.log("handleLogin payload:", { email, password });
        try{
            dispatch(setLoading(true))
            const data = await login({email,password})
            dispatch(setUser(data.user))
            dispatch(setError(null));
            dispatch(setIsUnverified(false)); // Reset on success
        }catch(error){
            const message = error.response?.data?.message || "Login failed";
            const isUnverified = error.response?.data?.isUnverified || false;
            dispatch(setError(message));
            dispatch(setIsUnverified(isUnverified));
            throw error; // Re-throw for component to handle
        }finally {
            dispatch(setLoading(false))
        }
    }


    async function handleGetMe(){
        try{
            dispatch(setLoading(true))
            const data = await getMe()
            dispatch(setUser(data.user))
        }catch(err){
            // Silence 401 error as it is expected when the user is not logged in
            if(err.response?.status !== 401) {
                dispatch(setError(err.response?.data?.message || "Failed to fetch user data"))
            }
        }finally {
            dispatch(setLoading(false))
        }
    }

    async function handleLogout(){
        try{
            dispatch(setLoading(true))
            const data = await logout()
            dispatch(setUser(null))
        }catch(err){
            dispatch(setUser(null))
            dispatch(setError(err.response?.data?.message || "Failed to logout"))
        }finally {
            dispatch(setLoading(false))
        }
    }

    async function handleResendVerification({ email }) {
        try {
            dispatch(setLoading(true));
            const data = await resendVerification({ email });
            return data;
        } catch (error) {
            const message = error.response?.data?.message || "Failed to resend verification";
            dispatch(setError(message));
            throw error;
        } finally {
            dispatch(setLoading(false));
        }
    }


    return {
        handleRegister,
        handleLogin,
        handleGetMe,
        handleLogout,
        handleResendVerification
    }
}