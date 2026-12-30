import { useMemo } from 'react';
import { useApp } from '../../app/AppContext';
import { startLevelRanks } from '../../application/vocab';
import { START_LEVELS, type StartLevel } from '../../domain/types';
import styles from './StartLevelSelect.module.css';

/** 新词的起始等级，用在「今日」（开始学习前）和「设置」。外层用 label 提供名称。 */
export function StartLevelSelect() {
  const { vocab, settings, updateSettings, t } = useApp();
  const ranks = useMemo(() => startLevelRanks(vocab), [vocab]);
  const label = (level: StartLevel) => {
    const name = t.settings.startLevels[level];
    const range = ranks[level]?.map((n) => n.toLocaleString(t.locale));
    return range ? t.settings.startLevelOption(name, range[0]!, range[1]!) : name;
  };
  return (
    <select className={styles.select} value={settings.startLevel ?? 'A0'}
      onChange={(e) => updateSettings({ startLevel: e.target.value as StartLevel })}>
      {START_LEVELS.map((level) => <option key={level} value={level}>{label(level)}</option>)}
    </select>
  );
}
