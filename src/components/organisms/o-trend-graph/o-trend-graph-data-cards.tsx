import { SERIES_COLORS } from "@/app/dashboard/trend-graph/view/mock";
import { Body2, Subtitle1 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";

export interface DataCard {
  label?: string;
  value?: string;
  color: string;
}

interface OTrendGraphDataCardsProps {
  cards?: DataCard[];
}

const TOTAL_CARDS = 8;

export const OTrendGraphDataCards = ({ cards = [] }: OTrendGraphDataCardsProps) => {
  const paddedCards: DataCard[] = Array.from(
    { length: TOTAL_CARDS },
    (_, i) => cards[i] ?? { color: SERIES_COLORS[i % SERIES_COLORS.length] },
  );

  return (
    <div className="grid grid-cols-4 gap-4 bg-white py-4">
      {paddedCards.map((card, index) => (
        <Card key={index} className="shadow-sm overflow-hidden py-0 gap-0 bg-slate-50">
          <CardContent className="flex items-stretch p-3 h-[60px]">
            <div className="w-1 rounded-full mr-3" style={{ backgroundColor: card.color }} />
            {card.label && (
              <div className="flex flex-col justify-center">
                <Body2 className="text-muted-foreground">{card.label}</Body2>
                <Subtitle1 className="text-foreground font-bold">{card.value}</Subtitle1>
              </div>
            )}
            <div className="flex-1" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
