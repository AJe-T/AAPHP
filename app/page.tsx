import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { cn, FOCUS_RING } from '@/lib/utils';
import { APP_MODULES, APP_NAME } from '@/modules/registry';

export default function HomePage() {
  return (
    <div className="mx-auto flex w-full max-w-screen-2xl flex-col gap-6 px-4 py-8 md:px-8">
      <div>
        <h1 className="text-2xl font-semibold">{APP_NAME}</h1>
        <p className="mt-1 text-muted-foreground">Pick a module to get started.</p>
      </div>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {APP_MODULES.map((m) => (
          <li key={m.id}>
            <Link
              href={m.href}
              className={cn(
                'surface group flex h-full flex-col gap-3 p-5 transition hover:-translate-y-0.5 hover:border-primary/50',
                FOCUS_RING,
              )}
            >
              <span className="flex size-9 items-center justify-center rounded-md bg-primary/10 text-primary">
                <m.icon className="size-5" aria-hidden />
              </span>
              <span className="text-base font-semibold">{m.title}</span>
              <span className="text-muted-foreground">{m.description}</span>
              <span className="mt-auto inline-flex items-center gap-1 font-medium text-primary">
                Open <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
