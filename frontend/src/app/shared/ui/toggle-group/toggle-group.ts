import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { HlmToggleGroupImports } from '@spartan-ng/helm/toggle-group';

/**
 * Grupo de botones de selección única sobre el Toggle Group de spartan/ui (design §5.5, §5.12).
 * Siempre hay una opción elegida. Si las opciones no caben, el grupo hace scroll propio.
 */
@Component({
  selector: 'app-toggle-group',
  imports: [HlmToggleGroupImports],
  template: `
    <div class="scroll">
      <div
        hlmToggleGroup
        variant="outline"
        [nullable]="false"
        [value]="value()"
        [attr.aria-label]="label()"
        (valueChange)="onValueChange($event)"
      >
        @for (text of labels(); track $index) {
          <button hlmToggleGroupItem [value]="$index" [style.min-width.px]="optionWidth()">{{ text }}</button>
        }
      </div>
    </div>
  `,
  styles: `
    :host {
      display: block;
      max-width: 100%;
    }
    .scroll {
      max-width: 100%;
      overflow-x: auto;
    }
    button {
      cursor: pointer;
    }
    button[aria-pressed='true'] {
      background: var(--primary-tint);
      color: var(--primary-text);
    }
    /* Hacia dentro: el contenedor con scroll recortaría el anillo de foco. */
    button:focus-visible {
      outline-offset: -2px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToggleGroup {
  readonly label = input.required<string>();
  readonly labels = input.required<readonly string[]>();
  readonly selectedIndex = input(0);
  /** Ancho mínimo de cada opción, para que queden parejas. */
  readonly optionWidth = input(96);
  readonly selected = output<number>();

  protected readonly value = computed(() => Math.max(0, this.selectedIndex()));

  protected onValueChange(value: unknown): void {
    if (typeof value === 'number') this.selected.emit(value);
  }
}
