import { useTranslation } from "react-i18next";

import { Caption, H6 } from "@/components/atoms/a-typography";
import { Card } from "@/components/ui/card";

export const OListDetailChart = () => {
  const { t } = useTranslation("list");

  // Mock data for demonstration - replace with actual chart implementation
  const yAxisLabels = ["150000V", "100000V", "50000V", "0V", "-50000V"];
  const xAxisLabels = ["15:30", "15:35"];

  return (
    <div className="flex flex-col gap-2">
      <H6 className="text-slate-900">{t("detail.recentChanges.title")}</H6>
      <Card className="relative h-[296px] overflow-hidden rounded-2xl border-0 bg-white">
        {/* Y-axis labels */}
        <div className="absolute left-[17.5px] top-[26px] flex w-[53px] flex-col gap-[54px]">
          {yAxisLabels.map((label, index) => (
            <div key={index} className="relative h-px w-full">
              <Caption className="absolute left-0 top-1/2 -translate-y-1/2 whitespace-nowrap text-slate-900">
                {label}
              </Caption>
            </div>
          ))}
        </div>

        {/* Chart area - placeholder for actual chart */}
        <div className="absolute left-1/2 top-1/2 h-[216px] w-[506px] -translate-x-1/2 -translate-y-1/2">
          <div className="flex h-full w-full items-center justify-center">
            {/* This would be replaced with actual chart library (e.g., recharts, chart.js) */}
            <svg className="h-full w-full" viewBox="0 0 506 216">
              {/* Gradient area chart placeholder */}
              <defs>
                <linearGradient id="chartGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#178D23" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#178D23" stopOpacity="0.1" />
                </linearGradient>
              </defs>
              <path
                d="M 0 150 Q 50 120, 100 100 T 200 80 T 300 90 T 400 70 T 506 60 L 506 216 L 0 216 Z"
                fill="url(#chartGradient)"
                stroke="#178D23"
                strokeWidth="2"
              />
            </svg>
          </div>
        </div>

        {/* X-axis labels */}
        <Caption className="absolute left-[198px] top-[264px] whitespace-nowrap text-slate-900">
          {xAxisLabels[0]}
        </Caption>
        <Caption className="absolute left-[479px] top-[267px] whitespace-nowrap text-slate-900">
          {xAxisLabels[1]}
        </Caption>
      </Card>
    </div>
  );
};
