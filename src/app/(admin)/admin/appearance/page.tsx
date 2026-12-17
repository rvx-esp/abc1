import { getStoreAppearance } from "@/modules/admin/actions";
import AppearanceForm from "@/modules/admin/appearance/appearance-form";
import PromoBannerForm from "@/modules/admin/appearance/promo-banner-form";
import { getPromoBanner } from "@/modules/home/lib/promo-banner-data";

export default async function AppearancePage() {
  const [data, promo] = await Promise.all([getStoreAppearance(), getPromoBanner()]);

  return (
    <>
      <AppearanceForm
        initialSettings={data.settings}
        initialSlides={data.slides}
        initialBrandLogos={data.brandLogos}
      />
      <div className="w-full pb-20">
        <PromoBannerForm initial={promo} />
      </div>
    </>
  );
}
