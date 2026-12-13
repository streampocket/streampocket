'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/Button'
import { MAIN_HOT_LIMIT, PAGE_SIZE } from '@/constants/app'
import { PartyFilterBar } from './_components/PartyFilterBar'
import { PartyTable } from './_components/PartyTable'
import { PartyDetailModal } from './_components/PartyDetailModal'
import { PartyCreateModal } from './_components/PartyCreateModal'
import { RuleTemplateManageModal } from './_components/RuleTemplateManageModal'
import { HotPartyStrip } from './_components/HotPartyStrip'
import { useAdminParties } from './_hooks/useAdminParties'
import { useToggleHotParty } from './_hooks/useToggleHotParty'
import type { PartyTabStatus } from './_types'

export default function PartiesPage() {
  const [activeTab, setActiveTab] = useState<PartyTabStatus>('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [detailId, setDetailId] = useState<string | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [ruleTemplateOpen, setRuleTemplateOpen] = useState(false)

  const queryStatus = activeTab === 'all' ? undefined : activeTab
  const { data, isLoading } = useAdminParties({
    status: queryStatus,
    search: search || undefined,
    page,
    pageSize: PAGE_SIZE,
  })
  // 메인 HOT 현황 — 목록 페이지·탭과 무관하게 항상 전체 HOT을 본다
  const { data: hotData } = useAdminParties({ hot: true, page: 1, pageSize: MAIN_HOT_LIMIT })
  // 메인 노출 순서(먼저 체크한 순)와 같게 보여준다 — 목록 API의 기본 정렬은 생성일 기준이라 다시 정렬
  // hotAt으로 한 번 더 거른다 — hot 필터를 모르는 이전 백엔드(배포 순서 엇갈림)가 전체 목록을 줘도 HOT으로 오인하지 않게
  const hotParties = (hotData?.data ?? [])
    .filter((p) => Boolean(p.hotAt))
    .sort((a, b) => new Date(a.hotAt ?? 0).getTime() - new Date(b.hotAt ?? 0).getTime())
  // pageSize가 최대 개수(4)와 같아 목록 길이 = HOT 개수
  const hotCount = hotParties.length
  const toggleHot = useToggleHotParty()

  const handleToggleHot = (id: string, hot: boolean) => {
    // 서버도 409로 막지만, 요청 전에 바로 안내한다
    if (hot && hotCount >= MAIN_HOT_LIMIT) {
      toast.error(
        `메인 노출은 최대 ${MAIN_HOT_LIMIT}개까지 가능합니다. 기존 HOT 파티 하나를 해제한 뒤 체크해 주세요.`,
      )
      return
    }
    toggleHot.mutate({ id, hot })
  }

  const handleTabChange = (tab: PartyTabStatus) => {
    setActiveTab(tab)
    setPage(1)
  }

  const handleSearchChange = (value: string) => {
    setSearch(value)
    setPage(1)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-end gap-2">
        <Button variant="secondary" size="sm" onClick={() => setRuleTemplateOpen(true)}>
          📋 규칙 템플릿 관리
        </Button>
        <Button variant="primary" size="sm" onClick={() => setCreateOpen(true)}>
          + 파티 생성하기
        </Button>
      </div>

      <HotPartyStrip
        hotParties={hotParties}
        isPending={toggleHot.isPending}
        onRelease={(id) => handleToggleHot(id, false)}
      />

      <PartyFilterBar
        activeTab={activeTab}
        onTabChange={handleTabChange}
        search={search}
        onSearchChange={handleSearchChange}
      />

      {isLoading ? (
        <div className="py-16 text-center">
          <p className="text-body-md text-text-muted">로딩 중...</p>
        </div>
      ) : (
        <PartyTable
          parties={data?.data ?? []}
          total={data?.total ?? 0}
          page={data?.page ?? 1}
          totalPages={data?.totalPages ?? 1}
          onPageChange={setPage}
          onViewDetail={setDetailId}
          onToggleHot={handleToggleHot}
          isHotPending={toggleHot.isPending}
        />
      )}

      <PartyDetailModal partyId={detailId} onClose={() => setDetailId(null)} />
      <PartyCreateModal isOpen={createOpen} onClose={() => setCreateOpen(false)} />
      <RuleTemplateManageModal isOpen={ruleTemplateOpen} onClose={() => setRuleTemplateOpen(false)} />
    </div>
  )
}
