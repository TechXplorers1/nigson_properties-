import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-logo',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="inline-flex items-center select-none group">
      <div
        class="inline-flex items-center justify-center transition-all duration-300 group-hover:scale-[1.03]"
        [ngClass]="{
          'bg-white/95 backdrop-blur-sm border border-white/25 shadow-sm rounded-lg px-2 py-0.5': isLight && size !== 'lg',
          'bg-white/95 backdrop-blur-sm border border-white/25 shadow-sm rounded-xl px-3 py-1.5': isLight && size === 'lg',
          'px-0.5 py-0.5': !isLight
        }"
      >
        <img
          src="/assets/nigson-properties-brand.png"
          alt="Nigson Properties Limited"
          class="w-auto object-contain block"
          [ngClass]="{
            'h-7 sm:h-8': size === 'sm',
            'h-8 sm:h-9': size === 'md',
            'h-11 sm:h-14': size === 'lg'
          }"
        />
      </div>
    </div>
  `
})
export class LogoComponent {
  @Input() isLight: boolean = false;
  @Input() size: 'sm' | 'md' | 'lg' = 'md';
}
