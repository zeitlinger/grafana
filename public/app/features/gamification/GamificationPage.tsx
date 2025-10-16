import { css, keyframes } from '@emotion/css';
import { useEffect, useState, useRef } from 'react';

import { GrafanaTheme2, NavModelItem } from '@grafana/data';
import { Alert, Card, Icon, LoadingPlaceholder, Stack, Text, useStyles2 } from '@grafana/ui';
import { Page } from 'app/core/components/Page/Page';
import { getBackendSrv } from 'app/core/services/backend_srv';

interface GamificationPoints {
  points: number;
  userId: number;
  orgId: number;
}

interface EventHint {
  eventType: string;
  title: string;
  description: string;
  points: number;
  icon: string;
  completed?: boolean;
}

const EVENT_HINTS: EventHint[] = [
  {
    eventType: 'first_bookmark',
    title: 'Bookmark Your First Dashboard',
    description: 'Star a dashboard to easily access it later from your favorites',
    points: 10,
    icon: 'star',
  },
  {
    eventType: 'create_dashboard',
    title: 'Create Your First Dashboard',
    description: 'Build a custom dashboard to visualize your data',
    points: 100,
    icon: 'apps',
  },
];

// Polling interval in milliseconds (check every 5 seconds)
const POLLING_INTERVAL = 5000;

const GamificationPage = () => {
  const [points, setPoints] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAnimation, setShowAnimation] = useState(false);
  const [pointsDelta, setPointsDelta] = useState<number>(0);
  const [isStarFilled, setIsStarFilled] = useState(false);
  const previousPointsRef = useRef<number>(0);
  const styles = useStyles2(getStyles);

  const pageNav: NavModelItem = {
    text: 'Gamification',
    subTitle: 'Track your progress and earn points',
    icon: 'star',
  };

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
        }, 3000);

        // Reset star to outline after 5 seconds
        setTimeout(() => {
          setIsStarFilled(false);
        }, 5000);
      }

      previousPointsRef.current = newPoints;
      setPoints(newPoints);
    } catch (err) {
      setError('Failed to load gamification data');
      console.error('Failed to fetch gamification points:', err);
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
    return (
      <Page navId="profile" pageNav={pageNav}>
        <LoadingPlaceholder text="Loading gamification data..." />
      </Page>
    );
  }

  return (
    <Page navId="profile" pageNav={pageNav}>
      <div className={styles.container}>
        {error && (
          <Alert title="Error" severity="error">
            {error}
          </Alert>
        )}

        <Card className={styles.scoreCard}>
          <Card.Heading>Your Current Score</Card.Heading>
          <Card.Description>
            <Stack direction="column" alignItems="center" gap={2}>
              <div className={styles.scoreContainer}>
                <Icon
                  name={isStarFilled ? "favorite" : "star"}
                  size="xxxl"
                  className={`${styles.starIcon} ${showAnimation ? styles.starRotate : ''}`}
                />
                <div className={`${styles.scoreText} ${showAnimation ? styles.scorePulse : ''}`}>
                  <Text variant="h1">{points}</Text>
                </div>
                {showAnimation && pointsDelta > 0 && (
                  <div className={styles.pointsPopup}>+{pointsDelta} Points!</div>
                )}
              </div>
              <Text color="secondary">Keep exploring Grafana to earn more points!</Text>
            </Stack>
          </Card.Description>
        </Card>

        <div className={styles.hintsSection}>
          <div className={styles.sectionTitle}>
            <Text variant="h4">How to Increase Your Score</Text>
          </div>
          <div className={styles.sectionSubtitle}>
            <Text color="secondary">Complete these activities to earn points and level up your Grafana skills</Text>
          </div>

          <Stack direction="column" gap={2}>
            {EVENT_HINTS.map((hint) => (
              <Card key={hint.eventType} className={styles.hintCard}>
                <Card.Heading>
                  <Stack gap={2} alignItems="center">
                    <div className={styles.iconContainer}>
                      <Icon name={hint.icon as any} size="xl" />
                    </div>
                    <div>
                      <Text variant="h5">{hint.title}</Text>
                      <Text color="secondary" variant="bodySmall">
                        +{hint.points} points
                      </Text>
                    </div>
                  </Stack>
                </Card.Heading>
                <Card.Description>
                  <Text color="secondary">{hint.description}</Text>
                </Card.Description>
              </Card>
            ))}
          </Stack>
        </div>

        <Alert title="Demo Mode" severity="info" className={styles.demoAlert}>
          This is a demonstration of the gamification system. Points are awarded automatically when you:
          <ul>
            <li>Star a dashboard for the first time</li>
            <li>Create a new dashboard</li>
          </ul>
          More achievements will be added in future updates!
        </Alert>
      </div>
    </Page>
  );
};

const rotate = keyframes`
  0% {
    transform: rotate(0deg) scale(1);
  }
  50% {
    transform: rotate(180deg) scale(1.2);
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
    transform: scale(1.2);
  }
  100% {
    transform: scale(1);
  }
`;

const fadeInScale = keyframes`
  0% {
    opacity: 0;
    transform: scale(0.5) translateY(0);
  }
  50% {
    opacity: 1;
    transform: scale(1.2) translateY(-30px);
  }
  100% {
    opacity: 0;
    transform: scale(1) translateY(-60px);
  }
`;

const getStyles = (theme: GrafanaTheme2) => ({
  container: css({
    maxWidth: '900px',
    margin: '0 auto',
    padding: theme.spacing(3),
  }),
  scoreCard: css({
    marginBottom: theme.spacing(4),
    textAlign: 'center',
  }),
  scoreContainer: css({
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing(4),
  }),
  iconWrapperStatic: css({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing(2),
  }),
  iconWrapper: css({
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing(2),
    animation: `${rotate} 1s ease-in-out`,
  }),
  starIcon: css({
    color: theme.colors.warning.main,
  }),
  starRotate: css({
    animation: `${rotate} 1s ease-in-out !important`,
  }),
  scoreText: css({
    fontSize: '4rem',
    fontWeight: theme.typography.fontWeightBold,
    color: theme.colors.text.primary,
    transition: 'transform 0.3s ease',
  }),
  scorePulse: css({
    animation: `${pulse} 0.8s ease-in-out`,
  }),
  pointsPopup: css({
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    fontSize: theme.typography.h3.fontSize,
    fontWeight: theme.typography.fontWeightBold,
    color: theme.colors.success.main,
    animation: `${fadeInScale} 3s ease-out forwards`,
    pointerEvents: 'none',
    zIndex: 1000,
    textShadow: `0 0 10px ${theme.colors.success.main}`,
    whiteSpace: 'nowrap',
  }),
  hintsSection: css({
    marginTop: theme.spacing(4),
  }),
  sectionTitle: css({
    marginBottom: theme.spacing(1),
  }),
  sectionSubtitle: css({
    marginBottom: theme.spacing(3),
  }),
  hintCard: css({
    cursor: 'default',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    '&:hover': {
      transform: 'translateY(-2px)',
      boxShadow: theme.shadows.z2,
    },
  }),
  iconContainer: css({
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '48px',
    height: '48px',
    borderRadius: theme.shape.radius.circle,
    backgroundColor: theme.colors.background.secondary,
    color: theme.colors.primary.main,
  }),
  demoAlert: css({
    marginTop: theme.spacing(4),
  }),
});

export default GamificationPage;
