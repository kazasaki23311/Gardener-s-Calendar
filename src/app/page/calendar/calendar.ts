import { Component, computed, inject, OnInit, signal, viewChild  } from '@angular/core';
import { BlockCalendar } from '../../components/block-calendar/block-calendar';
import { BlockAction } from '../../components/block-action/block-action';
import { BlockAdd } from '../../components/block-add/block-add';
import { AuthService } from '../../shared/services/auth.service';
import { GardenService } from '../../shared/services/garden.service';
import { User, Plant, DayEvents, UserPlant } from '../../shared/interfaces/interfaces';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'calendar',
  standalone: true,
  imports: [CommonModule, BlockCalendar, BlockAction, BlockAdd],
  templateUrl: './calendar.html',
  styleUrl: './calendar.css'
})
export class Calendar implements OnInit {
  private gardenService = inject(GardenService);
  public authService = inject(AuthService);
  calendarRef = viewChild<BlockCalendar>('calendarRef');

  selectedDate = signal<Date | null>(null);
  isAddOpen = signal(false);

  user = signal<User | null>(null);
  plantsCatalog = signal<Record<string, Plant>>({});

  selectedDayEvents = computed<DayEvents>(() => {
    const date = this.selectedDate();
    const u = this.user();
    if (!date || !u) return { watered: [], fertilized: [], harvested: [] };
    const dateStr = this.fmt(date);
    const events = u.events[dateStr] ?? { watered: [], fertilized: [], harvested: [] };
    const plantsAtThisDate = u.plants.filter(p => p.plantedAt <= dateStr);
    return {
      watered: (events.watered ?? []).filter(id => plantsAtThisDate.some(p => p.plantId === id)),
      fertilized: (events.fertilized ?? []).filter(id => plantsAtThisDate.some(p => p.plantId === id)),
      harvested: (events.harvested ?? []).filter(id => plantsAtThisDate.some(p => p.plantId === id)),
    };
  });

  selectedDayPlans = computed(() => {
    const date = this.selectedDate();
    const catalog = this.plantsCatalog();
    const userPlants = this.user()?.plants ?? [];
    const plans = { watering: [] as string[], fertilizing: [] as string[], harvest: [] as string[] };
    if (!date) return plans;

    const dateStr = this.fmt(date);
    const dayEvents: DayEvents = this.user()?.events[dateStr] ?? { watered: [], fertilized: [], harvested: [] };
    const wateredSet = new Set(dayEvents.watered ?? []);
    const fertilizedSet = new Set(dayEvents.fertilized ?? []);
    const harvestedSet = new Set(dayEvents.harvested ?? []);

    const current = new Date(date);
    current.setHours(0, 0, 0, 0);

    for (const up of userPlants) {
      const plantInfo = catalog[up.plantId];
      if (!plantInfo) continue;
      const plantedDate = new Date(up.plantedAt);
      plantedDate.setHours(0, 0, 0, 0);
      const diffDays = Math.floor((current.getTime() - plantedDate.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays < 0) continue;

      if (plantInfo.watering > 0 && diffDays % plantInfo.watering === 0 && !wateredSet.has(up.plantId)) {
        plans.watering.push(up.plantId);
      }
      if (plantInfo.fertilizing > 0 && diffDays % plantInfo.fertilizing === 0 && !fertilizedSet.has(up.plantId)) {
        plans.fertilizing.push(up.plantId);
      }
      if (plantInfo.ripeningDays > 0) {
        const isHarvestDay = plantInfo.isPeriodic
          ? diffDays > 0 && diffDays % plantInfo.ripeningDays === 0
          : diffDays === plantInfo.ripeningDays;

        if (isHarvestDay && !harvestedSet.has(up.plantId)) {
          plans.harvest.push(up.plantId);
        }
      }
    }
    return plans;
  });

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.gardenService.getUser(user.id).subscribe(u => this.user.set(u));
      } else {
        this.user.set(null);
      }
    });
    this.gardenService.getPlants().subscribe(plants => {
      this.plantsCatalog.set(Object.fromEntries(plants.map(p => [p.id, p])));
    });
  }

  onDaySelected(date: Date) {
    this.selectedDate.set(date);
  }

  closeAction() {
    this.selectedDate.set(null);
    this.calendarRef()?.clearSelection();
  }

  openAdd() {
    this.isAddOpen.set(true);
  }

  closeAdd() {
    this.isAddOpen.set(false);
  }

  onActionToggled(event: { plantId: string; action: 'watered' | 'fertilized' | 'harvested'; on: boolean }) {
    const sel = this.selectedDate();
    const u = this.user();
    if (!sel || !u) return;
    const date = this.fmt(sel);
    const day: DayEvents = { ...(u.events[date] ?? {}) };
    const set = new Set(day[event.action] ?? []);
    event.on ? set.add(event.plantId) : set.delete(event.plantId);
    if (set.size) day[event.action] = [...set];
    else delete day[event.action];
    const events = { ...u.events };
    if (day.watered?.length || day.fertilized?.length || day.harvested?.length) {
      events[date] = day;
    } else {
      delete events[date];
    }
    this.saveUser({ events });
  }

  onPlantSelected(plantIds: string[]) {
    const sel = this.selectedDate();
    const u = this.user();
    if (!sel || !u) return;
    const date = this.fmt(sel);
    const currentPlants = u.plants ?? [];
    const existingKeys = new Set(
      currentPlants.map(p => `${p.plantId}_${p.plantedAt}`)
    );
    const added: UserPlant[] = plantIds
      .filter(id => !existingKeys.has(`${id}_${date}`))
      .map(plantId => ({ plantId, plantedAt: date }));
    if (added.length) {
      this.saveUser({ plants: [...currentPlants, ...added] });
    }
    this.closeAdd();
  }

  onPlantDeleted(plantId: string, plantedAt: string) {
    const u = this.user();
    if (!u) return;
    const plants = u.plants.filter(up => !(up.plantId === plantId && up.plantedAt === plantedAt));
    const events: User['events'] = {};
    for (const [date, day] of Object.entries(u.events)) {
      const watered = (day.watered ?? []).filter(id => id !== plantId);
      const fertilized = (day.fertilized ?? []).filter(id => id !== plantId);
      if (watered.length || fertilized.length) {
        events[date] = { watered, fertilized };
      }
    }
    this.saveUser({ plants, events });
  }

  private saveUser(patch: Partial<User>) {
    const u = this.user();
    if (!u) return;
    this.gardenService.updateUser(u.id, patch).subscribe(saved => this.user.set(saved));
  }

  private fmt(date: Date): string {
    return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
  }

  myPlantsInfo = computed(() => {
    const plants = this.user()?.plants ?? [];
    const catalog = this.plantsCatalog();
    return [...plants]
      .filter(p => catalog[p.plantId])
      .sort((a, b) => {
        const nameA = catalog[a.plantId]?.name ?? a.plantId;
        const nameB = catalog[b.plantId]?.name ?? b.plantId;
        if (nameA.localeCompare(nameB) !== 0) return nameA.localeCompare(nameB);
        return new Date(a.plantedAt).getTime() - new Date(b.plantedAt).getTime();
      });
  });
}
