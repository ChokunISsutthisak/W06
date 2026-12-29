export const REQUESTER_TYPES = ["student", "lecturer", "staff"] as const;

export const EQUIPMENT = [
  "projector",
  "microphone",
  "computer",
  "video_conference",
] as const;

export type NewRoomRequest = {
  requester_type: (typeof REQUESTER_TYPES)[number];
  requester_id: string;
  requester_name: string;
  faculty: string;
  email: string;
  phone: string;
  room_code: string;
  booking_date: string;
  start_time: string;
  end_time: string;
  attendees: number;
  purpose: string;
  equipment: string[];
};

export type RoomRequest = NewRoomRequest & {
  id: number;
  status: "pending" | "approved" | "rejected";
  created_at: string;
};
