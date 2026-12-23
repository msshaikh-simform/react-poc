import { lazy } from 'react'
import { createBrowserRouter } from 'react-router'
import { RequirePermission } from '../features/auth/useCan'
import { DashboardPage } from '../features/dashboard/DashboardPage'
import { LearnPage } from '../features/learn/LearnPage'
import { HistoryTab, MaterialLayout, NotesTab, OverviewTab } from '../features/materials/MaterialDetail'
import { MaterialsPage } from '../features/materials/MaterialsPage'
import { QuoteBuilderPage } from '../features/quotes/QuoteBuilderPage'
import { QuotesPage } from '../features/quotes/QuotesPage'
import { NotFoundPage, RouteError } from './NotFoundPage'
import { RootLayout } from './RootLayout'

// #region lazy
// Code splitting: these screens become separate files, downloaded on first visit
const LabsPage = lazy(() => import('../features/labs/LabsPage'))
const ShipPage = lazy(() => import('../features/ship/ShipPage'))
// #endregion lazy

// #region routes
export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'materials', element: <MaterialsPage /> },
      {
        path: 'materials/:materialId', // route parameter
        element: <MaterialLayout />, // nested layout with <Outlet />
        children: [
          { index: true, element: <OverviewTab /> },
          { path: 'history', element: <HistoryTab /> },
          { path: 'notes', element: <NotesTab /> },
        ],
      },
      { path: 'quotes', element: <QuotesPage /> },
      {
        element: <RequirePermission permission="quotes.write" />,
        children: [{ path: 'quotes/new', element: <QuoteBuilderPage /> }],
      },
      { path: 'labs', element: <LabsPage /> },
      { path: 'ship', element: <ShipPage /> },
      { path: 'learn', element: <LearnPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
// #endregion routes
