import { Component, Input, Output, EventEmitter } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [ RouterLink ],
  selector: 'main-button',
  styleUrl: './button.css',
  templateUrl: './button.html',
})
export class Button {
  @Input() title: string = '';
  @Input() type_button: string = '';
  @Input() type_css: 'standart' | 'auth' | 'nav' | 'logout' | 'round' | 'cat' = 'standart';
  @Input() routerLink: string | null = null;
  @Input() disabled: boolean = false;
  @Input() active: boolean = false;
  @Input() activeType: 'water' | 'fert' | 'harvest' | null = null;
  @Input() fullWidth: boolean = false;
  @Output() onClick = new EventEmitter<void>();
  buttonClass(): string {
    return `btn-${this.type_css}`;
  };
}
