import styles from "./admin-loading.module.css";

export function Busy({ fullScreen = false, label = "در حال دریافت اطلاعات" }: { fullScreen?: boolean; label?: string } = {}) {
  return <div className={fullScreen ? styles.fullScreen : styles.loading} role="progressbar" aria-label={label}>
    <svg className={styles.spinner} viewBox="0 0 44 44" fill="none" aria-hidden="true">
      <circle className={styles.arc} cx="22" cy="22" r="18" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" />
    </svg>
  </div>;
}
