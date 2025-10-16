package gamification

import (
	"errors"
	"time"
)

var (
	ErrInvalidUserID    = errors.New("invalid user ID")
	ErrInvalidEventType = errors.New("invalid event type")
)

// EventType represents the type of gamification event
type EventType string

const (
	EventTypeFirstBookmark   EventType = "first_bookmark"
	EventTypeCreateDashboard EventType = "create_dashboard"
)

// Points awarded for each event type
const (
	PointsFirstBookmark   = 10
	PointsCreateDashboard = 100
)

// UserPoints represents the total points for a user
type UserPoints struct {
	ID      int64     `xorm:"pk autoincr 'id'" db:"id"`
	UserID  int64     `xorm:"user_id" db:"user_id"`
	OrgID   int64     `xorm:"org_id" db:"org_id"`
	Points  int64     `xorm:"points" db:"points"`
	Created time.Time `xorm:"created" db:"created"`
	Updated time.Time `xorm:"updated" db:"updated"`
}

// PointsEvent represents a gamification event that awards points
type PointsEvent struct {
	ID        int64     `xorm:"pk autoincr 'id'" db:"id"`
	UserID    int64     `xorm:"user_id" db:"user_id"`
	OrgID     int64     `xorm:"org_id" db:"org_id"`
	EventType EventType `xorm:"event_type" db:"event_type"`
	Points    int64     `xorm:"points" db:"points"`
	Created   time.Time `xorm:"created" db:"created"`
}

// GetUserPointsQuery queries the total points for a user
type GetUserPointsQuery struct {
	UserID int64
	OrgID  int64
}

// GetUserPointsResult returns the user's points
type GetUserPointsResult struct {
	Points int64
}

// AwardPointsCommand awards points to a user
type AwardPointsCommand struct {
	UserID    int64
	OrgID     int64
	EventType EventType
	Points    int64
}

func (cmd *AwardPointsCommand) Validate() error {
	if cmd.UserID == 0 {
		return ErrInvalidUserID
	}
	if cmd.EventType == "" {
		return ErrInvalidEventType
	}
	if cmd.Points <= 0 {
		cmd.Points = GetPointsForEvent(cmd.EventType)
	}
	return nil
}

// GetPointsForEvent returns the points awarded for an event type
func GetPointsForEvent(eventType EventType) int64 {
	switch eventType {
	case EventTypeFirstBookmark:
		return PointsFirstBookmark
	case EventTypeCreateDashboard:
		return PointsCreateDashboard
	default:
		return 0
	}
}
