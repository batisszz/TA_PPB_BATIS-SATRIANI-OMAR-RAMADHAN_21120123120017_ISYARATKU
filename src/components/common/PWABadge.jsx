import { useRegisterSW } from 'virtual:pwa-register/react';
import { motion, AnimatePresence } from 'framer-motion';
import { DownloadCloud, RefreshCw, X } from 'lucide-react';

export default function PWABadge() {
  // Interval cek update setiap 1 jam
  const period = 60 * 60 * 1000;

  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(swUrl, r) {
      if (period <= 0) return;
      if (r?.active?.state === 'activated') {
        registerPeriodicSync(period, swUrl, r);
      } else if (r?.installing) {
        r.installing.addEventListener('statechange', (e) => {
          const sw = e.target;
          if (sw.state === 'activated')
            registerPeriodicSync(period, swUrl, r);
        });
      }
    },
  });

  function close() {
    setOfflineReady(false);
    setNeedRefresh(false);
  }

  // Tampilkan badge hanya jika offlineReady (siap offline) atau needRefresh (ada update)
  const show = offlineReady || needRefresh;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-[100] w-[calc(100%-2rem)] md:w-auto md:max-w-sm"
        >
          <div className="bg-white border-l-4 border-melon-green p-4 rounded-xl shadow-2xl flex flex-col gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-melon-50 text-melon-green rounded-full shrink-0">
                {needRefresh ? <RefreshCw size={20} className="animate-spin-slow" /> : <DownloadCloud size={20} />}
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-melon-dark text-sm">
                  {needRefresh ? 'Update Tersedia!' : 'Siap Offline'}
                </h3>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  {needRefresh
                    ? 'Versi baru aplikasi Isyaratku sudah ada. Reload untuk mendapatkan fitur terbaru.'
                    : 'Aplikasi sudah di-cache. Kamu bisa membukanya meski tanpa internet!'}
                </p>
              </div>
              <button onClick={close} className="text-gray-400 hover:text-gray-600">
                <X size={18} />
              </button>
            </div>

            <div className="flex gap-2 mt-1">
              {needRefresh && (
                <button
                  onClick={() => updateServiceWorker(true)}
                  className="flex-1 bg-melon-green text-white text-xs font-bold py-2 px-3 rounded-lg hover:bg-green-600 transition shadow-sm"
                >
                  Reload Sekarang
                </button>
              )}
              <button
                onClick={close}
                className="flex-1 bg-gray-100 text-gray-600 text-xs font-bold py-2 px-3 rounded-lg hover:bg-gray-200 transition"
              >
                Tutup
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Fungsi helper untuk cek update berkala
 */
function registerPeriodicSync(period, swUrl, r) {
  if (period <= 0) return;

  setInterval(async () => {
    if ('onLine' in navigator && !navigator.onLine) return;

    const resp = await fetch(swUrl, {
      cache: 'no-store',
      headers: {
        'cache': 'no-store',
        'cache-control': 'no-cache',
      },
    });

    if (resp?.status === 200) {
      await r.update();
    }
  }, period);
}