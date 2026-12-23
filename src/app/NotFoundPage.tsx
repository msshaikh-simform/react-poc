import { isRouteErrorResponse, Link, useRouteError } from 'react-router'

export function NotFoundPage() {
  return (
    <div className="state">
      <p>404: no screen at this address.</p>
      <Link to="/">Back to the dashboard</Link>
    </div>
  )
}

export function RouteError() {
  const error = useRouteError()
  const message = isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : (error as Error).message
  return (
    <div className="state state-error" role="alert">
      <p>Something went wrong: {message}</p>
      <a href="/">Reload the app</a>
    </div>
  )
}
