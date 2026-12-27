/**
 * Nativra — Filter Sheet Block (NativeWind)
 * @version 0.3.0
 * @target nativewind
 * @platforms android, ios
 *
 * Copy this file into your project. You own this code.
 * Install: npx nativra-cli add filter-sheet
 */
import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import { BottomSheet } from "./BottomSheet";
import { Button } from "./Button";
import { Badge } from "./Badge";
import { Slider } from "./Slider";
import { Text } from "./Text";
import { Enter, Pressable } from "@/components/ui/Pressable";

export interface FilterOption {
  id: string;
  label: string;
}

export interface FilterSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories?: FilterOption[];
  selectedCategory?: string;
  onSelectCategory?: (id: string) => void;
  maxPrice?: number;
  price?: number;
  onPriceChange?: (price: number) => void;
  onApply?: () => void;
  onReset?: () => void;
}

export function FilterSheet({
  open,
  onOpenChange,
  categories = [
    { id: "all", label: "All Items" },
    { id: "saas", label: "SaaS & Cloud" },
    { id: "hardware", label: "Hardware" },
    { id: "services", label: "Consulting" },
    { id: "licensing", label: "Enterprise" },
  ],
  selectedCategory = "all",
  onSelectCategory,
  maxPrice = 1000,
  price = 500,
  onPriceChange,
  onApply,
  onReset,
}: FilterSheetProps) {
  const [currentCategory, setCurrentCategory] = useState(selectedCategory);
  const [currentPrice, setCurrentPrice] = useState(price);

  const handleCategoryPress = (id: string) => {
    setCurrentCategory(id);
    onSelectCategory?.(id);
  };

  const handlePriceChange = (val: number) => {
    setCurrentPrice(val);
    onPriceChange?.(val);
  };

  return (
    <BottomSheet isOpen={open} onClose={() => onOpenChange(false)}>
      <View className="sp-px-5 sp-pb-8 sp-pt-3 sp-gap-5">
        {/* Header */}
        <View className="flex-row items-center justify-between sp-pb-3 border-b border-border">
          <Text className="type-lg weight-title text-foreground">Filter Results</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setCurrentCategory("all");
              setCurrentPrice(maxPrice / 2);
              onReset?.();
            }}
          >
            <Text className="type-xs weight-label text-primary">Reset</Text>
          </Pressable>
        </View>

        {/* Categories Chips */}
        <View className="sp-gap-2.5">
          <Text className="type-xs weight-label uppercase tracking-wider text-muted-foreground">
            Category
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row sp-gap-2">
            {categories.map((c, i) => {
              const active = c.id === currentCategory;
              return (
                <Enter key={c.id} order={1 + i}><Pressable
                  accessibilityRole="button"
                  
                  onPress={() => handleCategoryPress(c.id)}
                  className={`sp-px-3.5 sp-py-1.5 rounded-full ${
                    active
                      ? "bg-primary"
                      : "bg-muted"
                  }`}
                >
                  <Text
                    className={`type-xs weight-label ${
                      active ? "text-primary-foreground" : "text-muted-foreground"
                    }`}
                  >
                    {c.label}
                  </Text>
                </Pressable></Enter>
              );
            })}
          </ScrollView>
        </View>

        {/* Price Range */}
        <View className="sp-gap-2.5">
          <View className="flex-row items-center justify-between">
            <Text className="type-xs weight-label uppercase tracking-wider text-muted-foreground">
              Max Budget
            </Text>
            <Text className="type-sm weight-title text-foreground">
              ${Math.round(currentPrice)}
            </Text>
          </View>
          <Slider
            min={0}
            max={maxPrice}
            step={10}
            value={currentPrice}
            onValueChange={handlePriceChange}
          />
        </View>

        {/* Action Buttons */}
        <View className="flex-row sp-gap-3 mt-2">
          <Button
            variant="outline"
            className="flex-1"
            onPress={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            className="flex-1"
            onPress={() => {
              onApply?.();
              onOpenChange(false);
            }}
          >
            Apply Filters
          </Button>
        </View>
      </View>
    </BottomSheet>
  );
}

