export function tipToClient(
  svg: SVGSVGElement,
  x: number,
  y: number,
): { x: number; y: number } {
  const rect = svg.getBoundingClientRect();
  const vb = svg.viewBox.baseVal;
  const width = vb.width || rect.width || 1;
  const height = vb.height || rect.height || 1;
  return {
    x: rect.left + ((x - vb.x) / width) * rect.width,
    y: rect.top + ((y - vb.y) / height) * rect.height,
  };
}
