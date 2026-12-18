import { Component, Input, output } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { PlantFiltersComponent } from '../plant-filters/plant-filters';

@Component({
  selector: 'app-account-plants',
  standalone: true,
  imports: [CommonModule, DatePipe, PlantFiltersComponent],
  templateUrl: './account-plants.html',
  styleUrl: './account-plants.css'
})
export class AccountPlantsComponent {
  @Input() plants: any[] = [];
  @Input() categories: string[] = [];
  @Input() selectedCategory: string = 'Все';
  @Input() searchQuery: string = '';
  @Input() openDatesFor: string[] = [];

  searchChanged = output<string>();
  categoryChanged = output<string>();
  toggleDates = output<string>();
  deletePlanting = output<{ plantId: string; date: string }>();
}
