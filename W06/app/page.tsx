"use client";

import { useState, type FormEvent } from "react";

const EQUIPMENT_OPTIONS = [
  ["projector", "โปรเจกเตอร์"],
  ["microphone", "ไมโครโฟน"],
  ["computer", "คอมพิวเตอร์"],
  ["video_conference", "ระบบประชุมออนไลน์"],
];

export default function RoomRequestForm() {
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [sending, setSending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      ...Object.fromEntries(data),
      attendees: Number(data.get("attendees")),
      equipment: data.getAll("equipment"),
    };

    setSending(true);
    setResult(null);
    try {
      const response = await fetch("/api/room-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await response.json();
      setResult({ ok: response.ok, text: JSON.stringify(json, null, 2) });
      if (response.ok) form.reset();
    } catch {
      setResult({ ok: false, text: "ส่งคำร้องไม่สำเร็จ กรุณาลองใหม่อีกครั้ง" });
    } finally {
      setSending(false);
    }
  }

  return (
    <main>
      <header>
        <p>มหาวิทยาลัย ........................................</p>
        <h1>แบบคำร้องขอใช้ห้อง</h1>
        <p>แบบ ROOM-01</p>
      </header>

      <form onSubmit={handleSubmit}>
        <fieldset>
          <legend>ส่วนที่ 1 ข้อมูลผู้ยื่นคำร้อง</legend>
          <label>
            ประเภทผู้ยื่นคำร้อง
            <select name="requester_type" required defaultValue="student">
              <option value="student">นักศึกษา</option>
              <option value="lecturer">อาจารย์</option>
              <option value="staff">เจ้าหน้าที่</option>
            </select>
          </label>
          <label>
            รหัสนักศึกษา / บุคลากร
            <input name="requester_id" required maxLength={20} />
          </label>
          <label>
            ชื่อ-นามสกุล
            <input name="requester_name" required maxLength={100} />
          </label>
          <label>
            คณะ / หน่วยงาน
            <input name="faculty" required maxLength={100} />
          </label>
          <label>
            อีเมล
            <input name="email" type="email" required maxLength={100} />
          </label>
          <label>
            โทรศัพท์
            <input name="phone" type="tel" required pattern="0[0-9]{8,9}" />
          </label>
        </fieldset>

        <fieldset>
          <legend>ส่วนที่ 2 รายละเอียดการขอใช้ห้อง</legend>
          <label>
            รหัสห้อง
            <input name="room_code" required maxLength={20} />
          </label>
          <label>
            วันที่ขอใช้
            <input name="booking_date" type="date" required />
          </label>
          <label>
            เวลาเริ่ม
            <input name="start_time" type="time" required />
          </label>
          <label>
            เวลาสิ้นสุด
            <input name="end_time" type="time" required />
          </label>
          <label>
            จำนวนผู้เข้าร่วม (คน)
            <input name="attendees" type="number" min={1} max={500} required />
          </label>
          <label>
            วัตถุประสงค์
            <textarea name="purpose" required maxLength={500} rows={3} />
          </label>
          <div className="checks">
            <span>อุปกรณ์ที่ต้องการ</span>
            {EQUIPMENT_OPTIONS.map(([value, label]) => (
              <label key={value}>
                <input type="checkbox" name="equipment" value={value} />
                {label}
              </label>
            ))}
          </div>
        </fieldset>

        <button type="submit" disabled={sending}>
          {sending ? "กำลังส่ง..." : "ยื่นคำร้อง"}
        </button>
      </form>

      {result && (
        <pre className={result.ok ? "ok" : "error"} role="status">
          {result.text}
        </pre>
      )}

      <p>
        <a href="/api/room-requests">ดูคำร้องทั้งหมด (JSON)</a>
      </p>
    </main>
  );
}
