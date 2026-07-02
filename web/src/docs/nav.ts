export interface NavSub {
  id: string;
  label: string;
}

export interface NavItem {
  id: string;
  label: string;
  subs?: NavSub[];
}

export const NAV: NavItem[] = [
  {
    id: "color",
    label: "Color",
    subs: [
      { id: "color-palettes", label: "Primitive palettes" },
      { id: "color-semantic", label: "Semantic colors" },
      { id: "color-experimental", label: "Expressive" },
    ],
  },
  {
    id: "typography",
    label: "Typography",
    subs: [
      { id: "type-display", label: "Display" },
      { id: "type-headline", label: "Headline" },
      { id: "type-title", label: "Title" },
      { id: "type-body", label: "Body" },
      { id: "type-label", label: "Label" },
    ],
  },
  { id: "spacing", label: "Spacing" },
  { id: "radius", label: "Radius" },
  { id: "sizing", label: "Icon size" },
  { id: "font-family", label: "Font family" },
  { id: "font-weight", label: "Font weight" },
  { id: "font-size", label: "Font size" },
  { id: "line-height", label: "Line height" },
  { id: "letter-spacing", label: "Letter spacing" },
];

/** Flat list of every anchor id in document order — used for scroll-spy. */
export const ALL_ANCHORS: string[] = NAV.flatMap((item) =>
  item.subs ? item.subs.map((s) => s.id) : [item.id],
);
