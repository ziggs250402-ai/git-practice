const API='/api';
export async function api(url,opts={}){const token=localStorage.getItem('tm-token');const res=await fetch(`${API}${url}`,{...opts,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`} :{}),...opts.headers}});const data=await res.json().catch(()=>({}));if(!res.ok)throw new Error(data.error||'Có lỗi xảy ra.');return data;}
