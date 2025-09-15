import type { ReactNode } from "react"
import { Navigate, useLocation } from "react-router"
import Cookies from "js-cookie"
import { isTokenExpired } from "../common/utils/is-token-expired"

interface ProtectedRouteProps {
  children: ReactNode
}

export function ProtectedRoute({ children }: ProtectedRouteProps) {
  const location = useLocation()
  const token = Cookies.get('token') || null
  const isValid = token !== null && !isTokenExpired(token)

  if (!isValid) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return <>{children}</>
}


