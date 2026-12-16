import { Component, Input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-plant-filters',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './plant-filters.html',
  styleUrl: './plant-filters.css'
})
export class PlantFiltersComponent {
  @Input() categories: string[] = [];
  @Input() selectedCategory: string = 'Все';
  @Input() searchQuery: string = '';

  searchChanged = output<string>();
  categoryChanged = output<string>();

  onSearchInput() {
    this.searchChanged.emit(this.searchQuery);
  }

  onCategorySelect(cat: string) {
    this.selectedCategory = cat;
    this.categoryChanged.emit(cat);
  }
}
