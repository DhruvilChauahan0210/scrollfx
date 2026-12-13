import { InkAnnotation } from '@/registry/ui/ink-annotation';
import type { Example } from './types';

const Clause = ({ children }: { children: React.ReactNode }) => (
  <p className="max-w-[26rem] text-pretty font-serif text-[19px] leading-[1.55] tracking-[-0.01em] text-foreground/90">{children}</p>
);

export const examples: Example[] = [
  {
    name: 'default',
    title: 'Arrow',
    description: 'Written in the margin to the right, then an arrow from the first line to what it is about. The arrow follows the words, at the same pen speed.',
    Component: (pen) => (
      <div className="sm:pr-[19rem]">
        <InkAnnotation {...pen} text={'billed yearly;\n$22 monthly'}>
          <p className="font-serif text-[clamp(3.5rem,7vw,5.5rem)] leading-none tracking-[-0.045em]">
            $18<span className="ml-2 align-baseline font-sans text-lg tracking-normal text-muted-foreground">/ month</span>
          </p>
        </InkAnnotation>
      </div>
    ),
  },
  {
    name: 'bracket',
    title: 'Bracket',
    description: 'A brace drawn down the margin beside a paragraph, its point towards the note: the whole clause, not one word.',
    Component: (pen) => (
      <div className="sm:pl-[15rem]">
        <InkAnnotation {...pen} side="left" pointer="bracket" text={'new since\nlast draft'} width={200} seed={3}>
          <Clause>
            Either party may end this agreement with thirty days’ notice in writing. Fees paid for the current term are refunded pro rata.
          </Clause>
        </InkAnnotation>
      </div>
    ),
  },
  {
    name: 'circle',
    title: 'Circle',
    description: 'A loop round one word, and the note over it. `target` picks the word out of what is wrapped; it also takes a ref or an element anywhere in the page.',
    Component: (pen) => (
      <div className="pt-24">
        <InkAnnotation {...pen} target="em" side="above" pointer="circle" text="or Monday?" seed={4}>
          <h3 className="font-serif text-[clamp(2rem,4vw,3rem)] leading-[1.1] tracking-[-0.03em]">
            The release ships on <em className="not-italic">Friday</em>.
          </h3>
        </InkAnnotation>
      </div>
    ),
  },
  {
    name: 'underline',
    title: 'Underline, in print',
    description: 'Hershey’s roman, an upright print hand, under an underlined phrase. `font="italic"` slants it.',
    Component: (pen) => (
      <div className="pb-20">
        <InkAnnotation {...pen} target="em" side="below" pointer="underline" font="roman" size={34} width={540} text="the day before, at the latest" seed={2}>
          <p className="font-serif text-[clamp(1.6rem,3vw,2.3rem)] leading-[1.25] tracking-[-0.02em]">
            Cancel <em className="not-italic">before the renewal date</em>.
          </p>
        </InkAnnotation>
      </div>
    ),
  },
  {
    name: 'alone',
    title: 'On its own',
    description: 'No target and no pointer: a note in the flow, a postscript written in as you read.',
    Component: (pen) => <InkAnnotation {...pen} pointer="none" font="italic" size={44} width={420} text="P.S. the pen is the animation." />,
  },
];
