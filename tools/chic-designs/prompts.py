PHOTO = ("Photography: a real interior photograph by an architectural interior photographer, full-frame camera, 35 mm lens at f/5.6, "
         "camera at eye level about 1.5 m high, verticals kept straight, neutral white balance around 5000 K, natural colours, soft real shadows, "
         "subtle sensor grain, true-to-life dynamic range.")
AVOID = ("Avoid: night scenes, everything bathed in orange or gold light, dramatic spotlights, glowing haze, perfect symmetry, staged plinths or sculptures, "
         "glossy plastic CGI surfaces, heavy background blur, oversaturated colours, text, logos, watermarks, people.")
KEEP = "Reproduce this light fitting exactly as it is in the photo: same shape, proportions, number of parts, finish and colour. Do not redesign, simplify, add or remove anything on it."
P = {
 'chic-crystal': ("Generate an image. The attached photo is the exact product reference: a linear pendant made of a flat brushed-brass band bent into a horizontal S-shaped wave with two curls, "
   "with a fringe of clear crystal beads along its underside that glows softly, hung on four thin steel cables from a rounded-rectangle brushed-brass ceiling canopy. " + KEEP + " "
   "Scene: a lived-in modern kitchen in an apartment, late morning. The pendant hangs centred over a long kitchen island with a white marble top, its lowest crystals about 90 cm above the countertop; it is switched on at low brightness while daylight from a window on the right dominates. "
   "Light oak cabinets, a plaster wall, two linen-upholstered counter stools, a wooden board with bread and a ceramic bowl on the island, a few cooking things on the back counter. " + PHOTO + " Composition: landscape 3:2, the whole pendant and the island visible. " + AVOID, '3:2'),
 'chic-wall': ("Generate an image. The attached photo is the exact product reference: a wall light made of a tall narrow vertical brushed-gold plate with a round polished-gold disc fixed on its upper part; "
   "light from behind the disc throws a soft starburst pattern onto the wall. " + KEEP + " "
   "Scene: the entrance hall of a lived-in modern apartment, late afternoon, the hall partly in shade. Two of these wall lights hang on a warm off-white plaster wall, about 1.7 m above the floor, one on each side of a slim oak console table; both are switched on, so their starburst light shows gently on the wall. "
   "On the console: a ceramic vase with a few dry branches, a small dish with keys, a book. A runner rug on a stone floor, daylight coming from a doorway on the left. " + PHOTO + " Composition: landscape 3:2, both lights and the console visible. " + AVOID, '3:2'),
 'chic-floor': ("Generate an image. The attached photo is the exact product reference: a floor lamp with a round shallow brushed-brass head (about 40 cm across) with a fringe of clear crystals under it that glows; "
   "the head sits on a thin brushed-brass pole that has a short angled bend just below the head, so the head is offset from the pole; a flat round brushed-brass base; a black cable. " + KEEP + " "
   "Scene: a reading corner in a lived-in modern living room, mid afternoon. The lamp stands beside a bouclé armchair with a side table, switched on at low brightness while daylight from a tall window with sheer curtains lights the room. "
   "A wool rug, a stack of books and a cup of tea on the side table, a throw on the armchair, a plant in a clay pot. " + PHOTO + " Composition: landscape 3:2, the whole lamp from base to head visible with space above it. " + AVOID, '3:2'),
 'chic-modern': ("Generate an image. The attached photo is the exact product reference: a large chandelier hung from a round brushed-brass ceiling canopy on many thin brass rods, holding a swirl of curved C-shaped brushed-brass arms "
   "with sixteen small clear textured-glass cylinder lights with brass caps at different levels. " + KEEP + " "
   "Scene: a lived-in double-height living room with a large window wall, late afternoon daylight. The chandelier hangs high in the double-height space, its lowest lights about 2.5 m above the floor, over a low coffee table and an L-shaped linen sofa; switched on at low brightness, daylight dominates. "
   "Oak floor, a wool rug, cushions, a few books and a ceramic bowl on the table, a gallery handrail visible on the upper level. " + PHOTO + " Composition: landscape 3:2, the whole chandelier and the seating area visible. " + AVOID, '3:2'),
}
DISC = ("a pendant chandelier: a ring of eight concave, hammered, polished champagne-gold discs, each with a black cylindrical light cup through its centre, "
        "hung on three thin black cables from a small black cylindrical ceiling canopy")
P.update({
 'show-discs': ("Generate an image. The two attached photos are the exact product reference; they show the same " + DISC + ". " + KEEP + " "
   "Scene: the entrance foyer of a lived-in modern house, late morning. The chandelier hangs centred over a round walnut entry table, its lowest point about 1.2 m above the tabletop and well clear of head height; switched on at low brightness, daylight from a glazed front door and a side window dominates. "
   "Travertine floor, warm white plaster walls, on the table a large ceramic vase with olive branches and a couple of books, a bench with a coat hook beside the door. " + PHOTO + " Composition: wide landscape, leave calm space above the chandelier and below the table so the picture can be cropped to a 2:1 banner; the whole chandelier and the table in the middle band. " + AVOID, '3:2'),
 'show-leaf': ("Generate an image. The two attached photos are the exact product reference; they show the same pendant chandelier: a black round ceiling canopy, three thin black cables, a slim brass ring that glows on its inner edge, "
   "and six U-shaped clear crystal bars with small bubbles inside, straddling the ring and hanging below it, each with black end caps on top. " + KEEP + " "
   "Scene: a calm, lived-in bedroom in a modern apartment, morning. The chandelier hangs from the centre of the ceiling above the foot of a bed, its lowest point about 2.2 m above the floor; switched on at low brightness, soft daylight through linen curtains dominates. "
   "A linen-dressed bed with a wool throw, a wooden bench at its foot, oak floor, warm white walls, a framed print. " + PHOTO + " Composition: square 1:1, the whole chandelier in the upper half, part of the bed below. " + AVOID, '1:1'),
 'show-crystal': ("Generate an image. The attached photo is the exact product reference: a linear pendant made of a flat brushed-brass band bent into a horizontal S-shaped wave with two curls, with a fringe of clear crystal beads along its underside that glows softly, "
   "hung on four thin steel cables from a rounded-rectangle brushed-brass ceiling canopy. " + KEEP + " "
   "Scene: a lived-in open-plan dining area, midday. The pendant hangs centred over a long oval dining table in pale oak, its lowest crystals about 95 cm above the tabletop; switched on at low brightness, daylight from a garden window dominates. "
   "Woven-seat dining chairs, a linen runner, a carafe and glasses, a bowl of lemons, warm white walls and a stone floor. " + PHOTO + " Composition: square 1:1, the whole pendant and most of the table visible. " + AVOID, '1:1'),
 'show-modern': ("Generate an image. The attached photo is the exact product reference: a large chandelier hung from a round brushed-brass ceiling canopy on many thin brass rods, holding a swirl of curved C-shaped brushed-brass arms "
   "with sixteen small clear textured-glass cylinder lights with brass caps at different levels. " + KEEP + " "
   "Scene: the double-height stairwell of a lived-in modern house, afternoon. The chandelier hangs in the void beside a floating oak staircase, its lowest lights about 2.6 m above the ground-floor landing; switched on at low brightness, daylight from a tall window dominates. "
   "Warm white plaster walls, a slim brass handrail, a large plant in a clay pot at the foot of the stairs, a runner on the landing. " + PHOTO + " Composition: square 1:1, the whole chandelier and the lower flight of stairs visible. " + AVOID, '1:1'),
 'show-wall': ("Generate an image. The attached photo is the exact product reference: a wall light made of a tall narrow vertical brushed-gold plate with a round polished-gold disc fixed on its upper part; "
   "light from behind the disc throws a soft starburst pattern onto the wall. " + KEEP + " "
   "Scene: a lived-in bedroom, early evening with the last daylight still in the room. One of these wall lights is mounted on a warm off-white plaster wall beside the bed, at about 1.4 m above the floor, above an oak bedside table; it is switched on, its starburst light gentle on the wall. "
   "On the bedside table: a book, a glass of water and a small vase with a sprig. Linen bedding and a headboard at the edge of the frame. " + PHOTO + " Composition: square 1:1, the whole wall light and the bedside table visible. " + AVOID, '1:1'),
 'show-hero': ("Generate an image. The attached photo is the exact product reference: a pendant made of a flat brushed-brass band shaped into a wavy, undulating ring about 80 cm across, with a fringe of clear crystals along its lower edge that glows softly, "
   "hung on three thin steel cables from a small round ceiling canopy. " + KEEP + " "
   "Scene: a lived-in modern living room, late afternoon. The pendant hangs over a round travertine coffee table, its lowest crystals about 2.1 m above the floor; switched on at low brightness, daylight from a wide window dominates. "
   "A curved linen sofa, two armchairs, a wool rug, a ceramic bowl and books on the table, a tall plant. " + PHOTO + " Composition: wide landscape, leave calm space above the pendant and below the table so the picture can be cropped to a 2:1 banner; the whole pendant and the seating in the middle band. " + AVOID, '3:2'),
})
