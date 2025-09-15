import { Button } from '../../ui/button'
import { Input } from '../../ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../ui/dialog'
import { Clock } from 'lucide-react'

interface DeadlinePickerProps {
  value: string
  onChange: (iso: string) => void
}

const toLocal = (iso: string): string => {
  if (!iso) return ''
  const d = new Date(iso)
  const pad = (n: number) => `${n}`.padStart(2, '0')
  const y = d.getFullYear()
  const m = pad(d.getMonth() + 1)
  const day = pad(d.getDate())
  const h = pad(d.getHours())
  const mi = pad(d.getMinutes())
  return `${y}-${m}-${day}T${h}:${mi}`
}

export function DeadlinePicker({ value, onChange }: DeadlinePickerProps) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="justify-between">
          <span>{value ? new Date(value).toLocaleString() : 'Chọn thời gian'}</span>
          <Clock className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[360px]">
        <DialogHeader>
          <DialogTitle>Chọn hạn chót</DialogTitle>
        </DialogHeader>
        <div className="space-y-2">
          <Input
            type="datetime-local"
            value={toLocal(value)}
            onChange={(e) => {
              const v = e.target.value
              const iso = v ? new Date(v).toISOString() : ''
              onChange(iso)
            }}
          />
          <div className="text-xs text-muted-foreground">Định dạng ISO sẽ được gửi lên server</div>
        </div>
      </DialogContent>
    </Dialog>
  )
}


