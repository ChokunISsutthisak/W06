import { EQUIPMENT, REQUESTER_TYPES, type NewRoomRequest } from "@/lib/types";

export type FieldError = { field: string; message: string };

type Result =
  | { ok: true; value: NewRoomRequest }
  | { ok: false; errors: FieldError[] };

const TEXT_LIMITS = {
  requester_id: 20,
  requester_name: 100,
  faculty: 100,
  email: 100,
  phone: 10,
  room_code: 20,
  booking_date: 10,
  start_time: 5,
  end_time: 5,
  purpose: 500,
} as const;

type TextField = keyof typeof TEXT_LIMITS;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^0\d{8,9}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** วันที่ปัจจุบันตามเวลาประเทศไทย ในรูปแบบ YYYY-MM-DD */
function todayInBangkok(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Bangkok",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/** ปฏิเสธวันที่ที่ไม่มีจริง เช่น 2027-02-30 */
function isRealDate(value: string): boolean {
  if (!DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function validateRoomRequest(input: unknown): Result {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return {
      ok: false,
      errors: [{ field: "body", message: "ต้องเป็น JSON object" }],
    };
  }

  const body = input as Record<string, unknown>;
  const errors: FieldError[] = [];
  const fail = (field: string, message: string) => errors.push({ field, message });

  const text = {} as Record<TextField, string>;
  for (const [field, max] of Object.entries(TEXT_LIMITS) as [TextField, number][]) {
    const raw = body[field];
    const value = typeof raw === "string" ? raw.trim() : "";
    if (!value) fail(field, "จำเป็นต้องระบุเป็นข้อความ");
    else if (value.length > max) fail(field, `ยาวได้ไม่เกิน ${max} ตัวอักษร`);
    text[field] = value;
  }

  const requesterType = REQUESTER_TYPES.find((t) => t === body.requester_type);
  if (!requesterType) {
    fail("requester_type", `ต้องเป็น ${REQUESTER_TYPES.join(", ")}`);
  }

  if (text.email && !EMAIL.test(text.email)) fail("email", "รูปแบบอีเมลไม่ถูกต้อง");
  if (text.phone && !PHONE.test(text.phone)) {
    fail("phone", "ต้องเป็นตัวเลข 9-10 หลัก ขึ้นต้นด้วย 0");
  }

  if (text.booking_date) {
    if (!isRealDate(text.booking_date)) {
      fail("booking_date", "ต้องเป็นวันที่ที่มีจริง รูปแบบ YYYY-MM-DD");
    } else if (text.booking_date < todayInBangkok()) {
      fail("booking_date", "ต้องไม่เป็นวันที่ย้อนหลัง");
    }
  }

  for (const field of ["start_time", "end_time"] as const) {
    if (text[field] && !TIME.test(text[field])) fail(field, "รูปแบบเวลาคือ HH:MM");
  }
  if (
    TIME.test(text.start_time) &&
    TIME.test(text.end_time) &&
    text.start_time >= text.end_time
  ) {
    fail("end_time", "ต้องอยู่หลังเวลาเริ่มต้น");
  }

  const attendees = body.attendees;
  if (
    typeof attendees !== "number" ||
    !Number.isInteger(attendees) ||
    attendees < 1 ||
    attendees > 500
  ) {
    fail("attendees", "ต้องเป็นจำนวนเต็ม 1-500");
  }

  const equipment = body.equipment ?? [];
  if (
    !Array.isArray(equipment) ||
    !equipment.every((item) => EQUIPMENT.some((e) => e === item))
  ) {
    fail("equipment", `ต้องเป็น array ของ ${EQUIPMENT.join(", ")}`);
  }

  if (errors.length > 0) return { ok: false, errors };

  return {
    ok: true,
    value: {
      ...text,
      // รหัสห้องเก็บเป็นตัวพิมพ์ใหญ่ เพื่อให้ตรวจการจองซ้อนได้ถูกต้อง
      room_code: text.room_code.toUpperCase(),
      requester_type: requesterType!,
      attendees: attendees as number,
      equipment: [...new Set(equipment as string[])],
    },
  };
}
