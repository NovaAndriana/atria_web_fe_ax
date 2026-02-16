import { getTranslations } from "next-intl/server";

export default async function KebijakanPengirimanPage() {
  const t = await getTranslations("Pages.otherPages.shippingPolicy");

  return (
    <div className="text-gray-800">
      {/* Single Card Container */}
      <div className="overflow-hidden">
        <div>
          <h1 className="lg:text-4xl text-2xl font-semibold text-center mb-8 text-gray-900">
            {t("title")}
          </h1>

          <section className="space-y-8">
            <div className="border-b border-gray-100 pb-6">
              <h2 className="lg:text-2xl text-xl font-semibold text-gray-700 mb-3">
                {t("shippingMethod")}
              </h2>
              <p className="text-gray-600 leading-relaxed">
                {t("shippingDescription")}
              </p>
            </div>

            <div className="border-b border-gray-100 pb-6">
              <h2 className="lg:text-2xl text-xl font-semibold text-gray-700 mb-3">
                {t("shippingCost")}
              </h2>
              <p className="text-gray-600 leading-relaxed">
                {t("shippingCostDescription")}
              </p>
            </div>

            <div className="border-b border-gray-100 pb-6">
              <h2 className="lg:text-2xl text-xl font-semibold text-gray-700 mb-3">
                {t("woodenPacking")}
              </h2>
              <p className="text-gray-600 leading-relaxed mb-3">
                {t("woodenPackingDescription")}
              </p>
            </div>

            <div className="border-b border-gray-100 pb-6">
              <h2 className="lg:text-2xl text-xl font-semibold text-gray-700 mb-3">
                {t("orderStatus")}
              </h2>
              <p className="text-gray-600 leading-relaxed">
                {t("orderStatusDescription")}
              </p>
            </div>

            <div>
              <h2 className="lg:text-2xl text-xl font-semibold text-gray-700 mb-3">
                {t("receiveGoods")}
              </h2>
              <p className="text-gray-600 leading-relaxed">
                {t("receiveGoodsDescription")}
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
