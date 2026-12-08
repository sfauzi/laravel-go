package factories

import (
	"go.laravel.com/factory"

	"app/models"
)

var Task = factory.New(func(fake *factory.Faker) models.Task {
	return models.Task{
		Title:    fake.Sentence(),
		Status:   models.StatusTodo,
		Priority: models.PriorityMedium,
	}
})
