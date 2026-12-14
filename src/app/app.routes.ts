import { Routes } from '@angular/router';
import { API_REFERENCE_ROUTES } from './features/api-reference/api-reference.routes';
import { RequestHeadersComponent } from './features/request-headers/request-headers.component';
import { LoginComponent } from './features/login/login.component';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: '', pathMatch: 'full', redirectTo: 'api-reference' },
  { path: 'api-reference', canActivateChild: [authGuard], children: API_REFERENCE_ROUTES },
  { path: 'request-headers', component: RequestHeadersComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: 'api-reference' },
];
