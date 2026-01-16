import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { OCyclePatternEditInformation } from "./o-cycle-pattern-edit-information";
import { OCyclePatternEditRegistration } from "./o-cycle-pattern-edit-registration";
import { CyclePatternEditSchema, type CyclePatternEditForm } from "./o-cycle-pattern-edit-schema";

import { AButton } from "@/components/atoms/a-button";
import { useI18nForm } from "@/hooks";
import { ROUTES } from "@/lib/configs";

export const OCyclePatternEditForm = () => {
  // const { t } = useTranslation("cycle-pattern-edit");
  const { t: tCommon } = useTranslation("common");

  const form = useI18nForm<CyclePatternEditForm>({
    schema: CyclePatternEditSchema(),
    defaultValues: {
      cyclePatternId: undefined,
    },
  });
  console.log("errors", form.formState.errors);
  const onSubmit = (data: CyclePatternEditForm) => {
    console.log("data", data);
  };
  return (
    <form id="cycle-pattern-edit-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <OCyclePatternEditRegistration form={form} />
      <OCyclePatternEditInformation />
      <div className="flex justify-end gap-4 mt-8">
        <AButton type="button" variant="outline" className="min-w-[154px]" size="lg">
          <Link to={ROUTES.DASHBOARD.UTILITY.CYCLE_PATTERN_LIST}>
            {tCommon("button.backToList")}
          </Link>
        </AButton>
        <AButton type="submit" form="point-info-edit-form" className="min-w-[154px]" size="lg">
          {tCommon("button.register")}
        </AButton>
      </div>
    </form>
  );
};
