import { Injectable, signal } from '@angular/core';
import type { Book } from './books.service';

const storageKey = 'open-library.favorites.v1';

function restore(): Book[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    if (!Array.isArray(data)) return [];
    return data.filter(book => typeof book?.key === 'string' && typeof book.title === 'string'
      && ['author_name', 'subject', 'publisher', 'isbn'].every(field =>
        book[field] == null || Array.isArray(book[field])));
  } catch {
    return [];
  }
}

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly items = signal(restore());
  readonly books = this.items.asReadonly();
  readonly storageError = signal(false);

  contains(book: Book): boolean {
    return this.books().some(item => item.key === book.key);
  }

  toggle(book: Book): void {
    // Limit large edition metadata to the fields displayed in the details dialog.
    const entry = { ...book, subject: book.subject?.slice(0, 8),
      publisher: book.publisher?.slice(0, 1), isbn: book.isbn?.slice(0, 1) };
    this.items.set(this.contains(book)
      ? this.books().filter(item => item.key !== book.key)
      : [...this.books(), entry]);
    try {
      localStorage.setItem(storageKey, JSON.stringify(this.books()));
      this.storageError.set(false);
    } catch {
      this.storageError.set(true);
    }
  }
}
