import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { GardenService } from '../../shared/services/garden.service';
import { Button } from '../../shared/components/button/button';
import { Plant, User } from '../../shared/interfaces/interfaces';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, Button],
  templateUrl: './admin.html',
  styleUrl: './admin.css'
})
export class Admin implements OnInit {
  private gardenService = inject(GardenService);

  plants = signal<Plant[]>([]);
  users = signal<User[]>([]);
  catalog = signal<Record<string, Plant>>({});

  // форма добавления растения
  form = {
    name: '',
    sort: '',
    category: 'Овощи',
    icon: '🌱',
    watering: 2,
    fertilizing: 14,
    ripeningDays: 60
  };

  categories = ['Овощи', 'Ягоды', 'Цветы', 'Зелень'];
  icons = [
    '🍅', '🥒', '🥕', '🥔', '🌽', '🫑', '🍆', '🥬', '🥦', '🧅', '🧄', '🥗',
    '🫛', '🥜', '🌶️', '🍄', '🥑', '🫒', '🥬', '🥦',
    '🌸', '🌺', '🌻', '🌼', '🌷', '💐', '🏵️',
    '🌿', '🌱', '🍃', '🌾', '🌵', '🪴', '🌳', '🌲',
    '🍓', '🫐', '🍇', '🍒', '🍑', '🍎', '🍐'
  ];

  errorMessage = '';
  successMessage = '';

  // связка user + его растения (названия)
  usersWithPlants = computed(() => {
    const cat = this.catalog();
    return this.users().map(u => ({
      ...u,
      plantsDetailed: (u.plants ?? []).map(up => ({
        plantId: up.plantId,
        plantedAt: up.plantedAt,
        name: cat[up.plantId]?.name ?? up.plantId,
        sort: cat[up.plantId]?.sort ?? ''
      }))
    }));
  });

  ngOnInit() {
    forkJoin({
      plants: this.gardenService.getPlants(),
      users: this.gardenService.getAllUsers()
    }).subscribe({
      next: ({ plants, users }) => {
        this.plants.set(plants);
        this.users.set(users);
        this.catalog.set(Object.fromEntries(plants.map(p => [p.id, p])));
      },
      error: (err) => console.error('Ошибка загрузки админки:', err)
    });
  }

  addPlant() {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.form.name.trim() || !this.form.sort.trim()) {
      this.errorMessage = 'Заполните название и сорт.';
      return;
    }

    const newPlant: Omit<Plant, 'id'> = {
      name: this.form.name.trim(),
      sort: this.form.sort.trim(),
      category: this.form.category,
      image: '', // без картинок
      icon: this.form.icon,
      watering: Number(this.form.watering) || 0,
      fertilizing: Number(this.form.fertilizing) || 0,
      ripeningDays: Number(this.form.ripeningDays) || 0
    };

    this.gardenService.createPlant(newPlant).subscribe({
      next: (created) => {
        this.plants.update(list => [...list, created]);
        this.catalog.update(cat => ({ ...cat, [created.id]: created }));
        this.successMessage = `Растение «${created.name}» добавлено.`;
        this.form = {
          name: '',
          sort: '',
          category: 'Овощи',
          icon: '🌱',
          watering: 2,
          fertilizing: 14,
          ripeningDays: 60
        };
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Не удалось добавить растение.';
      }
    });
  }
}
