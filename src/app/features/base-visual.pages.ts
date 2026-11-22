import {PrecioArPipe} from '../shared/precio-ar.pipe';
import {Component,inject,signal,OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {RouterLink} from '@angular/router';
import {ProductoService} from '../core/services/producto.service';
import {Producto} from '../core/models/producto.model';
import {NegocioApiService} from '../core/services/negocio-api.service';
import {AuthService} from '../core/services/auth.service';
import {visualProducto} from '../shared/producto-visual';
@Component({standalone:true,imports:[CommonModule,RouterLink,PrecioArPipe],template:`
<section class="market-hero">
  <div class="market-hero-copy"><span class="kicker inverse">✦ HECHO PARA LOS NEGOCIOS DE TU CIUDAD</span>
    <h1>Lo mejor de tu ciudad, <em>a un clic.</em></h1>
    <p>Descubrí productos, conectá con comercios cercanos y apoyá a quienes hacen crecer tu comunidad.</p>
    <div class="hero-actions"><a class="btn btn-turquoise" routerLink="/productos">Explorar catálogo <span aria-hidden="true">→</span></a><a class="btn btn-outline-light" routerLink="/registro">Crear mi cuenta</a></div>
    <div class="hero-trust"><span>✓ Comprá con confianza</span><span>✓ Comercios locales</span><span>✓ Todo en un lugar</span></div>
  </div>
  <div class="market-hero-art" aria-hidden="true"><div class="art-glow"></div><div class="store-illustration"><div class="store-awning">▰ ▰ ▰ ▰ ▰</div><div class="store-symbol">⌂</div><div class="store-door"></div></div><div class="art-chip one">✦ Descubrí</div><div class="art-chip two">★ Elegí</div><div class="art-chip three">♡ Comprá local</div></div>
</section>
<section class="market-section"><div class="section-heading"><div><span class="kicker">EXPLORÁ A TU MANERA</span><h2>¿Qué estás buscando?</h2><p>Encontrá lo que necesitás en los negocios de tu zona.</p></div><a routerLink="/productos" class="text-link">Ver todos los productos →</a></div>
<div class="categories-row">
  <a *ngFor="let c of categorias" routerLink="/productos" [queryParams]="{categoria:c.nombre}" class="category-tile"><span class="category-art" aria-hidden="true"><img [src]="'/icons/'+c.icono+'.svg'" alt=""></span><strong>{{c.nombre}}</strong></a>
</div></section>
<section class="market-section"><div class="section-heading"><div><span class="kicker">HECHO ACÁ, CERCA TUYO</span><h2>Negocios para descubrir</h2><p>Explorá los comercios presentes en la plataforma.</p></div><a routerLink="/productos" class="text-link">Explorar negocios →</a></div>
  <div class="store-grid" *ngIf="negocios().length;else sinNegocios"><article class="store-card" *ngFor="let negocio of negocios();let i=index"><div class="store-cover" [class.alt]="i%2===1"><span class="store-cover-icon" aria-hidden="true"><img [src]="'/icons/'+(i%3===0?'store':i%3===1?'coffee':'bag')+'.svg'" alt=""></span><span class="store-tag">Comercio local</span></div><div class="store-card-body"><h3>{{negocio}}</h3><p>Descubrí sus productos en nuestro catálogo</p><a routerLink="/productos" class="text-link">Ver productos →</a></div></article></div>
  <div class="demo-showcase" *ngIf="negocios().length>0 && negocios().length<3">
  <div class="demo-note" role="note"><strong>Así podrían verse otros comercios</strong> · Ejemplos visuales, no son negocios registrados.</div>
  <div class="store-grid demo-grid"><article class="store-card" *ngFor="let demo of ejemplosNegocios"><div class="store-cover" [class.alt]="demo.alt"><span class="store-cover-icon" aria-hidden="true"><img [src]="'/icons/'+demo.icono+'.svg'" alt=""></span><span class="store-tag">Demostración</span></div><div class="store-card-body"><h3>{{demo.nombre}}</h3><p>{{demo.descripcion}}</p><span class="demo-indicator">Solo vista previa · Sin operaciones reales</span></div></article></div>
</div>
<ng-template #sinNegocios>
<div class="demo-note" role="status"><strong>Vista de demostración</strong> · Comercios ficticios para visualizar el diseño. No son negocios registrados.</div>
<div class="store-grid demo-grid"><article class="store-card" *ngFor="let demo of ejemplosNegocios"><div class="store-cover" [class.alt]="demo.alt"><span class="store-cover-icon" aria-hidden="true"><img [src]="'/icons/'+demo.icono+'.svg'" alt=""></span><span class="store-tag">Ejemplo visual</span></div><div class="store-card-body"><h3>{{demo.nombre}}</h3><p>{{demo.descripcion}}</p><span class="demo-indicator">Datos simulados · Sin compras habilitadas</span></div></article></div>
</ng-template>
</section>
<section class="market-section"><div class="section-heading"><div><span class="kicker">ENCONTRÁ TU PRÓXIMO FAVORITO</span><h2>Productos para vos</h2><p>Selecciones de los negocios que ya venden en la plataforma.</p></div><a routerLink="/productos" class="text-link">Ver catálogo completo →</a></div>
<div class="product-grid" *ngIf="productos().length;else sinProductos"><article class="product-card" *ngFor="let producto of productos()"><div class="product-thumb" [class]="'product-thumb '+visual(producto).clase"><img *ngIf="visual(producto).imagen;else iconoProducto" [src]="visual(producto).imagen" [alt]="'Imagen ilustrativa de '+producto.nombre" loading="lazy"><ng-template #iconoProducto><img class="product-fallback-icon" [src]="'/icons/'+visual(producto).icono+'.svg'" alt="" aria-hidden="true"></ng-template></div><div class="product-body"><span class="product-store">{{producto.nombreNegocio||'Negocio local'}}</span><h3>{{producto.nombre}}</h3><small *ngIf="visual(producto).imagen" class="image-disclaimer">Fotografía ilustrativa</small><p class="product-desc">{{producto.descripcion||'Descubrí este producto local.'}}</p><strong class="product-price">{{producto.precio | precioAr}}</strong><button type="button" class="btn btn-primary" [disabled]="producto.stock<=0" (click)="carrito.agregar(producto);agregado.set(producto.id||0)">{{producto.stock<=0?'Sin stock':agregado()===producto.id?'✓ Agregado':'Agregar al carrito'}}</button></div></article></div>
<div class="demo-showcase" *ngIf="productos().length>0 && productos().length<3">
  <div class="demo-note" role="note"><strong>Galería de ejemplo</strong> · Los artículos siguientes son ilustrativos y no están disponibles para comprar.</div>
  <div class="product-grid showroom-grid"><article class="product-card demo-card" *ngFor="let demo of ejemplosProductos"><div class="product-thumb"><img [src]="demo.imagen" [alt]="'Ilustración de '+demo.nombre" loading="lazy"></div><div class="product-body"><span class="product-store">{{demo.negocio}} · Ejemplo</span><h3>{{demo.nombre}}</h3><span class="demo-indicator">Solo demostración · No se vende</span></div></article></div>
</div>
<ng-template #sinProductos>
<div class="demo-note" role="status"><strong>Vista de demostración</strong> · Productos ilustrativos. Los precios no son ofertas reales y no se agregan al carrito.</div>
<div class="product-grid"><article class="product-card" *ngFor="let demo of ejemplosProductos"><div class="product-thumb"><img [src]="demo.imagen" [alt]="'Fotografía ilustrativa de '+demo.nombre" loading="lazy"></div><div class="product-body"><span class="product-store">{{demo.negocio}} · Ejemplo visual</span><h3>{{demo.nombre}}</h3><p class="product-desc">Producto de demostración, no disponible para comprar.</p><span class="demo-indicator">No disponible para compra</span></div></article></div>
</ng-template>
</section>
<section class="seller-banner"><div><span class="kicker">¿TENÉS UN COMERCIO?</span><h2>Hacé crecer tu negocio con nosotros.</h2><p>Conectá con nuevos clientes y gestioná tus productos desde NegocioApp.</p></div><a routerLink="/negocio" class="btn btn-turquoise">Empezar con mi negocio →</a></section>
`})
export class InicioVisualComponent implements OnInit {
 private productosApi=inject(ProductoService);carrito=inject(NegocioApiService);auth=inject(AuthService);productos=signal<Producto[]>([]);negocios=signal<string[]>([]);agregado=signal(0);visual=visualProducto;
 ejemplosNegocios=[{nombre:'Café del Centro',descripcion:'Cafetería ilustrativa con pastelería artesanal',icono:'coffee',alt:false},{nombre:'Mercado de Barrio',descripcion:'Comercio ilustrativo de productos frescos',icono:'store',alt:true},{nombre:'Tienda Urbana',descripcion:'Tienda ficticia de moda y accesorios',icono:'bag',alt:false},{nombre:'Librería Horizonte',descripcion:'Comercio ilustrativo de libros y papelería',icono:'book',alt:true}];
 ejemplosProductos=[{nombre:'Auriculares inalámbricos',negocio:'Tienda Urbana',imagen:'/products/auriculares.webp'},{nombre:'Teclado mecánico',negocio:'Tienda Urbana',imagen:'/products/teclado.webp'},{nombre:'Café de especialidad',negocio:'Café del Centro',imagen:'/products/cafe.webp'},{nombre:'Pizza artesanal',negocio:'Sabores del Centro',imagen:'/products/pizza.webp'},{nombre:'Termo de acero',negocio:'Mercado de Barrio',imagen:'/products/termo.webp'},{nombre:'Mochila urbana',negocio:'Tienda Urbana',imagen:'/products/mochila.svg'}];
 categorias=[{nombre:'Alimentos',icono:'food'},{nombre:'Bebidas',icono:'coffee'},{nombre:'Tecnología',icono:'laptop'},{nombre:'Hogar',icono:'home'},{nombre:'Ropa',icono:'shirt'},{nombre:'Deportes',icono:'sports'},{nombre:'Librería',icono:'book'},{nombre:'Otros',icono:'sparkle'}];
 ngOnInit(){this.productosApi.obtenerProductos().subscribe({next:items=>{this.productos.set(items.slice(0,8));this.negocios.set([...new Set(items.map(x=>x.nombreNegocio).filter((x):x is string=>!!x))].slice(0,3));},error:()=>{}})}
}
