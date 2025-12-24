import { Link } from "react-router";

import { ROUTES } from "@/lib/configs";

const NotFound = () => {
  return (
    <section className="mx-auto max-w-2xl space-y-3 rounded-xl border border-emerald-100 bg-white p-6 shadow-sm">
      <div className="space-y-1">
        <p className="text-xs uppercase tracking-wide text-emerald-600">404</p>
        <h1 className="text-2xl font-semibold text-slate-900">Không tìm thấy trang</h1>
        <p className="text-sm text-slate-600">Đường dẫn bạn truy cập không tồn tại.</p>
      </div>
      <div className="flex items-center gap-3 text-sm">
        <Link to={ROUTES.DASHBOARD.ROOT} className="font-medium text-emerald-700 hover:underline">
          Về Dashboard
        </Link>
        <Link to={ROUTES.AUTH.LOGIN} className="font-medium text-slate-700 hover:underline">
          Đi tới Đăng nhập
        </Link>
      </div>
    </section>
  );
};

export default NotFound;
