import { Routes } from '@angular/router';
import { LoginComponent } from './login/login';
import { LenguajeComponent } from './lenguaje/lenguaje';
import { DashboardComponent } from './dashboard/dashboard';
import { MateriaComponent } from './materia/materia';

export const routes: Routes = [
    { path: '', redirectTo: 'login', pathMatch: 'full' },
    { path: 'login', component: LoginComponent},
    { path: 'dashboard', component: DashboardComponent },
    { path: 'admin/lenguajes', component: LenguajeComponent },
    { path: 'admin/materias', component: MateriaComponent },
];
