import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import type { Book } from '../books.service';
import { FavoritesService } from '../favorites.service';
import { cover, replaceMissingCover } from '../cover';

@Component({
  selector: 'app-item-book',
  imports: [MatDialogModule, MatButtonModule],
  templateUrl: './item-book.component.html',
  styleUrl: './item-book.component.scss',
})
export class ItemBookComponent {
  readonly book = inject<Book>(MAT_DIALOG_DATA);
  readonly favorites = inject(FavoritesService);
  readonly imageUrl = cover(this.book, 'L');
  readonly fallback = replaceMissingCover;
}
