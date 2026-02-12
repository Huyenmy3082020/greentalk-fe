import { Body2, H6 } from "@/components/atoms/a-typography";
import { Card, CardContent } from "@/components/ui/card";

interface DataCard {
  label: string;
  value: string;
  color: string;
}

interface OTrendGraphDataCardsProps {
  cards: DataCard[];
}

export const OTrendGraphDataCards = ({ cards }: OTrendGraphDataCardsProps) => {
  return (
    <div className="grid grid-cols-4 gap-4 bg-white p-4">
      {/* Row 1: Data cards with label + value */}
      {cards.map((card, index) => (
        <Card key={`chart-${index}`} className="shadow-sm overflow-hidden py-0 gap-0">
          <CardContent className="flex items-stretch p-3 h-[60px]">
            <div className="w-1 rounded-full mr-3" style={{ backgroundColor: card.color }} />
            <div className="flex flex-col justify-center">
              <Body2 className="text-muted-foreground">{card.label}</Body2>
              <H6 className="text-foreground font-bold">{card.value}</H6>
            </div>
            <div className="flex-1" />
          </CardContent>
        </Card>
      ))}
      {/* Row 2: Mini chart placeholder cards */}
      {cards.map((card, index) => (
        <Card key={`chart-${index}`} className="shadow-sm overflow-hidden py-0 gap-0">
          <CardContent className="flex items-stretch p-3 h-[60px]">
            <div className="w-1 rounded-full mr-3" style={{ backgroundColor: card.color }} />
            <div className="flex flex-col justify-center">
              <Body2 className="text-muted-foreground">{card.label}</Body2>
              <H6 className="text-foreground font-bold">{card.value}</H6>
            </div>
            <div className="flex-1" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
