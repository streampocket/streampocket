'use client'

import { useState } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { cn, formatDate } from '@/lib/utils'
import { describeAutoAssignReason } from '@/constants/app'
import { usePartyOtpInfo } from '../_hooks/usePartyOtpInfo'
import { useSetPartyOtpSecret } from '../_hooks/useSetPartyOtpSecret'
import { useResetPartyOtpCount } from '../_hooks/useResetPartyOtpCount'
import { useAutoAssignPartyAccount } from '../_hooks/useAutoAssignPartyAccount'
import { useSyncPartyOtpSecret } from '../_hooks/useSyncPartyOtpSecret'
import { PartyAccountCredentials } from '@/components/PartyAccountCredentials'
import type { PartyAutoAssignInfo } from '../_types'

type PartyOtpSectionProps = {
  orderId: string
}

const secretInputClass = cn(
  'w-full rounded-lg border border-border bg-white px-3 py-2',
  'font-mono text-caption-md text-text-primary placeholder:text-text-muted',
  'outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand-light',
)

// 파티 주문 상세 모달의 "OTP 발급" 탭 — 시크릿 등록/재등록, 발급 횟수, 초기화, 발급 로그(KST)
export function PartyOtpSection({ orderId }: PartyOtpSectionProps) {
  const { data: info, isLoading } = usePartyOtpInfo(orderId, true)
  const setSecretMutation = useSetPartyOtpSecret(orderId)
  const resetMutation = useResetPartyOtpCount(orderId)
  const autoAssignMutation = useAutoAssignPartyAccount(orderId)
  const syncSecretMutation = useSyncPartyOtpSecret(orderId)
  const [secretInput, setSecretInput] = useState('')

  if (isLoading || !info) {
    return <p className="py-8 text-center text-caption-md text-text-muted">로딩 중...</p>
  }

  if (!info.linked) {
    return (
      <div className="rounded-lg border border-border bg-gray-50 p-4">
        <p className="text-caption-md text-text-muted">
          이 주문은 파티 신청과 연결되어 있지 않습니다. (OTP 기능 도입 전에 생성된 주문)
        </p>
      </div>
    )
  }

  const handleSaveSecret = () => {
    const trimmed = secretInput.trim()
    if (trimmed === '') return
    setSecretMutation.mutate(trimmed, {
      onSuccess: () => setSecretInput(''),
    })
  }

  const handleReset = () => {
    if (window.confirm('발급 횟수를 초기화하시겠습니까?\n구매자에게 다시 3회가 부여됩니다. (발급 로그는 유지)')) {
      resetMutation.mutate()
    }
  }

  return (
    <div className="space-y-4">
      {/* 계정 자동 배정 — 조건에 맞는 계정을 골라 파티원 등록 + OTP 시크릿 복사까지 한 번에 */}
      <AutoAssignBlock
        info={info.autoAssign}
        pending={autoAssignMutation.isPending}
        onRun={() => autoAssignMutation.mutate()}
        onSyncSecret={() => syncSecretMutation.mutate()}
        syncing={syncSecretMutation.isPending}
      />

      {/* 시크릿 수동 등록 — 입력란은 쓰기 전용이고, 등록된 값은 위 계정 블록에서 확인한다 */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="text-caption-md font-semibold text-text-primary">
            {info.autoAssign.assigned ? 'OTP 시크릿키' : 'OTP 시크릿키 (수동 등록)'}
          </span>
          {info.secretRegistered ? (
            <Badge variant="green">등록됨</Badge>
          ) : (
            <Badge variant="gray">미등록</Badge>
          )}
          {info.secretRegistered && info.secretUpdatedAt && (
            <span className="text-caption-sm text-text-muted">
              {formatDate(info.secretUpdatedAt)} 등록
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={secretInput}
            onChange={(e) => setSecretInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSaveSecret()
            }}
            placeholder={
              info.secretRegistered
                ? '새 시크릿키 입력 시 교체됩니다 (Base32)'
                : 'Base32 시크릿키 붙여넣기'
            }
            autoComplete="off"
            spellCheck={false}
            className={secretInputClass}
          />
          <Button
            size="sm"
            variant="primary"
            disabled={secretInput.trim() === ''}
            loading={setSecretMutation.isPending}
            onClick={handleSaveSecret}
          >
            {info.secretRegistered ? '재등록' : '등록'}
          </Button>
        </div>
        <p className="text-caption-sm text-text-muted">
          시크릿은 암호화되어 저장됩니다. 등록된 값은 위 계정 정보에서 확인할 수 있고, 구매자에게는 코드만
          전달됩니다.
        </p>
      </div>

      {/* 발급 횟수 + 초기화 (구매자 재발급 요청이 있으면 함께 표시 — 초기화하면 요청도 처리됨) */}
      <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-caption-md text-text-muted">발급 횟수</span>
          <span
            className={cn(
              'text-body-md font-semibold tabular-nums',
              info.issueCount >= info.maxIssues ? 'text-danger' : 'text-text-primary',
            )}
          >
            {info.issueCount}/{info.maxIssues}
          </span>
          {info.resetRequestedAt && (
            <Badge variant="yellow">구매자 재발급 요청 {formatDate(info.resetRequestedAt)}</Badge>
          )}
        </div>
        <Button
          size="sm"
          variant="secondary"
          disabled={!info.secretRegistered || info.issueCount === 0}
          loading={resetMutation.isPending}
          onClick={handleReset}
        >
          횟수 초기화
        </Button>
      </div>

      {/* 환불 불가 동의 — 구매자가 OTP를 처음 확인할 때(재구매는 승인 후 첫 확인) 받은 시각. 반품 판단 근거 */}
      {info.refundConsents.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-caption-md font-semibold text-text-primary">환불 불가 동의</p>
          <ul className="space-y-1">
            {info.refundConsents.map((consent) => (
              <li
                key={consent.label}
                className="flex items-center justify-between gap-2 rounded-lg bg-gray-50 px-3 py-1.5"
              >
                <span className="text-caption-md text-text-secondary">{consent.label}</span>
                {consent.agreedAt ? (
                  <span className="text-caption-md tabular-nums text-text-primary">
                    {formatDate(consent.agreedAt)}
                  </span>
                ) : (
                  <Badge variant="gray">미동의</Badge>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 발급 로그 — 발급·재발급 모두 1건씩 기록 (모든 발급이 횟수 차감) */}
      <div className="space-y-1.5">
        <p className="text-caption-md font-semibold text-text-primary">발급 로그</p>
        {info.logs.length === 0 ? (
          <p className="text-caption-md text-text-muted">아직 발급 이력이 없습니다.</p>
        ) : (
          <ul className="space-y-1">
            {info.logs.map((log, index) => (
              <li
                key={log.id}
                className="flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-1.5"
              >
                <span className="text-caption-sm text-text-muted">#{info.logs.length - index}</span>
                <span className="text-caption-md text-text-secondary">{formatDate(log.issuedAt)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

type AutoAssignBlockProps = {
  info: PartyAutoAssignInfo
  pending: boolean
  onRun: () => void
  onSyncSecret: () => void
  syncing: boolean
}

/**
 * 계정 자동 배정 블록 — 승인 시 자동 배정이 꺼져 있었거나 실패한 건을 여기서 보정한다.
 * 이미 배정된 건에는 버튼을 숨긴다 (다시 눌러도 already_assigned로 막히므로).
 */
function AutoAssignBlock({ info, pending, onRun, onSyncSecret, syncing }: AutoAssignBlockProps) {
  return (
    <div className="space-y-2">
      {/* 계정 아이디·비밀번호·OTP 시크릿 — 시크릿이 등록된 건에만 채워진다 */}
      {info.credentials && (
        <PartyAccountCredentials
          credentials={info.credentials}
          onSyncSecret={onSyncSecret}
          syncing={syncing}
        />
      )}

      <div className="space-y-2 rounded-lg border border-border bg-gray-50 p-3">
        <div className="flex items-center gap-2">
          <span className="text-caption-md font-semibold text-text-primary">계정 자동 배정</span>
          {info.assigned ? <Badge variant="green">배정됨</Badge> : <Badge variant="gray">미배정</Badge>}
        </div>

        {!info.assigned && !info.eligible && (
          <p className="text-caption-md text-danger">⚠ {describeAutoAssignReason(info.reason)}</p>
        )}

        {!info.assigned && (
          <Button
            size="sm"
            variant="primary"
            disabled={!info.eligible}
            loading={pending}
            onClick={onRun}
          >
            계정 자동배정
          </Button>
        )}
      </div>
    </div>
  )
}
