import "./setup-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render } from "@testing-library/react";
import { InkDrawing } from "../src/components/ink/InkDrawing";

function mockReducedMotion(enabled: boolean) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: (query: string) => ({
      matches: enabled && query.includes("prefers-reduced-motion"),
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}

function createManualRaf() {
  let nextId = 1;
  let now = 0;
  const callbacks = new Map<number, FrameRequestCallback>();

  const requestSpy = vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
    const id = nextId++;
    callbacks.set(id, cb);
    return id;
  });

  const cancelSpy = vi.spyOn(window, "cancelAnimationFrame").mockImplementation((id) => {
    callbacks.delete(id);
  });

  const step = (ms: number) => {
    now += ms;
    const pending = Array.from(callbacks.entries());
    callbacks.clear();
    for (const [, cb] of pending) {
      cb(now);
    }
  };

  return { requestSpy, cancelSpy, step, pendingCount: () => callbacks.size };
}

describe("InkDrawing", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("calls onDone once after delay + duration and emits onTip coordinates during animation", () => {
    const raf = createManualRaf();
    const onDone = vi.fn();
    const onTip = vi.fn();

    render(
      <InkDrawing
        paths={["M 10 20 Q 50 5 90 20", "M 20 60 L 80 60"]}
        viewBox="0 0 120 120"
        duration={500}
        delay={100}
        strokeWidth={2.5}
        onDone={onDone}
        onTip={onTip}
      />,
    );

    // Frame 0 initializes startTimestamp = 0
    act(() => raf.step(0));
    expect(onDone).not.toHaveBeenCalled();

    // Still within delay
    act(() => raf.step(60));
    expect(onDone).not.toHaveBeenCalled();
    expect(onTip).toHaveBeenCalled();

    // Mid-animation
    act(() => raf.step(250));
    expect(onDone).not.toHaveBeenCalled();
    const [lastX, lastY, lastAngle] = onTip.mock.calls.at(-1)!;
    expect(Number.isFinite(lastX)).toBe(true);
    expect(Number.isFinite(lastY)).toBe(true);
    expect(Number.isFinite(lastAngle)).toBe(true);

    // Past delay + duration -> done once
    act(() => raf.step(400));
    expect(onDone).toHaveBeenCalledTimes(1);

    // No dangling frames remain scheduled
    expect(raf.pendingCount()).toBe(0);
  });

  it("renders the finished drawing immediately and calls onDone under prefers-reduced-motion", () => {
    mockReducedMotion(true);
    const raf = createManualRaf();
    const onDone = vi.fn();

    const { container } = render(
      <InkDrawing
        paths={["M 10 10 L 90 10", "M 10 30 Q 50 60 90 30"]}
        viewBox="0 0 100 100"
        duration={1200}
        delay={300}
        strokeWidth={2}
        onDone={onDone}
      />,
    );

    expect(onDone).toHaveBeenCalledTimes(1);
    expect(raf.requestSpy).not.toHaveBeenCalled();

    const paths = container.querySelectorAll("path");
    expect(paths.length).toBeGreaterThanOrEqual(2);
    // All stroke layers should be completely drawn (strokeDashoffset = 0)
    paths.forEach((p) => {
      expect(p.style.strokeDashoffset).toBe("0");
    });
  });

  it("restarts the animation when paths change", () => {
    const raf = createManualRaf();
    const onDone = vi.fn();

    const { rerender } = render(
      <InkDrawing
        paths={["M 10 10 L 80 10"]}
        viewBox="0 0 100 100"
        duration={200}
        delay={0}
        strokeWidth={2}
        onDone={onDone}
      />,
    );

    act(() => raf.step(0));
    act(() => raf.step(250));
    expect(onDone).toHaveBeenCalledTimes(1);

    rerender(
      <InkDrawing
        paths={["M 15 80 Q 50 20 85 80"]}
        viewBox="0 0 100 100"
        duration={200}
        delay={0}
        strokeWidth={2}
        onDone={onDone}
      />,
    );

    expect(raf.pendingCount()).toBeGreaterThan(0);
    act(() => raf.step(0));
    act(() => raf.step(100));
    expect(onDone).toHaveBeenCalledTimes(1);

    act(() => raf.step(150));
    expect(onDone).toHaveBeenCalledTimes(2);
  });

  it("cancels requestAnimationFrame on unmount", () => {
    const raf = createManualRaf();
    const { unmount } = render(
      <InkDrawing
        paths={["M 10 20 L 90 20"]}
        viewBox="0 0 100 100"
        duration={1000}
        delay={0}
        strokeWidth={2}
      />,
    );

    expect(raf.pendingCount()).toBeGreaterThan(0);
    unmount();
    expect(raf.cancelSpy).toHaveBeenCalled();
  });

  it("generates unique SVG filter IDs per instance", () => {
    const { container } = render(
      <div>
        <InkDrawing paths={["M 0 0 L 50 50"]} viewBox="0 0 60 60" duration={0} />
        <InkDrawing paths={["M 0 0 L 50 50"]} viewBox="0 0 60 60" duration={0} />
      </div>,
    );

    const filterIds = Array.from(container.querySelectorAll("filter")).map((el) => el.id);
    expect(filterIds.length).toBe(4); // 2 filters (rough + bleed) per instance
    expect(new Set(filterIds).size).toBe(filterIds.length);
  });
});
