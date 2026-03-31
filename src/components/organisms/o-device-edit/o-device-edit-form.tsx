import { ODeviceEditActions } from "./o-device-edit-actions";
import { ODeviceEditDetails } from "./o-device-edit-details";
import { ODeviceEditDynamicSections } from "./o-device-edit-dynamic-sections";
import { ODeviceEditSelects } from "./o-device-edit-selects";
import { useDeviceEditForm } from "./use-device-edit-form";

import { Content1, Subtitle1 } from "@/components/atoms/a-typography/a-typography";
import { getSearchParamValue } from "@/lib/configs";
import { EMPTY_DATA } from "@/lib/constants";

export const ODeviceEditForm = () => {
  const hook = useDeviceEditForm();
  const deviceId = getSearchParamValue(location.search, "did");
  const isEditMode = deviceId !== null && deviceId !== undefined && String(deviceId).trim() !== "";

  return (
    <div className="flex flex-col gap-6 w-full">
      {isEditMode && (
        <div className="flex items-center gap-3 bg-white p-3 rounded-md">
          <Subtitle1 className="w-[150px] text-slate-900">{hook.t("deviceId")}</Subtitle1>
          <Content1 className="text-secondary-foreground font-medium">
            {deviceId || EMPTY_DATA}
          </Content1>
        </div>
      )}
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
        isUpdate={hook.isEditMode}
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
        isUpdate={hook.isEditMode}
      />

      <ODeviceEditDetails form={hook.form} t={hook.t} />

      <ODeviceEditActions
        t={hook.t}
        handleSubmit={hook.handleSubmit}
        handleNavigatorBulkDevice={hook.handleNavigatorBulkDevice}
        diid={hook.diid}
        handleBackToList={hook.handleBackToList}
        isSaving={hook.isSaving}
        isEditMode={hook.isEditMode}
      />
    </div>
  );
};
