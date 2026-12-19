import {
  concatSvgPaths,
  measurePathLength,
  resamplePath,
  reverseSvgPath,
  type Point2D,
} from './pathEngine.ts';

export const PALETTE = {
  bg: '#111111',
  bgVignette: '#0A0A0A',
  draftWhite: '#F4F4F4',
  guideGray: '#3D3D3D',
  captionBg: 'rgba(12, 12, 14, 0.78)',
  captionText: '#F5F5F7',
  accentBlue: '#1594FF',
  accentRust: '#B94624',
  oddWhite: '#F7F7F7',
  oddGreen: '#4DF072',
  oddOrange: '#FF9214',
} as const;

export const MORPH_SAMPLES = 220;

// ============================================================================
// ACT 1: DUCK (Open Line -> Angular Polyline -> PRODuck S-Curve)
// 1000 x 1000 local coordinate space, centered at (500, 500)
// ============================================================================

export const DUCK_LINE_PATH = 'M 100 500 L 900 500';

export const DUCK_POLY_PATH =
  'M 185 560 L 290 438 L 332 492 L 395 426 L 488 618 L 668 532 L 718 326 L 835 362 L 852 406';

export const DUCK_EULER_PATH = [
  // Starts at Odd Vertex 1 (cheek/eye dot): (538, 326)
  'M 538 326',
  // Under-beak curving up to sharp right beak tip
  'C 582 396, 688 386, 706 286',
  // Upper beak inward cusp
  'C 672 308, 636 302, 612 276',
  // Smooth circular head crown
  'C 624 196, 566 144, 492 148',
  'C 412 152, 366 218, 374 298',
  // Graceful S-curve neck into sweeping right chest
  'C 382 378, 444 416, 526 446',
  'C 624 482, 696 538, 696 638',
  // Full round belly bottom
  'C 696 762, 608 838, 494 838',
  'C 374 838, 294 762, 294 644',
  // Sweeping up-left to pointed tail tip
  'C 294 584, 304 544, 324 512',
  // Sharp tail dip into inner wing scroll
  'C 338 558, 368 592, 398 588',
  // Inner belly wing arch
  'C 424 528, 474 510, 516 518',
  'C 568 528, 594 568, 592 618',
  // Finishes at Odd Vertex 2 (belly dot): (492, 712)
  'C 590 676, 548 712, 492 712',
].join(' ');

export const DUCK_ODD_VERTICES: [Point2D, Point2D] = [
  {x: 538, y: 326},
  {x: 492, y: 712},
];

export const DUCK_MORPH_SAMPLES = {
  line: resamplePath(DUCK_LINE_PATH, MORPH_SAMPLES),
  poly: resamplePath(DUCK_POLY_PATH, MORPH_SAMPLES),
  duck: resamplePath(DUCK_EULER_PATH, MORPH_SAMPLES),
};

export const DUCK_LENGTH = measurePathLength(DUCK_EULER_PATH);

// ============================================================================
// ACT 2: DRAGONFLY (Closed Circle -> 4-Petal Quatrefoil -> Dragonfly)
// All 3 paths are strictly CLOSED loops starting & ending at top center!
// ============================================================================

// Counter-clockwise circle centered at (500, 500), r = 275, starting at top (500, 225)
const R = 275;
const K = R * 0.55228475;
export const DRAGONFLY_CIRCLE_PATH = [
  `M 500 ${500 - R}`,
  `C ${500 - K} ${500 - R}, ${500 - R} ${500 - K}, ${500 - R} 500`,
  `C ${500 - R} ${500 + K}, ${500 - K} ${500 + R}, 500 ${500 + R}`,
  `C ${500 + K} ${500 + R}, ${500 + R} ${500 + K}, ${500 + R} 500`,
  `C ${500 + R} ${500 - K}, ${500 + K} ${500 - R}, 500 ${500 - R}`,
].join(' ');

// 4-Petal Quatrefoil closed loop (matching dragonfly_clover.jpg)
export const DRAGONFLY_CLOVER_PATH = [
  // Top petal left half -> center (500, 425)
  'M 500 206',
  'C 425 206, 418 330, 500 425',
  // Sweeps out to Right petal -> back to center
  'C 640 545, 836 530, 836 425',
  'C 836 320, 640 305, 500 425',
  // Down into long Bottom petal -> back to center
  'C 420 535, 420 826, 500 826',
  'C 580 826, 580 535, 500 425',
  // Out to Left petal -> back to center -> up right side of Top petal
  'C 360 305, 164 320, 164 425',
  'C 164 530, 360 545, 500 425',
  'C 582 330, 575 206, 500 206',
].join(' ');

// Elegant symmetric Dragonfly closed Euler loop (0 odd vertices!)
// Starts & ends at Head Top (500, 178)
export const DRAGONFLY_EULER_PATH = [
  // Head top -> left cheek -> diagonal down-right through thorax
  'M 500 178',
  'C 432 178, 434 282, 500 374',
  // Down-right into lower-right small wing
  'C 562 460, 668 620, 742 590',
  'C 796 568, 754 468, 636 402',
  // Inner right wing-root curl
  'C 580 370, 548 398, 578 416',
  'C 618 440, 790 368, 882 262',
  // Upper-right long wing tip -> sweeps back along top edge to thorax
  'C 914 224, 868 188, 792 204',
  'C 686 226, 574 304, 500 374',
  // Down left edge of slender tail -> bottom tip -> up right edge of tail
  'C 464 495, 464 854, 500 854',
  'C 536 854, 536 495, 500 374',
  // Sweeps up-left along top edge of upper-left long wing -> tip
  'C 426 304, 314 226, 208 204',
  'C 132 188, 86 224, 118 262',
  // Back to left wing-root curl
  'C 210 368, 382 440, 422 416',
  'C 452 398, 420 370, 364 402',
  // Lower-left small wing -> up-right through thorax -> right cheek -> Head Top
  'C 246 468, 204 568, 258 590',
  'C 332 620, 438 460, 500 374',
  'C 566 282, 568 178, 500 178',
].join(' ');

export const DRAGONFLY_START_POINT: Point2D = {x: 500, y: 178};

export const DRAGONFLY_MORPH_SAMPLES = {
  circle: resamplePath(DRAGONFLY_CIRCLE_PATH, MORPH_SAMPLES),
  clover: resamplePath(DRAGONFLY_CLOVER_PATH, MORPH_SAMPLES),
  dragonfly: resamplePath(DRAGONFLY_EULER_PATH, MORPH_SAMPLES),
};

export const DRAGONFLY_LENGTH = measurePathLength(DRAGONFLY_EULER_PATH);

// ============================================================================
// ACT 3: PIGEON (Open U-Curve [2 Orange Odd Vertices] + Closed Pigeon [0 Odd])
// Both pieces share exact wingtip vertices L=(120, 295) and R=(880, 295).
// ============================================================================

export const PIGEON_ODD_VERTICES: [Point2D, Point2D] = [
  {x: 120, y: 295},
  {x: 880, y: 295},
];

export const PIGEON_OPEN_CURVE_PATH =
  'M 120 295 C 248 314, 354 662, 500 662 C 646 662, 752 314, 880 295';

export const PIGEON_CLOSED_LOOP_PATH = [
  // L=(120, 295) -> lower left wing belly -> curves up into neck & beak tip
  'M 120 295',
  'C 182 496, 286 612, 412 558',
  'C 468 534, 492 436, 456 312',
  // Head crown -> sweeping right chest -> right tail corner
  'C 492 292, 522 336, 542 420',
  'C 566 516, 594 624, 622 722',
  // Bottom tail fan arc -> left tail corner
  'C 548 776, 452 776, 378 722',
  // Left tail corner -> diagonal cross up-right -> upper right wing -> R=(880, 295)
  'C 446 594, 526 458, 650 374',
  'C 730 320, 810 298, 880 295',
  // R=(880, 295) -> lower right wing belly -> diagonal cross up-left
  'C 818 496, 714 612, 588 558',
  'C 548 540, 518 504, 488 462',
  // Upper left wing edge back to L=(120, 295)
  'C 412 378, 292 310, 120 295',
].join(' ');

// Exact Euler trail from R=(880, 295) -> open curve (R->L) -> closed loop (L->...->L)
export const PIGEON_EULER_PATH = concatSvgPaths([
  reverseSvgPath(PIGEON_OPEN_CURVE_PATH),
  PIGEON_CLOSED_LOOP_PATH,
]);

export const PIGEON_OPEN_LENGTH = measurePathLength(PIGEON_OPEN_CURVE_PATH);
export const PIGEON_CLOSED_LENGTH = measurePathLength(PIGEON_CLOSED_LOOP_PATH);
export const PIGEON_EULER_LENGTH = measurePathLength(PIGEON_EULER_PATH);

// ============================================================================
// ACT 4: FISH (Stroke 1: White Closed Fish Loop + Stroke 2: Blue Fins & Gill)
// Exact shared crossing junctions: BACK_X=(518, 392), BELLY_X=(518, 558)
// ============================================================================

// Stroke 1: Closed ∞ fish body + swallowtail (starts & ends at BACK_X=(518, 392))
export const FISH_STROKE1_PATH = [
  'M 518 392',
  // Upper back -> tail pinch
  'C 562 412, 588 444, 608 475',
  // Tail pinch -> lower tail tip
  'C 656 546, 728 642, 824 650',
  // Lower tail tip -> tail V-notch
  'C 790 582, 770 518, 746 475',
  // Tail V-notch -> upper tail tip
  'C 770 432, 790 368, 824 300',
  // Upper tail tip -> tail pinch
  'C 728 308, 656 404, 608 475',
  // Tail pinch -> lower belly crossing
  'C 588 506, 562 538, 518 558',
  // Belly -> fish nose
  'C 418 606, 266 568, 192 475',
  // Fish nose -> upper back -> closes at BACK_X=(518, 392)
  'C 266 382, 418 344, 518 392',
].join(' ');

export const FISH_EYE = {cx: 306, cy: 444, r: 28} as const;

// Stroke 2: Open blue fin & gill stroke (2 odd vertices)
// Lower segment: Ventral fin front -> ventral tip -> BELLY_X -> gill '<' -> BACK_X
const FISH_STROKE2_LOWER = [
  'M 378 584',
  'C 394 694, 490 760, 604 740',
  'C 566 686, 544 614, 518 558',
  'C 492 516, 456 490, 420 475',
  'C 456 460, 492 434, 518 392',
].join(' ');

// Upper segment (draft): BACK_X -> tall dorsal fin tip -> floating front crest
const FISH_STROKE2_UPPER_DRAFT = [
  'M 518 392',
  'C 545 334, 572 256, 616 204',
  'C 558 194, 502 204, 456 226',
].join(' ');

// Upper segment (refined): dorsal fin crest sweeps gracefully down to meet upper back
const FISH_STROKE2_UPPER_REFINED = [
  'M 518 392',
  'C 545 334, 572 256, 616 204',
  'C 526 186, 412 246, 366 364',
].join(' ');

export const FISH_STROKE2_PATH = concatSvgPaths([
  FISH_STROKE2_LOWER,
  FISH_STROKE2_UPPER_DRAFT,
]);

export const FISH_STROKE2_REFINED_PATH = concatSvgPaths([
  FISH_STROKE2_LOWER,
  FISH_STROKE2_UPPER_REFINED,
]);

// Exact continuous Euler trail of (Stroke 1 U Stroke 2):
// Ventral start -> ventral fin -> gill -> BACK_X -> full Stroke 1 closed loop -> dorsal fin -> dorsal front!
export const FISH_EULER_PATH = concatSvgPaths([
  FISH_STROKE2_LOWER,
  FISH_STROKE1_PATH,
  FISH_STROKE2_UPPER_REFINED,
]);

export const FISH_ODD_VERTICES: [Point2D, Point2D] = [
  {x: 378, y: 584},
  {x: 366, y: 364},
];

export const FISH_STROKE1_LENGTH = measurePathLength(FISH_STROKE1_PATH);
export const FISH_STROKE2_LENGTH = measurePathLength(FISH_STROKE2_PATH);
export const FISH_EULER_LENGTH = measurePathLength(FISH_EULER_PATH);

// ============================================================================
// ACT 5: BISON (Stroke 1: White Closed Bison Body + Stroke 2: Rust Tail & Leg)
// Shared exact junction: HIP_X=(368, 355)
// ============================================================================

// Stroke 1: Closed Bison outline starting & ending at HIP_X=(368, 355)
export const BISON_STROKE1_PATH = [
  'M 368 355',
  // Powerful arched shoulder hump -> neck dip
  'C 448 292, 540 216, 594 198',
  'C 634 186, 666 254, 692 304',
  // Iconic curved horn figure-8 loop & sharp horn tip
  'C 678 392, 728 430, 766 410',
  'C 748 344, 756 266, 792 200',
  'C 752 216, 726 244, 712 276',
  'C 744 314, 782 332, 822 344',
  // Vertical snout -> beard -> front chest
  'C 828 418, 826 498, 816 558',
  'C 778 564, 756 600, 748 648',
  'C 726 598, 692 584, 670 608',
  // Front leg & flat hoof
  'C 656 648, 670 704, 694 738',
  'L 648 738',
  'C 626 696, 606 664, 578 656',
  // Chest tuft -> belly arch -> outer rear leg & hoof
  'C 556 652, 540 660, 526 672',
  'C 512 606, 456 576, 392 608',
  'C 318 632, 266 686, 216 738',
  'L 182 738',
  // Outer rear leg upward -> hock -> rump -> closes at HIP_X=(368, 355)
  'C 208 680, 232 626, 242 578',
  'C 282 562, 286 520, 272 480',
  'C 268 422, 310 382, 368 355',
].join(' ');

// Stroke 2: Open terracotta curve from curly Tail Tip -> S-flank -> inner hind leg -> HIP_X
export const BISON_STROKE2_PATH = [
  'M 256 362',
  // Curly upper tail tuft
  'C 288 334, 304 282, 286 242',
  'C 238 286, 210 356, 236 420',
  // S-sweep across flank into inner hind leg
  'C 268 492, 344 516, 392 608',
  'C 424 662, 458 708, 488 738',
  // Inner rear hoof -> slopes up-left along inner thigh -> gracefully curves into HIP_X=(368, 355)
  'L 448 738',
  'C 412 694, 380 666, 344 654',
  'C 374 568, 342 462, 368 355',
].join(' ');

// Exact continuous Euler trail of (Stroke 2 -> Stroke 1):
// Starts at Tail Tip (256, 362) [Odd Vertex 1], traces Stroke 2 to HIP_X,
// then traces full closed Stroke 1 around hump, horn, snout, legs, rump back to HIP_X [Odd Vertex 2]!
export const BISON_EULER_PATH = concatSvgPaths([
  BISON_STROKE2_PATH,
  BISON_STROKE1_PATH,
]);

export const BISON_ODD_VERTICES: [Point2D, Point2D] = [
  {x: 256, y: 362},
  {x: 368, y: 355},
];

export const BISON_STROKE1_LENGTH = measurePathLength(BISON_STROKE1_PATH);
export const BISON_STROKE2_LENGTH = measurePathLength(BISON_STROKE2_PATH);
export const BISON_EULER_LENGTH = measurePathLength(BISON_EULER_PATH);
