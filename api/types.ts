import { isAxiosError } from "axios";

export type ApiErrorBody = {
  errorCode: string;
  reason?: string;
  message?: string;
  data: unknown;
};

export type ApiSuccess<T> = { resultType: "SUCCESS"; error: null; data: T };
export type ApiFailure = { resultType: "FAILED"; error: ApiErrorBody; data: null };
export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

// 채팅·토너먼트 API는 성공 응답을 { resultType, data }로 감싸지 않고 그대로 내려줌
export type ApiBody<T> = ApiSuccess<T> | T;

export const unwrapApiBody = <T,>(body: ApiBody<T>): T =>
  typeof body === "object" && body !== null && "resultType" in body && "data" in body
    ? (body as ApiSuccess<T>).data
    : (body as T);

// 입력값 검증 실패(VALIDATION_ERROR)는 { errorCode, message }만 감싸지 않고 내려줌
type ApiErrorResponse = ApiFailure | ApiErrorBody;

export const getApiError = (error: unknown): { code: string; message: string } | null => {
  if (!isAxiosError<ApiErrorResponse>(error)) return null;
  const body = error.response?.data;
  if (!body || typeof body !== "object") return null;
  const errorBody = "resultType" in body ? body.error : body;
  if (!errorBody?.errorCode) return null;
  return {
    code: errorBody.errorCode,
    message: errorBody.reason ?? errorBody.message ?? "",
  };
};

export const getApiErrorMessage = (
  error: unknown,
  fallback = "잠시 후 다시 시도해주세요.",
) => getApiError(error)?.message || fallback;
