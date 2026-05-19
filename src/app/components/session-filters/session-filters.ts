import { Component, inject } from '@angular/core';
import {
  FeaturedFilter,
  FrameworkFilter,
  LevelFilter,
} from '../../models/session.model';
import { SessionService } from '../../services/session';

@Component({
  selector: 'app-session-filters',
  templateUrl: './session-filters.html',
  styleUrl: './session-filters.css',
})
export class SessionFilters {
  protected readonly sessionService = inject(SessionService);
  protected readonly frameworks: FrameworkFilter[] = ['All', 'Angular', 'React'];
  protected readonly levels: LevelFilter[] = [
    'All',
    'Beginner',
    'Intermediate',
    'Advanced',
  ];
  protected readonly featuredOptions: FeaturedFilter[] = ['All', 'Yes', 'No'];

  protected updateSearchTerm(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.sessionService.searchTerm.set(input.value);
  }

  protected updateFramework(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.sessionService.selectedFramework.set(select.value as FrameworkFilter);
  }

  protected updateLevel(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.sessionService.selectedLevel.set(select.value as LevelFilter);
  }

  protected updateFeatured(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.sessionService.selectedFeatured.set(select.value as FeaturedFilter);
  }
}
