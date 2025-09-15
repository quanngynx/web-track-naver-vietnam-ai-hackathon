import { ChartContainer, ChartTooltip, ChartTooltipContent } from "../../ui/chart"
import { StatsDraggableSection, type StatsWidget } from "../../ui/stats-draggable-section"
import { ChartsDraggableSection, type ChartWidget } from "../../ui/charts-draggable-section"
import { useWeeklyProductivity, useCurrentMonthTasks, useDayTasks, useUserStats } from "./hooks"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts"
import { Target, Clock, CheckCircle2, Activity } from "lucide-react"
import { useState, useEffect } from "react"

interface GradePerformance {
  subject: string
  grade: number
  trend: 'up' | 'down' | 'stable'
}

interface StudyProgress {
  date: string
  hours: number
  tasksCompleted: number
  productivityScore: number
}

interface TaskStats {
  totalTasks: number
  completedTasks: number
  pendingTasks: number
  overdueTasks: number
  completionRate: number
  averageCompletionTime: number
}

interface ProductivityStats {
  totalTasks: number
  averageProductivityScore: number
  totalEstimatedTime: number
  totalActualTime: number
  efficiencyRatio: number
  completedTasksThisWeek: number
  completedTasksThisMonth: number
}

export function AnalyticsDashboard() {
  const [statsWidgets, setStatsWidgets] = useState<StatsWidget[]>([])
  const [chartWidgets, setChartWidgets] = useState<ChartWidget[]>([])

  // Mock user ID - in real app, this would come from auth context
  const userId = "68c7710dc16dac368032a372"
  const { data: weekProd, isLoading: isLoadingProd } = useWeeklyProductivity(userId)
  const { data: monthTasks, isLoading: isLoadingMonth } = useCurrentMonthTasks(userId)
  const { data: todayTasks, isLoading: isLoadingToday } = useDayTasks({ date: new Date().toISOString().split('T')[0], userId })
  const { data: userStats, isLoading: isLoadingStats } = useUserStats({ userId }, { enabled: !!userId })

  const loading = isLoadingProd || isLoadingMonth || isLoadingToday || isLoadingStats

  const safeGradeData: GradePerformance[] = [
    { subject: "Toán", grade: 8.5, trend: "up" },
    { subject: "Vật lý", grade: 7.8, trend: "down" },
    { subject: "Hóa học", grade: 9.2, trend: "up" },
    { subject: "Lịch sử", grade: 8.0, trend: "stable" },
    { subject: "Văn học", grade: 7.5, trend: "up" },
    { subject: "Anh văn", grade: 8.8, trend: "up" },
  ]

  const safeStudyData: StudyProgress[] = (weekProd?.data ?? []).map(d => ({
    date: d.period,
    hours: Math.round((d.totalActualTime ?? 0) / 60),
    tasksCompleted: d.completedTasks ?? 0,
    productivityScore: Math.round(d.averageProductivity ?? 0),
  }))

  const safeMonthlyData: Array<{ month: string; gpa: number; tasks: number }> =
    (monthTasks?.weeks ?? []).map((w, idx) => ({ month: `W${idx + 1}`, gpa: 3, tasks: w.totalTasks ?? 0 }))

  const safeTaskStats: TaskStats = {
    totalTasks: userStats?.totalTasks ?? (todayTasks?.totalTasks ?? 0),
    completedTasks: userStats?.completedTasks ?? 0,
    pendingTasks: Math.max(0, (userStats?.totalTasks ?? 0) - (userStats?.completedTasks ?? 0)),
    overdueTasks: 0,
    completionRate: (userStats?.completionRate ?? 0) / 100,
    averageCompletionTime: 0,
  }

  const safeProdStats: ProductivityStats = {
    totalTasks: userStats?.totalTasks ?? 0,
    averageProductivityScore: Math.round(userStats?.averageProductivity ?? 0),
    totalEstimatedTime: userStats?.totalEstimatedTime ?? 0,
    totalActualTime: userStats?.totalActualTime ?? 0,
    efficiencyRatio: userStats?.efficiencyRatio ?? 0,
    completedTasksThisWeek: (weekProd?.data ?? []).reduce((s, d) => s + (d.completedTasks ?? 0), 0),
    completedTasksThisMonth: 0,
  }

  console.log(safeProdStats)

  useEffect(() => {
    if (loading) return
    initializeWidgets(safeProdStats, safeTaskStats, safeGradeData, safeStudyData, safeMonthlyData)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, weekProd, monthTasks, todayTasks, userStats])

  const initializeWidgets = (
    prodStats: ProductivityStats | null,
    taskStats: TaskStats | null,
    gradeData: GradePerformance[],
    studyData: StudyProgress[],
    monthlyData: Array<{ month: string; gpa: number; tasks: number }>
  ) => {
    // Initialize Stats Overview widgets
    const stats: StatsWidget[] = [
      {
        id: 'total-tasks',
        title: 'Tổng Task',
        value: taskStats?.totalTasks.toString() || '0',
        change: '+12',
        trend: 'up',
        icon: Target,
        color: 'text-primary',
        order: 1,
      },
      {
        id: 'completion-rate',
        title: 'Tỷ lệ hoàn thành',
        value: `${Math.round((taskStats?.completionRate || 0) * 100)}%`,
        change: '+5%',
        trend: 'up',
        icon: CheckCircle2,
        color: 'text-green-600',
        order: 2,
      },
      {
        id: 'study-hours',
        title: 'Giờ học/tuần',
        value: `${Math.round(studyData.reduce((sum, day) => sum + day.hours, 0))}h`,
        change: '-2.5h',
        trend: 'down',
        icon: Clock,
        color: 'text-blue-600',
        order: 3,
      },
      {
        id: 'productivity-score',
        title: 'Điểm năng suất',
        value: `${Math.round(prodStats?.averageProductivityScore || 0)}`,
        change: '+8',
        trend: 'up',
        icon: Activity,
        color: 'text-purple-600',
        order: 4,
      },
    ]

    // Initialize Grade Performance Chart widgets
    const charts: ChartWidget[] = [
      {
        id: 'grade-chart',
        title: 'Điểm Số Theo Môn',
        order: 1,
        content: (
          <ChartContainer
            config={{
              grade: { label: "Điểm", color: "hsl(var(--chart-1))" },
            }}
            className="h-[300px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gradeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="subject" />
                <YAxis domain={[0, 10]} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="grade" fill="var(--color-chart-1)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        ),
      },
      {
        id: 'study-time-chart',
        title: 'Thời Gian Học Trong Tuần',
        order: 2,
        content: (
          <ChartContainer
            config={{
              hours: { label: "Giờ", color: "hsl(var(--chart-2))" },
            }}
            className="h-[300px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={studyData.map(day => ({ day: new Date(day.date).toLocaleDateString('vi-VN', { weekday: 'short' }), hours: day.hours }))}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line type="monotone" dataKey="hours" stroke="var(--color-chart-2)" strokeWidth={3} dot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        ),
      },
      {
        id: 'task-status-pie',
        title: 'Trạng Thái Task',
        order: 3,
        content: (
          <div className="space-y-4">
            <ChartContainer
              config={{
                completed: { label: "Hoàn thành", color: "#0891b2" },
                pending: { label: "Đang làm", color: "#f59e0b" },
                overdue: { label: "Quá hạn", color: "#ec4899" },
              }}
              className="h-[250px] w-full"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: "Hoàn thành", value: Math.round((taskStats?.completionRate || 0) * 100), color: "#0891b2" },
                      { name: "Đang làm", value: Math.round((1 - (taskStats?.completionRate || 0)) * 50), color: "#f59e0b" },
                      { name: "Quá hạn", value: Math.round((1 - (taskStats?.completionRate || 0)) * 50), color: "#ec4899" },
                    ]}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {[
                      { name: "Hoàn thành", value: Math.round((taskStats?.completionRate || 0) * 100), color: "#0891b2" },
                      { name: "Đang làm", value: Math.round((1 - (taskStats?.completionRate || 0)) * 50), color: "#f59e0b" },
                      { name: "Quá hạn", value: Math.round((1 - (taskStats?.completionRate || 0)) * 50), color: "#ec4899" },
                    ].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <ChartTooltip content={<ChartTooltipContent />} />
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
            <div className="flex flex-wrap gap-2">
              {[
                { name: "Hoàn thành", value: Math.round((taskStats?.completionRate || 0) * 100), color: "#0891b2" },
                { name: "Đang làm", value: Math.round((1 - (taskStats?.completionRate || 0)) * 50), color: "#f59e0b" },
                { name: "Quá hạn", value: Math.round((1 - (taskStats?.completionRate || 0)) * 50), color: "#ec4899" },
              ].map((item, index) => (
                <div key={index} className="flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-xs text-muted-foreground">{item.name}: {item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        ),
      },
      {
        id: 'monthly-progress',
        title: 'Tiến Độ Theo Tháng',
        order: 4,
        content: (
          <ChartContainer
            config={{
              gpa: { label: "GPA", color: "hsl(var(--chart-3))" },
              tasks: { label: "Task (%)", color: "hsl(var(--chart-4))" },
            }}
            className="h-[280px]"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis yAxisId="left" domain={[0, 4]} />
                <YAxis yAxisId="right" orientation="right" domain={[0, 100]} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="gpa"
                  stroke="var(--color-chart-3)"
                  strokeWidth={3}
                  dot={{ r: 6 }}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="tasks"
                  stroke="var(--color-chart-4)"
                  strokeWidth={3}
                  dot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        ),
      },
    ]

    setStatsWidgets(stats)
    setChartWidgets(charts)
  }

  const handleStatsReorder = (newWidgets: StatsWidget[]) => {
    setStatsWidgets(newWidgets)
  }

  const handleChartsReorder = (newWidgets: ChartWidget[]) => {
    setChartWidgets(newWidgets)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg text-muted-foreground">Đang tải dữ liệu...</div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Section A: Stats Overview */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Tổng Quan Thống Kê</h2>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            <span>Kéo thả để sắp xếp</span>
          </div>
        </div>
        <StatsDraggableSection 
          widgets={statsWidgets} 
          onReorder={handleStatsReorder}
        />
      </div>

      {/* Section B: Grade Performance Charts */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Biểu Đồ Hiệu Suất Học Tập</h2>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span>Kéo thả để sắp xếp</span>
          </div>
        </div>
        <ChartsDraggableSection 
          widgets={chartWidgets} 
          onReorder={handleChartsReorder}
        />
      </div>
    </div>
  )
}
