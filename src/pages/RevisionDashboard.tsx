import NeuronzDashboard from '@/components/NeuronzDashboard';
import BottomNav from '@/components/BottomNav';

export default function RevisionDashboard() {
  return (
    <div className="min-h-screen bg-background pb-28 md:pb-8 md:min-h-[calc(100dvh-var(--shell-topbar))]">
      <div className="nf-safe-area p-4 max-w-lg mx-auto md:max-w-[var(--content-wide)] md:px-6 lg:px-8">
        <NeuronzDashboard />
      </div>
      <BottomNav />
    </div>
  );
}
