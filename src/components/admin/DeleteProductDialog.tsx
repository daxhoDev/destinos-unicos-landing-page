"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { deleteProductAction } from "@/app/(admin)/admin/actions/products";

type DeleteProductDialogProps = {
  product: { id: number; name: string };
  onClose: () => void;
  /** Called after a successful delete, before navigating to the list. */
  onDeleted?: () => void;
};

/**
 * Delete confirmation dialog (REQ-ADMIN-016). Render it only while open;
 * on success the browser goes to `/admin/products?deleted=ok`.
 */
export function DeleteProductDialog({
  product,
  onClose,
  onDeleted,
}: DeleteProductDialogProps) {
  const router = useRouter();
  const titleId = useId();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  // Portal target exists only on the client, after mount.
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

  useEffect(() => {
    cancelRef.current?.focus();
  }, [mounted]);

  // Lock the page scroll while the dialog is open.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !deleting) onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [deleting, onClose]);

  const handleDelete = async () => {
    setDeleting(true);
    setError(null);

    const result = await deleteProductAction(product.id);

    if (result.success) {
      onDeleted?.();
      router.push("/admin/products?deleted=ok");
      router.refresh();
      return;
    }

    setDeleting(false);
    setError(result.error);
  };

  if (!mounted) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget && !deleting) onClose();
  };

  // Rendered in document.body so no transformed ancestor clips it and it sits
  // above the sticky admin navbar (z-50).
  return createPortal(
    <div
      className="fixed inset-0 z-[60] overflow-y-auto bg-gray-900/50 backdrop-blur-sm"
      onClick={handleBackdropClick}
    >
      <div
        className="min-h-full flex items-center justify-center p-4"
        onClick={handleBackdropClick}
      >
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby={titleId}
          className="w-full max-w-md bg-white rounded-2xl shadow-xl p-6 animate-fade-in-up"
        >
          <h2 id={titleId} className="text-lg font-bold text-gray-900">
            Eliminar producto
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            ¿Seguro que quieres eliminar &quot;{product.name}&quot;? Esta acción
            eliminará definitivamente el producto y su imagen. No se puede
            deshacer.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 p-3 rounded-lg text-sm font-medium bg-red-50 text-red-700 border border-red-200"
            >
              {error}
            </div>
          )}

          <div className="mt-6 flex justify-end gap-3">
            <button
              ref={cancelRef}
              type="button"
              onClick={onClose}
              disabled={deleting}
              className="px-5 py-2.5 rounded-xl text-sm font-medium text-gray-600 bg-white border border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:ring-offset-2 transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {deleting ? "Eliminando…" : "Eliminar"}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function subscribeNoop() {
  return () => {};
}
