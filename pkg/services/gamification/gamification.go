package gamification

import (
	"context"
)

// Service is the gamification service interface
type Service interface {
	// GetUserPoints retrieves the total points for a user
	GetUserPoints(ctx context.Context, query *GetUserPointsQuery) (*GetUserPointsResult, error)

	// AwardPoints awards points to a user for a specific event
	AwardPoints(ctx context.Context, cmd *AwardPointsCommand) error

	// HasReceivedEventPoints checks if a user has already received points for a specific event type
	HasReceivedEventPoints(ctx context.Context, userID int64, orgID int64, eventType EventType) (bool, error)
}
