import { Outlet } from "react-router"
import naverLogo from "../assets/naver-logo.svg"
import hackathonGraphic from "../assets/hackathon-graphic.svg"

export function AuthLayout() {
  return (
    <div className="min-h-screen relative flex items-center justify-center">
      {/* Decorative hackathon graphic */}
      <img
        aria-hidden
        src={hackathonGraphic}
        alt=""
        className="pointer-events-none select-none absolute -top-10 right-0 opacity-50"
        style={{ width: 'min(60vmin, 560px)' }}
      />
      {/* Centered NAVER logo */}
      <img
        aria-hidden
        src={naverLogo}
        alt="NAVER logo"
        className="pointer-events-none select-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-75"
        style={{ width: 'min(48vmin, 480px)' }}
      />
      <div className="absolute inset-0 bg-background/70 backdrop-blur-[2px]" />
      <div className="relative z-10 w-full max-w-lg px-4">
        <Outlet />
      </div>
    </div>
  )
}


