import { Gift } from "@/types";

/** Shared product rules used by the admin forms and the product server actions. */

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export const IMAGE_TOO_LARGE_ERROR = "La imagen no puede superar 5 MB";

export const CATEGORY_OPTIONS: { value: Gift["category"]; label: string }[] = [
  { value: "ROMANTIC", label: "Romántico" },
  { value: "SPECIAL_DATE", label: "Fecha Especial" },
  { value: "BIRTHDAY", label: "Cumpleaños" },
];

export const CATEGORY_LABELS: Record<Gift["category"], string> = {
  ROMANTIC: "Romántico",
  SPECIAL_DATE: "Fecha Especial",
  BIRTHDAY: "Cumpleaños",
};
