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

interface GridItem {
  id: string
  title: string
  content: React.ReactNode
  order: number
}

interface DraggableGridProps {
  items: GridItem[]
  onReorder: (items: GridItem[]) => void
  className?: string
}

interface DraggableCardProps {
  item: GridItem
  isOverlay?: boolean
}

const DraggableCard: React.FC<DraggableCardProps> = ({ item, isOverlay = false }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id })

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
            <CardTitle className="text-sm font-semibold text-gray-700 dark:text-gray-200">{item.title}</CardTitle>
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
          {item.content}
        </CardContent>
      </Card>
    </div>
  )
}

export const DraggableGrid: React.FC<DraggableGridProps> = ({ items, onReorder, className = '' }) => {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event

    if (active.id !== over?.id) {
      const oldIndex = items.findIndex((item) => item.id === active.id)
      const newIndex = items.findIndex((item) => item.id === over?.id)

      const newItems = arrayMove(items, oldIndex, newIndex)
      onReorder(newItems)
    }
  }

  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => a.order - b.order)
  }, [items])

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={items.map(item => item.id)} strategy={rectSortingStrategy}>
        <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 ${className}`}>
          {sortedItems.map((item) => (
            <div key={item.id} className="group">
              <DraggableCard item={item} />
            </div>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}

export type { GridItem }
