import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({standalone: true, imports:[RouterLink], template:`
<section class="hero">
  <div class="hero-copy"><span class="eyebrow">NEGOCIOS DE TU CIUDAD, EN UN SOLO LUGAR</span>
  <h1>Comprá cerca. <em>Conectá mejor.</em></h1>
  <p>Descubrí comercios locales, encontrá productos y explorá una plataforma pensada para toda la comunidad.</p>
  <div class="hero-actions"><a class="primary-action" routerLink="/productos">Explorar catálogo</a><a class="secondary-action" routerLink="/login">Ingresar</a></div>
  <div class="stat-row"><span><strong>01</strong> Comprá en tu ciudad</span><span><strong>02</strong> Apoyá comercios locales</span><span><strong>03</strong> Todo en un lugar</span></div>
  </div>
  <div class="hero-art"><div class="art-circle"></div><img src="/branding/logo-negocio.png" alt="NegocioApp"/><p>Tu ciudad, tu negocio.</p></div>
</section>
<section class="landing-benefits"><h2>Una plataforma para todos</h2><div class="dashboard-grid">
<article class="dashboard-card"><div class="feature-icon">🛍️</div><h3>Para clientes</h3><p>Explorá productos y negocios de tu zona.</p><a routerLink="/panel-cliente">Ver panel de cliente</a></article>
<article class="dashboard-card"><div class="feature-icon">🏪</div><h3>Para negocios</h3><p>Organizá tus productos y pedidos desde un mismo lugar.</p><a routerLink="/panel-negocio">Ver panel de negocio</a></article>
<article class="dashboard-card"><div class="feature-icon">📊</div><h3>Para administradores</h3><p>Supervisá la plataforma con una vista clara.</p><a routerLink="/panel-admin">Ver panel administrador</a></article>
</div></section>
`})
export class InicioVisualComponent {}

@Component({standalone:true, imports:[RouterLink], template:`
<section class="dashboard-intro"><span class="eyebrow">VISTA DE DISEÑO · CLIENTE</span><h1>Tu espacio de compras</h1><p>Una vista de referencia para integrar el catálogo, carrito, pedidos, direcciones y valoraciones.</p></section>
<section class="dashboard-grid">
 <article class="dashboard-card"><div class="feature-icon">🔎</div><h2>Catálogo</h2><p>Buscá productos y descubrí nuevos negocios.</p><a routerLink="/productos">Explorar productos</a></article>
 <article class="dashboard-card"><div class="feature-icon">🛒</div><h2>Mi carrito</h2><p>Acá aparecerán los productos seleccionados.</p><span class="placeholder-pill">Vista visual · sin operaciones</span></article>
 <article class="dashboard-card"><div class="feature-icon">📦</div><h2>Mis compras</h2><p>Seguimiento e historial de pedidos.</p><span class="placeholder-pill">Vista visual · sin operaciones</span></article>
 <article class="dashboard-card"><div class="feature-icon">📍</div><h2>Direcciones</h2><p>Tus domicilios y lugares de entrega.</p><span class="placeholder-pill">Vista visual · sin operaciones</span></article>
 <article class="dashboard-card"><div class="feature-icon">⭐</div><h2>Valoraciones</h2><p>Opiniones sobre productos y negocios.</p><span class="placeholder-pill">Vista visual · sin operaciones</span></article>
</section>`})
export class PanelClienteVisualComponent {}

@Component({standalone:true, imports:[RouterLink], template:`
<section class="dashboard-intro"><span class="eyebrow">VISTA DE DISEÑO · NEGOCIO</span><h1>Gestioná tu comercio</h1><p>Una estructura común para las herramientas de tu negocio.</p></section>
<section class="summary-grid"><div class="summary-tile"><small>Ventas del día</small><strong>—</strong><span>Sin conectar</span></div><div class="summary-tile"><small>Pedidos pendientes</small><strong>—</strong><span>Sin conectar</span></div><div class="summary-tile"><small>Productos activos</small><strong>—</strong><span>Sin conectar</span></div></section>
<section class="dashboard-grid"><article class="dashboard-card"><div class="feature-icon">🏷️</div><h2>Productos</h2><p>Organización de catálogo, stock y precios.</p><span class="placeholder-pill">Vista visual</span></article><article class="dashboard-card"><div class="feature-icon">📋</div><h2>Pedidos</h2><p>Control de ventas y estados.</p><span class="placeholder-pill">Vista visual</span></article><article class="dashboard-card"><div class="feature-icon">📈</div><h2>Estadísticas</h2><p>Resumen de la actividad del negocio.</p><span class="placeholder-pill">Vista visual</span></article></section>`})
export class PanelNegocioVisualComponent {}

@Component({standalone:true, imports:[RouterLink], template:`
<section class="dashboard-intro"><span class="eyebrow">VISTA DE DISEÑO · ADMINISTRADOR</span><h1>Panel de administración</h1><p>Una vista general para supervisar la plataforma y gestionar permisos.</p></section>
<section class="summary-grid"><div class="summary-tile"><small>Usuarios</small><strong>—</strong><span>Sin conectar</span></div><div class="summary-tile"><small>Negocios</small><strong>—</strong><span>Sin conectar</span></div><div class="summary-tile"><small>Solicitudes</small><strong>—</strong><span>Sin conectar</span></div></section>
<section class="dashboard-grid"><article class="dashboard-card"><div class="feature-icon">👥</div><h2>Usuarios y roles</h2><p>Acceso y permisos de la plataforma.</p><span class="placeholder-pill">Vista visual</span></article><article class="dashboard-card"><div class="feature-icon">✅</div><h2>Solicitudes</h2><p>Altas y aprobaciones de negocios.</p><span class="placeholder-pill">Vista visual</span></article><article class="dashboard-card"><div class="feature-icon">🛡️</div><h2>Supervisión</h2><p>Visión general de la actividad.</p><span class="placeholder-pill">Vista visual</span></article></section>`})
export class PanelAdminVisualComponent {}
