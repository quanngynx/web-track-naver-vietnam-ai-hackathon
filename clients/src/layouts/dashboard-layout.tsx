"use client"

import { useState, useEffect, useMemo, useRef } from "react"
import { Outlet, useNavigate, useLocation } from "react-router"
import { Button } from "../components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "../components/ui/sheet"
import { Badge } from "../components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar"
import { Separator } from "../components/ui/separator"
import { BookOpen, Calendar, CheckSquare, Menu, Settings, Bell, Home, GraduationCap } from "lucide-react"
import { AuthService } from "../stores/services/service-auth"
import { toast } from "sonner"

export function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeItem, setActiveItem] = useState("");
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)

  const navigation = useMemo(() => [
    { name: "Tổng quan", icon: Home, path: "/", id: "overview", badge: null },
    { name: "Quản lý Task", icon: CheckSquare, path: "/tasks", id: "tasks", badge: null },
    { name: "Lịch học", icon: Calendar, path: "/calendar", id: "calendar", badge: null },
    { name: "Thông tin SV", icon: BookOpen, path: "/students", id: "students", badge: null },
  ], []);

  // Update active item based on current route
  useEffect(() => {
    const currentPath = location.pathname;
    const currentItem = navigation.find(item => item.path === currentPath)?.id || "overview";
    setActiveItem(currentItem);
  }, [location.pathname, navigation]);

  // Close user menu on outside click
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node
      if (!menuRef.current) return
      if (userMenuOpen && !menuRef.current.contains(target) && !(triggerRef.current && triggerRef.current.contains(target))) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocClick)
    return () => document.removeEventListener('mousedown', onDocClick)
  }, [userMenuOpen])

  const handleLogout = () => {
    AuthService.logout()
    toast.success('Logged out')
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="flex h-screen">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="sm" className="lg:hidden fixed top-4 left-4 z-50">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-64 p-0">
            <div className="flex flex-col h-full">
              <div className="flex h-16 items-center px-4 border-b">
                <div className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-primary" />
                  <span className="text-xl font-bold">StudyFlow</span>
                </div>
              </div>
              <nav className="flex-1 p-4">
                <div className="space-y-1">
                  {navigation.map((item) => (
                    <Button
                      key={item.id}
                      variant={item.id === activeItem ? "default" : "ghost"}
                      className="w-full justify-start"
                      onClick={() => {
                        navigate(item.path);
                      }}
                    >
                      <item.icon className="mr-3 h-4 w-4" />
                      {item.name}
                      {item.badge && (
                        <Badge variant="secondary" className="ml-auto">
                          {item.badge}
                        </Badge>
                      )}
                    </Button>
                  ))}
                </div>
              </nav>
            </div>
          </SheetContent>
        </Sheet>

        <div className="hidden lg:flex lg:w-64 lg:flex-col lg:border-r">
          <div className="flex flex-col flex-grow bg-card">
            <div className="flex h-16 items-center px-4 border-b">
              <div className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-primary" />
                <span className="text-xl font-bold">StudyFlow</span>
              </div>
            </div>
            <nav className="flex-1 p-4">
              <div className="space-y-1">
                {navigation.map((item) => (
                  <Button
                    key={item.id}
                    variant={item.id === activeItem ? "default" : "ghost"}
                    className="w-full justify-start"
                    onClick={() => {
                      navigate(item.path);
                    }}
                  >
                    <item.icon className="mr-3 h-4 w-4" />
                    {item.name}
                    {item.badge && (
                      <Badge variant="secondary" className="ml-auto">
                        {item.badge}
                      </Badge>
                    )}
                  </Button>
                ))}
              </div>
            </nav>
            <Separator />
            <div className="p-4">
              <div className="flex items-center space-x-3">
                <Avatar>
                  <AvatarImage src="/placeholder.svg?height=32&width=32" />
                  <AvatarFallback>NV</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">Nguyễn Văn A</p>
                  <p className="text-xs text-muted-foreground truncate">Sinh viên</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col">
          <header className="flex h-16 items-center gap-4 border-b bg-background px-4 lg:px-6">
            <div className="flex flex-1 items-center gap-4">
              <h2 className="text-2xl font-bold lg:pl-0 pl-12">
                {navigation.find((item) => item.id === activeItem)?.name || "Dashboard"}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm">
                <Bell className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm">
                <Settings className="h-4 w-4" />
              </Button>
              <Separator orientation="vertical" className="h-6" />
              <div className="relative" ref={menuRef}>
                <button ref={triggerRef} className="rounded-full focus-visible:ring-ring/50 focus-visible:ring-[3px]" onClick={() => setUserMenuOpen(v => !v)}>
                  <Avatar className="h-8 w-8">
                    <AvatarImage src="/placeholder.svg?height=32&width=32" />
                    <AvatarFallback>NV</AvatarFallback>
                  </Avatar>
                </button>
                <div
                  className={
                    "absolute right-0 mt-2 w-44 rounded-md border bg-popover text-popover-foreground shadow-md z-50 transition-all duration-200 ease-out origin-top-right " +
                    (userMenuOpen ? "opacity-100 scale-100 translate-y-0 pointer-events-auto" : "opacity-0 scale-95 -translate-y-1 pointer-events-none")
                  }
                  aria-hidden={!userMenuOpen}
                >
                  <button className="w-full px-3 py-2 text-left text-sm hover:bg-accent" onClick={() => { setUserMenuOpen(false); navigate('/students') }}>Profile</button>
                  <button className="w-full px-3 py-2 text-left text-sm hover:bg-accent" onClick={() => { setUserMenuOpen(false); navigate('/notifications') }}>Notifications</button>
                  <Separator />
                  <button className="w-full px-3 py-2 text-left text-sm text-destructive hover:bg-destructive/10" onClick={handleLogout}>Logout</button>
                </div>
              </div>
            </div>
          </header>

          <main className="flex-1 overflow-auto p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
