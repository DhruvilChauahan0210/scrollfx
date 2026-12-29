/**
 * The longer pages: what the thing in the drawing is and how it works, moment
 * by moment, and what people ask about it. For the drawings people look up by
 * name. Everything here is about the real thing, and says so where the drawing
 * is simpler than it.
 */

/** A name on the drawing: the words, the part they point at, and where the words go, in the drawing's own units. */
export type Mark = [label: string, part: [number, number], words: [number, number]];

export interface Step {
  /** The moment of the loop. Past 1 is the next time round. */
  at: number;
  name: string;
  text: string;
  marks: Mark[];
}

export interface More {
  /** The page's title in a search. */
  title: string;
  description: string;
  heading: string;
  lead: string;
  steps: Step[];
  questions: { q: string; a: string }[];
}

export const MORE: Record<string, More> = {
  piston: {
    title: 'Four-Stroke Engine Animation: Free GIF, Video and Code',
    description: 'A four-stroke engine cut open: intake, compression, power, exhaust. See what happens in each stroke, then save it as a GIF, a video or a picture, or copy the code. Free.',
    heading: 'How a four-stroke engine works',
    lead: 'Four trips of the piston, two turns of the crank, one push. Scroll to turn the engine and stop at each stroke.',
    steps: [
      { at: 0.125, name: 'Intake', text: 'The piston goes down with the inlet valve open. The space above it grows, the pressure in it falls, and air with a mist of petrol is pushed in from outside.', marks: [['Inlet valve, open', [176, 90], [122, 62]], ['Air and fuel', [214, 112], [288, 100]], ['Piston, going down', [226, 154], [288, 160]]] },
      { at: 0.4, name: 'Compression', text: 'Both valves are shut and the piston comes back up. In a petrol engine the mixture ends up in about a tenth of the space it had, hot and ready to burn.', marks: [['Both valves shut', [179, 84], [122, 62]], ['Mixture, squeezed', [214, 112], [288, 100]], ['Piston, coming up', [226, 146], [288, 160]]] },
      { at: 0.56, name: 'Power', text: 'A spark lights the mixture just before the piston reaches the top. The burning gas expands and drives the piston down. This is the only one of the four strokes that gives anything to the crank.', marks: [['Spark plug', [200, 47], [200, 22]], ['Burning gas', [222, 104], [288, 100]], ['Crankshaft', [200, 223], [292, 232]]] },
      { at: 0.875, name: 'Exhaust', text: 'The exhaust valve opens and the piston, on its way up again, pushes the burnt gas out. Then the inlet valve opens and it all starts over.', marks: [['Exhaust valve, open', [224, 90], [280, 62]], ['Burnt gas', [186, 112], [118, 100]], ['Piston, coming up', [174, 154], [118, 160]]] },
    ],
    questions: [
      { q: 'What are the four strokes, in order?', a: 'Intake, compression, power, exhaust. A stroke is one trip of the piston from one end of the cylinder to the other. People remember it as suck, squeeze, bang, blow.' },
      { q: 'Why does the crank turn twice for one spark?', a: 'Each stroke is half a turn of the crank, so four strokes are two full turns. The camshaft that opens the valves goes round once in the same time: it turns at half the speed of the crank.' },
      { q: 'What moves the piston in the other three strokes?', a: 'The weight that is already turning: the flywheel and the counterweight on the crank carry it through. In an engine with four cylinders, one of them is always on its power stroke.' },
      { q: 'How is a diesel engine different?', a: 'It has the same four strokes and no spark plug. It takes in air alone, squeezes it much harder, and sprays the fuel into air hot enough to light it. This drawing has a spark plug, so it is a petrol engine.' },
      { q: 'Can I use the animation in a lesson or a presentation?', a: 'Yes. Save the GIF and insert it as a picture in PowerPoint, Keynote or Google Slides, or save the video. To talk about one stroke, hold the drawing there with the slider and save a picture.' },
    ],
  },
  dna: {
    title: 'DNA Animation: Free GIF, Video and Code',
    description: 'A DNA double helix, turning. What the strands, the base pairs and the two grooves are, and the animation as a free GIF, a video, a picture or code for a web page.',
    heading: 'What you are looking at',
    lead: 'Two strands, the pairs between them, and a twist that is not quite even. Scroll to turn it.',
    steps: [
      { at: 0.1, name: 'Two strands', text: 'Each ribbon is a chain of sugar and phosphate, the backbone. The two run in opposite directions and twist to the right, like an ordinary screw. The real thing is about two millionths of a millimetre across.', marks: [['One backbone', [275, 74], [275, 20]], ['The other', [316, 231], [316, 280]]] },
      { at: 0.35, name: 'Base pairs', text: 'Every rung is two bases that meet in the middle. There are four kinds, and each has one partner: A with T, C with G. So one strand is enough to write out the other, which is how DNA is copied.', marks: [['A base', [339, 104], [339, 18]], ['Its partner', [346, 176], [346, 280]]] },
      { at: 0.6, name: 'Two grooves', text: 'The strands are not opposite each other, so the gaps between them are uneven: a wide one, then a narrow one. Many proteins read DNA in the wide one, the major groove, without opening it.', marks: [['Major groove', [226, 90], [204, 22]], ['Minor groove', [350, 72], [372, 14]]] },
      { at: 0.85, name: 'One full turn', text: 'In a cell one turn takes about ten and a half pairs and is 3.5 millionths of a millimetre long. The drawing has eleven pairs to a turn, so that they come out whole.', marks: [['One turn starts', [213, 80], [213, 22]], ['and ends', [461, 55], [461, 12]]] },
    ],
    questions: [
      { q: 'Is the helix twisted the right way?', a: 'Yes, to the right, as in the usual form of DNA (called B-DNA). It is a common mistake in pictures of DNA to draw it as a mirror image, twisted to the left.' },
      { q: 'What do the two colours mean?', a: 'Each pair has one half in each pen, to show that a base always sits opposite a different one. They do not stand for A, C, G or T, so it cannot be read as a real sequence.' },
      { q: 'Why does the video or GIF not jump when it repeats?', a: 'In one loop the helix moves along by exactly one turn, so the last moment runs into the first. That holds for the file too.' },
      { q: 'Can I have it without a background?', a: 'Yes. Choose one of the see-through papers above and save the GIF or the picture. A video cannot be see-through in a way that works everywhere: for one, take the green screen and remove the green in your editor.' },
      { q: 'Can I use it as the background of a website header?', a: 'It is made for that: it is wide, and runs off both sides. Install it, or use the code on this page. As code it is sharp at any size and takes the text colour of the page.' },
    ],
  },
  gears: {
    title: 'Gears Animation: Free GIF, Video and Code',
    description: 'Three gears of 24, 12 and 16 teeth that really mesh. How gears change speed and direction, and the animation as a free GIF, a video, a picture or code.',
    heading: 'How a gear train works',
    lead: 'Two wheels that mesh pass the same number of teeth. Everything else follows from that. Scroll to turn them.',
    steps: [
      { at: 0.04, name: 'The teeth mesh', text: 'One tooth goes by on the first wheel, one tooth goes by on the second. It cannot slip, as a belt can. For that all the teeth have to be the same size, whatever the size of the wheel.', marks: [['The teeth meet', [195, 116], [150, 28]]] },
      { at: 0.22, name: 'The small one is faster', text: 'The first wheel has 24 teeth and the red one 12. For the big wheel to pass all of its teeth once, the small one has to go round twice.', marks: [['24 teeth, one turn', [126, 250], [126, 280]], ['12 teeth, two turns', [230, 47], [230, 20]]] },
      { at: 0.4, name: 'Each one turns the next backwards', text: 'Where two wheels touch, their teeth move the same way, so the wheels themselves turn opposite ways. With a third wheel in the row, the first and the last turn the same way again.', marks: [['Clockwise', [126, 250], [126, 280]], ['Anticlockwise', [230, 47], [230, 20]], ['Clockwise again', [303, 217], [303, 250]]] },
      { at: 0.58, name: 'The one in the middle does not count', text: 'The last wheel has 16 teeth and turns 24 ÷ 16 = 1.5 times as fast as the first. The 12 teeth in between cancel out: a wheel like the red one, an idler, changes the direction and not the speed.', marks: [['24', [126, 250], [126, 280]], ['Idler', [230, 47], [230, 20]], ['16, so 1.5 times as fast', [303, 217], [303, 250]]] },
      { at: 0.76, name: 'Speed is paid for in force', text: 'What turns 1.5 times as fast turns with only two thirds of the twisting force, and a little less for friction. Turn the last wheel instead and it goes the other way: slower, and stronger. That is what the low gear of a bicycle is for.', marks: [['Slow and strong', [126, 250], [126, 280]], ['Fast and weak', [303, 217], [303, 250]]] },
    ],
    questions: [
      { q: 'How do I work out a gear ratio?', a: 'Divide the teeth of the driven wheel by the teeth of the wheel that drives it. Here that is 16 ÷ 24, or 2:3. Two turns of the first wheel give three turns of the last.' },
      { q: 'Do the teeth in this drawing really mesh?', a: 'Yes. Each wheel’s size, speed and starting angle are worked out from its number of teeth, so a tooth always meets a gap. The teeth have straight sides to keep the drawing light; real ones are curved, usually in a shape called an involute, so that they roll on each other smoothly.' },
      { q: 'Can three gears in a ring turn?', a: 'No. Each pair has to turn opposite ways, and with three in a closed ring two neighbours would have to turn the same way. They lock. It works with four, or any even number.' },
      { q: 'Can I use it as a loading or settings icon?', a: 'As a picture on a settings or “working on it” page, yes. For a tiny icon it has too many lines: below about 150 pixels they run together.' },
      { q: 'Can I change the number of teeth?', a: 'In the code, yes: the three numbers stand in one line, and the sizes and speeds follow from them. For a loop without a jump, the number of turns has to come out whole for every wheel.' },
    ],
  },
  escapement: {
    title: 'Clock Escapement Animation: How It Works, GIF and Code',
    description: 'The part of a pendulum clock that ticks, one claw at a time. How an anchor escapement works, step by step, with the animation as a free GIF, a video, a picture or code.',
    heading: 'How an escapement works',
    lead: 'A weight or a spring wants to turn the wheel all at once. The escapement lets it go one small step at a time. Scroll to swing the pendulum.',
    steps: [
      { at: 0.02, name: 'Held', text: 'The pendulum is at one end of its swing. The anchor above the wheel is fixed to it, and leans with it, so its left claw sits between two teeth. The wheel is pushed all the time, and cannot move.', marks: [['Left claw holds a tooth', [161, 99], [112, 78]], ['Pendulum', [228, 254], [288, 226]]] },
      { at: 0.098, name: 'Let go', text: 'As the pendulum passes the middle, the claw lifts off its tooth and the wheel jumps forward. On its way out the tooth gives the claw a small push. That push is what keeps the pendulum swinging.', marks: [['The tooth slips out', [163, 97], [112, 78]], ['Escape wheel, turning', [238, 170], [290, 190]]] },
      { at: 0.135, name: 'Tick', text: 'After half a tooth the wheel runs into the other claw, which has come down in the meantime. It stops dead. That small knock is the tick.', marks: [['Right claw catches one', [239, 99], [290, 78]]] },
      { at: 0.27, name: 'Tock', text: 'The pendulum swings back, the right claw lets go and the left one catches the next tooth. One swing there and one back let exactly one tooth past.', marks: [['Left claw again', [161, 99], [112, 78]], ['One tooth further', [200, 84], [290, 60]]] },
      { at: 0.52, name: 'Counting', text: 'The rest of a clock only counts these steps. The wheel here has 15 teeth, so at one swing a second it goes round in 30 seconds. With 30 teeth it goes round in a minute, and can carry the second hand.', marks: [['15 teeth', [200, 200], [118, 232]]] },
    ],
    questions: [
      { q: 'What does an escapement do?', a: 'Two jobs. It lets the wheels of the clock move on by one small, equal step at each swing, and it hands the pendulum a little energy each time to make up for friction and air.' },
      { q: 'Which kind of escapement is this?', a: 'An anchor escapement, named after the shape of the part with the two claws. It dates from the second half of the 17th century, and is usually credited to Robert Hooke or to the clockmaker William Clement.' },
      { q: 'What other kinds are there?', a: 'The verge is the oldest, from the Middle Ages. The deadbeat, made well known by George Graham around 1715, stops the wheel from being nudged backwards and keeps better time. The lever, invented by Thomas Mudge around 1755, is in nearly every mechanical watch, with a balance wheel in place of the pendulum.' },
      { q: 'Why does a longer pendulum make a clock slower?', a: 'The time of a swing depends on the length of the pendulum, and hardly at all on how heavy it is or how far it swings. A pendulum of about one metre takes one second for each swing, which is why old standing clocks are so tall.' },
      { q: 'Can I show it one step at a time?', a: 'Yes. Hold it with the slider and save a picture of each moment, or install it and give it the moment you want with at={0.098}. With trigger="scroll" the reader swings the pendulum.' },
    ],
  },
  tesseract: {
    title: 'Tesseract Animation: Rotating 4D Cube GIF, Video and Code',
    description: 'A tesseract, the cube with a fourth direction, turning inside out. What you are seeing, step by step, and the animation as a free GIF, a video, a picture or code.',
    heading: 'How to read a tesseract',
    lead: 'A cube inside a cube is a shadow. The thing itself has four directions, all at right angles. Scroll to turn it through the fourth.',
    steps: [
      { at: 0.02, name: 'Two cubes of the same size', text: 'The small cube is not smaller. It is further away, in a direction we cannot point to, and looks small as the far end of a corridor does. Red bars join each corner of one to the same corner of the other.', marks: [['Near cube', [298, 70], [338, 46]], ['Far cube', [178, 97], [74, 70]], ['The fourth direction', [272, 92], [340, 122]]] },
      { at: 0.25, name: 'A quarter of the way', text: 'Nothing here bends or stretches. All 32 edges stay the same length and all the corners stay square. Only the shadow changes, just as the shadow of a wire cube does when you turn it.', marks: [['As long as before', [252, 56], [218, 16]]] },
      { at: 0.5, name: 'Edges change places', text: 'It looks like a cube in a cube again, with the red bars somewhere else. They used to join the two cubes and now they are sides of them. No direction is special: any four that meet at a corner would do.', marks: [['Red, and now a side', [133, 68], [92, 36]]] },
      { at: 0.98, name: 'Inside out', text: 'After half a turn the red bars join the cubes once more. But the cube that was inside is now outside, and nothing has passed through anything. In three directions there would be no room for that.', marks: [['Was the far cube', [292, 66], [338, 44]], ['Was the near one', [168, 98], [74, 66]]] },
    ],
    questions: [
      { q: 'What is a tesseract?', a: 'A cube with one more direction. Pull a point along to make a line, the line sideways to make a square, the square upwards to make a cube. Pull the cube in a fourth direction, at right angles to the other three, and you have a tesseract.' },
      { q: 'How many corners, edges and faces does it have?', a: '16 corners, 32 edges, 24 square faces and 8 cubes. Four edges meet at every corner.' },
      { q: 'Is the fourth dimension time?', a: 'Not here. In physics time is often treated as a fourth dimension, but a tesseract has four directions in space. The movement in the animation is only the turning.' },
      { q: 'Is the drawing correct, or only made to look right?', a: 'It is worked out: 16 real corners in four coordinates, turned, and then projected twice, from four directions to three and from three to the flat page. The bars are drawn from back to front, so that they pass each other in the right order.' },
      { q: 'Can I have the GIF with a black background?', a: 'Yes. Choose black, or see-through with light ink, under the drawing, and then save the GIF. The red can be any of the five pens.' },
    ],
  },
  cradle: {
    title: 'Newton’s Cradle Animation: Free GIF, Video and Code',
    description: 'One ball in, one ball out. Why Newton’s cradle does that, moment by moment, and the animation as a free GIF, a video, a picture or code for a web page.',
    heading: 'Why one ball in means one ball out',
    lead: 'The three in the middle seem to do nothing. They do the most important part. Scroll to swing it.',
    steps: [
      { at: 0, name: 'Lifted', text: 'The first ball is pulled up. It has the energy of its height, and as it falls that turns into speed.', marks: [['Lifted ball', [38, 160], [38, 134]], ['Four at rest', [200, 186], [200, 128]]] },
      { at: 0.25, name: 'The hit', text: 'It reaches the row at its fastest and stops. The blow runs through the steel as a wave, far quicker than the eye can follow, and each ball presses on the next for a moment.', marks: [['The hit', [143, 206], [72, 168]], ['The blow goes through', [200, 186], [200, 128]]] },
      { at: 0.5, name: 'Out at the other end', text: 'The last ball has nothing beyond it to press on, so it leaves, with nearly the speed the first one came in with. It climbs to nearly the same height.', marks: [['Nearly as high', [362, 160], [362, 134]], ['Have hardly moved', [200, 186], [200, 128]]] },
      { at: 0.75, name: 'And back', text: 'It falls, hits, and sends the first ball out again. In the drawing that goes on for ever. A real one loses a little at every click, as sound and as heat, until all five sway together and stop.', marks: [['The hit', [257, 206], [328, 168]]] },
    ],
    questions: [
      { q: 'Which law does Newton’s cradle show?', a: 'Two that have to hold together: momentum is conserved and, with hard steel balls, so is nearly all the energy of movement. The push from ball to ball is also a good example of Newton’s third law, that every action has an equal and opposite reaction.' },
      { q: 'Why does one ball come out, and not two at half the speed?', a: 'Two balls at half the speed would have the right momentum but only half the energy, because energy goes with the square of the speed. One ball at full speed fits both.' },
      { q: 'What happens with two balls?', a: 'Lift two and two come out on the other side. With three, three come out: the one in the middle takes part in both swings.' },
      { q: 'Did Newton invent it?', a: 'No. Edme Mariotte showed experiments of this kind in the 17th century, and Newton mentions him in the Principia. The desk toy, with its name, is from the 1960s.' },
      { q: 'Can I use it as a loader?', a: 'Yes, it has the right beat: a click every 1.3 seconds. Save the GIF, or install it and set speed={1.5} for something quicker. People who ask for less motion see it standing still.' },
    ],
  },
  mobius: {
    title: 'Möbius Strip Animation: Free GIF, Video and Code',
    description: 'A Möbius strip turning, with five ants walking on its only side. Why it has one side and one edge, and the animation as a free GIF, a video, a picture or code.',
    heading: 'Why it has only one side',
    lead: 'Take a strip of paper, give one end half a turn, and glue the ends together. Scroll to turn it and move the ants along.',
    steps: [
      { at: 0.05, name: 'Half a twist', text: 'Without the twist the ends would make a plain ring, with an inside and an outside. With it, the inside of one end is glued to the outside of the other.', marks: [['The strip turns over here', [104, 172], [92, 252]]] },
      { at: 0.3, name: 'One side', text: 'So an ant that walks straight on comes back to where it started, but on the other face of the paper. It walks round once more and is where it began. It has been everywhere and never crossed an edge.', marks: [['An ant', [195, 100], [195, 36]], ['Another ant', [140, 200], [140, 268]]] },
      { at: 0.55, name: 'One edge', text: 'Follow the rim with a finger and the same thing happens: after one time round you are on the opposite rim, after two you are back. What looks like two edges is one line, twice as long.', marks: [['This edge', [215, 59], [215, 26]], ['is this edge', [196, 174], [196, 156]]] },
      { at: 0.8, name: 'Cut it in half', text: 'Cut along the middle, where the ants walk, and it does not fall in two. You get one longer band, with two full twists in it. It is worth trying with paper and scissors.', marks: [['Cut along here', [98, 168], [92, 48]]] },
    ],
    questions: [
      { q: 'How do I make a Möbius strip?', a: 'Cut a long strip of paper, about ten times as long as it is wide. Hold the ends together as if for a ring, turn one of them over, and tape them. Draw a line along the middle without lifting the pen and it comes back to its start, on “both” sides.' },
      { q: 'Who discovered it?', a: 'Two German mathematicians, independently, in 1858: August Ferdinand Möbius and Johann Benedict Listing. Bands with a half twist are older than that; there is one in a Roman mosaic.' },
      { q: 'What is it used for?', a: 'Belts have been made this way so that both faces wear equally, and tape loops so that both sides could be recorded on. The recycling symbol, three arrows chasing each other, is usually drawn as a Möbius strip.' },
      { q: 'What if I cut it a third of the way in?', a: 'The scissors go round twice before they meet their start, and you get two bands linked together: a Möbius strip as long as the first one, and a thinner band twice as long.' },
      { q: 'Can I have it without the ants?', a: 'In the code, yes: they are one block, marked with a comment about the ants, and the strip does not need it.' },
    ],
  },
  eclipse: {
    title: 'Solar Eclipse Animation: Free GIF, Video and Code',
    description: 'A total eclipse of the sun from first bite to diamond ring. What happens at each stage, when the next ones are, and the animation as a free GIF, a video, a picture or code.',
    heading: 'What happens in a total solar eclipse',
    lead: 'It takes two to three hours in the sky, and twelve seconds here. Scroll to move the moon.',
    steps: [
      { at: 0.09, name: 'First contact', text: 'The moon takes a first small bite out of the sun. The moon itself cannot be seen: its lit side faces away from us. For most of an hour, hardly anyone would notice without eclipse glasses.', marks: [['The moon, unseen', [240, 122], [300, 150]]] },
      { at: 0.27, name: 'Partial', text: 'The sun shrinks to a crescent and the light turns thin and cool. The gaps between the leaves of a tree throw hundreds of small crescents on the ground.', marks: [['What is left of the sun', [160, 118], [92, 160]], ['The sky darkens', [282, 60], [318, 30]]] },
      { at: 0.5, name: 'Totality', text: 'The last light goes out and the corona appears, the sun’s own outer atmosphere, a million times fainter than its face. Planets and bright stars come out. It lasts a few minutes, never more than seven and a half.', marks: [['The corona', [262, 66], [320, 36]], ['The moon’s dark side', [176, 134], [92, 176]]] },
      { at: 0.615, name: 'The diamond ring', text: 'Sunlight breaks through a valley at the edge of the moon: one bright point on a thin ring. Totality is over, and it is time to put the glasses back on.', marks: [['First light', [246, 98], [310, 70]]] },
      { at: 0.88, name: 'It clears', text: 'The moon moves off the way it came on, for another hour or so. In this place it may be centuries until the next one: any one spot on Earth sees a total eclipse about once in 375 years, on average.', marks: [] },
    ],
    questions: [
      { q: 'When are the next total solar eclipses?', a: 'On 2 August 2027, across southern Spain, North Africa and the Arabian Peninsula, with more than six minutes of totality near Luxor in Egypt. Then on 22 July 2028, across Australia and New Zealand.' },
      { q: 'How can the moon cover the sun?', a: 'By coincidence. The sun is about 400 times as wide as the moon and about 400 times as far away, so they look almost the same size. When the moon is at the far end of its path it looks a little too small, and leaves a ring of sun around it: an annular eclipse.' },
      { q: 'Why is there not one every month?', a: 'The moon’s path is tilted by about five degrees to the Earth’s path round the sun. At most new moons it passes above or below the sun.' },
      { q: 'Is it safe to look at?', a: 'Only through proper eclipse glasses (marked ISO 12312-2) or a solar filter, except during totality itself, when the sun is completely covered. Sunglasses are not enough, and neither is a camera without a filter. The animation is safe for everybody.' },
      { q: 'Can I use it in PowerPoint?', a: 'Yes. Save the GIF and insert it as a picture, or save the video. For one slide per stage, hold the drawing with the slider and save a picture of each.' },
    ],
  },
  hourglass: {
    title: 'Hourglass Animation: Free GIF, Video and Code',
    description: 'An hourglass that runs out, turns over and starts again. How one keeps time, and the animation as a free GIF with or without a background, a video, a picture or code.',
    heading: 'How an hourglass keeps time',
    lead: 'It works because sand does not behave like water. Scroll to let it run.',
    steps: [
      { at: 0.04, name: 'Turned over', text: 'All the sand is at the top and a thin stream starts through the neck. The width of the neck, the size of the grains and how much sand there is set the time. Nothing else needs adjusting.', marks: [['Sand', [170, 88], [110, 80]], ['Neck', [204, 150], [292, 150]]] },
      { at: 0.4, name: 'Half way', text: 'Water would run slower and slower as its level fell. Sand does not: the grains lean on the glass, the walls carry most of the weight, and the stream stays even from beginning to end.', marks: [['A dip above the neck', [200, 112], [292, 92]], ['An even stream', [201, 172], [292, 172]]] },
      { at: 0.7, name: 'Nearly out', text: 'Below, the sand piles up in a cone. Dry sand always settles at about the same slope, a little over thirty degrees: when it gets steeper, the top slides down.', marks: [['Last of the sand', [200, 138], [292, 126]], ['The heap', [186, 184], [110, 200]]] },
      { at: 0.93, name: 'Over it goes', text: 'Turned on its head it is ready again at once, with no spring, no battery and no winding. That, and not minding the waves, made it a good clock to take to sea.', marks: [['Full bulb goes up', [140, 150], [70, 60]]] },
    ],
    questions: [
      { q: 'How do I get an hourglass GIF without a background?', a: 'Choose “See-through, dark ink” for a light page or “See-through, light ink” for a dark one, and press Save GIF. A GIF’s edges are either on or off, so if you know the colour it will sit on, a plain paper looks a little smoother.' },
      { q: 'How long is the loop?', a: 'Twelve seconds: nearly ten for the sand and under two for the turn. In code speed={2} makes it six. It shows that time is passing, not how much is left.' },
      { q: 'Can it follow real progress, or a countdown?', a: 'Yes, in code. Give it the moment to hold: at={progress * 0.8} runs the sand from full to empty as progress goes from 0 to 1.' },
      { q: 'Can I use it as a loading spinner?', a: 'For waits of several seconds, yes. For a short wait a plain spinner is better: nobody should have to watch a whole glass run out for something that takes one second.' },
      { q: 'How old is the hourglass?', a: 'The first certain picture of one is in a fresco in Siena, painted by Ambrogio Lorenzetti in 1338. It was used on ships, in churches and in kitchens long after there were clocks.' },
    ],
  },
  globe: {
    title: 'Spinning Globe Animation: Free GIF, Video and Code',
    description: 'A desk globe that turns on its tilted stand, drawn in two pens. Free as a GIF with or without a background, a video, a picture, or code for React, Vue, Svelte or any page.',
    heading: 'What the globe shows',
    lead: 'It leans as the Earth leans and turns the way the Earth turns. Scroll to spin it.',
    steps: [
      { at: 0, name: 'It leans', text: 'The Earth’s axis is tilted by about 23.4 degrees, and a desk globe is tilted to match. That lean gives us the seasons: for half of the year the north leans towards the sun, for the other half the south.', marks: [['North Pole', [245, 23], [300, 16]], ['Equator', [139, 118], [72, 76]]] },
      { at: 0.25, name: 'It turns to the east', text: 'Seen with north at the top, the land moves from left to right. So the sun comes up in the east, and it is midday in Africa hours before it is midday in the Americas.', marks: [['The Americas', [210, 80], [74, 60]]] },
      { at: 0.5, name: 'Mostly water', text: 'From this side there is hardly any land. The Pacific alone covers about a third of the globe, more than all the continents put together.', marks: [['The Pacific', [196, 130], [66, 90]]] },
      { at: 0.72, name: 'One line, one hour', text: 'The lines from pole to pole are 15 degrees apart. The Earth turns by one of those gaps in an hour, and by all 24 in a day. That is where time zones come from, before borders bend them.', marks: [['Asia', [204, 70], [78, 40]], ['One hour apart', [166, 184], [66, 210]]] },
    ],
    questions: [
      { q: 'How do I add a spinning globe to my website?', a: 'Three ways. Save the GIF and use it like any picture. Run the install line above, for React, Vue or Svelte, and paste the line of code under it. Or copy the drawing’s own code. As code it is sharp at any size, follows light and dark, and weighs a few kilobytes, with no 3D library.' },
      { q: 'Is it 3D?', a: 'It is worked out in three dimensions and drawn as lines on a flat canvas: every point has a longitude and a latitude, is turned, and is drawn only while it faces you. There is no WebGL in it, so it runs on old phones too.' },
      { q: 'Can I use it as a map?', a: 'No. Each continent is a few dozen points joined by a curve, and most islands are missing. It is a picture of a globe, not a source for borders or distances.' },
      { q: 'Can I turn it to one country?', a: 'To one longitude, yes: hold the moment with at. 0 faces the Greenwich line, 0.25 faces the Americas, 0.5 the Pacific and 0.72 Asia. In between, it is the degrees west divided by 360.' },
      { q: 'Can I get it with a transparent background?', a: 'Yes, as a GIF or a picture: choose one of the two see-through papers under the drawing. For video, choose the green screen and remove the green in your editor.' },
    ],
  },
};
