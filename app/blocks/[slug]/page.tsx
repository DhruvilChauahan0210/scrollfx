import type { Metadata } from 'next';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Header, Footer } from '@/components/site/header';
import { CopyButton } from '@/components/site/copy-button';
import { BlockTabs } from '@/components/site/block-tabs';
import { NewProject } from '@/components/site/new-project';
import { BLOCKS, getBlock, sectionUsage } from '@/lib/blocks';
import type { Framework } from '@/lib/frameworks';
import { highlight } from '@/lib/highlight';
import { installCommands } from '@/lib/site';

export function generateStaticParams() {
  return BLOCKS.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const block = getBlock((await params).slug);
  return block ? { title: `${block.name}, landing page block for shadcn/ui`, description: block.description } : {};
}

export default async function BlockPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const block = getBlock(slug);
  if (!block) notFound();
  const source = readFileSync(join(process.cwd(), 'registry/blocks', `${slug}.tsx`), 'utf8');
  const html = await highlight(source);
  const vueFile = join(process.cwd(), 'registry/vue', `${slug}.vue`);
  const vueSource = existsSync(vueFile) ? readFileSync(vueFile, 'utf8') : null;
  const vueHtml = vueSource ? await highlight(vueSource, 'vue') : null;
  const svelteFile = join(process.cwd(), 'registry/svelte', `${slug}.svelte`);
  const svelteSource = existsSync(svelteFile) ? readFileSync(svelteFile, 'utf8') : null;
  const svelteHtml = svelteSource ? await highlight(svelteSource, 'svelte') : null;

  return (
    <>
      <Header />
      <main className="mx-auto max-w-7xl px-6 py-12 sm:px-10">
        <Link href="/#plates" className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-3.5" /> All sections
        </Link>
        <h1 className="mt-8 font-serif text-[clamp(2.6rem,5vw,4.2rem)] leading-none tracking-[-0.03em]">{block.name}</h1>
        <p className="mt-5 max-w-2xl text-pretty text-lg text-muted-foreground">{block.description}</p>

        <div className="mt-10"><Install slug={slug} fw="react" /></div>
        {vueHtml && svelteHtml ? <p className="mt-4 text-xs text-muted-foreground">This is for React. For Vue or Svelte, open its tab below.</p> : null}

        <div className="mt-10">
          <BlockTabs
            slug={slug}
            tall={block.tall}
            preview={<iframe src={`/preview/${slug}`} title={`${block.name} preview`} className="size-full" loading="lazy" />}
            code={
              <div className="relative overflow-hidden rounded-[3px] border bg-card">
                <CopyButton text={source} className="absolute right-2 top-2 bg-background" />
                <div className="max-h-[640px] overflow-auto p-4 text-[13px] leading-relaxed [&_pre]:!m-0" dangerouslySetInnerHTML={{ __html: html }} />
              </div>
            }
            vue={
              vueSource && vueHtml ? (
                <div>
                  {/* The same block for Vue 3, installed with the shadcn-vue CLI. */}
                  <div className="mb-6"><Install slug={slug} fw="vue" /></div>
                  <div className="relative overflow-hidden rounded-[3px] border bg-card">
                    <CopyButton text={vueSource} className="absolute right-2 top-2 bg-background" />
                    <div className="max-h-[640px] overflow-auto p-4 text-[13px] leading-relaxed [&_pre]:!m-0" dangerouslySetInnerHTML={{ __html: vueHtml }} />
                  </div>
                </div>
              ) : undefined
            }
            svelte={
              svelteSource && svelteHtml ? (
                <div>
                  {/* The same block for Svelte 5, installed with the shadcn-svelte CLI. */}
                  <div className="mb-6"><Install slug={slug} fw="svelte" /></div>
                  <div className="relative overflow-hidden rounded-[3px] border bg-card">
                    <CopyButton text={svelteSource} className="absolute right-2 top-2 bg-background" />
                    <div className="max-h-[640px] overflow-auto p-4 text-[13px] leading-relaxed [&_pre]:!m-0" dangerouslySetInnerHTML={{ __html: svelteHtml }} />
                  </div>
                </div>
              ) : undefined
            }
          />
        </div>
      </main>
      <Footer />
    </>
  );
}

/** The install line for one framework, where the file lands, and the lines that put the section on a page. */
function Install({ slug, fw }: { slug: string; fw: Framework }) {
  const command = installCommands(slug)[fw];
  const { file, code } = sectionUsage(slug, fw);
  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-3 rounded-full border bg-card py-1.5 pl-5 pr-1.5 font-mono text-[13px]">
        <span className="select-none text-muted-foreground">$</span>
        <span className="truncate">{command}</span>
        <CopyButton text={command} className="ml-auto shrink-0" />
      </div>
      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
        Adds <code className="font-mono [overflow-wrap:anywhere]">{file}</code> and what it draws with, and installs svg-scroll-draw. <NewProject fw={fw} />
      </p>
      <div className="mt-4 flex items-start rounded-[3px] border bg-card">
        <pre tabIndex={0} aria-label="How to use it" className="min-w-0 flex-1 overflow-x-auto py-3 pl-5 font-mono text-[13px] leading-relaxed">{code}</pre>
        <CopyButton text={code} className="m-1.5 shrink-0" />
      </div>
    </div>
  );
}
