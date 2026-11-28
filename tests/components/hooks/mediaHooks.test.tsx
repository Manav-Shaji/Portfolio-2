import { act, renderHook } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

const reducedMotionQuery = '(prefers-reduced-motion: reduce)';
const originalMatchMedia = Object.getOwnPropertyDescriptor(window, 'matchMedia');

type TestMediaQuery = {
  mediaQueryList: MediaQueryList;
  setMatches: (matches: boolean) => void;
};

function createTestMediaQuery(query: string, initialMatches: boolean): TestMediaQuery {
  let matches = initialMatches;
  const eventTarget = new EventTarget();
  const mediaQueryList = eventTarget as MediaQueryList;
  Object.defineProperties(mediaQueryList, {
    media: { value: query },
    matches: { get: () => matches },
    onchange: { value: null, writable: true },
    addListener: { value: () => undefined },
    removeListener: { value: () => undefined },
  });

  return {
    mediaQueryList,
    setMatches(nextMatches) {
      matches = nextMatches;
      eventTarget.dispatchEvent(new window.Event('change'));
    },
  };
}

function installMediaQueries(records: Record<string, boolean>) {
  const mediaQueries = new Map(
    Object.entries(records).map(([query, matches]) => [
      query,
      createTestMediaQuery(query, matches),
    ]),
  );
  const matchMedia = (query: string) => {
    const mediaQuery = mediaQueries.get(query);
    if (!mediaQuery) throw new Error(`Unexpected media query: ${query}`);
    return mediaQuery.mediaQueryList;
  };
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: matchMedia,
  });
  return mediaQueries;
}

function ReducedMotionProbe() {
  return <output>{String(usePrefersReducedMotion())}</output>;
}

afterEach(() => {
  if (originalMatchMedia) {
    Object.defineProperty(window, 'matchMedia', originalMatchMedia);
  } else {
    Reflect.deleteProperty(window, 'matchMedia');
  }
  vi.unstubAllGlobals();
});

describe('media query hooks', () => {
  it('uses a false server snapshot for reduced motion', () => {
    installMediaQueries({
      [reducedMotionQuery]: true,
    });

    expect(
      renderToString(
        <div><ReducedMotionProbe /></div>,
      ),
    ).toBe('<div><output>false</output></div>');
  });

  it('subscribes to reduced-motion preference changes', () => {
    const queries = installMediaQueries({ [reducedMotionQuery]: false });
    const { result } = renderHook(() => usePrefersReducedMotion());

    expect(result.current).toBe(false);
    act(() => queries.get(reducedMotionQuery)?.setMatches(true));
    expect(result.current).toBe(true);
  });
});
