/** รูปแบบ JSON ตอบกลับที่ใช้ร่วมกันทุก API */
export function success(
  message: string,
  payload: Record<string, unknown>,
  init?: ResponseInit,
) {
  return Response.json({ success: true, message, ...payload }, init);
}

export function failure(
  status: number,
  code: string,
  message: string,
  details?: unknown,
) {
  return Response.json(
    { success: false, error: { code, message, details } },
    { status },
  );
}

export function serverError(error: unknown) {
  console.error(error);
  return failure(500, "INTERNAL_ERROR", "เกิดข้อผิดพลาดภายในระบบ");
}
