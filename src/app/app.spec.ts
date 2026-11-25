import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { App } from './app';

describe('NegocioApp - navegaciÃ³n bÃ¡sica', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([]), provideHttpClient()],
    }).compileComponents();
  });

  it('crea la aplicaciÃ³n', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('conserva el logo y los accesos pÃºblicos', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('.site-brand')?.textContent?.replace(/\s/g, '')).toContain(
      'NegocioApp',
    );
    expect(element.querySelector('a[href="/productos"]')).toBeTruthy();
    expect(element.querySelector('a[href="/negocios"]')).toBeTruthy();
    expect(element.querySelector('a[href="/carrito"]')).toBeTruthy();
  });
});
