'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { QUERY_KEYS } from '@/constants/queryKeys'
import type { OwnProduct } from '@/types/domain'

type DuplicateResponse = {
  data: OwnProduct
  /** 원본이 메인 HOT이었지만 HOT 자리가 가득 차 이어받지 못했는지 */
  hotSkipped: boolean
}

// 동일 파티 복제 생성 — 파티가 정원을 채워 모집완료된 직후 "똑같은 파티 재생성" 확인에서 호출.
// 서버가 원본에서 설정 필드 전부를 복사하고 모집 상태는 초기화(모집중, 인원 0)한다.
// 원본이 메인 HOT이었으면 새 파티도 HOT으로 이어받는다(자리가 차 있으면 hotSkipped).
export function useDuplicateParty() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (productId: string) =>
      api.post<DuplicateResponse>(`/own/admin/products/${productId}/duplicate`, {}),
    onSuccess: (res) => {
      toast.success(
        res.data.hotAt
          ? '동일한 파티를 새로 생성했습니다. (모집중 · 메인 HOT 유지)'
          : '동일한 파티를 새로 생성했습니다. (모집중)',
      )
      if (res.hotSkipped) {
        toast.warning('메인 HOT 자리가 가득 차 새 파티는 HOT 없이 생성되었습니다. 파티 관리에서 조정해 주세요.')
      }
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.adminParties.all() })
    },
    onError: (error: Error) => {
      toast.error(error.message ?? '파티 복제 생성에 실패했습니다.')
    },
  })
}
