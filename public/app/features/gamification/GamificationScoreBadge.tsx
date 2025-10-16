import { css, keyframes } from '@emotion/css';
import { useEffect, useState, useRef } from 'react';

import { GrafanaTheme2 } from '@grafana/data';
import { t } from '@grafana/i18n';
import { Badge, Icon, Stack, Tooltip, useStyles2 } from '@grafana/ui';
import { getBackendSrv } from 'app/core/services/backend_srv';

interface GamificationPoints {
  points: number;
  userId: number;
  orgId: number;
}

// Polling interval in milliseconds (check every 5 seconds)
const POLLING_INTERVAL = 5000;

export const GamificationScoreBadge = () => {
  const [points, setPoints] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [showAnimation, setShowAnimation] = useState(false);
  const [pointsDelta, setPointsDelta] = useState<number>(0);
  const [isStarFilled, setIsStarFilled] = useState(false);
  const previousPointsRef = useRef<number>(0);
  const styles = useStyles2(getStyles);

  const fetchPoints = async () => {
    try {
      const response = await getBackendSrv().get<GamificationPoints>('/api/user/gamification/points');
      const newPoints = response.points;

      // Check if points increased
      if (!loading && newPoints > previousPointsRef.current) {
        const delta = newPoints - previousPointsRef.current;
        setPointsDelta(delta);
        setShowAnimation(true);
        setIsStarFilled(true);

        // Reset animation after it completes
        setTimeout(() => {
          setShowAnimation(false);
          setPointsDelta(0);
        }, 2000);

        // Reset star to outline after 5 seconds
        setTimeout(() => {
          setIsStarFilled(false);
        }, 5000);
      }

      previousPointsRef.current = newPoints;
      setPoints(newPoints);
    } catch (error) {
      console.error('Failed to fetch gamification points:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Initial fetch
    fetchPoints();

    // Set up polling for real-time updates
    const intervalId = setInterval(fetchPoints, POLLING_INTERVAL);

    // Cleanup on unmount
    return () => clearInterval(intervalId);
  }, []);

  if (loading) {
    return null;
  }

  return (
    <Tooltip content={t('gamification.score-badge.tooltip', 'Your gamification score - click to learn how to earn more points')}>
      <a href="/profile/gamification" className={styles.container}>
        <Stack gap={1} alignItems="center">
          <div className={showAnimation ? styles.iconWrapper : styles.iconWrapperStatic}>
            <Icon
              name={isStarFilled ? 'favorite' : 'star'}
              size="lg"
              className={`${styles.icon} ${showAnimation ? styles.starRotate : ''}`}
            />
          </div>
          <Badge text={points.toString()} color="blue" className={`${styles.badge} ${showAnimation ? styles.badgePulse : ''}`} />
          {showAnimation && pointsDelta > 0 && (
            <div className={styles.pointsPopup}>+{pointsDelta}</div>
          )}
        </Stack>
      </a>
    </Tooltip>
  );
};

const rotate = keyframes`
  0% {
    transform: rotate(0deg) scale(1);
  }
  50% {
    transform: rotate(180deg) scale(1.3);
  }
  100% {
    transform: rotate(360deg) scale(1);
  }
`;

const pulse = keyframes`
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.3);
  }
  100% {
    transform: scale(1);
  }
`;

const fadeInUp = keyframes`
  0% {
    opacity: 1;
    transform: translateY(0);
  }
  100% {
    opacity: 0;
    transform: translateY(-20px);
  }
`;

const getStyles = (theme: GrafanaTheme2) => ({
  container: css({
    display: 'flex',
    alignItems: 'center',
    padding: theme.spacing(1),
    borderRadius: theme.shape.radius.default,
    cursor: 'pointer',
    textDecoration: 'none',
    position: 'relative',
    '&:hover': {
      backgroundColor: theme.colors.action.hover,
    },
  }),
  iconWrapperStatic: css({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
  }),
  iconWrapper: css({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    animation: `${rotate} 1s ease-in-out`,
  }),
  icon: css({
    color: theme.colors.warning.main,
  }),
  starRotate: css({
    display: 'inline-flex',
    animation: `${rotate} 1s ease-in-out`,
    transformOrigin: 'center center',
  }),
  badge: css({
    fontSize: theme.typography.bodySmall.fontSize,
    fontWeight: theme.typography.fontWeightBold,
    transition: 'transform 0.3s ease',
  }),
  badgePulse: css({
    animation: `${pulse} 0.6s ease-in-out`,
  }),
  pointsPopup: css({
    position: 'absolute',
    top: '-10px',
    right: '-10px',
    fontSize: theme.typography.bodySmall.fontSize,
    fontWeight: theme.typography.fontWeightBold,
    color: theme.colors.success.main,
    animation: `${fadeInUp} 2s ease-out forwards`,
    pointerEvents: 'none',
    zIndex: 1000,
  }),
});
