import { Component, OnInit, inject, ChangeDetectorRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Button } from '../../shared/components/button/button';
import { AccountStatsComponent } from '../../components/account-stats/account-stats';
import { AccountPlantsComponent } from '../../components/account-plants/account-plants';
import { AuthService } from '../../shared/services/auth.service';
import { GardenService } from '../../shared/services/garden.service';
import { Plant, User } from '../../shared/interfaces/interfaces';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-personal-account',
  standalone: true,
  imports: [CommonModule, Button, RouterLink, AccountStatsComponent, AccountPlantsComponent],
  templateUrl: './personal-account.html',
  styleUrl: './personal-account.css'
})
export class PersonalAccount implements OnInit {
  authService = inject(AuthService);
  gardenService = inject(GardenService);
  cdr = inject(ChangeDetectorRef);

  user = signal<User | null>(null);
  allPlants: Plant[] = [];

  groupedPlants: any[] = [];
  filteredPlants: any[] = [];

  chartData = {
    vegetables: 0,
    berries: 0,
    flowers: 0,
    herbs: 0
  };

  searchQuery: string = '';
  selectedCategory: string = 'Все';
  categories = ['Все', 'Овощи', 'Ягоды', 'Цветы', 'Зелень'];

  openDatesFor = signal<string[]>([]);

  get openDates(): string[] {
    return this.openDatesFor();
  }

  ngOnInit() {
    const current = this.authService.getCurrentUser();
    if (current) {
      this.user.set(current);
      forkJoin({
        plants: this.gardenService.getPlants(),
        user: this.gardenService.getUser(current.id)
      }).subscribe({
        next: (res) => {
          this.user.set(res.user);
          this.allPlants = res.plants;
          this.processUserPlants();
          this.cdr.detectChanges();
        },
        error: (err) => console.error('Ошибка загрузки профиля:', err)
      });
    }
  }

  get myPlantsFull() {
    return this.groupedPlants;
  }

  get totalPlantedCount(): number {
    return this.groupedPlants.reduce((sum, plant) => sum + plant.count, 0);
  }

  processUserPlants() {
    const u = this.user();
    if (!u || !u.plants) return;

    const uniquePlantIds = [...new Set(u.plants.map(up => up.plantId))];

    this.groupedPlants = uniquePlantIds.map(plantId => {
      const fullPlant = this.allPlants.find(p => p.id === plantId);
      const userPlantings = u.plants.filter(up => up.plantId === plantId);

      return {
        ...fullPlant,
        count: userPlantings.length,
        dates: userPlantings.map(up => up.plantedAt).sort()
      };
    }).filter(plant => plant.name !== undefined);

    this.filteredPlants = [...this.groupedPlants];
    this.calculateChart();
  }

  calculateChart() {
    const total = this.totalPlantedCount;

    if (total === 0) {
      this.chartData = { vegetables: 0, berries: 0, flowers: 0, herbs: 0 };
      return;
    }

    const veg = this.groupedPlants.filter(p => p.category === 'Овощи').reduce((sum, p) => sum + p.count, 0);
    const ber = this.groupedPlants.filter(p => p.category === 'Ягоды').reduce((sum, p) => sum + p.count, 0);
    const flo = this.groupedPlants.filter(p => p.category === 'Цветы').reduce((sum, p) => sum + p.count, 0);
    const her = this.groupedPlants.filter(p => p.category === 'Зелень').reduce((sum, p) => sum + p.count, 0);

    this.chartData.vegetables = Math.round((veg / total) * 100);
    this.chartData.berries = Math.round((ber / total) * 100);
    this.chartData.flowers = Math.round((flo / total) * 100);
    this.chartData.herbs = Math.round((her / total) * 100);
  }

  applyFilters() {
    this.filteredPlants = this.groupedPlants.filter(p => {
      const matchSearch = p.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        p.sort.toLowerCase().includes(this.searchQuery.toLowerCase());
      const matchCategory = this.selectedCategory === 'Все' || p.category === this.selectedCategory;
      return matchSearch && matchCategory;
    });
  }

  onSearchChange(query: string) {
    this.searchQuery = query;
    this.applyFilters();
  }

  onCategoryChange(cat: string) {
    this.selectedCategory = cat;
    this.applyFilters();
  }

  toggleDates(plantId: string) {
    const current = this.openDatesFor();
    if (current.includes(plantId)) {
      this.openDatesFor.set(current.filter(id => id !== plantId));
    } else {
      this.openDatesFor.set([...current, plantId]);
    }
  }
}
