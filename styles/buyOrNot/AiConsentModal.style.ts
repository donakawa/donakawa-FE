import { StyleSheet } from "react-native";

import { simpleModalStyles } from "@/styles/common/SimpleModal.style";

export const aiConsentModalStyles = StyleSheet.create({
  overlay: simpleModalStyles.overlay,

  modalBox: {
    width: 336,
    maxHeight: "80%",
    borderRadius: 8,
    backgroundColor: "#FBFBF5",
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 24,
    gap: 16,
  },

  title: simpleModalStyles.title,

  body: {
    flexGrow: 0,
  },

  bodyContent: {
    gap: 14,
  },

  description: {
    color: "#464B47",
    fontFamily: "WantedSansMedium",
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
  },

  table: {
    borderWidth: 1,
    borderColor: "#DCE1DD",
    borderRadius: 7,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    paddingVertical: 4,
  },

  tableRow: {
    flexDirection: "row",
    paddingVertical: 8,
    gap: 10,
  },

  tableLabel: {
    width: 64,
    color: "#7EC985",
    fontFamily: "WantedSansSemiBold",
    fontSize: 12,
    lineHeight: 18,
  },

  tableValue: {
    flex: 1,
    color: "#464B47",
    fontFamily: "WantedSansRegular",
    fontSize: 12,
    lineHeight: 18,
  },

  notice: {
    color: "#787D79",
    fontFamily: "WantedSansRegular",
    fontSize: 12,
    lineHeight: 19,
  },

  link: {
    color: "#787D79",
    fontFamily: "WantedSansRegular",
    fontSize: 12,
    textDecorationLine: "underline",
    textAlign: "center",
  },

  buttonRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 16,
  },

  cancelButton: { ...simpleModalStyles.cancelButton, width: 132 },
  confirmButton: { ...simpleModalStyles.confirmButton, width: 132 },
  cancelText: simpleModalStyles.cancelText,
  confirmText: simpleModalStyles.confirmText,
});
