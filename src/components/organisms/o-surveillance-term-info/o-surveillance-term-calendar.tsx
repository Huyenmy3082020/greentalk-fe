import { isToday } from "date-fns";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import React from "react";
import {
  DateLib,
  DayPicker,
  getDefaultClassNames,
  type DayButton,
  type Weekday,
  type WeekNumber,
  type Weekdays,
} from "react-day-picker";
import { useTranslation } from "react-i18next";

import { useSurveillanceTermContext } from "./o-surveillance-term-provider";
import {
  findMonitoringPeriodByDate,
  getSurveillanceTermCalendarDayClass,
  getSurveillanceTermCalendarTooltipContent,
} from "./o-surveillance-term.helper";

import type { LanguageCode } from "@/lib/configs";

import { AButton } from "@/components/atoms/a-button";
import { Body2, Caption, Subtitle1 } from "@/components/atoms/a-typography";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { getDateLocale } from "@/lib/helpers";
import { cn } from "@/lib/utils";

export const OSurveillanceTermCalendar = () => {
  const { t, i18n } = useTranslation(["surveillance-term", "common"]);
  const {
    termDetail,
    surveillanceList,
    periodYear,
    periodFormValues,
    setPeriodFormValues,
    setPeriodYear,
    setSelectedMonitoring,
  } = useSurveillanceTermContext();

  const defaultClassNames = getDefaultClassNames();

  const dateLocale = React.useMemo(() => {
    const lng = i18n.language.split("-")[0] as LanguageCode;
    return getDateLocale(lng);
  }, [i18n]);

  const startMonth = React.useMemo(() => new Date(periodYear, 0, 1), [periodYear]);
  const endMonth = React.useMemo(() => new Date(periodYear + 1, 11, 1), [periodYear]);

  const navigation = React.useMemo(() => {
    return {
      previousYear: t("timeUnitWithValue.yearWithValue", { value: periodYear - 1, ns: "common" }),
      caption: t("monthCaption", { year: periodYear }),
      nextYear: t("timeUnitWithValue.yearWithValue", { value: periodYear + 1, ns: "common" }),
    };
  }, [t, periodYear]);

  const isNextYear = React.useMemo(() => {
    if (!termDetail?.maxYear) return true;
    return periodYear < Number(termDetail?.maxYear);
  }, [periodYear, termDetail?.maxYear]);

  const isPreviousYear = React.useMemo(() => {
    if (!termDetail?.minYear) return true;
    return periodYear > Number(termDetail?.minYear);
  }, [periodYear, termDetail?.minYear]);

  const surveillanceModifiers = React.useMemo(() => {
    if (!surveillanceList?.length) return {};

    const workDates: Date[] = [];
    const unworkDates: Date[] = [];
    const spDates: Date[] = [];

    // Duyệt từng ngày trong năm
    const start = new Date(periodYear, 0, 1);
    const end = new Date(periodYear, 11, 31);

    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      const date = new Date(d);
      const cls = getSurveillanceTermCalendarDayClass(date, surveillanceList, periodYear);
      if (cls === "work_schedule") workDates.push(date);
      else if (cls === "unwork_schedule") unworkDates.push(date);
      else if (cls === "sp_schedule") spDates.push(date);
    }

    return {
      work_schedule: workDates,
      unwork_schedule: unworkDates,
      sp_schedule: spDates,
    };
  }, [surveillanceList, periodYear]);

  // Custom selection mode
  const selectedRangeModifiers = React.useMemo(() => {
    const { startMM, startDD, endMM, endDD } = periodFormValues;
    if (!startMM || !startDD || !endMM || !endDD) {
      return { range_start: undefined, range_end: undefined, range_middle: [] };
    }

    const startMMDD = Number(startMM) * 100 + Number(startDD);
    const endMMDD = Number(endMM) * 100 + Number(endDD);
    const isCrossYear = startMMDD > endMMDD;

    const rangeMiddleDates: Date[] = [];

    for (
      let d = new Date(periodYear, 0, 1);
      d <= new Date(periodYear, 11, 31);
      d.setDate(d.getDate() + 1)
    ) {
      const mmdd = (d.getMonth() + 1) * 100 + d.getDate();
      // Bỏ start và end, chỉ lấy middle
      if (mmdd === startMMDD || mmdd === endMMDD) continue;

      const inRange = isCrossYear
        ? mmdd > startMMDD || mmdd < endMMDD
        : mmdd > startMMDD && mmdd < endMMDD;

      if (inRange) rangeMiddleDates.push(new Date(d));
    }

    return {
      range_start: new Date(periodYear, Number(startMM) - 1, Number(startDD)),
      range_end: new Date(periodYear, Number(endMM) - 1, Number(endDD)),
      range_middle: rangeMiddleDates,
    };
  }, [periodFormValues, periodYear]);

  const handleYearChange = (year: number) => {
    setPeriodYear(year);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between p-2 bg-green-100 rounded-[8px]">
        <AButton
          aria-label="previous-year"
          variant="ghost"
          className={cn(
            "text-primary p-0! hover:bg-transparent",
            isPreviousYear ? "visible" : "invisible",
          )}
          onClick={() => handleYearChange(periodYear - 1)}
        >
          <ArrowLeftIcon className="size-6" />
          <Subtitle1>{navigation.previousYear}</Subtitle1>
        </AButton>
        <Subtitle1 className="text-primary">{navigation.caption}</Subtitle1>
        <AButton
          aria-label="next-year"
          variant="ghost"
          className={cn(
            "text-primary p-0! hover:bg-transparent",
            isNextYear ? "visible" : "invisible",
          )}
          onClick={() => handleYearChange(periodYear + 1)}
        >
          <Subtitle1>{navigation.nextYear}</Subtitle1>
          <ArrowRightIcon className="size-6" />
        </AButton>
      </div>
      <DayPicker
        onDayClick={(day, modifiers) => {
          if (modifiers.disabled || modifiers.hidden || modifiers.outside) return;
          const matchedTerm = findMonitoringPeriodByDate(day, surveillanceList ?? [], periodYear);
          setSelectedMonitoring(matchedTerm ?? null);
          setPeriodFormValues((prev) => ({
            startMM: prev.endMM,
            startDD: prev.endDD,
            endMM: String(day.getMonth() + 1),
            endDD: String(day.getDate()),
          }));
        }}
        month={startMonth}
        startMonth={startMonth}
        endMonth={endMonth}
        locale={dateLocale}
        showOutsideDays
        fixedWeeks
        numberOfMonths={12}
        navLayout="around"
        weekStartsOn={0}
        modifiers={{
          weekend: { dayOfWeek: [0, 6] }, // Sun = 0, Sat = 6
          work_schedule: surveillanceModifiers.work_schedule ?? [],
          unwork_schedule: surveillanceModifiers.unwork_schedule ?? [],
          sp_schedule: surveillanceModifiers.sp_schedule ?? [],
          // Custom Range
          range_start: selectedRangeModifiers.range_start,
          range_end: selectedRangeModifiers.range_end,
          range_middle: selectedRangeModifiers.range_middle,
        }}
        formatters={{
          formatWeekdayName: (weekday, options, dateLib) => {
            return (dateLib ?? new DateLib(options)).format(weekday, "ccccc");
          },
          formatCaption: (month, options, dateLib) => {
            const lib = dateLib ?? new DateLib(options);
            return lib.format(month, "MMM");
          },
        }}
        classNames={{
          root: cn(""),
          months: cn("grid grid-cols-4 gap-2"),
          month: cn("p-2 bg-card rounded-[8px] shadow-sm aspect-square size-auto"),
          month_grid: cn("w-full"),
          nav: cn(""),
          month_caption: cn("border border-primary bg-green-100 text-primary text-center"),
          dropdowns: cn(""),
          dropdown_root: cn(""),
          dropdown: cn(""),
          caption_label: cn(""),
          table: cn(""),
          weekdays: cn(""),
          weekday: cn(""),
          weeks: cn("border border-slate-200"),
          week: cn("border-b border-slate-200"),
          week_number_header: cn(""),
          week_number: cn(""),
          day: cn("border-l border-slate-200 aspect-square size-auto"),
          range_start: cn("rounded-none bg-accent", defaultClassNames.range_start),
          range_middle: cn("rounded-none", defaultClassNames.range_middle),
          range_end: cn("rounded-none bg-accent", defaultClassNames.range_end),
          today: cn("bg-white data-[selected=true]:rounded-none", defaultClassNames.today),
          outside: cn(""),
          disabled: cn(""),
          hidden: cn(""),
        }}
        hideNavigation
        components={{
          DayButton: CalendarDayButton,
          Weekday: CalendarWeekday,
          WeekNumber: CalendarWeekNumber,
          Weekdays: CalendarWeekdays,
        }}
      />
    </div>
  );
};

function CalendarDayButton({
  className,
  day,
  modifiers,
  children,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const { t } = useTranslation("surveillance-term");
  const { surveillanceList, periodYear } = useSurveillanceTermContext();
  const defaultClassNames = getDefaultClassNames();

  const ref = React.useRef<HTMLButtonElement>(null);
  const isOutside = day.outside;
  const [isTooltipOpen, setIsTooltipOpen] = React.useState(false);

  const tooltipEntries = React.useMemo(() => {
    if (day.outside) return undefined;
    if (!surveillanceList?.length) return undefined;
    if (!modifiers.work_schedule && !modifiers.unwork_schedule && !modifiers.sp_schedule)
      return undefined;
    return getSurveillanceTermCalendarTooltipContent(day.date, surveillanceList, periodYear, t);
  }, [day, modifiers, surveillanceList, periodYear, t]);

  const hasTooltip = tooltipEntries !== undefined;

  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  return (
    <TooltipProvider delayDuration={0}>
      <Tooltip open={hasTooltip ? isTooltipOpen : false} onOpenChange={setIsTooltipOpen}>
        <TooltipTrigger asChild>
          <Button
            ref={ref}
            variant="ghost"
            size="icon"
            disabled={isOutside}
            // Touch: toggle tooltip
            onTouchStart={() => {
              if (!hasTooltip) return;
              setIsTooltipOpen((prev) => !prev);
            }}
            data-today={isToday(day.date)}
            data-day={day.date.toLocaleDateString()}
            data-outside={isOutside}
            data-selected-single={
              !isOutside &&
              modifiers.selected &&
              !modifiers.range_start &&
              !modifiers.range_end &&
              !modifiers.range_middle
            }
            data-range-start={!isOutside && modifiers.range_start}
            data-range-end={!isOutside && modifiers.range_end}
            data-range-middle={!isOutside && modifiers.range_middle}
            data-work={!isOutside && modifiers.work_schedule}
            data-unwork={!isOutside && modifiers.unwork_schedule}
            data-sp={!isOutside && modifiers.sp_schedule}
            className={cn(
              "text-secondary-foreground data-[today=true]:text-primary cursor-pointer",
              "rounded-none flex w-full flex-col gap-1 leading-none font-normal",
              "data-[range-middle=true]:text-primary!",
              "data-[range-start=true]:text-primary!",
              "data-[range-end=true]:text-primary!",
              "data-[sp=true]:bg-red-100 data-[sp=true]:text-red-500",
              "data-[unwork=true]:bg-yellow-100 data-[unwork=true]:text-yellow-500",
              "data-[work=true]:bg-green-100 data-[work=true]:text-green-500",
              "data-[range-middle=true]:bg-white",
              "data-[range-start=true]:bg-white",
              "data-[range-end=true]:bg-white",
              "group-data-[focused=true]/day:border-ring group-data-[focused=true]/day:ring-ring/50 group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 group-data-[focused=true]/day:ring-[3px] [&>span]:text-xs [&>span]:opacity-70",
              "data-[outside=true]:bg-white data-[outside=true]:cursor-default",
              "data-[outside=true]:pointer-events-none data-[outside=true]:opacity-100",
              defaultClassNames.day,
              className,
            )}
            {...props}
          >
            {!day.outside ? children : null}
          </Button>
        </TooltipTrigger>
        {hasTooltip && (
          <TooltipContent
            side="bottom"
            align="start"
            sideOffset={5}
            className="bg-white shadow-sm [&_svg]:fill-white [&_svg]:bg-white"
            // Close khi touch vào tooltip content
            onTouchStart={(e) => {
              e.stopPropagation();
              setIsTooltipOpen(false);
            }}
          >
            {tooltipEntries === null ? (
              <Body2 className="text-foreground max-xl:text-xs">{t("tooltip.noSettings")}</Body2>
            ) : (
              <div className="flex flex-col gap-2">
                {tooltipEntries.map((entry) => (
                  <div key={entry.timeRange} className="flex">
                    <Body2 className="font-medium text-foreground max-xl:text-xs">
                      {entry.timeRange}
                      <span className="px-1">=</span>
                    </Body2>
                    {entry.plainText ? (
                      <Body2 className="pl-2 text-foreground max-xl:text-xs">
                        {entry.plainText}
                      </Body2>
                    ) : (
                      <div className="grid grid-cols-2 gap-x-4">
                        {entry.values.map(({ key, label, value }) => (
                          <Body2 key={key} className="text-muted-foreground max-xl:text-xs">
                            {label}
                            <span className="text-foreground font-medium">{value}</span>
                          </Body2>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </TooltipContent>
        )}
      </Tooltip>
    </TooltipProvider>
  );
}

function CalendarWeekday({ children, ...props }: React.ComponentProps<typeof Weekday>) {
  return (
    <th {...props}>
      <Caption className={cn("aspect-square size-auto p-0 flex items-center justify-center")}>
        {children}
      </Caption>
    </th>
  );
}

function CalendarWeekNumber({ children, ...props }: React.ComponentProps<typeof WeekNumber>) {
  return (
    <td {...props}>
      <Caption className="flex size-(--cell-size) items-center justify-center text-center font-normal text-red-500">
        {children}
      </Caption>
    </td>
  );
}

function CalendarWeekdays({
  className,
  children,
  ...props
}: React.ComponentProps<typeof Weekdays>) {
  return (
    <tr
      {...props}
      className={cn(
        "[&>th:first-child]:text-yellow-500!",
        " [&>th:last-child]:text-yellow-500!",
        className,
      )}
    >
      {children}
    </tr>
  );
}
