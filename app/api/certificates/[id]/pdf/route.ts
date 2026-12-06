import { NextResponse } from 'next/server';
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import { requireApiUser } from '@/lib/api';
import { siteUrl } from '@/lib/utils';

function clean(value: string) {
  return value.replace(/[^\x20-\x7E]/g, '?');
}

function centered(page: PDFPage, text: string, y: number, size: number, font: PDFFont, color = rgb(0.1, 0.1, 0.2)) {
  const safe = clean(text);
  const width = font.widthOfTextAtSize(safe, size);
  page.drawText(safe, { x: (page.getWidth() - width) / 2, y, size, font, color });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const auth = await requireApiUser();
  if (!auth.ok) return auth.response;

  const { data: certificate } = await auth.supabase
    .from('certificates')
    .select('*, courses(title), profiles(full_name)')
    .eq('id', id)
    .maybeSingle();

  if (!certificate) {
    return NextResponse.json({ error: 'Certificate not found' }, { status: 404 });
  }

  const course = Array.isArray(certificate.courses) ? certificate.courses[0] : certificate.courses;
  const profile = Array.isArray(certificate.profiles) ? certificate.profiles[0] : certificate.profiles;

  const pdf = await PDFDocument.create();
  const page = pdf.addPage([842, 595]);
  const serif = await pdf.embedFont(StandardFonts.TimesRomanBold);
  const serifRegular = await pdf.embedFont(StandardFonts.TimesRoman);
  const sans = await pdf.embedFont(StandardFonts.Helvetica);

  page.drawRectangle({
    x: 22,
    y: 22,
    width: 798,
    height: 551,
    borderColor: rgb(0.31, 0.27, 0.9),
    borderWidth: 6,
  });
  page.drawRectangle({
    x: 34,
    y: 34,
    width: 774,
    height: 527,
    borderColor: rgb(0.85, 0.85, 0.92),
    borderWidth: 1,
  });

  centered(page, 'SkillForge', 505, 16, sans, rgb(0.31, 0.27, 0.9));
  centered(page, 'Certificate of Completion', 450, 38, serif);
  centered(page, 'This certifies that', 405, 14, serifRegular, rgb(0.35, 0.35, 0.4));
  centered(page, profile?.full_name ?? 'Learner', 345, 30, serif, rgb(0.31, 0.27, 0.9));
  centered(page, `has successfully completed ${course?.title ?? 'the course'}`, 300, 16, serifRegular);
  centered(
    page,
    `Final score: ${certificate.final_score}%   ·   Issued ${new Date(certificate.issued_at).toLocaleDateString('en-GB')}`,
    250,
    12,
    sans,
    rgb(0.35, 0.35, 0.4),
  );
  centered(
    page,
    `Verify at ${siteUrl()}/verify/${certificate.verify_code}`,
    90,
    10,
    sans,
    rgb(0.45, 0.45, 0.5),
  );
  centered(page, `Verification code: ${certificate.verify_code}`, 70, 10, sans, rgb(0.45, 0.45, 0.5));

  const bytes = await pdf.save();

  return new NextResponse(new Uint8Array(bytes), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `inline; filename="skillforge-certificate-${certificate.verify_code}.pdf"`,
      'Cache-Control': 'private, no-store',
    },
  });
}
