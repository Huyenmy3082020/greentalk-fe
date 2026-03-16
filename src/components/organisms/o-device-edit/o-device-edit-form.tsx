import { ODeviceEditActions } from "./o-device-edit-actions";
import { ODeviceEditDetails } from "./o-device-edit-details";
import { ODeviceEditDynamicSections } from "./o-device-edit-dynamic-sections";
import { ODeviceEditSelects } from "./o-device-edit-selects";
import { useDeviceEditForm } from "./use-device-edit-form";

import { H6 } from "@/components/atoms/a-typography";

export const ODeviceEditForm = () => {
  const hook = useDeviceEditForm();
  // console.log("hook", hook);

  return (
    <div className="flex flex-col gap-6 w-full p-6">
      <H6 className="text-slate-900">{hook.t("form.deviceRegistration")}</H6>

      <ODeviceEditSelects
        form={hook.form}
        t={hook.t}
        makerOptions={hook.makerOptions}
        deviceTypeOptions={hook.deviceTypeOptions}
        productOptions={hook.productOptions}
        isLoadingMakers={hook.isLoadingMakers}
        isLoadingDeviceTypes={hook.isLoadingDeviceTypes}
        isLoadingInfoByType={hook.isLoadingInfoByType}
        handleMakerChange={hook.handleMakerChange}
        handleTypeChange={hook.handleTypeChange}
        handleProductChange={hook.handleProductChange}
      />

      <ODeviceEditDynamicSections
        form={hook.form}
        t={hook.t}
        deviceSettings={hook.deviceSettings}
        parentDeviceOptions={hook.parentDeviceOptions}
        ctRatingOptions={hook.ctRatingOptions}
        showSettings={hook.showSettings}
        showCtRating={hook.showCtRating}
        showParentDevice={hook.showParentDevice}
        showSampling={hook.showSampling}
        isLoadingSettings={hook.isLoadingSettings}
        isLoadingParents={hook.isLoadingParents}
        isLoadingCtRating={hook.isLoadingCtRating}
        isLoadingSampling={hook.isLoadingSampling}
      />

      <ODeviceEditDetails form={hook.form} t={hook.t} />

      <ODeviceEditActions
        t={hook.t}
        handleSubmit={hook.handleSubmit}
        handleBackToList={hook.handleBackToList}
        isSaving={hook.isSaving}
      />
    </div>
  );
};
