import axios from 'axios'

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:3000",
    withCredentials: true,
})

export async function register({email,username,password}){
    const response = await api.post("/api/auth/register",{email,password,username})
    return response.data;
}

export async function login({email,password}){
    const response = await api.post("/api/auth/login",{email,password})

    return response.data;
}

export async function getMe(){
    const response = await api.get("/api/auth/get-me")
    return response.data;
}

export async function logout(){
    const response = await api.post("/api/auth/logout")
    return response.data;
}

export async function resendVerification({ email }) {
    const response = await api.post("/api/auth/resend-verification", { email });
    return response.data;
}   