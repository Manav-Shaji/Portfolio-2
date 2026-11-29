import { fireEvent, render, screen } from '@testing-library/react';
import { useRef } from 'react';
import { useModalBehavior } from '@/hooks/useModalBehavior';

type ModalHarnessProps = {
  isOpen: boolean;
  onClose: () => void;
};

function ModalHarness({ isOpen, onClose }: ModalHarnessProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useModalBehavior({ isOpen, onClose, triggerRef, closeRef, dialogRef });

  return (
    <>
      <button ref={triggerRef} type="button">
        Open details
      </button>
      {isOpen && (
        <div ref={dialogRef} role="dialog" tabIndex={-1}>
          <button ref={closeRef} type="button">
            Close dialog
          </button>
          <a href="/details">Details link</a>
          <button disabled type="button">
            Disabled action
          </button>
          <button type="button">Last action</button>
        </div>
      )}
    </>
  );
}

describe('useModalBehavior', () => {
  afterEach(() => {
    document.body.style.overflow = '';
  });

  it('locks scrolling while open and restores focus and overflow on close', () => {
    document.body.style.overflow = 'clip';
    const onClose = vi.fn();
    const { rerender } = render(<ModalHarness isOpen onClose={onClose} />);

    expect(document.body.style.overflow).toBe('hidden');
    expect(screen.getByRole('button', { name: 'Close dialog' })).toHaveFocus();

    rerender(<ModalHarness isOpen={false} onClose={onClose} />);

    expect(document.body.style.overflow).toBe('clip');
    expect(screen.getByRole('button', { name: 'Open details' })).toHaveFocus();
  });

  it('closes on Escape', () => {
    const onClose = vi.fn();
    render(<ModalHarness isOpen onClose={onClose} />);

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(onClose).toHaveBeenCalledOnce();
  });

  it('wraps Tab and Shift+Tab between enabled buttons and links', () => {
    render(<ModalHarness isOpen onClose={vi.fn()} />);
    const closeButton = screen.getByRole('button', { name: 'Close dialog' });
    const lastButton = screen.getByRole('button', { name: 'Last action' });

    lastButton.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(closeButton).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(lastButton).toHaveFocus();
  });

  it('keeps body scrolling locked until the last open modal closes', () => {
    document.body.style.overflow = 'clip';
    const onClose = vi.fn();
    const { rerender } = render(
      <>
        <ModalHarness isOpen onClose={onClose} />
        <ModalHarness isOpen onClose={onClose} />
      </>,
    );

    rerender(
      <>
        <ModalHarness isOpen={false} onClose={onClose} />
        <ModalHarness isOpen onClose={onClose} />
      </>,
    );

    expect(document.body.style.overflow).toBe('hidden');

    rerender(
      <>
        <ModalHarness isOpen={false} onClose={onClose} />
        <ModalHarness isOpen={false} onClose={onClose} />
      </>,
    );

    expect(document.body.style.overflow).toBe('clip');
  });
});
