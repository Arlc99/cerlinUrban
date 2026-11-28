import { Injectable, effect, signal } from '@angular/core';

const KEY = 'cerlinurban-likes';

/** "Me gusta" por gorra. Se guarda en el navegador hasta que exista un backend. */
@Injectable({ providedIn: 'root' })
export class FavoritesService {
  readonly liked = signal<ReadonlySet<string>>(this.load());

  constructor() {
    effect(() => {
      const data = JSON.stringify([...this.liked()]);
      try {
        localStorage.setItem(KEY, data);
      } catch {
        /* sin almacenamiento: funciona solo en memoria */
      }
    });
  }

  isLiked(id: string): boolean {
    return this.liked().has(id);
  }

  toggle(id: string): void {
    const next = new Set(this.liked());
    if (!next.delete(id)) next.add(id);
    this.liked.set(next);
  }

  private load(): Set<string> {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
      return new Set(Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : []);
    } catch {
      return new Set();
    }
  }
}
