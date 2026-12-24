import { ReviewCard } from '@/components/own/ReviewCard'
import type { OwnReview } from '@/types/domain'

type ReviewGridProps = {
  reviews: OwnReview[]
}

/**
 * 리뷰 목록 그리드 — 1200px 이하는 리스트형(한 줄에 리뷰 하나), 초과는 카드 3열.
 * `/reviews`와 `/ott/[slug]`가 같이 쓴다. 분기 기준(1201px)은 ReviewCard `responsiveList`와 같아야 한다.
 */
export function ReviewGrid({ reviews }: ReviewGridProps) {
  return (
    <div className="grid grid-cols-1 gap-3 min-[1201px]:grid-cols-3 min-[1201px]:gap-4">
      {reviews.map((review) => (
        <ReviewCard key={review.id} review={review} variant="responsiveList" />
      ))}
    </div>
  )
}
