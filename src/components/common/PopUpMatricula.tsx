import { useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';

interface PopupMatriculaProps {
  open: boolean;
  onClose: () => void;
  /** Ruta de destino. Default: /informacion */
  to?: string;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

export const PopUpMatricula = ({
  open,
  onClose,
  to = '/Matriculados/informacion',
}: PopupMatriculaProps) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  // Guarda el elemento que tenía el foco antes de abrir y lo restaura al cerrar
  useEffect(() => {
    if (!open) return;
    previouslyFocused.current = document.activeElement as HTMLElement | null;
    return () => {
      previouslyFocused.current?.focus?.();
    };
  }, [open]);

  // Auto-foco al primer elemento interactivo (o al contenedor)
  useEffect(() => {
    if (!open || !dialogRef.current) return;
    const first = dialogRef.current.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
    (first ?? dialogRef.current).focus();
  }, [open]);

  // ESC + focus trap + bloqueo de scroll
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }

      if (e.key !== 'Tab' || !dialogRef.current) return;

      const nodes = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
      ).filter((el) => !el.hasAttribute('disabled') && el.tabIndex !== -1);

      if (nodes.length === 0) {
        e.preventDefault();
        return;
      }

      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      }
    },
    [onClose]
  );

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onMouseDown={(e) => {
        // Solo cierra si el click empezó en el backdrop (no arrastrando desde el modal)
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Contenedor focusable para lectores de pantalla */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="popup-matricula-title"
        aria-describedby="popup-matricula-desc"
        tabIndex={-1}
        onKeyDown={handleKeyDown}
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl ring-1 ring-black/5 outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
      >
        <h2
          id="popup-matricula-title"
          className="text-lg font-semibold text-gray-900 sm:text-xl"
        >
          Queres saber el estado del saldo de tu matricula?
        </h2>

        <p id="popup-matricula-desc" className="mt-2 text-sm text-gray-600">
          Podes consultar toda la información en la sección de Matriculados.
        </p>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            Cancelar
          </button>

          <Link
            to={to}
            onClick={onClose}
            className="rounded-lg bg-blue-600 px-4 py-2 text-center text-sm font-medium text-white transition hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            Ir a información
          </Link>
        </div>
      </div>
    </div>
  );
}