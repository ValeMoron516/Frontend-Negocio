import {Producto} from '../core/models/producto.model';
/** Categorías ilustradas locales: no se inventan fotografías de productos reales. */
export function visualProducto(p:Producto):{icono:string;clase:string;imagen?:string}{const t=((p.nombreCategoria||'')+' '+p.nombre).toLowerCase();
if(/auricular|audio|head|micr[oó]fono/.test(t))return {icono:'headphones',clase:'art-blue',imagen:'/products/auriculares.webp'};
if(/teclado|mouse|comput|celular|tecnolog|electr[oó]n|smart|monitor/.test(t))return {icono:'laptop',clase:'art-indigo',imagen:'/products/teclado.webp'};
if(/caf[eé]|mate|bebida|té|jugo/.test(t))return {icono:'coffee',clase:'art-amber',imagen:'/products/cafe.webp'};
if(/pizza|hamburg|comida|alimento|panader|fruta/.test(t))return {icono:'food',clase:'art-orange',imagen:'/products/pizza.webp'};
if(/remera|buzo|ropa|vestido|moda/.test(t))return {icono:'shirt',clase:'art-pink'};
if(/libro|librer|cuaderno/.test(t))return {icono:'book',clase:'art-violet'};
if(/termo|botella/.test(t))return {icono:'coffee',clase:'art-teal',imagen:'/products/termo.webp'};
if(/planta|hogar|deco|mueble/.test(t))return {icono:'leaf',clase:'art-green'};
if(/deporte|pelota|fitness/.test(t))return {icono:'sports',clase:'art-teal'};
return {icono:'bag',clase:'art-blue'};}
