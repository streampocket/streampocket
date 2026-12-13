'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import type { OwnProduct, OwnProductStatus } from '@/types/domain'
import type { BadgeVariant } from '@/components/ui/Badge'
import { PARTY_TYPE_META } from '@/constants/app'
import { withOttEnglishName } from '@/constants/ottNames'
import { cn } from '@/lib/utils'

type OwnProductCardProps = {
  product: OwnProduct
}

const STATUS_MAP: Record<OwnProductStatus, { label: string; variant: BadgeVariant }> = {
  recruiting: { label: '모집중', variant: 'green' },
  closed: { label: '모집완료', variant: 'blue' },
  expired: { label: '만료', variant: 'gray' },
}

export function OwnProductCard({ product }: OwnProductCardProps) {
  const status = STATUS_MAP[product.status]
  const partyType = PARTY_TYPE_META[product.partyType] ?? PARTY_TYPE_META.shared
  const progress = product.totalSlots > 0
    ? Math.round((product.filledSlots / product.totalSlots) * 100)
    : 0
  const isInactive = product.status !== 'recruiting'

  return (
    <Link href={`/party/${product.id}`}>
      <Card
        className={cn(
          'overflow-hidden transition-shadow hover:shadow-md',
          isInactive && 'opacity-60',
        )}
      >
        {/* 이미지 영역 */}
        <div className="relative flex items-center justify-center bg-gray-50 p-4">
          {/* 관리자 지정 HOT — 배지 줄은 이미 길어(모바일 줄바꿈) 비어 있는 이미지 모서리에 겹쳐 둔다.
              노랑 "바로 시청 가능"과 구분되게 빨강→주황 그라데이션 */}
          {product.hotAt && (
            <Badge
              variant="red"
              className="absolute top-2 left-2 bg-linear-to-r from-red-500 to-orange-400 text-white shadow-sm"
            >
              🔥 HOT
            </Badge>
          )}
          {product.imagePath ? (
            <div className="relative h-16 w-16">
              {/* 정적 OTT 이미지는 256px로 미리 압축돼 있어 추가 변환이 불필요 (Vercel 변환 쿼터 절약) */}
              <Image
                src={product.imagePath}
                alt={product.name}
                fill
                className="object-contain"
                sizes="64px"
                unoptimized
              />
            </div>
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-gray-200 text-text-muted">
              <span className="text-heading-lg">?</span>
            </div>
          )}
        </div>

        {/* 정보 영역 */}
        <div className="space-y-2 p-4">
          <div className="flex flex-wrap items-center gap-2">
            {/* WebGradients Sunny Morning — 즉시 시청 강조 (기존 뱃지 색과 구분) */}
            <Badge
              variant="orange"
              className="bg-linear-to-r from-[#f6d365] to-[#fda085] text-amber-900"
            >
              바로 시청 가능
            </Badge>
            <Badge variant="blue">{product.category.name}</Badge>
            <Badge variant={partyType.variant}>{partyType.label}</Badge>
            <Badge variant={status.variant}>{status.label}</Badge>
          </div>

          <h3 className="text-body-lg line-clamp-2 font-semibold text-text-primary">
            {withOttEnglishName(product.name)}
          </h3>

          <div className="flex items-center gap-3 text-body-md text-text-secondary">
            {/* 두 분기 모두 "요소"만 내놓고, 각 요소의 자식은 문자열 하나로 합친다.
                자식이 문자열 하나면 React가 텍스트 파이버를 만들지 않고 textContent로 갱신하므로
                (react-dom의 shouldSetTextContent 경로) 브라우저 번역기가 텍스트 노드를 바꿔치기해도
                removeChild를 호출하지 않아 NotFoundError가 나지 않는다.
                기존에는 할인 분기가 요소, 정가 분기가 맨몸 텍스트여서 분기 전환 시 텍스트 노드를 지웠다. */}
            <span>
              {product.currentPrice != null && product.currentPrice < product.price ? (
                <>
                  <span className="mr-1 text-text-muted line-through">
                    {`${product.price.toLocaleString()}원`}
                  </span>
                  <span className="font-semibold text-brand">
                    {`${product.currentPrice.toLocaleString()}원`}
                  </span>
                </>
              ) : (
                <span>{`${product.price.toLocaleString()}원`}</span>
              )}
            </span>
            <span>{product.startedAt ? `${product.remainingDays ?? 0}일 남음` : `${product.durationDays}일`}</span>
          </div>

          {/* 모집 프로그레스 */}
          <div>
            <div className="mb-1 flex items-center justify-between text-caption-sm text-text-muted">
              <span>모집 현황</span>
              {/* 조각난 텍스트는 파이버가 여러 개 생겨 번역 후 갱신이 먹지 않는다 — 문자열 하나로 합친다 */}
              <span>{`${product.filledSlots}/${product.totalSlots}명`}</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
              <div
                className={cn(
                  'h-full rounded-full transition-all',
                  progress >= 100 ? 'bg-gray-400' : 'bg-brand',
                )}
                style={{ width: `${Math.min(progress, 100)}%` }}
              />
            </div>
          </div>
        </div>
      </Card>
    </Link>
  )
}
