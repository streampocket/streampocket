'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import { OTP_REFUND_CONSENT_COPY, OTP_REFUND_TERMS_PATH } from '@/constants/app'
import type { OtpRefundConsentKind } from '../_types'

type OtpRefundConsentModalProps = {
  kind: OtpRefundConsentKind
  pending: boolean
  onClose: () => void
  onAgree: () => void
}

/**
 * OTP 최초 확인(또는 재구매 승인 후 첫 확인) 전 "단순 변심 환불 불가" 동의 창.
 * 부모가 열 때만 렌더하므로 닫았다 다시 열면 체크가 풀린 상태로 시작한다.
 * 닫기만 하면 아무것도 기록되지 않는다 — 동의는 발급이 성공할 때 서버가 기록한다.
 */
export function OtpRefundConsentModal({ kind, pending, onClose, onAgree }: OtpRefundConsentModalProps) {
  const [agreed, setAgreed] = useState(false)
  const copy = OTP_REFUND_CONSENT_COPY[kind]

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={copy.title}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={pending}>
            취소
          </Button>
          <Button variant="primary" onClick={onAgree} disabled={!agreed || pending}>
            {pending ? '확인 중...' : '동의하고 OTP 확인'}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <ul className="text-body-md list-disc space-y-2 pl-5 text-text-secondary">
          <li>{copy.lead}</li>
          <li>
            확인 후에는{' '}
            <strong className="font-semibold text-danger">
              단순 변심에 의한 환불(청약철회)이 불가
            </strong>
            합니다.
          </li>
          <li>
            단, 서비스 장애나 안내와 다른 제공 등은{' '}
            <Link
              href={OTP_REFUND_TERMS_PATH}
              target="_blank"
              className="font-medium text-brand underline hover:text-brand-dark"
            >
              이용약관
            </Link>
            에 따라 처리됩니다.
          </li>
        </ul>

        <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border bg-gray-50 px-3 py-3">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="sr-only"
          />
          <span
            className={cn(
              'flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors',
              agreed ? 'border-brand bg-brand text-white' : 'border-gray-300 bg-white',
            )}
          >
            {agreed && (
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
                <path d="M2 6L5 9L10 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </span>
          <span className="text-body-md font-medium text-text-primary">
            위 내용을 확인했으며 동의합니다.
          </span>
        </label>
      </div>
    </Modal>
  )
}
