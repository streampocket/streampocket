import type { BadgeVariant } from "@/components/ui/Badge";
import type { PartyType, PartyDurationMode } from "@/types/domain";

export const STOCK_THRESHOLD_WARN = 2;
export const STOCK_THRESHOLD_CRITICAL = 0;

/** 상품 카드 "수동가격" = 판매가에서 이 비율만큼 할인한 금액 (현재 5%) */
export const MANUAL_PRICE_DISCOUNT_RATE = 0.05;
export const PAGE_SIZE = 20;
export const PRODUCTS_PAGE_SIZE = 100;

/** 메인 "지금 많이 보는 파티" 칸 수 = 관리자 HOT 지정 최대 개수 (백엔드 PARTY_HOT_LIMIT와 같은 값) */
export const MAIN_HOT_LIMIT = 4;

/** 멀티스토어 — 상품관리 스토어 필터 옵션 (value는 Prisma Store enum과 일치) */
export const STORES = [
  { value: "streampocket", label: "스트림포켓" },
  { value: "pokemon_steam", label: "포켓몬스팀" },
] as const;

/** 스토어별 라벨 + 뱃지 색 (스트림포켓=파랑, 포켓몬스팀=빨강). 뱃지/탭 공통 사용. */
export const STORE_META = {
  streampocket: { label: "스트림포켓", badgeVariant: "blue" },
  pokemon_steam: { label: "포켓몬스팀", badgeVariant: "red" },
} as const;

/** 비용/수동매출 입력 폼의 사업 귀속 선택 옵션. value "" = 공통(전사). */
export const STORE_FORM_OPTIONS = [
  { value: "", label: "공통(전사)" },
  { value: "streampocket", label: "스트림포켓" },
  { value: "pokemon_steam", label: "포켓몬스팀" },
] as const;
export const ORDER_POLL_INTERVAL_SECONDS = 300;
export const INITIAL_LOOKBACK_MINUTES = 10;

/** 비용추가 모달의 주문 선택 리스트에 노출할 주문의 시작 시각 (KST).
 *  이 시각 이전 주문은 OrderPicker에 보이지 않는다. 비용 등록·통계·알림에는 영향 없음. */
export const EXPENSE_ORDER_LINK_SINCE = "2026-05-20T20:30:00+09:00";

/** OrderPicker 노출에서 제외하는 주문 상태 (비용 대상이 아닌 상태) */
export const EXPENSE_ORDER_LINK_EXCLUDE_STATUSES = ["failed", "returned"] as const;
export const BRAND_NAME = "스트림포켓";
export const USER_BRAND_NAME = "OTTALL";
/** OTTALL 유저 사이트 대표 도메인 — canonical/OG/sitemap/robots 공통 사용 */
export const USER_SITE_URL = "https://ottall.com";
/**
 * SNS 링크 미리보기 대표 이미지 (1200×630).
 *
 * 실체는 `app/opengraph-image.png` 파일 규약이 만들어 주는 라우트다.
 * 파일 규약은 openGraph를 **선언하지 않은** 페이지에만 자동 상속되고,
 * 페이지가 openGraph를 선언하면 그 객체가 통째로 교체되어 이미지가 사라진다
 * (next/dist/lib/metadata/resolve-metadata.js: `target.openGraph = resolveOpenGraph(source.openGraph, ...)`).
 * 그래서 openGraph를 선언하는 페이지는 이 상수로 이미지를 명시해야 한다.
 * 상대 경로는 루트 레이아웃의 metadataBase 기준으로 절대 URL로 변환된다.
 * width/height를 함께 주는 이유: 파일 규약이 자동으로 넣어주는 og:image:width/height를
 * 명시 경로에서는 Next가 알 수 없어, 없으면 일부 크롤러가 카드 렌더를 지연시킨다.
 */
export const USER_OG_IMAGE = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 630,
  alt: `${USER_BRAND_NAME} — OTT 공동구독 파티 매칭 플랫폼`,
};
export const LOGIN_PATH = "/login";
export const USER_LOGIN_PATH = "/signin";
export const USER_SIGNUP_PATH = "/signup";
export const USER_MYPAGE_PATH = "/mypage";
export const TRACK_PATH = "/track";
// 스마트스토어 구매자용 스팀 코드 등록 안내 (알림톡 링크로 진입)
export const GUIDE_PATH = "/guide";
// 카카오톡 상담 — 채널 홈이 아닌 1:1 채팅으로 바로 연결 (모든 문의 버튼 공통)
export const KAKAO_CHAT_URL = "http://pf.kakao.com/_MkxalX/chat";
// 파티 OTP — 구매자당 최대 발급(차감) 횟수 (be/src/constants/party.ts와 동일 값 유지)
export const PARTY_OTP_MAX_ISSUES = 3;
// 파티 OTP 최초 확인(원 구매)·재구매 승인 후 첫 확인 때 받는 환불 불가 동의 안내.
// 이용약관 제2조(열람 후 청약철회 제한)와 맞춘 문구 — "단순 변심" 한정, 장애 등은 약관대로
export const OTP_REFUND_CONSENT_COPY = {
  purchase: {
    title: "OTP 확인 전 안내",
    lead: "OTP 코드를 확인하면 서비스 이용이 시작된 것으로 봅니다.",
  },
  renewal: {
    title: "재구매 기간 OTP 확인 전 안내",
    lead: "재구매(기간 연장)하신 기간의 OTP를 확인하면 해당 기간 이용이 시작된 것으로 봅니다.",
  },
} as const;
export const OTP_REFUND_TERMS_PATH = "/terms";
// 마이페이지 구매내역 직행 경로 — 알림톡 링크 등 외부 진입점에서도 사용하므로 변경 금지
export const USER_MYPAGE_PURCHASES_PATH = "/mypage?tab=purchases";
export const NAVER_PAY_HISTORY_URL = "https://pay.naver.com/history?page=1";

export const ADMIN_PATH_PREFIXES = [
  "/dashboard",
  "/products",
  "/orders",
  "/revenue",
  "/codes",
  "/alimtalk",
  "/review-codes",
  "/settings",
  "/community-admin",
  "/ottall",
  "/gcoin",
  "/staff",
  "/login",
] as const; // 단언 사유: 객체 리터럴 값을 좁은 리터럴 타입으로 고정하기 위한 const assertion

// 진행중 전환 시 적용하는 전역 기본 소요시간 선택지 (관리자 설정 페이지)
export const DURATION_OPTIONS = [
  { label: "20분", minutes: 20 },
  { label: "40분", minutes: 40 },
  { label: "1시간", minutes: 60 },
  { label: "1시간 30분", minutes: 90 },
  { label: "2시간", minutes: 120 },
] as const; // 단언 사유: 객체 리터럴 값을 좁은 리터럴 타입으로 고정하기 위한 const assertion

/** 파티 타입별 라벨 + 뱃지 색 (개인형=핑크, 공유형=인디고). 카드/상세/관리자 목록 공통 사용. */
export const PARTY_TYPE_META: Record<PartyType, { label: string; variant: BadgeVariant }> = {
  personal: { label: "개인형", variant: "pink" },
  shared: { label: "공유형", variant: "indigo" },
};

/** 파티 기간 방식별 라벨 + 설명 + 뱃지 색 (관리자 전용). 차감형=orange, 유지형=teal. */
export const PARTY_DURATION_MODE_META: Record<
  PartyDurationMode,
  { label: string; description: string; variant: BadgeVariant }
> = {
  countdown: {
    label: "기간 차감형",
    variant: "orange",
    description: "첫 참여자부터 공유 만료일이 시작되고 매일 가격이 내려갑니다.",
  },
  fixed: {
    label: "기간 유지형",
    variant: "teal",
    description: "참여일 기준으로 각자 전체 기간을 보장하고 가격이 고정됩니다.",
  },
};

// 파티 승인 시 계정 자동 배정이 막히는 이유 → 관리자용 문구.
// 서버가 사유 코드만 내려주고 문구는 화면이 정한다 (관리자 화면 두 곳이 같은 문구를 쓰도록 한 곳에 모음).
export const AUTO_ASSIGN_REASON_LABEL: Record<string, string> = {
  not_found: "신청 내역을 찾을 수 없습니다.",
  not_confirmed: "승인 완료된 신청만 계정을 배정할 수 있습니다.",
  already_assigned: "이미 계정이 배정되어 있습니다.",
  assigned_by_other: "다른 관리자가 먼저 배정했습니다. 화면을 새로고침해 확인해 주세요.",
  already_has_secret: "이미 OTP 시크릿이 등록되어 있어 자동 배정할 수 없습니다.",
  unmapped_party: "이 파티는 드라마 계정 플랫폼 매핑이 없습니다.",
  no_account: "조건에 맞는 계정이 없습니다 (플랫폼·파티 타입·빈자리·마감일 확인 필요).",
  // 관리자가 고른 계정만 안 되는 경우 — no_account("계정이 아예 없음")와 구분해야 다음 행동이 갈린다
  chosen_unavailable:
    "선택한 계정에 배정할 수 없습니다 (그 사이 자리가 채워졌을 수 있습니다). 다른 계정을 골라 다시 시도해 주세요.",
};

/** 사유 코드를 문구로. 매핑에 없으면(트랜잭션 오류 메시지 등) 원문을 그대로 보여준다 */
export function describeAutoAssignReason(reason: string | null): string {
  if (!reason) return "알 수 없는 이유로 실패했습니다.";
  return AUTO_ASSIGN_REASON_LABEL[reason] ?? reason;
}

export const PARTY_DEFAULT_RULES = [
  "운영시간 기준 6시간 내 파티장 연락 두절시 100% 전액환불 가능",
  "디지털 상품은 '이용 후 환불 불가'",
];

export const NAVER_API_BASE_URL = "https://api.commerce.naver.com/external";
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

// DB id(Prisma uuid) 형식 — 형식이 아닌 주소는 be를 부르지 않고 바로 404로 보낸다 (be는 Zod uuid 검증으로 400을 준다)
export const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const REVIEW_PAGE_SIZE = 12;
export const REVIEW_ADMIN_PAGE_SIZE = 20;
export const REVIEW_CONTENT_MAX_LENGTH = 2000;
// 리뷰 본문 최소 글자 수 — 공백(띄어쓰기·줄바꿈) 제외. be(utils/reviewContent.ts)와 같은 값이어야 한다
export const REVIEW_CONTENT_MIN_LENGTH = 5;
export const REVIEW_RATING_MAX = 5;
export const REVIEW_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const REVIEW_IMAGE_ACCEPT = "image/jpeg,image/png,image/webp";

/** 리뷰 유도 모달 — "오늘 하루 안 보기"가 저장하는 KST 날짜 (localStorage) */
export const REVIEW_NUDGE_HIDE_DATE_KEY = "ottall_review_nudge_hide_date";
/** 리뷰 유도 모달 — "닫기"가 저장하는 세션 플래그 (sessionStorage) */
export const REVIEW_NUDGE_CLOSED_KEY = "ottall_review_nudge_closed";

/** 회원 탈퇴 사유 선택지 — be(userWithdrawalService)의 WITHDRAWAL_REASON_LABELS와 코드 일치 필수 */
export const WITHDRAWAL_REASONS = [
  { code: "price", label: "가격이 비싸서" },
  { code: "low_usage", label: "이용 빈도가 낮아서" },
  { code: "no_party", label: "원하는 파티가 없어서" },
  { code: "dissatisfied", label: "서비스 불만" },
  { code: "other", label: "기타" },
] as const; // 단언 사유: 객체 리터럴 값을 좁은 리터럴 타입으로 고정하기 위한 const assertion

export type WithdrawalReasonCode = (typeof WITHDRAWAL_REASONS)[number]["code"];

/** 탈퇴 회원 정보 보관 일수 (안내 문구용 — 실제 삭제는 백엔드 크론) */
export const WITHDRAWAL_RETENTION_DAYS = 30;

export const COMMUNITY_PAGE_SIZE = 20;
export const COMMUNITY_TITLE_MAX_LENGTH = 100;
export const COMMUNITY_CONTENT_MAX_LENGTH = 5000;
export const COMMUNITY_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const COMMUNITY_IMAGE_ACCEPT = "image/jpeg,image/png,image/webp";

export const YOUTUBE_CHANNELS = [
  { name: 'DramaBox', channelId: 'UCyKIeHu9Sv7_3Gqbg-vo3bg' },
  { name: 'DramaWave', channelId: 'UCOSVEh-kzZ8yBYtEQMHBEaQ' },
  { name: 'Vigloo', channelId: 'UCNhfB7PdIcFLB-eMvWfGI0A' },
] as const; // 단언 사유: 객체 리터럴 값을 좁은 리터럴 타입으로 고정하기 위한 const assertion
