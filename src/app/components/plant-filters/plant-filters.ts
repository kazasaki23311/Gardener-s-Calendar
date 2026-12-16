import { Component, Input, OnInit, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl } from '@angular/forms';
import { Button } from '../../shared/components/button/button';
import { MainInput } from '../../shared/components/main-input/main-input';

@Component({
  selector: 'app-plant-filters',
  standalone: true,
  imports: [CommonModule, Button, MainInput],
  templateUrl: './plant-filters.html',
  styleUrl: './plant-filters.css'
})
export class PlantFiltersComponent implements OnInit {
  @Input() categories: string[] = [];
  @Input() selectedCategory: string = 'Все';
  @Input() searchQuery: string = '';

  searchChanged = output<string>();
  categoryChanged = output<string>();
  searchControl = new FormControl('');

  ngOnInit() {
    this.searchControl.valueChanges.subscribe(value => {
      this.searchQuery = value ?? '';
      this.searchChanged.emit(this.searchQuery);
    });
  }

  onCategorySelect(cat: string) {
    this.selectedCategory = cat;
    this.categoryChanged.emit(cat);
  }
}
