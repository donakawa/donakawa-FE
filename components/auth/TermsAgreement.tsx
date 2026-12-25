import { Ionicons } from "@expo/vector-icons";
import * as WebBrowser from "expo-web-browser";
import { Pressable, Text, View } from "react-native";

import { POLICY_URL } from "@/constants/support";
import { termsAgreementStyles as styles } from "@/styles/auth/TermsAgreement.style";

const TERMS = [
  { key: "age", label: "(필수) 만 14세 이상입니다", hasDetail: false },
  { key: "service", label: "(필수) 서비스 이용약관 동의", hasDetail: true },
  { key: "privacy", label: "(필수) 개인정보 수집 및 이용 동의", hasDetail: true },
] as const;

export type TermsKey = (typeof TERMS)[number]["key"];
export type TermsAgreementValue = Record<TermsKey, boolean>;

export const EMPTY_TERMS_AGREEMENT: TermsAgreementValue = {
  age: false,
  service: false,
  privacy: false,
};

export const isTermsAgreed = (value: TermsAgreementValue) =>
  TERMS.every(({ key }) => value[key]);

const CHECK_COLOR = "#7EC985";
const UNCHECK_COLOR = "#B8BDB9";

type CheckIconProps = { checked: boolean };

function CheckIcon({ checked }: CheckIconProps) {
  return (
    <Ionicons
      name={checked ? "checkbox" : "square-outline"}
      size={22}
      color={checked ? CHECK_COLOR : UNCHECK_COLOR}
    />
  );
}

const openPolicy = () => {
  WebBrowser.openBrowserAsync(POLICY_URL).catch(() => {});
};

type TermsAgreementProps = {
  value: TermsAgreementValue;
  onChange: (value: TermsAgreementValue) => void;
};

export default function TermsAgreement({ value, onChange }: TermsAgreementProps) {
  const allChecked = isTermsAgreed(value);

  const toggleAll = () =>
    onChange({ age: !allChecked, service: !allChecked, privacy: !allChecked });

  return (
    <View style={styles.container}>
      <Pressable style={styles.allRow} onPress={toggleAll} hitSlop={4}>
        <CheckIcon checked={allChecked} />
        <Text style={styles.allText}>전체 동의</Text>
      </Pressable>

      <View style={styles.divider} />

      {TERMS.map(({ key, label, hasDetail }) => (
        <View key={key} style={styles.row}>
          <Pressable
            style={styles.rowLeft}
            onPress={() => onChange({ ...value, [key]: !value[key] })}
            hitSlop={4}
          >
            <CheckIcon checked={value[key]} />
            <Text style={styles.rowText}>{label}</Text>
          </Pressable>

          {hasDetail && (
            <Pressable onPress={openPolicy} hitSlop={8}>
              <Text style={styles.detailText}>보기</Text>
            </Pressable>
          )}
        </View>
      ))}
    </View>
  );
}
