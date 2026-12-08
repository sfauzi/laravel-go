package routes

import (
	"net/http"

	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/tasks"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/", func(*web.Request) *web.Response {
		return web.RedirectRoute("tasks.index")
	}).Name("home")

	route.Resource("tasks", routing.Resource{
		Index:   tasks.Index,
		Create:  tasks.Create,
		Store:   tasks.Store,
		Show:    tasks.Show,
		Edit:    tasks.Edit,
		Update:  tasks.Update,
		Destroy: tasks.Destroy,
	})

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
