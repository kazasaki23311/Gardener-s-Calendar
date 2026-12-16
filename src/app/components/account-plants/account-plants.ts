import { Component, Input, Output, EventEmitter } from '@angular/core';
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

  @Output() searchChanged = new EventEmitter<string>();
  @Output() categoryChanged = new EventEmitter<string>();
  @Output() toggleDates = new EventEmitter<string>();
  @Output() deletePlanting = new EventEmitter<{ plantId: string, date: string }>();
}
