import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Banner } from '../../shared/components/banner/banner';
import { About } from '../about/about';
import { Catalog } from '../catalog/catalog';
import { Contact } from '../contact/contact';
import { Featured } from '../featured/featured';
import { Hero } from './hero';

@Component({
  selector: 'app-home',
  imports: [Banner, Hero, Catalog, About, Featured, Contact],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-hero />
    <app-banner />
    <app-catalog />
    <app-about />
    <app-featured />
    <app-contact />
  `,
})
export class Home {}
