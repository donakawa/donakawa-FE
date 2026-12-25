const { withProjectBuildGradle } = require("expo/config-plugins");

// EAS 무료 빌드 서버(15GB RAM)에서 bundleRelease 시 R8과 Skia C++ 컴파일이 동시에 돌면
// 메모리 부족으로 Gradle이 강제 종료되므로, R8을 네이티브 빌드가 끝난 뒤에 실행하도록 순서를 고정한다.
const MARKER = "// withR8AfterNativeBuild";

const SNIPPET = `
${MARKER}
gradle.projectsEvaluated {
  def nativeBuildTasks = rootProject.subprojects.collectMany { p ->
    p.tasks.matching { t -> t.name.startsWith("buildCMake") || t.name.startsWith("externalNativeBuild") }.toList()
  }
  project(":app").tasks.matching { t -> t.name.startsWith("minify") && t.name.endsWith("WithR8") }.configureEach { t ->
    t.mustRunAfter(nativeBuildTasks)
  }
}
`;

module.exports = function withR8AfterNativeBuild(config) {
  return withProjectBuildGradle(config, (config) => {
    if (!config.modResults.contents.includes(MARKER)) {
      config.modResults.contents += SNIPPET;
    }
    return config;
  });
};
