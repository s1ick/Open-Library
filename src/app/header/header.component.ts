import { Component, inject } from '@angular/core';
import { BooksService } from '../books.service';
import { FavoritesService } from '../favorites.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  readonly library = inject(BooksService);
  readonly favorites = inject(FavoritesService);

  toggleView(): void {
    this.library.showingFavorites.update(active => !active);
  }
}
