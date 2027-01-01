import { beforeEach, describe, expect, it, vi } from "vitest";
import { useInfiniteScroll, type Page } from "../../../registry/default/hooks/use-infinite-scroll/use-infinite-scroll";

// Just enough of React to run one hook: state and refs by call order, effects once.
const react = vi.hoisted(() => ({ slots: [] as unknown[], index: 0 }));
vi.mock("react", () => {
  const slot = <T>(init: () => T): [T, number] => {
    const i = react.index++;
    if (!(i in react.slots)) react.slots[i] = init();
    return [react.slots[i] as T, i];
  };
  return {
    useState: <T>(initial: T) => {
      const [value, i] = slot(() => initial);
      return [value, (next: T | ((prev: T) => T)) => (react.slots[i] = typeof next === "function" ? (next as (prev: T) => T)(react.slots[i] as T) : next)];
    },
    useRef: <T>(initial: T) => slot(() => ({ current: initial }))[0],
    useCallback: <T>(fn: T) => fn,
    useEffect: (effect: () => void) => slot(() => (effect(), true)),
  };
});

const pages: Record<string, Page<number, string>> = {
  first: { items: [1, 2], nextCursor: "second" },
  second: { items: [3, 4] },
};
let fail = false;
const render = () => {
  react.index = 0;
  return useInfiniteScroll<number, string>({
    fetchPage: async (cursor) => {
      if (fail) throw new Error("offline");
      return pages[cursor ?? "first"]!;
    },
  });
};
const settle = () => new Promise((done) => setTimeout(done, 0));
const run = async (action: "loadMore" | "refresh" | "retry") => {
  render()[action]();
  await settle();
};

describe("useInfiniteScroll retry", () => {
  beforeEach(async () => {
    react.slots = [];
    fail = false;
    render();
    await settle();
    expect(render().items).toEqual([1, 2]);
  });

  it("repeats a failed refresh instead of loading another page", async () => {
    await run("loadMore");
    fail = true;
    await run("refresh");
    expect(render().error?.message).toBe("offline");
    fail = false;
    await run("retry");
    expect(render().items).toEqual([1, 2]);
  });

  it("repeats a failed next page", async () => {
    fail = true;
    await run("loadMore");
    fail = false;
    await run("retry");
    expect(render().items).toEqual([1, 2, 3, 4]);
  });
});
