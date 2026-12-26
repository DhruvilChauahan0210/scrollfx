'use client';

import { CopyButton } from '@/components/site/copy-button';
import { FRAMEWORKS, FRAMEWORK_LABEL } from '@/lib/frameworks';
import { BY_NAME, SITE_URL, svelteInstallCommand } from '@/lib/site';
import { setFramework, useFramework } from './framework';

const mono = 'font-mono text-[11.5px] leading-[1.6]';

/** A line or a few of code to take away. */
function Take({ text }: { text: string }) {
  return (
    <div className="mt-3 flex items-start border border-[var(--hair)]">
      <pre tabIndex={0} className={`min-w-0 flex-1 overflow-x-auto py-2 pl-3 outline-none [scrollbar-width:none] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${mono}`}>{text}</pre>
      <CopyButton text={text} className="m-0.5 shrink-0" />
    </div>
  );
}

/** The general notes of the set: everything on the site by its name, for a person at a terminal and for their agent. */
export function ByName() {
  const fw = useFramework();
  const notes = fw === 'svelte'
    ? [
        ['By its address', <>The shadcn-svelte CLI takes an address, not a name. The sheet’s name goes at the end.</>, svelteInstallCommand('chart-line')],
        ['Everything there is', <>The whole list, with a description of each, is one file.</>, `${SITE_URL}/r/svelte/registry.json`],
        ['With an agent', <>shadcn-svelte has no MCP server. Give your agent this page instead: it lists every drawing, section and component, and how to add each.</>, `${SITE_URL}/llms.txt`],
      ] as const
    : [
        ['Once in a project', <>Tell the CLI where scrollfx is: add this to <code className={mono}>components.json</code>.</>, BY_NAME[fw].registries],
        ['Then by name', <>Any sheet here by the name beside its title in the list, any section or drawing by the last word of its address (a drawing has <code className={mono}>fx-</code> in front).</>, BY_NAME[fw].add('chart-line')],
        ['With an agent', <>{fw === 'vue' ? 'shadcn-vue’s' : 'shadcn’s'} MCP server lets it search and add from the same list. This sets up Claude Code; it also takes <code className={mono}>cursor</code>, <code className={mono}>vscode</code> and <code className={mono}>codex</code>. Restart it, then ask for “the pricing section from @scrollfx”.</>, BY_NAME[fw].mcp],
      ] as const;
  return (
    <section id="by-name" aria-labelledby="by-name-title" className="scroll-mt-20 border-t border-[var(--line)]">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-1 border-b border-[var(--hair)] px-5 py-2 sm:px-8 lg:px-12">
        <h2 id="by-name-title" className="drafting mr-auto text-muted-foreground">General notes · installing by name</h2>
        {FRAMEWORKS.map((f) => (
          <button key={f} type="button" aria-pressed={fw === f} onClick={() => setFramework(f)} className="drafting h-9 text-muted-foreground underline-offset-4 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring aria-pressed:text-foreground aria-pressed:underline">{FRAMEWORK_LABEL[f]}</button>
        ))}
      </div>
      <ol className="grid grid-cols-[minmax(0,1fr)] lg:grid-cols-3">
        {notes.map(([title, says, text], i) => (
          <li key={title} className="min-w-0 border-[var(--hair)] px-5 py-6 max-lg:[&+li]:border-t sm:px-8 lg:px-8 lg:first:pl-12 lg:[&+li]:border-l">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.12em]"><span className="mr-2 text-muted-foreground">{i + 1}</span>{title}</h3>
            <p className="mt-2 text-pretty text-[13px] leading-relaxed text-muted-foreground">{says}</p>
            <Take text={text} />
          </li>
        ))}
      </ol>
    </section>
  );
}
