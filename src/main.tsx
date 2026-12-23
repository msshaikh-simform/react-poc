import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { router } from './app/router'
import { readConfig } from './config/runtime'
import { ApiError } from './shared/api/errors'
import { ToastProvider } from './shared/ui/Toast'
import './styles.css'

// #region query-client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000, // data counts as fresh for 30 s: no refetch
      retry: (count, error) => !(error instanceof ApiError && error.status < 500) && count < 1,
    },
  },
})
// #endregion query-client

async function start() {
  const root = createRoot(document.getElementById('root')!)
  let useMock: boolean
  try {
    useMock = readConfig().USE_MOCK_API
  } catch (error) {
    root.render(<div className="state state-error" role="alert">{(error as Error).message}</div>)
    return
  }

  // The fake server (Mock Service Worker) answers the API calls
  if (useMock) {
    const { startMockServer } = await import('./mocks/start')
    await startMockServer()
  }

  root.render(
    // #region providers
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <ToastProvider>
          <RouterProvider router={router} />
        </ToastProvider>
      </QueryClientProvider>
    </StrictMode>,
    // #endregion providers
  )
}

void start()
