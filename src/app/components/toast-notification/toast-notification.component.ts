import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-toast-notification',
  standalone: true,
  imports: [CommonModule, ToastModule],
  providers: [MessageService],
  template: '<p-toast position="top-right" [style]="{ width: \'360px\' }" />'
})
export class ToastNotificationComponent {
  constructor(public messageService: MessageService) {}

  showSuccess(summary: string, detail: string = '') {
    this.messageService.add({
      severity: 'success',
      summary,
      detail,
      life: 6000
    });
  }

  showInfo(summary: string, detail: string = '') {
    this.messageService.add({
      severity: 'info',
      summary,
      detail,
      life: 6000
    });
  }

  showWarn(summary: string, detail: string = '') {
    this.messageService.add({
      severity: 'warn',
      summary,
      detail,
      life: 6000
    });
  }

  showError(summary: string, detail: string = '') {
    this.messageService.add({
      severity: 'error',
      summary,
      detail,
      life: 6000
    });
  }
}
