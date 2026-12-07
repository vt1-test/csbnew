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
    <html lang="en" data-scroll-behavior="smooth">
      <body className="min-h-screen bg-ink-50 font-sans text-ink-900 antialiased">{children}</body>
    </html>
  );
}
