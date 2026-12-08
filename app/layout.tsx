import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'SkillForge', template: '%s · SkillForge' },
  description:
    'Interactive glossary learning: flash cards, quizzes, matching, crosswords and verifiable certificates.',
  applicationName: 'SkillForge',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="light"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("theme");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;var e=document.documentElement;e.classList.toggle("dark",d);e.dataset.theme=d?"dark":"light"}catch(e){}})()`,
          }}
        />
      </head>
      <body className="min-h-screen bg-canvas font-sans text-body antialiased">{children}</body>
    </html>
  );
}
