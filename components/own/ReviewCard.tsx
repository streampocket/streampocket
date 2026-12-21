import Image from 'next/image'
import Link from 'next/link'
import { Card, CardBody, CardFooter } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { cn, formatDateOnly } from '@/lib/utils'
import type { OwnReview } from '@/types/domain'
import { StarRating } from './StarRating'

/**
 * - card: 모든 화면폭에서 카드형 (랜딩·OTT 페이지)
 * - responsiveList: 1200px 이하에서 리스트형(왼쪽 작은 썸네일 + 오른쪽 텍스트), 초과에서 카드형 (/reviews)
 *
 * 리스트형은 카드 클래스 위에 `max-[1201px]:`(= 폭 1200px 이하) 덮어쓰기로만 만든다.
 * 카드·리스트를 두 벌 렌더하면 같은 리뷰 링크·본문이 HTML에 두 번 들어가고(SEO 중복),
 * JS로 화면폭을 판별하면 서버 렌더 직후 모양이 바뀌며 깜빡인다.
 */
type ReviewCardVariant = 'card' | 'responsiveList'

type ReviewCardProps = {
  review: OwnReview
  variant?: ReviewCardVariant
}

export function ReviewCard({ review, variant = 'card' }: ReviewCardProps) {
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
          {review.imageUrl ? (
            <Image
              src={review.imageUrl}
              alt={`${review.product.name} 리뷰 이미지`}
              fill
              // 리스트형 썸네일은 최대 160px이라 큰 이미지를 받지 않게 한다
              sizes={
                isList
                  ? '(min-width: 1201px) 33vw, 160px'
                  : '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw'
              }
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-brand-light to-indigo-100 px-1 text-center text-caption-sm text-text-secondary">
              이미지 없음
            </div>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <CardBody
            className={cn(
              'flex flex-1 flex-col gap-2',
              isList && 'max-[1201px]:gap-1.5 max-[1201px]:p-3 sm:max-[1201px]:p-4',
            )}
          >
            <div className="flex items-center gap-2">
              <Badge variant="purple">{review.product.category.name}</Badge>
              <span className="text-caption-sm text-text-muted">{formatDateOnly(review.createdAt)}</span>
            </div>
            <div className="flex items-center gap-2">
              <StarRating value={review.rating} size="sm" />
              <span className="text-caption-md font-semibold text-text-primary">
                {review.rating.toFixed(1)}
              </span>
            </div>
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
