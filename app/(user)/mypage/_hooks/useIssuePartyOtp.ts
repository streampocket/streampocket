'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { userApi } from '@/lib/userApi'
import { QUERY_KEYS } from '@/constants/queryKeys'
import type { OtpIssueResult } from '../_types'

type OtpIssueResponse = {
  data: OtpIssueResult
}

type IssueOtpInput = {
  /** 최초 확인·재구매 후 첫 확인 때 환불 불가 동의 — 서버가 발급 성공과 함께 기록 */
  agreeNoRefund?: boolean
}

// 파티 OTP 발급/재발급 — 서버가 세션(10분) 내 재호출은 횟수 차감 없이 처리
export function useIssuePartyOtp(applicationId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: IssueOtpInput = {}) =>
      userApi.post<OtpIssueResponse>(`/own/applications/${applicationId}/otp`, input),
    onSuccess: () => {
      // 발급 횟수(otpIssueCount)·동의 필요 여부(otpRefundConsent) 갱신
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.partyApplications.my() })
    },
    onError: () => {
      // 다른 탭에서 동의했거나 재구매가 승인되는 등 화면 상태가 어긋났을 수 있다 — 최신 상태로 맞춘다
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.partyApplications.my() })
    },
  })
}
