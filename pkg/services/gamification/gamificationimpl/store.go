package gamificationimpl

import (
	"context"
	"time"

	"github.com/grafana/grafana/pkg/infra/db"
	"github.com/grafana/grafana/pkg/services/gamification"
)

type store interface {
	GetUserPoints(ctx context.Context, query *gamification.GetUserPointsQuery) (*gamification.GetUserPointsResult, error)
	AwardPoints(ctx context.Context, cmd *gamification.AwardPointsCommand) error
	HasReceivedEventPoints(ctx context.Context, userID int64, orgID int64, eventType gamification.EventType) (bool, error)
}

type sqlStore struct {
	db db.DB
}

func (s *sqlStore) GetUserPoints(ctx context.Context, query *gamification.GetUserPointsQuery) (*gamification.GetUserPointsResult, error) {
	var result gamification.GetUserPointsResult

	err := s.db.WithDbSession(ctx, func(sess *db.Session) error {
		var userPoints gamification.UserPoints
		has, err := sess.Where("user_id = ? AND org_id = ?", query.UserID, query.OrgID).Get(&userPoints)
		if err != nil {
			return err
		}

		if has {
			result.Points = userPoints.Points
		} else {
			result.Points = 0
		}

		return nil
	})

	return &result, err
}

func (s *sqlStore) AwardPoints(ctx context.Context, cmd *gamification.AwardPointsCommand) error {
	return s.db.InTransaction(ctx, func(ctx context.Context) error {
		// Check if event already exists
		var existingEvent gamification.PointsEvent
		has, err := s.db.GetEngine(ctx).Where(
			"user_id = ? AND org_id = ? AND event_type = ?",
			cmd.UserID, cmd.OrgID, cmd.EventType,
		).Get(&existingEvent)
		if err != nil {
			return err
		}

		// If event already exists, don't award points again
		if has {
			return nil
		}

		// Create the event
		event := gamification.PointsEvent{
			UserID:    cmd.UserID,
			OrgID:     cmd.OrgID,
			EventType: cmd.EventType,
			Points:    cmd.Points,
			Created:   time.Now(),
		}

		if _, err := s.db.GetEngine(ctx).Insert(&event); err != nil {
			return err
		}

		// Update or create user points
		var userPoints gamification.UserPoints
		has, err = s.db.GetEngine(ctx).Where(
			"user_id = ? AND org_id = ?",
			cmd.UserID, cmd.OrgID,
		).Get(&userPoints)
		if err != nil {
			return err
		}

		now := time.Now()
		if has {
			// Update existing points
			userPoints.Points += cmd.Points
			userPoints.Updated = now
			_, err = s.db.GetEngine(ctx).ID(userPoints.ID).Update(&userPoints)
			return err
		} else {
			// Create new user points record
			userPoints = gamification.UserPoints{
				UserID:  cmd.UserID,
				OrgID:   cmd.OrgID,
				Points:  cmd.Points,
				Created: now,
				Updated: now,
			}
			_, err = s.db.GetEngine(ctx).Insert(&userPoints)
			return err
		}
	})
}

func (s *sqlStore) HasReceivedEventPoints(ctx context.Context, userID int64, orgID int64, eventType gamification.EventType) (bool, error) {
	var exists bool
	err := s.db.WithDbSession(ctx, func(sess *db.Session) error {
		var event gamification.PointsEvent
		has, err := sess.Where(
			"user_id = ? AND org_id = ? AND event_type = ?",
			userID, orgID, eventType,
		).Get(&event)
		exists = has
		return err
	})

	return exists, err
}
