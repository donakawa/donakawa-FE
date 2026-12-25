import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useState } from "react";

import { useMe } from "@/api/auth";

// 살말추천은 상품·예산·답변 정보를 외부 AI(OpenAI)로 전송하므로 처음 이용할 때 동의를 받음
const AI_CONSENT_KEY_PREFIX = "ai-consent:v1:";

export const useAiConsent = () => {
  const { data: me } = useMe();
  const storageKey = me ? `${AI_CONSENT_KEY_PREFIX}${me.id}` : null;
  const [consentState, setConsentState] = useState<{ key: string; agreed: boolean } | null>(null);

  useEffect(() => {
    if (!storageKey) return;
    let cancelled = false;
    AsyncStorage.getItem(storageKey)
      .then((value) => {
        if (!cancelled) setConsentState({ key: storageKey, agreed: value === "true" });
      })
      .catch(() => {
        if (!cancelled) setConsentState({ key: storageKey, agreed: false });
      });
    return () => {
      cancelled = true;
    };
  }, [storageKey]);

  const agree = useCallback(async () => {
    if (!storageKey) return;
    setConsentState({ key: storageKey, agreed: true });
    await AsyncStorage.setItem(storageKey, "true").catch(() => {});
  }, [storageKey]);

  const hasAgreed = consentState?.key === storageKey && consentState.agreed;
  return { hasAgreed, agree };
};
