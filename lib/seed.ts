import {
  AppState,
  AvgnGame,
  GameCategory,
  LegendaryState,
  PLAYER_NAMES,
} from "./types";

export const SEED_GAME_LIST: GameCategory[] = [
  {
    id: "light-gun-wii",
    name: "Light Gun / Wii",
    winPointType: "category",
    games: [
      { name: "Big Buck Hunter", winCondition: "Full hunt, highest score" },
      { name: "Wii Bowling", winCondition: "High score" },
      { name: "Wii Home Run Derby", winCondition: "Most HRs" },
      { name: "House of the Dead", winCondition: "Highest score / most accurate" },
      { name: "Wii Sports Resort Archery", winCondition: "Most bullseyes" },
      { name: "Wii Play Tanks", winCondition: "Most wins" },
    ],
  },
  {
    id: "high-score-chase",
    name: "High-Score Chase",
    winPointType: "category",
    games: [
      { name: "Frogger", winCondition: "Land 3 frogs or high score" },
      { name: "Burger Time", winCondition: "Make a full burger / high score (group)" },
      { name: "Pac-Man", winCondition: "High score" },
      { name: "Ms. Pac-Man", winCondition: "High score" },
      { name: "Galaga", winCondition: "High score" },
      { name: "Dig Dug", winCondition: "High score" },
      { name: "Donkey Kong", winCondition: "Reach a set level (e.g. barrel stage 3+)" },
      { name: "Q*bert", winCondition: "High score" },
      { name: "Centipede", winCondition: "High score" },
      { name: "Asteroids", winCondition: "High score" },
      { name: "Track & Field", winCondition: "Best time in a mini-event" },
      { name: "Golden Tee", winCondition: "Single-hole winner (head-to-head, not high score)" },
    ],
  },
  {
    id: "one-quarter-clear",
    name: "One-Quarter Clear",
    winPointType: "category",
    games: [
      { name: "TMNT", winCondition: "Beat the first level on one credit" },
      { name: "Street Fighter", winCondition: "Beat an opponent" },
      { name: "Shock Troopers", winCondition: "Beat the first level on one credit" },
      { name: "Mortal Kombat", winCondition: "Beat an opponent" },
      { name: "Simpsons Arcade", winCondition: "Beat the first level on one credit" },
      { name: "TMNT: Turtles in Time", winCondition: "Beat the first level on one credit" },
      { name: "X-Men Arcade", winCondition: "Beat the first level on one credit" },
      { name: "Final Fight", winCondition: "Beat the first level on one credit" },
      { name: "Double Dragon (Neon / chibi-art version)", winCondition: "Beat the first level on one credit" },
      { name: "Earthworm Jim", winCondition: "Beat the first level on one credit" },
      { name: "Streets of Rage", winCondition: "Beat the first level on one credit" },
      { name: "Streets of Rage 2", winCondition: "Beat the first level on one credit" },
    ],
  },
  {
    id: "single-life-no-continue",
    name: "Single-Life / No-Continue Challenge",
    winPointType: "category",
    games: [
      { name: "Original Mario", winCondition: "As far as you can go on 1 life" },
      { name: "Contra", winCondition: "Beat w/ 30-man code" },
      { name: "ToeJam & Earl", winCondition: "Get a spaceship piece w/o continuing" },
      { name: "Sonic 1", winCondition: "Beat Green Hill Zone w/ 1+ coin left" },
      { name: "Mega Man", winCondition: "Beat 1 Robot Master, no continues" },
      { name: "Battletoads (arcade version)", winCondition: "Beat first boss" },
      { name: "Ninja Gaiden (NES)", winCondition: "Clear act 1, no continues" },
    ],
  },
  {
    id: "co-op-race",
    name: "Co-op / Race",
    winPointType: "category",
    games: [
      { name: "Excitebike", winCondition: "2P race" },
      { name: "Mario Kart (any version)", winCondition: "Race" },
      { name: "Shredder's Revenge", winCondition: "Beat first boss, no dying" },
      { name: "Streets of Rage 4", winCondition: "Clear a stage, co-op, no continues" },
      { name: "River City Girls", winCondition: "Clear a stage, co-op" },
    ],
  },
  {
    id: "versus-fighter",
    name: "Versus / Fighter Wins",
    winPointType: "versus",
    games: [
      { name: "Nickelodeon All-Star Brawl", winCondition: "Win a fight" },
      { name: "Super Smash Bros", winCondition: "Win a fight" },
      { name: "Street Fighter II", winCondition: "Win a fight" },
      { name: "Mortal Kombat", winCondition: "Win a fight" },
      { name: "Mortal Kombat 2", winCondition: "Win a fight" },
      { name: "Mortal Kombat 3", winCondition: "Win a fight" },
      { name: "Nintendo World Championships", winCondition: "Lowest time head-to-head time attack" },
    ],
  },
];

export const SEED_AVGN_LIST: AvgnGame[] = [
  { title: "Castlevania II: Simon's Quest", console: "NES" },
  { title: "Dr. Jekyll and Mr. Hyde", console: "NES" },
  { title: "The Karate Kid", console: "NES" },
  { title: "Who Framed Roger Rabbit", console: "NES" },
  { title: "Teenage Mutant Ninja Turtles", console: "NES" },
  { title: "Back to the Future", console: "NES" },
  { title: "McKids", console: "NES" },
  { title: "Wally Bear and the NO! Gang", console: "NES" },
  { title: "Master Chu and the Drunkard Hu", console: "NES" },
  { title: "Top Gun", console: "NES" },
  { title: "Double Dragon III: The Sacred Stones", console: "NES" },
  { title: "Friday the 13th", console: "NES" },
  { title: "A Nightmare on Elm Street", console: "NES" },
  { title: "Silver Surfer", console: "NES" },
  { title: "Fester's Quest", console: "NES" },
  { title: "Dragon's Lair", console: "NES" },
  { title: "Rambo", console: "NES" },
  { title: "Deadly Towers", console: "NES" },
  { title: "Battletoads", console: "NES" },
  { title: "Ghosts 'n Goblins", console: "NES" },
  { title: "Little Red Hood", console: "NES" },
  { title: "Ninja Gaiden", console: "NES" },
  { title: "Zelda II: The Adventure of Link", console: "NES" },
  { title: "Milon's Secret Castle", console: "NES" },
  { title: "Kid Icarus", console: "NES" },
  { title: "Blaster Master", console: "NES" },
  { title: "Cheetahmen (Action 52)", console: "NES" },
  { title: "Contra Force", console: "NES" },
  { title: "The Last Ninja", console: "NES" },
  { title: "Rocky and Bullwinkle", console: "NES" },
  { title: "Paperboy", console: "NES" },
  { title: "Metal Gear", console: "NES" },
  { title: "Ikari Warriors", console: "NES" },
  { title: "A Boy and His Blob", console: "NES" },
  { title: "Mickey Mousecapades", console: "NES" },
  { title: "The Bugs Bunny Birthday Blowout", console: "NES" },
  { title: "Bugs Bunny Crazy Castle", console: "NES" },
  { title: "Final Fantasy III (VI)", console: "SNES" },
  { title: "Dennis the Menace", console: "SNES" },
  { title: "Nosferatu", console: "SNES" },
  { title: "Bugs Bunny Rabbit Rampage", console: "SNES" },
  { title: "Greendog: The Beached Surfer Dude!", console: "Genesis" },
  { title: "Ecco the Dolphin", console: "Genesis" },
  { title: "Mortal Kombat Mythologies: Sub-Zero", console: "Genesis" },
  { title: "Mortal Kombat", console: "Genesis" },
  { title: "Pac-Man 2: The New Adventures", console: "Genesis" },
  { title: "Garfield: Caught in the Act", console: "Genesis" },
  { title: "The Amazing Spider-Man", console: "Game Boy" },
  { title: "The Punisher: Ultimate Payback", console: "Game Boy" },
  { title: "Toxic Crusaders", console: "Game Boy" },
  { title: "Street Fighter II", console: "Game Boy" },
  { title: "Ghostbusters", console: "NES" },
  { title: "Terminator", console: "NES" },
  { title: "Earthworm Jim", console: "Genesis" },
  { title: "The Simpsons: Bart vs. the Space Mutants", console: "NES" },
  { title: "Streets of Rage", console: "Genesis" },
  { title: "Streets of Rage 2", console: "Genesis" },
];

export const SEED_LEGENDARY: LegendaryState = {
  achievements: [
    { id: "1cc-any-arcade", title: "1-Credit Clear — pick your game", category: "1cc", points: 60 },
    {
      id: "avgn-beat-it-for-real-inaugural",
      title: "AVGN Beat It For Real",
      category: "avgn",
      points: 60,
    },
  ],
  completions: {},
};

// Returns a fresh deep copy each call: route handlers mutate state in place,
// so handing out the module-level constants would let one request's changes
// (e.g. a Legendary completion) leak into SEED_LEGENDARY itself.
//
// Note: only players / history / activeChallenges / legendaryProgress are
// persisted. gameList and avgnList are always served from the constants above
// (lib/store/index.ts), so edits here reach production on the next deploy.
// SEED_LEGENDARY is different — it only seeds an empty database; achievements
// are edited in-app afterward (legendary-add).
export function buildSeedState(): AppState {
  return structuredClone({
    players: PLAYER_NAMES.map((name) => ({ name, pointTotal: 0 })),
    history: [],
    activeChallenges: {},
    legendaryProgress: SEED_LEGENDARY,
    gameList: SEED_GAME_LIST,
    avgnList: SEED_AVGN_LIST,
  });
}
