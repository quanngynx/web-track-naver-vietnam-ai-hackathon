import { useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "sonner"

import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card"
import { Input } from "../../ui/input"
import { Button } from "../../ui/button"
import { authApi } from "./api"
import type { RegisterRequest } from "../../../types/requests/auth"
import Cookies from "js-cookie"
import { TokenService } from "../../../stores/services/service-auth"
import { registerSchema } from "./validations/register-schema"
import { Loader2, Eye, EyeOff } from "lucide-react"
import { Link } from "react-router"

type FormValues = z.infer<typeof registerSchema>

export default function RegisterPage() {
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(registerSchema),
    mode: 'onTouched'
  })

  const onSubmit = async (values: FormValues) => {
    setLoading(true)
    try {
      const payload: RegisterRequest = {
        email: values.email,
        password: values.password,
        userName: values.userName
      }
      const res = await authApi.register(payload)
      if (res) {
        // Try to extract tokens from multiple possible shapes
        const maybeAccess = (res as unknown as { accessToken?: string }).accessToken
        const maybeRefresh = (res as unknown as { refreshToken?: string }).refreshToken
        const metaTokens = (res as unknown as { metadata?: { metadata?: { tokens?: { accessToken?: string; refreshToken?: string }, user?: unknown } } }).metadata?.metadata?.tokens
        const metaUser = (res as unknown as { metadata?: { metadata?: { user?: unknown } } }).metadata?.metadata?.user
        const accessToken = maybeAccess ?? metaTokens?.accessToken
        const refreshToken = maybeRefresh ?? metaTokens?.refreshToken

        if (accessToken) {
          if (refreshToken) TokenService.setTokens(accessToken, refreshToken)
          else TokenService.setToken(accessToken)
        }

        if (metaUser) Cookies.set('user', JSON.stringify(metaUser), { expires: 7 })

        toast.success('Registered successfully')
      }
    } catch (e) {
      toast.error((e as Error).message || 'Register failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto w-full  max-w-[400px] p-4">
      <Card>
        <CardHeader>
          <CardTitle>Create account</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="userName" className="text-sm font-medium">Username</label>
              <Input id="userName" placeholder="yourname" aria-invalid={!!errors.userName} {...register('userName')} />
              {errors.userName && (
                <p className="text-xs text-destructive" role="alert" aria-live="polite">{errors.userName.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium">Email</label>
              <Input id="email" type="email" placeholder="you@example.com" aria-invalid={!!errors.email} autoComplete="email" {...register('email')} />
              {errors.email && (
                <p className="text-xs text-destructive" role="alert" aria-live="polite">{errors.email.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium">Password</label>
              <div className="relative">
                <Input id="password" type={showPassword ? 'text' : 'password'} placeholder="Your password" aria-invalid={!!errors.password} autoComplete="new-password" {...register('password')} />
                <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-2 my-auto p-1 text-muted-foreground hover:text-foreground" onClick={() => setShowPassword(v => !v)}>
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs text-destructive" role="alert" aria-live="polite">{errors.password.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <label htmlFor="confirmPassword" className="text-sm font-medium">Confirm password</label>
              <div className="relative">
                <Input id="confirmPassword" type={showConfirm ? 'text' : 'password'} placeholder="Repeat password" aria-invalid={!!errors.confirmPassword} autoComplete="new-password" {...register('confirmPassword')} />
                <button type="button" aria-label={showConfirm ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-2 my-auto p-1 text-muted-foreground hover:text-foreground" onClick={() => setShowConfirm(v => !v)}>
                  {showConfirm ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-xs text-destructive" role="alert" aria-live="polite">{errors.confirmPassword.message}</p>
              )}
            </div>
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? <span className="inline-flex items-center gap-2"><Loader2 className="size-4 animate-spin" /> Creating account...</span> : 'Create account'}
            </Button>
            <p className="text-xs text-muted-foreground text-center">Already have an account? <Link to="/login" className="text-primary hover:underline">Sign in</Link></p>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}


