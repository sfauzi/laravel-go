package feature_test

import (
	"net/url"
	"strconv"
	"testing"

	"go.laravel.com/db"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestTheTaskBoardListsTasks(t *testing.T) {
	client := tests.New(t)

	client.Create(factories.Task, func(task *models.Task) { task.Title = "Ship the release" })

	client.Get("/tasks").
		AssertOK().
		AssertInertia("Tasks/Index").
		AssertProp("tasks.data.0.title", "Ship the release").
		AssertProp("counts.total", 1).
		AssertProp("counts.todo", 1)
}

func TestTheTaskBoardFiltersTasksByStatus(t *testing.T) {
	client := tests.New(t)

	client.Create(factories.Task, func(task *models.Task) { task.Title = "Tidy the backlog" })
	client.Create(factories.Task, func(task *models.Task) {
		task.Title = "Measure the landing page"
		task.Status = models.StatusDone
	})

	client.Get("/tasks?status=done").
		AssertOK().
		AssertProp("tasks.data.0.title", "Measure the landing page").
		AssertProp("tasks.total", 1)
}

func TestTheTaskBoardFindsTasksBySearch(t *testing.T) {
	client := tests.New(t)

	client.Create(factories.Task, func(task *models.Task) { task.Title = "Refactor the billing module" })
	client.Create(factories.Task, func(task *models.Task) { task.Title = "Draft the newsletter" })

	client.Get("/tasks?search=billing").
		AssertOK().
		AssertProp("tasks.total", 1).
		AssertProp("tasks.data.0.title", "Refactor the billing module")
}

func TestAVisitorCanCreateATask(t *testing.T) {
	client := tests.New(t)

	client.Post("/tasks", url.Values{
		"title":       {"Write the release notes"},
		"description": {"Cover the new board filters."},
		"status":      {"todo"},
		"priority":    {"high"},
		"due_on":      {"2027-01-15"},
	}).AssertRedirectContains("/tasks/").
		AssertInertia("Tasks/Show").
		AssertProp("task.title", "Write the release notes")

	client.AssertDatabaseHas("tasks", db.Values{
		"title":    "Write the release notes",
		"status":   "todo",
		"priority": "high",
		"due_on":   "2027-01-15",
	})
}

func TestCreatingATaskRequiresAValidInput(t *testing.T) {
	client := tests.New(t)

	client.From("/tasks/create").
		Post("/tasks", url.Values{"title": {""}, "status": {"blocked"}, "priority": {"urgent"}}).
		AssertRedirectBackWithErrors("title", "status", "priority")

	client.AssertDatabaseEmpty("tasks")
}

func TestAVisitorCanUpdateATask(t *testing.T) {
	client := tests.New(t)

	task := client.Create(factories.Task, func(task *models.Task) { task.Title = "Old title" })

	client.Put("/tasks/"+strconv.FormatInt(task.ID, 10), url.Values{
		"title":       {"New title"},
		"description": {"Updated scope."},
		"status":      {"done"},
		"priority":    {"low"},
	}).AssertRedirectContains("/tasks/").
		AssertProp("task.title", "New title")

	client.AssertDatabaseHas("tasks", db.Values{
		"id":       task.ID,
		"title":    "New title",
		"status":   "done",
		"priority": "low",
	})
}

func TestAVisitorCanDeleteATask(t *testing.T) {
	client := tests.New(t)

	task := client.Create(factories.Task)

	client.Delete("/tasks/" + strconv.FormatInt(task.ID, 10)).AssertRedirect("/tasks")

	client.AssertDatabaseMissing("tasks", db.Values{"id": task.ID})
}

func TestAMissingTaskReturnsNotFound(t *testing.T) {
	client := tests.New(t)

	client.Get("/tasks/9999").AssertNotFound()
}
