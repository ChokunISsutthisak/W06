import { failure, serverError, success } from "@/lib/http";
import { getRoomRequest } from "@/lib/room-requests";

// GET /api/room-requests/{id} : แสดงข้อมูลรายการที่ระบุ
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id)) {
    return failure(400, "INVALID_ID", "id ต้องเป็นจำนวนเต็มบวก");
  }

  try {
    const data = getRoomRequest(Number(id));
    if (!data) {
      return failure(404, "NOT_FOUND", `ไม่พบคำร้อง id ${id}`);
    }
    return success("ดึงข้อมูลสำเร็จ", { data });
  } catch (error) {
    return serverError(error);
  }
}
