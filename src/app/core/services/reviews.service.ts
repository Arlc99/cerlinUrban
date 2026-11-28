import { Injectable, effect, signal } from '@angular/core';

export interface Review {
  id: string;
  productId: string;
  name: string;
  /** 1 a 5. */
  rating: number;
  comment: string;
  /** Fecha ISO. */
  date: string;
}

const KEY = 'cerlinurban-reviews';

/**
 * Comentarios y calificaciones. Por ahora se guardan solo en este navegador;
 * para compartirlos entre visitantes habrá que conectarlos a la API.
 */
@Injectable({ providedIn: 'root' })
export class ReviewsService {
  readonly reviews = signal<Review[]>(this.load());

  constructor() {
    effect(() => {
      const data = JSON.stringify(this.reviews());
      try {
        localStorage.setItem(KEY, data);
      } catch {
        /* sin almacenamiento: funciona solo en memoria */
      }
    });
  }

  forProduct(productId: string): Review[] {
    return this.reviews()
      .filter((r) => r.productId === productId)
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  /** Promedio y cantidad de calificaciones de una gorra. */
  summary(productId: string): { average: number; count: number } {
    const list = this.reviews().filter((r) => r.productId === productId);
    if (!list.length) return { average: 0, count: 0 };
    return { average: list.reduce((s, r) => s + r.rating, 0) / list.length, count: list.length };
  }

  add(productId: string, name: string, rating: number, comment: string): void {
    const review: Review = {
      id: crypto.randomUUID(),
      productId,
      name: name.trim().slice(0, 40),
      rating: Math.min(5, Math.max(1, Math.round(rating))),
      comment: comment.trim().slice(0, 400),
      date: new Date().toISOString(),
    };
    this.reviews.update((list) => [review, ...list]);
  }

  private load(): Review[] {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
      return Array.isArray(parsed) ? (parsed as Review[]) : [];
    } catch {
      return [];
    }
  }
}
