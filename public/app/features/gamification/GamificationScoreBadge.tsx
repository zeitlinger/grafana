import { css } from '@emotion/css';
import { useEffect, useState } from 'react';

import { GrafanaTheme2 } from '@grafana/data';
import { t } from '@grafana/i18n';
import { Badge, Icon, Stack, Tooltip, useStyles2 } from '@grafana/ui';
import { getBackendSrv } from 'app/core/services/backend_srv';

interface GamificationPoints {
  points: number;
  userId: number;
  orgId: number;
}

export const GamificationScoreBadge = () => {
  const [points, setPoints] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const styles = useStyles2(getStyles);

  useEffect(() => {
    const fetchPoints = async () => {
      try {
        const response = await getBackendSrv().get<GamificationPoints>('/api/user/gamification/points');
        setPoints(response.points);
      } catch (error) {
        console.error('Failed to fetch gamification points:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchPoints();
  }, []);

  if (loading) {
    return null;
  }

  return (
    <Tooltip content={t('gamification.score-badge.tooltip', 'Your gamification score - click to learn how to earn more points')}>
      <a href="/profile/gamification" className={styles.container}>
        <Stack gap={1} alignItems="center">
          <Icon name="star" size="lg" className={styles.icon} />
          <Badge text={points.toString()} color="blue" className={styles.badge} />
        </Stack>
      </a>
    </Tooltip>
  );
};

const getStyles = (theme: GrafanaTheme2) => ({
  container: css({
    display: 'flex',
    alignItems: 'center',
    padding: theme.spacing(1),
    borderRadius: theme.shape.radius.default,
    cursor: 'pointer',
    textDecoration: 'none',
    '&:hover': {
      backgroundColor: theme.colors.action.hover,
    },
  }),
  icon: css({
    color: theme.colors.warning.main,
  }),
  badge: css({
    fontSize: theme.typography.bodySmall.fontSize,
    fontWeight: theme.typography.fontWeightBold,
  }),
});
