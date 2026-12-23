// #region api-error
/** Shape of an ASP.NET Core ProblemDetails / ValidationProblemDetails body */
export interface ProblemDetails {
  title?: string
  detail?: string
  errors?: Record<string, string[]>
}

export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: Record<string, string[]>

  constructor(status: number, problem: ProblemDetails = {}) {
    super(messageFor(status, problem))
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = problem.errors ?? {}
  }
}

export function messageFor(status: number, problem: ProblemDetails = {}): string {
  switch (status) {
    case 401: return 'Your session has ended. Please sign in again.'
    case 403: return "You don't have permission to do that."
    case 404: return problem.title ?? 'Not found.'
    case 409: return problem.title ?? 'That record already exists.'
    default:
      return status >= 500 ? 'The server had a problem. Please retry.' : (problem.title ?? 'Request failed.')
  }
}
// #endregion api-error
