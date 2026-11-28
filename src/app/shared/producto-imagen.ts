/** Convierte el valor guardado por el backend en una URL que sirve Angular desde /public. */
export function urlImagenProducto(imagenUrl?: string | null): string {
  const url = imagenUrl?.trim();
  if (!url) return '/icons/package.svg';
  if (/^https?:\/\//i.test(url) || url.startsWith('/')) return url;
  if (url.startsWith('products/')) return `/${url}`;
  return `/products/${url}`;
}
