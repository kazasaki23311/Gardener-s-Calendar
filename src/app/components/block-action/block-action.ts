import { Component, input, output, computed, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Button } from '../../shared/components/button/button';
import { DayEvents, Plant, UserPlant } from '../../shared/interfaces/interfaces';

@Component({
  imports: [DatePipe, Button],
  selector: 'block-action',
  styleUrl: './block-action.css',
  templateUrl: './block-action.html',
})
export class BlockAction {
  selectedDate = input.required<Date>();
  userPlants = input<UserPlant[]>([]);
  plantsCatalog = input<Record<string, Plant>>({});
  currentEvents = input<DayEvents>({ watered: [], fertilized: [] });
  plans = input<{ watering: string[], fertilizing: string[], harvest: string[] }>({ watering: [], fertilizing: [], harvest: [] });

  close = output<void>();
  actionToggled = output<{ plantId: string; action: 'watered' | 'fertilized' | 'harvested'; on: boolean }>();
  plantDeleted = output<{ plantId: string; plantedAt: string }>();
  openAddModal = output<void>();

  confirmDelete = signal<{ plantId: string; plantedAt: string; plantName: string } | null>(null);

  onDelete(plantId: string, plantedAt: string, plantName: string) {
    this.confirmDelete.set({ plantId, plantedAt, plantName });
  }

  cancelDelete() {
    this.confirmDelete.set(null);
  }

  confirmDeleteYes() {
    const data = this.confirmDelete();
    if (!data) return;
    this.plantDeleted.emit({ plantId: data.plantId, plantedAt: data.plantedAt });
    this.confirmDelete.set(null);
  }

  isSelected(plantId: string, action: 'watered' | 'fertilized' | 'harvested'): boolean {
    return this.currentEvents()[action]?.includes(plantId) ?? false;
  }

  toggle(plantId: string, action: 'watered' | 'fertilized' | 'harvested') {
    const currentlyOn = this.isSelected(plantId, action);
    this.actionToggled.emit({ plantId, action, on: !currentlyOn });
  }

  visiblePlants = computed(() => {
    return this.userPlants().filter(up => this.canEdit(up.plantedAt));
  });

  canEdit(plantedAt: string): boolean {
    const sel = this.selectedDate();
    if (!sel) return false;
    const y = sel.getFullYear();
    const m = (sel.getMonth() + 1).toString().padStart(2, '0');
    const d = sel.getDate().toString().padStart(2, '0');
    const dateStr = `${y}-${m}-${d}`;

    return dateStr >= plantedAt.split('T')[0];
  }

  onOpenAdd() {
    this.openAddModal.emit();
  }

  onClose() {
    this.close.emit();
  }

  getPlantName(id: string): string {
    return this.plantsCatalog()[id]?.name ?? id;
  }

  getPlantNames(ids: string[]): string {
    const uniqueIds = [...new Set(ids)];
    return uniqueIds.map(id => this.getPlantName(id)).join(', ');
  }

  getActionLabel(plantId: string): string {
    return this.plantsCatalog()[plantId]?.actionLabel || 'Собрать урожай';
  }

  getHarvestActions(ids: string[]): { label: string; names: string }[] {
    const groups = new Map<string, string[]>();
    for (const id of ids) {
      const label = this.getActionLabel(id);
      (groups.get(label) ?? groups.set(label, []).get(label)!).push(id);
    }
    return [...groups.entries()].map(([label, plantIds]) => ({
      label,
      names: this.getPlantNames(plantIds),
    }));
  }
}
