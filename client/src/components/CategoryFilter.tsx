import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface CategoryFilterProps {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  selectedMetal: string;
  onMetalChange: (metal: string) => void;
}

const categories = [
  { value: "all", label: "All Jewelry" },
  { value: "rings", label: "Rings" },
  { value: "necklaces", label: "Necklaces" },
  { value: "bracelets", label: "Bracelets" },
  { value: "earrings", label: "Earrings" },
];

const metals = [
  { value: "all", label: "All Metals" },
  { value: "gold", label: "Gold" },
  { value: "silver", label: "Silver" },
  { value: "rose-gold", label: "Rose Gold" },
  { value: "white-gold", label: "White Gold" },
  { value: "platinum", label: "Platinum" },
];

export default function CategoryFilter({
  selectedCategory,
  onCategoryChange,
  selectedMetal,
  onMetalChange,
}: CategoryFilterProps) {
  return (
    <Card className="p-6">
      <div className="space-y-6">
        <div>
          <h3 className="font-semibold mb-4">Category</h3>
          <div className="space-y-2">
            {categories.map((category) => (
              <Button
                key={category.value}
                variant={selectedCategory === category.value ? "secondary" : "ghost"}
                className="w-full justify-start"
                onClick={() => onCategoryChange(category.value)}
                data-testid={`filter-category-${category.value}`}
              >
                {category.label}
              </Button>
            ))}
          </div>
        </div>

        <Separator />

        <div>
          <h3 className="font-semibold mb-4">Metal Type</h3>
          <div className="space-y-2">
            {metals.map((metal) => (
              <Button
                key={metal.value}
                variant={selectedMetal === metal.value ? "secondary" : "ghost"}
                className="w-full justify-start"
                onClick={() => onMetalChange(metal.value)}
                data-testid={`filter-metal-${metal.value}`}
              >
                {metal.label}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
