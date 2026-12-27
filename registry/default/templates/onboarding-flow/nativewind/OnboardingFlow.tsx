import * as React from "react";
import { View, Text } from "react-native";
import { Code, Layers, Smartphone } from "lucide-react-native";
import { useThemeColors } from "@/hooks/use-theme-colors";
import { cn } from "@/lib/utils";
import { Enter, Pressable } from "@/components/ui/Pressable";
import { PaginationDots } from "@/components/ui/PaginationDots";

export interface OnboardingSlide {
  id: string;
  badge: string;
  title: string;
  description: string;
  /** The slide's picture; receives the theme's primary color. */
  icon: (color: string) => React.ReactElement;
}

const DEFAULT_SLIDES: OnboardingSlide[] = [
  {
    id: "1",
    badge: "Source First",
    title: "You Own The Code",
    description: "Pure editable TypeScript components copied right into your repository with zero runtime lock-in.",
    icon: (color) => <Code size={56} strokeWidth={1.5} color={color} />,
  },
  {
    id: "2",
    badge: "Dual Styling",
    title: "NativeWind & StyleSheet",
    description: "Switch seamlessly between Tailwind CSS utility classes and React Native StyleSheet with 100% parity.",
    icon: (color) => <Layers size={56} strokeWidth={1.5} color={color} />,
  },
  {
    id: "3",
    badge: "Production Ready",
    title: "Built For Native Devices",
    description: "Verified touch targets, haptics, safe areas, and smooth 60fps native performance.",
    icon: (color) => <Smartphone size={56} strokeWidth={1.5} color={color} />,
  },
];

export interface OnboardingFlowProps {
  slides?: OnboardingSlide[];
  onComplete?: () => void;
  onSkip?: () => void;
  className?: string;
}

export function OnboardingFlow({
  slides = DEFAULT_SLIDES,
  onComplete,
  onSkip,
  className,
}: OnboardingFlowProps) {
  const palette = useThemeColors();
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const currentSlide = slides[currentIndex] ?? slides[0];
  const isLast = currentIndex === slides.length - 1;

  const handleNext = () => {
    if (isLast) {
      onComplete?.();
    } else {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  return (
    <View className={cn("flex-1 justify-between sp-p-8 bg-background select-none", className)}>
      {/* Top Header Controls */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center sp-gap-1.5">
          <View className="h-2 w-2 rounded-full bg-primary" />
          <Text className="type-xs weight-title text-muted-foreground uppercase tracking-widest font-mono">
            {currentSlide.badge}
          </Text>
        </View>

        {!isLast && (
          <Pressable accessibilityRole="button" onPress={onSkip} hitSlop={8} className="sp-p-2">
            <Text className="type-xs weight-label text-muted-foreground">Skip</Text>
          </Pressable>
        )}
      </View>

      {/* Middle Illustration & Text */}
      <View key={currentIndex} className="items-center text-center gap-6 my-auto">
        <Enter order={0} className="surface h-32 w-32 rounded-card items-center justify-center">
          {currentSlide.icon(palette.primary)}
        </Enter>

        <Enter order={1} className="gap-3 sp-px-4">
          <Text className="type-2xl weight-heading text-foreground text-center tracking-tight">
            {currentSlide.title}
          </Text>
          <Text className="type-sm text-muted-foreground text-center leading-relaxed">
            {currentSlide.description}
          </Text>
        </Enter>
      </View>

      {/* Bottom Navigation & Pagination Dots */}
      <Enter order={2} className="gap-6">
        <PaginationDots total={slides.length} currentIndex={currentIndex} onDotPress={setCurrentIndex} />

        <Pressable accessibilityRole="button"
          onPress={handleNext}
          className="w-full rounded-card bg-primary sp-py-4 items-center justify-center"
        >
          <Text className="type-sm weight-title text-primary-foreground">
            {isLast ? "Get Started" : "Continue"}
          </Text>
        </Pressable>
      </Enter>
    </View>
  );
}

