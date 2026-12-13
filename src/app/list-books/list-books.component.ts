import { Component, computed, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Book, BooksService } from '../books.service';
import { FavoritesService } from '../favorites.service';
import { cover, replaceMissingCover } from '../cover';
import { NoDataComponent } from '../no-data/no-data.component';

@Component({
  selector: 'app-list-books',
  imports: [NoDataComponent],
  templateUrl: './list-books.component.html',
  styleUrl: './list-books.component.scss',
})
export class ListBooksComponent {
  private readonly dialog = inject(MatDialog);
  private readonly favorites = inject(FavoritesService);
  readonly library = inject(BooksService);
  readonly saved = this.library.showingFavorites;
  readonly books = computed(() => this.saved() ? this.favorites.books() : this.library.results()?.docs ?? []);
  readonly cover = cover;
  readonly fallback = replaceMissingCover;

  async openDialog(book: Book): Promise<void> {
    const { ItemBookComponent } = await import('../item-book/item-book.component');
    this.dialog.open(ItemBookComponent, { width: '680px', maxWidth: '94vw', data: book });
  }
}
