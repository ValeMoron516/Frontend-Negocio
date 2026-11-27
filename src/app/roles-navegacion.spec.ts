import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { negocioGuard } from './core/guards/role.guard';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { describe, expect, it } from 'vitest';

describe('NegocioApp - proteccion de negocios', () => {
  function verificar(roles: string[]) {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { esRol: (r: string) => roles.includes(r) } },
      ],
    });
    return TestBed.runInInjectionContext(() =>
      negocioGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
  }
  it('una cuenta solo CLIENTE no puede abrir /negocio', () => {
    const resultado = verificar(['CLIENTE']);
    expect(resultado instanceof UrlTree).toBe(true);
    expect(TestBed.inject(Router).serializeUrl(resultado as UrlTree)).toBe('/cliente');
  });
  it('una cuenta NEGOCIO puede abrir /negocio', () => {
    expect(verificar(['CLIENTE', 'NEGOCIO'])).toBe(true);
  });
  it('una cuenta ADMIN mantiene el acceso administrativo previsto por el guard actual', () => {
    expect(verificar(['CLIENTE', 'ADMIN'])).toBe(true);
  });
});
