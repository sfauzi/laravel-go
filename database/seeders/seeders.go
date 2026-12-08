package seeders

import (
	"context"

	laravel "go.laravel.com"
	"go.laravel.com/date"
	"go.laravel.com/model"

	"app/database/factories"
	"app/models"
)

var All = []laravel.Seeder{
	{Name: "database", Run: database},
}

func database(ctx context.Context) error {
	if _, err := factories.User.Create(ctx, func(user *models.User) {
		user.Name = "Test User"
		user.Email = "test@example.com"
	}); err != nil {
		return err
	}

	return seedTasks(ctx)
}

func seedTasks(ctx context.Context) error {
	existing, err := model.Query[models.Task]().Count(ctx)
	if err != nil {
		return err
	}

	if existing > 0 {
		return nil
	}

	today := date.Today(ctx)
	now := date.Now(ctx)

	samples := []models.Task{
		{
			Title:       "Write the project brief",
			Description: text("Summarize the goals, scope, and milestones for the new task board."),
			Status:      models.StatusDone,
			Priority:    models.PriorityHigh,
			DueOn:       &today,
			CompletedAt: &now,
		},
		{
			Title:       "Review the open pull requests",
			Description: text("Check the two pull requests waiting on review, then leave notes for the authors."),
			Status:      models.StatusInProgress,
			Priority:    models.PriorityMedium,
			DueOn:       datePointer(today.AddDays(1)),
		},
		{
			Title:       "Prepare the demo for the team",
			Description: text("Walk through the board on the laptop and collect feedback on the filters."),
			Status:      models.StatusTodo,
			Priority:    models.PriorityHigh,
			DueOn:       datePointer(today.AddDays(3)),
		},
		{
			Title:       "Draft the release notes",
			Description: text("Cover the new MySQL setup and the task board screens."),
			Status:      models.StatusTodo,
			Priority:    models.PriorityLow,
			DueOn:       datePointer(today.AddDays(6)),
		},
		{
			Title:       "Clean up the backlog",
			Description: text("Close everything that is no longer relevant and re-prioritize the rest."),
			Status:      models.StatusTodo,
			Priority:    models.PriorityMedium,
			DueOn:       datePointer(today.AddDays(-2)),
		},
	}

	for i := range samples {
		if err := model.Create(ctx, &samples[i]); err != nil {
			return err
		}
	}

	return nil
}

func text(value string) *string {
	return &value
}

func datePointer(value date.Date) *date.Date {
	return &value
}
