'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { QUERY_KEYS } from '@/constants/queryKeys'
import type { OwnProduct } from '@/types/domain'

type HotResponse = {
  data: OwnProduct
}

// 메인 노출 HOT 지정/해제 — 4개 초과(409)·모집중 아님(400)은 서버 문구를 그대로 토스트로 보여준다
export function useToggleHotParty() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, hot }: { id: string; hot: boolean }) =>
      api.patch<HotResponse>(`/own/admin/products/${id}/hot`, { hot }),
    onSuccess: (_res, { hot }) => {
      toast.success(hot ? '메인 HOT으로 지정했습니다. (메인 반영까지 최대 1분)' : '메인 HOT을 해제했습니다.')
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.adminParties.all() })
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.ownProducts.all() })
    },
    onError: (error: Error) => {
      toast.error(error.message ?? 'HOT 변경에 실패했습니다.')
    },
  })
}
