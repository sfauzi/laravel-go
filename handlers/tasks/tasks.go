package tasks

import (
	"go.laravel.com/date"
	"go.laravel.com/db"
	"go.laravel.com/head"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

const perPage = 10

type Filters struct {
	Search   string `json:"search"`
	Status   string `json:"status"`
	Priority string `json:"priority"`
	Sort     string `json:"sort"`
}

func (f *Filters) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Status, rule.In(models.StatusTodo, models.StatusInProgress, models.StatusDone)),
		rule.Field(&f.Priority, rule.In(models.PriorityLow, models.PriorityMedium, models.PriorityHigh)),
		rule.Field(&f.Sort, rule.In("newest", "due", "priority")),
	)
}

type TaskInput struct {
	Title       string     `json:"title"`
	Description *string    `json:"description"`
	Status      string     `json:"status"`
	Priority    string     `json:"priority"`
	DueOn       *date.Date `json:"due_on"`
}

func (f *TaskInput) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Title, rule.Required, rule.Max(255)),
		rule.Field(&f.Description, rule.Max(2000)),
		rule.Field(&f.Status, rule.Required, rule.In(models.StatusTodo, models.StatusInProgress, models.StatusDone)),
		rule.Field(&f.Priority, rule.Required, rule.In(models.PriorityLow, models.PriorityMedium, models.PriorityHigh)),
	)
}

type Counts struct {
	Total      int `json:"total"`
	Todo       int `json:"todo"`
	InProgress int `json:"in_progress"`
	Done       int `json:"done"`
	Overdue    int `json:"overdue"`
}

func Index(r *web.Request) *web.Response {
	filters := Filters{Sort: "newest"}
	if err := r.QueryInto(&filters); err != nil {
		return web.Fail(err)
	}

	tasks, err := filtered(r, filters).Paginate(r, r.Page(perPage))
	if err != nil {
		return web.Fail(err)
	}

	counts, err := counts(r)
	if err != nil {
		return web.Fail(err)
	}

	head.Merge(r, head.Head{Title: "Task board"})

	return inertia.Render("Tasks/Index", inertia.Props{
		"tasks":   tasks,
		"filters": filters,
		"counts":  counts,
	})
}

func Create(r *web.Request) *web.Response {
	head.Merge(r, head.Head{Title: "New task"})

	return inertia.Render("Tasks/Create", inertia.Props{
		"statuses":   models.Statuses(),
		"priorities": models.Priorities(),
	})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[TaskInput]()
	if err != nil {
		return web.Fail(err)
	}

	task := models.Task{
		Title:       form.Title,
		Description: form.Description,
		Status:      models.TaskStatus(form.Status),
		Priority:    models.TaskPriority(form.Priority),
		DueOn:       form.DueOn,
	}

	if task.Status == models.StatusDone {
		now := date.Now(r)
		task.CompletedAt = &now
	}

	if err := model.Create(r, &task); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Task created.")

	return web.RedirectRoute("tasks.show", "task", task.ID)
}

func Show(r *web.Request) *web.Response {
	task, err := model.FromRoute[models.Task](r, "task")
	if err != nil {
		return web.Fail(err)
	}

	head.Merge(r, head.Head{Title: task.Title})

	return inertia.Render("Tasks/Show", inertia.Props{"task": task})
}

func Edit(r *web.Request) *web.Response {
	task, err := model.FromRoute[models.Task](r, "task")
	if err != nil {
		return web.Fail(err)
	}

	head.Merge(r, head.Head{Title: "Edit task"})

	return inertia.Render("Tasks/Edit", inertia.Props{
		"task":       task,
		"statuses":   models.Statuses(),
		"priorities": models.Priorities(),
	})
}

func Update(r *web.Request) *web.Response {
	task, err := model.FromRoute[models.Task](r, "task")
	if err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[TaskInput]()
	if err != nil {
		return web.Fail(err)
	}

	status := models.TaskStatus(form.Status)
	completedAt := task.CompletedAt

	switch {
	case status == models.StatusDone && completedAt == nil:
		now := date.Now(r)
		completedAt = &now
	case status != models.StatusDone:
		completedAt = nil
	}

	if err := model.Update(r, &task, db.Values{
		"title":        form.Title,
		"description":  form.Description,
		"status":       status,
		"priority":     models.TaskPriority(form.Priority),
		"due_on":       form.DueOn,
		"completed_at": completedAt,
	}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Task updated.")

	return web.RedirectRoute("tasks.show", "task", task.ID)
}

func Destroy(r *web.Request) *web.Response {
	task, err := model.FromRoute[models.Task](r, "task")
	if err != nil {
		return web.Fail(err)
	}

	if err := model.Delete(r, &task); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Task deleted.")

	return web.RedirectRoute("tasks.index")
}

func filtered(r *web.Request, f Filters) *model.Builder[models.Task] {
	query := model.Query[models.Task]()

	if f.Search != "" {
		pattern := "%" + f.Search + "%"
		query = query.WhereGroup(func(q *model.Builder[models.Task]) *model.Builder[models.Task] {
			return q.WhereLike("title", pattern, false).OrWhereLike("description", pattern, false)
		})
	}

	if f.Status != "" {
		query = query.WhereEq("status", f.Status)
	}

	if f.Priority != "" {
		query = query.WhereEq("priority", f.Priority)
	}

	switch f.Sort {
	case "due":
		return query.OrderBy("due_on").OrderBy("id")
	case "priority":
		return query.OrderByRaw("FIELD(priority, 'high', 'medium', 'low')").OrderByDesc("id")
	}

	return query.Latest("created_at").OrderByDesc("id")
}

func counts(r *web.Request) (Counts, error) {
	today := date.Today(r)

	total, err := model.Query[models.Task]().Count(r)
	if err != nil {
		return Counts{}, err
	}

	todo, err := model.Query[models.Task]().WhereEq("status", models.StatusTodo).Count(r)
	if err != nil {
		return Counts{}, err
	}

	inProgress, err := model.Query[models.Task]().WhereEq("status", models.StatusInProgress).Count(r)
	if err != nil {
		return Counts{}, err
	}

	done, err := model.Query[models.Task]().WhereEq("status", models.StatusDone).Count(r)
	if err != nil {
		return Counts{}, err
	}

	overdue, err := model.Query[models.Task]().
		WhereLt("due_on", today).
		WhereNe("status", models.StatusDone).
		Count(r)
	if err != nil {
		return Counts{}, err
	}

	return Counts{
		Total:      total,
		Todo:       todo,
		InProgress: inProgress,
		Done:       done,
		Overdue:    overdue,
	}, nil
}
