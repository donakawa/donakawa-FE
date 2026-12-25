import { Platform } from "react-native";

// GA(Firebase Analytics) 이벤트. 'GA 이벤트 정의서' 스프레드시트 기준
// (screen_view의 screen_name/screen_class는 GA에서 firebase_screen/firebase_screen_class로 집계됨)
type AnalyticsEvents = {
  // 살말추천 질문에 모두 답해 최종 결과 화면이 노출됨
  complete_ask_buying: { final_decision: "사라" | "말아라"; item_price?: number; chat_id: number };
  // 토너먼트 진행 중 유저가 고르지 않아 탈락한 상품
  tournament_drop_item: { item_name: string; tournament_id: number; round: number };
  // 토너먼트 최종 완료 (기획서 분석 질문 Q1)
  tournament_complete: { tournament_id: number; total_items: number };
  // '안 사기로 함'(위시 구매 포기)을 선택. 토너먼트 우승 상품에서 포기했으면 토너먼트
  cancel_spending: { source: "추천결과" | "토너먼트" | "위시상세" };
  // 매달 쓸 예산 설정 완료
  set_monthly_budget: { budget_amount: number };
  // 목표 및 금액 설정 완료 (앱에 목표 종류 입력이 없어 goal_type은 보내지 않음)
  set_saving_goal: { goal_amount: number };
};

// iOS는 React Native Firebase 연동 전이라 Android에서만 전송 (app.json, package.json autolinking 참고)
type FirebaseAnalyticsModule = typeof import("@react-native-firebase/analytics");

let analyticsModule: FirebaseAnalyticsModule | null | undefined;

const getModule = () => {
  if (analyticsModule !== undefined) return analyticsModule;
  if (Platform.OS !== "android") {
    analyticsModule = null;
    return analyticsModule;
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    analyticsModule = require("@react-native-firebase/analytics") as FirebaseAnalyticsModule;
  } catch {
    analyticsModule = null;
  }
  return analyticsModule;
};

// 분석 실패가 앱 동작에 영향을 주지 않도록 모든 오류를 무시
const run = (fn: (module: FirebaseAnalyticsModule) => unknown) => {
  const module = getModule();
  if (!module) return;
  try {
    Promise.resolve(fn(module)).catch(() => {});
  } catch {
    // 무시
  }
};

export const analytics = {
  logEvent: <K extends keyof AnalyticsEvents>(name: K, params: AnalyticsEvents[K]) =>
    run((m) => m.logEvent(m.getAnalytics(), name, params)),

  logScreenView: (screenName: string) =>
    run((m) =>
      m.logEvent(m.getAnalytics(), "screen_view", {
        screen_name: screenName,
        screen_class: screenName,
      }),
    ),

  setUserId: (userId: string | null) => run((m) => m.setUserId(m.getAnalytics(), userId)),
};
