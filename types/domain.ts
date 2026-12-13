/** 주문 처리 상태 (Prisma FulfillmentStatus 기준) */
export type FulfillmentStatus =
  | 'pending'
  | 'in_progress'
  | 'completed'
  | 'purchase_decided'
  | 'manual_review'
  | 'failed'
  | 'returned'

/** 주문 출처 (Prisma OrderSource 기준) — naver: 스마트스토어 자동 / manual: 수동 등록 / party: OTTALL 파티 승인 자동 생성 / gcoin: 배그 주문 승인 자동 생성 */
export type OrderSource = 'naver' | 'manual' | 'party' | 'gcoin'

/** 계정 상태 (Prisma AccountStatus 기준) */
export type AccountStatus = 'available' | 'reserved' | 'sent' | 'disabled' | 'manual'

/** 상품 상태 (Prisma ProductStatus 기준) */
export type ProductStatus = 'draft' | 'active' | 'inactive'

/** 스토어 구분 (Prisma Store 기준) */
export type Store = 'streampocket' | 'pokemon_steam'

/** 상품 타입 (Prisma SteamProductType 기준) */
export type SteamProductType = 'AA' | 'NA' | 'BG'

/** 발송 채널 */
export type DeliveryChannel = 'alimtalk'

/** 발송 이력 상태 */
export type DeliveryLogStatus = 'queued' | 'sent' | 'failed'

/** 발송 이력 */
export type DeliveryLog = {
  id: string
  orderItemId: string
  channel: DeliveryChannel
  recipient: string
  templateCode: string | null
  message: string | null
  status: DeliveryLogStatus
  errorMessage: string | null
  providerMessageId: string | null
  sentAt: string | null
  createdAt: string
}

/** 스팀 주문 아이템 */
export type SteamOrderItem = {
  id: string
  productOrderId: string
  naverOrderId: string
  source: OrderSource
  // 수동주문은 스토어 무귀속(null). 네이버 주문은 항상 store 값 보유.
  store: Store | null
  productId: string | null
  accountId: string | null
  productName: string
  receiverPhoneNumber: string | null
  receiverName: string | null
  unitPrice: number
  paymentAmount: number | null
  settlementAmount: number | null
  decisionDate: string | null
  fulfillmentStatus: FulfillmentStatus
  errorMessage: string | null
  paidAt: string | null
  returnedAt: string | null
  reviewGameSentAt: string | null
  orderStatusAlimtalkSentAt: string | null
  friendLink1: string | null
  friendLink2: string | null
  // 스팀 친구 코드 (계정번호) — 친구링크 자동 생성 시 함께 저장, 수동 입력 가능
  friendCode: string | null
  giftCode: string | null
  gameUrl: string | null
  memo: string | null
  // zqbg 발송상태 자동 조회 사용 여부 (기본 false — 켠 주문만 폴링 대상)
  zqbgAutoCheckEnabled: boolean
  estimatedCompletedAt: string | null
  // 파티 주문(source=party) → 원본 파티 신청 연결. 기능 도입 전 주문·비파티 주문은 null
  partyApplicationId: string | null
  completedAt: string | null
  createdAt: string
  updatedAt: string
  deliveryLogs?: DeliveryLog[]
  /** 이미 비용이 연결된 주문인지 여부 (목록 응답에서만 제공) */
  hasExpense?: boolean
}

/** 주문 목록 조회 파라미터 */
export type OrderListParams = {
  status?: FulfillmentStatus | ''
  from?: string
  to?: string
  receiverName?: string
  excludeStatuses?: FulfillmentStatus[]
  excludeWithExpense?: boolean
  source?: OrderSource | ''
  store?: Store | ''
  page?: number
  pageSize?: number
}

/** 주문 상태별 카운트 */
export type OrderStatusCounts = {
  total: number
  pending: number
  in_progress: number
  completed: number
  purchase_decided: number
  manual_review: number
  failed: number
  returned: number
}

/** 스팀 상품 (레거시 — 계정관리 페이지에서 사용) */
export type SteamProduct = {
  id: string
  name: string
  naverProductId: string
  price: number | null
  discountPricePc: number | null
  discountPriceMobile: number | null
  status: ProductStatus
  stockCount: number
  createdAt: string
  updatedAt: string
}

/** 스토어별 리스팅 (한 게임의 스토어별 네이버 상품) */
export type StoreListing = {
  id: string
  store: Store
  gameId: string
  naverProductId: string
  price: number | null
  discountPricePc: number | null
  discountPriceMobile: number | null
  status: ProductStatus
  // 네이버 실제 판매상태(statusType: SALE/OUTOFSTOCK/SUSPENSION/WAIT/CLOSE 등). null = 미동기화.
  naverSaleStatus: string | null
  createdAt: string
  updatedAt: string
}

/** 게임 마스터 (멀티스토어 공통 단위, 공유 재고) */
export type SteamGame = {
  id: string
  name: string
  productType: SteamProductType
  stockCount: number
  listings: StoreListing[]
  createdAt: string
  updatedAt: string
}

/** 스팀 계정 재고 */
export type SteamAccount = {
  id: string
  productId: string | null
  gameId: string | null
  productName: string | null
  username: string
  password: string
  email: string
  emailPassword: string
  emailSiteUrl: string
  secondaryEmail: string | null
  secondaryEmailPassword: string | null
  secondaryEmailSiteUrl: string | null
  status: AccountStatus
  createdAt: string
}

/** 비용 카테고리 */
export type ExpenseCategory = 'game_purchase' | 'country_change' | 'review_game' | 'other'

/** 비용 결제자 */
export type ExpensePayer = 'song_donggeon' | 'im_jeongbin'

/** 비용에 연결된 주문 요약 (Expense 응답에 포함) */
export type ExpenseSteamOrderItem = {
  id: string
  productOrderId: string
  productName: string
  receiverName: string | null
  paidAt: string | null
}

/** 비용 항목 */
export type Expense = {
  id: string
  date: string
  category: ExpenseCategory
  payer: ExpensePayer
  amount: number
  memo: string | null
  steamOrderItemId: string | null
  steamOrderItem: ExpenseSteamOrderItem | null
  store: Store | null
  createdAt: string
  updatedAt: string
}

/** 매출 비용 내역 */
export type RevenueCosts = {
  naverCommission: number
  gamePurchase: number
  countryChange: number
  reviewGame: number
  other: number
}

/** 매출 통계 */
export type RevenueData = {
  totalRevenue: number
  totalSettlement: number
  costs: RevenueCosts
  totalCosts: number
  netProfit: number
  partyOrderProfit: number
  gcoinOrderProfit: number
  pendingSettlement: number
  alimtalkCount: number
}

/** 수동 매출 */
export type ManualRevenue = {
  id: string
  date: string
  amount: number
  memo: string | null
  store: Store | null
  createdAt: string
  updatedAt: string
}

/** 대시보드 통계 */
export type DashboardStats = {
  totalOrders: number
  confirmedOrders: number
  pendingDecisionOrders: number
  returnedOrders: number
  revenue: RevenueData
}

/** 상품별 매출 랭킹 아이템 */
export type ProductRankingItem = {
  productName: string
  orderCount: number
  totalRevenue: number
}

/** 대시보드 추가 정보 */
export type DashboardExtras = {
  productRanking: ProductRankingItem[]
  averageDecisionDays: number
}

export type AlimtalkTemplate = {
  senderKey: string | null
  templateCode: string | null
  templateName: string | null
  templateContent: string | null
  status: string | null
  inspectStatus: string | null
}

export type AlimtalkSettings = {
  store: Store
  enabled: boolean
  runtime: {
    apiKeyConfigured: boolean
    userId: string | null
    senderKey: string | null
    templateCodeNA: string | null
    templateCodeAA: string | null
    templateCodeNASecondary: string | null
    templateCodeNAOutOfStock: string | null
    templateCodeReviewGame: string | null
    templateCodeBG: string | null
    templateCodePartyApply: string | null
    templateCodeOrderStatus: string | null
    templateCodeOrderCompleted: string | null
    templateCodePhoneVerify: string | null
    sender: string | null
    providerConnected: boolean
    providerMessage: string
    activeTemplate: AlimtalkTemplate | null
    templates: AlimtalkTemplate[]
  }
}

export type AlimtalkTestResult = {
  recipient: string
  providerMessageId: string | null
  providerMessage: string
}

/** 시스템 설정 (전역 기본 소요시간 등) */
/** 리뷰 적립 포인트 3구간 (실결제액 기준). 구간 개수는 3으로 고정이다 */
export type ReviewPointTiers = {
  /** 이 금액 이하 → tier1Point */
  tier1Max: number
  /** 이 금액 이하 → tier2Point */
  tier2Max: number
  tier1Point: number
  tier2Point: number
  /** tier2Max 초과 → tier3Point */
  tier3Point: number
}

/**
 * 파티 재구매 할인 이벤트 (정액). 켜져 있고 오늘(KST)이 기간 안이면 재구매 정가에서 amount원을 뺀다.
 * 날짜는 'YYYY-MM-DD', 비우면 null(그쪽 경계 없음). 할인액은 재구매 요청 시점에 확정된다
 */
export type RenewalDiscount = {
  enabled: boolean
  amount: number
  startDate: string | null
  endDate: string | null
}

export type SystemSettings = {
  defaultDurationMinutes: number
  reviewPointTiers: ReviewPointTiers
  /** 파티 승인 시 계정 자동 배정 — 승인 모달 토글의 기본값 */
  partyAutoAssignEnabled: boolean
  renewalDiscount: RenewalDiscount
}

// ──────────────── 파티 배정 계정 자격증명 (관리자 전용) ────────────────

/** 계정을 어떻게 찾았는지 — 화면 문구가 달라진다 */
export type AccountCredentialSource =
  /** 배정 링크로 찾음 (자동 배정 건) */
  | 'assigned'
  /** 시크릿으로 역추적해 찾음 (수동 등록 건) */
  | 'matched_by_secret'
  /** 시크릿은 있으나 일치하는 계정을 못 찾음 */
  | 'secret_only'

/**
 * 메모 괄호 줄 한 개 — be `DramaMemberView`와 같은 모양.
 *
 * 드라마 계정 관리 페이지의 `DramaMember`(`drama/_types.ts`)와 구조는 같지만 **별개 선언**이다.
 * 그 페이지의 타입을 옮기지 않기 위해(범위 최소화) 이름을 달리해 두 곳을 구분한다.
 */
export type DramaMemoMember = {
  id: string
  /** 신청 사이트. 카카오톡 닉네임만 적힌 파티원은 null */
  site: string | null
  name: string
  /** 사이트와 이름 사이 공백 유무 — "중고나라#7561308"처럼 붙여 쓴 원문 재현용 */
  siteSpaced: boolean
  /** 'YYYY-MM-DD' — 만료일 */
  endDate: string
  /** 'HH:mm' — 시작 시각이자 만료 시각 */
  startTime: string
  days: number
  /** 닫는 괄호 뒤 원문 꼬리 ("-갤s26" 등) */
  suffix: string | null
}

/**
 * 메모 원문 재현에 필요한 계정 상태 — be `DramaAccountMemo`와 같은 모양.
 * 만료된 파티원도 포함한다 (정리 전까지 메모에 남아 있으므로).
 */
export type DramaAccountMemo = {
  capacity: number | null
  /** 화면에 그대로 출력할 정원 표기 ("3인" / "프라이빗") */
  capacityLabel: string | null
  /** 파티원 형식이 아닌 괄호 줄 — 원문 보존 */
  notes: string[]
  members: DramaMemoMember[]
}

/** 메모 한 덩어리를 만드는 데 필요한 최소 정보 (`lib/dramaMemo.buildMemoLines` 입력) */
export type DramaMemoSource = DramaAccountMemo & {
  email: string
  password: string
  otpSecret: string
  platform: string | null
  /** 'YYYY-MM-DD' — 멤버십 마감일 */
  dueAt: string | null
}

/** 메모에 그릴 한 줄. otp는 credential이지만 줄 단위로 구분이 필요해 따로 둔다 */
export type MemoLine = {
  text: string
  kind: 'head' | 'credential' | 'otp' | 'member' | 'note' | 'free'
  /** 파티원 줄일 때만 — 취소선·본인 줄 강조 판정에 쓴다 */
  member?: { id: string; expired: boolean }
}

/**
 * 배정된 드라마 계정의 아이디·비밀번호·OTP 시크릿.
 * 신청 관리와 주문 관리가 함께 쓰므로 페이지 _types가 아니라 여기에 둔다.
 * 관리자 전용 응답이며, 마스킹 없이 그대로 표시한다 (드라마 계정 관리와 같은 정책).
 */
export type PartyAccountCredentials = {
  source: AccountCredentialSource
  accountId: string | null
  /**
   * 이 신청이 차지한 파티원 행 — 메모에서 "어느 줄이 이 신청인지" 강조하는 데 쓴다.
   * 수동 등록(시크릿 역추적) 건은 링크가 없어 null.
   */
  memberId: string | null
  email: string | null
  password: string | null
  /** 신청에 등록된 시크릿 — 구매자가 실제로 발급받는 값 */
  otpSecret: string
  platform: string | null
  /** 'YYYY-MM-DD' */
  dueAt: string | null
  /** 계정의 현재 시크릿과 달라 구매자가 틀린 코드를 받는 상태 */
  secretMismatch: boolean
  /** 같은 시크릿을 쓰는 계정이 여럿이라 확정할 수 없음 */
  ambiguous: boolean
  /** 메모 원문을 그리는 데 쓰는 계정 상태. 계정을 못 찾은 secret_only면 null */
  memo: DramaAccountMemo | null
}

// ───────────────────────── 인증 (OTTALL) ─────────────────────────

/** 가입 방식 */
export type AuthProvider = 'local' | 'kakao' | 'google'

// ───────────────────────── OTT 상품 (OTTALL) ─────────────────────────

/** OTT 상품 상태 */
export type OwnProductStatus = 'recruiting' | 'closed' | 'expired'

/** OTT 파티 타입 (개인형/공유형) */
export type PartyType = 'personal' | 'shared'

/** OTT 파티 기간 방식 (차감형/유지형) — 관리자 전용 */
export type PartyDurationMode = 'countdown' | 'fixed'

/** OTT 카테고리 */
export type OwnCategory = {
  id: string
  name: string
  sortOrder: number
  createdAt: string
  updatedAt: string
}

/** OTT 파티 */
export type OwnProduct = {
  id: string
  name: string
  categoryId: string
  category: OwnCategory
  durationDays: number
  price: number
  dailyDiscount: number
  totalSlots: number
  filledSlots: number
  imagePath: string | null
  notes: string | null
  hasCredentials: boolean
  status: OwnProductStatus
  partyType: PartyType
  durationMode: PartyDurationMode
  startedAt: string | null
  /** 메인 노출 HOT 지정 시각 — null이면 일반. 카드에 HOT 배지, 메인에 우선 노출 */
  hotAt: string | null
  leaderName: string
  currentPrice: number
  /** 신청 수수료 — 서버 상수를 그대로 받는다 (fe에 복제하면 값이 바뀔 때 갈라진다) */
  applicationFee: number
  partyExpiresAt: string | null
  remainingDays: number
  createdAt: string
  updatedAt: string
}

/** 상품 목록 조회 파라미터 */
export type ProductListParams = {
  categoryId?: string
  status?: OwnProductStatus
}

// ───────────────────────── 파티 신청 (OTTALL) ─────────────────────────

/** 파티 신청 상태 */
export type PartyApplicationStatus = 'pending' | 'confirmed' | 'cancelled' | 'expired'

/** 파티 신청 */
export type PartyApplication = {
  id: string
  productId: string
  userId: string
  price: number
  fee: number
  totalAmount: number
  /** 신청 시점에 차감한 포인트. 실결제액은 totalAmount - usedPoint */
  usedPoint: number
  status: PartyApplicationStatus
  startedAt: string | null
  expiresAt: string | null
  createdAt: string
  updatedAt: string
}

// ───────────────────────── 파티 상세 (관리자) ─────────────────────────

/** 파티 상세 (참여자 포함) */
export type AdminPartyDetail = OwnProduct & {
  applications: (PartyApplication & {
    user: { id: string; name: string; email: string; phone: string }
  })[]
}

// ───────────────────────── OTT 리뷰 (OTTALL) ─────────────────────────

/** OTT 리뷰 (공개 응답) */
export type OwnReview = {
  id: string
  /** 원 신청 리뷰면 신청 id, 재구매 리뷰면 null (대신 renewalId) */
  applicationId: string | null
  renewalId: string | null
  productId: string
  userId: string
  content: string
  rating: number
  imageUrl: string | null
  createdAt: string
  updatedAt: string
  product: {
    id: string
    name: string
    category: { id: string; name: string }
  }
  user: { id: string; name: string }
}

/** 관리자 리뷰 (이메일 포함) */
export type OwnAdminReview = Omit<OwnReview, 'user'> & {
  user: { id: string; name: string; email: string }
}

/** 리뷰 작성 가능 파티 신청 — 재구매(기간 연장)도 새로 산 것이라 따로 리뷰·적립 대상이다 */
export type ReviewableApplication = {
  /** kind가 renewal이면 재구매 id, application이면 신청 id */
  id: string
  kind: 'application' | 'renewal'
  startedAt: string | null
  expiresAt: string | null
  totalAmount: number
  usedPoint: number
  /**
   * 이 파티에 리뷰를 쓰면 받을 포인트 — 서버가 실결제액으로 계산해 내려준다.
   * 구간이 3개라 화면에서 뭉뚱그리면 낮은 구간 사용자에게 틀린 안내가 된다.
   */
  rewardPoint: number
  product: {
    id: string
    name: string
    category: { id: string; name: string }
  }
}

/** Presigned URL 응답 */
export type ReviewImageUploadUrl = {
  uploadUrl: string
  objectUrl: string
  key: string
}

/** 리뷰 코드 상태 */
export type ReviewCodeStatus = 'unused' | 'used'

/** 리뷰 게임 코드 */
export type ReviewCode = {
  id: string
  gameName: string | null
  code: string
  status: ReviewCodeStatus
  usedBy: string | null
  usedAt: string | null
  createdAt: string
  updatedAt: string
}

// ───────────────────────── 스팀 등록 접수 (카카오 챗봇) ─────────────────────────

/** 스팀 등록 접수 처리 상태 */
export type SteamRegistrationStatus = 'received' | 'needs_info' | 'completed'

/** 스팀 등록 접수 주문 매칭 상태 */
export type SteamRegistrationMatchStatus = 'unmatched' | 'auto_matched' | 'manual_matched'

/** 스팀 등록 접수 (카카오 챗봇으로 수신한 등록 양식) */
export type SteamRegistration = {
  id: string
  orderItemId: string | null
  steamId: string | null
  steamPassword: string | null
  gameName: string | null
  buyerName: string | null
  steamGuardCodes: string | null
  steamGuardDisabled: boolean | null
  refundConsent: boolean
  rawMessage: string
  formVariant: string | null
  botUserKey: string
  missingFields: string[]
  matchStatus: SteamRegistrationMatchStatus
  status: SteamRegistrationStatus
  adminMemo: string | null
  createdAt: string
  updatedAt: string
  orderItem: SteamOrderItem | null
}

/** 커뮤니티 카테고리 */
export type CommunityCategory = 'notice' | 'free'

/** 커뮤니티 게시글 */
export type CommunityPost = {
  id: string
  category: CommunityCategory
  title: string
  content: string
  imageUrl: string | null
  isPinned: boolean
  authorType: 'user' | 'admin'
  authorId: string | null
  authorName: string
  createdAt: string
  updatedAt: string
}

/** 커뮤니티 게시글 목록 응답 */
export type CommunityPostListResponse = {
  items: CommunityPost[]
  total: number
  page: number
  pageSize: number
  pinnedNotices: CommunityPost[]
}
