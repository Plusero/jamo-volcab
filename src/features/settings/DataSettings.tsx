import { useRef } from 'react';
import { useApp } from '../../app/AppContext';
import { exportBackup, parseBackup, restoreBackup } from '../../application/backup';
import { shareOrDownload } from '../../platform/files';
import { applyLanguage, applyPalette, applyTheme } from '../../platform/theme';
import { languageOf } from '../../application/settings';
import { formatDateTime } from '../shared/word';
import styles from './SettingsPage.module.css';

export function DataSettings() {
  const { db, settings, updateSettings, t } = useApp();
  const fileInput = useRef<HTMLInputElement>(null);

  async function doExport() {
    const now = Date.now();
    const { fileName, json } = await exportBackup(db, now);
    // 取消分享时没有存下文件，不能算备份过，否则「今日」页会停止提醒。
    if (await shareOrDownload(fileName, json)) await updateSettings({ lastExportAtMs: now });
  }

  async function doImport(file: File) {
    const backup = parseBackup(await file.text()); // 不合法会抛错，进入全局错误页
    const ok = confirm(t.data.confirmImport(
      formatDateTime(Date.parse(backup.createdAt), t.locale), backup.data.cards.length, backup.data.reviewLogs.length,
    ));
    if (!ok) return;
    await restoreBackup(db, backup);
    applyTheme(backup.data.settings?.theme ?? 'system');
    applyPalette(backup.data.settings?.palette);
    applyLanguage(languageOf(backup.data.settings ?? {}));
    location.reload();
  }

  return (
    <section className="card">
      <h2>{t.data.title}</h2>
      <div className={`muted ${styles.dataHelp}`}>
        {t.data.help.map((p) => <p key={p}>{p}</p>)}
      </div>
      <p className="muted" style={{ margin: '0 0 8px' }}>
        {t.data.lastExport(settings.lastExportAtMs === null ? t.data.never : formatDateTime(settings.lastExportAtMs, t.locale))}
      </p>
      <div className="row">
        <button className="btn primary" onClick={doExport}>{t.data.export}</button>
        <button className="btn" onClick={() => fileInput.current?.click()}>{t.data.import}</button>
        <input
          ref={fileInput} className={styles.hidden} type="file" accept="application/json,.json"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            e.target.value = ''; // 允许再次选择同一文件
            if (file) await doImport(file);
          }}
        />
      </div>
    </section>
  );
}
