import { ComerciosAdminComponent } from './features/admin/comercios-admin.component';
import { DetalleVentaListaComponent } from './features/detalle-venta/detalle-venta-lista/detalle-venta-lista.component';
import { ValoracionNegocioListaComponent } from './features/valoracion-negocio/valoracion-negocio-lista/valoracion-negocio-lista.component';
import {Perfil} from './perfil';
import {Routes} from '@angular/router';
import {authGuard} from './core/guards/auth.guard';
import {negocioGuard,adminGuard} from './core/guards/role.guard';
import {ProductoListaComponent} from './features/productos/producto-lista/producto-lista.component';
import {ProductoDetalleComponent} from './features/productos/producto-detalle/producto-detalle.component';
import {ProductoFormularioComponent} from './features/productos/producto-formulario/producto-formulario.component';
import {LoginComponent} from './features/auth/login/login.component';
import {RegistroComponent} from './features/auth/registro/registro.component';
import {ClienteComponent} from './features/cliente/cliente.component';
import {CarritoComponent} from './features/cliente/carrito.component';
import {PagoTransferenciaComponent} from './features/cliente/pago-transferencia.component';
import {PanelNegocioComponent} from './features/negocio/panel-negocio.component';
import {VentasNegocioComponent} from './features/negocio/ventas-negocio.component';
import {PanelAdminComponent} from './features/admin/panel-admin.component';
import {InicioVisualComponent} from './features/base-visual.pages';
import {NegociosComponent} from './features/negocios/negocios.component';
import {NegocioDetalleComponent} from './features/negocios/negocio-detalle.component';
import {SolicitudNegocioComponent} from './features/cliente/solicitud-negocio.component';
import {MisProductosComponent} from './features/negocio/mis-productos.component';
import {UsuariosAdminComponent} from './features/admin/usuarios-admin.component';
import {ModeracionValoracionesComponent} from './features/admin/moderacion-valoraciones.component';
export const routes:Routes=[
 {path:'',component:InicioVisualComponent},
 {path:'login',component:LoginComponent}, {path:'registro',component:RegistroComponent},
 {path:'catalogo',redirectTo:'productos',pathMatch:'full'},
 {path:'panel-cliente',redirectTo:'cliente',pathMatch:'full'},
 {path:'panel-negocio',redirectTo:'negocio',pathMatch:'full'},
 {path:'panel-admin',redirectTo:'admin',pathMatch:'full'},
 {path:'productos',component:ProductoListaComponent},
 {path:'negocios',component:NegociosComponent},
 {path:'negocios/:id',component:NegocioDetalleComponent},
 {path:'negocios/:id/productos',component:ProductoListaComponent},
 {path:'solicitar-negocio',component:SolicitudNegocioComponent,canActivate:[authGuard]},
 {path:'cliente',component:ClienteComponent,canActivate:[authGuard],data:{vista:'resumen'}},
 {path:'cliente/compras',component:ClienteComponent,canActivate:[authGuard],data:{vista:'compras'}},
 {path:'cliente/direcciones',component:ClienteComponent,canActivate:[authGuard],data:{vista:'direcciones'}},
 {path:'cliente/direcciones/nueva',component:ClienteComponent,canActivate:[authGuard],data:{vista:'nueva-direccion'}},
 {path:'cliente/valoraciones',component:ClienteComponent,canActivate:[authGuard],data:{vista:'valoraciones'}},
 {path:'carrito',component:CarritoComponent},
 {path:'cliente/pagos',component:PagoTransferenciaComponent,canActivate:[authGuard]},
 {path:'negocio',component:PanelNegocioComponent,canActivate:[authGuard,negocioGuard]},
 {path:'negocio/ventas',component:VentasNegocioComponent,canActivate:[authGuard,negocioGuard]},
 {path:'negocio/ventas/:id',component:VentasNegocioComponent,canActivate:[authGuard,negocioGuard]},
 {path:'negocio/productos',component:MisProductosComponent,canActivate:[authGuard,negocioGuard]},
 {path:'productos/editar/:id',component:ProductoFormularioComponent,canActivate:[authGuard,negocioGuard]},
 {path:'productos/nuevo',component:ProductoFormularioComponent,canActivate:[authGuard,negocioGuard]},
 {path:'productos/:id',component:ProductoDetalleComponent},
 {path:'admin',component:PanelAdminComponent,canActivate:[authGuard,adminGuard]},
 {path:'admin/comercios',component:ComerciosAdminComponent,canActivate:[authGuard,adminGuard]},
 {path:'admin/usuarios',component:UsuariosAdminComponent,canActivate:[authGuard,adminGuard]},
 {path:'admin/valoraciones',component:ModeracionValoracionesComponent,canActivate:[authGuard,adminGuard]},
 {path:'perfil',component:Perfil,canActivate:[authGuard]},
 {
  path: 'ventas/:ventaId/detalles',
  component: DetalleVentaListaComponent,
  canActivate: [authGuard, negocioGuard]
},
{
  path: 'negocios/:negocioId/valoraciones',
  component: ValoracionNegocioListaComponent
},
{path:'**',redirectTo:''}
];