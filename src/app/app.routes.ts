import { Routes } from '@angular/router';
import { Footer } from './component/footer/footer';
import { Header } from './component/header/header';
import { Home } from './component/home/home';

export const routes: Routes = [
    { path: '', component: Home },
    { path: 'header', component: Header },
    { path: 'footer', component: Footer },
    { path: '', redirectTo: '', pathMatch: 'full' }
];
