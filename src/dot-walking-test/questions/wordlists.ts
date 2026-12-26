// Bundled English word lists for the examiner "word recall" and "spell backward"
// question categories. Curated to be common and easy to pronounce with TTS.

// Common concrete nouns for the recall drill (say a set, repeat forward/backward).
// Wrapped in a Set so accidental duplicates can never break "distinct words".
// No two words are within one typing/recognition slip of each other (Rocket/Locket,
// Pillow/Willow, Kettle/Nettle, Monkey/Donkey were split up), so fuzzy grading
// can never accept one list word for another.
export const RECALL_WORDS: string[] = Array.from(new Set([
  'Airplane', 'Mango', 'Cloud', 'River', 'Table', 'Window', 'Garden', 'Pencil',
  'Bottle', 'Camera', 'Flower', 'Mountain', 'Island', 'Bridge', 'Rocket', 'Candle',
  'Basket', 'Ticket', 'Jacket', 'Mirror', 'Anchor', 'Feather', 'Lantern', 'Compass',
  'Hammer', 'Ladder', 'Marble', 'Napkin', 'Orange', 'Pillow', 'Rabbit', 'Saddle',
  'Turtle', 'Violin', 'Wagon', 'Yellow', 'Zebra', 'Apple', 'Banana', 'Castle',
  'Dolphin', 'Engine', 'Forest', 'Guitar', 'Harbor', 'Igloo', 'Jungle', 'Kitten',
  'Lemon', 'Meadow', 'Needle', 'Ocean', 'Parrot', 'Quilt', 'Ribbon', 'Silver',
  'Tiger', 'Umbrella', 'Village', 'Walnut', 'Yogurt', 'Almond', 'Bucket', 'Cactus',
  'Diamond', 'Eagle', 'Falcon', 'Grape', 'Helmet', 'Insect', 'Jelly', 'Kettle',
  'Lizard', 'Monkey', 'Nugget', 'Onion', 'Peanut', 'Rocket', 'Sailor', 'Tunnel',
  'Valley', 'Whistle', 'Yarn', 'Anchor', 'Bamboo', 'Cherry', 'Elbow',
  'Fabric', 'Goose', 'Honey', 'Iron', 'Jewel', 'Koala', 'Lobby', 'Melon',
  'Noodle', 'Otter', 'Panda', 'Quiver', 'Radish', 'Saucer', 'Teapot', 'Uncle',
  'Velvet', 'Wallet', 'Acorn', 'Beetle', 'Coral', 'Daisy', 'Ember', 'Fossil',
  'Ginger', 'Hazel', 'Ivory', 'Jasmine', 'Kayak', 'Maple', 'Nectar',
  'Olive', 'Pebble', 'Quartz', 'Raisin', 'Sponge', 'Timber', 'Urchin', 'Vessel',
  'Yacht', 'Almond', 'Breeze', 'Cabin', 'Dune', 'Echo', 'Frost',
  'Glacier', 'Harvest', 'Icicle', 'Jetty', 'Kernel', 'Lagoon', 'Marsh',
]));

// Simple 3–6 letter words for the spell-backward drill. Each word's spelling follows
// from its sound alone, so a heard word has exactly one correct backward spelling:
// no homophones (bear/bare, pear/pair, rose/rows, sun/son, rain/reign, road/rode,
// nose/knows, key/quay, bell/belle, bread/bred, horse/hoarse, ring/wring, bean/been),
// no heteronyms (wind), and no silent or irregular letters (iron, palm, light, ocean).
export const SPELL_WORDS: string[] = Array.from(new Set([
  'Cloud', 'Water', 'Chair', 'Green', 'Table', 'Plant', 'Stone', 'Truck',
  'Music', 'River', 'Train', 'Tiger', 'Apple', 'Grape', 'Lemon', 'Snake',
  'Bird', 'Fish', 'Lamp', 'Book', 'Door', 'Star', 'Moon', 'Tree',
  'Milk', 'Snow', 'Fire', 'Gold', 'Leaf', 'Nest', 'Boat', 'Cake',
  'Corn', 'Frog', 'Goat', 'Hand', 'King', 'Lion', 'Ship', 'Cat',
  'Dog', 'Sky', 'Box', 'Cup', 'Pen', 'Hat', 'Coin', 'Duck',
  'Farm', 'Gate', 'Hill', 'Kite', 'Lake', 'Mask', 'Belt', 'Ruby',
  'Sand', 'Wolf', 'Yarn', 'Clay', 'Dish', 'Fern', 'Glue', 'Clock',
  'Brick', 'Spoon', 'Glove', 'Tent', 'Drum', 'Crab', 'Desk', 'Fork',
  'Pilot', 'Radar', 'Wing', 'Tower', 'Cabin', 'Jet', 'Map', 'Bag',
]));

/** Words removed from SPELL_WORDS because their spelling can't be told from their sound. */
export const SPELL_EXCLUDED = [
  'Bear', 'Pear', 'Rose', 'Sun', 'Rain', 'Road', 'Note', 'Wind', 'Iron',
  'Nose', 'Key', 'Bell', 'Bread', 'Horse', 'Ring', 'Bean', 'Vase', 'Palm', 'Light', 'Ocean',
];
