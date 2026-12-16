import { Component, input, output, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Button } from '../../shared/components/button/button';
import { User, Plant } from '../../shared/interfaces/interfaces';

@Component({
  imports: [CommonModule, Button],
  selector: 'block-calendar',
  styleUrl: './block-calendar.css',
  templateUrl: './block-calendar.html',
})
export class BlockCalendar {
  user = input<User | null>(null);
  plantsCatalog = input<Record<string, Plant>>({});

  selectedDay = signal<number | null>(null);
  daySelected = output<Date>();

  currentDate = signal(new Date());
  weekDays = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'];

  monthName = computed(() => {
    const date = this.currentDate();
    const raw = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(date);
    let result = raw.charAt(0).toUpperCase() + raw.slice(1);
    result = result.replace(' г.', '');
    return result;
  });

  daysInMonth = computed<(number | null)[]>(() => {
    const d = this.currentDate();
    const y = d.getFullYear();
    const m = d.getMonth();
    const daysCount = new Date(y, m + 1, 0).getDate();
    let firstDay = new Date(y, m, 1).getDay();
    if (firstDay === 0) firstDay = 7;
    return [
      ...Array<null>(firstDay - 1).fill(null),
      ...Array.from({ length: daysCount }, (_, i) => i + 1),
    ];
  });

  dayViews = computed(() => {
    const views: Record<number, {
      watered: string[];
      fertilized: string[];
      planted: string[];
      harvested: string[];
    }> = {};

    const events = this.user()?.events ?? {};
    const catalog = this.plantsCatalog();
    const userPlants = this.user()?.plants ?? [];

    const planted: Record<string, string[]> = {};
    for (const up of userPlants) {
      (planted[up.plantedAt] ??= []).push(up.plantId);
    }

    const harvested: Record<string, string[]> = {};
    for (const up of userPlants) {
      const plantInfo = catalog[up.plantId];
      if (!plantInfo || !plantInfo.ripeningDays) continue;

      const plantedDate = new Date(up.plantedAt);
      plantedDate.setDate(plantedDate.getDate() + plantInfo.ripeningDays);

      const harvestDateStr = this.fmt(plantedDate);

      (harvested[harvestDateStr] ??= []).push(up.plantId);
    }

    for (const day of this.daysInMonth()) {
      if (day === null) continue;
      const date = this.fmt(this.dayDate(day));
      const ev = events[date] ?? {};

      views[day] = {
        watered: ev.watered ?? [],
        fertilized: ev.fertilized ?? [],
        planted: planted[date] ?? [],
        harvested: harvested[date] ?? [],
      };
    }
    return views;
  });

  // Навигация
  prevMonth() { this.shiftMonth(-1); }
  nextMonth() { this.shiftMonth(1); }
  goToToday() { this.currentDate.set(new Date()); }

  private shiftMonth(delta: number) {
    const d = this.currentDate();
    this.currentDate.set(new Date(d.getFullYear(), d.getMonth() + delta, 1));
  }

  onDayClick(day: number | null) {
    if (day === null) return;
    this.selectedDay.set(day);
    this.daySelected.emit(this.dayDate(day));
  }

  clearSelection() {
    this.selectedDay.set(null);
  }

  private fmt(date: Date): string {
    return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
  }

  private dayDate(day: number): Date {
    const d = this.currentDate();
    return new Date(d.getFullYear(), d.getMonth(), day);
  }

  getEventTitle(type: string, ids: string[]): string {
    if (!ids || ids.length === 0) return '';
    const names = ids.map(id => this.plantsCatalog()[id]?.name ?? id);
    if (names.length <= 2) return `${type}: ${names.join(', ')}`;
    return `${type}: ${names[0]}, ${names[1]} и еще ${names.length - 2}`;
  }

  isWeekend(day: number | null): boolean {
    if (day === null) return false;
    const d = this.dayDate(day).getDay();
    return d === 0 || d === 6;
  }

  isToday(day: number | null): boolean {
    return day !== null && this.dayDate(day).toDateString() === new Date().toDateString();
  }
}
