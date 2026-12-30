import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  effect,
  input,
  output,
  viewChild,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { formatInteger } from '../../../shared/format';
import { ExportState, ExporterStatus } from '../../models/exporter';

export const STATE_LABELS: Record<ExportState, string> = {
  pending: 'Pendiente',
  exported: 'Exportado',
  failed: 'Fallido',
};

/** Estado de la Exportación OTLP y sus últimos Turnos, en una pantalla modal (AC-53). */
@Component({
  selector: 'app-exporter-modal',
  imports: [DatePipe, HlmButtonImports, RouterLink],
  templateUrl: './exporter-modal.html',
  styleUrl: './exporter-modal.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExporterModal {
  readonly isOpen = input(false);
  readonly status = input.required<ExporterStatus>();
  readonly closed = output<void>();

  protected readonly stateLabels = STATE_LABELS;
  protected readonly formatInteger = formatInteger;
  private readonly window = viewChild<ElementRef<HTMLElement>>('window');

  constructor() {
    // Al abrir, el foco entra en el modal para que `Esc` y el tabulador funcionen dentro.
    effect(() => {
      if (this.isOpen()) queueMicrotask(() => this.window()?.nativeElement.focus());
    });
  }

  close(): void {
    this.closed.emit();
  }

  /** Solo cierra un clic en la capa, no uno dentro de la ventana. */
  protected onOverlayClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.close();
  }
}
