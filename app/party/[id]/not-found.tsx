import Link from 'next/link'
import { Card } from '@/components/ui/Card'

// default export는 Next.js not-found 파일 규약상 필수 (page.tsx와 동일한 프레임워크 예외).
// 없는·삭제된 파티 주소로 들어온 방문자를 모집중 파티 목록으로 안내한다. Next가 404 응답 + noindex를 붙인다.
export default function PartyNotFound() {
  return (
    <section className="py-4">
      <Card className="space-y-4 px-6 py-16 text-center">
        <h1 className="text-heading-md text-text-primary">파티를 찾을 수 없어요</h1>
        <p className="text-body-md text-text-secondary">
          삭제되었거나 주소가 잘못된 파티입니다. 지금 모집중인 파티에서 원하는 OTT를 찾아보세요.
        </p>
        <Link
          href="/party"
          className="inline-flex h-9 items-center rounded-lg bg-brand px-4 text-body-md font-medium text-white transition-colors hover:bg-brand-dark"
        >
          모집중인 파티 보러 가기
        </Link>
      </Card>
    </section>
  )
}
