import { Pipe, PipeTransform } from '@angular/core';
/** Formato consistente para importes ARS, sin redondeos inesperados en la API. */
@Pipe({ name: 'precioAr', standalone: true, pure: true })
export class PrecioArPipe implements PipeTransform {
  private readonly formato = new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  transform(valor: number | null | undefined): string {
    return this.formato.format(Number(valor ?? 0));
  }
}
