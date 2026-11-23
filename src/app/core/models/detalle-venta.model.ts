/**
 * Modelo (Interfaz) de un renglón de venta tal como lo devuelve el backend
 * (DetalleVentaResponseDTO).
 */
export interface DetalleVenta {
  id: number;
  ventaId: number;
  productoId: number;
  nombreProducto: string | null;
  cantidad: number;
  precioUnitario: number; // Precio congelado al momento de la compra
}

/**
 * Datos que se envían para agregar un producto a una venta (DetalleVentaRequestDTO).
 * El precio NO se envía: lo toma el backend del producto.
 */
export interface DetalleVentaRequest {
  ventaId: number;
  productoId: number;
  cantidad: number;
}
