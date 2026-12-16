import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-account-stats',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './account-stats.html',
  styleUrl: './account-stats.css'
})
export class AccountStatsComponent {
  @Input() chartData: any = {};
  @Input() totalPlantedCount: number = 0;
}
