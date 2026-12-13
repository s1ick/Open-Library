import { HttpClient } from '@angular/common/http';
import { Injectable, signal, inject } from '@angular/core';
import { catchError, finalize, Observable, of, tap } from 'rxjs';

export interface Book {
  key: string;
  title: string;
  author_name?: string[];
  first_publish_year?: number;
  isbn?: string[];
  cover_i?: number;
}

export interface BookSearchResponse {
  docs: Book[];
  numFound: number;
  start: number;
}

@Injectable({
  providedIn: 'root',
})
export class BooksService {
  private http = inject(HttpClient);

  response = signal<BookSearchResponse | null>(null);
  loader = signal(false);
  error = signal<string | null>(null);

  searchTitle(author: string): Observable<BookSearchResponse> {
    this.loader.set(true);
    this.error.set(null);

    return this.http.get<BookSearchResponse>('https://openlibrary.org/search.json', {
      params: { author: author.trim(), fields: 'key,title,author_name,first_publish_year,isbn,cover_i,subject,publisher' },
    }).pipe(
      tap(response => this.response.set(response)),
      catchError(() => {
        this.response.set(null);
        this.error.set('Failed to load books. Please try again.');
        return of({ docs: [], numFound: 0, start: 0 });
      }),
      finalize(() => this.loader.set(false))
    );
  }

  clearSearchResults(): void {
    this.error.set(null);
    this.response.set(null);
  }

  getBookCount() {
    return this.response()?.numFound ?? 0;
  }

  getBooks() {
    return this.response()?.docs ?? [];
  }
}
