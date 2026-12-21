import type { Metadata } from 'next'
import Link from 'next/link'
import { Button } from '@/components/ui/Button'
import {
  REVIEW_PAGE_SIZE,
  USER_BRAND_NAME,
  USER_OG_IMAGE,
  USER_SITE_URL,
} from '@/constants/app'
import {
  fetchOwnCategoriesServer,
  fetchOwnProductsLiteServer,
  fetchReviewsServer,
  REVIEW_LIST_REVALIDATE_SECONDS,
} from '@/lib/reviewServerApi'
import { ReviewCard } from '@/components/own/ReviewCard'
import { ReviewFilters } from './_components/ReviewFilters'
import { ReviewPagination } from './_components/ReviewPagination'

/** JSON-LD 삽입용 직렬화 — '<'를 이스케이프해 script 태그가 조기 종료되지 않게 한다 */
function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

type SearchParams = {
  productId?: string
  categoryId?: string
  sort?: string
  page?: string
}

type ReviewsPageProps = {
  searchParams: Promise<SearchParams>
}

export async function generateMetadata({ searchParams }: ReviewsPageProps): Promise<Metadata> {
  const sp = await searchParams
  // 브랜드명은 layout의 title.template이 붙인다 — 여기서 또 넣으면 두 번 붙는다.
  // openGraph·twitter는 template이 적용되지 않으므로 직접 넣는다.
  const titleBase = '파티원 리뷰'
  const ogTitle = `${titleBase} | ${USER_BRAND_NAME}`
  const description = sp.categoryId
    ? `${USER_BRAND_NAME} 파티원이 직접 남긴 OTT 이용 후기를 확인하세요.`
    : `${USER_BRAND_NAME}에서 OTT 파티에 참여한 회원들이 남긴 별점과 후기를 모아보세요.`
  return {
    title: titleBase,
    description,
    // 필터·페이지·utm 쿼리 변형 주소를 대표 주소 하나로 통합 (중복 색인 방지)
    alternates: { canonical: `${USER_SITE_URL}/reviews` },
    openGraph: { title: ogTitle, description, images: [USER_OG_IMAGE] },
    twitter: { card: 'summary_large_image', title: ogTitle, description, images: [USER_OG_IMAGE] },
  }
}

function normalizeSort(value: string | undefined): 'latest' | 'rating' {
  return value === 'rating' ? 'rating' : 'latest'
}

function normalizePage(value: string | undefined): number {
  const n = Number.parseInt(value ?? '', 10)
  return Number.isFinite(n) && n >= 1 ? n : 1
}

export default async function ReviewsPage({ searchParams }: ReviewsPageProps) {
  const sp = await searchParams
  const sort = normalizeSort(sp.sort)
  const page = normalizePage(sp.page)
  const categoryId = sp.categoryId || undefined
  const productId = sp.productId || undefined

  const [list, categories, products] = await Promise.all([
    fetchReviewsServer(
      { categoryId, productId, sort, page, pageSize: REVIEW_PAGE_SIZE },
      { revalidateSeconds: REVIEW_LIST_REVALIDATE_SECONDS },
    ),
    fetchOwnCategoriesServer(),
    fetchOwnProductsLiteServer(categoryId),
  ])

  function buildHref(nextPage: number): string {
    const params = new URLSearchParams()
    if (categoryId) params.set('categoryId', categoryId)
    if (productId) params.set('productId', productId)
    if (sort !== 'latest') params.set('sort', sort)
    if (nextPage > 1) params.set('page', String(nextPage))
    const qs = params.toString()
    return `/reviews${qs ? `?${qs}` : ''}`
  }

  // 회원이 남긴 후기 모음이라는 걸 명시한다. canonical과 같은 대표 주소를 쓴다 —
  // 필터·페이지 쿼리가 붙어도 색인 대표는 /reviews 하나다.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: '파티원 리뷰',
    description: `${USER_BRAND_NAME}에서 OTT 파티에 참여한 회원들이 남긴 별점과 후기`,
    url: `${USER_SITE_URL}/reviews`,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: list.total,
      itemListElement: list.items.map((review, index) => ({
        '@type': 'ListItem',
        position: (page - 1) * REVIEW_PAGE_SIZE + index + 1,
        url: `${USER_SITE_URL}/reviews/${review.id}`,
      })),
    },
  }

  return (
    <section className="space-y-6 py-4">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-display text-text-primary">파티원 리뷰</h1>
          <p className="mt-1 text-body-md text-text-secondary">
            실제 파티에 참여한 {USER_BRAND_NAME} 회원이 남긴 별점과 후기예요.
          </p>
        </div>
        <Link href="/reviews/new">
          <Button variant="primary">리뷰 작성하기</Button>
        </Link>
      </header>

      <ReviewFilters
        categories={categories}
        products={products}
        currentCategoryId={categoryId}
        currentProductId={productId}
        currentSort={sort}
      />

      {list.items.length === 0 ? (
        <div className="rounded-xl border border-border bg-card-bg py-20 text-center text-body-md text-text-muted">
          아직 등록된 리뷰가 없어요.
        </div>
      ) : (
        // 1200px 이하는 리스트형(한 줄에 리뷰 하나), 초과는 카드 3열 — ReviewCard의 분기 기준과 같아야 한다
        <div className="grid grid-cols-1 gap-3 min-[1201px]:grid-cols-3 min-[1201px]:gap-4">
          {list.items.map((review) => (
            <ReviewCard key={review.id} review={review} variant="responsiveList" />
          ))}
        </div>
      )}

      <ReviewPagination page={list.page} totalPages={list.totalPages} buildHref={buildHref} />
    </section>
  )
}
