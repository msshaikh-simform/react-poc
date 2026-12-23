import type { ReactNode } from 'react'
import { Outlet } from 'react-router'
import { useSession, type Permission } from '../../shared/store/session'

// #region permissions
export const useCan = (permission: Permission) =>
  useSession((s) => s.user?.permissions.includes(permission) ?? false)

/** Hide what is not allowed. The server still enforces it (403). */
export function Can({ permission, children }: { permission: Permission; children: ReactNode }) {
  return useCan(permission) ? <>{children}</> : null
}

/** Route guard, like [Authorize] on a controller */
export function RequirePermission({ permission }: { permission: Permission }) {
  return useCan(permission) ? <Outlet /> : (
    <div className="state state-error" role="alert">
      <p>403: your role cannot open this screen. Sign in as Admin to see it.</p>
    </div>
  )
}
// #endregion permissions
