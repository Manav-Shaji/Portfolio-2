import { useEffect, type RefObject } from 'react';
import { lockLenisForModal } from '@/lib/scroll';

let bodyScrollLocks = 0;
let previousBodyOverflow: string | null = null;

type ModalBehaviorOptions = {
  isOpen: boolean;
  onClose: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
  closeRef: RefObject<HTMLButtonElement | null>;
  dialogRef: RefObject<HTMLDivElement | null>;
};

function lockBodyScroll(): () => void {
  if (bodyScrollLocks === 0) {
    previousBodyOverflow = document.body.style.overflow;
  }

  bodyScrollLocks += 1;
  document.body.style.overflow = 'hidden';

  let isReleased = false;
  return () => {
    if (isReleased) return;
    isReleased = true;
    bodyScrollLocks -= 1;

    if (bodyScrollLocks === 0) {
      document.body.style.overflow = previousBodyOverflow ?? '';
      previousBodyOverflow = null;
    }
  };
}

export function useModalBehavior({
  isOpen,
  onClose,
  triggerRef,
  closeRef,
  dialogRef,
}: ModalBehaviorOptions): void {
  useEffect(() => {
    if (!isOpen) return;

    const trigger = triggerRef.current;
    const releaseBodyLock = lockBodyScroll();
    const releaseLenisLock = lockLenisForModal();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab') return;

      const dialog = dialogRef.current;
      if (!dialog) return;

      const focusableElements = Array.from(
        dialog.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
      );
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (!firstElement || !lastElement) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const activeElement = document.activeElement;
      const focusIsOutsideDialog = !dialog.contains(activeElement);

      if (event.shiftKey && (activeElement === firstElement || focusIsOutsideDialog)) {
        event.preventDefault();
        lastElement.focus();
      } else if (
        !event.shiftKey &&
        (activeElement === lastElement || focusIsOutsideDialog)
      ) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    closeRef.current?.focus();

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      releaseBodyLock();
      releaseLenisLock();

      trigger?.focus();
    };
  }, [closeRef, dialogRef, isOpen, onClose, triggerRef]);
}
