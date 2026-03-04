import { OGraphicTemplateListTable } from "@/components/organisms/o-graphic-template-list";

export default function GraphicTemplatePage() {
  // const { data, isLoading } = useGraphicTemplateListQuery();
  return (
    <>
      <OGraphicTemplateListTable isLoading={false} data={[]} />
    </>
  );
}
