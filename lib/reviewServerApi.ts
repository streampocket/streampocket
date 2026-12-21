import { cache } from 'react'
import { API_BASE_URL } from '@/constants/app'
import type { OwnCategory, OwnReview } from '@/types/domain'

// 필터용 참조 데이터(카테고리·상품)의 서버 fetch 캐시 시간 — 자주 안 바뀌므로 5분
const FILTER_DATA_REVALIDATE_SECONDS = 300

type ListResponse = {
  data: {
    items: OwnReview[]
    total: number
    page: number
    pageSize: number
    totalPages: number
  }
}

type DetailResponse = {
  data: OwnReview
}

type CategoriesResponse = {
  data: OwnCategory[]
}

type ProductsResponse = {
  data: { id: string; name: string }[]
}

export type ReviewListServerParams = {
  productId?: string
  categoryId?: string
  sort?: 'latest' | 'rating'
  page?: number
  pageSize?: number
}

function buildQuery(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === '') continue
    search.set(key, String(value))
  }
  const qs = search.toString()
  return qs ? `?${qs}` : ''
}

/** /reviews 목록의 서버 fetch 캐시 시간 — 새 리뷰가 최대 이만큼 늦게 목록에 보인다(상세는 no-store라 즉시) */
export const REVIEW_LIST_REVALIDATE_SECONDS = 60

type FetchReviewsOptions = {
  /**
   * 지정하면 그 초만큼 캐시, 없으면 no-store.
   * 기본값을 캐시로 바꾸지 않는 이유: /ott/[slug]는 generateStaticParams가 있고 이 조회가
   * 그 페이지의 유일한 no-store 요청이라, 캐시로 바꾸면 페이지가 빌드 시 정적 생성(ISR)으로
   * 전환된다(빌드 중 API 실패 시 빈 데이터가 박힌 채 배포될 위험). 필요한 곳만 명시적으로 켠다.
   */
  revalidateSeconds?: number
}

export async function fetchReviewsServer(
  params: ReviewListServerParams,
  options: FetchReviewsOptions = {},
) {
  const qs = buildQuery(params)
  const res = await fetch(
    `${API_BASE_URL}/own/reviews${qs}`,
    options.revalidateSeconds !== undefined
      ? { next: { revalidate: options.revalidateSeconds } }
      : { cache: 'no-store' },
  )
  if (!res.ok) {
    throw new Error('리뷰 목록을 불러오지 못했습니다.')
  }
  const json: ListResponse = await res.json()
  return json.data
}

// react cache()로 같은 요청 내 dedupe — generateMetadata와 페이지 본문이 각각 호출해도 fetch 1회
export const fetchReviewServer = cache(async (id: string): Promise<OwnReview | null> => {
  const res = await fetch(`${API_BASE_URL}/own/reviews/${id}`, { cache: 'no-store' })
  if (res.status === 404) return null
  if (!res.ok) {
    throw new Error('리뷰를 불러오지 못했습니다.')
  }
  const json: DetailResponse = await res.json()
  return json.data
})

export async function fetchOwnCategoriesServer(): Promise<OwnCategory[]> {
  const res = await fetch(`${API_BASE_URL}/own/categories`, {
    next: { revalidate: FILTER_DATA_REVALIDATE_SECONDS },
  })
  if (!res.ok) return []
  const json: CategoriesResponse = await res.json()
  return json.data
}

export async function fetchOwnProductsLiteServer(categoryId?: string) {
  const qs = buildQuery({ categoryId })
  const res = await fetch(`${API_BASE_URL}/own/products${qs}`, {
    next: { revalidate: FILTER_DATA_REVALIDATE_SECONDS },
  })
  if (!res.ok) return []
  const json: ProductsResponse = await res.json()
  return json.data
}
