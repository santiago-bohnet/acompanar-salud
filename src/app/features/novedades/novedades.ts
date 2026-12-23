import { Component } from '@angular/core';

import { NewsItem, novedades } from '../../content';

type NewsCategory = 'Capacitaciones' | 'Servicios' | 'Actividades' | 'Comunicados';


@Component({
  selector: 'app-novedades',
  imports: [],
  templateUrl: './novedades.html',
  styleUrl: './novedades.css',
})
export class Novedades {
  readonly whatsappUrl = 'https://wa.me/5492996110442';
  readonly instagramUrl = '#'; // TODO: completar con URL real de Instagram.
  readonly facebookUrl = '#'; // TODO: completar con URL real de Facebook.
  readonly filters: Array<'Todas' | NewsCategory> = ['Todas', 'Capacitaciones', 'Servicios', 'Actividades', 'Comunicados'];
  activeFilter: 'Todas' | NewsCategory = 'Todas';
  selectedNews: NewsItem | null = null;

  readonly featured = novedades.find(item => item.destacado) ?? null;
  readonly news = novedades;

  get filteredNews(): NewsItem[] {
    return this.activeFilter === 'Todas' ? this.news.filter(item => item !== this.featured) : this.news.filter((item) => item.category === this.activeFilter);
  }

  setFilter(filter: 'Todas' | NewsCategory): void {
    this.activeFilter = filter;
    this.selectedNews = null;
  }

  openNews(item: NewsItem): void {
    this.selectedNews = item;
  }

  closeNews(): void {
    this.selectedNews = null;
  }
}
