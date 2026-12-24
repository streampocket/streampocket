import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { USER_BRAND_NAME, USER_OG_IMAGE, USER_SITE_URL } from '@/constants/app'
import { findOttByLabel } from '@/constants/ottCatalog'
import { getOttEnglishName, withOttEnglishName } from '@/constants/ottNames'
import { fetchOwnProductServer } from '@/lib/ownProductServerApi'
import { formatMonthDay } from '@/lib/utils'
import type { OwnProduct } from '@/types/domain'
import { OwnProductDetail } from './_components/OwnProductDetail'

type PageProps = {
  params: Promise<{ id: string }>
}

// dangerouslySetInnerHTML에 notes(사용자 입력 가능)가 포함되므로
// `<`를 유니코드 이스케이프하여 `</script>` 주입을 차단한다.
function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

// imagePath는 상대경로(/images/...) 또는 전체 URL일 수 있어, 검색엔진/OG용 절대 URL로 정규화한다.
function absoluteImageUrl(path: string | null): string | null {
  if (!path) return null
  return path.startsWith('http') ? path : `${USER_SITE_URL}${path}`
}

/**
 * 페이지로 보여줄 파티를 가져온다. 보여줄 수 없으면 여기서 응답을 끝낸다.
 *
 * - 없는 파티(형식이 아닌 id, 삭제, be 404) → `notFound()` — 실제 404 응답.
 *   예전에는 모든 실패를 "파티를 찾을 수 없습니다" 200으로 내보내 soft 404가 됐다.
 * - 만료(`expired`) 파티 → 같은 OTT 랜딩(`/ott/{slug}`)으로 영구 이동(308).
 *   파티는 정원이 차면 재생성되는 구조(월 ~900개)라 만료 페이지가 끝없이 쌓여
 *   크롤 예산을 잡아먹었다. 이동하면 쌓인 주소의 가치가 실제 유입이 나오는 OTT 랜딩으로 모이고,
 *   방문자는 지금 모집중인 파티를 바로 본다. (네이버 URL 검사에서 308을 "완전 이전"으로 인식함을 확인)
 *   재구매 승인으로 다시 `closed`가 되면 상태만 보므로 자동으로 페이지가 돌아온다.
 * - 마감(`closed`, 이용 중) 파티는 그대로 보여주고 noindex도 붙이지 않는다.
 *   2026-08에 마감 파티에 noindex를 넣었다가 네이버 색인이 빠져 유입이 급감했다.
 *   마감 안내 박스(OwnProductDetail)가 모집중 파티로 안내한다.
 * - be 장애·네트워크 오류는 fetch가 throw → `app/party/error.tsx`가 처리한다.
 *
 * `generateMetadata`와 본문이 같이 부르며, fetch는 `cache()`로 요청당 한 번만 나간다.
 */
async function loadPartyOrExit(id: string): Promise<OwnProduct> {
  const product = await fetchOwnProductServer(id)
  if (!product) notFound()
  if (product.status === 'expired') {
    const ott = findOttByLabel(product.name)
    permanentRedirect(ott ? `/ott/${ott.slug}` : '/party')
  }
  return product
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params
  const product = await loadPartyOrExit(id)

  const remaining = Math.max(0, product.totalSlots - product.filledSlots)
  // 제목·설명에는 생성 시 정한 가격(price)을 쓴다. 현재가(currentPrice)는 기간 차감으로 매일 바뀌고
  // 0원까지 내려가 "월 0원" 제목과 제목 흔들림을 만들었다. 실제 결제액은 본문·JSON-LD가 보여준다.
  const priceText = product.price.toLocaleString('ko-KR')
  const englishName = getOttEnglishName(product.name)
  const displayName = withOttEnglishName(product.name)
  // 같은 OTT·같은 가격 파티끼리 제목이 겹치지 않도록 모집 시작일(KST)을 붙인다.
  // 레이아웃 title.template('%s | OTTALL')이 접미사를 자동 부착하므로 page는 접미사 없이 반환
  const pageTitle = `${displayName} 파티 월 ${priceText}원 · ${formatMonthDay(product.createdAt)} 모집`
  const ogTitle = `${pageTitle} | ${USER_BRAND_NAME}`
  const slotText =
    product.status === 'recruiting' && remaining > 0
      ? `남은 자리 ${remaining}자리.`
      : '모집이 마감되었어요.'
  // 드라마 OTT(영어 이름 매칭)면 "숏폼 드라마" 검색 대응 문구로 생성
  const description = englishName
    ? `OTTALL에서 숏폼 드라마 플랫폼 ${displayName} 파티를 월 ${priceText}원에 함께 이용하세요. ${slotText}`
    : `OTTALL에서 ${product.name} 파티를 월 ${priceText}원에 함께 이용하세요. ${slotText}`
  const keywords = englishName
    ? [
        product.name,
        englishName,
        `${englishName} 파티`,
        `${product.name} 공유`,
        '숏폼 드라마',
        '숏폼 드라마 앱',
      ]
    : [product.name, `${product.name} 파티`, `${product.name} 공유`]
  const imageUrl = absoluteImageUrl(product.imagePath)
  // openGraph를 선언한 페이지는 대표 OG 이미지를 상속받지 못하므로 폴백을 직접 지정한다.
  const images = [imageUrl ? { url: imageUrl } : USER_OG_IMAGE]
  // OTT 로고는 정사각(225px)이라 소형 카드가 규격에 맞고,
  // 로고가 없어 대표 OG(1200×630 가로형)로 폴백할 때만 큰 카드가 맞다.
  const twitterCard = imageUrl ? 'summary' : 'summary_large_image'

  return {
    title: pageTitle,
    description,
    keywords,
    // utm 등 쿼리 변형 주소를 대표 주소 하나로 통합 (중복 색인 방지)
    alternates: { canonical: `${USER_SITE_URL}/party/${product.id}` },
    openGraph: {
      type: 'website',
      title: ogTitle,
      description,
      images,
      url: `${USER_SITE_URL}/party/${product.id}`,
    },
    twitter: {
      card: twitterCard,
      title: ogTitle,
      description,
      images,
    },
  }
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { id } = await params
  const product = await loadPartyOrExit(id)

  const jsonLdImage = absoluteImageUrl(product.imagePath)
  const jsonLdEnglishName = getOttEnglishName(product.name)
  const isRecruiting = product.status === 'recruiting'
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    ...(jsonLdEnglishName ? { alternateName: jsonLdEnglishName } : {}),
    category: product.category.name,
    ...(jsonLdImage ? { image: [jsonLdImage] } : {}),
    ...(product.notes
      ? { description: product.notes.replace(/\s+/g, ' ').trim().slice(0, 200) }
      : {}),
    offers: {
      '@type': 'Offer',
      // 모집중이면 지금 결제하는 금액(현재가), 마감이면 정한 가격 — 마감 파티의 현재가는 0원까지 내려간다
      price: isRecruiting ? product.currentPrice : product.price,
      priceCurrency: 'KRW',
      availability: isRecruiting ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url: `${USER_SITE_URL}/party/${product.id}`,
    },
  }

  return (
    <section className="py-4">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      {/* 서버가 JSON-LD를 만들며 이미 가져온 파티를 그대로 넘긴다 —
          서버 렌더 HTML에 실제 내용이 담기고 클라이언트의 중복 호출이 사라진다 */}
      <OwnProductDetail id={id} initialProduct={product} />
    </section>
  )
}
