import { createColumnHelper, type Row } from "@tanstack/react-table";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

import { ODevicePointBatchEditHeaderAction } from "./o-device-point-batch-edit-header-action";
import { useDevicePointBatchEditContext } from "./o-device-point-batch-edit-provider";
import { DIGIT_TYPES } from "./o-device-point-batch-edit.constant";

import type { DevicePointBatchEditFormData } from "./o-device-point-batch-edit.schema";
import type { TFunction } from "i18next";

import { ACheckbox } from "@/components/atoms/a-checkbox";
import { AField, AFieldError } from "@/components/atoms/a-field";
import { AInput } from "@/components/atoms/a-input";
import { ARadioGroup } from "@/components/atoms/a-radio-group";
import { ATableColumnHeader } from "@/components/atoms/a-table";
import { Body2, Content1 } from "@/components/atoms/a-typography";
import { EMPTY_DATA } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { DevicePointStatus, type DevicePointBatch, type DevicePointStatusType } from "@/types";

const useRowState = (deviceDataId: number, pointId: number | null) => {
  const { indexMap } = useDevicePointBatchEditContext();
  const { control } = useFormContext<DevicePointBatchEditFormData>();
  const index = indexMap[deviceDataId];

  const { makeChecked, updateChecked, deleteChecked } =
    useWatch({
      control,
      name: `points.${index}`,
      disabled: index === undefined,
    }) ?? {};

  const isNew = pointId === null;
  const isEditable = isNew ? !!makeChecked : !!updateChecked && !deleteChecked;
  const isDeleted = !!deleteChecked;

  return { index, isNew, isEditable, isDeleted };
};

// ─── Cell Components ──────────────────────────────────────────────────────────

const PointNameCell = ({ row }: { row: Row<DevicePointBatch> }) => {
  const { control } = useFormContext<DevicePointBatchEditFormData>();
  const { index, isEditable, isDeleted } = useRowState(
    row.original.deviceDataId,
    row.original.pointId,
  );

  return (
    <Controller
      control={control}
      name={`points.${index}.pointName`}
      render={({ field, fieldState }) => {
        return (
          <AField data-invalid={fieldState.invalid}>
            <AInput
              {...field}
              disabled={!isEditable || isDeleted}
              aria-invalid={fieldState.invalid}
              variant="md"
              className="w-[268px]"
              classNames={{ wrapper: "w-[268px]" }}
            />
            {fieldState.error && <AFieldError errors={[fieldState.error]} />}
          </AField>
        );
      }}
    />
  );
};

const PointStatusCell = ({ row }: { row: Row<DevicePointBatch> }) => {
  const { t } = useTranslation("device-batch");
  const { control } = useFormContext<DevicePointBatchEditFormData>();
  const { index, isEditable, isDeleted } = useRowState(
    row.original.deviceDataId,
    row.original.pointId,
  );

  return (
    <Controller
      control={control}
      name={`points.${index}.pointStatus`}
      render={({ field }) => (
        <ARadioGroup
          variant="horizontal"
          items={[
            {
              id: DevicePointStatus.NORMAL,
              value: DevicePointStatus.NORMAL,
              label: t("pointStatus.normal"),
            },
            {
              id: DevicePointStatus.LEAVING,
              value: DevicePointStatus.LEAVING,
              label: t("pointStatus.leaving"),
            },
          ]}
          disabled={!isEditable || isDeleted}
          value={field.value}
          onValueChange={(value) => field.onChange(value as DevicePointStatusType)}
        />
      )}
    />
  );
};

const IntegralCell = ({ row, t }: { row: Row<DevicePointBatch>; t: TFunction }) => {
  const { control } = useFormContext<DevicePointBatchEditFormData>();
  const { index, isEditable, isDeleted } = useRowState(
    row.original.deviceDataId,
    row.original.pointId,
  );
  const disabled = !isEditable || isDeleted;
  const showDigits = DIGIT_TYPES.has(row.original.pointType ?? "");

  if (!showDigits) {
    return <span className="invisible">{t("table.integral")}</span>;
  }

  return (
    <Controller
      control={control}
      name={`points.${index}.integral`}
      render={({ field, fieldState }) => (
        <AField data-invalid={fieldState.invalid} className="w-full">
          <AInput
            {...field}
            variant="md"
            disabled={disabled}
            aria-invalid={fieldState.invalid}
            className="w-full"
            classNames={{ wrapper: "w-full" }}
          />
          {fieldState.error && (
            <AFieldError errors={[fieldState.error]} className="whitespace-break-spaces" />
          )}
        </AField>
      )}
    />
  );
};

const FractionalCell = ({ row, t }: { row: Row<DevicePointBatch>; t: TFunction }) => {
  const { control } = useFormContext<DevicePointBatchEditFormData>();
  const { index, isEditable, isDeleted } = useRowState(
    row.original.deviceDataId,
    row.original.pointId,
  );
  const disabled = !isEditable || isDeleted;
  const showDigits = DIGIT_TYPES.has(row.original.pointType ?? "");

  if (!showDigits) {
    return <span className="invisible">{t("table.fractional")}</span>;
  }

  return (
    <Controller
      control={control}
      name={`points.${index}.fractional`}
      render={({ field, fieldState }) => (
        <AField data-invalid={fieldState.invalid} className="w-full">
          <AInput
            {...field}
            variant="md"
            disabled={disabled}
            aria-invalid={fieldState.invalid}
            className="w-full"
            classNames={{ wrapper: "w-full" }}
          />
          {fieldState.error && (
            <AFieldError errors={[fieldState.error]} className="whitespace-break-spaces" />
          )}
        </AField>
      )}
    />
  );
};

// ── Checkbox cells ────────────────────────────────────────────────────────────

const MakeCheckCell = ({ row }: { row: Row<DevicePointBatch> }) => {
  const { indexMap } = useDevicePointBatchEditContext();
  const { control, setValue, clearErrors } = useFormContext<DevicePointBatchEditFormData>();

  const index = indexMap[row.original.deviceDataId];
  const checked = useWatch({ control, name: `points.${index}.makeChecked` });

  if (row.original.pointId !== null) return null;
  return (
    <div className="flex justify-center">
      <ACheckbox
        checked={!!checked}
        onCheckedChange={(val: boolean) => {
          setValue(`points.${index}.makeChecked`, val, { shouldValidate: false });
          if (!val) {
            clearErrors([
              `points.${index}.pointName`,
              `points.${index}.integral`,
              `points.${index}.fractional`,
            ]);
          }
        }}
        className="size-5"
      />
    </div>
  );
};

const UpdateCheckCell = ({ row }: { row: Row<DevicePointBatch> }) => {
  const { indexMap } = useDevicePointBatchEditContext();
  const { control, setValue, clearErrors, trigger } =
    useFormContext<DevicePointBatchEditFormData>();

  const index = indexMap[row.original.deviceDataId];
  const checked = useWatch({ control, name: `points.${index}.updateChecked` });

  const handleChange = (val: boolean) => {
    setValue(`points.${index}.updateChecked`, val);

    if (val) {
      setValue(`points.${index}.deleteChecked`, false);
      trigger([
        `points.${index}.pointName`,
        `points.${index}.integral`,
        `points.${index}.fractional`,
      ]);
    } else {
      clearErrors([
        `points.${index}.pointName`,
        `points.${index}.integral`,
        `points.${index}.fractional`,
      ]);
    }
  };
  if (row.original.pointId === null) return null;

  return (
    <div className="flex justify-center">
      <ACheckbox checked={!!checked} onCheckedChange={handleChange} className="size-5" />
    </div>
  );
};

const DeleteCheckCell = ({ row }: { row: Row<DevicePointBatch> }) => {
  const { indexMap } = useDevicePointBatchEditContext();
  const { control, setValue } = useFormContext<DevicePointBatchEditFormData>();

  const index = indexMap[row.original.deviceDataId];
  const checked = useWatch({ control, name: `points.${index}.deleteChecked` });

  const handleChange = (val: boolean) => {
    setValue(`points.${index}.deleteChecked`, val, { shouldValidate: false });
    if (val) setValue(`points.${index}.updateChecked`, false, { shouldValidate: false });
  };
  if (row.original.pointId === null) return null;

  return (
    <div className="flex justify-center">
      <ACheckbox checked={!!checked} onCheckedChange={handleChange} className="size-5" />
    </div>
  );
};

// ─── Header all-check components ──────────────────────────────────────────────

const MakeAllCheckHeader = ({ newPoints, t }: { newPoints: DevicePointBatch[]; t: TFunction }) => {
  const { indexMap } = useDevicePointBatchEditContext();
  const { control, setValue, clearErrors } = useFormContext<DevicePointBatchEditFormData>();

  const values = useWatch({
    control,
    name: newPoints.map((p) => `points.${indexMap[p.deviceDataId]}.makeChecked` as const),
  });

  const allChecked = newPoints.length > 0 && (values as boolean[]).every(Boolean);
  const indeterminate = !allChecked && (values as boolean[]).some(Boolean);

  const handleAll = (checked: boolean) => {
    newPoints.forEach((p) => {
      const index = indexMap[p.deviceDataId];
      setValue(`points.${index}.makeChecked`, checked, { shouldValidate: false });
      // ← Khi uncheck all: clear errors cho từng row
      if (!checked) {
        clearErrors([
          `points.${index}.pointName`,
          `points.${index}.integral`,
          `points.${index}.fractional`,
        ]);
      }
    });
  };

  return (
    <div className="flex flex-col items-center gap-2 py-2 px-4">
      <p className="text-sm font-medium text-foreground leading-[18px]">{t("table.create")}</p>
      <ODevicePointBatchEditHeaderAction
        checked={allChecked}
        indeterminate={indeterminate}
        onChange={handleAll}
      />
    </div>
  );
};

const UpdateAllCheckHeader = ({
  existingPoints,
  t,
}: {
  existingPoints: DevicePointBatch[];
  t: TFunction;
}) => {
  const { indexMap } = useDevicePointBatchEditContext();
  const { control, setValue, clearErrors } = useFormContext<DevicePointBatchEditFormData>();

  const values = useWatch({
    control,
    name: existingPoints.map((p) => `points.${indexMap[p.deviceDataId]}.updateChecked` as const),
  });

  const allChecked = existingPoints.length > 0 && (values as boolean[]).every(Boolean);
  const indeterminate = !allChecked && (values as boolean[]).some(Boolean);

  const handleAll = (checked: boolean) => {
    existingPoints.forEach((p) => {
      const index = indexMap[p.deviceDataId];
      setValue(`points.${index}.updateChecked`, checked, { shouldValidate: false });
      if (checked) {
        setValue(`points.${index}.deleteChecked`, false, { shouldValidate: false });
      } else {
        // ← Khi uncheck all: clear errors cho từng row
        clearErrors([
          `points.${index}.pointName`,
          `points.${index}.integral`,
          `points.${index}.fractional`,
        ]);
      }
    });
  };

  return (
    <div className="flex flex-col items-center gap-2 py-2 px-4">
      <p className="text-sm font-medium text-foreground leading-[18px]">{t("table.update")}</p>
      <ODevicePointBatchEditHeaderAction
        checked={allChecked}
        indeterminate={indeterminate}
        onChange={handleAll}
      />
    </div>
  );
};

const DeleteAllCheckHeader = ({
  existingPoints,
  t,
}: {
  existingPoints: DevicePointBatch[];
  t: TFunction;
}) => {
  const { indexMap } = useDevicePointBatchEditContext();
  const { control, setValue } = useFormContext<DevicePointBatchEditFormData>();

  const values = useWatch({
    control,
    name: existingPoints.map((p) => `points.${indexMap[p.deviceDataId]}.deleteChecked` as const),
  });

  const allChecked = existingPoints.length > 0 && (values as boolean[]).every(Boolean);
  const indeterminate = !allChecked && (values as boolean[]).some(Boolean);

  const handleAll = (checked: boolean) => {
    existingPoints.forEach((p) => {
      const index = indexMap[p.deviceDataId];
      setValue(`points.${index}.deleteChecked`, checked, { shouldValidate: false });
      if (checked) setValue(`points.${index}.updateChecked`, false, { shouldValidate: false });
    });
  };

  return (
    <div className="flex flex-col items-center gap-2 py-2 px-4">
      <p className="text-sm font-medium text-foreground leading-[18px]">{t("table.delete")}</p>
      <ODevicePointBatchEditHeaderAction
        checked={allChecked}
        indeterminate={indeterminate}
        onChange={handleAll}
      />
    </div>
  );
};

// ─── Params & Column Factory ───────────────────────────────────────────────────

export interface GetODevicePointBatchColumnsParams {
  t: TFunction;
  points: DevicePointBatch[];
}

const columnHelper = createColumnHelper<DevicePointBatch>();

export const getODevicePointBatchColumns = ({ t, points }: GetODevicePointBatchColumnsParams) => {
  const newPoints = points.filter((p) => p.pointId === null);
  const existingPoints = points.filter((p) => p.pointId !== null);

  return [
    // ── ポイントID ────────────────────────────────────────────────────────────
    columnHelper.accessor("pointId", {
      id: "pointId",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.pointId")} />,
      cell: ({ row }) => <Body2>{row.original.pointId ?? EMPTY_DATA}</Body2>,
      size: 80,
      enableSorting: false,
    }),

    // ── ポイント名称 ──────────────────────────────────────────────────────────
    columnHelper.accessor("pointName", {
      id: "pointName",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.pointName")} />,
      cell: ({ row }) => <PointNameCell row={row} />,
      minSize: 268,
      size: 268,
      enableSorting: false,
    }),

    // ── ポイント状態 ──────────────────────────────────────────────────────────
    columnHelper.accessor("pointStatus", {
      id: "pointStatus",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.pointStatus")} />,
      cell: ({ row }) => <PointStatusCell row={row} />,
      size: 180,
      minSize: 180,
      enableSorting: false,
    }),

    // ── ポイント種別 ──────────────────────────────────────────────────────────
    columnHelper.accessor("pointType", {
      id: "pointType",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.pointType")} />,
      cell: ({ row }) => {
        const pointType = row.original?.pointType;
        if (!pointType) return EMPTY_DATA;
        return (
          <Content1
            className={cn(
              "inline-flex items-center justify-center rounded px-2 py-1 font-medium text-primary bg-green-100 border border-primary",
            )}
          >
            {pointType}
          </Content1>
        );
      },
      size: 80,
      enableSorting: false,
    }),

    // ── デバイスデータ ────────────────────────────────────────────────────────
    columnHelper.accessor("deviceDataName", {
      id: "deviceDataName",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.deviceData")} />,
      cell: ({ row }) => <Body2>{row.original.deviceDataName ?? EMPTY_DATA}</Body2>,
      enableSorting: false,
    }),

    // ── 単位 ─────────────────────────────────────────────────────────────────
    columnHelper.accessor("unit", {
      id: "unit",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.unit")} />,
      cell: ({ row }) => (
        <Body2 className="text-foreground">{row.original.unit ?? EMPTY_DATA}</Body2>
      ),
      size: 60,
      enableSorting: false,
    }),

    // ── 表示(桁)設定 ──────────────────────────────────────────────────────────
    columnHelper.display({
      id: "integral",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.integral")} />,
      cell: ({ row }) => <IntegralCell row={row} t={t} />,
      size: 185,
      minSize: 185,
      meta: {
        cellClassName: "align-top",
      },
    }),

    columnHelper.display({
      id: "fractional",
      header: ({ column }) => <ATableColumnHeader column={column} label={t("table.fractional")} />,
      cell: ({ row }) => <FractionalCell row={row} t={t} />,
      size: 185,
      minSize: 185,
      meta: {
        cellClassName: "align-top",
      },
    }),

    // ── 作成 ──────────────────────────────────────────────────────────────────
    columnHelper.display({
      id: "makeCheck",
      header: () => <MakeAllCheckHeader newPoints={newPoints} t={t} />,
      cell: ({ row }) => <MakeCheckCell row={row} />,
      size: 80,
    }),

    // ── 更新 ──────────────────────────────────────────────────────────────────
    columnHelper.display({
      id: "updateCheck",
      header: () => <UpdateAllCheckHeader existingPoints={existingPoints} t={t} />,
      cell: ({ row }) => <UpdateCheckCell row={row} />,
      size: 80,
    }),

    // ── 削除 ──────────────────────────────────────────────────────────────────
    columnHelper.display({
      id: "deleteCheck",
      header: () => <DeleteAllCheckHeader existingPoints={existingPoints} t={t} />,
      cell: ({ row }) => <DeleteCheckCell row={row} />,
      size: 80,
    }),
  ];
};
