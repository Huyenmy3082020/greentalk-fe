import { useQueryStates } from "nuqs";

import { OPointGroupForm } from "@/components/organisms/o-point-group-edit/o-point-group-edit-form";
import { searchParams } from "@/lib/search-params";

type Mode = "register" | "edit";

export default function PointGroupSettingsPage() {
  const [params] = useQueryStates(searchParams);
  const pointGroupId = params.pid;
  const mode: Mode = pointGroupId ? "edit" : "register";

  return <OPointGroupForm mode={mode} />;
}
