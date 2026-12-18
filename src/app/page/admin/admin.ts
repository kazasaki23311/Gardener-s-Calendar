import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { GardenService } from '../../shared/services/garden.service';
import { AuthService } from '../../shared/services/auth.service';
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
  private authService = inject(AuthService);

  plants = signal<Plant[]>([]);
  users = signal<User[]>([]);
  catalog = signal<Record<string, Plant>>({});

  form = {
    name: '',
    sort: '',
    category: 'Овощи',
    icon: '🌱',
    watering: 0,
    fertilizing: 0,
    ripeningDays: 0,
    isPeriodic: false,
    actionLabel: ''
  };

  editingId = signal<string | null>(null);

  categories = ['Овощи', 'Ягоды', 'Цветы', 'Зелень'];
  icons = [
    '🍅', '🥒', '🥕', '🥔', '🌽', '🫑', '🍆', '🥬', '🥦', '🧅', '🧄',
    '🫛', '🥜', '🌶️', '🍄', '🫒', '🥬', '🥦',
    '🌸', '🌺', '🌻', '🌼', '🌷', '💐', '🏵️',
    '🌿', '🌱', '🌾', '🌵', '🪴',
    '🍓', '🫐', '🍇', '🍒',
  ];

  confirmAction = signal<{ type: 'plant' | 'user'; item: any } | null>(null);

  usersWithPlants = computed(() => {
    const cat = this.catalog();
    return this.users().map(u => ({
      ...u,
      plantsDetailed: (u.plants ?? [])
        .filter(up => cat[up.plantId])
        .map(up => ({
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

  allowOnlyDigits(event: KeyboardEvent) {
    const allowed = ['0','1','2','3','4','5','6','7','8','9','Backspace','Delete','ArrowLeft','ArrowRight','Tab'];
    if (!allowed.includes(event.key)) {
      event.preventDefault();
    }
  }

  editPlant(plant: Plant) {
    this.editingId.set(plant.id);
    this.form = {
      name: plant.name,
      sort: plant.sort,
      category: plant.category,
      icon: plant.icon || '🌱',
      watering: plant.watering,
      fertilizing: plant.fertilizing,
      ripeningDays: plant.ripeningDays,
      isPeriodic: plant.isPeriodic ?? false,
      actionLabel: plant.actionLabel ?? ''
    };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  cancelEdit() {
    this.editingId.set(null);
    this.form = {
      name: '',
      sort: '',
      category: 'Овощи',
      icon: '🌱',
      watering: 2,
      fertilizing: 14,
      ripeningDays: 60,
      isPeriodic: false,
      actionLabel: ''
    };
  }

  savePlant() {
    if (!this.form.name.trim() || !this.form.sort.trim()) return;

    const watering = Number(this.form.watering);
    const fertilizing = Number(this.form.fertilizing);
    const ripeningDays = Number(this.form.ripeningDays);

    if (
      !Number.isFinite(watering) || watering < 0 || watering > 365 ||
      !Number.isFinite(fertilizing) || fertilizing < 0 || fertilizing > 365 ||
      !Number.isFinite(ripeningDays) || ripeningDays < 0 || ripeningDays > 3650
    ) {
      return;
    }

    const payload: Omit<Plant, 'id'> = {
      name: this.form.name.trim(),
      sort: this.form.sort.trim(),
      category: this.form.category,
      icon: this.form.icon,
      watering,
      fertilizing,
      ripeningDays,
      isPeriodic: !!this.form.isPeriodic,
      actionLabel: this.form.actionLabel.trim()
    };

    const id = this.editingId();

    if (id) {
      this.gardenService.updatePlant(id, payload).subscribe({
        next: (updated) => {
          this.plants.update(list => list.map(p => p.id === id ? updated : p));
          this.catalog.update(cat => ({ ...cat, [id]: updated }));
          this.cancelEdit();
        },
        error: (err) => console.error(err)
      });
    } else {
      this.gardenService.createPlant(payload).subscribe({
        next: (created) => {
          this.plants.update(list => [...list, created]);
          this.catalog.update(cat => ({ ...cat, [created.id]: created }));
          this.cancelEdit();
        },
        error: (err) => console.error(err)
      });
    }
  }

  askDeletePlant(plant: Plant) {
    this.confirmAction.set({ type: 'plant', item: plant });
  }

  askDeleteUser(user: User) {
    if (user.login === 'admin') return;
    this.confirmAction.set({ type: 'user', item: user });
  }

  cancelConfirm() {
    this.confirmAction.set(null);
  }

  confirmYes() {
    const action = this.confirmAction();
    if (!action) return;

    if (action.type === 'plant') {
      const plant: Plant = action.item;
      this.gardenService.deletePlant(plant.id).subscribe({
        next: () => {
          this.plants.update(list => list.filter(p => p.id !== plant.id));
          this.catalog.update(cat => {
            const copy = { ...cat };
            delete copy[plant.id];
            return copy;
          });
        },
        error: (err) => console.error(err)
      });
    } else {
      const user: User = action.item;
      this.authService.deleteUser(user.id).subscribe({
        next: () => {
          this.users.update(list => list.filter(u => u.id !== user.id));
        },
        error: (err) => console.error(err)
      });
    }

    this.confirmAction.set(null);
  }
}
