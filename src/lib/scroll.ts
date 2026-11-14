import type Lenis from 'lenis';

let lenisInstance: Lenis | null = null;
let modalScrollLocks = 0;
let lenisToResumeOnUnlock: Lenis | null = null;

export function getLenisInstance(): Lenis | null {
  return lenisInstance;
}

export function setLenisInstance(instance: Lenis | null): void {
  lenisInstance = instance;

  if (instance && modalScrollLocks > 0) {
    if (!instance.isStopped) {
      lenisToResumeOnUnlock = instance;
    }
    instance.stop();
  }
}

export function lockLenisForModal(): () => void {
  if (modalScrollLocks === 0) {
    lenisToResumeOnUnlock =
      lenisInstance && !lenisInstance.isStopped ? lenisInstance : null;
  }

  modalScrollLocks += 1;
  lenisInstance?.stop();

  let isReleased = false;
  return () => {
    if (isReleased) return;
    isReleased = true;
    modalScrollLocks -= 1;

    if (modalScrollLocks > 0) return;

    const instanceToResume = lenisToResumeOnUnlock;
    lenisToResumeOnUnlock = null;

    if (
      instanceToResume &&
      lenisInstance === instanceToResume &&
      instanceToResume.isStopped
    ) {
      instanceToResume.start();
    }
  };
}
