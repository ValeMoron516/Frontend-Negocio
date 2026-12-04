import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Negocio } from '../core/services/negocio-api.service';
import { logoComercio } from './logo-comercio';

@Component({
  selector: 'app-negocio-tarjeta',
  standalone: true,
  imports: [RouterLink],
  template: `
    <article class="comercio-card">
      <a class="logo-area" [routerLink]="['/negocios', negocio.id]" [attr.aria-label]="'Ver perfil de ' + negocio.nombre">
        <img [src]="logoComercio(negocio)" [alt]="'Logo de ' + negocio.nombre" (error)="imagenFallida($event)" loading="lazy">
      </a>
      <div class="comercio-body">
        <a class="comercio-name" [routerLink]="['/negocios', negocio.id]">{{ negocio.nombre }}</a>
        <p>{{ negocio.descripcion || 'Comercio local' }}</p>
        <div class="comercio-actions">
          <a class="perfil" [routerLink]="['/negocios', negocio.id]">Ver perfil &rarr;</a>
          <div class="links">
            <a [routerLink]="['/negocios', negocio.id, 'productos']">Ver productos</a>
            <a [routerLink]="['/negocios', negocio.id, 'valoraciones']">Valoraciones</a>
          </div>
        </div>
      </div>
    </article>
  `,
  styles: [`
    :host { display: block; min-width: 0; height: 100%; }
    .comercio-card { height: 100%; box-sizing: border-box; background: #fff; border: 1px solid #d5e2f2; border-radius: 16px; padding: 16px; display: flex; flex-direction: column; gap: 15px; box-shadow: 0 5px 18px rgba(15,40,80,.045); transition: border-color .18s, box-shadow .18s; }
    .comercio-card:hover { border-color: #84b8fa; box-shadow: 0 8px 24px rgba(15,40,80,.09); }
    .logo-area { display: flex; align-items: center; justify-content: center; width: 100%; height: 178px; box-sizing: border-box; border: 1px solid #e0eaf5; background: #f1f6fc; border-radius: 12px; padding: 10px; overflow: hidden; }
    .logo-area img { display: block; width: 100%; height: 100%; max-width: 240px; object-fit: contain; border-radius: 8px; }
    .comercio-body { display: flex; flex-direction: column; flex: 1; min-width: 0; }
    .comercio-name { text-decoration: none; color: #0b254a; font-size: 1.12rem; line-height: 1.35; font-weight: 750; overflow-wrap: anywhere; }
    .comercio-name:hover { color: #0758c9; text-decoration: underline; }
    p { color: #546b88; font-size: .875rem; line-height: 1.5; margin: 7px 0 16px; overflow-wrap: anywhere; }
    .comercio-actions { display: grid; gap: 12px; margin-top: auto; padding-top: 13px; border-top: 1px solid #e0eaf5; }
    .perfil { color: #fff; background: #0758cf; text-decoration: none; text-align: center; font-weight: 700; border-radius: 9px; padding: 10px; font-size: .875rem; }
    .perfil:hover { background: #0649ad; }
    .links { display: flex; flex-wrap: wrap; gap: 8px 15px; justify-content: center; }
    .links a { color: #0758c9; font-weight: 650; font-size: .8rem; text-decoration: none; }
    .links a:hover { text-decoration: underline; }
    a:focus-visible { outline: 3px solid #1c9cf0; outline-offset: 3px; }
    @media(max-width: 520px) { .logo-area { height: 160px; } }
  `]
})
export class NegocioTarjetaComponent {
  @Input({ required: true }) negocio!: Negocio;
  readonly logoComercio = logoComercio;
  imagenFallida(event: Event): void {
    const imagen = event.target as HTMLImageElement;
    if (!imagen.src.endsWith('/branding/logo-negocio.png')) imagen.src = '/branding/logo-negocio.png';
  }
}
