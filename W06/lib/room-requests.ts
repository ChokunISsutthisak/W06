import { getDb } from "@/lib/db";
import type { NewRoomRequest, RoomRequest } from "@/lib/types";

function toRoomRequest(row: Record<string, unknown>): RoomRequest {
  return {
    ...row,
    equipment: JSON.parse(String(row.equipment)),
  } as RoomRequest;
}

export function listRoomRequests(): RoomRequest[] {
  return getDb()
    .prepare("SELECT * FROM room_requests ORDER BY id")
    .all()
    .map((row) => toRoomRequest(row as Record<string, unknown>));
}

export function getRoomRequest(id: number): RoomRequest | null {
  const row = getDb().prepare("SELECT * FROM room_requests WHERE id = ?").get(id);
  return row ? toRoomRequest(row as Record<string, unknown>) : null;
}

/** คืนค่า null เมื่อห้องถูกจองในช่วงเวลาที่ทับซ้อนกันแล้ว */
export function createRoomRequest(input: NewRoomRequest): RoomRequest | null {
  const db = getDb();

  // ล็อกการเขียนไว้ เพื่อให้ "ตรวจซ้อน + บันทึก" เป็นขั้นตอนเดียวกัน
  db.exec("BEGIN IMMEDIATE");
  try {
    const clash = db
      .prepare(
        `SELECT id FROM room_requests
          WHERE room_code = ? AND booking_date = ? AND status <> 'rejected'
            AND start_time < ? AND end_time > ?
          LIMIT 1`,
      )
      .get(input.room_code, input.booking_date, input.end_time, input.start_time);

    let created: RoomRequest | null = null;
    if (!clash) {
      const result = db
        .prepare(
          `INSERT INTO room_requests (
             requester_type, requester_id, requester_name, faculty, email, phone,
             room_code, booking_date, start_time, end_time, attendees, purpose, equipment
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          input.requester_type,
          input.requester_id,
          input.requester_name,
          input.faculty,
          input.email,
          input.phone,
          input.room_code,
          input.booking_date,
          input.start_time,
          input.end_time,
          input.attendees,
          input.purpose,
          JSON.stringify(input.equipment),
        );
      created = getRoomRequest(Number(result.lastInsertRowid));
    }

    db.exec("COMMIT");
    return created;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
