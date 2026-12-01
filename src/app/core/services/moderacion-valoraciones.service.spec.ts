import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { ModeracionValoracionesService } from './moderacion-valoraciones.service';

describe('ModeracionValoracionesService', () => {
  let servicio: ModeracionValoracionesService;
  let http: HttpTestingController;
  const urlNegocio = `${environment.apiUrl}/valoraciones-negocio`;
  const urlProducto = `${environment.apiUrl}/valoraciones`;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    servicio = TestBed.inject(ModeracionValoracionesService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lista las valoraciones de negocio de un estado', () => {
    let resultado: unknown[] = [];
    servicio.listarNegocios('PENDIENTE').subscribe((r) => (resultado = r));

    const req = http.expectOne((r) => r.url === `${urlNegocio}/moderacion`);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('estado')).toBe('PENDIENTE');
    req.flush([{ id: 1, estrellas: 4, comentario: 'Hola', estadoModeracion: 'PENDIENTE' }]);

    expect(resultado.length).toBe(1);
  });

  it('aprueba una valoración de negocio', () => {
    servicio.aprobarNegocio(7).subscribe();
    const req = http.expectOne(`${urlNegocio}/7/aprobar`);
    expect(req.request.method).toBe('PATCH');
    req.flush({ id: 7, estadoModeracion: 'APROBADA' });
  });

  it('rechaza una valoración de negocio', () => {
    servicio.rechazarNegocio(7).subscribe();
    const req = http.expectOne(`${urlNegocio}/7/rechazar`);
    expect(req.request.method).toBe('PATCH');
    req.flush({ id: 7, estadoModeracion: 'RECHAZADA' });
  });

  it('lista las valoraciones de producto de un estado', () => {
    let resultado: unknown[] = [];
    servicio.listarProductos('RECHAZADA').subscribe((r) => (resultado = r));

    const req = http.expectOne((r) => r.url === `${urlProducto}/moderacion`);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('estado')).toBe('RECHAZADA');
    req.flush([
      { id: 2, estrellas: 1, comentario: 'Mal', estadoModeracion: 'RECHAZADA' },
      { id: 3, estrellas: 2, comentario: 'Regular', estadoModeracion: 'RECHAZADA' },
    ]);

    expect(resultado.length).toBe(2);
  });

  it('aprueba una valoración de producto', () => {
    servicio.aprobarProducto(9).subscribe();
    const req = http.expectOne(`${urlProducto}/9/aprobar`);
    expect(req.request.method).toBe('PATCH');
    req.flush({ id: 9, estadoModeracion: 'APROBADA' });
  });

  it('rechaza una valoración de producto', () => {
    servicio.rechazarProducto(9).subscribe();
    const req = http.expectOne(`${urlProducto}/9/rechazar`);
    expect(req.request.method).toBe('PATCH');
    req.flush({ id: 9, estadoModeracion: 'RECHAZADA' });
  });
});