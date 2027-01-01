"use client";

import { useState } from "react";
import { DeleteProductDialog } from "./DeleteProductDialog";

/** Danger-zone button of the edit page that opens the delete dialog (REQ-ADMIN-006). */
export function DeleteProductButton({
  product,
}: {
  product: { id: number; name: string };
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:ring-offset-2 transition-all duration-200 cursor-pointer"
      >
        Eliminar producto
      </button>
      {open && (
        <DeleteProductDialog product={product} onClose={() => setOpen(false)} />
      )}
    </>
  );
}
