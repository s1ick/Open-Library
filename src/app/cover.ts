import type { Book } from './books.service';

const placeholder = 'images/no-data.svg';

export function cover(book: Book, size: 'M' | 'L' = 'M'): string {
  return book.cover_i
    ? 'https://covers.openlibrary.org/b/id/' + book.cover_i + '-' + size + '.jpg?default=false'
    : placeholder;
}

export function replaceMissingCover(event: Event): void {
  const image = event.target as HTMLImageElement;
  if (image.getAttribute('src') !== placeholder) image.src = placeholder;
}
