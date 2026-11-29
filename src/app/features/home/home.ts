import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Banner } from '../../shared/components/banner/banner';
import { Catalog } from '../catalog/catalog';
import { Contact } from '../contact/contact';
import { Featured } from '../featured/featured';
import { Scene } from '../scene/scene';
import { Hero } from './hero';

@Component({
  selector: 'app-home',
  imports: [Banner, Hero, Catalog, Scene, Featured, Contact],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-hero />
    <app-banner />
    <app-catalog />
    <app-scene />
    <app-featured />
    <app-contact />
  `,
})
export class Home {}
