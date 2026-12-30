declare module "@/data/hands/allure.json" {
  const value: {
    unitsPerEm: number;
    ascent: number;
    glyphs: Record<string, { w: number; d: string }>;
  };
  export default value;
}

declare module "@/data/hands/nixish.json" {
  const value: {
    unitsPerEm: number;
    ascent: number;
    glyphs: Record<string, { w: number; d: string }>;
  };
  export default value;
}
