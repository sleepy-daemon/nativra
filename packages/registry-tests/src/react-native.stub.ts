/** Stand-ins for the React and React Native names the registry's pure helpers import. */
const spring = { calls: [] as { toValue: number; stiffness: number; damping: number }[] };
export const Animated = {
  spring: (_value: unknown, config: (typeof spring.calls)[number]) => {
    spring.calls.push(config);
    return { start: () => undefined };
  },
};
export const springCalls = spring.calls;
export const Platform = { OS: "ios" };
export const I18nManager = { isRTL: false };
export const AccessibilityInfo = {};
export const useColorScheme = () => "light";
export const useEffect = () => undefined;
export const useLayoutEffect = () => undefined;
export const useMemo = () => undefined;
export const useRef = () => undefined;
export const useState = () => undefined;
