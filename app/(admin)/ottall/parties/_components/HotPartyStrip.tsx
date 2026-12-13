'use client'

import { Card, CardBody } from '@/components/ui/Card'
import { MAIN_HOT_LIMIT } from '@/constants/app'
import { cn } from '@/lib/utils'
import type { OwnProduct } from '@/types/domain'

type HotPartyStripProps = {
  hotParties: OwnProduct[]
  isPending: boolean
  onRelease: (id: string) => void
}

// 메인 노출 HOT 현황 띠 — 목록이 여러 페이지라도 어떤 파티가 HOT인지 한눈에 보고 바로 해제할 수 있게 한다
export function HotPartyStrip({ hotParties, isPending, onRelease }: HotPartyStripProps) {
  const isFull = hotParties.length >= MAIN_HOT_LIMIT

  return (
    <Card>
      <CardBody className="flex flex-col gap-2 px-5 py-3 sm:flex-row sm:items-center">
        <p className="text-body-md shrink-0 font-semibold text-text-primary">
          🔥 메인 노출 HOT{' '}
          <span className={cn(isFull ? 'text-red-600' : 'text-brand')}>
            {`${hotParties.length}/${MAIN_HOT_LIMIT}`}
          </span>
        </p>
        {hotParties.length === 0 ? (
          <p className="text-caption-md text-text-muted">
            지정된 HOT 파티가 없습니다. 메인에는 기본 순서(파티원 있는 파티 → 오래된 순)로 노출됩니다.
          </p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {hotParties.map((party) => (
              <li
                key={party.id}
                className="text-caption-md flex items-center gap-1 rounded-full bg-orange-50 py-1 pr-1 pl-3 font-medium text-orange-800"
              >
                <span className="max-w-[180px] truncate">{party.name}</span>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => onRelease(party.id)}
                  aria-label={`${party.name} HOT 해제`}
                  className="flex h-5 w-5 items-center justify-center rounded-full text-orange-700 transition-colors hover:bg-orange-200 disabled:opacity-50"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </CardBody>
    </Card>
  )
}
