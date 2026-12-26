import {
  cloneElement,
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { HiXMark } from 'react-icons/hi2';

import useOutsideClick from '../hooks/useOutsideClick';

type ModalContextType = {
  openName: string;
  close: () => void;
  open: (name: string) => void;
};

const ModalContext = createContext<ModalContextType | null>(null);

type ModalProps = {
  children: ReactNode;
};

type OpenProps = {
  children: ReactElement<{
    onClick?: () => void;
  }>;
  opens: string;
};

type WindowProps = {
  children: ReactElement<{
    onCloseModal?: () => void;
  }>;
  name: string;
  label: string;
  closeOnOutsideClick?: boolean;
};

function Open({ children, opens: opensWindowName }: OpenProps) {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error('Modal.Open must be used inside Modal');
  }
  const { open } = context;
  return cloneElement(children, {
    onClick: () => {
      children.props.onClick?.();
      open(opensWindowName);
    },
  });
}

function Window({
  children,
  name,
  label,
  closeOnOutsideClick = true,
}: WindowProps) {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error('Modal.Window must be used inside Modal');
  }
  const { openName, close } = context;
  const isOpen = name === openName;
  const ref = useOutsideClick<HTMLDivElement>(() => {
    if (isOpen && closeOnOutsideClick) close();
  });

  useEffect(() => {
    if (!isOpen) return;

    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = overflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    document.addEventListener('keydown', onKey);

    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, close]);

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-text/50 backdrop-blur-sm px-4">
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-3xl border border-border bg-surface p-5 sm:p-8 shadow-2xl shadow-text/20 transition-all duration-300"
      >
        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="absolute right-4 top-4 sm:right-5 sm:top-5 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-elevated text-muted transition-all hover:border-primary hover:text-primary"
        >
          <HiXMark className="h-5 w-5" />
        </button>
        <div className="mt-4">
          {cloneElement(children, {
            onCloseModal: close,
          })}
        </div>
      </div>
    </div>,
    document.body,
  );
}

function Modal({ children }: ModalProps) {
  const [openName, setOpenName] = useState('');

  function close() {
    setOpenName('');
  }

  function open(name: string) {
    setOpenName(name);
  }

  return (
    <ModalContext.Provider value={{ openName, close, open }}>
      {children}
    </ModalContext.Provider>
  );
}

Modal.Open = Open;
Modal.Window = Window;

export default Modal;
