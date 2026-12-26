import type { Framework } from '@/lib/frameworks';
import { SHADCN } from '@/lib/site';

/** What a project needs once, before any install command here works in it. */
export function NewProject({ fw }: { fw: Framework }) {
  const { cli, name, docs } = SHADCN[fw];
  return (
    <>
      New project? Run <code className="whitespace-nowrap font-mono">npx {cli}@latest init</code> first (<a href={docs} className="underline underline-offset-4 hover:text-foreground">{name} docs</a>).
    </>
  );
}
