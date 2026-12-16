import type { DetailedHTMLProps, HTMLAttributes } from 'react';

export const COUNTER_BUTTON_TAG = 'anms-counter-button';

export interface CounterIncrementDetail {
  step: number;
}

export type CounterIncrementEvent = CustomEvent<CounterIncrementDetail>;

export class AnmsCounterButton extends HTMLElement {
  static observedAttributes = ['label', 'count', 'accent-color'];

  private _label = 'Increment';
  private _count = 0;
  private _accentColor = '#3f51b5';
  private readonly buttonEl: HTMLButtonElement;
  private readonly labelEl: HTMLSpanElement;
  private readonly badgeEl: HTMLSpanElement;

  constructor() {
    super();
    const shadow = this.attachShadow({ mode: 'open' });

    const style = document.createElement('style');
    style.textContent = `
      :host {
        display: inline-block;
      }
      button {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        border: none;
        border-radius: 4px;
        padding: 10px 20px;
        font-family: inherit;
        font-size: 0.875rem;
        font-weight: 500;
        letter-spacing: 0.05em;
        text-transform: uppercase;
        color: #ffffff;
        background-color: var(--anms-element-accent, #3f51b5);
        cursor: pointer;
        box-shadow: 0 3px 1px -2px rgba(0, 0, 0, 0.2),
          0 2px 2px 0 rgba(0, 0, 0, 0.14),
          0 1px 5px 0 rgba(0, 0, 0, 0.12);
        transition: filter 150ms ease, box-shadow 150ms ease;
      }
      button:hover {
        filter: brightness(1.08);
      }
      button:focus-visible {
        outline: 2px solid currentColor;
        outline-offset: 2px;
      }
      .badge {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 22px;
        height: 22px;
        padding: 0 6px;
        border-radius: 11px;
        font-size: 0.75rem;
        font-weight: 700;
        background-color: rgba(255, 255, 255, 0.24);
      }
    `;

    this.buttonEl = document.createElement('button');
    this.buttonEl.type = 'button';
    this.labelEl = document.createElement('span');
    this.badgeEl = document.createElement('span');
    this.badgeEl.className = 'badge';

    this.buttonEl.append(this.labelEl, this.badgeEl);
    this.buttonEl.addEventListener('click', this.handleButtonClick);

    shadow.append(style, this.buttonEl);
    this.syncDom();
  }

  private readonly handleButtonClick = () => {
    this.dispatchEvent(
      new CustomEvent<CounterIncrementDetail>('increment', {
        detail: { step: 1 },
        bubbles: true,
        composed: true
      })
    );
  };

  get label(): string {
    return this._label;
  }

  set label(value: string) {
    this._label = value;
    this.syncDom();
  }

  get count(): number {
    return this._count;
  }

  set count(value: number) {
    this._count = Number.isFinite(value) ? value : 0;
    this.syncDom();
  }

  get accentColor(): string {
    return this._accentColor;
  }

  set accentColor(value: string) {
    this._accentColor = value || '#3f51b5';
    this.syncDom();
  }

  attributeChangedCallback(
    name: string,
    _oldValue: string | null,
    newValue: string | null
  ) {
    switch (name) {
      case 'label':
        this._label = newValue ?? 'Increment';
        break;
      case 'count': {
        const parsed = Number(newValue);
        this._count = Number.isFinite(parsed) ? parsed : 0;
        break;
      }
      case 'accent-color':
        this._accentColor = newValue ?? '#3f51b5';
        break;
      default:
        break;
    }
    this.syncDom();
  }

  private syncDom() {
    this.labelEl.textContent = this._label;
    this.badgeEl.textContent = String(this._count);
    this.buttonEl.style.setProperty('--anms-element-accent', this._accentColor);
    this.buttonEl.setAttribute(
      'aria-label',
      `${this._label} (${String(this._count)})`
    );
  }
}

export function registerCounterButtonElement(): void {
  if (
    typeof customElements !== 'undefined' &&
    !customElements.get(COUNTER_BUTTON_TAG)
  ) {
    customElements.define(COUNTER_BUTTON_TAG, AnmsCounterButton);
  }
}

export interface AnmsCounterButtonProps extends DetailedHTMLProps<
  HTMLAttributes<AnmsCounterButton>,
  AnmsCounterButton
> {
  label?: string;
  count?: number;
  accentColor?: string;
  onincrement?: (event: CounterIncrementEvent) => void;
  'data-testid'?: string;
}

declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      'anms-counter-button': AnmsCounterButtonProps;
    }
  }
}
