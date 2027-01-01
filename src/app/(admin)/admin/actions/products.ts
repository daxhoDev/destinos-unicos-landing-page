"use server";

import { createSupabaseServer } from "@/lib/supabase";
import { revalidatePath } from "next/cache";
import { deleteImage, uploadImage } from "@/lib/cloudinary";
import { getCurrentProfile } from "@/lib/queries/getCurrentProfile";
import {
  CATEGORY_OPTIONS,
  IMAGE_TOO_LARGE_ERROR,
  MAX_IMAGE_BYTES,
} from "@/lib/productRules";
import { Gift } from "@/types";

type ActionResult = { success: true } | { success: false; error: string };

type ProductData = {
  name: string;
  description: string;
  category: Gift["category"];
  price: number;
  image: File | null;
};

const IMAGE_FOLDER = "destinos-unicos/gifts";
const UNAUTHORIZED: ActionResult = { success: false, error: "No autorizado" };

/** REQ-ADMIN-010: only a signed-in ADMIN may change products. */
async function isAdmin() {
  const current = await getCurrentProfile();
  return current?.profile?.role === "ADMIN";
}

function readString(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

/** REQ-ADMIN-011: validates the submitted product data, first failing rule wins. */
function validateProduct(
  formData: FormData,
  imageRequired: boolean,
): { data: ProductData } | { error: string } {
  const name = readString(formData, "name").trim();
  if (!name) return { error: "El nombre es obligatorio" };

  const description = readString(formData, "description").trim();
  if (!description) return { error: "La descripción es obligatoria" };

  const category = readString(formData, "category");
  if (!CATEGORY_OPTIONS.some((option) => option.value === category)) {
    return { error: "La categoría no es válida" };
  }

  const rawPrice = readString(formData, "price").trim();
  const price = Number(rawPrice);
  if (!rawPrice || !Number.isFinite(price) || price < 0 || price % 100 !== 0) {
    return {
      error:
        "El precio debe ser un número mayor o igual que 0 y múltiplo de 100",
    };
  }

  const rawImage = formData.get("image");
  const image = rawImage instanceof File && rawImage.size > 0 ? rawImage : null;
  if (imageRequired && !image) return { error: "La imagen es obligatoria" };
  if (image && image.size > MAX_IMAGE_BYTES) {
    return { error: IMAGE_TOO_LARGE_ERROR };
  }

  return {
    data: {
      name,
      description,
      category: category as Gift["category"],
      price,
      image,
    },
  };
}

async function upload(image: File) {
  const buffer = Buffer.from(await image.arrayBuffer());
  return uploadImage(buffer, IMAGE_FOLDER);
}

/** Removes an image from Cloudinary; a failure is only logged, never reported. */
async function removeImage(publicId: string) {
  const result = await deleteImage(publicId);
  if (!result.success) {
    console.error(`Could not delete Cloudinary image "${publicId}"`);
  }
}

function revalidateProductPaths(id?: number) {
  revalidatePath("/admin/products");
  if (id !== undefined) revalidatePath(`/admin/products/${id}`);
  revalidatePath("/");
  revalidatePath("/catalog");
}

export async function createProductAction(
  formData: FormData,
): Promise<ActionResult> {
  if (!(await isAdmin())) return UNAUTHORIZED;

  const validation = validateProduct(formData, true);
  if ("error" in validation) {
    return { success: false, error: validation.error };
  }
  const { name, description, category, price, image } = validation.data;

  const uploadResult = await upload(image as File);
  if (!uploadResult.success || !uploadResult.url || !uploadResult.publicId) {
    return { success: false, error: "Error al subir la imagen" };
  }

  const supabase = await createSupabaseServer();
  const { error } = await supabase.from("gifts").insert({
    name,
    description,
    category,
    price,
    image_url: uploadResult.url,
    image_public_id: uploadResult.publicId,
    is_active: true,
  });

  if (error) {
    await removeImage(uploadResult.publicId);
    return { success: false, error: error.message };
  }

  revalidateProductPaths();
  return { success: true };
}

export async function updateProductAction(
  id: number,
  formData: FormData,
): Promise<ActionResult> {
  if (!(await isAdmin())) return UNAUTHORIZED;

  const validation = validateProduct(formData, false);
  if ("error" in validation) {
    return { success: false, error: validation.error };
  }
  const { name, description, category, price, image } = validation.data;

  let uploaded: { url: string; publicId: string } | null = null;
  if (image) {
    const uploadResult = await upload(image);
    if (!uploadResult.success || !uploadResult.url || !uploadResult.publicId) {
      return { success: false, error: "Error al subir la imagen" };
    }
    uploaded = { url: uploadResult.url, publicId: uploadResult.publicId };
  }

  const supabase = await createSupabaseServer();

  const { data: current, error: readError } = await supabase
    .from("gifts")
    .select("image_public_id")
    .eq("id", id)
    .maybeSingle();

  if (readError) {
    if (uploaded) await removeImage(uploaded.publicId);
    return { success: false, error: readError.message };
  }
  const previousPublicId: string | null = current?.image_public_id ?? null;

  const updateData: {
    name: string;
    description: string;
    category: Gift["category"];
    price: number;
    image_url?: string;
    image_public_id?: string;
  } = { name, description, category, price };
  if (uploaded) {
    updateData.image_url = uploaded.url;
    updateData.image_public_id = uploaded.publicId;
  }

  const { data: updatedRows, error } = await supabase
    .from("gifts")
    .update(updateData)
    .eq("id", id)
    .select("id");

  if (error) {
    if (uploaded) await removeImage(uploaded.publicId);
    return { success: false, error: error.message };
  }
  // No error but no row changed: the product is gone or the write was blocked.
  if (!updatedRows || updatedRows.length === 0) {
    if (uploaded) await removeImage(uploaded.publicId);
    return { success: false, error: "No se pudo guardar el producto" };
  }

  if (uploaded && previousPublicId) {
    await removeImage(previousPublicId);
  }

  revalidateProductPaths(id);
  return { success: true };
}

export async function toggleProductAction(
  id: number,
  is_active: boolean,
): Promise<ActionResult> {
  if (!(await isAdmin())) return UNAUTHORIZED;

  const supabase = await createSupabaseServer();

  const { data: updatedRows, error } = await supabase
    .from("gifts")
    .update({ is_active })
    .eq("id", id)
    .select("id");

  if (error) {
    return { success: false, error: error.message };
  }
  if (!updatedRows || updatedRows.length === 0) {
    return {
      success: false,
      error: "No se pudo cambiar el estado del producto",
    };
  }

  revalidateProductPaths(id);
  return { success: true };
}

export async function deleteProductAction(id: number): Promise<ActionResult> {
  if (!(await isAdmin())) return UNAUTHORIZED;

  const supabase = await createSupabaseServer();

  const { data: product, error: readError } = await supabase
    .from("gifts")
    .select("image_url, image_public_id")
    .eq("id", id)
    .maybeSingle();

  if (readError) {
    return { success: false, error: readError.message };
  }
  if (!product) {
    return { success: false, error: "El producto no existe" };
  }

  const { data: deletedRows, error } = await supabase
    .from("gifts")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) {
    return { success: false, error: error.message };
  }
  if (!deletedRows || deletedRows.length === 0) {
    return { success: false, error: "No se pudo eliminar el producto" };
  }

  if (product.image_public_id) {
    await removeImage(product.image_public_id);
  } else if (product.image_url) {
    console.warn(
      `Deleted product ${id} has an image without a Cloudinary public ID; the image was left in place: ${product.image_url}`,
    );
  }

  revalidateProductPaths();
  return { success: true };
}
