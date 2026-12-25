const path = require("path");
const { withPlugins } = require("expo/config-plugins");

// 패키지 exports에 Android 플러그인 경로가 없어 실제 파일 경로로 불러옴
const firebaseAppRoot = path.dirname(require.resolve("@react-native-firebase/app/package.json"));
const {
  withBuildscriptDependency,
  withApplyGoogleServicesPlugin,
  withCopyAndroidGoogleServices,
} = require(path.join(firebaseAppRoot, "plugin/build/android"));

// GA(Firebase Analytics)는 우선 Android에만 적용.
// iOS는 React Native Firebase가 dynamic frameworks 빌드를 요구해 다른 네이티브 라이브러리와의
// 호환성 검증이 필요하므로, package.json의 autolinking에서 iOS를 제외하고 이 플러그인도 Android 설정만 적용한다.
module.exports = function withFirebaseAndroid(config) {
  return withPlugins(config, [
    withBuildscriptDependency,
    withApplyGoogleServicesPlugin,
    withCopyAndroidGoogleServices,
  ]);
};
