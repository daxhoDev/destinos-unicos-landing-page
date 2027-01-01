"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminGift } from "@/lib/queries/admin/types";
import { ProductCard } from "./ProductCard";
import { CreateProductModal } from "./CreateProductModal";

type ProductListProps = {
  gifts: AdminGift[];
  /** True when the page was opened with `?deleted=ok`. */
  deleted: boolean;
};

function NewProductButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-sm font-semibold bg-gradient-to-r from-brand-blue to-brand-pink hover:shadow-lg hover:shadow-brand-pink/25 focus:outline-none focus:ring-2 focus:ring-brand-blue/40 focus:ring-offset-2 transition-all duration-300 cursor-pointer"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 5v14" />
        <path d="M5 12h14" />
      </svg>
      Nuevo producto
    </button>
  );
}

/** Product list with the create modal and the list messages (REQ-ADMIN-004, 012, 014). */
export function ProductList({ gifts, deleted }: ProductListProps) {
  const router = useRouter();
  const [createOpen, setCreateOpen] = useState(false);
  const [message, setMessage] = useState<string | null>(
    deleted ? "Producto eliminado" : null,
  );

  const handleCreated = () => {
    setCreateOpen(false);
    setMessage("Producto creado");
    router.refresh();
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
            <Link
              href="/admin"
              className="hover:text-brand-blue transition-colors"
            >
              Dashboard
            </Link>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m9 18 6-6-6-6" />
            </svg>
            <span className="text-gray-900 font-medium">Productos</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Productos</h1>
          <p className="mt-1 text-sm text-gray-500">
            {gifts.length} producto{gifts.length !== 1 ? "s" : ""} en el
            catálogo
          </p>
        </div>
        <NewProductButton onClick={() => setCreateOpen(true)} />
      </div>

      {/* Success message */}
      {message && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 p-3 rounded-lg text-sm font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 animate-fade-in-up"
        >
          <span>{message}</span>
          <button
            type="button"
            onClick={() => setMessage(null)}
            aria-label="Cerrar mensaje"
            className="w-6 h-6 flex items-center justify-center rounded-md text-emerald-700 hover:bg-emerald-100 transition-colors duration-200 cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

      {/* Products grid */}
      {gifts.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-gray-50 flex items-center justify-center mb-4">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#9ca3af"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="8" width="18" height="4" rx="1" />
              <path d="M12 8v13" />
              <path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" />
            </svg>
          </div>
          <p className="text-gray-500 text-sm mb-5">
            No hay productos en el catálogo
          </p>
          <NewProductButton onClick={() => setCreateOpen(true)} />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {gifts.map((gift) => (
            <ProductCard
              key={gift.id}
              gift={gift}
              onDeleted={() => setMessage("Producto eliminado")}
            />
          ))}
        </div>
      )}

      {createOpen && (
        <CreateProductModal
          onClose={() => setCreateOpen(false)}
          onCreated={handleCreated}
        />
      )}
    </div>
  );
}
