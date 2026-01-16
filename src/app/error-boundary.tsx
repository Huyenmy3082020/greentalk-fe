import { useTranslation } from "react-i18next";
import { isRouteErrorResponse, useRouteError } from "react-router";

const ErrorBoundary = () => {
  const error = useRouteError();
  const { t } = useTranslation("common");

  if (isRouteErrorResponse(error)) {
    return (
      <section className="mx-auto max-w-2xl space-y-3 rounded-xl border border-rose-100 bg-white p-6 shadow-sm">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-wide text-rose-600">
            {t("errorBoundary.routeErrorLabel")}
          </p>
          <h1 className="text-xl font-semibold text-slate-900">
            {error.status} {error.statusText}
          </h1>
          {error.data ? (
            <pre className="text-sm text-slate-700">{JSON.stringify(error.data, null, 2)}</pre>
          ) : null}
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-2xl space-y-3 rounded-xl border border-rose-100 bg-white p-6 shadow-sm">
      <p className="text-xs uppercase tracking-wide text-rose-600">
        {t("errorBoundary.unexpectedLabel")}
      </p>
      <h1 className="text-xl font-semibold text-slate-900">{t("errorBoundary.errorTitle")}</h1>
      <p className="text-sm text-secondary-foreground">{t("errorBoundary.tryAgain")}</p>
    </section>
  );
};

export default ErrorBoundary;
