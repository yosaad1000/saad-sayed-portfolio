import { roughenPaths } from "@/lib/roughenPath";

export interface DoodleEntry {
  viewBox: string;
  paths: string[];
}

export const doodleLabels: Record<string, string> = {
  laptop: "Laptop & Code",
  faceScan: "Face Scan",
  rocket: "Rocket",
  coffeeCup: "Coffee Cup",
  lightBulb: "Light Bulb",
  graduationCap: "Graduation Cap",
  paperPlane: "Paper Plane",
  envelope: "Envelope",
  heart: "Heart",
  starCluster: "Star Cluster",
  curlyArrow: "Curly Arrow",
  underlineSwash: "Underline Swash",
  marginFlourish: "Margin Vine",
  hoodieFigure: "Hoodie Self-Portrait",
  bookStack: "Stack of Books",
  brainCircuit: "Brain / Circuit",
};

/**
 * Hand-drawn-style fountain-pen sketches.
 * Every path uses imperfect quadratic/cubic curves and slight overlaps
 * to feel like genuine margin doodles rather than geometric vector icons.
 */
export const doodles: Record<string, DoodleEntry> = {
  laptop: {
    viewBox: "0 0 120 120",
    paths: [
      // Screen lid with wobbly edges and slight overshoot
      "M 23 30 Q 24 25 31 24 C 48 23 73 22 92 24 Q 98 25 97 32 C 97 46 95 61 95 72 Q 94 76 89 75",
      // Left and bottom screen contour overlapping slightly
      "M 24 27 C 23 44 22 59 22 73 Q 22 77 28 76 C 50 75 74 75 94 74",
      // Inner screen bevel hint
      "M 29 31 C 49 30 71 30 90 30 C 90 43 89 57 88 68 C 67 69 47 69 29 69 C 28 57 28 43 29 31",
      // Keyboard base trapezoid
      "M 22 75 L 10 92 Q 9 96 15 96 C 42 96 76 95 104 95 Q 111 95 109 90 L 94 74",
      // Trackpad squiggle
      "M 50 89 Q 60 88 69 89 Q 68 92 52 92 Q 49 91 50 89",
      // Left angle bracket <
      "M 47 42 Q 41 47 37 50 Q 42 54 48 58",
      // Slash /
      "M 63 39 C 60 47 57 54 55 62",
      // Right angle bracket >
      "M 71 42 Q 77 47 82 50 Q 77 54 71 59",
    ],
  },

  faceScan: {
    viewBox: "0 0 120 120",
    paths: [
      // Top-left corner bracket
      "M 18 39 C 18 29 19 21 20 18 Q 28 17 40 18",
      // Top-right corner bracket
      "M 80 17 C 90 17 97 18 101 19 Q 102 28 101 40",
      // Bottom-left corner bracket
      "M 18 81 C 18 90 19 98 20 101 Q 29 102 41 101",
      // Bottom-right corner bracket
      "M 80 102 C 89 102 97 101 102 100 Q 102 91 101 80",
      // Imperfect oval face
      "M 60 32 C 46 31 37 44 38 61 C 39 77 49 88 61 88 C 75 87 83 74 82 58 C 81 43 72 31 58 33",
      // Messy hair swoop across top
      "M 42 42 Q 49 32 61 34 Q 71 34 78 44",
      // Left eye dot-dash
      "M 48 54 Q 51 52 54 54",
      // Right eye dot-dash
      "M 66 54 Q 69 52 72 54",
      // Nose quick flick
      "M 60 56 Q 58 63 62 65",
      // Gentle smile
      "M 51 72 Q 60 79 70 72",
      // Horizontal scan line below the eyes, across the lower face
      "M 28 80 C 46 78 72 81 94 79",
    ],
  },

  rocket: {
    viewBox: "0 0 120 120",
    paths: [
      // Rocket nose & left fuselage
      "M 61 15 C 49 28 43 46 44 74 Q 44 80 48 80",
      // Right fuselage overlapping at nose tip
      "M 59 14 C 72 28 77 47 76 74 Q 75 80 71 80 C 62 81 55 81 46 80",
      // Nose stripe
      "M 48 33 Q 60 37 72 33",
      // Porthole window
      "M 60 46 C 52 46 50 56 56 60 C 63 63 70 57 67 50 C 65 46 61 45 58 47",
      // Left fin
      "M 44 62 C 35 67 30 75 29 85 Q 37 82 46 78",
      // Right fin
      "M 76 62 C 85 67 90 75 91 86 Q 83 82 74 78",
      // Center lower fin tick
      "M 60 70 C 59 78 60 84 61 89",
      // Exhaust flame squiggle
      "M 51 82 C 47 91 52 96 55 91 C 57 99 60 107 63 97 C 66 92 70 98 69 83",
      // Tiny smoke puff curl
      "M 42 103 Q 48 98 51 104 Q 46 109 42 105",
    ],
  },

  coffeeCup: {
    viewBox: "0 0 120 120",
    paths: [
      // Rim ellipse slightly askew
      "M 27 49 C 28 42 78 41 81 49 C 83 56 30 57 27 49",
      // Coffee surface ripple inside rim
      "M 34 50 Q 54 47 74 50",
      // Cup body left down to base and up right
      "M 27 50 C 27 67 31 85 40 90 C 50 93 64 92 71 89 C 78 83 81 66 81 49",
      // Handle curling out right
      "M 80 54 C 95 52 100 66 92 76 C 86 81 80 80 76 78",
      // Saucer underneath
      "M 18 89 C 16 97 56 102 89 95 Q 98 92 92 86",
      // Left steam curl
      "M 42 39 C 37 32 46 27 41 20 Q 38 16 42 13",
      // Middle steam curl
      "M 55 37 C 61 30 51 24 57 17 C 60 13 57 10 54 9",
      // Right steam curl
      "M 68 38 C 64 31 73 26 68 19",
    ],
  },

  lightBulb: {
    viewBox: "0 0 120 120",
    paths: [
      // Glass bulb globe curving down into neck
      "M 49 77 C 46 66 34 59 35 43 C 36 27 48 18 61 19 C 76 19 86 30 85 46 C 84 61 72 67 70 77",
      // Slightly imperfect neck closure & screw threads
      "M 48 77 Q 60 79 71 77",
      "M 49 84 Q 60 86 71 83",
      "M 50 91 Q 60 93 69 90",
      // Bottom contact tip
      "M 53 95 Q 60 101 66 95",
      // Filament loop inside bulb
      "M 54 75 C 53 63 50 56 54 51 C 57 48 59 55 61 50 C 64 46 66 52 67 51 C 69 56 66 65 65 75",
      // Rays radiating out
      "M 60 9 L 60 14",
      "M 34 19 L 39 24",
      "M 86 19 L 81 24",
      "M 22 44 L 29 45",
      "M 98 44 L 91 45",
      "M 26 67 L 32 63",
      "M 94 67 L 88 63",
    ],
  },

  graduationCap: {
    viewBox: "0 0 120 120",
    paths: [
      // Mortarboard diamond top
      "M 14 49 Q 38 38 60 28 Q 84 37 107 48 Q 83 60 61 70 Q 37 60 14 49",
      // Subtle second rim edge along front of mortarboard
      "M 16 51 Q 39 62 61 72 Q 83 62 105 50",
      // Skullcap bowl underneath
      "M 34 61 C 33 72 34 81 36 87 Q 60 97 85 86 C 86 79 87 70 86 60",
      // Center button on top
      "M 58 48 Q 61 45 64 48 Q 61 51 58 48",
      // Tassel cord draped to the right
      "M 62 48 C 75 50 88 53 96 58 C 98 66 98 76 97 84",
      // Tassel fringe strokes
      "M 97 84 L 92 94",
      "M 97 84 L 97 96",
      "M 97 84 L 103 94",
    ],
  },

  paperPlane: {
    viewBox: "0 0 120 120",
    paths: [
      // Outer upper wing edge from tail to nose and back to left wingtip
      "M 16 49 C 43 39 74 28 104 22 C 91 49 77 73 63 92 Q 56 76 49 60 C 37 56 26 53 16 49",
      // Center fold line toward nose
      "M 49 60 C 66 48 84 36 104 22",
      // Under-belly keel crease
      "M 49 60 L 45 81 Q 52 76 58 71",
      // Flight trail dashed loops (separate strokes)
      "M 12 96 C 18 92 22 87 24 81",
      "M 26 75 C 24 70 16 70 17 77 C 19 82 29 82 34 76",
      "M 38 71 Q 41 68 43 65",
    ],
  },

  envelope: {
    viewBox: "0 0 120 120",
    paths: [
      // Envelope outer box tilted slightly like a hand sketch
      "M 17 34 C 45 33 76 31 102 32 Q 105 33 104 39 C 103 55 103 73 102 86 Q 101 90 95 90 C 69 91 42 92 19 91 Q 15 90 15 84 C 15 67 16 49 17 34",
      // Top flap V fold dipping down
      "M 17 34 C 31 48 45 60 59 69 Q 61 70 63 68 C 77 56 90 45 103 33",
      // Lower left inner crease
      "M 16 90 Q 32 76 47 62",
      // Lower right inner crease
      "M 102 89 Q 86 75 72 61",
      // Tiny wax-seal heart/loop at flap tip
      "M 60 66 C 56 61 52 67 60 73 C 68 67 64 60 60 66",
    ],
  },

  heart: {
    viewBox: "0 0 120 120",
    paths: [
      // Main asymmetric hand-drawn heart looping cleanly with tiny overshoot
      "M 60 40 C 57 25 38 19 27 31 C 15 44 20 65 36 78 C 47 87 56 95 62 103 C 67 93 78 83 89 72 C 103 57 101 35 87 26 C 74 18 61 28 59 42",
      // Loose secondary sketch echo inside left lobe
      "M 34 38 C 29 44 29 53 34 61",
      // Tiny sparkle accent off top-right
      "M 96 22 L 103 18",
      "M 101 29 L 108 28",
    ],
  },

  starCluster: {
    viewBox: "0 0 120 120",
    paths: [
      // Big 5-point sketched star (single continuous stroke with slight overlap)
      "M 52 22 L 58 43 L 81 44 L 62 56 L 69 78 L 51 64 L 33 77 L 39 56 L 22 43 L 44 42 L 54 20",
      // Smaller companion star upper-right
      "M 89 19 L 92 29 L 103 29 L 94 35 L 97 45 L 89 39 L 81 44 L 84 35 L 76 29 L 86 29 L 90 18",
      // Tiny sparkle cross lower-right
      "M 91 66 C 91 73 91 80 90 87",
      "M 81 76 C 88 76 95 76 101 76",
      // Tiny star dot-swirl lower-left
      "M 24 85 L 26 92 L 33 92 L 27 96 L 29 103 L 24 98 L 18 102 L 20 95 L 15 91 L 21 91 L 25 84",
      // Loose twinkle ticks
      "M 76 94 L 78 99",
      "M 74 96 L 80 96",
    ],
  },

  curlyArrow: {
    viewBox: "0 0 120 120",
    paths: [
      // Expressive sweeping curve with mid loop
      "M 14 82 C 29 88 47 84 55 68 C 62 53 53 36 42 42 C 33 47 36 62 49 65 C 67 68 85 52 99 30",
      // Arrowhead wing strokes slightly detached like fast sketching
      "M 85 32 Q 94 29 102 25",
      "M 102 25 Q 102 35 101 44",
      // Motion accent tick near tail
      "M 18 93 Q 24 95 30 94",
    ],
  },

  underlineSwash: {
    viewBox: "0 0 180 60",
    paths: [
      // Sweeping primary calligraphic underline
      "M 12 29 C 43 22 92 20 132 23 C 149 24 162 23 169 20",
      // Secondary thinner flourish underneath
      "M 31 38 C 68 31 114 30 148 33",
      // Playful ending curl
      "M 146 33 C 156 34 159 42 151 45 C 145 47 141 42 146 38",
      // Quick lead-in accent dot/flick
      "M 19 36 Q 23 35 26 35",
    ],
  },

  marginFlourish: {
    viewBox: "0 0 90 150",
    paths: [
      // Winding vertical vine stem
      "M 46 138 C 38 119 58 106 47 86 C 37 67 59 54 45 34 C 39 24 44 15 51 12",
      // Lower left leaf
      "M 45 113 C 31 112 23 102 24 94 C 34 95 42 103 45 113",
      // Lower right leaf
      "M 50 96 C 64 93 72 84 71 76 C 61 77 53 86 50 96",
      // Upper left leaf
      "M 43 68 C 28 66 20 57 22 48 C 32 50 40 58 43 68",
      // Upper right leaf
      "M 48 48 C 61 44 68 35 66 27 C 56 29 50 38 48 48",
      // Bottom decorative tendril curl
      "M 46 135 C 36 141 25 137 26 128 C 27 122 35 123 34 129",
      // Top spiral curl
      "M 50 13 C 60 8 69 13 65 21 C 62 24 57 22 58 18",
    ],
  },

  hoodieFigure: {
    viewBox: "0 0 120 120",
    paths: [
      // Hoodie hood outer arch framing head
      "M 42 46 C 37 31 44 16 61 15 C 78 15 84 30 79 46",
      // Inner hood opening around face
      "M 48 45 C 45 34 49 24 61 24 C 72 24 75 34 73 45",
      // Tiny messy hair tufts on forehead
      "M 53 29 Q 57 32 60 28 Q 64 32 68 29",
      // Eyes & quiet smile
      "M 55 37 L 56 38",
      "M 66 37 L 67 38",
      "M 57 42 Q 61 45 65 42",
      // Shoulders and hoodie torso
      "M 43 47 C 33 52 29 66 29 84 Q 36 86 43 85 C 44 74 44 63 45 55",
      "M 78 47 C 88 53 92 67 91 84 Q 84 86 77 85 C 76 74 76 63 75 55",
      // Hoodie bottom hem
      "M 43 85 Q 60 87 78 84",
      // Front kangaroo pocket
      "M 48 73 L 52 67 L 69 67 L 73 73 L 71 80 L 49 80 L 48 73",
      // Drawstrings dangling on chest
      "M 54 49 C 54 55 53 59 53 63",
      "M 67 49 C 68 54 68 58 67 62",
      // Stick legs and simple sneakers
      "M 53 86 C 52 94 52 101 51 108 L 43 109",
      "M 69 85 C 70 93 70 100 71 108 L 79 108",
    ],
  },

  bookStack: {
    viewBox: "0 0 120 120",
    paths: [
      // Bottom book (widest, slightly tilted)
      "M 18 83 C 42 80 74 79 101 82 Q 105 87 101 94 C 74 96 42 96 19 94 C 14 91 14 85 18 83",
      // Bottom book page lines
      "M 23 87 Q 58 86 96 87",
      "M 24 91 Q 59 90 95 91",
      // Middle book shifted slightly right
      "M 25 65 C 48 63 77 62 103 65 C 107 69 106 76 102 80 C 78 82 49 82 26 80 C 21 77 20 69 25 65",
      // Middle book spine stripe
      "M 35 66 C 34 71 34 76 35 80",
      "M 40 66 C 39 71 39 76 40 80",
      // Top book tilted gently the other way
      "M 21 47 C 42 41 69 39 91 44 C 95 49 94 57 90 61 C 69 63 45 64 23 62 C 17 59 17 51 21 47",
      // Top book cover corner hint
      "M 23 47 C 43 49 69 49 91 44",
      // Bookmark ribbon peeking out right side of top book
      "M 79 58 C 82 65 81 71 80 76 L 84 72 L 88 76 C 88 70 87 64 85 57",
      // Little surface shadow line beneath stack
      "M 14 99 Q 59 101 106 98",
    ],
  },

  brainCircuit: {
    viewBox: "0 0 120 120",
    paths: [
      // Left organic brain hemisphere silhouette
      "M 60 22 C 48 18 35 23 32 34 C 22 36 18 48 24 57 C 18 66 22 80 34 83 C 36 95 50 100 60 94",
      // Center dividing fissure
      "M 60 21 C 59 42 61 72 60 95",
      // Squiggly brain folds on left half
      "M 34 38 C 42 35 47 41 43 48 C 39 54 48 58 53 53",
      "M 28 60 C 37 58 41 68 35 73 C 42 75 49 71 54 74",
      "M 43 27 C 47 32 52 30 56 35",
      "M 39 83 C 46 80 51 86 55 83",
      // Right circuit-half outer frame
      "M 60 22 L 77 22 L 88 34 L 88 49 L 97 58 L 97 73 L 86 85 L 74 94 L 60 94",
      // Internal circuit traces branching from center spine
      "M 60 36 L 75 36 L 81 42",
      "M 60 54 L 78 54 L 85 61 L 91 61",
      "M 60 72 L 72 72 L 79 79",
      "M 69 24 L 69 31",
      "M 70 81 L 70 89",
      // Tiny hand-drawn circuit node circles
      "M 81 42 C 81 38 87 38 87 42 C 87 46 81 46 81 42",
      "M 90 61 C 90 58 95 58 95 61 C 95 64 90 64 90 61",
      "M 78 79 C 78 76 83 76 83 79 C 83 82 78 82 78 79",
    ],
  },
};

for (const [key, entry] of Object.entries(doodles)) {
  entry.paths = roughenPaths(entry.paths, key);
}

export const doodleKeys = Object.keys(doodles);
