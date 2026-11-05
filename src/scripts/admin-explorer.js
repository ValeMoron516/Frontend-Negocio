import {apiGet} from '../services/api.js';
import {modulosAdmin} from '../config/admin-modulos.js';
const raiz=document.querySelector('[data-admin-modulo]');
if(raiz){
  const modulo=modulosAdmin[raiz.dataset.adminModulo];
  const $=id=>document.getElementById(id);
  const tabla=$('admin-tabla'), estado=$('admin-estado'), contador=$('admin-contador'), paginaVista=$('admin-pagina');
  const resumen=$('admin-resumen'), limite=$('admin-limite'), anterior=$('admin-anterior'), siguiente=$('admin-siguiente');
  let pagina=1, paginas=1, datos=[], total=0, filtro='', secuencia=0;
  const formatoNumero=n=>new Intl.NumberFormat('es-AR',{minimumFractionDigits:2,maximumFractionDigits:2}).format(Number(n)||0);
  function renderValor(clave,valor){
    if(valor==null || valor==='') return '—';
    if(clave==='total'||clave==='precioUnitario') return '$ '+formatoNumero(valor);
    if(clave==='fechaVenta') return String(valor);
    if(clave==='fecha' && /^\d{4}-/.test(valor)) return String(valor).slice(0,10);
    return String(valor);
  }
  function fila(registro){
    const tr=document.createElement('tr');
    for(const [clave] of modulo.columnas){const td=document.createElement('td');td.textContent=renderValor(clave,registro?.[clave]);tr.append(td);}
    tabla.append(tr);
  }
  function mostrar(){
    tabla.replaceChildren();
    const pageSize=Number(limite.value);
    const lista=modulo.tipo==='paginada' ? datos : datos.filter(d=>{
      if(!filtro || modulo.queryFilter || modulo.filtro==='nombre') return true;
      const valor=String(d?.[modulo.filtro]??'');
      return modulo.filtro?.toLowerCase().endsWith('id') ? valor===filtro : valor.toLocaleLowerCase().includes(filtro.toLocaleLowerCase());
    });
    if(modulo.tipo!=='paginada'){total=lista.length;paginas=Math.max(1,Math.ceil(total/pageSize));pagina=Math.min(pagina,paginas);}
    const visibles=modulo.tipo==='paginada' ? lista : lista.slice((pagina-1)*pageSize,pagina*pageSize);
    visibles.forEach(fila);
    contador.textContent=String(total); paginaVista.textContent=String(pagina);
    resumen.textContent=`Página ${pagina} de ${paginas} · ${visibles.length} registro(s) en esta página`;
    estado.textContent=visibles.length?'':'No se encontraron registros.';
    anterior.disabled=pagina<=1;siguiente.disabled=pagina>=paginas;
  }
  async function cargar(p=1){
    const solicitud=++secuencia;pagina=p;
    estado.textContent='Consultando datos...';estado.className='admin-status';
    anterior.disabled=true;siguiente.disabled=true;
    try{
      let ruta=modulo.api;
      if(modulo.tipo==='paginada')ruta+=`?page=${p}&limit=${Number(limite.value)}`;
      if(modulo.queryFilter && filtro)ruta+=`?${modulo.queryFilter}=${encodeURIComponent(filtro)}`;
      if(modulo.filtro==='nombre')ruta+=encodeURIComponent(filtro);
      const res=await apiGet(ruta);
      if(solicitud!==secuencia)return;
      if(modulo.tipo==='paginada'){
        datos=Array.isArray(res?.data)?res.data:[];
        total=Number(res?.meta?.totalItems??datos.length);
        paginas=Math.max(1,Number(res?.meta?.totalPages??1));
        pagina=Number(res?.meta?.currentPage??p);
      }else{ datos=Array.isArray(res)?res:[]; }
      mostrar();
    }catch(err){
      if(solicitud!==secuencia)return;
      tabla.replaceChildren();contador.textContent='—';paginaVista.textContent='—';
      estado.textContent=err?.message||'No se pudo consultar el backend.';estado.className='admin-status error';
      resumen.textContent='Sin datos disponibles'; anterior.disabled=true;siguiente.disabled=true;
    }
  }
  limite.addEventListener('change',()=>{pagina=1;modulo.tipo==='paginada'?cargar(1):mostrar();});
  anterior.addEventListener('click',()=>{if(pagina>1)modulo.tipo==='paginada'?cargar(pagina-1):(pagina--,mostrar());});
  siguiente.addEventListener('click',()=>{if(pagina<paginas)modulo.tipo==='paginada'?cargar(pagina+1):(pagina++,mostrar());});
  if(modulo.filtro){
    $('admin-filtrar').addEventListener('submit',e=>{
      e.preventDefault();filtro=$('admin-filtro').value.trim();pagina=1;
      // Negocios y valoraciones de productos disponen de filtros en sus propios endpoints.
      if(modulo.filtro==='nombre'||modulo.queryFilter)cargar(1); else mostrar();
    });
    $('admin-limpiar').addEventListener('click',()=>{filtro='';$('admin-filtro').value='';pagina=1;
      if(modulo.filtro==='nombre'||modulo.queryFilter)cargar(1);else mostrar();
    });
  }
  if(modulo.detalle){
    $('admin-detalle-form').addEventListener('submit',async e=>{
      e.preventDefault();const id=$('admin-detalle-id').value;
      const area=$('admin-detalle-datos'), aviso=$('admin-detalle-estado');
      area.hidden=true;area.replaceChildren();aviso.className='admin-status';aviso.textContent='Consultando...';
      try{
        const registro=await apiGet(`${modulo.detalle}${encodeURIComponent(id)}`);
        const campos=modulo.columnas.map(([clave,etiqueta])=>[etiqueta,registro?.[clave]]);
        if(raiz.dataset.adminModulo==='ventas' && Array.isArray(registro?.productos)) campos.push(['Productos de la venta',registro.productos.map(p=>`${p.nombre||'Producto #'+p.productoId} ×${p.cantidad}`).join('; ')||'Sin detalle']);
        for(const [etiqueta,valor] of campos){const caja=document.createElement('div'), dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=etiqueta;dd.textContent=valor==null?'—':String(valor);caja.append(dt,dd);area.append(caja);}
        area.hidden=false;aviso.textContent=`Registro #${id} encontrado.`;
      }catch(err){aviso.textContent=err?.message||'No se encontró el registro.';aviso.className='admin-status error';}
    });
  }
  cargar();
}
