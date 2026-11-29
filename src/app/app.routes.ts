import { Routes } from '@angular/router';
import { Home } from './features/home/home';

export const routes: Routes = [
  { path: '', component: Home, title: 'CerlinUrban | Gorras con estilo y actitud' },
  {
    path: 'pago',
    title: 'Pagar | CerlinUrban',
    loadComponent: () => import('./features/checkout/checkout').then((m) => m.Checkout),
  },
  {
    path: 'pago/resultado',
    title: 'Resultado del pago | CerlinUrban',
    loadComponent: () => import('./features/checkout/payment-result').then((m) => m.PaymentResult),
  },
  { path: '**', redirectTo: '' },
];
