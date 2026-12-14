import { useEffect, useState } from 'react';
import { Download, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function InstallPwaBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (!deferredPrompt || dismissed) return null;

  const handleInstall = async () => {
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  return (
    <div className="mx-4 mt-3 flex items-center justify-between gap-2 rounded-xl bg-brand-700 px-3.5 py-2.5 text-white shadow">
      <div className="text-xs">
        <p className="font-bold">Add to Home Screen</p>
        <p className="text-brand-100">Install Retailer Portal as a full-screen mobile app.</p>
      </div>
      <div className="flex items-center gap-1.5">
        <button
          onClick={handleInstall}
          className="flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-bold text-brand-700"
        >
          <Download className="h-3.5 w-3.5" /> Install
        </button>
        <button onClick={() => setDismissed(true)} className="p-1 text-white/70" aria-label="Dismiss">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
