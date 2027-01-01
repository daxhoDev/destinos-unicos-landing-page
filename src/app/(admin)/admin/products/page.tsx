import { getAllGifts } from "@/lib/queries/admin/getAllGifts";
import { ProductList } from "@/components/admin/ProductList";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ deleted?: string | string[] }>;
}) {
  const [gifts, { deleted }] = await Promise.all([getAllGifts(), searchParams]);

  return <ProductList gifts={gifts} deleted={deleted === "ok"} />;
}
