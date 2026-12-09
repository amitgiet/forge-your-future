import AIChatBot from '@/components/AIChatBot';

export default function AIAssistant() {
  return (
    <div className="min-h-screen bg-background  md:min-h-[calc(100dvh-var(--shell-topbar))] md:h-[calc(100dvh-var(--shell-topbar))] md:overflow-hidden">
      <AIChatBot />
    </div>
  );
}
