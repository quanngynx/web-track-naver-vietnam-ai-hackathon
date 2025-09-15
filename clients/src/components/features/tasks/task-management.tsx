import { useMemo, useState } from "react"
import { Plus } from "lucide-react"
import { List, type RowComponentProps } from "react-window"
import { DeadlinePicker } from "./task-deadline-picker"
import { KanbanRow } from "./task-kanban-row"
import { toast } from "sonner"

import { Card, CardContent, CardHeader, CardTitle } from "../../ui/card"
import { Button } from "../../ui/button"
import { Input } from "../../ui/input"
import { Textarea } from "../../ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../../ui/dialog"
import { Label } from "../../ui/label"
import { useTasks, useCreateTask, useUpdateTaskStatus, useDeleteTask } from "./hooks"

// const getStatusIcon = (status: string) => {
//   switch (status) {
//     case "completed":
//       return <CheckCircle2 className="h-4 w-4 text-green-500" />
//     case "in-progress":
//       return <Clock className="h-4 w-4 text-yellow-500" />
//     case "pending":
//       return <AlertCircle className="h-4 w-4 text-blue-500" />
//     default:
//       return <AlertCircle className="h-4 w-4 text-gray-500" />
//   }
// }

export function TaskManagement() {
  const { data: listData, isLoading } = useTasks({ limit: 100 })
  const createTask = useCreateTask()
  const updateStatus = useUpdateTaskStatus()
  const deleteTaskMut = useDeleteTask()

  const [newTask, setNewTask] = useState({
    title: "",
    description: "",
    priority: "medium" as const,
    status: "pending" as const,
    deadline: "",
    estimatedTime: 60,
    userId: "68c7710dc16dac368032a372",
  })

  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const addTask = () => {
    if (newTask.title && newTask.deadline) {
      createTask.mutate({
        title: newTask.title,
        description: newTask.description || undefined,
        status: newTask.status,
        deadline: newTask.deadline,
        estimatedTime: newTask.estimatedTime,
        userId: newTask.userId,
      }, {
        onSuccess: () => {
          setNewTask({
            title: "",
            description: "",
            priority: "medium",
            status: "pending",
            deadline: "",
            estimatedTime: 60,
            userId: "68c7710dc16dac368032a372",
          })
          setIsDialogOpen(false)
          toast.success('Tạo Task thành công')
        },
        onError: (err) => {
          const msg = err instanceof Error ? err.message : 'Không thể tạo Task'
          toast.error(msg)
        }
      })
    }
  }

  const updateTaskStatus = (id: string, status: 'pending' | 'in-progress' | 'completed' | 'cancelled') => {
    updateStatus.mutate({ taskId: id, status })
  }

  const deleteTask = (id: string) => {
    deleteTaskMut.mutate({ taskId: id })
  }

  // removed priority color helper since API doesn't expose priority

  const tasks = useMemo(() => listData?.tasks ?? [], [listData])
  const todoTasks = tasks.filter((task) => task.status === "pending")
  const inProgressTasks = tasks.filter((task) => task.status === "in-progress")
  const completedTasks = tasks.filter((task) => task.status === "completed")

  if (isLoading) {
    return (
      <Card className="h-full">
        <CardHeader className="">
          <CardTitle className="text-xl font-bold">Quản lý Task</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="py-10 text-center text-muted-foreground">Đang tải dữ liệu...</div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="h-full border-none shadow-none">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-xl font-bold">Quản lý Task</CardTitle>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Plus className="h-4 w-4 mr-2" />
              Thêm Task
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Tạo Task mới</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="title">Tiêu đề</Label>
                <Input
                  id="title"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  placeholder="Nhập tiêu đề task..."
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Mô tả</Label>
                <Textarea
                  id="description"
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  placeholder="Nhập mô tả chi tiết..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="priority">Độ ưu tiên</Label>
                  <Select value={newTask.priority} onValueChange={(value) => setNewTask({ ...newTask, priority: value as typeof newTask.priority })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Thấp</SelectItem>
                      <SelectItem value="medium">Trung bình</SelectItem>
                      <SelectItem value="high">Cao</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="dueDate">Hạn chót</Label>
                  <DeadlinePicker
                    value={newTask.deadline}
                    onChange={(iso) => setNewTask({ ...newTask, deadline: iso })}
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="estimate">Thời lượng dự kiến (phút)</Label>
                <Input id="estimate" type="number" value={newTask.estimatedTime} onChange={(e) => setNewTask({ ...newTask, estimatedTime: Number(e.target.value) })} />
              </div>
              <Button onClick={addTask} className="w-full">
                Tạo Task
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <KanbanColumn
            title={`Cần làm (${todoTasks.length})`}
            colorClass="border-l-blue-500"
            items={todoTasks}
            onAdvance={(id) => updateTaskStatus(id, 'in-progress')}
            onDelete={(id) => deleteTask(id)}
          />
          <KanbanColumn
            title={`Đang làm (${inProgressTasks.length})`}
            colorClass="border-l-yellow-500"
            items={inProgressTasks}
            onAdvance={(id) => updateTaskStatus(id, 'completed')}
            onDelete={(id) => deleteTask(id)}
          />
          <KanbanColumn
            title={`Hoàn thành (${completedTasks.length})`}
            colorClass="border-l-green-500"
            items={completedTasks}
            onAdvance={undefined}
            onDelete={(id) => deleteTask(id)}
            completed
          />
        </div>
      </CardContent>
    </Card>
  )
}

type TaskItem = ReturnType<typeof useTasks> extends { data: infer D } ? D extends { tasks: infer T } ? T extends Array<infer U> ? U : never : never : never

interface KanbanColumnProps {
  title: string
  colorClass: string
  items: TaskItem[]
  onAdvance?: (id: string) => void
  onDelete: (id: string) => void
  completed?: boolean
}

function KanbanColumn({ title, colorClass, items, onAdvance, onDelete, completed = false }: KanbanColumnProps) {
  const itemSize = 200
  const height = 560

  const Row = ({ index, style }: RowComponentProps) => {
    const task = items[index]
    return (
      <div style={style}>
        <KanbanRow
          task={task}
          colorClass={colorClass}
          completed={completed}
          onAdvance={onAdvance}
          onDelete={onDelete}
        />
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <h3 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">{title}</h3>
      <List
        className="rounded-xl border border-border pl-4 pr-2"
        style={{ height }}
        rowCount={items.length}
        rowHeight={itemSize}
        rowComponent={Row}
        rowProps={{}}
      />
    </div>
  )
}
