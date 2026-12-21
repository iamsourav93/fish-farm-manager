import { useState } from 'react';
import { Download, Smartphone, WifiOff } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';
import { useOnlineStatus } from '../../hooks/useOnlineStatus';
import { useLanguage } from '../../i18n/LanguageContext';
import { Modal } from './Modal';
import { secondaryBtnClass } from './FormPrimitives';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { t } = useLanguage();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0"
      >
        <Download className="h-3.5 w-3.5" />
        {t.pwa.installApp}
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
        >
          <Smartphone className="h-3.5 w-3.5" />
          {t.pwa.installOnIos}
        </button>

        <Modal
          open={showIOSGuide}
          title={t.pwa.iosGuideTitle}
          onClose={() => setShowIOSGuide(false)}
          maxWidthClass="max-w-sm"
          footer={
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className={secondaryBtnClass}
            >
              {t.common.close}
            </button>
          }
        >
          <div className="space-y-2 text-sm text-slate-700">
            <p>{t.pwa.iosStep1}</p>
            <p>{t.pwa.iosStep2}</p>
          </div>
        </Modal>
      </>
    );
  }

  return null;
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  const { t } = useLanguage();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="no-print fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-900 shadow-md"
    >
      <WifiOff className="h-4 w-4 shrink-0 text-amber-700" />
      <span>{t.pwa.offlineBanner}</span>
    </div>
  );
}
