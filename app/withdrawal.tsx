import * as AppleAuthentication from "expo-apple-authentication";
import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  Keyboard,
  Platform,
  Pressable,
  Text,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from "react-native";

import { useDeleteAccount, useMe, useVerifyPassword } from "@/api/auth";
import { useAppleReauth, useSocialReauth } from "@/api/socialAuth";
import { getApiErrorMessage } from "@/api/types";
import Header from "@/components/common/Header";
import SimpleModal from "@/components/common/SimpleModal";

import { withdrawalStyles as styles } from "@/styles/mypage/SubPage.style";

import KakaoIcon from "@/assets/images/auth/kakao.svg";
import GoogleIcon from "@/assets/images/mypage/google.svg";
import ShieldIcon from "@/assets/images/mypage/security.svg";
import EyeIcon from "@/assets/images/mypage/visibility-eye.svg";
import EyeOffIcon from "@/assets/images/mypage/visibility-off-eye.svg";

type LoginType = "local" | "social";

export default function WithdrawalPage() {
  const { data: me } = useMe();
  const verifyPassword = useVerifyPassword();
  const deleteAccount = useDeleteAccount();
  const socialReauth = useSocialReauth();
  const appleReauth = useAppleReauth();

  const loginType: LoginType = me?.hasPassword === false ? "social" : "local";
  // Apple 재인증은 iOS에서만 가능
  const socialProvider = me?.providers.includes("google")
    ? "google"
    : me?.providers.includes("kakao")
      ? "kakao"
      : me?.providers.includes("apple") && Platform.OS === "ios"
        ? "apple"
        : null;

  const [password, setPassword] = useState("");
  const [secure, setSecure] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);

  const isLocal = loginType === "local";
  const isPending = verifyPassword.isPending || socialReauth.isPending || appleReauth.isPending;
  const isValid = !isPending && (isLocal ? password.length >= 1 : true);

  // 재인증 성공 시 5분 이내에 탈퇴 API를 호출해야 함
  const handleSocialAuth = () => {
    if (!socialProvider || isPending) return;

    const callbacks = {
      onSuccess: (verified: boolean) => {
        if (verified) setModalVisible(true);
      },
      onError: (error: Error) =>
        Alert.alert("본인 확인 실패", getApiErrorMessage(error, error.message)),
    };

    if (socialProvider === "apple") {
      appleReauth.mutate(undefined, callbacks);
      return;
    }
    socialReauth.mutate(socialProvider, callbacks);
  };

  const handleConfirm = () => {
    if (!isValid) return;

    if (!isLocal) {
      handleSocialAuth();
      return;
    }

    verifyPassword.mutate(
      { password, type: "DELETE_ACCOUNT" },
      {
        onSuccess: (isCorrect) => {
          if (!isCorrect) {
            Alert.alert("비밀번호가 일치하지 않습니다.");
            return;
          }
          setModalVisible(true);
        },
        onError: (error) => Alert.alert("비밀번호 확인 실패", getApiErrorMessage(error)),
      },
    );
  };

  const handleWithdrawal = () => {
    setModalVisible(false);

    deleteAccount.mutate(undefined, {
      onSuccess: () => router.replace("/login"),
      onError: (error) => Alert.alert("회원 탈퇴 실패", getApiErrorMessage(error)),
    });
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={styles.container}>
        <View style={styles.content}>
          <Header title="회원 탈퇴" onBackPress={() => router.back()} />

          <View style={styles.innerContent}>
            <View style={styles.noticeBox}>
              <ShieldIcon />
              <Text style={styles.noticeText}>
                개인정보를 안전하게 보호하기 위해{"\n"}
                인증 절차가 필요합니다.
              </Text>
            </View>

            <View style={styles.innerBottomContent}>
              <View style={styles.form}>
                <Text style={styles.label}>
                  {isLocal
                    ? "비밀번호를 입력해주세요."
                    : "로그인 계정으로 재인증해 주세요."}
                </Text>
                <View style={styles.inputGroup}>
                  <TextInput
                    style={styles.input}
                    value={me?.email ?? ""}
                    editable={false}
                    placeholderTextColor="#C3C8C4"
                  />
                  {isLocal ? (
                    <View style={styles.passwordInputWrap}>
                      <TextInput
                        style={styles.passwordInput}
                        placeholder="비밀번호를 입력하세요."
                        placeholderTextColor="#C3C8C4"
                        secureTextEntry={secure}
                        value={password}
                        onChangeText={setPassword}
                        textContentType="oneTimeCode"
                        autoComplete="off"
                      />

                      {password.length > 0 && (
                        <Pressable
                          style={styles.eyeButton}
                          onPress={() => setSecure((prev) => !prev)}
                        >
                          {secure ? <EyeOffIcon /> : <EyeIcon />}
                        </Pressable>
                      )}
                    </View>
                  ) : (
                    <View style={styles.passwordInputWrap}>
                      <TextInput
                        style={styles.passwordInput}
                        placeholder="비밀번호를 입력하세요."
                        placeholderTextColor="#C3C8C4"
                        secureTextEntry={secure}
                        value={password}
                        onChangeText={setPassword}
                        textContentType="oneTimeCode"
                        autoComplete="off"
                      />
                      {password.length > 0 && (
                        <Pressable
                          style={styles.eyeButton}
                          onPress={() => setSecure((prev) => !prev)}
                        >
                          {secure ? <EyeOffIcon /> : <EyeIcon />}
                        </Pressable>
                      )}
                    </View>
                  )}
                </View>
              </View>

              <View style={styles.authArea}>
                <Pressable
                  style={[
                    styles.confirmButton,
                    isValid && styles.confirmButtonActive,
                  ]}
                  onPress={handleConfirm}
                  disabled={!isValid}
                >
                  <Text
                    style={[
                      styles.confirmText,
                      isValid && styles.confirmTextActive,
                    ]}
                  >
                    확인
                  </Text>
                </Pressable>
                {socialProvider && (
                  <>
                    <View style={styles.divider}>
                      <View style={styles.dividerLine} />
                      <Text style={styles.dividerText}>다른 방법으로 인증</Text>
                      <View style={styles.dividerLine} />
                    </View>
                    {socialProvider === "apple" ? (
                      <AppleAuthentication.AppleAuthenticationButton
                        buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
                        buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
                        cornerRadius={12}
                        style={styles.appleButton}
                        onPress={handleSocialAuth}
                      />
                    ) : (
                      <Pressable
                        style={styles.googleButton}
                        onPress={handleSocialAuth}
                        disabled={isPending}
                      >
                        {socialProvider === "google" ? (
                          <GoogleIcon />
                        ) : (
                          <KakaoIcon width={24} height={24} />
                        )}
                        <Text style={styles.googleText}>
                          {socialProvider === "google" ? "Google" : "카카오"} 계정으로 인증
                        </Text>
                      </Pressable>
                    )}
                  </>
                )}
              </View>
            </View>
          </View>
        </View>

        <SimpleModal
          visible={modalVisible}
          title="정말 탈퇴하시겠습니까?"
          description={
            "회원탈퇴 시 계정의 모든 정보가 삭제되며,\n복구할 수 없습니다."
          }
          danger
          confirmText="탈퇴"
          onCancel={() => setModalVisible(false)}
          onConfirm={handleWithdrawal}
        />
      </View>
    </TouchableWithoutFeedback>
  );
}
