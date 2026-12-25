import Constants from "expo-constants";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { Alert, Linking, Pressable, Text, View } from "react-native";

import { useMe } from "@/api/auth";
import { useSocialConnect, type SocialProvider } from "@/api/socialAuth";
import { getApiErrorMessage } from "@/api/types";
import { POLICY_URL, SUPPORT_EMAIL } from "@/constants/support";
import Header from "@/components/common/Header";
import { settingsStyles as styles } from "@/styles/mypage/Settings.style";

import ArrowRightIcon from "@/assets/images/log/arrow_right_gray.svg";
import CheckIcon from "@/assets/images/mypage/check-circle.svg";

type SettingRowProps = {
  title: string;
  description?: string;
  danger?: boolean;
  isConnected?: boolean;
  onPress?: () => void;
};

function SettingRow({
  title,
  description,
  danger,
  isConnected,
  onPress,
}: SettingRowProps) {
  return (
    <Pressable style={styles.row} onPress={onPress}>
      <View style={styles.rowLeft}>
        <View style={styles.titleWrap}>
          <Text style={[styles.rowTitle, danger && styles.dangerText]}>
            {title}
          </Text>

          {isConnected && <CheckIcon />}
        </View>

        {description ? (
          <Text style={styles.rowDescription}>{description}</Text>
        ) : null}
      </View>

      <ArrowRightIcon style={styles.arrowRight} />
    </Pressable>
  );
}

const APP_VERSION = Constants.expoConfig?.version ?? "";

const openPolicy = () => {
  WebBrowser.openBrowserAsync(POLICY_URL).catch(() =>
    Alert.alert("페이지를 열 수 없습니다.", POLICY_URL),
  );
};

const sendFeedback = () => {
  const subject = encodeURIComponent(`[도나카와] 의견 보내기 (v${APP_VERSION})`);
  Linking.openURL(`mailto:${SUPPORT_EMAIL}?subject=${subject}`).catch(() =>
    Alert.alert("메일 앱을 열 수 없습니다.", `${SUPPORT_EMAIL}로 의견을 보내주세요.`),
  );
};

export default function SettingsPage() {
  const { data: me } = useMe();
  const socialConnect = useSocialConnect();
  const isGoogleConnected = me?.providers.includes("google") ?? false;
  const isKakaoConnected = me?.providers.includes("kakao") ?? false;

  const handleConnect = (provider: SocialProvider) => {
    if (socialConnect.isPending) return;

    socialConnect.mutate(provider, {
      onError: (error) =>
        Alert.alert(
          "계정 연동 실패",
          getApiErrorMessage(error, error instanceof Error ? error.message : undefined),
        ),
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Header title="Setting" onBackPress={() => router.navigate("/mypage")} />

        <View style={styles.settingContent}>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>내 계정 관리</Text>

            <View style={styles.card}>
              <SettingRow
                title="비밀번호 변경"
                onPress={() => router.push("/changePassword")}
              />
              <SettingRow
                title="구글 연동"
                description={isGoogleConnected ? me?.email : undefined}
                isConnected={isGoogleConnected}
                onPress={isGoogleConnected ? undefined : () => handleConnect("google")}
              />
              <SettingRow
                title="카카오 연동"
                description={isKakaoConnected ? me?.email : undefined}
                isConnected={isKakaoConnected}
                onPress={isKakaoConnected ? undefined : () => handleConnect("kakao")}
              />
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>고객 지원</Text>

            <View style={styles.card}>
              <SettingRow title="이용약관" onPress={openPolicy} />
              <SettingRow title="의견 보내기" onPress={sendFeedback} />
              <SettingRow title="개인정보 처리방침" onPress={openPolicy} />
              <SettingRow title="버전 정보" description={`v${APP_VERSION}`} />
              <SettingRow
                title="오픈소스 라이선스"
                onPress={() => router.push("/openSourceLicense")}
              />
              <SettingRow
                title="회원 탈퇴"
                danger
                onPress={() => router.push("/withdrawal")}
              />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}
