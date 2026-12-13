import { useApp } from '../../app/AppContext';
import styles from './StudyPage.module.css';

type Props = {
  onClick: () => void;
  label?: string;
  small?: boolean;
};

export function SpeakButton({ onClick, label, small }: Props) {
  const { t } = useApp();
  return (
    <button type="button" className={small ? styles.speakSmall : styles.speak} aria-label={label ?? t.word.speak}
      onClick={onClick}>
      🔊
    </button>
  );
}
