import {Component,inject} from '@angular/core';
import {RouterOutlet,RouterLink,RouterLinkActive,Router} from '@angular/router';
import {AuthService} from './core/services/auth.service';
@Component({selector:'app-root',standalone:true,imports:[RouterOutlet,RouterLink,RouterLinkActive],templateUrl:'./app.html',styleUrl:'./app.css'})
export class App {readonly authService=inject(AuthService);private router=inject(Router);salir(){this.authService.logout();void this.router.navigateByUrl('/');}}
