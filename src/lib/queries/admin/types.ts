import { Gift } from "@/types";

/** A gift as the admin sees it: the shared Gift plus its Cloudinary public ID. */
export type AdminGift = Gift & {
  imagePublicId: string | null;
};
