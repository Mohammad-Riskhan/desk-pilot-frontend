import { Navigate } from 'react-router'
import { useMe } from '@/api/hooks/useAuth'
import { navItemsFor } from '@/lib/navigation'

/** Sends each role to its first page. */
export function HomeRedirect() {
  const { data: user } = useMe()
  return user ? <Navigate to={navItemsFor(user.role)[0].path} replace /> : null
}
