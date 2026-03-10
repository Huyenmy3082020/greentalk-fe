import { useQueryStates } from "nuqs";
import React from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { OCyclePatternEditInformation } from "./o-cycle-pattern-edit-information";
import { OCyclePatternEditRegistration } from "./o-cycle-pattern-edit-registration";
import { cyclePatternEditSchema, type CyclePatternEditForm } from "./o-cycle-pattern-edit-schema";

import type { FieldErrors } from "react-hook-form";

import { AButton } from "@/components/atoms/a-button";
import { useI18nForm } from "@/hooks";
import { searchParams, ROUTES } from "@/lib/configs";
import { notification } from "@/lib/notification";
import { useCyclePatternMutations } from "@/services/hooks";
import { useCyclePatternDetailQuery } from "@/services/hooks/use-cycle-pattern";

export const OCyclePatternEditForm = () => {
  const { t } = useTranslation("cycle-pattern-edit");
  const { t: tCommon } = useTranslation("common");

  const [params, setParams] = useQueryStates(searchParams);

  const { isMutating, create, update } = useCyclePatternMutations();
  const { data: cyclePatternDetail } = useCyclePatternDetailQuery(params.cid);

  /**
   * Handle create cycle pattern
   * @param data - Form data
   */
  const handleCreate = async (data: CyclePatternEditForm) => {
    await create(
      {
        note: data.note,
        cyclePatternName: data.cyclePatternName,
        cycleSurveillanceTimes: data.cycleSurveillanceTimes,
      },
      {
        onSuccess: ({ data }) => {
          const cyclePatternId = data.cyclePatternId?.toString();
          if (!cyclePatternId) return;

          setParams(
            {
              cid: cyclePatternId,
            },
            {
              shallow: false,
              history: "replace",
            },
          );
        },
      },
    );
  };

  /**
   * Handle update cycle pattern
   * @param data - Form data
   */
  const handleUpdate = async (data: CyclePatternEditForm) => {
    await update(data?.cyclePatternId ?? 0, {
      note: data?.note,
      cyclePatternName: data?.cyclePatternName,
      cycleSurveillanceTimes: data?.cycleSurveillanceTimes,
    });
  };

  const form = useI18nForm<CyclePatternEditForm>({
    schema: cyclePatternEditSchema(t),
    defaultValues: {
      cyclePatternId: -1,
      cyclePatternName: "",
      note: "",
      cycleSurveillanceTimes: [],
    },
    mode: "onChange",
  });

  /**
   * Handle submit
   * @param data - Form data
   */
  const onSubmit = async (data: CyclePatternEditForm) => {
    if (params.cid) {
      await handleUpdate(data);
    } else {
      await handleCreate(data);
    }
  };

  /**
   * Handle error
   * @param errors - Field errors
   */
  const onError = (errors: FieldErrors<CyclePatternEditForm>) => {
    const fields = Object.keys(errors) as Array<keyof CyclePatternEditForm>;
    if (fields.length === 1 && fields[0] === "cycleSurveillanceTimes") {
      notification.error(errors.cycleSurveillanceTimes?.message ?? "");
    }
  };

  React.useEffect(() => {
    if (cyclePatternDetail) {
      form.reset({
        cyclePatternId: cyclePatternDetail.cyclePatternId,
        cyclePatternName: cyclePatternDetail.cyclePatternName,
        note: cyclePatternDetail.note,
        cycleSurveillanceTimes: cyclePatternDetail?.cycleSurveillanceTimes ?? [],
      });
    }
  }, [form, cyclePatternDetail]);

  return (
    <form
      id="cycle-pattern-edit-form"
      onSubmit={form.handleSubmit(onSubmit, onError)}
      className="space-y-4"
    >
      {/* Form registration */}
      <OCyclePatternEditRegistration form={form} isUpdate={!!params.cid} />
      {/* Creat Cycle Pattern Information */}
      <OCyclePatternEditInformation form={form} />
      <div className="flex justify-end gap-4 mt-8">
        <AButton type="button" variant="outline" className="min-w-[154px]" size="lg">
          <Link to={ROUTES.DASHBOARD.UTILITY.CYCLE_PATTERN_LIST}>
            {tCommon("button.backToList")}
          </Link>
        </AButton>
        <AButton
          type="submit"
          form="cycle-pattern-edit-form"
          className="min-w-[154px]"
          size="lg"
          loading={isMutating}
          disabled={isMutating}
        >
          {!params.cid ? tCommon("button.register") : tCommon("button.update")}
        </AButton>
      </div>
    </form>
  );
};
