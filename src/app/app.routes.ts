import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Auth (blank layout) — matched before the layout shells
  { path: 'login', loadComponent: () => import('./pages/public/login.component').then((m) => m.LoginPageComponent) },
  { path: 'registro', loadComponent: () => import('./pages/public/register.component').then((m) => m.RegisterPageComponent) },

  // App (guarded, sidebar layout)
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./components/layout/app-layout.component').then((m) => m.AppLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/app/dashboard.component').then((m) => m.DashboardPageComponent) },
      { path: 'ordens', loadComponent: () => import('./pages/app/service-orders.component').then((m) => m.ServiceOrdersPageComponent) },
      { path: 'agenda', loadComponent: () => import('./pages/app/agenda.component').then((m) => m.AgendaPageComponent) },
      { path: 'veiculos', loadComponent: () => import('./pages/app/vehicles.component').then((m) => m.VehiclesPageComponent) },
      { path: 'pecas', loadComponent: () => import('./pages/app/parts.component').then((m) => m.PartsPageComponent) },
      { path: 'clientes', loadComponent: () => import('./pages/app/clients.component').then((m) => m.ClientsPageComponent) },
      { path: 'configuracoes', loadComponent: () => import('./pages/app/settings.component').then((m) => m.SettingsPageComponent) },
    ],
  },

  // Public site (navbar + footer)
  {
    path: '',
    loadComponent: () => import('./components/layout/public-layout.component').then((m) => m.PublicLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/public/home.component').then((m) => m.HomePageComponent) },
      { path: 'servicos', loadComponent: () => import('./pages/public/services.component').then((m) => m.ServicesPageComponent) },
      { path: 'agendar', loadComponent: () => import('./pages/public/booking.component').then((m) => m.BookingPageComponent) },
      { path: 'sobre', loadComponent: () => import('./pages/public/about.component').then((m) => m.AboutPageComponent) },
      { path: 'contato', loadComponent: () => import('./pages/public/contact.component').then((m) => m.ContactPageComponent) },
    ],
  },

  // 404
  { path: '**', loadComponent: () => import('./pages/app/not-found.component').then((m) => m.NotFoundPageComponent) },
];
