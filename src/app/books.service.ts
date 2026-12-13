import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, startWith, Subject, switchMap, timer } from 'rxjs';

export interface Book {
  key: string;
  title: string;
  author_name?: string[];
  first_publish_year?: number;
  isbn?: string[];
  cover_i?: number;
  subject?: string[];
  publisher?: string[];
}

interface Results {
  docs: Book[];
  numFound: number;
}

type SearchState =
  | { status: 'idle' | 'loading' | 'error' }
  | { status: 'ready'; results: Results };

@Injectable({ providedIn: 'root' })
export class BooksService {
  private readonly http = inject(HttpClient);
  private readonly queries = new Subject<string>();
  readonly showingFavorites = signal(false);
  readonly search = toSignal(this.queries.pipe(
    // Cancel both the pending timer and any HTTP request immediately on input.
    switchMap(author => author ? timer(350).pipe(
      switchMap(() => this.http.get<Results>('https://openlibrary.org/search.json', {
        params: { author, limit: 30, fields: 'key,title,author_name,first_publish_year,isbn,cover_i,subject,publisher' },
      })),
      map((results): SearchState => ({ status: 'ready', results })),
      catchError(() => of<SearchState>({ status: 'error' })),
      startWith({ status: 'loading' } as const),
    ) : of<SearchState>({ status: 'idle' })),
  ), { initialValue: { status: 'idle' } as const });

  readonly results = computed(() => {
    const search = this.search();
    return search.status === 'ready' ? search.results : null;
  });

  find(author: string): void {
    this.showingFavorites.set(false);
    this.queries.next(author.trim());
  }
}
