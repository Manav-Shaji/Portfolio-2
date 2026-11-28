import '@testing-library/jest-dom/vitest';

class MockIntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

// @ts-expect-error - jsdom missing the browser API in tests
globalThis.IntersectionObserver = MockIntersectionObserver;

if (!window.matchMedia) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (media: string) => {
      const queryList = new EventTarget() as MediaQueryList;
      Object.defineProperties(queryList, {
        media: { value: media },
        matches: { value: false },
      });
      return queryList;
    },
  });
}
