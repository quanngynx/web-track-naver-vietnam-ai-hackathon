"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card"
import { Button } from "../components/ui/button"
import { Badge } from "../components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog"
import { Input } from "../components/ui/input"
import { Label } from "../components/ui/label"
import { Textarea } from "../components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select"
import { ChevronLeft, ChevronRight, Plus, Clock, BookOpen } from "lucide-react"

interface CalendarEvent {
  id: string
  title: string
  description: string
  date: string
  time: string
  type: "class" | "exam" | "assignment" | "meeting"
  subject: string
}

export function CalendarView() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  console.log(selectedDate);
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [events, setEvents] = useState<CalendarEvent[]>([
    {
      id: "1",
      title: "Lớp Toán học",
      description: "Chương 3: Đạo hàm và ứng dụng",
      date: "2024-01-15",
      time: "08:00",
      type: "class",
      subject: "Toán học",
    },
    {
      id: "2",
      title: "Kiểm tra Vật lý",
      description: "Kiểm tra 45 phút chương Điện học",
      date: "2024-01-18",
      time: "14:00",
      type: "exam",
      subject: "Vật lý",
    },
    {
      id: "3",
      title: "Nộp bài tập Hóa học",
      description: "Bài tập về phản ứng hóa học",
      date: "2024-01-20",
      time: "23:59",
      type: "assignment",
      subject: "Hóa học",
    },
  ])

  const [newEvent, setNewEvent] = useState<Partial<CalendarEvent>>({
    title: "",
    description: "",
    date: "",
    time: "",
    type: "class",
    subject: "",
  })

  const monthNames = [
    "Tháng 1",
    "Tháng 2",
    "Tháng 3",
    "Tháng 4",
    "Tháng 5",
    "Tháng 6",
    "Tháng 7",
    "Tháng 8",
    "Tháng 9",
    "Tháng 10",
    "Tháng 11",
    "Tháng 12",
  ]

  const dayNames = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"]

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days = []

    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
    }

    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day))
    }

    return days
  }

  const getEventsForDate = (date: Date) => {
    const dateString = date.toISOString().split("T")[0]
    return events.filter((event) => event.date === dateString)
  }

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case "class":
        return "bg-primary text-primary-foreground"
      case "exam":
        return "bg-destructive text-destructive-foreground"
      case "assignment":
        return "bg-secondary text-secondary-foreground"
      case "meeting":
        return "bg-accent text-accent-foreground"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  const getEventTypeLabel = (type: string) => {
    switch (type) {
      case "class":
        return "Lớp học"
      case "exam":
        return "Kiểm tra"
      case "assignment":
        return "Bài tập"
      case "meeting":
        return "Họp"
      default:
        return "Khác"
    }
  }

  const addEvent = () => {
    if (newEvent.title && newEvent.date && newEvent.time && newEvent.subject) {
      const event: CalendarEvent = {
        id: Date.now().toString(),
        title: newEvent.title,
        description: newEvent.description || "",
        date: newEvent.date,
        time: newEvent.time,
        type: newEvent.type as "class" | "exam" | "assignment" | "meeting",
        subject: newEvent.subject,
      }
      setEvents([...events, event])
      setNewEvent({
        title: "",
        description: "",
        date: "",
        time: "",
        type: "class",
        subject: "",
      })
      setIsDialogOpen(false)
    }
  }

  const navigateMonth = (direction: "prev" | "next") => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev)
      if (direction === "prev") {
        newDate.setMonth(prev.getMonth() - 1)
      } else {
        newDate.setMonth(prev.getMonth() + 1)
      }
      return newDate
    })
  }

  const days = getDaysInMonth(currentDate)
  const today = new Date()
  const todayEvents = getEventsForDate(today)

  return (
    <div className="space-y-4">
      {/* Calendar Card */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg font-bold">Lịch học</CardTitle>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">
                <Plus className="h-4 w-4 mr-2" />
                Thêm sự kiện
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Tạo sự kiện mới</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="event-title">Tiêu đề</Label>
                  <Input
                    id="event-title"
                    value={newEvent.title}
                    onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                    placeholder="Nhập tiêu đề sự kiện..."
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="event-description">Mô tả</Label>
                  <Textarea
                    id="event-description"
                    value={newEvent.description}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    onChange={(e:any) => setNewEvent({ ...newEvent, description: e.target.value })}
                    placeholder="Nhập mô tả chi tiết..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="event-date">Ngày</Label>
                    <Input
                      id="event-date"
                      type="date"
                      value={newEvent.date}
                      onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="event-time">Giờ</Label>
                    <Input
                      id="event-time"
                      type="time"
                      value={newEvent.time}
                      onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="event-type">Loại</Label>
                    <Select
                      value={newEvent.type}
                      onValueChange={(value:string) =>
                        setNewEvent({ ...newEvent, type: value as "class" | "exam" | "assignment" | "meeting" })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="class">Lớp học</SelectItem>
                        <SelectItem value="exam">Kiểm tra</SelectItem>
                        <SelectItem value="assignment">Bài tập</SelectItem>
                        <SelectItem value="meeting">Họp</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="event-subject">Môn học</Label>
                    <Input
                      id="event-subject"
                      value={newEvent.subject}
                      onChange={(e) => setNewEvent({ ...newEvent, subject: e.target.value })}
                      placeholder="Tên môn học..."
                    />
                  </div>
                </div>
                <Button onClick={addEvent} className="w-full">
                  Tạo sự kiện
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          {/* Calendar Header */}
          <div className="flex items-center justify-between mb-4">
            <Button variant="outline" size="sm" onClick={() => navigateMonth("prev")}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <h3 className="text-lg font-semibold">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h3>
            <Button variant="outline" size="sm" onClick={() => navigateMonth("next")}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {dayNames.map((day) => (
              <div key={day} className="p-2 text-center text-sm font-medium text-muted-foreground">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {days.map((day, index) => {
              if (!day) {
                return <div key={index} className="p-2 h-20"></div>
              }

              const dayEvents = getEventsForDate(day)
              const isToday = day.toDateString() === today.toDateString()

              return (
                <div
                  key={day.toISOString()}
                  className={`p-1 h-20 border rounded cursor-pointer hover:bg-muted/50 ${
                    isToday ? "bg-primary/10 border-primary" : "border-border"
                  }`}
                  onClick={() => setSelectedDate(day)}
                >
                  <div className={`text-sm font-medium mb-1 ${isToday ? "text-primary" : "text-foreground"}`}>
                    {day.getDate()}
                  </div>
                  <div className="space-y-1">
                    {dayEvents.slice(0, 2).map((event) => (
                      <div
                        key={event.id}
                        className={`text-xs px-1 py-0.5 rounded truncate ${getEventTypeColor(event.type)}`}
                      >
                        {event.title}
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <div className="text-xs text-muted-foreground">+{dayEvents.length - 2} khác</div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Today's Events */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Sự kiện hôm nay
          </CardTitle>
        </CardHeader>
        <CardContent>
          {todayEvents.length > 0 ? (
            <div className="space-y-3">
              {todayEvents.map((event) => (
                <div key={event.id} className="flex items-start gap-3 p-3 border rounded-lg">
                  <div className="flex-shrink-0">
                    <Badge className={`${getEventTypeColor(event.type)}`}>{getEventTypeLabel(event.type)}</Badge>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm text-balance">{event.title}</h4>
                    <p className="text-xs text-muted-foreground text-pretty">{event.description}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-muted-foreground">{event.time}</span>
                      <span className="text-xs bg-muted px-2 py-1 rounded">{event.subject}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <BookOpen className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Không có sự kiện nào hôm nay</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
