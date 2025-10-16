package api

import (
	"net/http"

	"github.com/grafana/grafana/pkg/api/response"
	"github.com/grafana/grafana/pkg/apimachinery/identity"
	contextmodel "github.com/grafana/grafana/pkg/services/contexthandler/model"
	"github.com/grafana/grafana/pkg/services/gamification"
)

type API struct {
	gamificationService gamification.Service
}

func ProvideApi(gamificationService gamification.Service) *API {
	return &API{
		gamificationService: gamificationService,
	}
}

// swagger:route GET /user/gamification/points signed_in_user getUserPoints
//
// Get user gamification points.
//
// Returns the total gamification points for the current user.
//
// Responses:
// 200: getUserPointsResponse
// 401: unauthorisedError
// 500: internalServerError
func (api *API) GetUserPoints(c *contextmodel.ReqContext) response.Response {
	if !c.IsSignedIn {
		return response.Error(http.StatusUnauthorized, "Not signed in", nil)
	}

	userID, err := identity.UserIdentifier(c.GetID())
	if err != nil {
		return response.Error(http.StatusBadRequest, "Invalid user", nil)
	}

	query := gamification.GetUserPointsQuery{
		UserID: userID,
		OrgID:  c.OrgID,
	}

	result, err := api.gamificationService.GetUserPoints(c.Req.Context(), &query)
	if err != nil {
		return response.Error(http.StatusInternalServerError, "Failed to get user points", err)
	}

	return response.JSON(http.StatusOK, map[string]interface{}{
		"points": result.Points,
		"userId": userID,
		"orgId":  c.OrgID,
	})
}

// swagger:parameters getUserPointsResponse
type GetUserPointsResponse struct {
	// in:body
	Body struct {
		Points int64 `json:"points"`
		UserID int64 `json:"userId"`
		OrgID  int64 `json:"orgId"`
	}
}
