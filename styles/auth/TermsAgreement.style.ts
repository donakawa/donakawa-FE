import { StyleSheet } from "react-native";

export const termsAgreementStyles = StyleSheet.create({
  container: {
    alignSelf: "stretch",
    marginTop: 32,
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: "#DCE1DD",
    borderRadius: 7,
    backgroundColor: "#FFFFFF",
  },
  allRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  allText: {
    fontFamily: "WantedSansSemiBold",
    fontSize: 15,
    color: "#2D322E",
  },
  divider: {
    height: 1,
    backgroundColor: "#EDF0EE",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  rowText: {
    fontFamily: "WantedSansRegular",
    fontSize: 13,
    color: "#464B47",
  },
  detailText: {
    fontFamily: "WantedSansRegular",
    fontSize: 12,
    color: "#787D79",
    textDecorationLine: "underline",
  },
  // 약관 박스가 들어가는 화면에서 버튼 위 여백
  buttonSpace: {
    marginTop: 32,
  },
});
