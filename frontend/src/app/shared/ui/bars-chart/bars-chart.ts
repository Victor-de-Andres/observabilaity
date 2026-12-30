import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { HLM_CHART_THEME, HlmChartImports, hlmChartTooltip } from '@spartan-ng/helm/chart';
import { barY, defineChart } from '@tanstack/charts';
import { scaleBand } from '@tanstack/charts/scales/band';
import { scaleLinear } from '@tanstack/charts/scales/linear';

export interface BarDatum {
  /** Etiqueta de la barra en el eje horizontal. */
  readonly label: string;
  readonly value: number;
}

/** Barras verticales sobre el Chart de spartan/ui, con los colores del tema. */
@Component({
  selector: 'app-bars-chart',
  imports: [HlmChartImports],
  templateUrl: './bars-chart.html',
  styleUrl: './bars-chart.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BarsChart {
  readonly data = input.required<readonly BarDatum[]>();
  /** Descripción accesible: el SVG no es legible por un lector de pantalla. */
  readonly ariaLabel = input('Gráfico de barras verticales');
  readonly height = input(200);

  /** Los valores son recuentos: con máximos pequeños, una marca por unidad y no decimales. */
  private readonly tickCount = computed(() => Math.min(5, Math.max(1, ...this.data().map((d) => d.value))));

  protected readonly options = computed(() => ({
    ariaLabel: this.ariaLabel(),
    height: this.height(),
    definition: defineChart({
      theme: HLM_CHART_THEME,
      marks: [barY(this.data(), { x: 'label', y: 'value', fill: 'var(--primary)', radius: 2 })],
      scales: {
        x: { scale: () => scaleBand<string>().padding(0.2) },
        y: { scale: scaleLinear, nice: true, grid: true, axis: { ticks: { count: this.tickCount() } } },
      },
      tooltip: hlmChartTooltip<BarDatum, string, number>({
        format: ({ datum }) => `${datum.label}: ${datum.value}`,
      }),
    }),
  }));
}
