import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { highlight } from '@/lib/highlight';
import { EFFECTS } from '@/registry/fx';

/** One file a drawing, fetched when it is opened: together they weigh megabytes, and most are never read. */
export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => EFFECTS.map((e) => ({ file: `${e.id}.json` }));

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const id = (await params).file.replace(/\.json$/, '');
  if (!EFFECTS.some((e) => e.id === id)) return new Response(null, { status: 404 });
  const text = readFileSync(join(process.cwd(), 'registry/fx', `${id}.ts`), 'utf8');
  return Response.json({ text, html: await highlight(text) });
}
