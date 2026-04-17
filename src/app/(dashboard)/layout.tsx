import { Sidebar } from '@/components/navigation/Sidebar';
import { Navbar } from '@/components/navigation/Navbar';
import { BottomNav } from '@/components/navigation/BottomNav';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar />
        <main className="flex-1 pt-16 pb-20 lg:pb-0 min-h-screen px-4 py-6 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto h-full">
            {children}
          </div>
        </main>
        <BottomNav />
      </div>
    </div>
  );
}
