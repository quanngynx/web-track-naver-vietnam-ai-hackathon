import { useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"
import Cookies from "js-cookie"

import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card"
import { Input } from "../../ui/input"
import { Button } from "../../ui/button"
import { authApi } from "./api"
import { TokenService } from "../../../stores/services/service-auth"
import { loginSchema } from "./validations/login-schema"
import type { LoginRequest } from "../../../types/requests/auth"
import { Loader2, Eye, EyeOff } from "lucide-react"
import { Link, useNavigate } from "react-router"

type FormValues = z.infer<typeof loginSchema>

export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const navigate = useNavigate()
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched'
  })

  const onSubmit = async (values: FormValues) => {
    setLoading(true)
    try {
      const payload: LoginRequest = values
      const res = await authApi.login(payload)
      if (res) {
        // Try to extract tokens from multiple possible shapes
        const maybeAccess = (res as unknown as { accessToken?: string }).accessToken
        const maybeRefresh = (res as unknown as { refreshToken?: string }).refreshToken
        const metaTokens = (res as unknown as { metadata?: { tokens?: { accessToken?: string; refreshToken?: string } } }).metadata?.tokens
        const accessToken = maybeAccess ?? metaTokens?.accessToken
        const refreshToken = maybeRefresh ?? metaTokens?.refreshToken

        if (accessToken) {
          if (refreshToken) TokenService.setTokens(accessToken, refreshToken)
          else TokenService.setToken(accessToken)
        }

        // Store user info if present
        const userA = (res as unknown as { user?: unknown }).user
        const userB = (res as unknown as { metadata?: { user?: unknown } }).metadata?.user
        const user = userA ?? userB
        if (user) Cookies.set('user', JSON.stringify(user), { expires: 7 })

        toast.success('Logged in successfully')
        navigate('/', { replace: true })
      }
    } catch (e) {
      toast.error((e as Error).message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-[380px] p-4">
      <Card>
        <CardHeader>
          <CardTitle>Welcome back</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium">Email</label>
              <Input id="email" type="email" placeholder="you@example.com" aria-invalid={!!errors.email} autoComplete="email" autoFocus {...register('email', { required: true })} />
              {errors.email && (
                <p className="text-xs text-destructive" role="alert" aria-live="polite">{errors.email.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium">Password</label>
              <div className="relative">
                <Input id="password" type={showPassword ? 'text' : 'password'} placeholder="Your password" aria-invalid={!!errors.password} autoComplete="current-password" {...register('password', { required: true })} />
                <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-2 my-auto p-1 text-muted-foreground hover:text-foreground" onClick={() => setShowPassword(v => !v)}>
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-destructive" role="alert" aria-live="polite">{errors.password.message}</p>
              )}
            </div>
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? <span className="inline-flex items-center gap-2"><Loader2 className="size-4 animate-spin" /> Signing in...</span> : 'Sign in'}
            </Button>
            <p className="text-xs text-muted-foreground text-center">Don't have an account? <Link to="/register" className="text-primary hover:underline">Create one</Link></p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}


