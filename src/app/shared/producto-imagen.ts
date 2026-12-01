/** Ruta pública de respaldo cuando un producto todavía no tiene fotografías. */
export const IMAGEN_PRODUCTO_FALLBACK = '/icons/package.svg';

/**
 * Normaliza el valor de imagen_url que llega desde el backend.
 * Ejemplo: "img/productos/1" -> "/img/productos/1".
 * También admite una URL absoluta o una ruta directa a un archivo de imagen.
 */
export function rutaPublicaImagenProducto(imagenUrl?: string | null): string | null {
  const valor = imagenUrl?.trim();
  if (!valor) return null;
  if (/^https?:\/\//i.test(valor)) return valor;

  const ruta = valor.replace(/^\/+/, '');
  if (ruta.startsWith('img/') || ruta.startsWith('products/')) return `/${ruta}`;

  // Antes se admitían nombres de archivo sueltos dentro de public/products.
  if (esArchivoImagenProducto(ruta)) return `/products/${ruta}`;
  return `/${ruta}`;
}

/** Permite conservar compatibilidad si algún producto todavía apunta a un archivo concreto. */
export function esArchivoImagenProducto(ruta: string): boolean {
  return /\.(avif|bmp|gif|jpe?g|png|svg|webp)(?:[?#].*)?$/i.test(ruta);
}

export function urlImagenProducto(imagenUrl?: string | null): string {
  const ruta = rutaPublicaImagenProducto(imagenUrl);
  return ruta && esArchivoImagenProducto(ruta)
    ? ruta
    : IMAGEN_PRODUCTO_FALLBACK;
}
