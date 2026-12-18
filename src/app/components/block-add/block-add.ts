import { Component, Input, Output, EventEmitter, OnInit, inject, ChangeDetectorRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Button } from '../../shared/components/button/button';
import { ModalComponent } from '../../shared/components/modal/modal';
import { PlantFiltersComponent } from '../plant-filters/plant-filters';
import { AuthService } from '../../shared/services/auth.service';
import { GardenService } from '../../shared/services/garden.service';
import { Plant } from '../../shared/interfaces/interfaces';

@Component({
  selector: 'block-add',
  imports: [CommonModule, FormsModule, Button, ModalComponent, PlantFiltersComponent],
  templateUrl: './block-add.html',
  styleUrl: './block-add.css',
})
export class BlockAdd implements OnInit {
  private authService = inject(AuthService);
  private gardenService = inject(GardenService);
  private cdr = inject(ChangeDetectorRef);

  @Input() selectedDate: Date | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() plantsSelected = new EventEmitter<string[]>();
  isAuthModalOpen = signal(false);

  searchQuery: string = '';
  selectedCategory: string = 'Все';
  categories = ['Все', 'Овощи', 'Ягоды', 'Цветы', 'Зелень'];

  plants: Plant[] = [];
  selectedPlantIds = signal<string[]>([]);

  ngOnInit() {
    this.gardenService.getPlants().subscribe({
      next: (data) => {
        this.plants = data;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Ошибка загрузки базы растений:', err),
    });
  }

  get filteredPlants(): Plant[] {
    if (!this.plants) return [];
    return this.plants.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        p.sort.toLowerCase().includes(this.searchQuery.toLowerCase());
      const matchesCategory = this.selectedCategory === 'Все' || p.category === this.selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }

  onSearchChange(query: string) {
    this.searchQuery = query;
  }

  onCategoryChange(cat: string) {
    this.selectedCategory = cat;
  }

  togglePlant(id: string) {
    const current = this.selectedPlantIds();
    if (current.includes(id)) {
      this.selectedPlantIds.set(current.filter(x => x !== id));
    } else {
      this.selectedPlantIds.set([...current, id]);
    }
  }

  isSelected(id: string): boolean {
    return this.selectedPlantIds().includes(id);
  }

  onClose() {
    this.close.emit();
  }

  onConfirm() {
    const user = this.authService.getCurrentUser();
    if (!user) {
      this.isAuthModalOpen.set(true);
      return;
    }
    const ids = this.selectedPlantIds();
    if (ids.length > 0) {
      this.plantsSelected.emit(ids);
    }
  }
}
