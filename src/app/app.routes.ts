import {Routes} from '@angular/router';
import {authGuard} from './core/guards/auth.guard';
import {negocioGuard,adminGuard} from './core/guards/role.guard';
import {ProductoListaComponent} from './features/productos/producto-lista/producto-lista.component';
import {ProductoFormularioComponent} from './features/productos/producto-formulario/producto-formulario.component';
import {LoginComponent} from './features/auth/login/login.component';
import {RegistroComponent} from './features/auth/registro/registro.component';
import {ClienteComponent} from './features/cliente/cliente.component';
import {CarritoComponent} from './features/cliente/carrito.component';
import {PanelNegocioComponent} from './features/negocio/panel-negocio.component';
import {PanelAdminComponent} from './features/admin/panel-admin.component';
import {InicioVisualComponent} from './features/base-visual.pages';
export const routes:Routes=[
 {path:'',component:InicioVisualComponent},
 {path:'login',component:LoginComponent}, {path:'registro',component:RegistroComponent},
 {path:'catalogo',redirectTo:'productos',pathMatch:'full'},
 {path:'panel-cliente',redirectTo:'cliente',pathMatch:'full'},
 {path:'panel-negocio',redirectTo:'negocio',pathMatch:'full'},
 {path:'panel-admin',redirectTo:'admin',pathMatch:'full'},
 {path:'productos',component:ProductoListaComponent},
 {path:'cliente',component:ClienteComponent,canActivate:[authGuard]},
 {path:'carrito',component:CarritoComponent,canActivate:[authGuard]},
 {path:'negocio',component:PanelNegocioComponent,canActivate:[authGuard]},
 {path:'productos/nuevo',component:ProductoFormularioComponent,canActivate:[authGuard,negocioGuard]},
 {path:'admin',component:PanelAdminComponent,canActivate:[authGuard,adminGuard]},
 {path:'**',redirectTo:''}
];
