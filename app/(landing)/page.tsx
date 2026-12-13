import type { Metadata } from 'next'
import { FaqSection } from '@/app/(landing)/_components/FaqSection'
import { HeroSection } from '@/app/(landing)/_components/HeroSection'
import { PopularProductsSection } from '@/app/(landing)/_components/PopularProductsSection'
import { ReviewsSection } from '@/app/(landing)/_components/ReviewsSection'
import { StepsSection } from '@/app/(landing)/_components/StepsSection'
import { TrustSection } from '@/app/(landing)/_components/TrustSection'
import { VideoSection } from '@/app/(landing)/_components/VideoSection'
import { PublicFooter } from '@/components/layout/PublicFooter'
import { PublicHeader } from '@/components/layout/PublicHeader'
import {
  LANDING_FAQS,
  LANDING_NAV_ITEMS,
  LANDING_REVIEWS_LIMIT,
  LANDING_SECTION_IDS,
  LANDING_STEPS,
  LANDING_TRUST_ITEMS,
} from '@/app/(landing)/_data'
import { API_BASE_URL, MAIN_HOT_LIMIT, USER_BRAND_NAME, USER_OG_IMAGE, USER_SITE_URL } from '@/constants/app'
import { OTT_ENGLISH_NAME_LIST } from '@/constants/ottNames'
import { fetchLatestVideos } from '@/app/(landing)/_lib/fetchYoutubeRss'
import { fetchLandingReviews } from '@/app/(landing)/_lib/fetchLandingReviews'
import type { OwnProduct, OwnReview } from '@/types/domain'

// 검색결과에 보이는 앞부분(구글 ~155자)에 가치 제안이 들어오도록 순서를 잡았다.
// 이전에는 OTT 이름 7종의 한글+영문 병기가 앞을 다 차지해 "파티로 나눠 저렴하게"가 잘려 나갔다.
// 단어를 지우지는 않는다 — 영문명은 뒤에 그대로 남겨 검색어 커버리지를 유지한다.
const LANDING_DESCRIPTION =
  '숏폼 드라마·OTT 멤버십(구독권)을 파티(쉐어)로 나눠 저렴하게 이용하세요. OTTALL(오티티올)이 파티원 매칭부터 계정 안내까지 맡습니다. 드라마박스(Dramabox), 드라마웨이브(Dramawave), 비글루(Vigloo), 릴숏(Reelshort), 넷숏(Netshort), 숏맥스(Shortmax), 플릭릴스(FlickReels) 등 7종 지원.'

export const metadata: Metadata = {
  // 레이아웃 title.template('%s | OTTALL')의 접미사 중복을 피하기 위해 absolute 사용
  title: { absolute: `${USER_BRAND_NAME} | OTT 공동구독 파티 매칭 플랫폼` },
  description: LANDING_DESCRIPTION,
  // utm 등 쿼리 변형 주소를 대표 주소 하나로 통합 (중복 색인 방지)
  //
  // RSS 자동 발견 링크를 여기 함께 둔다 — 루트 layout.tsx에 넣으면 안 된다.
  // Next.js metadata는 shallow merge라 페이지가 자기 alternates를 정의하면 부모의 것이
  // 통째로 대체되는데, 이 페이지가 canonical을 정의하고 있어 루트의 types가 사라진다.
  alternates: {
    canonical: USER_SITE_URL,
    types: {
      'application/rss+xml': [
        { url: `${USER_SITE_URL}/rss.xml`, title: `${USER_BRAND_NAME} 최신 글` },
      ],
    },
  },
  keywords: ['ottall', '오티티올', 'OTT 공동구독', 'OTT 파티 매칭', '숏폼 드라마', '숏폼 드라마 앱', '드라마박스', '웨이브', '비글루', '드라마웨이브', '릴숏', '넷숏', '숏맥스', '플릭릴스', '쇼츠드라마', ...OTT_ENGLISH_NAME_LIST],
  robots: { index: true, follow: true },
  openGraph: {
    title: `${USER_BRAND_NAME} | OTT 공동구독 파티 매칭 플랫폼`,
    description: LANDING_DESCRIPTION,
    url: USER_SITE_URL,
    siteName: USER_BRAND_NAME,
    type: 'website',
    locale: 'ko_KR',
    images: [USER_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${USER_BRAND_NAME} | OTT 공동구독 파티 매칭 플랫폼`,
    description: LANDING_DESCRIPTION,
    images: [USER_OG_IMAGE],
  },
}

async function fetchProductList(query: string): Promise<OwnProduct[] | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/own/products?${query}`, { next: { revalidate: 60 } })
    if (!res.ok) return null
    const json = await res.json() as { data: OwnProduct[] }
    return json.data
  } catch {
    return null
  }
}

async function fetchPopularProducts(): Promise<OwnProduct[]> {
  const base = `status=recruiting&limit=${MAIN_HOT_LIMIT}`
  // featured: 관리자가 HOT으로 지정한 파티를 먼저(체크 순), 남는 칸은 기본 정렬로 채운다.
  // 실패 시(예: featured를 모르는 이전 백엔드 — 배포 순서가 엇갈린 몇 분) 기본 정렬로 한 번 더 받아 섹션이 비지 않게 한다.
  return (await fetchProductList(`${base}&sort=featured`)) ?? (await fetchProductList(base)) ?? []
}

// dangerouslySetInnerHTML에 사용자 입력(JSON-LD reviewBody 등)이 포함되므로
// `<`를 유니코드 이스케이프하여 `</script>` 주입을 차단한다.
function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

function buildReviewLdNodes(reviews: OwnReview[]) {
  return reviews.map((r) => ({
    '@type': 'Review',
    author: { '@type': 'Person', name: r.user.name },
    reviewRating: { '@type': 'Rating', ratingValue: r.rating, bestRating: 5 },
    reviewBody: r.content.slice(0, 200),
    datePublished: r.createdAt,
    itemReviewed: { '@type': 'Product', name: r.product.name },
  }))
}

export default async function HomePage() {
  const [products, videos, reviews] = await Promise.all([
    fetchPopularProducts(),
    fetchLatestVideos(),
    fetchLandingReviews({ pageSize: LANDING_REVIEWS_LIMIT }),
  ])

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: 'OTTALL',
        url: USER_SITE_URL,
        description: 'OTT 공동구독 파티 매칭 플랫폼',
      },
      {
        '@type': 'WebSite',
        name: 'OTTALL',
        url: USER_SITE_URL,
      },
      ...buildReviewLdNodes(reviews),
    ],
  }

  return (
    <main className="min-h-screen bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <div className="w-full bg-white">
        <PublicHeader navItems={LANDING_NAV_ITEMS} />

        <div>
          <HeroSection />
          <PopularProductsSection
            products={products}
            sectionId={LANDING_SECTION_IDS.products}
          />
          <StepsSection steps={LANDING_STEPS} sectionId={LANDING_SECTION_IDS.steps} />
          <ReviewsSection reviews={reviews} sectionId={LANDING_SECTION_IDS.reviews} />
          <VideoSection videos={videos} sectionId={LANDING_SECTION_IDS.videos} />
          <TrustSection items={LANDING_TRUST_ITEMS} />
          <FaqSection faqs={LANDING_FAQS} sectionId={LANDING_SECTION_IDS.faq} />
        </div>

        <PublicFooter />
      </div>
    </main>
  )
}
