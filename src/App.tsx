import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { lazy, Suspense, useState, type ReactElement } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { Toaster } from 'sonner'
import { PublicOnly, RequireAuth, RequireRole } from '@/auth/guards'
import { useToken } from '@/auth/session'
import { AppLayout } from '@/components/AppLayout'
import { navItems } from '@/lib/navigation'
import { AuditPage } from '@/pages/admin/AuditPage'
import { CategoriesPage } from '@/pages/admin/CategoriesPage'
import { SlaPage } from '@/pages/admin/SlaPage'
import { UsersPage } from '@/pages/admin/UsersPage'
import { ComingSoonPage } from '@/pages/ComingSoonPage'
import { HomeRedirect } from '@/pages/HomeRedirect'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { CompanySignUpPage } from '@/pages/public/CompanySignUpPage'
import { LoginPage } from '@/pages/public/LoginPage'
import { RegisterPage } from '@/pages/public/RegisterPage'
import { NewTicketPage } from '@/pages/tickets/NewTicketPage'
import { TicketListPage } from '@/pages/tickets/TicketListPage'
import { TicketPage } from '@/pages/tickets/detail/TicketPage'

// Loaded only when opened, because the chart library is large
const ReportsPage = lazy(() =>
  import('@/pages/reports/ReportsPage').then((module) => ({ default: module.ReportsPage })),
)

/** Finished pages. Any other menu item shows ComingSoonPage. */
const pages: Record<string, ReactElement> = {
  '/tickets': <TicketListPage />,
  '/queue': <TicketListPage />,
  '/reports': (
    <Suspense>
      <ReportsPage />
    </Suspense>
  ),
  '/audit': <AuditPage />,
  '/users': <UsersPage />,
  '/categories': <CategoriesPage />,
  '/sla': <SlaPage />,
}

export default function App() {
  const token = useToken()
  // A new login or a logout remounts everything, so no cached data is left from the previous user.
  return (
    <>
      <Session key={token} />
      <Toaster position="top-center" richColors />
    </>
  )
}

function Session() {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: 1 } } }),
  )

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicOnly />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/signup" element={<CompanySignUpPage />} />
          </Route>

          <Route element={<RequireAuth />}>
            <Route element={<AppLayout />}>
              <Route index element={<HomeRedirect />} />
              {navItems.map((item) => (
                <Route key={item.path} element={<RequireRole roles={item.roles} />}>
                  <Route
                    path={item.path}
                    element={pages[item.path] ?? <ComingSoonPage titleKey={item.labelKey} />}
                  />
                </Route>
              ))}
              <Route path="/tickets/new" element={<NewTicketPage />} />
              <Route path="/tickets/:id" element={<TicketPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
