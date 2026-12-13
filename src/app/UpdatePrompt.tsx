import { useRegisterSW } from 'virtual:pwa-register/react';
import { useApp } from './AppContext';
import styles from './UpdatePrompt.module.css';

/** 有新版本时在底部标签栏上方提示；用户点「更新」才切换到新的 Service Worker。 */
export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();
  const { t } = useApp();

  if (!needRefresh) return null;

  return (
    <div className={styles.banner} role="status">
      <span>{t.update.available}</span>
      <div className={styles.actions}>
        <button type="button" className="btn" onClick={() => setNeedRefresh(false)}>
          {t.update.later}
        </button>
        <button type="button" className="btn primary" onClick={() => void updateServiceWorker(true)}>
          {t.update.update}
        </button>
      </div>
    </div>
  );
}
