import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MessageModule } from 'primeng/message';

@Component({
  selector: 'app-disclaimer-banner',
  standalone: true,
  imports: [CommonModule, MessageModule],
  template: `
    <div class="mb-4">
      <p-message
        severity="info"
        styleClass="w-full"
        text="Spend alerts in this demo are simulated and do not reflect real-time data."
      />
    </div>
  `
})
export class DisclaimerBannerComponent {}
