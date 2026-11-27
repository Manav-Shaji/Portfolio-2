import type { ReactNode } from 'react';

export type RevealVariant = 'fade' | 'fade-up' | 'stagger' | 'mask' | 'clip';

type Props = {
  variant: RevealVariant;
  as?: 'div' | 'span' | 'ul' | 'footer';
  children: ReactNode;
  className?: string;
  staggerDelay?: number;
  underline?: boolean;
  'aria-hidden'?: boolean;
};

export function Reveal({
  as = 'div',
  children,
  className,
  'aria-hidden': ariaHidden,
}: Props) {
  const elementProps = {
    className,
    'aria-hidden': ariaHidden,
  };

  if (as === 'span') return <span {...elementProps}>{children}</span>;
  if (as === 'ul') return <ul {...elementProps}>{children}</ul>;
  if (as === 'footer') return <footer {...elementProps}>{children}</footer>;
  return <div {...elementProps}>{children}</div>;
}
