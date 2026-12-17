import type { DetailedHTMLProps, HTMLAttributes } from 'react';

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'mwc-button': DetailedHTMLProps<
        HTMLAttributes<HTMLElement> & {
          raised?: boolean | string;
          label?: string;
        },
        HTMLElement
      >;
    }
  }
}
