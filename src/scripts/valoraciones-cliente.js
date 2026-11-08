// Pantalla de valoraciones basada en compras ENTREGADAS del usuario autenticado.
import {opcionesParaValorar} from '../services/valoraciones-disponibles.js';
import {currentUser} from '../services/auth.js';
import {listarValoracionesProducto,crearValoracionProducto} from '../services/valoraciones-productos.js';
import {listarValoracionesNegocio,crearValoracionNegocio} from '../services/valoraciones-negocios.js';
import {obtenerNegocio} from '../services/negocios.js';

const el=(tag,cls,txt)=>{
  const n=document.createElement(tag);
  if(cls)n.className=cls;
  if(txt!=null)n.textContent=String(txt);
  return n;
};
const estrellas=n=>'★'.repeat(Math.max(0,Math.min(5,Number(n)||0)))+'☆'.repeat(Math.max(0,5-(Number(n)||0)));
const entero=n=>Number.isSafeInteger(Number(n))&&Number(n)>0?Number(n):null;

export async function iniciarValoracionesCliente(tipo){
  const $=s=>document.querySelector(s);
  const estado=$('#valoraciones-estado'),lista=$('#valoraciones-opciones'),formPanel=$('#valoraciones-formulario');
  const form=$('#form-valoracion'),opiniones=$('#valoraciones-opiniones'),comentario=$('#valoraciones-comentario');
  const aviso=$('#valoraciones-aviso'),guardar=$('#valoraciones-publicar');
  let opciones=[],seleccion=null;
  const avisoEstado=(text,error=false)=>{estado.textContent=text;estado.className=error?'role-alert error':'role-note';};
  const mensaje=(text,error=false)=>{aviso.textContent=text;aviso.className=error?'role-alert error':'role-note';};
  const verOpiniones=tipo==='producto'?listarValoracionesProducto:listarValoracionesNegocio;
  const consulta=new URLSearchParams(location.search);
  const preferido=entero(consulta.get(tipo));

  async function elegir(opcion){
    seleccion=opcion;
    formPanel.hidden=true;
    opiniones.replaceChildren();
    lista.querySelectorAll('.rating-choice').forEach(b=>b.classList.toggle('is-selected',Number(b.dataset.id)===opcion.id));
    mensaje('Consultando opiniones...');
    try{
      const registradas=await verOpiniones(opcion.id);
      if(!Array.isArray(registradas))throw new Error('Respuesta de opiniones inesperada.');
      const usuario=currentUser();
      if(!usuario)throw new Error('Iniciá sesión para valorar.');
      const miValoracion=registradas.find(v=>Number(tipo==='producto'?v.usuarioId:v.clienteId)===Number(usuario.id));
      $('#valoraciones-elegida').textContent=opcion.nombre;
      if(miValoracion){
        mensaje('Ya valoraste este '+(tipo==='producto'?'producto.':'negocio.')+' Podés consultar tu opinión más abajo.');
      }else{
        mensaje('Podés valorar este '+(tipo==='producto'?'producto':'negocio')+' porque figura en una compra entregada.');
        formPanel.hidden=false;
      }
      opiniones.append(el('h2','',`Opiniones de ${opcion.nombre}`));
      if(!registradas.length)opiniones.append(el('p','role-note','Todavía no hay opiniones publicadas.'));
      for(const v of registradas){
        const card=el('article','role-card');
        card.append(el('strong','',estrellas(v.estrellas)),el('p','role-note',v.comentario||'Sin comentario'));
        opiniones.append(card);
      }
    }catch(error){mensaje(error.message||'No se pudieron consultar las opiniones.',true)}
  }

  try{
    avisoEstado('Buscando compras entregadas...');
    opciones=await opcionesParaValorar(tipo);
    if(tipo==='negocio'){
      await Promise.all(opciones.map(async opcion=>{
        try{const n=await obtenerNegocio(opcion.id);opcion.nombre=n?.nombre||opcion.nombre}catch{}
      }));
    }
    avisoEstado(opciones.length?`Tenés ${opciones.length} ${tipo==='producto'?'producto(s)':'negocio(s)'} de compras entregadas para consultar.`:'Todavía no tenés compras entregadas para valorar.');
    lista.replaceChildren();
    if(!opciones.length){lista.append(el('p','role-note','Cuando recibas una compra, sus productos y el negocio aparecerán acá.'));return}
    for(const opcion of opciones){
      const card=el('article','role-card rating-choice');card.dataset.id=String(opcion.id);
      card.append(el('h2','',opcion.nombre),el('p','',`Compra entregada #${opcion.ventaId}`));
      const boton=el('button','role-btn','Ver opiniones y valorar');boton.type='button';
      boton.addEventListener('click',()=>elegir(opcion));card.append(boton);lista.append(card);
    }
    const inicial=opciones.find(o=>o.id===preferido)||null;
    if(inicial)await elegir(inicial);
  }catch(error){
    avisoEstado('No se pudieron cargar tus compras: '+(error.message||'Error de conexión'),true);
    lista.replaceChildren();
  }

  form.addEventListener('submit',async event=>{
    event.preventDefault();
    const opcion=seleccion;
    const u=currentUser();
    if(!u||!opcion){mensaje('Iniciá sesión y elegí una compra entregada.',true);return}
    guardar.disabled=true;
    try{
      // Volver a consultar el historial antes de publicar. Es solo una verificación de UX.
      const vigentes=await opcionesParaValorar(tipo);
      if(!vigentes.some(o=>o.id===opcion.id))throw new Error('Esta compra ya no figura como entregada.');
      const datos={estrellas:Number($('#valoraciones-estrellas').value),comentario:comentario.value.trim()};
      if(!Number.isInteger(datos.estrellas)||datos.estrellas<1||datos.estrellas>5)throw new Error('Elegí de 1 a 5 estrellas.');
      if(!confirm('¿Publicar tu valoración? Se guardará en la base de datos configurada.'))return;
      if(tipo==='producto')await crearValoracionProducto({...datos,usuarioId:Number(u.id),productoId:opcion.id});
      else await crearValoracionNegocio({...datos,clienteId:Number(u.id),negocioId:opcion.id});
      comentario.value='';
      await elegir(opcion);
      mensaje('Valoración publicada correctamente.');
    }catch(error){mensaje(error.message||'No se pudo publicar la valoración.',true)}
    finally{guardar.disabled=false}
  });
}
