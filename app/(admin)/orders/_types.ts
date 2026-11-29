// 페이지 전용 타입이 필요하면 여기에 추가한다.
// 주문 목록 관련 타입(OrderListParams, OrderStatusCounts, OrderListResponse)은
// 공통 위치로 이동: types/domain.ts + hooks/useOrders.ts

import type { PartyAccountCredentials } from '@/types/domain'

// GET /steam/admin/orders/{id}/party-otp 응답.
// 암호문은 포함되지 않지만, autoAssign.credentials에 복호화한 평문이 실린다 (관리자 전용).
export type PartyOtpIssueLogItem = {
  id: string
  issuedAt: string
}

/** 드라마 계정 자동 배정 상태 — 재시도 버튼을 켤 수 있는지와 그 사유 */
export type PartyAutoAssignInfo = {
  assigned: boolean
  accountEmail: string | null
  eligible: boolean
  /** 불가 사유 코드 (가능하면 null). 문구 변환은 constants/app의 describeAutoAssignReason */
  reason: string | null
  /** 계정 아이디·비밀번호·OTP 시크릿 (관리자 전용). 시크릿이 등록된 건에만 채워진다 */
  credentials: PartyAccountCredentials | null
}

export type PartyOtpRefundConsent = {
  /** '최초 구매' / '재구매 N차' */
  label: string
  agreedAt: string | null
}

export type PartyOtpInfo =
  | { linked: false }
  | {
      linked: true
      secretRegistered: boolean
      secretUpdatedAt: string | null
      issueCount: number
      maxIssues: number
      /** 구매자가 횟수 소진 후 마이페이지에서 재발급을 요청한 시각 — 횟수 초기화 시 null */
      resetRequestedAt: string | null
      /** 구매자의 OTP 환불 불가 동의 — 최초 구매 + 현재 이용 중 승인 재구매 차수별 (agreedAt null = 미동의) */
      refundConsents: PartyOtpRefundConsent[]
      logs: PartyOtpIssueLogItem[]
      autoAssign: PartyAutoAssignInfo
    }
