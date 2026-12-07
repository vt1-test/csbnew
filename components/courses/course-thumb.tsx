import { cn } from '@/lib/utils';

function hash(value: string) {
  let result = 0;
  for (let index = 0; index < value.length; index += 1) {
    result = (result * 31 + value.charCodeAt(index)) | 0;
  }
  return Math.abs(result);
}

const palettes = [
  { background: '#1c1d1f', accent: '#a435f0', text: '#ffffff', muted: 'rgba(255,255,255,.62)' },
  { background: '#a435f0', accent: '#eceb98', text: '#ffffff', muted: 'rgba(255,255,255,.72)' },
  { background: '#f7f0fe', accent: '#a435f0', text: '#1c1d1f', muted: '#6a6f73' },
  { background: '#2d2f31', accent: '#eceb98', text: '#ffffff', muted: 'rgba(255,255,255,.62)' },
  { background: '#4d0b7c', accent: '#ddc0fb', text: '#ffffff', muted: 'rgba(255,255,255,.7)' },
  { background: '#1c1d1f', accent: '#ddc0fb', text: '#ffffff', muted: 'rgba(255,255,255,.62)' },
];

function initials(value: string) {
  const words = value
    .replace(/[^a-zA-Z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'SF';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function CourseThumb({
  title,
  index,
  className,
  dark,
}: {
  title: string;
  index?: number;
  className?: string;
  dark?: boolean;
}) {
  const seed = index ?? hash(title);
  const palette = palettes[seed % palettes.length];
  const monogram = initials(title);
  const number = String((seed % 9) + 1).padStart(2, '0');
  const background = dark ? '#1c1d1f' : palette.background;

  return (
    <div
      aria-hidden="true"
      className={cn('relative isolate overflow-hidden', className)}
      style={{ backgroundColor: background }}
    >
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.07) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      <div
        className="absolute -right-10 -top-14 h-44 w-44 rounded-full border-[18px]"
        style={{ borderColor: palette.accent, opacity: 0.9 }}
      />
      <div
        className="absolute -bottom-8 -left-6 h-24 w-24 rotate-12"
        style={{ backgroundColor: palette.accent, opacity: 0.18 }}
      />
      <div className="absolute inset-x-4 top-3 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.24em]" style={{ color: palette.muted }}>
        <span>SkillForge</span>
        <span>{number}</span>
      </div>
      <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-3">
        <span className="text-4xl font-black leading-none tracking-tight sm:text-5xl" style={{ color: palette.text }}>
          {monogram}
        </span>
        <span
          className="mb-0.5 hidden h-2.5 w-2.5 rotate-45 sm:block"
          style={{ backgroundColor: palette.accent }}
        />
      </div>
    </div>
  );
}
