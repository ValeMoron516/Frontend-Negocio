import { Producto } from '../core/models/producto.model';
/** Iconografía de categorías: no representa fotografías ni inventa productos. */
export function visualProducto(p: Producto): { icono: string; clase: string } {
  const t = ((p.nombreCategoria || '') + ' ' + p.nombre).toLowerCase();
  if (/auricular|audio|micr[oó]fono/.test(t)) return { icono: 'headphones', clase: 'art-blue' };
  if (/teclado|mouse|comput|celular|tecnolog|electr[oó]n|monitor/.test(t))
    return { icono: 'laptop', clase: 'art-indigo' };
  if (/caf[eé]|mate|bebida|té|jugo|termo/.test(t)) return { icono: 'coffee', clase: 'art-amber' };
  if (/pizza|comida|alimento|panader|fruta/.test(t)) return { icono: 'food', clase: 'art-orange' };
  if (/remera|buzo|ropa|vestido|moda/.test(t)) return { icono: 'shirt', clase: 'art-pink' };
  if (/libro|librer|cuaderno/.test(t)) return { icono: 'book', clase: 'art-violet' };
  if (/hogar|deco|mueble/.test(t)) return { icono: 'home', clase: 'art-green' };
  if (/deporte|pelota|fitness/.test(t)) return { icono: 'sports', clase: 'art-teal' };
  return { icono: 'bag', clase: 'art-blue' };
}
