import { LANDING_NAV_ITEMS } from '@/app/(landing)/_data'
import { PublicHeader } from '@/components/layout/PublicHeader'

type OttLayoutProps = {
  children: React.ReactNode
}

// /party·/reviews·/community와 같은 공개 페이지 틀 — 헤더(메뉴) + 최대 폭·여백 + <main>
export default function OttLayout({ children }: OttLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <PublicHeader navItems={LANDING_NAV_ITEMS} />
      <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-8">{children}</main>
    </div>
  )
}
