import {apiRequest} from './api.js';
import {CART_KEY} from './carrito.js';
const KEY='negocioapp-auth-session-v2';
export function clearSession(){if(typeof sessionStorage!=='undefined'){sessionStorage.removeItem(KEY);sessionStorage.removeItem(CART_KEY)}}
export function getSession(){
  if(typeof sessionStorage==='undefined')return null;
  try{
    const s=JSON.parse(sessionStorage.getItem(KEY)||'null');
    if(!s?.accessToken)return null;
    if(s.expiresAt&&Date.now()>=s.expiresAt){clearSession();return null}
    return s;
  }catch{clearSession();return null}
}
export function currentUser(){return getSession()?.usuario||null}
export function getToken(){return getSession()?.accessToken||null}
export function logout(){clearSession();sessionStorage.removeItem(CART_KEY);localStorage.removeItem('negocioapp-demo-carrito-v1');location.assign('/login')}
function save(result){
  if(!result?.accessToken || !result?.usuario)throw new Error('Respuesta de autenticación incompleta.');
  const ttl=Math.max(0,Number(result.expiresIn)||900)*1000;
  const anterior=getSession()?.usuario?.id;
  if(anterior!=null && String(anterior)!==String(result.usuario.id))sessionStorage.removeItem(CART_KEY);
  sessionStorage.setItem(KEY,JSON.stringify({...result,expiresAt:Date.now()+ttl-10000}));
  return result;
}
export async function login(email,password){return save(await apiRequest('/auth/login',{method:'POST',body:{email,password}}))}
export async function register(datos){return save(await apiRequest('/auth/registro',{method:'POST',body:datos}))}
export function hasRole(user,role){
  const roles=(user?.roles||[]).map(v=>String(v).toUpperCase());
  return roles.includes('ADMIN')||roles.includes('ADMINISTRADOR')||roles.includes(role.toUpperCase());
}
export function landingFor(user){
  if(hasRole(user,'ADMIN'))return '/administrador';
  if(hasRole(user,'CLIENTE'))return '/cliente';
  if(hasRole(user,'NEGOCIO'))return '/panel-negocio';
  return '/cliente';
}
export async function requireRole(role){
  if(!getToken()){location.replace('/login?next='+encodeURIComponent(location.pathname));return null}
  let user;
  try{user=await apiRequest('/auth/me')}
  catch(error){
    if(error.status===401){clearSession();location.replace('/login?next='+encodeURIComponent(location.pathname));return null}
    const warning=document.querySelector('.role-warning');
    if(warning)warning.textContent='No se pudo verificar tu sesión: '+error.message;
    return null;
  }
  // Actualizar los roles de la sesion tras una autorizacion administrativa.
  const sesion=getSession();
  if(sesion)sessionStorage.setItem(KEY,JSON.stringify({...sesion,usuario:user}));
  if(!hasRole(user,role==='admin'?'ADMIN':role==='negocio'?'NEGOCIO':'CLIENTE')){
    location.replace('/acceso-denegado');return null;
  }
  document.querySelectorAll('[data-auth-usuario-id]').forEach(el=>{el.value=user.id;el.readOnly=true});
  const nombre=document.querySelector('[data-usuario-nombre]');if(nombre)nombre.textContent=user.nombre;
  window.dispatchEvent(new CustomEvent('negocioapp:autenticado',{detail:user}));
  return user;
}
