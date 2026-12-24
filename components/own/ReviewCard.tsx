import Image from 'next/image'
import Link from 'next/link'
import { Card, CardBody, CardFooter } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { cn, formatDateOnly } from '@/lib/utils'
import type { OwnReview } from '@/types/domain'
import { StarRating } from './StarRating'

/**
 * - card: 모든 화면폭에서 카드형 (OTT 페이지)
 * - responsiveList: 1200px 이하에서 리스트형(왼쪽 작은 썸네일 + 오른쪽 텍스트), 초과에서 카드형 (/reviews)
 * - compact: 모든 화면폭에서 고정 폭 가로형 소형 카드 (메인 리뷰 자동 흐름)
 *
 * 리스트형은 카드 클래스 위에 `max-[1201px]:`(= 폭 1200px 이하) 덮어쓰기로만 만든다.
 * 카드·리스트를 두 벌 렌더하면 같은 리뷰 링크·본문이 HTML에 두 번 들어가고(SEO 중복),
 * JS로 화면폭을 판별하면 서버 렌더 직후 모양이 바뀌며 깜빡인다.
 */
type ReviewCardVariant = 'card' | 'responsiveList' | 'compact'

type ReviewCardProps = {
  review: OwnReview
  variant?: ReviewCardVariant
}

export function ReviewCard({ review, variant = 'card' }: ReviewCardProps) {
  if (variant === 'compact') return <CompactReviewCard review={review} />

  const isList = variant === 'responsiveList'

  return (
    <Link href={`/reviews/${review.id}`} aria-label={`${review.product.name} 리뷰 자세히 보기`}>
      <Card
        className={cn(
          'flex h-full flex-col overflow-hidden transition-shadow hover:shadow-md',
          isList && 'max-[1201px]:flex-row',
        )}
      >
        <div
          className={cn(
            'relative aspect-16/10 w-full bg-gray-100',
            // 리스트형 썸네일: 고정폭, 높이는 행 높이에 맞춘다(고정 크기라 레이아웃 밀림 없음)
            isList &&
              'max-[1201px]:aspect-auto max-[1201px]:min-h-28 max-[1201px]:w-28 max-[1201px]:shrink-0 sm:max-[1201px]:w-40',
          )}
        >
          <ReviewThumbnail
            review={review}
            // 리스트형 썸네일은 최대 160px이라 큰 이미지를 받지 않게 한다
            sizes={
              isList
                ? '(min-width: 1201px) 33vw, 160px'
                : '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw'
            }
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <CardBody
            className={cn(
              'flex flex-1 flex-col gap-2',
              isList && 'max-[1201px]:gap-1.5 max-[1201px]:p-3 sm:max-[1201px]:p-4',
            )}
          >
            <ReviewCategoryDate review={review} />
            <ReviewRatingRow review={review} />
            <div className={cn('text-heading-sm text-text-primary', isList && 'max-[1201px]:truncate')}>
              {review.product.name}
            </div>
            <p
              className={cn(
                'line-clamp-3 text-body-md text-text-secondary',
                isList && 'max-[1201px]:line-clamp-2',
              )}
            >
              {review.content}
            </p>
          </CardBody>

          <CardFooter
            className={cn(
              'flex items-center justify-between',
              isList && 'max-[1201px]:px-3 max-[1201px]:py-2 sm:max-[1201px]:px-4',
            )}
          >
            <span className="text-caption-sm text-text-muted">{review.user.name}</span>
            <span className="text-caption-md font-semibold text-brand">자세히 보기 →</span>
          </CardFooter>
        </div>
      </Card>
    </Link>
  )
}

/**
 * 가로형 소형 카드. 카드형 클래스 위에 덮어쓰지 않고 자기 클래스만 쓴다 —
 * `cn`은 tailwind-merge가 아니라서 같은 속성(p-5 vs p-3 등)이 겹치면 어느 쪽이 이길지 보장되지 않는다.
 * 그래서 패딩이 박힌 CardBody·CardFooter 대신 div를 쓰고, 내용 줄은 공용 조각을 재사용한다.
 */
function CompactReviewCard({ review }: { review: OwnReview }) {
  return (
    <Link
      href={`/reviews/${review.id}`}
      aria-label={`${review.product.name} 리뷰 자세히 보기`}
      className="block h-full"
    >
      <Card className="flex h-full w-[280px] flex-row overflow-hidden transition-shadow hover:shadow-md sm:w-[320px]">
        {/* 고정 폭 썸네일, 높이는 카드 높이에 맞춘다 (고정 크기라 레이아웃 밀림 없음) */}
        <div className="relative w-24 shrink-0 bg-gray-100">
          <ReviewThumbnail review={review} sizes="96px" />
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex flex-1 flex-col gap-1 px-3 pt-3 pb-2">
            <ReviewCategoryDate review={review} />
            <ReviewRatingRow review={review} />
            <div className="truncate text-heading-sm text-text-primary">{review.product.name}</div>
            <p className="line-clamp-2 text-body-md text-text-secondary">{review.content}</p>
          </div>
          <div className="flex items-center justify-between border-t border-border px-3 py-2">
            <span className="truncate text-caption-sm text-text-muted">{review.user.name}</span>
            <span className="shrink-0 text-caption-md font-semibold text-brand">자세히 보기 →</span>
          </div>
        </div>
      </Card>
    </Link>
  )
}

function ReviewThumbnail({ review, sizes }: { review: OwnReview; sizes: string }) {
  return review.imageUrl ? (
    <Image
      src={review.imageUrl}
      alt={`${review.product.name} 리뷰 이미지`}
      fill
      sizes={sizes}
      className="object-cover"
    />
  ) : (
    <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-brand-light to-indigo-100 px-1 text-center text-caption-sm text-text-secondary">
      이미지 없음
    </div>
  )
}

function ReviewCategoryDate({ review }: { review: OwnReview }) {
  return (
    <div className="flex items-center gap-2">
      <Badge variant="purple">{review.product.category.name}</Badge>
      <span className="text-caption-sm text-text-muted">{formatDateOnly(review.createdAt)}</span>
    </div>
  )
}

function ReviewRatingRow({ review }: { review: OwnReview }) {
  return (
    <div className="flex items-center gap-2">
      <StarRating value={review.rating} size="sm" />
      <span className="text-caption-md font-semibold text-text-primary">{review.rating.toFixed(1)}</span>
    </div>
  )
}
