import { isToday } from "date-fns";
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import React from "react";
import {
  DateLib,
  DayPicker,
  getDefaultClassNames,
  type DateRange,
  type DayButton,
  type Weekday,
  type WeekNumber,
  type Weekdays,
} from "react-day-picker";
import { useTranslation } from "react-i18next";

import type { LanguageCode } from "@/lib/configs";

import { AButton } from "@/components/atoms/a-button";
import { Caption, Subtitle1 } from "@/components/atoms/a-typography";
import { Button } from "@/components/ui/button";
import { getDateLocale } from "@/lib/helpers";
import { cn } from "@/lib/utils";

export const OSurveillanceTermCalendar = () => {
  const { t, i18n } = useTranslation(["surveillance-info", "common"]);
  const [year, setYear] = React.useState(new Date().getFullYear());
  const [selected, setSelected] = React.useState<DateRange | undefined>();

  const defaultClassNames = getDefaultClassNames();

  const dateLocale = React.useMemo(() => {
    const lng = i18n.language.split("-")[0] as LanguageCode;
    return getDateLocale(lng);
  }, [i18n]);

  const startMonth = React.useMemo(() => new Date(year, 0, 1), [year]);
  const endMonth = React.useMemo(() => new Date(year + 1, 11, 1), [year]);

  const navigation = React.useMemo(() => {
    return {
      previousYear: t("timeUnitWithValue.yearWithValue", { value: year - 1, ns: "common" }),
      caption: t("term.monthCaption", { year }),
      nextYear: t("timeUnitWithValue.yearWithValue", { value: year + 1, ns: "common" }),
    };
  }, [t, year]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between p-2 bg-green-100 rounded-[8px]">
        <AButton
          variant="ghost"
          className="text-primary p-0! hover:bg-transparent"
          onClick={() => setYear((prev) => prev - 1)}
        >
          <ArrowLeftIcon className="size-6" />
          <Subtitle1>{navigation.previousYear}</Subtitle1>
        </AButton>
        <Subtitle1 className="text-primary">{navigation.caption}</Subtitle1>
        <AButton
          variant="ghost"
          className="text-primary p-0! hover:bg-transparent"
          onClick={() => setYear((prev) => prev + 1)}
        >
          <Subtitle1>{navigation.nextYear}</Subtitle1>
          <ArrowRightIcon className="size-6" />
        </AButton>
      </div>
      <DayPicker
        required={false}
        month={startMonth}
        startMonth={startMonth}
        endMonth={endMonth}
        locale={dateLocale}
        showOutsideDays
        fixedWeeks
        selected={selected}
        onSelect={setSelected}
        mode="range"
        numberOfMonths={12}
        navLayout="around"
        weekStartsOn={0}
        modifiers={{
          weekend: { dayOfWeek: [0, 6] }, // Sun = 0, Sat = 6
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
          weeks: cn("border border-slate-200 a"),
          week: cn(""),
          week_number_header: cn(""),
          week_number: cn(""),
          day: cn("border border-slate-200"),
          range_start: cn("rounded-none bg-accent", defaultClassNames.range_start),
          range_middle: cn("rounded-none", defaultClassNames.range_middle),
          range_end: cn("rounded-none bg-accent", defaultClassNames.range_end),
          today: cn("bg-green-100 data-[selected=true]:rounded-none", defaultClassNames.today),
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
  const defaultClassNames = getDefaultClassNames();

  const ref = React.useRef<HTMLButtonElement>(null);
  const isOutside = day.outside;

  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);
  return (
    <Button
      ref={ref}
      variant="ghost"
      size="icon"
      disabled={isOutside}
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
      className={cn(
        "text-secondary-foreground data-[today=true]:text-green-500 cursor-pointer",
        "rounded-none flex aspect-square size-auto w-full min-w-(--cell-size) flex-col gap-1 leading-none font-normal",
        // Range
        "data-[range-middle=true]:bg-green-100 data-[range-middle=true]:text-green-500 data-[range-start=true]:bg-green-100 data-[range-start=true]:text-green-500 data-[range-end=true]:bg-green-100 data-[range-end=true]:text-green-500 ",
        "group-data-[focused=true]/day:border-ring group-data-[focused=true]/day:ring-ring/50  group-data-[focused=true]/day:relative group-data-[focused=true]/day:z-10 group-data-[focused=true]/day:ring-[3px] [&>span]:text-xs [&>span]:opacity-70",
        // Outside
        "data-[outside=true]:bg-white data-[outside=true]:cursor-default",
        "data-[outside=true]:pointer-events-none data-[outside=true]:opacity-100",
        defaultClassNames.day,
        className,
      )}
      {...props}
    >
      {!day.outside ? children : null}
    </Button>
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
