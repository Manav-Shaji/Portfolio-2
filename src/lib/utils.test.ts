import { describe, expect, it } from 'vitest';
import { cn } from './utils';

describe('cn', () => {
  it('joins conditional classes and keeps the last width for the same modifier', () => {
    expect(cn('flex', ['w-3/4', false && 'hidden'], 'w-1/2')).toBe('flex w-1/2');
  });

  it('keeps width classes for different modifiers', () => {
    expect(cn('w-full', 'md:w-1/2')).toBe('w-full md:w-1/2');
  });
});
