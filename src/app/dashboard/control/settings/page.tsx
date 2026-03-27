import { OControlSettings } from "@/components/organisms/o-control-settings";
import { ControlSettingsProvider } from "@/components/organisms/o-control-settings/o-control-settings-provider";

export default function ControlSettingsPage() {
  return (
    <ControlSettingsProvider>
      <OControlSettings />
    </ControlSettingsProvider>
  );
}
