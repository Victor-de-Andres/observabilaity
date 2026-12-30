import { TestBed } from '@angular/core/testing';
import { modelSeries, shortModel, ModelBadge } from './model-badge/model-badge';
import { SelectFilter } from './select-filter/select-filter';
import { BarsChart } from './bars-chart/bars-chart';
import { StateDot } from './state-dot/state-dot';
import { ToggleGroup } from './toggle-group/toggle-group';
import { CheckFilter } from './check-filter/check-filter';

async function create<T>(component: new (...args: never[]) => T, inputs: Record<string, unknown>) {
  await TestBed.configureTestingModule({ imports: [component] }).compileComponents();
  const fixture = TestBed.createComponent(component);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  await fixture.whenStable();
  return fixture;
}

describe('AC-16: StateDot', () => {
  it.each([
    ['active', 'Activa'],
    ['idle', 'Inactiva'],
    ['orphaned', 'Huérfana'],
    ['closed', 'Cerrada'],
  ])('el Estado %s lleva su etiqueta visible, no solo color', async (state, label) => {
    const fixture = await create(StateDot, { state, reason: 'motivo' });
    const host = fixture.nativeElement as HTMLElement;
    expect(host.textContent?.trim()).toBe(label);
    expect(host.dataset['state']).toBe(state);
    expect(host.getAttribute('title')).toBe('motivo');
  });
});

describe('AC-16: ModelBadge', () => {
  it.each([
    ['claude-opus-5-5', 'opus-5.5', 'var(--series-1)'],
    ['claude-sonnet-5', 'sonnet-5', 'var(--series-2)'],
    ['claude-haiku-4-5-20251001', 'haiku-4.5', 'var(--series-3)'],
    ['claude-fable-5-1', 'fable-5.1', 'var(--series-4)'],
    ['gpt-5', 'gpt-5', 'var(--series-other)'],
  ])('%s → %s con color estable', (model, short, series) => {
    expect(shortModel(model)).toBe(short);
    expect(modelSeries(model)).toBe(series);
  });

  it('pinta el texto corto sobre el color de la serie, con el modelo completo en el título', async () => {
    const fixture = await create(ModelBadge, { model: 'claude-opus-5-5' });
    const badge = (fixture.nativeElement as HTMLElement).querySelector('[data-slot="badge"]') as HTMLElement;
    expect(badge.textContent).toBe('opus-5.5');
    expect(badge.style.background).toBe('var(--series-1)');
    expect(badge.title).toBe('claude-opus-5-5');
  });
});

describe('AC-16, AC-17: ToggleGroup', () => {
  const buttons = (fixture: { nativeElement: unknown }) => [...(fixture.nativeElement as HTMLElement).querySelectorAll('button')];
  const pressed = (fixture: { nativeElement: unknown }) => buttons(fixture).map((b) => b.getAttribute('aria-pressed'));

  it('marca la opción elegida y emite el índice de la que se pulsa', async () => {
    const fixture = await create(ToggleGroup, { label: 'Estado', labels: ['A', 'B', 'C'], selectedIndex: 1, optionWidth: 80 });
    const emitted: number[] = [];
    fixture.componentInstance.selected.subscribe((i) => emitted.push(i));

    expect((fixture.nativeElement as HTMLElement).querySelector('[role="group"]')?.getAttribute('aria-label')).toBe('Estado');
    expect(buttons(fixture).map((b) => b.textContent)).toStrictEqual(['A', 'B', 'C']);
    expect(buttons(fixture)[0]!.style.minWidth).toBe('80px');
    expect(pressed(fixture)).toStrictEqual(['false', 'true', 'false']);

    buttons(fixture)[2]!.click();
    await fixture.whenStable();
    expect(emitted).toStrictEqual([2]);
    expect(pressed(fixture)).toStrictEqual(['false', 'false', 'true']);
  });

  it('pulsar la opción ya elegida no la quita ni emite', async () => {
    const fixture = await create(ToggleGroup, { label: 'Estado', labels: ['A', 'B'], selectedIndex: 0 });
    const emitted: number[] = [];
    fixture.componentInstance.selected.subscribe((i) => emitted.push(i));

    buttons(fixture)[0]!.click();
    await fixture.whenStable();
    expect(emitted).toStrictEqual([]);
    expect(pressed(fixture)).toStrictEqual(['true', 'false']);
  });

  it('sin índice válido marca la primera opción', async () => {
    const fixture = await create(ToggleGroup, { label: 'Estado', labels: ['A', 'B'], selectedIndex: -1 });
    expect(pressed(fixture)).toStrictEqual(['true', 'false']);
  });
});

describe('AC-48: BarsChart', () => {
  it('dibuja una barra por dato, con su descripción accesible', async () => {
    const data = [
      { label: '1/9', value: 2 },
      { label: '2/9', value: 5 },
    ];
    const fixture = await create(BarsChart, { data, ariaLabel: 'Lanzamientos por día' });
    const svg = (fixture.nativeElement as HTMLElement).querySelector('svg[role="img"]')!;
    expect(svg.getAttribute('aria-label')).toBe('Lanzamientos por día');
    expect(svg.querySelectorAll('[fill="var(--primary)"]')).toHaveLength(2);
    expect(svg.textContent).toContain('1/9');
  });

  it('con valores pequeños el eje no enseña decimales', async () => {
    const fixture = await create(BarsChart, { data: [{ label: 'hoy', value: 1 }] });
    expect((fixture.nativeElement as HTMLElement).querySelector('svg')!.textContent).not.toMatch(/\d[.,]\d/);
  });

  it('sin datos no dibuja nada', async () => {
    const fixture = await create(BarsChart, { data: [] });
    expect((fixture.nativeElement as HTMLElement).querySelector('svg')).toBeNull();
  });
});

describe('AC-16, AC-22: SelectFilter', () => {
  it('emite la opción elegida o null para "todos"', async () => {
    const fixture = await create(SelectFilter, { label: 'Regla', allLabel: 'Todas', options: ['a', 'b'], value: 'b' });
    const emitted: Array<string | null> = [];
    fixture.componentInstance.changed.subscribe((v) => emitted.push(v));
    const select = (fixture.nativeElement as HTMLElement).querySelector('select') as HTMLSelectElement;

    expect(select.value).toBe('b');
    select.value = 'a';
    select.dispatchEvent(new Event('change'));
    select.value = '';
    select.dispatchEvent(new Event('change'));

    expect(emitted).toStrictEqual(['a', null]);
  });

  it('mantiene visible un valor que ya no está entre las opciones', async () => {
    const fixture = await create(SelectFilter, { label: 'Regla', allLabel: 'Todas', options: ['a'], value: 'vieja' });
    const options = [...(fixture.nativeElement as HTMLElement).querySelectorAll('option')].map((o) => o.value);
    expect(options).toStrictEqual(['', 'a', 'vieja']);
  });
});

describe('AC-36: CheckFilter', () => {
  it('marca la casilla según el valor y avisa al cambiarla', async () => {
    const fixture = await create(CheckFilter, { label: 'Mostrar internos', checked: false });
    const box = (fixture.nativeElement as HTMLElement).querySelector('input[type="checkbox"]') as HTMLInputElement;
    const emitted: boolean[] = [];
    fixture.componentInstance.changed.subscribe((v) => emitted.push(v));

    expect((fixture.nativeElement as HTMLElement).textContent?.trim()).toBe('Mostrar internos');
    expect(box.checked).toBe(false);
    box.click();
    expect(emitted).toStrictEqual([true]);

    fixture.componentRef.setInput('checked', true);
    await fixture.whenStable();
    expect(box.checked).toBe(true);
  });
});
