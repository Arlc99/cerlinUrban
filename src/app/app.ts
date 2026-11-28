import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Home } from './features/home/home';
import { CartDrawer } from './shared/components/cart-drawer/cart-drawer';
import { ProductModal } from './shared/components/product-modal/product-modal';
import { Footer } from './shared/components/footer/footer';
import { Navbar } from './shared/components/navbar/navbar';
import { WhatsappButton } from './shared/components/whatsapp-button/whatsapp-button';

@Component({
  selector: 'app-root',
  imports: [CartDrawer, ProductModal, Navbar, Home, Footer, WhatsappButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-navbar />
    <main>
      <app-home />
    </main>
    <app-footer />
    <app-whatsapp-button />
    <app-product-modal />
    <app-cart-drawer />
  `,
})
export class App {}
