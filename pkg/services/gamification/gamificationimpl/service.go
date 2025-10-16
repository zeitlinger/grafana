package gamificationimpl

import (
	"context"

	"github.com/grafana/grafana/pkg/infra/db"
	"github.com/grafana/grafana/pkg/infra/log"
	"github.com/grafana/grafana/pkg/services/gamification"
)

type Service struct {
	store  store
	logger log.Logger
}

func ProvideService(db db.DB) gamification.Service {
	return &Service{
		store: &sqlStore{
			db: db,
		},
		logger: log.New("gamification"),
	}
}

func (s *Service) GetUserPoints(ctx context.Context, query *gamification.GetUserPointsQuery) (*gamification.GetUserPointsResult, error) {
	return s.store.GetUserPoints(ctx, query)
}

func (s *Service) AwardPoints(ctx context.Context, cmd *gamification.AwardPointsCommand) error {
	if err := cmd.Validate(); err != nil {
		return err
	}

	return s.store.AwardPoints(ctx, cmd)
}

func (s *Service) HasReceivedEventPoints(ctx context.Context, userID int64, orgID int64, eventType gamification.EventType) (bool, error) {
	return s.store.HasReceivedEventPoints(ctx, userID, orgID, eventType)
}
