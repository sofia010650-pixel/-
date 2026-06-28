export type CategoryType = "สิ่งแวดล้อม" | "การศึกษา" | "บริจาค-แพ็คของ" | "ศิลปะ-บันเทิง";

export interface Review {
  reviewer: string;
  rating: number;
  comment: string;
}

export interface ActivityLocation {
  province: string;
  district: string;
  specific_place: string;
}

export interface VolunteerActivity {
  id: string;
  activity_name: string;
  category: CategoryType;
  location: ActivityLocation;
  hours_earned: number;
  application_steps: string[];
  skills_required: string[];
  target_faculty: string[];
  summary_thai: string;
  search_tags: string[];
  date: string;
  time_slot: string;
  max_participants: number;
  current_participants: number;
  benefits: string;
  organization: string;
  verified: boolean;
  reviews: Review[];
}

export interface VolunteerProfile {
  name: string;
  studentId?: string;
  schoolOrUni?: string;
  level: number;
  hoursAccumulated: number;
  completedActivities: string[]; // ids
  personalityTrack?: "สิ่งแวดล้อม" | "การศึกษา" | "บริจาค-แพ็คของ" | "ศิลปะ-บันเทิง";
}

export interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: string;
  isJsonExtraction?: boolean;
  extractedJson?: any;
}
