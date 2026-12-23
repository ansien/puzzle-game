// Coordinates are centers in the two floor axes. The renderer, picking and
// pile placement all use the same footprints. Only blocked scenery has no top.
const top = (kind, u, v, w, d, z, style) => ({ kind, u, v, w, d, z, style })
const prop = (style, u, v, w, d = w, z = 300) => top('blocked', u, v, w, d, z, style)
const table = (u, v, w, d, z = 136) => top('table', u, v, w, d, z)
const island = (u, v, w, d, z = 168, style = 'counter') => top('counter', u, v, w, d, z, style)
const crate = (u, v, w = 224, d = w, z = 114) => top('crate', u, v, w, d, z)
const seat = (u, v, w, d) => top('seat', u, v, w, d, 98)
const round = (u, v, w, d = w, z = 122, style = 'pedestal') => top('round', u, v, w, d, z, style)
const pad = (u, v, w, d, z = 56) => top('platform', u, v, w, d, z)
const shelf = (u, v, style = 'books', turned = false) =>
  top('cabinet', u, v, turned ? 180 : 330, turned ? 339 : 180, 203, style)
const chair = (u, v) => [
  { ...seat(u, v, 168, 158), z: 103, id: 'chair' },
  prop('chair-back', u + 97, v, 26, 202, 251),
  ...[-1, 1].map((s) => prop('chair-arm', u, v + s * 90, 168, 22, 171)),
]
const sofa = (u, v) => [
  { ...seat(u, v, 524, 202), z: 124, id: 'sofa' },
  prop('sofa-back', u, v - 139, 604, 76, 281),
  ...[-1, 1].map((s) => prop('sofa-arm', u + 282 * s, v, 40, 202, 190)),
]
const tree = (u, v) => prop('tree', u, v, 288, 288, 369)
const drum = (u, v, size, z) => round(u, v, size, size, z, 'drum')
const rock = (u, v, size, z) => round(u, v, size, size, z, 'rock')
const plans = {
  study: [
    { ...table(489, 629, 398, 515, 164), id: 'main' },
    ...chair(830, 629),
    { ...shelf(102, 480, 'books', true), id: 'left' },
    { ...shelf(492, 102, 'pots'), id: 'right' },
    prop('lamp', 186, 166, 224, 225, 291),
  ],
  bedroom: [
    top('bed', 465, 535, 456, 622, 147),
    prop('pillows', 465, 147, 456, 154, 202),
    shelf(102, 480, 'linen', true),
    seat(477, 1000, 372, 179),
    round(854, 474, 253),
  ],
  lounge: [
    ...sofa(431, 233),
    round(532, 612, 431, 332, 96),
    seat(899, 684, 218, 285),
    prop('plant', 195, 600, 211),
  ],
  garden: [
    tree(277, 535),
    table(595, 300, 284, 433, 105),
    crate(552, 810, 288, 222),
    rock(858, 911, 272, 77),
  ],
  studio: [
    prop('easel', 483, 264, 376, 258, 397),
    table(347, 667, 334, 472, 174),
    table(741, 573, 416, 227, 174),
    round(824, 897, 212, 212, 90),
  ],
  loft: [
    { ...top('cabinet', 186, 166, 224, 225, 158), id: 'hero' },
    top('bed', 591, 249, 488, 321, 147),
    prop('pillows', 591, 61, 488, 55, 202),
    pad(597, 694, 647, 451, 16),
    shelf(114, 530, 'books', true),
  ],
  kitchen: [
    shelf(193, 124, 'fridge'),
    prop('stove', 539, 165, 316, 282, 252),
    island(150, 522, 243, 469),
    island(688, 662, 604, 296, 181),
    seat(856, 946, 184, 184),
  ],
  laundry: [
    prop('washer', 185, 355, 257, 340, 283),
    prop('washer', 185, 706, 257, 340, 283),
    table(626, 382, 452, 282),
    crate(743, 808, 262, 288, 163),
    crate(1020, 678, 239),
  ],
  kennel: [
    prop('kennel', 414, 232, 414, 392, 330),
    seat(324, 733, 176, 501),
    round(800, 702, 408, 408, 48, 'pool'),
  ],
  fort: [
    crate(262, 303, 229, 229, 210),
    pad(524, 539, 269, 682, 42),
    crate(795, 530, 248, 248, 186),
    crate(254, 655),
    crate(832, 827, 257, 257, 98),
    prop('flag', 573, 129, 150, 106, 294),
  ],
  dressing: [
    prop('mirror', 236, 460, 182, 420, 408),
    island(459, 462, 240, 535),
    ...chair(733, 435),
    seat(804, 930, 395, 192),
  ],
  bath: [
    round(370, 447, 474, 671, 146, 'pool'),
    island(841, 449, 396, 207, 181),
    pad(828, 835, 321, 387, 19),
  ],
  bakery: [
    prop('oven', 339, 200, 395, 304, 327),
    island(423, 562, 615, 302, 169, 'case'),
    island(892, 681, 266, 552, 169, 'case'),
    round(565, 960, 248),
  ],
  tea: [
    prop('plant', 246, 336, 254),
    round(641, 610, 493, 493, 84),
    seat(650, 217, 225, 208),
    seat(246, 665, 207, 199),
    seat(1050, 669, 192, 209),
    seat(674, 1008, 214, 209),
  ],
  flowers: [
    prop('cart', 290, 473, 408, 573, 396),
    crate(714, 303, 252, 268, 187),
    crate(747, 598, 311, 267),
    crate(804, 891, 388, 246, 74),
  ],
  records: [
    prop('speaker', 273, 171, 223, 198, 325),
    prop('speaker', 733, 202, 223, 198, 325),
    round(465, 541, 442, 442, 154, 'vinyl'),
    island(910, 780, 289, 514, 112, 'case'),
  ],
  candy: [
    round(397, 295, 344, 344, 123, 'stripe'),
    round(782, 492, 389, 389, 185, 'stripe'),
    round(340, 726, 293, 293, 78, 'stripe'),
    round(697, 936, 280, 280, 107, 'stripe'),
  ],
  post: [
    shelf(128, 427, 'books', true),
    prop('postbox', 578, 287, 278, 266, 377),
    island(609, 752, 682, 249),
    crate(1002, 495),
    crate(548, 1012, 231, 201, 81),
  ],
  market: [
    prop('awning', 441, 199, 604, 330, 312),
    crate(224, 524, 294, 246, 164),
    crate(550, 514, 293, 226, 121),
    crate(879, 530, 300, 240, 174),
    crate(866, 822, 247, 261),
    crate(544, 884, 268, 248, 86),
  ],
  office: [
    prop('monitor', 388, 200, 315, 201, 330),
    table(449, 436, 534, 251, 166),
    table(318, 770, 272, 407, 166),
    ...chair(665, 729),
    shelf(910, 427, 'books', true),
  ],
  iceCream: [
    island(320, 498, 283, 726, 172, 'case'),
    round(733, 340, 344, 344, 145, 'stripe'),
    round(845, 816, 429, 333, 121, 'stripe'),
  ],
  gifts: [
    island(522, 430, 370, 370, 208, 'gift'),
    island(263, 787, 298, 298, 86, 'gift'),
    island(857, 758, 273, 273, 140, 'gift'),
    island(624, 1023, 220, 220, 64, 'gift'),
  ],
  noodle: [
    prop('stove', 303, 346, 363, 229, 210),
    island(694, 428, 263, 634),
    island(482, 879, 687, 234),
    round(972, 621, 193, 193, 100),
    round(733, 1131, 191, 191, 100),
  ],
  clock: [
    prop('clock', 378, 304, 304, 251, 427),
    round(522, 735, 591, 418, 137, 'clock'),
    shelf(926, 472, 'tools', true),
  ],
  sewing: [
    prop('machine', 454, 231, 364, 223, 302),
    table(466, 565, 743, 425, 159),
    seat(566, 941, 249, 245),
    crate(995, 755),
  ],
  pottery: [
    round(488, 522, 499, 499, 145, 'wheel'),
    round(870, 234, 237, 237, 91),
    round(931, 662, 270, 270, 182),
    round(476, 979, 260, 260, 66),
    prop('plant', 122, 223, 201),
  ],
  garage: [
    prop('tires', 225, 432, 263, 263, 261),
    island(608, 251, 441, 271, 184),
    pad(704, 721, 433, 627, 68),
    crate(294, 762, 239, 247),
  ],
  photo: [
    prop('camera', 608, 320, 333, 293, 375),
    island(248, 447, 298, 493, 147),
    island(567, 855, 471, 264, 103),
    island(962, 837, 249, 327, 147),
  ],
  band: [
    drum(333, 397, 363, 152),
    drum(675, 281, 265, 233),
    drum(704, 577, 290, 110),
    prop('speaker', 243, 758, 222, 184, 273),
    pad(798, 956, 569, 343, 39),
  ],
  craft: [
    table(283, 463, 277, 434),
    table(694, 309, 445, 269),
    table(855, 787, 299, 551),
    table(481, 914, 379, 264),
  ],
  wood: [
    crate(287, 236, 231, 254, 175),
    table(650, 549, 350, 867, 155),
    table(316, 702, 227, 506, 86),
    crate(1004, 915),
  ],
  dance: [
    prop('mirror', 492, 122, 672, 138, 368),
    seat(740, 336, 567, 164),
    pad(644, 811, 761, 662, 28),
  ],
  lab: [
    island(402, 329, 540, 267),
    island(484, 680, 248, 412),
    island(932, 645, 327, 279),
    prop('flask', 830, 287, 206, 206, 320),
  ],
  yarn: [
    prop('plant', 578, 194, 225),
    seat(363, 497, 311, 338),
    round(821, 676, 492, 425, 94),
    crate(428, 891, 268, 270, 147),
  ],
  robot: [
    prop('monitor', 245, 484, 191, 361, 371),
    island(493, 495, 292, 562),
    drum(870, 432, 347, 109),
    drum(875, 928, 312, 87),
  ],
  backstage: [
    island(265, 478, 231, 653, 176),
    prop('mirror', 583, 213, 379, 204, 367),
    round(632, 575, 323, 323, 88),
    ...chair(1007, 701),
  ],
  picnic: [
    prop('fountain', 227, 239, 274, 274, 198),
    tree(627, 242),
    pad(514, 665, 670, 527, 12),
    crate(982, 639, 210, 270, 132),
    seat(866, 1025, 489, 135),
  ],
  hotel: [
    prop('cart', 615, 275, 384, 395, 403),
    island(254, 506, 264, 664, 195),
    ...sofa(760, 772),
    round(835, 1056, 217, 217, 82),
  ],
  pier: [
    pad(302, 533, 386, 864, 64),
    pad(826, 791, 647, 309, 64),
    crate(738, 323, 237),
    prop('buoy', 854, 535, 174, 174, 263),
  ],
  beach: [
    prop('parasol', 379, 424, 477, 477, 388),
    seat(820, 525, 243, 574),
    seat(517, 989, 575, 217),
    crate(1078, 858, 217),
  ],
  camp: [
    tree(277, 407),
    prop('fire', 691, 652, 389, 389, 215),
    seat(728, 268, 449, 181),
    seat(335, 825, 193, 412),
    rock(872, 1049, 296, 96),
  ],
  pool: [
    round(529, 503, 715, 715, 72, 'pool'),
    round(997, 853, 198, 198, 83, 'float'),
    round(522, 1073, 287, 287, 62, 'float'),
  ],
  gym: [
    prop('weights', 276, 455, 242, 452, 257),
    seat(637, 362, 396, 178),
    pad(731, 807, 323, 589, 23),
    pad(347, 893, 287, 333, 23),
  ],
  tennis: [
    prop('net', 566, 569, 771, 46, 136),
    seat(496, 204, 398, 151),
    crate(918, 401, 195, 211),
    seat(921, 996, 445, 163),
  ],
  airport: [
    prop('sign', 489, 201, 443, 174, 298),
    seat(470, 449, 681, 225),
    seat(782, 834, 594, 217),
    crate(304, 858, 241),
  ],
  hide: [tree(463, 258), tree(218, 611), pad(744, 595, 507, 310, 175), pad(793, 898, 468, 279, 94)],
  lodge: [
    prop('hearth', 526, 227, 501, 292, 342),
    seat(293, 713, 240, 527),
    round(707, 720, 438, 344, 109),
    seat(1064, 782, 190, 396),
  ],
  reef: [
    rock(355, 312, 350, 135),
    prop('coral', 773, 446, 361, 369, 301),
    rock(460, 856, 406, 67),
    rock(931, 902, 362, 128),
  ],
  cinema: [
    prop('screen', 412, 205, 565, 249, 370),
    seat(319, 561, 302, 244),
    seat(698, 561, 302, 244),
    seat(720, 942, 738, 252),
  ],
  arcade: [
    prop('arcade', 234, 433, 242, 308, 398),
    prop('arcade', 697, 267, 302, 255, 398),
    island(735, 741, 342, 518, 172, 'game'),
    drum(411, 867, 219, 82),
  ],
  cafe: [
    round(361, 478, 424, 424, 136, 'chess'),
    round(845, 616, 447, 447, 136, 'chess'),
    seat(624, 995, 389, 185),
  ],
  harvest: [
    prop('cart', 569, 241, 536, 383, 364),
    crate(258, 610, 291, 286, 148),
    crate(746, 613, 388, 252, 119),
    crate(662, 908, 519, 266, 86),
  ],
  festival: [
    prop('gate', 485, 277, 592, 146, 431),
    pad(322, 667, 298, 528, 87),
    pad(824, 578, 417, 374, 142),
    drum(838, 1037, 342, 106),
  ],
  royal: [
    prop('throne', 437, 317, 385, 335, 406),
    pad(486, 619, 672, 246, 137),
    pad(725, 879, 704, 249, 72),
  ],
  potion: [
    round(538, 506, 523, 523, 213, 'brew'),
    shelf(132, 542, 'bottles', true),
    crate(920, 277, 207),
    table(750, 984, 507, 241, 103),
  ],
  pirate: [
    prop('palm', 300, 494, 397, 397, 395),
    island(727, 442, 402, 298, 186, 'chest'),
    crate(608, 850, 339, 281),
    rock(1011, 866, 351, 78),
  ],
  observatory: [
    prop('scope', 483, 393, 456, 317, 348),
    round(385, 841, 372, 372, 127),
    round(965, 660, 473, 473, 176, 'clock'),
  ],
  moon: [
    prop('rocket', 360, 328, 311, 311, 421),
    pad(746, 494, 385, 422, 92),
    rock(295, 721, 284, 78),
    round(760, 993, 462, 462, 118, 'metal'),
  ],
  cloud: [
    round(354, 348, 396, 396, 113, 'cloud'),
    round(839, 463, 410, 410, 181, 'cloud'),
    round(501, 937, 499, 499, 76, 'cloud'),
    round(972, 1000, 341, 341, 154, 'cloud'),
  ],
  gala: [
    shelf(164, 458, 'piano', true),
    prop('chandelier', 539, 253, 254, 254, 302),
    round(683, 706, 534, 454, 129, 'stripe'),
  ],
}
// Side scenes are authored along the left wall (U points into the room).
// Swap axes for the opposite wall. Each side contains real playable tops.
const library = () => [shelf(122, 936, 'books', true), table(450, 1224, 402, 256, 141)]
const windowSeat = () => [seat(169, 902, 219, 488), round(508, 1270, 286)]
const reading = () => [prop('plant', 153, 982, 236), seat(483, 1251, 316, 348)]
const counter = () => [island(184, 974, 295, 575), island(506, 1331, 337, 261)]
const kitchen = () => [prop('stove', 164, 960, 270, 337, 252), island(465, 1238, 314, 464, 187)]
const cafe = () => [round(253, 969, 386), seat(582, 1385, 219, 242)]
const sweets = () => [island(175, 927, 259, 467, 145, 'case'), round(544, 1321, 359, 359, 120, 'stripe')]
const stock = () => [
  crate(169, 934, 245, 323, 193),
  crate(441, 1146, 246),
  crate(478, 1399, 269, 238, 76),
]
const gallery = () => [prop('easel', 169, 942, 250, 378, 382), table(484, 1266, 303, 466)]
const atelier = () => [shelf(147, 913, 'tools', true), table(426, 1210, 267, 566, 170)]
const workstation = () => [
  prop('monitor', 119, 919, 189, 355, 331),
  table(358, 1097, 285, 522, 161),
  seat(608, 1383, 197, 196),
]
const vanity = () => [prop('mirror', 127, 953, 155, 412, 407), island(371, 1096, 298, 559, 165)]
const wardrobe = () => [shelf(115, 942, 'linen', true), seat(452, 1293, 385, 260)]
const laundry = () => [prop('washer', 166, 947, 272, 354, 273), crate(471, 1243, 292, 364, 158)]
const parcel = () => [prop('postbox', 184, 913, 257, 253, 345), island(445, 1265, 263, 389, 126, 'gift')]
const orchard = () => [tree(183, 945), crate(459, 1238, 262, 352)]
const orchardBench = () => [tree(184, 947), seat(484, 1269, 228, 522)]
const beachSide = () => [prop('parasol', 232, 993, 395, 395, 387), seat(555, 1325, 226, 525)]
const waterside = () => [rock(229, 979, 348, 85), rock(552, 1355, 266, 138)]
const dock = () => [prop('buoy', 128, 922, 169, 169, 271), pad(408, 1193, 348, 687, 64)]
const fountain = () => [prop('fountain', 241, 970, 360, 360, 239), round(594, 1381, 264, 264, 89)]
const gardenPath = () => [prop('plant', 147, 942, 225), rock(477, 1229, 371, 66)]
const field = () => [seat(178, 969, 193, 545), pad(487, 1293, 319, 407, 23)]
const show = () => [prop('speaker', 144, 928, 242, 250, 308), pad(489, 1208, 376, 477, 92)]
const drumKit = () => [drum(212, 935, 312, 177), drum(510, 1320, 367, 112)]
const stalls = () => [prop('awning', 196, 967, 306, 471, 328), crate(524, 1308, 286, 404)]
const theater = () => [seat(203, 966, 293, 505), seat(557, 1322, 291, 432)]
const arcade = () => [prop('arcade', 171, 952, 260, 307, 407), island(494, 1250, 314, 499, 135, 'game')]
const baggage = () => [prop('cart', 214, 927, 348, 387, 387), crate(556, 1326, 237, 329, 139)]
const lounge = () => [prop('plant', 144, 927, 221), round(498, 1259, 375, 375, 107, 'stripe')]
const treasure = () => [island(234, 982, 315, 465, 202, 'chest'), rock(553, 1302, 285, 71)]
const lab = () => [prop('flask', 149, 915, 201, 201, 323), round(463, 1220, 409, 409, 163, 'metal')]
const wings = {
  study: [library(), reading()],
  bedroom: [vanity(), wardrobe()],
  lounge: [windowSeat(), [shelf(142, 941, 'piano', true), seat(471, 1248, 346, 321)]],
  garden: [gardenPath(), fountain()],
  studio: [atelier(), gallery()],
  loft: [reading(), library()],
  kitchen: [counter(), [shelf(115, 934, 'fridge', true), island(434, 1190, 372, 497, 177, 'case')]],
  laundry: [laundry(), wardrobe()],
  kennel: [orchardBench(), [prop('kennel', 239, 947, 381, 344, 319), pad(567, 1326, 258, 412, 20)]],
  fort: [stock(), [crate(226, 932, 307, 307, 244), pad(529, 1375, 293, 378, 101)]],
  dressing: [wardrobe(), vanity()],
  bath: [vanity(), laundry()],
  bakery: [kitchen(), sweets()],
  tea: [fountain(), cafe()],
  flowers: [orchard(), stalls()],
  records: [show(), [round(231, 982, 364, 364, 147, 'vinyl'), shelf(521, 1387, 'books', true)]],
  candy: [
    sweets(),
    [round(226, 939, 376, 376, 134, 'stripe'), island(551, 1339, 252, 304, 168, 'gift')],
  ],
  post: [stock(), parcel()],
  market: [stalls(), orchard()],
  office: [workstation(), library()],
  iceCream: [cafe(), sweets()],
  gifts: [parcel(), [island(177, 921, 251, 281, 194, 'gift'), island(523, 1294, 389, 411, 83, 'gift')]],
  noodle: [counter(), cafe()],
  clock: [[prop('clock', 183, 959, 235, 296, 414), round(481, 1273, 328, 328, 155, 'clock')], atelier()],
  sewing: [wardrobe(), atelier()],
  pottery: [gardenPath(), [round(226, 974, 357, 357, 145, 'wheel'), crate(518, 1311, 242, 329)]],
  garage: [stock(), [prop('tires', 199, 955, 283, 283, 276), island(495, 1256, 293, 444, 175)]],
  photo: [gallery(), workstation()],
  band: [drumKit(), show()],
  craft: [gallery(), library()],
  wood: [atelier(), stock()],
  dance: [show(), vanity()],
  lab: [lab(), counter()],
  yarn: [reading(), [crate(186, 945, 257, 292, 168), seat(523, 1311, 297, 344)]],
  robot: [workstation(), lab()],
  backstage: [vanity(), baggage()],
  picnic: [orchardBench(), [prop('cart', 183, 951, 290, 432, 315), pad(517, 1304, 342, 424, 13)]],
  hotel: [baggage(), lounge()],
  pier: [dock(), [pad(248, 971, 387, 443, 64), crate(549, 1351)]],
  beach: [beachSide(), [prop('palm', 214, 960, 371, 371, 424), rock(587, 1310, 304, 70)]],
  camp: [orchard(), [rock(238, 988, 383, 98), seat(581, 1337, 183, 444)]],
  pool: [[round(243, 944, 395, 395, 77, 'float'), round(585, 1298, 242, 242, 72, 'pool')], beachSide()],
  gym: [field(), [prop('weights', 159, 913, 222, 393, 296), pad(453, 1239, 321, 588, 34)]],
  tennis: [orchardBench(), field()],
  airport: [theater(), baggage()],
  hide: [waterside(), orchardBench()],
  lodge: [reading(), [prop('hearth', 157, 948, 263, 418, 342), seat(513, 1324, 349, 298)]],
  reef: [[prop('coral', 217, 972, 355, 358, 329), rock(593, 1381, 287, 125)], waterside()],
  cinema: [theater(), show()],
  arcade: [arcade(), [island(219, 961, 361, 437, 164, 'game'), drum(551, 1388, 268, 114)]],
  cafe: [library(), [round(232, 972, 408, 408, 130, 'chess'), seat(556, 1338, 211, 344)]],
  harvest: [orchard(), stock()],
  festival: [stalls(), drumKit()],
  royal: [treasure(), [prop('chandelier', 199, 922, 273, 273, 327), pad(481, 1265, 347, 562, 110)]],
  potion: [lab(), [round(254, 977, 405, 405, 192, 'brew'), shelf(583, 1360, 'bottles', true)]],
  pirate: [treasure(), dock()],
  observatory: [
    library(),
    [prop('scope', 172, 978, 270, 421, 349), round(506, 1295, 316, 316, 120, 'clock')],
  ],
  moon: [lab(), workstation()],
  cloud: [
    [round(262, 971, 420, 420, 135, 'cloud'), round(609, 1289, 236, 236, 84, 'cloud')],
    [round(254, 1043, 446, 446, 61, 'cloud'), round(613, 1443, 304, 304, 141, 'cloud')],
  ],
  gala: [drumKit(), lounge()],
}
for (const [key, boxes] of Object.entries(plans)) {
  const [left, right] = wings[key]
  // Slide each station along its wall until it clears the central furniture.
  for (const station of [left, right]) {
    const facing =
      station === left ? station : station.map((b) => ({ ...b, u: b.v, v: b.u, w: b.d, d: b.w }))
    const axis = station === left ? 'v' : 'u'
    for (const b of facing) {
      b[axis] += 83
      if (b.kind !== 'cabinet') {
        b.w = Math.round(b.w * 0.87)
        b.d = Math.round(b.d * 0.87)
      }
    }
    const [size, across, depth] = axis === 'v' ? ['d', 'u', 'w'] : ['w', 'v', 'd']
    let shift = 0
    for (const b of facing)
      for (const t of boxes) {
        if (Math.abs(b[across] - t[across]) < (b[depth] + t[depth]) / 2 + 6)
          shift = Math.max(shift, t[axis] + (t[size] + b[size]) / 2 + 6 - b[axis])
      }
    for (const b of facing) b[axis] += Math.ceil(shift)
    boxes.push(...facing)
  }
  boxes.forEach((b, i) => {
    b.id ??= b.kind + i
  })
}

// Stable keys keep saved layouts independent of the order of the catalog.
// The starting coordinates match houses saved before furniture could move.
function furnishing(key, label, model, wins = 0) {
  const parts = Array.isArray(model) ? model : [model]
  return {
    key,
    label,
    wins,
    parts: parts.map((part, i) => ({ ...part, key, id: i ? key + '-' + i : key })),
  }
}
export const homeFurniture = [
  furnishing('sofa', 'Sofa', sofa(495, 264)),
  furnishing('lamp', 'Reading lamp', prop('lamp', 110, 198, 164)),
  furnishing('books', 'Bookcase', shelf(112, 559, 'books', true)),
  furnishing('coffee', 'Coffee table', round(634, 661, 433, 374, 111)),
  furnishing('stool', 'Footstool', seat(960, 584, 241, 282)),
  furnishing('plant', 'Houseplant', prop('plant', 898, 245, 196)),
  furnishing('crate', 'Wooden crate', crate(974, 1330, 248, 255, 140)),
  furnishing('desk', 'Writing desk', table(1373, 1138, 356, 229, 125)),
  furnishing('bench', 'Window seat', seat(169, 985, 191, 425)),
  furnishing('side', 'Side table', round(508, 1353, 249, 249, 122)),
  furnishing('piano', 'Piano', { ...shelf(1253, 125, 'piano'), w: 339 }),
  furnishing('pianoSeat', 'Piano bench', seat(1253, 440, 276, 183)),
  furnishing('pouf', 'Striped pouf', round(0, 0, 204, 204, 96, 'stripe'), 1),
  furnishing('chair', 'Reading chair', chair(0, 0), 3),
  furnishing('easel', 'Paint easel', prop('easel', 0, 0, 302, 214, 348), 5),
  furnishing('kennel', 'Pip’s kennel', prop('kennel', 0, 0, 352, 310, 288), 9),
  furnishing('vinyl', 'Record table', round(0, 0, 272, 272, 132, 'vinyl'), 12),
  furnishing('mirror', 'Dressing mirror', prop('mirror', 0, 0, 172, 298, 358), 15),
  furnishing('clock', 'Grandfather clock', prop('clock', 0, 0, 242, 196, 396), 20),
  furnishing('chess', 'Chess table', round(0, 0, 322, 322, 130, 'chess'), 25),
  furnishing('drum', 'Festival drum', drum(0, 0, 245, 146), 30),
  furnishing('arcade', 'Arcade cabinet', prop('arcade', 0, 0, 293, 275, 359), 35),
  furnishing('palm', 'Island palm', prop('palm', 0, 0, 298, 298, 374), 40),
  furnishing('hearth', 'Fireplace', prop('hearth', 0, 0, 392, 226, 314), 45),
  furnishing('scope', 'Telescope', prop('scope', 0, 0, 361, 253, 340), 50),
  furnishing('cloud', 'Cloud seat', round(0, 0, 295, 295, 109, 'cloud'), 55),
  furnishing('throne', 'Birthday throne', prop('throne', 0, 0, 308, 291, 344), 60),
]
plans.house = homeFurniture.filter((item) => !item.wins).flatMap((item) => item.parts)
export function roomGeometry(spec) {
  return spec.furniture ?? plans[spec.layout]
}
