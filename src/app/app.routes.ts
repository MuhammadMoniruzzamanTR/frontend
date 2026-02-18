import { Routes } from '@angular/router';
import { FirstComponent } from './first-component/first-component';
import { SecondComponent } from './second-component/second-component';
import { FaComponent } from './fa-component/fa-component';
import { FbComponent } from './fb-component/fb-component';
import { Login } from './login/login';
import { Register } from './register/register';
import { EnvironmentTestComponent } from './environment-test.component';
import { authGuard } from './services/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    component: Login,
    title: 'Login - Product Store'
  },
  {
    path: 'register',
    component: Register,
    title: 'Register - Product Store'
  },
  { 
    path: '', 
    component: FirstComponent,
    title: 'Home - Product Catalog',
    canActivate: [authGuard]
  },
  {
    path: 'products',
    component: FirstComponent,
    title: 'Products',
    canActivate: [authGuard]
  },
  { 
    path: 'first', 
    component: FirstComponent,
    title: 'Product Catalog',
    canActivate: [authGuard],
    children: [
      { path: 'fa-a', component: FaComponent, title: 'Child A' },
      { path: 'fa-b', component: FbComponent, title: 'Child B' }
    ]
  },
  { 
    path: 'second', 
    component: SecondComponent,
    title: 'Forms Demo',
    canActivate: [authGuard]
  },
  {
    path: 'env',
    component: EnvironmentTestComponent,
    title: 'Environment',
    canActivate: [authGuard]
  },
  {
    path: '**',
    redirectTo: '',
    pathMatch: 'full'
  }
];