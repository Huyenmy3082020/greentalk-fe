import { useQueryStates } from "nuqs";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { OCyclePatternEditInformation } from "./o-cycle-pattern-edit-information";
import { OCyclePatternEditRegistration } from "./o-cycle-pattern-edit-registration";
import { CyclePatternEditSchema, type CyclePatternEditForm } from "./o-cycle-pattern-edit-schema";

import { AButton } from "@/components/atoms/a-button";
import { useI18nForm } from "@/hooks";
import { ROUTES } from "@/lib/configs";
import { searchParams } from "@/lib/search-params";
import { useCyclePatternMutations } from "@/services/hooks";

export const OCyclePatternEditForm = () => {
  const { t } = useTranslation("cycle-pattern-edit");
  const { t: tCommon } = useTranslation("common");

  const [params] = useQueryStates(searchParams);
  const cyclePatternId = params.cid;

  const { isMutating, create, update } = useCyclePatternMutations();

  const handleCreate = async (data: CyclePatternEditForm) => {
    await create({
      note: data.note,
      cyclePatternName: data.cyclePatternName,
      cyclePatternTimes: data.cyclePatternTimes,
    });
  };

  const handleUpdate = async (data: CyclePatternEditForm) => {
    await update(data?.cyclePatternId ?? 0, {
      note: data?.note,
      cyclePatternName: data?.cyclePatternName,
      cyclePatternTimes: data?.cyclePatternTimes,
    });
  };

  const form = useI18nForm<CyclePatternEditForm>({
    schema: CyclePatternEditSchema(t),
    defaultValues: {
      cyclePatternName: "",
      note: "",
      cyclePatternTimes: [],
    },
  });

  const onSubmit = async (data: CyclePatternEditForm) => {
    if (cyclePatternId) {
      await handleUpdate(data);
    } else {
      await handleCreate(data);
    }
  };
  return (
    <form id="cycle-pattern-edit-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      {/* Form registration */}
      <OCyclePatternEditRegistration form={form} isUpdate={!!cyclePatternId} />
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
          {!cyclePatternId ? tCommon("button.register") : tCommon("button.renew")}
        </AButton>
      </div>
    </form>
  );
};
