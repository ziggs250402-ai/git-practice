import { useEffect, useState } from 'react';

const API = '/api';

export function useAuth(){const [user,setUser]=useState(null);const [ready,setReady]=useState(false);useEffect(()=>{const token=localStorage.getItem('tm-token');if(!token){setReady(true);return;}fetch(`${API}/auth/me`,{headers:{Authorization:`Bearer ${token}`}}).then(r=>r.ok?r.json():null).then(v=>{setUser(v);if(!v)localStorage.removeItem('tm-token');}).catch(()=>{}).finally(()=>setReady(true));},[]);return {user,setUser,ready};}
