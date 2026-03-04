import { OGraphicTemplateListTable } from "@/components/organisms/o-graphic-template-list";
import { useGraphicTemplateListQuery } from "@/services/hooks/use-graphic-template";

export default function GraphicTemplatePage() {
  const { data, isLoading } = useGraphicTemplateListQuery();
  return (
    <>
      <OGraphicTemplateListTable isLoading={isLoading} data={data} />
    </>
  );
}
