import React, { useEffect } from 'react';
import { adaptive, colors, ui } from '@/shared/styles/colors';
import type { InitialAccessoryButton, NavigationBarOptions } from './types';

const NavigationBar: React.FC<NavigationBarOptions> = ({
  withBackButton = false,
  withHomeButton = false,
  initialAccessoryButton,
  title = '',
  onBackClick,
  onHomeClick,
  onAccessoryClick,
  backIcon = <span style={styles.iconPlaceholder}>&lt;</span>,
  homeIcon = <span style={styles.iconPlaceholder}>🏠</span>,
  moreIcon = <span>···</span>,
  closeIcon = <span>✕</span>,
}) => {

  useEffect(() => {
    if (initialAccessoryButton && onAccessoryClick) {

      const handleAccessoryEvent = () => onAccessoryClick(initialAccessoryButton.id);
    }
  }, [initialAccessoryButton, onAccessoryClick]);

  return (
    <nav style={styles.navContainer}>

      <div style={styles.leftSection}>
        {withBackButton && (
          <button style={styles.iconButton} onClick={onBackClick}>
            {backIcon}
          </button>
        )}
        {withHomeButton && (
          <button style={styles.iconButton} onClick={onHomeClick}>
            {homeIcon}
          </button>
        )}
      </div>

      <div style={styles.centerSection}>
        <span style={styles.titleText}>{title}</span>
      </div>

      <div style={styles.rightSection}>
        {initialAccessoryButton && (
          <button
            style={styles.iconButton}
            onClick={() => onAccessoryClick && onAccessoryClick(initialAccessoryButton.id)}
          >
            <span style={styles.iconPlaceholder}>{initialAccessoryButton.icon.name}</span>
          </button>
        )}

        <div style={styles.defaultControls}>
          <button style={styles.iconButton}>{moreIcon}</button>
          <button style={styles.iconButton}>{closeIcon}</button>
        </div>
      </div>
    </nav>
  );
};

const styles: { [key: string]: React.CSSProperties } = {
  navContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    height: '3.5em',
    padding: '0 1em',
    backgroundColor: colors.white,
    borderBottom: `0.0625em solid ${adaptive.grey200}`,
    boxSizing: 'border-box',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
  },
  leftSection: { display: 'flex', alignItems: 'center', gap: '0.5em', flex: 1 },
  centerSection: { display: 'flex', justifyContent: 'center', flex: 2 },
  titleText: {
    fontSize: '1.125em',
    fontWeight: 600,
    color: adaptive.grey700,
  },
  rightSection: { display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.75em', flex: 1 },
  iconButton: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    fontSize: '1.25em',
    color: ui.tabInactive,
  },
  defaultControls: {
    display: 'flex',
    paddingLeft: '0.5em',
    borderLeft: `0.0625em solid ${adaptive.grey200}`,
  }
};

export default NavigationBar;