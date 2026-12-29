import { failure, serverError, success } from "@/lib/http";
import { createRoomRequest, listRoomRequests } from "@/lib/room-requests";
import { validateRoomRequest } from "@/lib/validate";

export const dynamic = "force-dynamic";

// GET /api/room-requests : แสดงข้อมูลทั้งหมด
export async function GET() {
  try {
    const data = listRoomRequests();
    return success("ดึงข้อมูลสำเร็จ", { total: data.length, data });
  } catch (error) {
    return serverError(error);
  }
}

// POST /api/room-requests : บันทึกข้อมูล
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return failure(400, "INVALID_JSON", "รูปแบบ JSON ไม่ถูกต้อง");
  }

  const checked = validateRoomRequest(body);
  if (!checked.ok) {
    return failure(400, "VALIDATION_ERROR", "ข้อมูลไม่ถูกต้อง", checked.errors);
  }

  try {
    const data = createRoomRequest(checked.value);
    if (!data) {
      return failure(409, "TIME_CONFLICT", "ห้องนี้ถูกจองในช่วงเวลาดังกล่าวแล้ว");
    }
    return success(
      "บันทึกคำร้องสำเร็จ",
      { data },
      { status: 201, headers: { Location: `/api/room-requests/${data.id}` } },
    );
  } catch (error) {
    return serverError(error);
  }
}
