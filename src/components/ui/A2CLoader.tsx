import { A2CLogo } from '@/components/ui/A2CLogo'
import { cn } from '@/utils/cn'

export function A2CLoader({ label = 'Loading...', className }: { label?: string; className?: string }) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-4 py-8 text-center', className)}>
      <A2CLogo compact className="a2c-brand-logo--loading scale-[0.8] origin-center" />
      {label && <p className="text-sm font-medium tracking-wide text-gray-400 animate-pulse">{label}</p>}
    </div>
  )
}
