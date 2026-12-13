import { CommonModule } from '@angular/common';
import { Component, ElementRef, ViewChild, signal, inject } from '@angular/core';
import { BooksService } from '../books.service';
import { EMPTY, Subject, switchMap, timer } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, FormsModule, MatFormFieldModule, MatInputModule, MatIconModule, MatButtonModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
})
export class HeaderComponent {
  @ViewChild('input') input!: ElementRef<HTMLInputElement>;

  private booksService = inject(BooksService);
  author = signal('');

  private readonly queries = new Subject<string>();

  constructor() {
    this.queries.pipe(
      switchMap(author => {
        this.booksService.clearSearchResults();
        // Cancel both the debounce and any active request on the next input.
        return author ? timer(400).pipe(
          switchMap(() => this.booksService.searchTitle(author))
        ) : EMPTY;
      }),
      takeUntilDestroyed()
    ).subscribe();
  }

  changeAuthor(value: string): void {
    this.author.set(value);
    this.queries.next(value.trim());
  }

  clearSearch(): void {
    this.changeAuthor('');
    this.input.nativeElement.focus();
  }
}
