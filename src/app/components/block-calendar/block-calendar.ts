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
  selectedDate = signal<Date | null>(null);
  daySelected = output<Date>();

  currentDate = signal(new Date());
  weekDays = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ', 'ВС'];

  monthsToShow = signal(12);

  months = computed<Date[]>(() => {
    const base = this.currentDate();
    const count = this.monthsToShow();
    return Array.from({ length: count }, (_, i) =>
      new Date(base.getFullYear(), base.getMonth() + i, 1)
    );
  });

  prevMonth() { this.shiftMonth(-1); }
  nextMonth() { this.shiftMonth(1); }
  goToToday() {
    this.currentDate.set(new Date());
    this.selectedDay.set(null);
    this.selectedDate.set(null);
  }

  private shiftMonth(delta: number) {
    const d = this.currentDate();
    this.currentDate.set(new Date(d.getFullYear(), d.getMonth() + delta, 1));
  }

  monthNameFor(date: Date): string {
    const raw = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' }).format(date);
    let result = raw.charAt(0).toUpperCase() + raw.slice(1);
    return result.replace(' г.', '');
  }

  daysInMonthFor(date: Date): (number | null)[] {
    const y = date.getFullYear();
    const m = date.getMonth();
    const daysCount = new Date(y, m + 1, 0).getDate();
    let firstDay = new Date(y, m, 1).getDay();
    if (firstDay === 0) firstDay = 7;
    return [
      ...Array<null>(firstDay - 1).fill(null),
      ...Array.from({ length: daysCount }, (_, i) => i + 1),
    ];
  }

  dayViewsFor(monthDate: Date, day: number) {
    const target = new Date(monthDate.getFullYear(), monthDate.getMonth(), day);
    const key = this.fmt(target);

    const events = this.user()?.events ?? {};
    const catalog = this.plantsCatalog();
    const userPlants = this.user()?.plants ?? [];

    const planted: string[] = [];
    const harvested: string[] = [];

    const targetDate = new Date(monthDate.getFullYear(), monthDate.getMonth(), day);
    targetDate.setHours(0, 0, 0, 0);

    for (const up of userPlants) {
      if (up.plantedAt === key) planted.push(up.plantId);

      const info = catalog[up.plantId];
      if (!info || !info.ripeningDays) continue;

      const plantedDate = new Date(up.plantedAt);
      plantedDate.setHours(0, 0, 0, 0);
      const diffDays = Math.floor((targetDate.getTime() - plantedDate.getTime()) / 86400000);

      if (info.isPeriodic) {
        if (diffDays > 0 && diffDays % info.ripeningDays === 0) {
          harvested.push(up.plantId);
        }
      } else {
        if (diffDays === info.ripeningDays) {
          harvested.push(up.plantId);
        }
      }
    }

    const ev = events[key] ?? {};
    return {
      watered: ev.watered ?? [],
      fertilized: ev.fertilized ?? [],
      planted,
      harvested,
    };
  }

  onDayClick(monthDate: Date, day: number | null) {
    if (day === null) return;
    const target = new Date(monthDate.getFullYear(), monthDate.getMonth(), day);
    this.selectedDay.set(day);
    this.selectedDate.set(target);
    this.daySelected.emit(target);
  }

  clearSelection() {
    this.selectedDay.set(null);
    this.selectedDate.set(null);
  }

  isSelected(monthDate: Date, day: number | null): boolean {
    if (day === null) return false;
    const sel = this.selectedDate();
    if (!sel) return false;
    return (
      sel.getFullYear() === monthDate.getFullYear() &&
      sel.getMonth() === monthDate.getMonth() &&
      sel.getDate() === day
    );
  }

  isWeekend(monthDate: Date, day: number | null): boolean {
    if (day === null) return false;
    const d = new Date(monthDate.getFullYear(), monthDate.getMonth(), day).getDay();
    return d === 0 || d === 6;
  }

  isToday(monthDate: Date, day: number | null): boolean {
    if (day === null) return false;
    const d = new Date(monthDate.getFullYear(), monthDate.getMonth(), day);
    return d.toDateString() === new Date().toDateString();
  }

  getEventTitle(type: string, ids: string[]): string {
    if (!ids || ids.length === 0) return '';
    const names = ids.map(id => this.plantsCatalog()[id]?.name ?? id);
    if (names.length <= 2) return `${type}: ${names.join(', ')}`;
    return `${type}: ${names[0]}, ${names[1]} и еще ${names.length - 2}`;
  }

  private fmt(date: Date): string {
    return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
  }
}
