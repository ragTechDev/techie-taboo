import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { getCustomCardError } from "@/lib/utils/customCard";
import type { CustomCard } from "@/types/taboo";

const HALVES = [
  {
    title: "Top half",
    word: "topWord",
    taboo: "topTaboo",
    examples: {
      word: "React",
      taboo: "State, Hooks, Redux, Props, Components",
    },
  },
  {
    title: "Bottom half",
    word: "bottomWord",
    taboo: "bottomTaboo",
    examples: {
      word: "Docker",
      taboo: "Container, Image, Deploy, Ship, Whale",
    },
  },
] as const;

interface CustomCardInputProps {
  customCard: CustomCard;
  onCustomCardChange: (card: CustomCard) => void;
  onGenerateCustom: () => void;
}

export function CustomCardInput({
  customCard,
  onCustomCardChange,
  onGenerateCustom,
}: CustomCardInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const error = getCustomCardError(customCard);
  const update = (field: keyof CustomCard, value: string) =>
    onCustomCardChange({ ...customCard, [field]: value });

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer p-4 sm:p-6">
            <CardTitle className="flex items-center justify-between text-lg sm:text-2xl">
              Custom Card
              <ChevronDown
                className={`h-2 w-2 sm:h-4 sm:w-4 transition-transform ${
                  isOpen ? "transform rotate-180" : ""
                }`}
              />
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Make your own card with two words and up to five taboo words each
            </CardDescription>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="space-y-4">
            {HALVES.map(({ title, word, taboo, examples }) => (
              <fieldset key={word} className="space-y-2">
                <legend className="text-sm font-semibold">{title}</legend>
                <Label htmlFor={word}>Word</Label>
                <Input
                  id={word}
                  placeholder={examples.word}
                  value={customCard[word]}
                  onChange={(e) => update(word, e.target.value)}
                />
                <Label htmlFor={taboo}>Taboo words (use commas)</Label>
                <Textarea
                  id={taboo}
                  placeholder={examples.taboo}
                  value={customCard[taboo]}
                  onChange={(e) => update(taboo, e.target.value)}
                />
              </fieldset>
            ))}
            {error && (
              <p
                id="custom-card-help"
                className="text-sm text-muted-foreground"
              >
                {error}
              </p>
            )}
            <Button
              onClick={onGenerateCustom}
              disabled={error !== null}
              aria-describedby={error ? "custom-card-help" : undefined}
              className="h-auto min-h-10 w-full whitespace-normal"
            >
              Generate Custom Card
            </Button>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
