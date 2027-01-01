"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  updateProductAction,
  toggleProductAction,
} from "@/app/(admin)/admin/actions/products";
import { AdminGift } from "@/lib/queries/admin/types";
import {
  ProductFields,
  ProductFieldValues,
  buildProductFormData,
} from "./ProductFields";

export function ProductForm({ gift }: { gift: AdminGift }) {
  const router = useRouter();
  const [values, setValues] = useState<ProductFieldValues>({
    name: gift.name,
    description: gift.description,
    category: gift.category,
    price: gift.price.toString(),
  });
  const [isActive, setIsActive] = useState(gift.is_active);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const result = await updateProductAction(
      gift.id,
      buildProductFormData(values, imageFile),
    );

    setSaving(false);

    if (result.success) {
      // The uploaded file is now the product's image: a later save must not
      // upload it again. The preview falls back to the refreshed image URL.
      setImageFile(null);
      setMessage({
        type: "success",
        text: "Producto actualizado correctamente",
      });
      router.refresh();
    } else {
      setMessage({ type: "error", text: result.error });
    }
  };

  const handleToggle = async () => {
    setToggling(true);
    setMessage(null);

    const newStatus = !isActive;
    const result = await toggleProductAction(gift.id, newStatus);

    setToggling(false);

    if (result.success) {
      setIsActive(newStatus);
      setMessage({
        type: "success",
        text: newStatus ? "Producto habilitado" : "Producto deshabilitado",
      });
      router.refresh();
    } else {
      setMessage({ type: "error", text: result.error });
    }
  };

  return (
    <div className="space-y-6">
      {/* Status banner */}
      <div
        className={`flex items-center justify-between p-4 rounded-xl border ${
          isActive
            ? "bg-emerald-50 border-emerald-200"
            : "bg-gray-50 border-gray-200"
        }`}
      >
        <div className="flex items-center gap-3">
          <span
            className={`w-3 h-3 rounded-full ${
              isActive ? "bg-emerald-500 animate-pulse" : "bg-gray-400"
            }`}
          />
          <div>
            <p className="text-sm font-semibold text-gray-900">
              {isActive ? "Producto activo" : "Producto inactivo"}
            </p>
            <p className="text-xs text-gray-500">
              {isActive
                ? "Visible para los clientes en el catálogo"
                : "Oculto del catálogo público"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleToggle}
          disabled={toggling}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 cursor-pointer disabled:opacity-60 ${
            isActive
              ? "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300"
              : "bg-emerald-600 text-white hover:bg-emerald-700"
          }`}
        >
          {toggling ? "Procesando…" : isActive ? "Deshabilitar" : "Habilitar"}
        </button>
      </div>

      {/* Feedback message */}
      {message && (
        <div
          className={`p-3 rounded-lg text-sm font-medium animate-fade-in-up ${
            message.type === "success"
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
              : "bg-red-50 text-red-700 border border-red-200"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Edit form */}
      <form onSubmit={handleSave} className="space-y-5">
        <ProductFields
          idPrefix="product"
          values={values}
          onChange={(patch) => setValues((prev) => ({ ...prev, ...patch }))}
          imageFile={imageFile}
          onImageSelect={setImageFile}
          currentImageUrl={gift.imageUrl}
          imageRequired={false}
        />

        {/* Actions */}
        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-xl text-white text-sm font-semibold bg-gradient-to-r from-brand-blue to-brand-pink hover:shadow-lg hover:shadow-brand-pink/25 focus:outline-none focus:ring-2 focus:ring-brand-blue/40 focus:ring-offset-2 transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            {saving ? "Guardando…" : "Guardar cambios"}
          </button>

          <button
            type="button"
            onClick={() => router.push("/admin/products")}
            className="px-6 py-3 rounded-xl text-sm font-medium text-gray-600 bg-white border border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-all duration-200 cursor-pointer"
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
