"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { createProductAction } from "@/app/(admin)/admin/actions/products";
import {
  ProductFields,
  ProductFieldValues,
  buildProductFormData,
} from "./ProductFields";

const EMPTY_VALUES: ProductFieldValues = {
  name: "",
  description: "",
  category: "ROMANTIC",
  price: "",
};

type CreateProductModalProps = {
  onClose: () => void;
  onCreated: () => void;
};

/**
 * Create product modal (REQ-ADMIN-014). Render it only while open: unmounting
 * on close resets the form.
 */
export function CreateProductModal({
  onClose,
  onCreated,
}: CreateProductModalProps) {
  const titleId = useId();
  const [values, setValues] = useState<ProductFieldValues>(EMPTY_VALUES);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  // Portal target exists only on the client, after mount.
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );

  useEffect(() => {
    dialogRef.current?.focus();
  }, [mounted]);

  // Lock the page scroll while the modal is open.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !saving) onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [saving, onClose]);

  const requestClose = () => {
    if (!saving) onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const result = await createProductAction(
      buildProductFormData(values, imageFile),
    );

    setSaving(false);

    if (result.success) {
      onCreated();
    } else {
      setError(result.error);
    }
  };

  if (!mounted) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) requestClose();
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
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          className="relative w-full max-w-2xl my-8 bg-white rounded-2xl shadow-xl p-6 sm:p-8 focus:outline-none animate-fade-in-up"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 id={titleId} className="text-xl font-bold text-gray-900">
              Nuevo producto
            </h2>
            <button
              type="button"
              onClick={requestClose}
              disabled={saving}
              aria-label="Cerrar"
              className="w-9 h-9 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 p-3 rounded-lg text-sm font-medium bg-red-50 text-red-700 border border-red-200"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <ProductFields
              idPrefix="create-product"
              values={values}
              onChange={(patch) => setValues((prev) => ({ ...prev, ...patch }))}
              imageFile={imageFile}
              onImageSelect={setImageFile}
              imageRequired
            />

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-3 rounded-xl text-white text-sm font-semibold bg-gradient-to-r from-brand-blue to-brand-pink hover:shadow-lg hover:shadow-brand-pink/25 focus:outline-none focus:ring-2 focus:ring-brand-blue/40 focus:ring-offset-2 transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                {saving ? "Creando…" : "Crear producto"}
              </button>
              <button
                type="button"
                onClick={requestClose}
                disabled={saving}
                className="px-6 py-3 rounded-xl text-sm font-medium text-gray-600 bg-white border border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function subscribeNoop() {
  return () => {};
}
