import { requireUser } from '@/lib/auth';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { TopBar } from '@/components/layout/top-bar';

export default async function LearnerLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await requireUser();
  const isStaff = ['admin', 'instructor'].includes(profile.role);

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <AppSidebar isStaff={isStaff} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar profile={profile} />
        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
}
