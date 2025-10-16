package migrations

import (
	. "github.com/grafana/grafana/pkg/services/sqlstore/migrator"
)

func addGamificationMigrations(mg *Migrator) {
	userPointsTable := Table{
		Name: "user_points",
		Columns: []*Column{
			{Name: "id", Type: DB_BigInt, IsPrimaryKey: true, IsAutoIncrement: true},
			{Name: "user_id", Type: DB_BigInt, Nullable: false},
			{Name: "org_id", Type: DB_BigInt, Nullable: false},
			{Name: "points", Type: DB_BigInt, Nullable: false, Default: "0"},
			{Name: "created", Type: DB_DateTime, Nullable: false},
			{Name: "updated", Type: DB_DateTime, Nullable: false},
		},
		Indices: []*Index{
			{Cols: []string{"user_id", "org_id"}, Type: UniqueIndex},
		},
	}

	pointsEventTable := Table{
		Name: "points_event",
		Columns: []*Column{
			{Name: "id", Type: DB_BigInt, IsPrimaryKey: true, IsAutoIncrement: true},
			{Name: "user_id", Type: DB_BigInt, Nullable: false},
			{Name: "org_id", Type: DB_BigInt, Nullable: false},
			{Name: "event_type", Type: DB_NVarchar, Length: 190, Nullable: false},
			{Name: "points", Type: DB_BigInt, Nullable: false},
			{Name: "created", Type: DB_DateTime, Nullable: false},
		},
		Indices: []*Index{
			{Cols: []string{"user_id", "org_id", "event_type"}, Type: UniqueIndex},
		},
	}

	mg.AddMigration("create user_points table", NewAddTableMigration(userPointsTable))
	mg.AddMigration("add unique index user_points.user_id_org_id", NewAddIndexMigration(userPointsTable, userPointsTable.Indices[0]))

	mg.AddMigration("create points_event table", NewAddTableMigration(pointsEventTable))
	mg.AddMigration("add unique index points_event.user_id_org_id_event_type", NewAddIndexMigration(pointsEventTable, pointsEventTable.Indices[0]))
}
