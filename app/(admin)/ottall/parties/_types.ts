import type { OwnProductStatus } from '@/types/domain'

export type PartyTabStatus = 'all' | OwnProductStatus

export type AdminPartyListParams = {
  status?: OwnProductStatus
  search?: string
  /** true면 메인 HOT 파티만 */
  hot?: boolean
  page?: number
  pageSize?: number
}

export type RuleTemplate = {
  id: string
  name: string
  content: string
  createdAt: string
  updatedAt: string
}
