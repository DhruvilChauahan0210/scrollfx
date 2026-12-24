import { aiPrompt } from '@/lib/ai-prompt';
import { EFFECTS } from '@/registry/fx';

/** What "Copy for AI" copies, as a text file an agent can open by itself. */
export const dynamic = 'force-static';
export const dynamicParams = false;
export const generateStaticParams = () => EFFECTS.map((e) => ({ file: `${e.id}.md` }));

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const id = (await params).file.replace(/\.md$/, '');
  const e = EFFECTS.find((x) => x.id === id);
  if (!e) return new Response(null, { status: 404 });
  return new Response(aiPrompt(e), { headers: { 'content-type': 'text/markdown; charset=utf-8' } });
}
