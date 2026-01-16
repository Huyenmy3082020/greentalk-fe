import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { ROUTES } from "@/lib/configs";
import { useAuthStore } from "@/stores";

const NotFound = () => {
  const { t } = useTranslation("common");
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return (
    <section className="mx-auto max-w-2xl space-y-3 rounded-xl border border-emerald-100 bg-white p-6 shadow-sm">
      <div className="space-y-1">
        <p className="text-xs uppercase tracking-wide text-emerald-600">404</p>
        <h1 className="text-2xl font-semibold text-slate-900">{t("notFound.noPage")}</h1>
        <p className="text-sm text-secondary-foreground">{t("notFound.noUrl")}</p>
      </div>
      <div className="flex items-center gap-3 text-sm">
        {isAuthenticated ? (
          <Link to={ROUTES.DASHBOARD.ROOT} className="font-medium text-emerald-700 hover:underline">
            {t("notFound.goDashboard")}
          </Link>
        ) : (
          <Link to={ROUTES.AUTH.LOGIN} className="font-medium text-slate-700 hover:underline">
            {t("notFound.goLogin")}
          </Link>
        )}
      </div>
    </section>
  );
};

export default NotFound;
