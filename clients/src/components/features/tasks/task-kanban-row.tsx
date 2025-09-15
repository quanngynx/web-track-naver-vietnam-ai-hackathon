import { Button } from '../../ui/button'
import { Badge } from '../../ui/badge'
import { Card } from '../../ui/card'
import { CheckCircle2, Trash2, AlertCircle, Clock } from 'lucide-react'
import type { TaskModel } from '../../../types/contracts/models/tasks'

export interface KanbanColumnProps {
  title: string
  colorClass: string
  items: TaskModel[]
  onAdvance?: (id: string) => void
  onDelete: (id: string) => void
  completed?: boolean
  itemSize?: number
}

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'completed':
      return <CheckCircle2 className="h-4 w-4 text-green-500" />
    case 'in-progress':
      return <Clock className="h-4 w-4 text-yellow-500" />
    case 'pending':
      return <AlertCircle className="h-4 w-4 text-blue-500" />
    default:
      return <AlertCircle className="h-4 w-4 text-gray-500" />
  }
}

export function KanbanRow({ task, colorClass, completed, onAdvance, onDelete }: {
  task: TaskModel
  colorClass: string
  completed?: boolean
  onAdvance?: (id: string) => void
  onDelete: (id: string) => void
}) {
  return (
    <Card className={`p-3 min-h-[188px] gap-2 border-l-4 border-border ${colorClass} ${completed ? 'opacity-75' : ''}`}>
      <div className="flex items-start justify-between mb-2">
        <h4 className={`font-medium text-sm text-balance ${completed ? 'line-through' : ''} flex items-center gap-2`}>
          {getStatusIcon(task.status)}{task.title}
        </h4>
        <div className="flex gap-1">
          {onAdvance && (
            <Button variant="ghost" size="sm" onClick={() => onAdvance(task._id)}>
              <CheckCircle2 className="h-3 w-3" />
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={() => onDelete(task._id)}>
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </div>
      <p className="text-xs text-muted-foreground mb-2 text-pretty">{task.description}</p>
      <div className="flex items-center justify-between">
        <Badge className="text-xs">{task.status.charAt(0).toUpperCase() + task.status.slice(1)}</Badge>
        <span className="text-xs text-muted-foreground">{new Date(task.deadline).toLocaleDateString()}</span>
      </div>
      <div className="mt-1">
        <span className="text-xs bg-muted px-2 py-1 rounded">{completed ? `Thực tế: ${task.actualTime ?? 0} phút` : `Dự kiến: ${task.estimatedTime ?? 0} phút`}</span>
      </div>
    </Card>
  )
}


