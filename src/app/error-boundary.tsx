import { isRouteErrorResponse, useRouteError } from 'react-router';

const ErrorBoundary = () => {
  const error = useRouteError();

  if (isRouteErrorResponse(error)) {
    return (
      <section className="mx-auto max-w-2xl space-y-3 rounded-xl border border-rose-100 bg-white p-6 shadow-sm">
        <div className="space-y-1">
          <p className="text-xs uppercase tracking-wide text-rose-600">Route Error</p>
          <h1 className="text-xl font-semibold text-slate-900">
            {error.status} {error.statusText}
          </h1>
          {error.data ? <pre className="text-sm text-slate-700">{JSON.stringify(error.data, null, 2)}</pre> : null}
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-2xl space-y-3 rounded-xl border border-rose-100 bg-white p-6 shadow-sm">
      <p className="text-xs uppercase tracking-wide text-rose-600">Unexpected Error</p>
      <h1 className="text-xl font-semibold text-slate-900">Đã có lỗi xảy ra</h1>
      <p className="text-sm text-slate-600">Vui lòng thử lại hoặc kiểm tra console để biết chi tiết.</p>
    </section>
  );
};

export default ErrorBoundary;

