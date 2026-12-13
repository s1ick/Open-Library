import {
  Component,
  signal,
  inject,
  computed,
} from '@angular/core';
import { ItemBookComponent } from '../item-book/item-book.component';
import { MatDialog } from '@angular/material/dialog';
import { Book, BooksService } from '../books.service';
import { NoDataComponent } from '../no-data/no-data.component';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-list-books',
  standalone: true,
  imports: [
    CommonModule,
    NoDataComponent,
    MatButtonModule,
    MatCardModule,
  ],
  templateUrl: './list-books.component.html',
  styleUrls: ['./list-books.component.scss'],
})
export class ListBooksComponent {
  private booksService = inject(BooksService);
  private dialog = inject(MatDialog);

  readonly error = this.booksService.error.asReadonly();
  readonly searched = computed(() => this.booksService.response() !== null);

  pathImg = signal('https://covers.openlibrary.org/');

  books = computed(() => this.booksService.getBooks());
  isLoading = computed(() => this.booksService.loader());
  hasBooks = computed(() => this.books().length > 0);
  bookCount = computed(() => this.booksService.getBookCount());

  openDialog(book: Book): void {
    this.dialog.open(ItemBookComponent, {
      width: '800px',
      data: book,
    });
  }

  onImageLoad(event: Event): void {
    const target = event.target as HTMLImageElement;
    if (target && target.naturalHeight === 1) {
      target.src =
        'images/no-data.svg';
    }
  }

  getCoverUrl(book: Book): string {
    const coverId = book.cover_i;
    if (coverId) {
      return `${this.pathImg()}b/id/${coverId}-M.jpg`;
    }
    return 'images/no-data.svg';
  }

  getAuthors(book: Book): string {
    return book.author_name?.join(', ') || 'Unknown Author';
  }

  getFirstPublishYear(book: Book): string {
    return book.first_publish_year?.toString() || 'Unknown';
  }
}
