import React, { useMemo } from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
} from '@dnd-kit/sortable'
import {
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Card, CardContent, CardHeader, CardTitle } from './card'
import { GripVertical } from 'lucide-react'

interface StatsWidget {
  id: string
  title: string
  value: string
  change: string
  trend: 'up' | 'down' | 'stable'
  icon: React.ComponentType<{ className?: string }>
  color: string
  order: number
}

interface StatsDraggableSectionProps {
  widgets: StatsWidget[]
  onReorder: (widgets: StatsWidget[]) => void
  className?: string
}

interface DraggableStatsWidgetProps {
  widget: StatsWidget
  isOverlay?: boolean
}

const DraggableStatsWidget: React.FC<DraggableStatsWidgetProps> = ({ widget, isOverlay = false }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: widget.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`${isOverlay ? 'z-50' : ''}`}
    >
      <Card className={`h-full py-2 transition-all duration-300 hover:shadow-xl hover:scale-[1.02] ${isDragging ? 'shadow-2xl scale-105' : 'shadow-lg'} border-0 bg-gradient-to-br from-white to-gray-50/50 dark:from-gray-900 dark:to-gray-800/50`}>
        <CardHeader className="pb-3 px-4 pt-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold text-gray-700 dark:text-gray-200">{widget.title}</CardTitle>
            <div
              {...attributes}
              {...listeners}
              className="cursor-grab active:cursor-grabbing p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-md transition-colors duration-200 opacity-0 group-hover:opacity-100"
            >
              <GripVertical className="h-4 w-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" />
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0 px-4 pb-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-bold">{widget.value}</p>
              <div className="flex items-center gap-1 mt-1">
                {widget.trend === "up" && <div className="h-3 w-3 text-green-500">↗</div>}
                {widget.trend === "down" && <div className="h-3 w-3 text-red-500">↘</div>}
                <span
                  className={`text-xs ${
                    widget.trend === "up"
                      ? "text-green-500"
                      : widget.trend === "down"
                        ? "text-red-500"
                        : "text-muted-foreground"
                  }`}
                >
                  {widget.change}
                </span>
              </div>
            </div>
            <div className={`p-2 rounded-lg bg-sidebar-accent ${widget.color}`}>
              <widget.icon className="h-5 w-5" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export const StatsDraggableSection: React.FC<StatsDraggableSectionProps> = ({ widgets, onReorder, className = '' }) => {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (active.id !== over?.id) {
      const oldIndex = widgets.findIndex((widget) => widget.id === active.id)
      const newIndex = widgets.findIndex((widget) => widget.id === over?.id)

      const newWidgets = arrayMove(widgets, oldIndex, newIndex)
      onReorder(newWidgets)
    }
  }

  const sortedWidgets = useMemo(() => {
    return [...widgets].sort((a, b) => a.order - b.order)
  }, [widgets])

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={widgets.map(widget => widget.id)} strategy={rectSortingStrategy}>
        <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 ${className}`}>
          {sortedWidgets.map((widget) => (
            <div key={widget.id} className="group">
              <DraggableStatsWidget widget={widget} />
            </div>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}

export type { StatsWidget }
