/**
 * What each drawing in registry/fx is, said plainly: for its own page
 * (/effects/<id>), and for the registry, which people and agents search by
 * these words. The note in the drawing's own file is the joke; this is the
 * description. scripts/sync-effects.mjs fails if a drawing is missing here.
 */
export interface About {
  /** What somebody would search for. It is followed by "animated line drawing" in the page's title. */
  name: string;
  /** What it shows and what moves. The first sentence stands on its own in the registry. */
  shows: string;
  /** Where it suits a page, and what to know before putting it there. `Code` in backticks. */
  fits: string;
  /** Three drawings that go with it. */
  near: [string, string, string];
}

export const ABOUT: Record<string, About> = {
  waves: {
    name: 'Sailing boat on the sea',
    shows: 'A small sailing boat pitching on a sea of single lines, with a low sun on the horizon. The swell rolls in from the right and each wave hides the one behind it; the boat stays where it is, so it never leaves the picture.',
    fits: 'It is about twice as wide as it is tall, so it suits the top of a page or a band between two sections. The sun and one sail are in the second pen.',
    near: ['whale', 'lighthouse', 'ridges'],
  },
  koi: {
    name: 'Koi fish',
    shows: 'Two koi fish circling a pond, seen from above. Their bodies bend along the turn and their tails beat a little behind, while rings spread on the water. One fish is marked in the second pen, the other in the first.',
    fits: 'The middle of the pond is nearly empty, and the pair never bump or leave, so it can run for a long time beside something people read.',
    near: ['turtle', 'jellyfish', 'octopus'],
  },
  rain: {
    name: 'Cat under an umbrella in the rain',
    shows: 'Rain falling round an open umbrella, with a small cat sitting dry underneath. Drops splash on the canopy and make rings in the puddles; none of them lands on the cat.',
    fits: 'It says "sorry about the weather" without words: a page that is down, a delay, a search with no results.',
    near: ['storm', 'cat', 'candle'],
  },
  cat: {
    name: 'Cat at a window',
    shows: 'A striped cat on a window sill, seen from behind, watching a moth in front of the moon. The head slides and tips to follow the moth and one ear turns, while the tail swings over the edge of the sill by itself.',
    fits: 'It is a picture of waiting, so it suits a page where the reader waits too: a queue, a sign-up list, something that opens soon.',
    near: ['bulb', 'owl', 'rain'],
  },
  torus: {
    name: 'Torus wireframe',
    shows: 'A torus (a doughnut shape) drawn as a wireframe, tipping and turning. Lines at the back are hidden by the front, and hatched bands in the second pen let the eye follow the turn.',
    fits: 'It shows a solid with nothing but lines, so it sits well beside words about geometry, 3D, or anything that comes round again.',
    near: ['mobius', 'knot', 'tesseract'],
  },
  owl: {
    name: 'Owl on a branch',
    shows: 'An owl on a branch that turns its head to one side, then the other, and blinks. Only the head moves: the face slides round it, and the body only breathes.',
    fits: 'Its eyes are the only strong colour. It is still for much of the loop, which makes it one of the easier drawings to put next to text: a reading list, a help page, night mode.',
    near: ['cat', 'eye', 'spider'],
  },
  eye: {
    name: 'Human eye',
    shows: 'A large eye that glances to the sides, looks up and blinks. The iris is more than a hundred fine strokes in the second pen, and the pupil widens and narrows. It follows its own path, not the reader’s pointer.',
    fits: 'The colour of the iris is the accent you pass, so it can be your brand’s. It suits a page about privacy, previews or being watched, and it is a strong stare, so once on a page is enough.',
    near: ['owl', 'bulb', 'cat'],
  },
  octopus: {
    name: 'Octopus',
    shows: 'An octopus hanging in the water with its eight arms curling, each to its own rhythm. The suckers show on the inside of each curl, the head swells as it breathes, and bubbles go by.',
    fits: 'Eight arms doing different things is a fair picture of integrations, or of one person with too many tabs open.',
    near: ['jellyfish', 'koi', 'turtle'],
  },
  train: {
    name: 'Steam train on a viaduct',
    shows: 'A steam train crossing a stone viaduct, its lamp lit and its smoke thinning out behind. The train stays in the middle while the arches and hills go by; the wheels turn exactly as far as the bridge moves.',
    fits: 'It is wide, and it runs from edge to edge, so it can sit on the line between two sections. With `trigger="scroll"` the reader drives it.',
    near: ['bicycle', 'gears', 'ridges'],
  },
  hourglass: {
    name: 'Hourglass',
    shows: 'An hourglass running out: the sand sinks at the top, a thin stream falls and a heap grows below. Then the whole glass turns over and it starts again. The sand is the second pen.',
    fits: 'It is made for waiting: a long export, a trial that ends, a countdown. It takes twelve seconds whatever happens, so it shows that time passes, not how much is left.',
    near: ['escapement', 'candle', 'cradle'],
  },
  butterfly: {
    name: 'Butterfly',
    shows: 'A butterfly with patterned wings that beats them a few times, then glides with them open. The wings are hatched in the second pen inside a dark, spotted border.',
    fits: 'There is nothing round it, no flower and no ground, so it can sit in a corner, over a heading, or small beside a line of text.',
    near: ['bulb', 'crane', 'dandelion'],
  },
  gears: {
    name: 'Turning gears',
    shows: 'Three gears of 24, 12 and 16 teeth turning together. The teeth really mesh, so each wheel turns at its own right speed and neighbours turn opposite ways. Centre lines cross each wheel, as on an engineer’s drawing.',
    fits: 'It is the usual picture for settings, automation or "how it works", drawn correctly. It is a good one to give to the scroll: the reader turns the wheels, and turns them back.',
    near: ['escapement', 'piston', 'orrery'],
  },
  slinky: {
    name: 'Slinky going down stairs',
    shows: 'A slinky spring walking down a staircase, coil by coil. The picture moves down with it, one step to a loop, so the stairs never end.',
    fits: 'A loop is under three seconds, and one step looks like the next, so it reads as a loading picture. The spring is all second pen.',
    near: ['cradle', 'crane', 'hourglass'],
  },
  whale: {
    name: 'Whale',
    shows: 'A whale swimming just under the surface with a dozen small fish keeping up below it. The tail beats slowly, light slants down through the water, and bubbles rise from its head. Its back is shaded with long engraved lines.',
    fits: 'It is wide and slow, twelve seconds to a loop, so it can fill the top of a page without pulling the eye off the heading. The fish are the only colour.',
    near: ['turtle', 'waves', 'jellyfish'],
  },
  globe: {
    name: 'Spinning globe',
    shows: 'A desk globe turning on its tilted stand, one full turn to a loop. The continents are hatched in the second pen over lines of latitude and longitude, and go out of sight as they pass the edge.',
    fits: 'It suits words like "worldwide", shipping or time zones. The coastlines are rough on purpose, so do not use it as a map.',
    near: ['orrery', 'balloon', 'saturn'],
  },
  campfire: {
    name: 'Campfire',
    shows: 'A campfire of three flames on crossed logs inside a ring of stones. The flames are lines inside lines that sway and stretch, and a few sparks fly off the top.',
    fits: 'The fire is all in the second pen, so an orange or a red looks warm and a blue looks like gas. It suits a community page, a chat, or the end of a long story.',
    near: ['candle', 'volcano', 'owl'],
  },
  piston: {
    name: 'Four-stroke engine',
    shows: 'A four-stroke engine cut open, going through intake, compression, power and exhaust. The crank turns twice in a loop, the valves open in turn, and the chamber fills with dots of fuel, fire, then smoke.',
    fits: 'It explains as well as decorates: with `trigger="scroll"` a reader can stop at each stroke. The fire is the only second pen in it.',
    near: ['gears', 'escapement', 'rocket'],
  },
  eclipse: {
    name: 'Total solar eclipse',
    shows: 'A total eclipse of the sun, watched by a row of people on a hill. The moon bites into the sun, the sky darkens as rings close in, and at the middle of the loop the corona flares round a black disc. Then it all clears.',
    fits: 'The whole event has a beginning, a middle and an end, so it works well turned by the scroll, with the dark moment at mid-screen.',
    near: ['saturn', 'orrery', 'lighthouse'],
  },
  jellyfish: {
    name: 'Jellyfish',
    shows: 'A jellyfish swimming in slow pulses. The bell squeezes and opens, and the ruffled arms and long thin tentacles follow a moment later. Small bubbles go past.',
    fits: 'It is taller than most of the others inside its frame, and calm, so it suits a narrow column or an empty state that people may look at for a while.',
    near: ['octopus', 'koi', 'whale'],
  },
  saturn: {
    name: 'Saturn and its rings',
    shows: 'Saturn with its rings tilted and one moon going round it. The moon passes in front of the planet, then disappears behind it, while the cloud bands drift and a few stars stand still.',
    fits: 'The moon is the only thing in the second pen, so the eye keeps going back to it. It suits space, science, or a page that has got lost.',
    near: ['orrery', 'rocket', 'eclipse'],
  },
  ridges: {
    name: 'Flight over mountains',
    shows: 'A flight up a valley between mountain ridges, towards a striped sun. Each row of hills is one line that grows as it comes nearer and leaves at the bottom of the picture, without an end.',
    fits: 'Wide, and quietest in the middle where the valley is, so a heading can go above it. It is the closest one here to an old computer landscape.',
    near: ['waves', 'train', 'balloon'],
  },
  tornado: {
    name: 'Tornado',
    shows: 'A tornado hanging from a bank of cloud, its funnel made of loose broken rings. It leans and wanders, and carries a small house and some fence posts round with it, behind and in front.',
    fits: 'It suits an error page or a changelog with a lot of breaking changes. The house roof is the one spot of the second pen.',
    near: ['storm', 'volcano', 'windmill'],
  },
  candle: {
    name: 'Candle flame in a draught',
    shows: 'A candle burning in a dish with a ring handle. The flame stands almost still, leans over as if somebody had opened a door, and straightens up again, and the rings of light round it move with it. Wax has run down the side.',
    fits: 'Most of the loop is calm and the draught comes once, so it can sit in the margin of an essay, a quiet page, or a page in memory of somebody.',
    near: ['campfire', 'bulb', 'hourglass'],
  },
  knot: {
    name: 'Trefoil knot',
    shows: 'A trefoil knot, one closed tube that crosses itself three times, turning in space. The tube is drawn as rings, and where one part passes behind another it is hidden. Parts of it are in the second pen, so you can follow the tube round.',
    fits: 'It suits something that is complicated and still one piece: a dependency graph, a contract, a proof.',
    near: ['mobius', 'torus', 'tesseract'],
  },
  ferris: {
    name: 'Ferris wheel',
    shows: 'A Ferris wheel turning at a fair, with striped tents on both sides and a queue at the bottom. The cabins hang straight as the wheel goes round and sway a little, and the bulbs on the rim light up one after another.',
    fits: 'There is a lot of small detail in it, so give it room: at 300 pixels wide the cabins are still clear, much below that they are not. For events, summer, or a list of upcoming dates.',
    near: ['balloon', 'windmill', 'orrery'],
  },
  dna: {
    name: 'DNA double helix',
    shows: 'A DNA double helix turning about its long axis. Two ribbons narrow as they turn edge on and pass in front of one another, with paired rungs between them in both pens.',
    fits: 'It runs off both sides of a wide frame, so it works as a band across a page about biology, health or data.',
    near: ['knot', 'tesseract', 'sprout'],
  },
  dandelion: {
    name: 'Dandelion seeds blowing away',
    shows: 'A dandelion clock that loses its seeds to one gust of wind. The stalk bends, 74 seeds let go one after another, those on the far side last, and drift out of the picture on their tufts. A new head follows.',
    fits: 'It has one clear moment, so it suits an action that lets something go: a message sent, an account closed, a newsletter on its way.',
    near: ['sprout', 'seasons', 'butterfly'],
  },
  record: {
    name: 'Record player',
    shows: 'A record player seen from above, playing. The label goes round, the light on the grooves stays where it is and shivers, and the arm moves in towards the middle, then goes back.',
    fits: 'It suits music, a podcast, or a "now playing" line. Set `at` to a fixed number and the record stops, so it can follow a real play and pause.',
    near: ['coffee', 'gears', 'candle'],
  },
  seasons: {
    name: 'Tree through the four seasons',
    shows: 'One tree through a whole year: bare, in blossom, in full leaf, then turning, dropping its leaves and standing in snow. A year takes sixteen seconds. Blossom and autumn leaves are the second pen, summer is the first.',
    fits: 'With `trigger="scroll"` the year goes by as the reader reads, which suits a year in review, a history, or a page about time.',
    near: ['sprout', 'dandelion', 'snowglobe'],
  },
  balloon: {
    name: 'Hot-air balloon',
    shows: 'A striped hot-air balloon with two people in the basket, turning slowly as clouds and birds go by. Three times in a loop the burner flares and the flame shows above their heads.',
    fits: 'It hangs in the air with no ground under it, so it can float beside a heading or over the start of a page about travel or a launch.',
    near: ['crane', 'windmill', 'ferris'],
  },
  lighthouse: {
    name: 'Lighthouse beam at night',
    shows: 'A striped lighthouse on a rock in the sea, its beam sweeping round. The light is a fan of straight lines that swings out on both sides, passes behind the tower and comes out again, under a few stars.',
    fits: 'It suits finding something: search, support, a status page. The beam reaches both edges of the picture, so leave the sides free or let it run to the edge of a card.',
    near: ['waves', 'storm', 'eclipse'],
  },
  spider: {
    name: 'Spider on a thread',
    shows: 'A spider letting itself down on a thread beside a web in the corner. It drops fast, waits, then climbs back up a pull at a time, with its back legs steering.',
    fits: 'The web is drawn for a top left corner, so put it in one. It suits a 404 page, a cobwebbed archive, or Halloween, and it will not suit everybody.',
    near: ['owl', 'cat', 'butterfly'],
  },
  tesseract: {
    name: 'Rotating tesseract',
    shows: 'A tesseract, the four-dimensional cube, turning through its fourth direction. The inner cube grows into the outer one and back, with solid bars that pass in front of one another in the right order.',
    fits: 'The edges that join the two cubes are in the second pen, which makes the turn easier to follow. For mathematics, or for a product that is hard to explain.',
    near: ['torus', 'mobius', 'knot'],
  },
  murmuration: {
    name: 'Flock of starlings',
    shows: 'Six hundred starlings flying as one flock over reeds and a low sun. The flock stretches, folds and thickens; every bird is a small stroke with its own wingbeat.',
    fits: 'It is wide, with the birds in the sky and the reeds along the bottom edge. It suits many small things acting as one: a community, a network, a crowd.',
    near: ['ridges', 'crane', 'waves'],
  },
  coffee: {
    name: 'Steaming cup of coffee',
    shows: 'A cup of coffee on a saucer with three ribbons of steam. The cup is still; the steam rises, twists edge on and folds over itself.',
    fits: 'Only the steam moves, so it stays quiet at any size. It suits a café, a break, a "buy me a coffee" link, or a page that asks people to wait a minute.',
    near: ['candle', 'record', 'hourglass'],
  },
  windmill: {
    name: 'Windmill in a barley field',
    shows: 'A brick windmill turning its four sails above a field of barley. Clouds go by, and gusts run through the barley, which leans the way the wind goes.',
    fits: 'The sails are the second pen, so they stand out from the brick. It suits farming, food, clean energy, or anything made slowly.',
    near: ['ferris', 'balloon', 'tornado'],
  },
  turtle: {
    name: 'Sea turtle',
    shows: 'A sea turtle swimming, seen from above. The front flippers pull down quickly and come back slowly, twice in a loop, and the tips bend after the rest; a few small fish pass the other way.',
    fits: 'The shell is a grid of plates in the second pen and stays readable when it is small. A slow swimmer is a kind way to say that something takes a while.',
    near: ['whale', 'koi', 'octopus'],
  },
  sprout: {
    name: 'Flower growing in a pot',
    shows: 'A flower that grows in a pot: a shoot, leaves, a bud, then petals that open in the second pen. After that it goes back down into the soil and starts again.',
    fits: 'It starts from almost nothing, so it suits an empty state or a first step. With `trigger="scroll"` it grows as the reader goes down the page.',
    near: ['dandelion', 'seasons', 'butterfly'],
  },
  orrery: {
    name: 'Orrery, a model of the planets',
    shows: 'An orrery: a brass model of the sun with four planets on arms, on a turned stand. In one loop they make six, four, three and one trips round the sun, so the inner ones go fast and the ringed one takes its time.',
    fits: 'The sun is the second pen. It suits several things that run at different speeds round one centre: plans, teams, schedules.',
    near: ['saturn', 'globe', 'gears'],
  },
  bulb: {
    name: 'Light bulb and moth',
    shows: 'A light bulb swinging a little on its cord while a moth circles it. The moth goes behind the glass and comes back in front, and rays spread from the bulb.',
    fits: 'It suits an idea, a tip, or a switch between light and dark. The filament and the rays are the second pen, so a yellow or an orange looks like light.',
    near: ['candle', 'cat', 'butterfly'],
  },
  volcano: {
    name: 'Erupting volcano',
    shows: 'A volcano erupting on an island with three palm trees. Smoke rolls up and leans on the wind, sparks and rocks fly out and fall, and lava runs down to the sea, where it steams.',
    fits: 'It is the busiest drawing here, so give it a page or a card of its own: an incident report, a big release, a hot sauce.',
    near: ['tornado', 'campfire', 'rocket'],
  },
  snowglobe: {
    name: 'Snow globe',
    shows: 'A snow globe with a house, fir trees and falling snow inside. It gets one shake in each loop, the flakes swirl up, and smoke comes out of the chimney.',
    fits: 'It is a winter card that is not tied to one holiday. The roof, the windows and the band round the base are the second pen.',
    near: ['seasons', 'hourglass', 'rain'],
  },
  cradle: {
    name: 'Newton’s cradle',
    shows: 'A Newton’s cradle: the ball at one end swings in, the three in the middle stay still, and the one at the other end swings out. The moving ball is in the second pen and leaves a short trail.',
    fits: 'It has a steady beat, one full swing in 2.6 seconds, so it works as a loading picture, or beside words about cause and effect.',
    near: ['slinky', 'escapement', 'gears'],
  },
  crane: {
    name: 'Origami paper cranes',
    shows: 'A folded paper crane beating its wings, with two smaller ones behind it. The wings bend at the elbow, with the tip a little late, and the paper is hatched in the second pen, fold by fold.',
    fits: 'It suits good wishes: a thank-you, a card, a page about paper or craft. There is nothing behind the birds, so it goes over any background.',
    near: ['butterfly', 'balloon', 'murmuration'],
  },
  rocket: {
    name: 'Rocket launch',
    shows: 'A rocket climbing to the right with a flame and a trail of round smoke behind it. The rocket trembles and streaks fly past, so it looks fast while it stays in place.',
    fits: 'It suits a launch day, a deploy or a "get started" panel. The loop is four seconds, which is quick: use `speed={0.5}` beside longer text.',
    near: ['saturn', 'balloon', 'volcano'],
  },
  escapement: {
    name: 'Clock escapement',
    shows: 'The escapement of a pendulum clock, the part that ticks. The pendulum rocks an anchor, and at each swing one claw lets a tooth of the wheel go while the other catches the next.',
    fits: 'It shows how it works, not only how it looks: hold a moment with `at`, or give it to the scroll, and the two claws can be seen taking turns. For time, precision or scheduling.',
    near: ['gears', 'hourglass', 'cradle'],
  },
  storm: {
    name: 'Thunderstorm with lightning',
    shows: 'A thundercloud raining on flat ground, with lightning in the second pen. It flashes twice close together and once more later in a seven second loop; between flashes there is only rain.',
    fits: 'It suits an outage or a weather page. Each flash is a drawn bolt and a few rays round the cloud, not a white screen, but it is sudden, so keep it away from long reading.',
    near: ['rain', 'tornado', 'lighthouse'],
  },
  mobius: {
    name: 'Möbius strip with ants',
    shows: 'A Möbius strip turning in space while five ants walk along it. The strip has half a twist, so an ant that keeps walking visits both sides without crossing an edge.',
    fits: 'It suits anything without an end: a cycle, a feedback loop, a subscription. The ants are the second pen, and small, so give it at least 300 pixels.',
    near: ['torus', 'knot', 'tesseract'],
  },
  bicycle: {
    name: 'Man riding a bicycle',
    shows: 'A man in a cap riding a bicycle over a hill, scarf flying. He pedals up and freewheels down with his feet off the pedals, and trees and a house go by behind him.',
    fits: 'Wide, with the rider in the middle, so it works as a band above a footer or at the end of a long page. The bicycle itself is the second pen.',
    near: ['train', 'windmill', 'gears'],
  },
};

/** The first sentence of what it shows: enough for a list. */
export const firstSentence = (text: string) => text.match(/^.*?[.](?= |$)/)?.[0] ?? text;
