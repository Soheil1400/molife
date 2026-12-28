import { notFound } from "next/navigation";
import { CollateralGuideCategory } from "@/component/loans/collateral-guide";
import { COLLATERAL_KEYS, isCollateralCategory } from "@/utils/collateral-loans";

export function generateStaticParams() {
  return COLLATERAL_KEYS.map(category => ({ category }));
}

export default async function CollateralCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  if (!isCollateralCategory(category)) notFound();
  return <CollateralGuideCategory key={category} category={category} />;
}
