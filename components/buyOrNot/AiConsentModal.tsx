import * as WebBrowser from "expo-web-browser";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";

import { POLICY_URL } from "@/constants/support";
import { aiConsentModalStyles as styles } from "@/styles/buyOrNot/AiConsentModal.style";

const CONSENT_ITEMS = [
  { label: "받는 곳", value: "OpenAI (미국)" },
  { label: "보내는 정보", value: "선택한 위시 상품 정보, 예산 정보, 살말추천 질문에 대한 답변" },
  { label: "목적", value: "구매 추천 · 보류 의견과 그 이유 생성" },
  { label: "보관 기간", value: "OpenAI에서 최대 30일 (법령상 필요한 경우 제외)" },
];

type AiConsentModalProps = {
  visible: boolean;
  onCancel: () => void;
  onAgree: () => void;
};

export default function AiConsentModal({ visible, onCancel, onAgree }: AiConsentModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.overlay}>
        <View style={styles.modalBox}>
          <Text style={styles.title}>AI 정보 전송 동의</Text>

          <ScrollView style={styles.body} contentContainerStyle={styles.bodyContent}>
            <Text style={styles.description}>
              살말추천은 AI가 구매 의견을 만들어 드리는 기능이에요.{"\n"}
              이를 위해 아래 정보를 외부 AI 서비스로 전송해요.
            </Text>

            <View style={styles.table}>
              {CONSENT_ITEMS.map(({ label, value }) => (
                <View key={label} style={styles.tableRow}>
                  <Text style={styles.tableLabel}>{label}</Text>
                  <Text style={styles.tableValue}>{value}</Text>
                </View>
              ))}
            </View>

            <Text style={styles.notice}>
              · 전송된 정보는 AI 모델 학습에 이용하지 않아요.{"\n"}
              · 동의하지 않아도 살말추천을 제외한 기능은 이용할 수 있어요.{"\n"}
              · 동의는 문의처(설정 &gt; 의견 보내기)로 언제든 철회할 수 있어요.
            </Text>

            <Pressable
              onPress={() => WebBrowser.openBrowserAsync(POLICY_URL).catch(() => {})}
              hitSlop={8}
            >
              <Text style={styles.link}>개인정보처리방침 전체 보기</Text>
            </Pressable>
          </ScrollView>

          <View style={styles.buttonRow}>
            <Pressable style={styles.cancelButton} onPress={onCancel}>
              <Text style={styles.cancelText}>동의 안 함</Text>
            </Pressable>

            <Pressable style={styles.confirmButton} onPress={onAgree}>
              <Text style={styles.confirmText}>동의하고 시작</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
