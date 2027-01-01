"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Gift } from "@/types";
import {
  CATEGORY_OPTIONS,
  IMAGE_TOO_LARGE_ERROR,
  MAX_IMAGE_BYTES,
} from "@/lib/productRules";

export type ProductFieldValues = {
  name: string;
  description: string;
  category: Gift["category"];
  price: string;
};

type ProductFieldsProps = {
  /** Prefix for the input ids, so two forms on one page don't clash. */
  idPrefix: string;
  values: ProductFieldValues;
  onChange: (patch: Partial<ProductFieldValues>) => void;
  /** The selected image file, if any. */
  imageFile: File | null;
  onImageSelect: (file: File) => void;
  /** URL of the product's current image, shown while no file is selected. */
  currentImageUrl?: string | null;
  /** The image is required on create only. */
  imageRequired: boolean;
};

const inputClass =
  "w-full px-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-blue/30 focus:border-brand-blue transition-all duration-200";

const labelClass = "block text-sm font-medium text-gray-700 mb-1.5";

/** The product fields shared by the edit form and the create modal (REQ-ADMIN-013). */
export function ProductFields({
  idPrefix,
  values,
  onChange,
  imageFile,
  onImageSelect,
  currentImageUrl,
  imageRequired,
}: ProductFieldsProps) {
  const [imageError, setImageError] = useState<string | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  // Release the object URL of the selected file when the fields unmount.
  useEffect(
    () => () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    },
    [],
  );

  const preview = (imageFile && filePreview) || currentImageUrl || null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) {
      // Reject the file at once: it is not kept and the preview does not change.
      e.target.value = "";
      setImageError(IMAGE_TOO_LARGE_ERROR);
      return;
    }
    setImageError(null);
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    const url = URL.createObjectURL(file);
    previewUrlRef.current = url;
    setFilePreview(url);
    onImageSelect(file);
  };

  return (
    <>
      {/* Name */}
      <div>
        <label htmlFor={`${idPrefix}-name`} className={labelClass}>
          Nombre del producto
        </label>
        <input
          id={`${idPrefix}-name`}
          name="name"
          type="text"
          required
          value={values.name}
          onChange={(e) => onChange({ name: e.target.value })}
          className={inputClass}
        />
      </div>

      {/* Description */}
      <div>
        <label htmlFor={`${idPrefix}-description`} className={labelClass}>
          Descripción
        </label>
        <textarea
          id={`${idPrefix}-description`}
          name="description"
          required
          rows={4}
          value={values.description}
          onChange={(e) => onChange({ description: e.target.value })}
          className={`${inputClass} resize-none`}
        />
      </div>

      {/* Image */}
      <div>
        <label htmlFor={`${idPrefix}-image`} className={labelClass}>
          Imagen del producto
        </label>
        {preview && (
          <div className="mb-3">
            <Image
              src={preview}
              alt="Vista previa"
              width={100}
              height={100}
              className="w-32 h-32 object-cover rounded-xl border border-gray-200 shadow-sm"
            />
          </div>
        )}
        <input
          id={`${idPrefix}-image`}
          name="image"
          type="file"
          accept="image/*"
          // Once a valid file is held in state, a later rejected selection
          // must not block the submit.
          required={imageRequired && !imageFile}
          onChange={handleFileChange}
          aria-describedby={imageError ? `${idPrefix}-image-error` : undefined}
          className={`${inputClass} file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-blue/10 file:text-brand-blue hover:file:bg-brand-blue/20 cursor-pointer`}
        />
        {imageError && (
          <p
            id={`${idPrefix}-image-error`}
            role="alert"
            className="mt-1.5 text-xs font-medium text-red-600"
          >
            {imageError}
          </p>
        )}
      </div>

      {/* Category + Price row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor={`${idPrefix}-category`} className={labelClass}>
            Categoría
          </label>
          <select
            id={`${idPrefix}-category`}
            name="category"
            value={values.category}
            onChange={(e) =>
              onChange({ category: e.target.value as Gift["category"] })
            }
            className={inputClass}
          >
            {CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor={`${idPrefix}-price`} className={labelClass}>
            Precio (CUP)
          </label>
          <input
            id={`${idPrefix}-price`}
            name="price"
            type="number"
            required
            min="0"
            step="100"
            value={values.price}
            onChange={(e) => onChange({ price: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>
    </>
  );
}

/** Builds the FormData the product server actions expect. */
export function buildProductFormData(
  values: ProductFieldValues,
  imageFile: File | null,
) {
  const formData = new FormData();
  formData.append("name", values.name);
  formData.append("description", values.description);
  formData.append("category", values.category);
  formData.append("price", values.price);
  if (imageFile) formData.append("image", imageFile);
  return formData;
}
