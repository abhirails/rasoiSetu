import { Link } from 'react-router-dom'
import { cn } from '@/utils/cn'

type A2CLogoProps = {
  compact?: boolean
  showProduct?: boolean
  to?: string
  className?: string
}

/** Brand mark aligned with a2cai.in — A2C letters + gradient "2" + tagline */
export function A2CLogo({ compact = false, showProduct = false, to, className }: A2CLogoProps) {
  const content = (
    <div className={cn('a2c-brand-logo inline-flex min-w-0 items-center gap-3', className)}>
      <div className="a2c-brand-logo__mark" aria-hidden="true">
        <div className="a2c-brand-logo__letters">
          <span className="a2c-brand-logo__a">A</span>
          <span className="a2c-brand-logo__two">2</span>
          <span className="a2c-brand-logo__c">C</span>
        </div>
      </div>
      {!compact && (
        <div className="a2c-brand-logo__content min-w-0 leading-tight">
          <div className="a2c-brand-logo__name whitespace-nowrap text-left">A2C AI</div>
          <div className="a2c-brand-logo__tagline whitespace-nowrap text-left">About to Change</div>
          {showProduct && (
            <div className="mt-1 text-[0.65rem] font-semibold tracking-wide text-saffron-400">
              RasoiSetu AI
            </div>
          )}
        </div>
      )}
    </div>
  )

  if (to) {
    return (
      <Link to={to} className="inline-flex border-none bg-transparent p-0 text-left no-underline">
        {content}
      </Link>
    )
  }

  return content
}
