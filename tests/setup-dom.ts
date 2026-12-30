import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach } from "vitest";
import { cleanup } from "@testing-library/react";

// jsdom does not implement SVGPathElement.getTotalLength / getPointAtLength.
function mockSvgGeometry() {
  const proto = SVGElement.prototype as unknown as {
    getTotalLength?: () => number;
    getPointAtLength?: (distance: number) => DOMPoint;
  };

  if (typeof proto.getTotalLength !== "function") {
    proto.getTotalLength = function (this: SVGElement): number {
      const d = this.getAttribute("d") ?? "";
      return Math.max(24, Math.min(400, d.length * 1.6));
    };
  }

  if (typeof proto.getPointAtLength !== "function") {
    proto.getPointAtLength = function (this: SVGElement, distance: number): DOMPoint {
      const total = proto.getTotalLength ? proto.getTotalLength.call(this) : 100;
      const t = total > 0 ? Math.max(0, Math.min(1, distance / total)) : 0;
      const x = 10 + t * 90;
      const y = 20 + Math.sin(t * Math.PI) * 35;
      return {
        x,
        y,
        z: 0,
        w: 1,
        toJSON: () => ({ x, y, z: 0, w: 1 }),
      } as DOMPoint;
    };
  }
}

mockSvgGeometry();

beforeEach(() => {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
});

afterEach(() => {
  cleanup();
});
