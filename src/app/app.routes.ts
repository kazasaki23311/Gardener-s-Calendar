import { Routes } from '@angular/router';
import { Login} from './page/auth/login/login';
import { Register } from './page/auth/register/register';
import { Auth} from './page/auth/auth';
import { Calendar } from './page/calendar/calendar';
import { PersonalAccount } from './page/personal-account/personal-account';
import { authGuard, adminGuard } from './app.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/calendar', pathMatch: 'full' },
  { path: 'calendar', component: Calendar },
  {
    path: 'auth',
    component: Auth,
    children: [
      { path: '', redirectTo: 'login', pathMatch: 'full' },
      { path: 'login', component: Login },
      { path: 'register', component: Register },
    ]
  },
  { path: 'personal-account',
    loadComponent: () => import('./page/personal-account/personal-account').then(m => m.PersonalAccount),
    canActivate: [authGuard] },
  {
    path: 'admin',
    loadComponent: () => import('./page/admin/admin').then(m => m.Admin),
    canActivate: [adminGuard]
  },
];
