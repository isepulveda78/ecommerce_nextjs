import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import type { Category } from "@shared/schema";

interface CategoryFilterProps {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
}

export default function CategoryFilter({
  selectedCategory,
  onCategoryChange,
}: CategoryFilterProps) {
  const { data: dbCategories } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const categories = [
    { value: "all", label: "All Jewelry" },
    ...(dbCategories?.map(cat => ({ value: cat.slug, label: cat.name })) || [])
  ];

  return (
    <Card className="p-6">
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
    </Card>
  );
}
