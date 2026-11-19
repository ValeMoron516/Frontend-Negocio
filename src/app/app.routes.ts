import { Routes } from '@angular/router';
import { ProductoListaComponent } from './features/productos/producto-lista/producto-lista.component';
import { ProductoFormularioComponent } from './features/productos/producto-formulario/producto-formulario.component';
import { LoginComponent } from './features/auth/login/login.component';
import { InicioVisualComponent, PanelClienteVisualComponent, PanelNegocioVisualComponent, PanelAdminVisualComponent } from './features/base-visual.pages';
export const routes: Routes = [
 {path:'',component:InicioVisualComponent},
 {path:'login',component:LoginComponent},
 {path:'productos',component:ProductoListaComponent},
 {path:'productos/nuevo',component:ProductoFormularioComponent},
 {path:'panel-cliente',component:PanelClienteVisualComponent},
 {path:'panel-negocio',component:PanelNegocioVisualComponent},
 {path:'panel-admin',component:PanelAdminVisualComponent},
 {path:'**',redirectTo:''}
];
