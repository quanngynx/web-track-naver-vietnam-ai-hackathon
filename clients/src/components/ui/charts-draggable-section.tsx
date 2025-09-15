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

interface ChartWidget {
  id: string
  title: string
  content: React.ReactNode
  order: number
}

interface ChartsDraggableSectionProps {
  widgets: ChartWidget[]
  onReorder: (widgets: ChartWidget[]) => void
  className?: string
}

interface DraggableChartWidgetProps {
  widget: ChartWidget
  isOverlay?: boolean
}

const DraggableChartWidget: React.FC<DraggableChartWidgetProps> = ({ widget, isOverlay = false }) => {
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
      <Card className={`h-full transition-all duration-300 hover:shadow-xl hover:scale-[1.02] ${isDragging ? 'shadow-2xl scale-105' : 'shadow-lg'} border-0 bg-gradient-to-br from-white to-gray-50/50 dark:from-gray-900 dark:to-gray-800/50`}>
        <CardHeader className="pb-3 px-4 pt-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-bold text-gray-700 dark:text-gray-200">{widget.title}</CardTitle>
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
          {widget.content}
        </CardContent>
      </Card>
    </div>
  )
}

export const ChartsDraggableSection: React.FC<ChartsDraggableSectionProps> = ({ widgets, onReorder, className = '' }) => {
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
        <div className={`grid grid-cols-1 lg:grid-cols-2 gap-6 ${className}`}>
          {sortedWidgets.map((widget) => (
            <div key={widget.id} className="group">
              <DraggableChartWidget widget={widget} />
            </div>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}

export type { ChartWidget }
