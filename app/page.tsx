import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

const FEATURES = [
  ['Flash Cards', 'Flip through every term until the definition sticks.'],
  ['Quiz', 'Auto-generated multiple-choice questions from the glossary.'],
  ['Matching', 'Pair terms with definitions and learn from every miss.'],
  ['Crossword', 'A real crossword built from the course vocabulary.'],
  ['Adventure', 'Defeat enemies by answering correctly under pressure.'],
  ['Certificates', 'Pass every core activity and earn a verifiable certificate.'],
];

export default async function LandingPage() {
  let signedIn = false;

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    signedIn = Boolean(user);
  } catch {
    // The landing page remains usable if Supabase is not configured yet.
  }

  // Redirect outside the try block: redirect() works by throwing.
  if (signedIn) redirect('/dashboard');

  return (
    <main>
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-sm font-black text-white">
            SF
          </span>
          <span className="text-xl font-extrabold tracking-tight text-slate-900">SkillForge</span>
        </Link>
        <nav className="flex items-center gap-2 text-sm">
          <Link href="/login" className="rounded-lg px-4 py-2 font-medium text-slate-700 hover:bg-slate-100">
            Sign in
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700"
          >
            Get started
          </Link>
        </nav>
      </header>

      <section className="mx-auto max-w-4xl px-4 pb-16 pt-20 text-center sm:px-6 sm:pt-24">
        <span className="inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-indigo-700">
          Vocabulary that sticks
        </span>
        <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-950 sm:text-6xl">
          Learn the vocabulary.
          <span className="block text-indigo-600">Prove you know it.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-slate-600">
          Six interactive activities generated from one glossary, with progress tracking, a learner
          dashboard and certificates employers can verify.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/register"
            className="rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            Create a free account
          </Link>
          <Link
            href="/login"
            className="rounded-xl border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50"
          >
            Sign in
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 pb-20 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
        {FEATURES.map(([title, description], index) => (
          <div
            key={title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white">
              {String(index + 1).padStart(2, '0')}
            </span>
            <h2 className="mt-4 font-semibold text-slate-900">{title}</h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">{description}</p>
          </div>
        ))}
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-3">
          <div>
            <h2 className="text-2xl font-bold">Built for real practice</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Every activity is generated from the same glossary, so learners meet the same ideas in
              different formats instead of memorising one screen.
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-bold">Progress you can see</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Best scores, attempt history and course completion are tracked automatically. Staff can
              see the same data in the admin console.
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-bold">Certificates that verify</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Pass all four core activities to issue a certificate with a unique public verification
              code and downloadable PDF.
            </p>
          </div>
        </div>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6">
        <span>© {new Date().getFullYear()} SkillForge</span>
        <span>Original course content · Built with Next.js and Supabase</span>
      </footer>
    </main>
  );
}
