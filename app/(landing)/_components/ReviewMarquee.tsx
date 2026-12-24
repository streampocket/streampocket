'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

type ReviewMarqueeProps = {
  /** 서버에서 그린 `<li>` 목록 — 각 항목은 오른쪽 여백(pr-*)으로 간격을 둔다(gap이면 사본 경계 간격이 어긋남) */
  children: React.ReactNode
  /** 한 바퀴(목록 1벌이 지나가는) 시간(초) */
  durationSeconds: number
}

/**
 * - pending: 서버 렌더·마운트 직후. 목록 1벌만 정지 상태로 보인다(스크롤바 깜빡임 방지로 overflow-hidden)
 * - running: 목록이 영역보다 넓다 → 사본을 붙여 왼쪽으로 끊김 없이 흐른다
 * - static: 목록이 영역보다 좁거나 '동작 줄이기' 설정 → 흐르지 않고 손으로 가로 스크롤
 */
type MarqueeMode = 'pending' | 'running' | 'static'

/**
 * 메인 리뷰 자동 흐름(전광판).
 * 사본은 마운트 후 클라이언트에서만 붙인다 — 서버 HTML에 같은 리뷰 링크·본문이 두 번 들어가지 않게(SEO 중복 방지).
 * 사본은 시작 위치에서 화면 밖 오른쪽에 붙으므로 붙는 순간 보이는 변화가 없다.
 * 마우스를 올리거나 키보드 포커스가 들어오면 멈춘다(읽거나 누르려는데 카드가 도망가지 않게).
 */
export function ReviewMarquee({ children, durationSeconds }: ReviewMarqueeProps) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const [mode, setMode] = useState<MarqueeMode>('pending')

  useEffect(() => {
    const viewport = viewportRef.current
    const list = listRef.current
    if (!viewport || !list) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => {
      const overflows = list.offsetWidth > viewport.clientWidth
      setMode(overflows && !reducedMotion.matches ? 'running' : 'static')
    }

    update()
    // 화면 폭 변경(회전·창 크기)과 카드 폭 변경(폰트 로드 등)을 모두 따라간다
    const observer = new ResizeObserver(update)
    observer.observe(viewport)
    observer.observe(list)
    reducedMotion.addEventListener('change', update)
    return () => {
      observer.disconnect()
      reducedMotion.removeEventListener('change', update)
    }
  }, [])

  const isRunning = mode === 'running'

  return (
    <div
      ref={viewportRef}
      className={cn(
        // py: 카드 hover 그림자가 잘리지 않게 여유
        'py-2',
        isRunning
          ? // 좌우 끝을 흐리게 — 카드가 잘린 채 사라지지 않고 부드럽게 들고 난다
            'group overflow-hidden mask-[linear-gradient(to_right,transparent,black_32px,black_calc(100%-32px),transparent)]'
          : mode === 'static'
            ? 'overflow-x-auto'
            : 'overflow-hidden',
      )}
    >
      <div
        className={cn(
          'flex w-max',
          isRunning &&
            'animate-review-marquee group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused]',
        )}
        style={isRunning ? { animationDuration: `${durationSeconds}s` } : undefined}
      >
        <ul ref={listRef} className="flex w-max">
          {children}
        </ul>
        {isRunning && (
          <ul
            className="flex w-max"
            // 사본은 스크린리더·Tab 이동에서 뺀다(같은 리뷰를 두 번 읽지 않게). 화면에 보이는 동안
            // 마우스·터치로는 눌러야 하므로 inert(클릭까지 막음) 대신 링크의 tabIndex만 -1로 낮춘다.
            // 링크는 서버 컴포넌트(ReviewCard)가 그리므로 prop이 아니라 DOM에서 지정한다.
            aria-hidden="true"
            ref={(element) => {
              element?.querySelectorAll('a').forEach((link) => {
                link.tabIndex = -1
              })
            }}
          >
            {children}
          </ul>
        )}
      </div>
    </div>
  )
}
