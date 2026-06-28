import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  Search, 
  MapPin, 
  Clock, 
  Award, 
  BookOpen, 
  CheckCircle2, 
  MessageSquare, 
  ArrowRight, 
  Download, 
  Send, 
  User, 
  Plus, 
  FileText, 
  Share2, 
  Filter,
  Check,
  AlertCircle,
  HelpCircle,
  Undo2,
  Trash2,
  ThumbsUp,
  Briefcase,
  Layers,
  Sparkle,
  GraduationCap
} from "lucide-react";
import { INITIAL_ACTIVITIES, PERSONALITY_QUIZ } from "./data";
import { VolunteerActivity, VolunteerProfile, ChatMessage, CategoryType } from "./types";

export default function App() {
  // Navigation / Portal State
  const [activePortal, setActivePortal] = useState<"volunteer" | "organization">("volunteer");

  // Activities Database (In-Memory State)
  const [activities, setActivities] = useState<VolunteerActivity[]>(INITIAL_ACTIVITIES);
  const [selectedActivityId, setSelectedActivityId] = useState<string>(INITIAL_ACTIVITIES[0].id);

  // Volunteer Profile State
  const [profile, setProfile] = useState<VolunteerProfile>({
    name: "น้องพลอย เรียนดี",
    schoolOrUni: "โรงเรียนเตรียมอุดมศึกษาน้อมเกล้า",
    level: 3,
    hoursAccumulated: 11,
    completedActivities: ["act-03"], // Pre-completed one activity for demonstration
    personalityTrack: undefined
  });
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileNameInput, setProfileNameInput] = useState(profile.name);
  const [profileSchoolInput, setProfileSchoolInput] = useState(profile.schoolOrUni || "");

  // Search & Filters (Volunteer)
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<CategoryType | "ทั้งหมด">("ทั้งหมด");
  const [locationFilter, setLocationFilter] = useState<"ทั้งหมด" | "กรุงเทพฯ" | "ต่างจังหวัด" | "ออนไลน์">("ทั้งหมด");

  // Quiz State
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [quizResult, setQuizResult] = useState<typeof PERSONALITY_QUIZ.options[0] | null>(null);

  // E-Portfolio Modal State
  const [showPortfolioModal, setShowPortfolioModal] = useState(false);

  // Notification Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Chatbot State
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "bot",
      text: "สวัสดีจ้าา น้อง ๆ ยินดีต้อนรับสู่ก้าวจิตอาสา! พี่คือ 'พี่ก้าวอาสา' รุ่นพี่แนะแนวคู่ใจวัยรุ่นนะ 🌳📚✨ น้อง ๆ มีคำถามเรื่องกิจกรรมจิตอาสา สะสมพอร์ต TCAS ค้นหาตัวเอง หรือกำลังหาทำกิจกรรมรูปแบบไหน ถามพี่ก้าวได้เลยจ้า!",
      timestamp: new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })
    }
  ]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  // -----------------------------------------------------------------
  // ORGANIZATION PORTAL STATES
  // -----------------------------------------------------------------
  // Content Creator State (Polisher)
  const [polishInput, setPolishInput] = useState("");
  const [polishedOutput, setPolishedOutput] = useState("");
  const [isPolishing, setIsPolishing] = useState(false);

  // AI Draft Extractor State (/classify)
  const [classifyInput, setClassifyInput] = useState("");
  const [isClassifying, setIsClassifying] = useState(false);
  const [extractedActivity, setExtractedActivity] = useState<any>(null);

  // Manual Activity Draft State (Data Quality Control Checker)
  const [draftActivity, setDraftActivity] = useState({
    activity_name: "",
    category: "สิ่งแวดล้อม" as CategoryType,
    province: "",
    district: "",
    specific_place: "",
    hours_earned: 4,
    max_participants: 20,
    benefits: "",
    organization: "",
    date: "",
    time_slot: "",
    application_steps_raw: "",
    skills_required_raw: "",
    target_faculty_raw: "",
    summary_thai: ""
  });

  // Checklist verification state for Organization Quality Control
  const [qcStatus, setQcStatus] = useState({
    name: false,
    dateTime: false,
    location: false,
    maxParticipants: false,
    benefits: false,
    hours: false,
    steps: false
  });

  // Update QC Checklist dynamically as Draft Activity changes
  useEffect(() => {
    setQcStatus({
      name: draftActivity.activity_name.trim().length > 4,
      dateTime: draftActivity.date.trim().length > 0 && draftActivity.time_slot.trim().length > 0,
      location: draftActivity.province.trim().length > 0 && draftActivity.specific_place.trim().length > 5,
      maxParticipants: draftActivity.max_participants > 0,
      benefits: draftActivity.benefits.trim().length > 5,
      hours: draftActivity.hours_earned > 0,
      steps: draftActivity.application_steps_raw.split("\n").filter(l => l.trim().length > 0).length >= 2
    });
  }, [draftActivity]);

  // Toast trigger helper
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Profile save
  const handleSaveProfile = () => {
    setProfile(prev => ({
      ...prev,
      name: profileNameInput.trim() || prev.name,
      schoolOrUni: profileSchoolInput.trim() || prev.schoolOrUni
    }));
    setIsEditingProfile(false);
    showToast("💾 อัปเดตข้อมูลโปรไฟล์เรียบร้อยแล้ว!");
  };

  // Find the currently selected activity object
  const currentActivity = activities.find(a => a.id === selectedActivityId) || activities[0];

  // -----------------------------------------------------------------
  // SEARCH & FILTER LOGIC
  // -----------------------------------------------------------------
  const filteredActivities = activities.filter(act => {
    // 1. Text Search
    const matchesText = 
      act.activity_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      act.location.province.toLowerCase().includes(searchQuery.toLowerCase()) ||
      act.location.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
      act.location.specific_place.toLowerCase().includes(searchQuery.toLowerCase()) ||
      act.search_tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));

    // 2. Category Filter
    const matchesCategory = selectedCategory === "ทั้งหมด" || act.category === selectedCategory;

    // 3. Location Mode Filter
    let matchesLocationMode = true;
    if (locationFilter === "กรุงเทพฯ") {
      matchesLocationMode = act.location.province.includes("กรุงเทพ");
    } else if (locationFilter === "ต่างจังหวัด") {
      matchesLocationMode = !act.location.province.includes("กรุงเทพ") && !act.location.specific_place.toLowerCase().includes("ออนไลน์");
    } else if (locationFilter === "ออนไลน์") {
      matchesLocationMode = act.location.specific_place.toLowerCase().includes("ออนไลน์") || act.location.province.includes("ออนไลน์");
    }

    return matchesText && matchesCategory && matchesLocationMode;
  });

  // Recommendation logic: if filtered empty, recommend Online/Virtual activities
  const showOnlineRecommendation = filteredActivities.length === 0;
  const onlineActivities = activities.filter(act => 
    act.location.specific_place.toLowerCase().includes("ออนไลน์") || 
    act.location.province.includes("ออนไลน์")
  );

  // -----------------------------------------------------------------
  // VOLUNTEER ACTIONS
  // -----------------------------------------------------------------
  // Apply for an activity
  const handleApplyActivity = (activity: VolunteerActivity) => {
    if (profile.completedActivities.includes(activity.id)) {
      showToast("📝 น้องเคยสมัครและเข้าร่วมกิจกรรมนี้เรียบร้อยแล้วจ้า!");
      return;
    }

    // Update profile: increase hours, add to completed, gain level experience points (1 hour = 100 EXP)
    const newHours = profile.hoursAccumulated + activity.hours_earned;
    // Calculate new level (simple: level up every 10 hours)
    const calculatedLevel = Math.floor(newHours / 10) + 1;
    
    setProfile(prev => ({
      ...prev,
      hoursAccumulated: newHours,
      level: calculatedLevel > prev.level ? calculatedLevel : prev.level,
      completedActivities: [...prev.completedActivities, activity.id]
    }));

    // Update current participants count in activities list
    setActivities(prev => prev.map(a => {
      if (a.id === activity.id) {
        return {
          ...a,
          current_participants: Math.min(a.max_participants, a.current_participants + 1)
        };
      }
      return a;
    }));

    showToast(`🎉 ยินดีด้วยครับ! สมัคร "${activity.activity_name}" สำเร็จ รับ +${activity.hours_earned} ชั่วโมงเรียบร้อย!`);
    
    // Auto add Bot congratulation message
    const botMsg: ChatMessage = {
      id: "apply-" + Date.now(),
      sender: "bot",
      text: `ว้าวว ยินดีด้วยน้าา น้อง ${profile.name}! เก่งมาก ๆ เลยที่สมัครกิจกรรม "${activity.activity_name}" 🎉 ได้ทำความดีแถมสะสมเวลาเพิ่มอีก **${activity.hours_earned} ชั่วโมง** ตอนนี้ชั่วโมงรวมของน้องขยับเป็น **${newHours} ชั่วโมง** แล้วนะ! เข้าไปดูเล่ม E-Portfolio เพื่อเตรียมความพร้อมยื่นพอร์ตได้เลยจ้า! 🌳✨`,
      timestamp: new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })
    };
    setChatMessages(prev => [...prev, botMsg]);
  };

  // Submit Personality Quiz option
  const handleQuizAnswer = (option: typeof PERSONALITY_QUIZ.options[0]) => {
    setQuizResult(option);
    setQuizAnswered(true);
    setProfile(prev => ({
      ...prev,
      personalityTrack: option.track as any
    }));
    
    // Set search filter to match their track category!
    setSelectedCategory(option.track as CategoryType);

    showToast(`🧠 วิเคราะห์เรียบร้อย! คุณคือ ${option.persona}`);

    // Push bot guidance response in chat
    const botMsg: ChatMessage = {
      id: "quiz-" + Date.now(),
      sender: "bot",
      text: `ยินดีต้อนรับเข้าสู่ครอบครัวก้าวจิตอาสานะครับ! จากการสแกนพลังจิตวิทยาสั้น ๆ น้องเหมาะกับ **[${option.persona}]** มากที่สุดเลยจ้า! 🌟\n\n🎯 **คณะที่แนะนำให้นำไปทำพอร์ต:** ${option.faculty_suitability}\n\n💡 พี่ก้าวปรับหมวดหมู่การค้นหาด้านล่างให้เป็นแนว **"${option.track}"** อัตโนมัติแล้วนะ น้อง ๆ สามารถกดเลือกดูงานจิตอาสาที่ใช่ด้านล่างแล้วเริ่มลุยเก็บชั่วโมงกันได้เลยจ้า! 🚀`,
      timestamp: new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })
    };
    setChatMessages(prev => [...prev, botMsg]);
  };

  // Reset personality quiz
  const handleResetQuiz = () => {
    setQuizAnswered(false);
    setQuizResult(null);
  };

  // -----------------------------------------------------------------
  // API CALLS
  // -----------------------------------------------------------------

  // 1. Send Message to Chatbot
  const handleSendMessage = async (textToSend?: string) => {
    const messageText = textToSend || chatInput;
    if (!messageText.trim()) return;

    const userMsg: ChatMessage = {
      id: "msg-" + Date.now(),
      sender: "user",
      text: messageText,
      timestamp: new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })
    };

    setChatMessages(prev => [...prev, userMsg]);
    setChatInput("");
    setIsChatLoading(true);

    try {
      // Check if it's an Organization Portal classify request
      if (activePortal === "organization" && messageText.startsWith("/classify")) {
        // Automatically route to classification
        const response = await fetch("/api/classify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: messageText })
        });
        const data = await response.json();
        
        if (response.ok && !data.error) {
          const botMsg: ChatMessage = {
            id: "bot-" + Date.now(),
            sender: "bot",
            text: `✨ [ระบบก้าวอาสาอัจฉริยะ] สกัดข้อมูล JSON สำเร็จเรียบร้อยแล้วค่ะคุณลูกค้า! ท่านสามารถตรวจสอบโครงสร้างข้อมูลทางแท็บซ้าย และกดยืนยันอัปโหลดขึ้นบอร์ด 'ก้าวจิตอาสา' ได้เลยค่ะ`,
            timestamp: new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" }),
            isJsonExtraction: true,
            extractedJson: data
          };
          setChatMessages(prev => [...prev, botMsg]);
          setExtractedActivity(data);
          // Populate the manual draft with extracted data
          setDraftActivity({
            activity_name: data.activity_name,
            category: data.category,
            province: data.location.province,
            district: data.location.district,
            specific_place: data.location.specific_place,
            hours_earned: data.hours_earned,
            max_participants: 30,
            benefits: "สวัสดิการอาหารกล่องและเกียรติบัตรแท้",
            organization: "หน่วยงานสกัดโดย AI",
            date: "2026-08-30",
            time_slot: "09:00 - 15:00 น.",
            application_steps_raw: data.application_steps.join("\n"),
            skills_required_raw: data.skills_required.join("\n"),
            target_faculty_raw: data.target_faculty.join("\n"),
            summary_thai: data.summary_thai
          });
        } else {
          throw new Error(data.error || "สกัดข้อมูลไม่สำเร็จ");
        }
      } else {
        // Normal conversation chat flow
        const history = [...chatMessages, userMsg].slice(-10); // send last 10 messages for context
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: history,
            portal: activePortal,
            userProfile: activePortal === "volunteer" ? {
              name: profile.name,
              hoursAccumulated: profile.hoursAccumulated,
              personalityTrack: profile.personalityTrack
            } : undefined
          })
        });

        const data = await response.json();
        if (response.ok && data.reply) {
          const botMsg: ChatMessage = {
            id: "bot-" + Date.now(),
            sender: "bot",
            text: data.reply,
            timestamp: new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })
          };
          setChatMessages(prev => [...prev, botMsg]);
        } else {
          throw new Error(data.error || "เซิร์ฟเวอร์ปฏิเสธการเชื่อมต่อ");
        }
      }
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: "error-" + Date.now(),
        sender: "bot",
        text: `⚠️ เกิดข้อผิดพลาดในการส่งข้อมูล: ${err.message || "โปรดลองใหม่อีกครั้งในภายหลัง"}`,
        timestamp: new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })
      };
      setChatMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // 2. Organization: Polish text via AI Polisher
  const handlePolishText = async () => {
    if (!polishInput.trim()) {
      showToast("⚠️ โปรดระบุรายละเอียดกิจกรรมจิตอาสาก่อนกดเรียบเรียงค่ะ");
      return;
    }
    setIsPolishing(true);
    try {
      const response = await fetch("/api/polish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activityDetails: polishInput })
      });
      const data = await response.json();
      if (response.ok && data.polishedText) {
        setPolishedOutput(data.polishedText);
        showToast("✨ เรียบเรียงภาษาใหม่โดนใจวัยรุ่นสำเร็จ!");
      } else {
        throw new Error(data.error || "เกิดข้อผิดพลาดในการประมวลผล");
      }
    } catch (err: any) {
      showToast("❌ ขัดข้อง: " + err.message);
    } finally {
      setIsPolishing(false);
    }
  };

  // 3. Organization: Classify Text with AI JSON Extractor
  const handleClassifyText = async () => {
    if (!classifyInput.trim()) {
      showToast("⚠️ โปรดพิมพ์รายละเอียดกิจกรรมเพื่อนำมาวิเคราะห์ค่ะ");
      return;
    }
    setIsClassifying(true);
    try {
      const response = await fetch("/api/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: classifyInput })
      });
      const data = await response.json();
      if (response.ok && !data.error) {
        setExtractedActivity(data);
        showToast("✅ AI สกัดข้อมูลเชิงโครงสร้างและวิเคราะห์ทักษะเรียบร้อย!");
        // Auto update the Draft state with extracted attributes
        setDraftActivity({
          activity_name: data.activity_name,
          category: data.category as CategoryType,
          province: data.location.province,
          district: data.location.district,
          specific_place: data.location.specific_place,
          hours_earned: data.hours_earned,
          max_participants: 30,
          benefits: "อาหารกลางวัน ของที่ระลึก และเกียรติบัตรอย่างเป็นทางการ",
          organization: "สมาคมเยาวชนก้าวจิตอาสาเพื่อสังคม",
          date: "2026-09-05",
          time_slot: "08:30 - 16:00 น.",
          application_steps_raw: data.application_steps.join("\n"),
          skills_required_raw: data.skills_required.join("\n"),
          target_faculty_raw: data.target_faculty.join("\n"),
          summary_thai: data.summary_thai
        });
      } else {
        throw new Error(data.error || "เกิดข้อผิดพลาดในการจัดแบ่งประเภท");
      }
    } catch (err: any) {
      showToast("❌ ขัดข้อง: " + err.message);
    } finally {
      setIsClassifying(false);
    }
  };

  // 4. Register drafted activity into lists
  const handlePublishActivity = () => {
    // Quality assurance first: warning if major gaps exist
    const missingFields: string[] = [];
    if (!draftActivity.activity_name.trim()) missingFields.push("ชื่อกิจกรรม");
    if (!draftActivity.province.trim()) missingFields.push("จังหวัด");
    if (!draftActivity.specific_place.trim()) missingFields.push("สถานที่จัดงานอย่างละเอียด");
    if (!draftActivity.benefits.trim()) missingFields.push("สวัสดิการ");
    if (!draftActivity.date.trim()) missingFields.push("วันจัดกิจกรรม");
    if (!draftActivity.time_slot.trim()) missingFields.push("ช่วงเวลา");
    
    if (missingFields.length > 0) {
      showToast(`⚠️ ข้อมูลยังไม่สมบูรณ์! ขาด: ${missingFields.join(", ")} โปรดกรอกข้อมูลให้ครบถ้วนเพื่อผลประโยชน์ของน้องอาสา`);
      return;
    }

    const newId = "act-" + (activities.length + 1);
    const newActivity: VolunteerActivity = {
      id: newId,
      activity_name: draftActivity.activity_name,
      category: draftActivity.category,
      location: {
        province: draftActivity.province,
        district: draftActivity.district || "เมือง",
        specific_place: draftActivity.specific_place
      },
      hours_earned: Number(draftActivity.hours_earned) || 4,
      application_steps: draftActivity.application_steps_raw.split("\n").filter(l => l.trim().length > 0),
      skills_required: draftActivity.skills_required_raw.split("\n").filter(l => l.trim().length > 0),
      target_faculty: draftActivity.target_faculty_raw.split("\n").filter(l => l.trim().length > 0),
      summary_thai: draftActivity.summary_thai || `ร่วมแรงร่วมใจทำประโยชน์เพื่อส่วนรวมในหมวด ${draftActivity.category}`,
      search_tags: ["#" + draftActivity.category, "#กิจกรรมใหม่", "#" + draftActivity.province],
      date: draftActivity.date,
      time_slot: draftActivity.time_slot,
      max_participants: Number(draftActivity.max_participants) || 30,
      current_participants: 0,
      benefits: draftActivity.benefits,
      organization: draftActivity.organization || "องค์กรจิตอาสาพัฒนาชุมชน",
      verified: true,
      reviews: []
    };

    setActivities(prev => [newActivity, ...prev]);
    setSelectedActivityId(newId);
    showToast(`🚀 เผยแพร่กิจกรรม "${draftActivity.activity_name}" ขึ้นสู่ระบบเรียบร้อย!`);
    
    // Switch to volunteer portal to see it
    setActivePortal("volunteer");
    
    // Reset draft fields
    setDraftActivity({
      activity_name: "",
      category: "สิ่งแวดล้อม",
      province: "",
      district: "",
      specific_place: "",
      hours_earned: 4,
      max_participants: 20,
      benefits: "",
      organization: "",
      date: "",
      time_slot: "",
      application_steps_raw: "",
      skills_required_raw: "",
      target_faculty_raw: "",
      summary_thai: ""
    });
    setExtractedActivity(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      
      {/* Toast notifications */}
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-700 animate-bounce">
          <Sparkles className="w-5 h-5 text-indigo-400" />
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* HEADER NAVIGATION */}
      <header id="nav-header" className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-extrabold text-2xl font-display shadow-lg shadow-indigo-200">
            ก
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold tracking-tight text-indigo-950 font-display">
              ก้าวจิตอาสา <span className="text-indigo-500 font-normal text-xs ml-1">Good Deed Hub</span>
            </span>
            <span className="text-[10px] text-slate-400 font-medium">ระบบสมองกลอัจฉริยะ (Core AI Engine)</span>
          </div>
        </div>

        {/* Portal Switching Button with elegant aesthetics */}
        <div className="flex items-center gap-4">
          <div className="bg-slate-100 p-1 rounded-2xl flex border border-slate-200">
            <button
              id="switch-volunteer"
              onClick={() => {
                setActivePortal("volunteer");
                setChatMessages([
                  {
                    id: "welcome-vol",
                    sender: "bot",
                    text: `สวัสดีจ้าา น้อง ๆ ยินดีต้อนรับสู่ก้าวจิตอาสา! พี่คือ 'พี่ก้าวอาสา' รุ่นพี่แนะแนวคู่ใจวัยรุ่นนะ 🌳📚✨ มีคำถามเรื่องกิจกรรมจิตอาสา สะสมพอร์ต TCAS ค้นหาตัวเอง หรือกำลังหาทำกิจกรรมรูปแบบไหน ถามพี่ก้าวได้เลยจ้า!`,
                    timestamp: new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })
                  }
                ]);
              }}
              className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all duration-300 ${
                activePortal === "volunteer" 
                  ? "bg-white text-indigo-600 shadow-md shadow-indigo-100/50" 
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              🙋‍♂️ ฝั่งอาสาสมัคร (Volunteer)
            </button>
            <button
              id="switch-org"
              onClick={() => {
                setActivePortal("organization");
                setChatMessages([
                  {
                    id: "welcome-org",
                    sender: "bot",
                    text: `สวัสดีครับคุณลูกค้าและผู้จัดกิจกรรมจิตอาสาทุกท่าน ผมคือ 'ผู้ช่วยผู้จัดการมืออาชีพ' ประจำก้าวจิตอาสา ยินดีต้อนรับครับ 🤝 โทนเสียงจะมีความสุภาพ เป็นทางการ คอยให้ความช่วยเหลือด้านการเรียบเรียงข้อมูล และสกัดเอกสาร JSON\n\nท่านสามารถพิมพ์รายละเอียดงานในแท็บช่วยเหลือด้านขวา หรือระบุคำสั่งขึ้นต้นด้วย \`/classify\` เพื่อให้ผมสกัดข้อมูลให้อัตโนมัติได้ครับ!`,
                    timestamp: new Date().toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })
                  }
                ]);
              }}
              className={`px-4 py-1.5 rounded-xl text-xs font-semibold transition-all duration-300 ${
                activePortal === "organization" 
                  ? "bg-white text-indigo-600 shadow-md shadow-indigo-100/50" 
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              🏢 ฝั่งหน่วยงาน/ผู้จัด (Organization)
            </button>
          </div>

          <div className="w-10 h-10 rounded-full bg-indigo-50 border-2 border-white overflow-hidden flex items-center justify-center text-sm shadow-sm cursor-pointer hover:ring-2 hover:ring-indigo-300 transition-all"
               onClick={() => setIsEditingProfile(!isEditingProfile)}>
            {profile.personalityTrack === "สิ่งแวดล้อม" ? "🌳" : 
             profile.personalityTrack === "การศึกษา" ? "📚" : 
             profile.personalityTrack === "บริจาค-แพ็คของ" ? "📦" : 
             profile.personalityTrack === "ศิลปะ-บันเทิง" ? "🎨" : "👤"}
          </div>
        </div>
      </header>

      {/* PORTAL CONTENT (VOLUNTEER VIEW) */}
      {activePortal === "volunteer" ? (
        <main className="flex-1 p-6 grid grid-cols-12 gap-4 overflow-y-auto max-w-7xl mx-auto w-full">
          
          {/* 1. WELCOME HERO CARD (col-span-8, row-span-2) */}
          <section id="bento-hero" className="col-span-12 lg:col-span-8 bg-gradient-to-br from-indigo-600 to-violet-700 rounded-3xl p-6 text-white relative overflow-hidden shadow-lg shadow-indigo-100 flex flex-col justify-between min-h-[220px]">
            <div className="relative z-10">
              <div className="flex items-center gap-2">
                <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-white">
                  โหมด: พี่ก้าวอาสา รุ่นพี่แนะแนว ✨
                </span>
                {profile.personalityTrack && (
                  <span className="bg-emerald-500/80 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-white">
                    สายใฝ่ดี: {profile.personalityTrack} 🌟
                  </span>
                )}
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold mt-3 font-display tracking-tight leading-tight">
                สวัสดีจ้า น้อง {profile.name}! ชวนมาทําความดีกันนะ
              </h1>
              <p className="mt-1 text-xs text-indigo-100 max-w-lg leading-relaxed">
                น้องกังวลเรื่องสมัครจิตอาสาไม่ทัน หรือหาข้อมูล TCAS ยื่นเข้าคณะในฝันอยู่รึเปล่า? พี่ก้าวแนะแนวคัดงานปลอดภัย การันตีเกียรติบัตรแท้ 100% มาให้แล้วจ้า สะสมชั่วโมงเพิ่มความมั่นใจไปกับเราเลย!
              </p>
            </div>

            {/* LOCATION & CATEGORY SEARCH BAR INTEGRATED */}
            <div className="mt-4 relative z-10 bg-white/10 backdrop-blur-md p-2 rounded-2xl border border-white/20 flex flex-col md:flex-row gap-2">
              <div className="flex-1 flex items-center gap-2 bg-white rounded-xl px-3 py-1.5 text-slate-800">
                <Search className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  placeholder="ค้นหางานตามจังหวัด, เขต, แถว BTS/MRT หรือแฮชแท็ก..."
                  className="bg-transparent border-none text-xs outline-none w-full placeholder-slate-400 font-medium"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery("")} className="text-xs text-slate-400 hover:text-slate-600 font-bold px-1">✕</button>
                )}
              </div>
              
              <div className="flex gap-2 shrink-0 overflow-x-auto">
                <select
                  value={locationFilter}
                  onChange={(e: any) => setLocationFilter(e.target.value)}
                  className="bg-indigo-900/40 text-white border border-indigo-400/30 px-3 py-1.5 rounded-xl text-xs font-bold outline-none cursor-pointer"
                >
                  <option value="ทั้งหมด" className="text-slate-800">📍 ทุกพื้นที่</option>
                  <option value="กรุงเทพฯ" className="text-slate-800">📍 กรุงเทพฯ</option>
                  <option value="ต่างจังหวัด" className="text-slate-800">📍 ต่างจังหวัด</option>
                  <option value="ออนไลน์" className="text-slate-800">💻 ออนไลน์ 100%</option>
                </select>

                <select
                  value={selectedCategory}
                  onChange={(e: any) => setSelectedCategory(e.target.value)}
                  className="bg-indigo-900/40 text-white border border-indigo-400/30 px-3 py-1.5 rounded-xl text-xs font-bold outline-none cursor-pointer"
                >
                  <option value="ทั้งหมด" className="text-slate-800">📂 ทุกหมวดหมู่</option>
                  <option value="สิ่งแวดล้อม" className="text-slate-800">🌳 สิ่งแวดล้อม</option>
                  <option value="การศึกษา" className="text-slate-800">📚 การศึกษา</option>
                  <option value="บริจาค-แพ็คของ" className="text-slate-800">📦 บริจาค-แพ็คของ</option>
                  <option value="ศิลปะ-บันเทิง" className="text-slate-800">🎨 ศิลปะ-บันเทิง</option>
                </select>
              </div>
            </div>

            {/* Decorative background shape */}
            <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-indigo-500/20 rounded-full blur-2xl"></div>
          </section>

          {/* 2. PROGRESS / LEVEL CARD (col-span-4, row-span-2) */}
          <section id="bento-progress" className="col-span-12 md:col-span-6 lg:col-span-4 bg-white rounded-3xl border border-slate-200 p-5 flex flex-col justify-between shadow-sm relative overflow-hidden">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">ระดับจิตสาธารณะ</p>
                {isEditingProfile ? (
                  <div className="mt-1 space-y-2">
                    <input
                      type="text"
                      className="text-sm font-bold border border-slate-300 rounded px-2 py-0.5 w-full outline-indigo-500 text-slate-800"
                      value={profileNameInput}
                      onChange={(e) => setProfileNameInput(e.target.value)}
                      placeholder="ระบุชื่อจริง"
                    />
                    <input
                      type="text"
                      className="text-xs border border-slate-300 rounded px-2 py-0.5 w-full outline-indigo-500 text-slate-800"
                      value={profileSchoolInput}
                      onChange={(e) => setProfileSchoolInput(e.target.value)}
                      placeholder="โรงเรียน / สถาบันศึกษา"
                    />
                    <button 
                      onClick={handleSaveProfile}
                      className="bg-indigo-600 text-white px-2 py-1 rounded text-xs font-bold hover:bg-indigo-700"
                    >
                      บันทึกข้อมูล
                    </button>
                  </div>
                ) : (
                  <>
                    <h3 className="text-lg font-bold text-slate-900 leading-tight">
                      Level {profile.level}: {profile.level >= 4 ? "ผู้พิทักษ์ความดี 🦸" : "ผู้เริ่มต้นแสนดี 🌱"}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5 font-medium flex items-center gap-1">
                      {profile.name}
                      <span className="text-slate-300">•</span>
                      <span className="text-[10px] bg-indigo-50 text-indigo-600 px-1.5 py-0.5 rounded font-bold">{profile.schoolOrUni || "โรงเรียนมัธยมศึกษา"}</span>
                    </p>
                  </>
                )}
              </div>
              <div className="w-10 h-10 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 shrink-0 font-bold text-lg shadow-inner">
                🏆
              </div>
            </div>

            {/* GAMIFICATION LEVEL BAR */}
            <div className="space-y-1.5 mt-3">
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-100">
                <div 
                  className="bg-indigo-600 h-full rounded-full transition-all duration-500" 
                  style={{ width: `${Math.min(100, ((profile.hoursAccumulated % 10) / 10) * 100)}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[10px] font-bold text-slate-400">
                <span>{(profile.hoursAccumulated % 10) * 100} / 1000 EXP</span>
                <span>{1000 - ((profile.hoursAccumulated % 10) * 100)} EXP ถึงเลเวลถัดไป</span>
              </div>
            </div>

            {/* METRIC BOXES */}
            <div className="grid grid-cols-2 gap-2 mt-4">
              <div className="bg-slate-50 rounded-2xl p-2.5 text-center border border-slate-100">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">ชั่วโมงสะสมรวม</p>
                <p className="text-lg font-extrabold text-indigo-600 mt-0.5 font-mono">{profile.hoursAccumulated} ชม.</p>
              </div>
              <div className="bg-slate-50 rounded-2xl p-2.5 text-center border border-slate-100">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">ใบเกียรติบัตร</p>
                <p className="text-lg font-extrabold text-emerald-600 mt-0.5 font-mono">{profile.completedActivities.length} ใบ</p>
              </div>
            </div>

            <div className="mt-3 flex justify-end">
              <button
                onClick={() => setIsEditingProfile(!isEditingProfile)}
                className="text-[10px] font-bold text-indigo-600 hover:underline"
              >
                {isEditingProfile ? "ยกเลิก" : "✏️ แก้ไขชื่อ/สถาบันสําหรับเกียรติบัตร"}
              </button>
            </div>
          </section>

          {/* 3. FEATURED ACTIVITY DETAILS CARD (col-span-4, row-span-4) */}
          <section id="bento-featured-details" className="col-span-12 lg:col-span-4 lg:row-span-2 bg-white rounded-3xl border border-slate-200 overflow-hidden flex flex-col shadow-sm">
            <div className="h-36 bg-slate-100 relative shrink-0">
              {/* Category-specific banner background */}
              <div className={`absolute inset-0 opacity-80 bg-gradient-to-br ${
                currentActivity.category === "สิ่งแวดล้อม" ? "from-emerald-600 to-teal-800" :
                currentActivity.category === "การศึกษา" ? "from-sky-500 to-indigo-700" :
                currentActivity.category === "บริจาค-แพ็คของ" ? "from-amber-500 to-orange-700" :
                "from-pink-500 to-rose-700"
              }`}></div>
              
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
              
              <div className="absolute top-3 left-3 flex gap-1.5">
                <span className="bg-white/90 text-slate-800 px-2.5 py-0.5 rounded-full text-[10px] font-bold shadow-sm">
                  {currentActivity.category}
                </span>
                {currentActivity.verified && (
                  <span className="bg-emerald-500 text-white px-2 py-0.5 rounded-full text-[9px] font-bold flex items-center gap-0.5 shadow-sm">
                    <CheckCircle2 className="w-3 h-3 fill-white text-emerald-500" /> ตรวจสอบแล้ว (Verified)
                  </span>
                )}
              </div>

              <div className="absolute bottom-3 left-3 right-3 text-white">
                <p className="text-[10px] text-white/80 font-semibold tracking-wider uppercase truncate">{currentActivity.organization}</p>
                <h4 className="text-sm font-bold leading-tight mt-0.5 line-clamp-2">{currentActivity.activity_name}</h4>
              </div>
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between overflow-y-auto">
              <div className="space-y-3">
                {/* Location and hour info */}
                <div className="flex flex-col gap-1 bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-xs">
                  <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                    <span className="truncate">{currentActivity.location.province} • {currentActivity.location.district}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 pl-5 leading-tight">{currentActivity.location.specific_place}</p>
                  
                  <div className="flex justify-between items-center mt-2 pt-1.5 border-t border-slate-100">
                    <span className="text-slate-500 text-[10px] flex items-center gap-1"><Clock className="w-3 h-3" /> เวลาสะสม:</span>
                    <span className="text-xs font-extrabold text-indigo-600 font-mono">{currentActivity.hours_earned} ชั่วโมงจิตอาสา</span>
                  </div>
                </div>

                {/* STEPS FOR REGISTRATION (1-2-3) */}
                <div className="space-y-1.5">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                    🎯 ขั้นตอนการเข้าร่วมแบบ Step-by-Step
                  </p>
                  <div className="space-y-1 bg-indigo-50/50 p-2.5 rounded-xl border border-indigo-100/50">
                    {currentActivity.application_steps.map((step, idx) => (
                      <div key={idx} className="flex gap-2 items-start text-[11px]">
                        <span className="w-4 h-4 shrink-0 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-[9px] mt-0.5">
                          {idx + 1}
                        </span>
                        <p className="text-slate-700 leading-tight">{step}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Portfolio Relevance */}
                <div className="space-y-1 text-xs">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">💼 คณะที่สามารถนำผลงานไปใส่พอร์ตได้ดี</p>
                  <div className="flex flex-wrap gap-1">
                    {currentActivity.target_faculty.map((faculty, fIdx) => (
                      <span key={fIdx} className="bg-indigo-50 text-indigo-700 text-[9px] font-semibold px-2 py-0.5 rounded">
                        🎓 {faculty}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Reviews from Seniors */}
                {currentActivity.reviews && currentActivity.reviews.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">⭐ ความเห็นจากรุ่นพี่ปีก่อน</p>
                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 space-y-1">
                      {currentActivity.reviews.map((rev, rIdx) => (
                        <div key={rIdx} className="text-[10px] border-b border-slate-100 last:border-b-0 pb-1 last:pb-0">
                          <div className="flex justify-between font-bold text-slate-700">
                            <span>👤 {rev.reviewer}</span>
                            <span className="text-amber-500 font-mono">⭐ {rev.rating}</span>
                          </div>
                          <p className="text-slate-500 italic mt-0.5">"{rev.comment}"</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* ACTION BUTTON */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-3">
                <div className="text-xs text-slate-500">
                  <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider">โควตารับสมัคร</p>
                  <span className="font-mono font-bold text-slate-800">
                    {currentActivity.current_participants}
                  </span>
                  /{currentActivity.max_participants} คน
                </div>
                
                <button
                  id={`apply-button-${currentActivity.id}`}
                  onClick={() => handleApplyActivity(currentActivity)}
                  disabled={profile.completedActivities.includes(currentActivity.id) || currentActivity.current_participants >= currentActivity.max_participants}
                  className={`flex-1 text-xs py-2.5 rounded-xl font-bold transition-all duration-300 shadow-md ${
                    profile.completedActivities.includes(currentActivity.id)
                      ? "bg-emerald-100 text-emerald-700 border border-emerald-200 cursor-default shadow-none"
                      : currentActivity.current_participants >= currentActivity.max_participants
                      ? "bg-slate-200 text-slate-500 cursor-not-allowed shadow-none"
                      : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-100"
                  }`}
                >
                  {profile.completedActivities.includes(currentActivity.id) 
                    ? "✓ สมัครเข้าร่วมแล้ว" 
                    : currentActivity.current_participants >= currentActivity.max_participants
                    ? "❌ โควตาเต็มแล้ว"
                    : "สมัครเข้าร่วมกิจกรรมทันที! 🚀"}
                </button>
              </div>
            </div>
          </section>

          {/* 4. PERSONALITY QUIZ CARD (col-span-4, row-span-2) */}
          <section id="bento-quiz" className="col-span-12 md:col-span-6 lg:col-span-4 bg-amber-50 rounded-3xl border border-amber-100 p-5 flex flex-col justify-between shadow-sm relative overflow-hidden">
            <div>
              <div className="flex justify-between items-center mb-1">
                <h3 className="text-md font-extrabold text-amber-900 font-display flex items-center gap-1">
                  ค้นหาตัวเอง (Personality Matcher) 🧠
                </h3>
                <span className="bg-amber-100 text-amber-800 text-[8px] font-bold px-1.5 py-0.5 rounded uppercase">จิตวิทยา</span>
              </div>
              <p className="text-amber-800 text-xs leading-relaxed mt-0.5">
                ค้นพบตัวตนอาสาที่ใช่! ทำควิซสั้น ๆ 1 ข้อเพื่อวิเคราะห์ว่าคุณสอดคล้องกับจิตอาสาสายไหน คณะอะไรที่เหมาะสมที่สุดในการวางแผนทำแฟ้มผลงานยื่นมหาวิทยาลัย
              </p>
              
              {!quizAnswered ? (
                <div className="mt-3 bg-white/70 backdrop-blur-sm p-3 rounded-2xl border border-amber-200/50">
                  <p className="text-[11px] font-bold text-amber-950 mb-2">💡 คำถาม: {PERSONALITY_QUIZ.question}</p>
                  <div className="space-y-1.5">
                    {PERSONALITY_QUIZ.options.map((opt) => (
                      <button
                        key={opt.id}
                        id={`quiz-option-${opt.id}`}
                        onClick={() => handleQuizAnswer(opt)}
                        className="w-full text-left bg-white hover:bg-amber-100 border border-amber-200 p-2 rounded-xl text-[10px] font-medium text-slate-800 transition-colors duration-200 leading-tight"
                      >
                        {opt.text}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mt-3 bg-white p-3 rounded-2xl border border-emerald-100 shadow-inner">
                  <div className="flex items-center gap-2 text-emerald-800">
                    <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="text-xs font-bold">วิเคราะห์ผลลัพธ์สำเร็จแล้ว!</span>
                  </div>
                  <div className="mt-2 text-slate-800">
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">สายที่เหมาะสม:</p>
                    <p className="text-xs font-bold text-indigo-700">{quizResult?.persona}</p>
                    
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider mt-1.5">เหมาะสำหรับยื่นคณะ:</p>
                    <p className="text-xs font-bold text-emerald-700">{quizResult?.faculty_suitability}</p>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button
                      onClick={() => handleResetQuiz()}
                      className="flex-1 bg-amber-100 hover:bg-amber-200 text-amber-950 text-[10px] py-1 rounded font-bold transition-all"
                    >
                      🔄 ทำควิซใหม่อีกครั้ง
                    </button>
                    <button
                      onClick={() => {
                        setSelectedCategory(quizResult?.track as CategoryType);
                        showToast(`🔍 คัดกรองกิจกรรมกลุ่ม "${quizResult?.track}" ให้แล้วจ้า!`);
                      }}
                      className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] py-1 rounded font-bold transition-all"
                    >
                      🔎 ค้นหากิจกรรมสายนี้
                    </button>
                  </div>
                </div>
              )}
            </div>
            
            {!quizAnswered && (
              <div className="text-[9px] text-amber-700 italic mt-2 text-center">
                * ใช้ระยะเวลาทำควิซเพียง 30 วินาที เท่านั้น
              </div>
            )}
          </section>

          {/* 5. E-PORTFOLIO GENERATOR CARD (col-span-4, row-span-2) */}
          <section id="bento-portfolio" className="col-span-12 md:col-span-6 lg:col-span-4 bg-slate-900 rounded-3xl p-5 text-white flex flex-col justify-between shadow-sm relative overflow-hidden">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/10 rounded-2xl flex items-center justify-center text-xl shrink-0 shadow-inner">
                📄
              </div>
              <div>
                <span className="bg-indigo-500 text-[8px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-wider">TCAS / Resume</span>
                <h3 className="text-sm font-extrabold font-display mt-0.5">E-Portfolio Generator</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">ออกรายงานเวลาสะสมและรูปภาพเพื่อแนบสมัครสอบ</p>
              </div>
            </div>

            <div className="my-3 space-y-2">
              <div className="flex items-center justify-between text-xs border-b border-white/10 pb-1.5">
                <span className="text-slate-400">ชั่วโมงสะสมได้รับการเซ็นรับรอง</span>
                <span className="font-mono font-bold text-indigo-400">{profile.hoursAccumulated} ชม.</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">กิจกรรมที่ตรวจสอบผ่านการรับรอง</span>
                <span className="font-mono font-bold text-emerald-400">{profile.completedActivities.length} โครงการ</span>
              </div>
            </div>

            <button
              id="generate-portfolio-btn"
              onClick={() => setShowPortfolioModal(true)}
              className="w-full bg-white hover:bg-slate-100 text-slate-900 py-2.5 rounded-2xl font-bold text-xs transition-colors duration-300 flex items-center justify-center gap-1.5 shadow-lg"
            >
              <Download className="w-4 h-4 shrink-0 text-indigo-600" />
              เปิดและพิมพ์ E-Portfolio (PDF)
            </button>

            {/* Background absolute graphic */}
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/5 rounded-full blur-xl"></div>
          </section>

          {/* 6. BOTTOM ACTIVITY TICKER/LIST (col-span-8, row-span-2) */}
          <section id="bento-ticker" className="col-span-12 lg:col-span-8 bg-indigo-50 border border-indigo-100 rounded-3xl p-5 shadow-sm flex flex-col">
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-xs font-bold text-indigo-950 flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                </span>
                กิจกรรมจิตอาสาทั้งหมด ({filteredActivities.length} งานที่ตรงเงื่อนไข)
              </h4>
              <div className="flex gap-1">
                {selectedCategory !== "ทั้งหมด" && (
                  <button
                    onClick={() => {
                      setSelectedCategory("ทั้งหมด");
                      showToast("📂 แสดงกิจกรรมทุกหมวดหมู่");
                    }}
                    className="text-[9px] bg-indigo-200 text-indigo-800 px-2 py-0.5 rounded-full font-bold hover:bg-indigo-300 transition-all"
                  >
                    ล้างหมวดหมู่ ✕
                  </button>
                )}
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="text-[9px] bg-indigo-200 text-indigo-800 px-2 py-0.5 rounded-full font-bold hover:bg-indigo-300 transition-all"
                  >
                    ล้างค้นหา ✕
                  </button>
                )}
              </div>
            </div>

            {/* List scroll container */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[175px] overflow-y-auto pr-1">
              {filteredActivities.map((act) => (
                <div
                  key={act.id}
                  id={`activity-card-${act.id}`}
                  onClick={() => setSelectedActivityId(act.id)}
                  className={`p-3 rounded-2xl flex items-center gap-3 border transition-all cursor-pointer ${
                    selectedActivityId === act.id
                      ? "bg-white border-indigo-400 shadow-md ring-2 ring-indigo-200"
                      : "bg-white hover:bg-indigo-100/30 border-indigo-100"
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${
                    act.category === "สิ่งแวดล้อม" ? "bg-emerald-100 text-emerald-800" :
                    act.category === "การศึกษา" ? "bg-sky-100 text-sky-800" :
                    act.category === "บริจาค-แพ็คของ" ? "bg-amber-100 text-amber-800" :
                    "bg-pink-100 text-pink-800"
                  }`}>
                    {act.category === "สิ่งแวดล้อม" ? "🌳" : 
                     act.category === "การศึกษา" ? "📚" : 
                     act.category === "บริจาค-แพ็คของ" ? "📦" : "🎨"}
                  </div>
                  <div className="overflow-hidden flex-1">
                    <div className="flex justify-between items-start gap-1">
                      <p className="text-[11px] font-extrabold text-slate-800 truncate leading-tight">{act.activity_name}</p>
                      <span className="text-[9px] bg-indigo-50 text-indigo-600 px-1.5 rounded font-mono font-extrabold shrink-0">+{act.hours_earned}ชม</span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1 truncate">
                      📍 {act.location.province} • {act.location.district}
                    </p>
                    <p className="text-[9px] text-slate-500 italic truncate mt-0.5">"{act.summary_thai}"</p>
                  </div>
                </div>
              ))}

              {/* EMPTY STATE */}
              {filteredActivities.length === 0 && (
                <div className="col-span-2 py-4 flex flex-col items-center justify-center text-center">
                  <AlertCircle className="w-8 h-8 text-slate-300" />
                  <p className="text-xs font-bold text-slate-700 mt-1">อุ๊ย! ไม่พบกิจกรรมที่ตรงกับคำค้นหาของน้องเลย</p>
                  <p className="text-[10px] text-slate-400">แต่ไม่ต้องห่วงนะ พี่ก้าวอาสาขอเสนอทางเลือกทดแทนด้านล่างจ้า!</p>
                </div>
              )}
            </div>

            {/* RECOMMENDATION BLOCK (ONLY SHOWN IF SEARCH EMPTY) */}
            {showOnlineRecommendation && (
              <div className="mt-2.5 border-t border-indigo-100 pt-2.5">
                <p className="text-[10px] font-bold text-indigo-800 mb-1.5 flex items-center gap-1">
                  💻 กิจกรรมออนไลน์ (Virtual) ยอดฮิตที่สมัครง่ายและทำจากที่บ้านได้เลย:
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {onlineActivities.slice(0, 2).map(act => (
                    <div
                      key={act.id}
                      onClick={() => {
                        setSelectedActivityId(act.id);
                        showToast(`💡 เลือกกิจกรรมออนไลน์มาแนะนำให้แล้วจ้า!`);
                      }}
                      className="bg-white/80 p-2 rounded-xl border border-indigo-200/50 flex justify-between items-center text-[10px] cursor-pointer hover:bg-indigo-100"
                    >
                      <span className="font-semibold text-slate-700 truncate mr-2">🌟 {act.activity_name}</span>
                      <span className="text-indigo-600 font-bold shrink-0">+{act.hours_earned} ชม.</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

        </main>
      ) : (
        // -----------------------------------------------------------------
        // ORGANIZATION PORTAL VIEW
        // -----------------------------------------------------------------
        <main className="flex-1 p-6 grid grid-cols-12 gap-4 overflow-y-auto max-w-7xl mx-auto w-full">
          
          {/* 1. HERO HEADER (col-span-12) */}
          <section id="org-hero" className="col-span-12 bg-gradient-to-br from-indigo-800 to-slate-900 rounded-3xl p-6 text-white relative overflow-hidden shadow-lg shadow-indigo-900/20 flex flex-col justify-between min-h-[140px]">
            <div className="relative z-10">
              <span className="bg-indigo-500/30 border border-indigo-400/30 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-indigo-100">
                โหมด: ผู้ช่วยผู้จัดการมืออาชีพ (Organization Hub) 🤝
              </span>
              <h1 className="text-2xl font-extrabold mt-3 font-display tracking-tight leading-tight">
                ยินดีต้อนรับผู้แทนจากสถาบันและมูลนิธิทุกท่าน
              </h1>
              <p className="mt-1 text-xs text-slate-300 max-w-2xl leading-relaxed">
                ระบบก้าวอาสาช่วยให้ท่านสามารถเปิดรับเด็ก ๆ อาสาสมัครได้อย่างรวดเร็ว ถูกต้อง และมีมาตรฐาน พร้อมระบบตรวจความสมบูรณ์ข้อมูลและเรียบเรียงโพสต์ด้วยระบบ AI สมองกลคัดกรองเพื่อวัยรุ่น
              </p>
            </div>
          </section>

          {/* 2. DRAFT & QUALITY CONTROL FORM (col-span-7) */}
          <section id="org-form" className="col-span-12 lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2">
              <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-indigo-600" /> กรอกและตั้งค่ากิจกรรมเพื่อลงประกาศบอร์ด
              </h3>
              <span className="text-[10px] text-slate-400 font-medium">กรอกครบทุกข้อเพื่ออนุมัติรับตรา Verified ✔️</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {/* Activity name */}
              <div className="col-span-2">
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">ชื่อกิจกรรม (ดึงดูดใจวัยรุ่น)*</label>
                <input
                  type="text"
                  placeholder="เช่น อาสาติววิทย์แสนสนุกพาน้องทดลองประดิษฐ์สมุดแฮนด์เมด"
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-xl focus:outline-indigo-500 text-slate-800 font-semibold"
                  value={draftActivity.activity_name}
                  onChange={(e) => setDraftActivity(prev => ({ ...prev, activity_name: e.target.value }))}
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">หมวดหมู่กิจกรรม*</label>
                <select
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-xl focus:outline-indigo-500 text-slate-800"
                  value={draftActivity.category}
                  onChange={(e) => setDraftActivity(prev => ({ ...prev, category: e.target.value as CategoryType }))}
                >
                  <option value="สิ่งแวดล้อม">🌳 สิ่งแวดล้อม</option>
                  <option value="การศึกษา">📚 การศึกษา</option>
                  <option value="บริจาค-แพ็คของ">📦 บริจาค-แพ็คของ</option>
                  <option value="ศิลปะ-บันเทิง">🎨 ศิลปะ-บันเทิง</option>
                </select>
              </div>

              {/* Hours earned */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">ชั่วโมงจิตอาสาที่ได้รับจริง*</label>
                <input
                  type="number"
                  min="1"
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-xl focus:outline-indigo-500 text-slate-800 font-mono font-bold"
                  value={draftActivity.hours_earned}
                  onChange={(e) => setDraftActivity(prev => ({ ...prev, hours_earned: Number(e.target.value) }))}
                />
              </div>

              {/* Province */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">จังหวัด*</label>
                <input
                  type="text"
                  placeholder="เช่น กรุงเทพมหานคร หรือ ออนไลน์"
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-xl focus:outline-indigo-500 text-slate-800"
                  value={draftActivity.province}
                  onChange={(e) => setDraftActivity(prev => ({ ...prev, province: e.target.value }))}
                />
              </div>

              {/* District */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">เขต/อำเภอ</label>
                <input
                  type="text"
                  placeholder="เช่น ปทุมวัน หรือออนไลน์"
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-xl focus:outline-indigo-500 text-slate-800"
                  value={draftActivity.district}
                  onChange={(e) => setDraftActivity(prev => ({ ...prev, district: e.target.value }))}
                />
              </div>

              {/* Specific place */}
              <div className="col-span-2">
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">สถานที่จัดงานพิกัดที่ชัดเจน (หรือพิมพ์คำว่า ออนไลน์)*</label>
                <input
                  type="text"
                  placeholder="เช่น คลังอาหาร ซอยพระราม 4 ข้างวัดหัวลำโพง ใกล้ MRT สามย่าน"
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-xl focus:outline-indigo-500 text-slate-800"
                  value={draftActivity.specific_place}
                  onChange={(e) => setDraftActivity(prev => ({ ...prev, specific_place: e.target.value }))}
                />
              </div>

              {/* Date & Time Slot */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">วันจัดกิจกรรม (Date)*</label>
                <input
                  type="date"
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-xl focus:outline-indigo-500 text-slate-800"
                  value={draftActivity.date}
                  onChange={(e) => setDraftActivity(prev => ({ ...prev, date: e.target.value }))}
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">เวลา (เช่น 09:00 - 15:00 น.)*</label>
                <input
                  type="text"
                  placeholder="09:00 - 16:30 น."
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-xl focus:outline-indigo-500 text-slate-800"
                  value={draftActivity.time_slot}
                  onChange={(e) => setDraftActivity(prev => ({ ...prev, time_slot: e.target.value }))}
                />
              </div>

              {/* Max participants */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">จำนวนที่รับ (จำนวนคน)*</label>
                <input
                  type="number"
                  min="1"
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-xl focus:outline-indigo-500 text-slate-800 font-mono"
                  value={draftActivity.max_participants}
                  onChange={(e) => setDraftActivity(prev => ({ ...prev, max_participants: Number(e.target.value) }))}
                />
              </div>

              {/* Organization and benefits */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">สวัสดิการที่จะได้รับ*</label>
                <input
                  type="text"
                  placeholder="เช่น อาหารกลางวันฟรี 1 มื้อ, เกียรติบัตรแท้, เสื้อยืด"
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-xl focus:outline-indigo-500 text-slate-800"
                  value={draftActivity.benefits}
                  onChange={(e) => setDraftActivity(prev => ({ ...prev, benefits: e.target.value }))}
                />
              </div>

              <div className="col-span-2">
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">ชื่อหน่วยงาน/องค์กรที่เปิดรับสิทธิ์*</label>
                <input
                  type="text"
                  placeholder="เช่น มูลนิธิกระจกเงา หรือ คณะสังคมศาสตร์ มหาวิทยาลัยธรรมศาสตร์"
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-xl focus:outline-indigo-500 text-slate-800"
                  value={draftActivity.organization}
                  onChange={(e) => setDraftActivity(prev => ({ ...prev, organization: e.target.value }))}
                />
              </div>

              {/* Steps (Raw input split by line) */}
              <div className="col-span-2">
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">ขั้นตอนการสมัคร (กรอกหนึ่งขั้นต่อบรรทัด)*</label>
                <textarea
                  rows={3}
                  placeholder="กดสมัครในระบบก้าวจิตอาสาเพื่อจองที่นั่ง&#10;แอดไลน์กลุ่มประสานงานเดินทาง&#10;ลงพื้นที่ทำกิจกรรมพร้อมกันและเซ็นรับชั่วโมงสะสม"
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-xl focus:outline-indigo-500 text-slate-800"
                  value={draftActivity.application_steps_raw}
                  onChange={(e) => setDraftActivity(prev => ({ ...prev, application_steps_raw: e.target.value }))}
                />
              </div>

              {/* Skills required */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">ทักษะที่เกี่ยวข้อง (กรอกหนึ่งขั้นต่อบรรทัด)</label>
                <textarea
                  rows={2}
                  placeholder="ใจรักการเรียนรู้&#10;การพูดสื่อสารภาษาอังกฤษ"
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-xl focus:outline-indigo-500 text-slate-800"
                  value={draftActivity.skills_required_raw}
                  onChange={(e) => setDraftActivity(prev => ({ ...prev, skills_required_raw: e.target.value }))}
                />
              </div>

              {/* Target Faculty */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">คณะที่เหมาะสมนำไปใส่พอร์ต (กรอกหนึ่งขั้นต่อบรรทัด)</label>
                <textarea
                  rows={2}
                  placeholder="คณะครุศาสตร์&#10;คณะจิตวิทยา"
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-xl focus:outline-indigo-500 text-slate-800"
                  value={draftActivity.target_faculty_raw}
                  onChange={(e) => setDraftActivity(prev => ({ ...prev, target_faculty_raw: e.target.value }))}
                />
              </div>

              {/* Summary Thai */}
              <div className="col-span-2">
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">คำสรุปย่อภาษาไทยสั้น ๆ (ไม่เกิน 2 บรรทัด)</label>
                <input
                  type="text"
                  placeholder="เปลี่ยนวันหยุดแสนเบื่อหน่ายให้เป็นชั่วโมงทำดี ร่วมปลูกป่าเรียนรู้ระบบนิเวศกับพี่สตาฟ"
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-xl focus:outline-indigo-500 text-slate-800"
                  value={draftActivity.summary_thai}
                  onChange={(e) => setDraftActivity(prev => ({ ...prev, summary_thai: e.target.value }))}
                />
              </div>
            </div>

            {/* PUBLISH SUBMIT ACTION */}
            <div className="pt-3 border-t border-slate-100 flex gap-3">
              <button
                type="button"
                onClick={handlePublishActivity}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-3 rounded-2xl transition-all shadow-md shadow-indigo-100"
              >
                🚀 ยืนยันข้อมูลและเผยแพร่ขึ้นหน้าเว็บบอร์ดก้าวจิตอาสา!
              </button>
            </div>
          </section>

          {/* 3. QUALITY ASSURANCE CHECKLIST & AI TOOLS (col-span-5) */}
          <section id="org-tools" className="col-span-12 lg:col-span-5 space-y-4 flex flex-col justify-between">
            
            {/* QUALITY CONTROL CHECKLIST (Data Quality Control & Guideline Check) */}
            <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest flex items-center gap-1">
                  🔍 ตรวจความสมบูรณ์ข้อมูลก่อนอนุมัติ (Data Quality Control)
                </h3>
                <span className="text-[9px] bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded-full font-bold">บังคับ 7 รายการ</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                ระบบก้าวอาสาตรวจสอบเนื้อหาเพื่อผลประโยชน์ของอาสาสมัคร โปรดระบุข้อมูลสำคัญให้ครบถ้วนก่อนปล่อยงาน
              </p>

              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-600 flex items-center gap-1.5">
                    {qcStatus.name ? "🟢" : "🔴"} 1. ชื่อกิจกรรมที่กระชับ/ดึงดูดใจวัยรุ่น
                  </span>
                  <span className="font-bold text-[10px]">{qcStatus.name ? "ระบุแล้ว" : "ต้องการข้อมูลเพิ่ม"}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-600 flex items-center gap-1.5">
                    {qcStatus.dateTime ? "🟢" : "🔴"} 2. ระบุวันเวลาที่ชัดเจนแน่นอน
                  </span>
                  <span className="font-bold text-[10px]">{qcStatus.dateTime ? "ระบุแล้ว" : "ต้องการข้อมูลเพิ่ม"}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-600 flex items-center gap-1.5">
                    {qcStatus.location ? "🟢" : "🔴"} 3. สถานที่จัดงานพิกัดที่ชัดเจน (หรือ ออนไลน์)
                  </span>
                  <span className="font-bold text-[10px]">{qcStatus.location ? "ระบุแล้ว" : "ต้องการข้อมูลเพิ่ม"}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-600 flex items-center gap-1.5">
                    {qcStatus.maxParticipants ? "🟢" : "🔴"} 4. จำนวนโควตาอาสาสมัครที่จะรับเข้า
                  </span>
                  <span className="font-bold text-[10px]">{qcStatus.maxParticipants ? "ระบุแล้ว" : "ต้องการข้อมูลเพิ่ม"}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-600 flex items-center gap-1.5">
                    {qcStatus.benefits ? "🟢" : "🔴"} 5. สวัสดิการและเอกสารสิทธิ์ผู้เข้าร่วม
                  </span>
                  <span className="font-bold text-[10px]">{qcStatus.benefits ? "ระบุแล้ว" : "ต้องการข้อมูลเพิ่ม"}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-600 flex items-center gap-1.5">
                    {qcStatus.hours ? "🟢" : "🔴"} 6. จำนวนชั่วโมงรับรองจิตอาสา
                  </span>
                  <span className="font-bold text-[10px]">{qcStatus.hours ? "ระบุแล้ว" : "ต้องการข้อมูลเพิ่ม"}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-600 flex items-center gap-1.5">
                    {qcStatus.steps ? "🟢" : "🔴"} 7. สรุปขั้นตอนสมัครและประสานงาน (ขั้นต่ำ 2 ขั้นตอน)
                  </span>
                  <span className="font-bold text-[10px]">{qcStatus.steps ? "ระบุแล้ว" : "ต้องการข้อมูลเพิ่ม"}</span>
                </div>
              </div>

              {Object.values(qcStatus).every(v => v) ? (
                <div className="mt-3 bg-emerald-50 text-emerald-800 p-2.5 rounded-xl text-[10px] font-bold flex items-center gap-2 border border-emerald-100">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0" /> ข้อมูลครบถ้วนผ่านเกณฑ์ความชัวร์ 100%! ยื่นตรวจพร้อมประทับตรา Verified แท้ในบอร์ด
                </div>
              ) : (
                <div className="mt-3 bg-amber-50 text-amber-950 p-2.5 rounded-xl text-[10px] font-bold flex items-center gap-2 border border-amber-100">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" /> กรุณาใส่ข้อมูลเพิ่มเติมตามจุดสีแดง เพื่อให้อาสาสมัครพิจารณาและจองสิทธิ์ได้ชัวร์
                </div>
              )}
            </div>

            {/* AI SYSTEM 1: CONTENT CREATOR POLISHER (ระบบช่วยร่างและปรับสำนวน) */}
            <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest flex items-center gap-1">
                  ✍️ AI ปรับแต่งและขัดเกลาสำนวนสำหรับวัยรุ่น
                </h3>
                <span className="text-[8px] bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded font-bold">Content Creator</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                ส่งร่างประกาศงานที่เป็นทางการและเคร่งขรึม เพื่อให้สมองกลปรับแต่งใหม่ให้สนุก มีสีสัน และดึงดูดเด็กวัยรุ่นมาสมัครเพิ่มขึ้น
              </p>

              <div className="space-y-2">
                <textarea
                  rows={2}
                  placeholder="วางคำประกาศที่เป็นทางการยาว ๆ ที่นี่..."
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-xl focus:outline-indigo-500 text-slate-800"
                  value={polishInput}
                  onChange={(e) => setPolishInput(e.target.value)}
                />
                
                <button
                  onClick={handlePolishText}
                  disabled={isPolishing}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2 rounded-xl transition-all disabled:bg-slate-300"
                >
                  {isPolishing ? "⏳ กำลังปรับสำนวนให้เจ๋ง..." : "✨ แปลงภาษาให้วัยรุ่นกดสมัครด่วน!"}
                </button>

                {polishedOutput && (
                  <div className="mt-2.5 bg-indigo-50 border border-indigo-100 p-3 rounded-2xl">
                    <p className="text-[9px] font-bold text-indigo-800 uppercase tracking-wider mb-1">ผลลัพธ์จากสมองกล AI:</p>
                    <p className="text-xs text-slate-800 whitespace-pre-wrap leading-relaxed font-medium">{polishedOutput}</p>
                    <button
                      onClick={() => {
                        setDraftActivity(prev => ({
                          ...prev,
                          summary_thai: polishedOutput.substring(0, 100),
                          activity_name: polishedOutput.split("\n")[0]?.replace(/[#✨🎉]/g, "")?.trim() || prev.activity_name
                        }));
                        showToast("📋 โคลนข้อความลงในแบบฟอร์มแล้ว!");
                      }}
                      className="mt-2 text-[10px] text-indigo-600 font-bold hover:underline"
                    >
                      💡 คัดลอกไปใช้ในแบบฟอร์มด้านซ้าย
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* AI SYSTEM 2: JSON EXTRACTOR & CLASSIFIER (/classify) */}
            <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm space-y-3">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-widest flex items-center gap-1">
                  📦 AI สกัดโครงสร้างและจำแนกข้อมูลอัตโนมัติ
                </h3>
                <span className="text-[8px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-bold">JSON Mode</span>
              </div>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                ป้อนข้อความสรุปของกิจกรรม เพื่อสกัดออกเป็นชุดข้อมูล JSON อัจฉริยะ พร้อมวิเคราะห์พิกัด ทักษะ คณะที่เหมาะ และจัดกลุ่มหมวดหมู่ทันที
              </p>

              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="เช่น /classify รับคัดแยกของขวัญ ดินสอ แถว BTS สนามกีฬา วันเสาร์หน้า 8.00 น."
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-xl focus:outline-indigo-500 text-slate-800"
                  value={classifyInput}
                  onChange={(e) => setClassifyInput(e.target.value)}
                />
                <button
                  onClick={handleClassifyText}
                  disabled={isClassifying}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-2.5 rounded-xl transition-all disabled:bg-slate-300"
                >
                  {isClassifying ? "⏳ AI กำลังสกัดโครงสร้างอย่างแม่นยำ..." : "🤖 สกัดโครงสร้าง JSON ทันที"}
                </button>

                {extractedActivity && (
                  <div className="bg-slate-900 text-emerald-400 p-3 rounded-2xl font-mono text-[9px] overflow-x-auto max-h-[140px] border border-slate-700">
                    <p className="text-slate-400 font-bold mb-1">// ผลผลิตจาก JSON Mode: ส่งกลับไปยัง Database</p>
                    <pre>{JSON.stringify(extractedActivity, null, 2)}</pre>
                  </div>
                )}
              </div>
            </div>

          </section>
        </main>
      )}

      {/* FOOTER */}
      <footer id="main-footer" className="h-12 bg-white border-t border-slate-200 px-6 flex items-center justify-between text-[11px] font-medium text-slate-400 shrink-0 z-40">
        <div className="flex gap-6">
          <span>สถานะ: ระบบ AI พร้อมให้บริการทำงานอย่างอัจฉริยะ ✔️</span>
          <span>กิจกรรมจิตอาสาทั้งหมด: {activities.length} โครงการ</span>
        </div>
        <div className="flex gap-4">
          <span className="text-indigo-600 italic">"ก้าวที่ละเล็ก เพื่อความดีที่ยิ่งใหญ่"</span>
        </div>
      </footer>

      {/* FLOAT AI ASSISTANT CHAT PANEL (พี่ก้าวอาสา / ผู้ช่วยผู้จัดการ) */}
      <div className="fixed bottom-16 right-6 z-50 flex flex-col items-end">
        
        {isChatOpen ? (
          <div className="w-80 h-[450px] bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col animate-in slide-in-from-bottom duration-300">
            {/* Chat header */}
            <div className="bg-gradient-to-r from-indigo-600 to-violet-700 text-white p-4 flex justify-between items-center shadow-md">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-lg">
                  {activePortal === "volunteer" ? "🌳" : "💼"}
                </div>
                <div>
                  <h4 className="text-xs font-bold leading-tight">
                    {activePortal === "volunteer" ? "คุยกับ พี่ก้าวอาสา" : "ผู้ช่วยผู้จัดการก้าวอาสา"}
                  </h4>
                  <p className="text-[9px] text-indigo-100">
                    {activePortal === "volunteer" ? "บทบาท: รุ่นพี่แนะแนวใจดี" : "บทบาท: สมองกลทางการระดับอัจฉริยะ"}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setIsChatOpen(false)}
                className="text-white/80 hover:text-white font-bold text-sm bg-white/10 w-6 h-6 rounded-full flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            {/* Chat Messages */}
            <div className="flex-1 p-3.5 overflow-y-auto space-y-3 bg-slate-50">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl p-2.5 text-xs ${
                      msg.sender === "user"
                        ? "bg-indigo-600 text-white font-medium rounded-tr-none shadow-md"
                        : "bg-white text-slate-800 border border-slate-200/80 rounded-tl-none shadow-sm"
                    }`}
                  >
                    {/* Raw Text content with break line support */}
                    <p className="whitespace-pre-line leading-relaxed">{msg.text}</p>
                    
                    {/* Extracted JSON action card if present */}
                    {msg.isJsonExtraction && msg.extractedJson && (
                      <div className="mt-2.5 border-t border-slate-100 pt-2 bg-indigo-50/50 p-2 rounded-xl">
                        <p className="text-[10px] font-bold text-indigo-800">📌 ข้อมูลที่สกัดได้:</p>
                        <ul className="text-[9px] text-slate-600 list-disc list-inside mt-1 space-y-0.5">
                          <li>กิจกรรม: {msg.extractedJson.activity_name}</li>
                          <li>หมวด: {msg.extractedJson.category}</li>
                          <li>เวลาสะสม: {msg.extractedJson.hours_earned} ชม.</li>
                          <li>คณะเป้าหมาย: {msg.extractedJson.target_faculty?.join(", ")}</li>
                        </ul>
                        <button
                          onClick={() => {
                            setActivities(prev => [{
                              id: "act-ai-" + Date.now(),
                              activity_name: msg.extractedJson.activity_name,
                              category: msg.extractedJson.category,
                              location: msg.extractedJson.location,
                              hours_earned: msg.extractedJson.hours_earned,
                              application_steps: msg.extractedJson.application_steps,
                              skills_required: msg.extractedJson.skills_required,
                              target_faculty: msg.extractedJson.target_faculty,
                              summary_thai: msg.extractedJson.summary_thai,
                              search_tags: msg.extractedJson.search_tags,
                              date: "2026-08-15",
                              time_slot: "09:00 - 16:00 น.",
                              max_participants: 30,
                              current_participants: 0,
                              benefits: "อาหารเที่ยงฟรีและเกียรติบัตรแท้",
                              organization: "หน่วยงานภายนอก (ได้รับการสกัดโดย AI)",
                              verified: true,
                              reviews: []
                            }, ...prev]);
                            showToast("🚀 เพิ่มกิจกรรมจาก AI สกัด ลงบอร์ดจิตอาสาแล้ว!");
                          }}
                          className="w-full bg-indigo-600 text-white font-bold text-[9px] py-1.5 rounded-lg mt-2 hover:bg-indigo-700 transition-colors"
                        >
                          ยืนยันลงประกาศขึ้นบอร์ดทันที
                        </button>
                      </div>
                    )}
                    
                    <span className={`block text-[8px] text-right mt-1 ${msg.sender === "user" ? "text-indigo-200" : "text-slate-400"}`}>
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              ))}

              {isChatLoading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-slate-200 text-slate-400 rounded-2xl rounded-tl-none p-2.5 text-xs flex items-center gap-2 shadow-sm">
                    <span className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce"></span>
                    <span className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce delay-100"></span>
                    <span className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce delay-200"></span>
                    <span className="text-[10px]">ก้าวจิตอาสากำลังประมวลความคิด...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Presets / Guidelines advice */}
            {chatMessages.length <= 2 && (
              <div className="px-3 py-1 bg-indigo-50 border-t border-indigo-100 flex gap-1.5 overflow-x-auto shrink-0">
                {activePortal === "volunteer" ? (
                  <>
                    <button
                      onClick={() => handleSendMessage("ช่วยแนะนำกิจกรรมจิตอาสาสายลุย/สิ่งแวดล้อมหน่อยครับ")}
                      className="text-[9px] bg-white border border-indigo-200 text-indigo-700 font-semibold px-2 py-0.5 rounded-lg shrink-0 hover:bg-indigo-100"
                    >
                      🌳 สายสิ่งแวดล้อม
                    </button>
                    <button
                      onClick={() => handleSendMessage("ทำควิซ")}
                      className="text-[9px] bg-white border border-indigo-200 text-indigo-700 font-semibold px-2 py-0.5 rounded-lg shrink-0 hover:bg-indigo-100"
                    >
                      🧠 เริ่มทำควิซตัวตน
                    </button>
                    <button
                      onClick={() => handleSendMessage("สะสมชั่วโมงไปยื่นพอร์ต TCAS ยังไงดีครับ")}
                      className="text-[9px] bg-white border border-indigo-200 text-indigo-700 font-semibold px-2 py-0.5 rounded-lg shrink-0 hover:bg-indigo-100"
                    >
                      🎓 แฟ้มสะสม TCAS
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => handleSendMessage("ข้อมูลสวัสดิการมีความจำเป็นมากน้อยแค่ไหนในระเบียบตรวจสอบคุณภาพครับ")}
                      className="text-[9px] bg-white border border-indigo-200 text-indigo-700 font-semibold px-2 py-0.5 rounded-lg shrink-0 hover:bg-indigo-100"
                    >
                      ❓ ระเบียบสวัสดิการ
                    </button>
                    <button
                      onClick={() => handleSendMessage("/classify รับสมัครทีมอาสาเดินป่าเพื่อสังคม 15 คน ในวันที่ 3 กรกฎาคม รับชั่วโมงจิตอาสา 8 ชั่วโมง มีข้าวเที่ยงเลี้ยงและใบรับรอง")}
                      className="text-[9px] bg-white border border-indigo-200 text-indigo-700 font-semibold px-2 py-0.5 rounded-lg shrink-0 hover:bg-indigo-100"
                    >
                      🤖 ทดสอบสกัด JSON
                    </button>
                  </>
                )}
              </div>
            )}

            {/* Chat Input form */}
            <div className="p-2 border-t border-slate-200 bg-white flex items-center gap-1.5 shrink-0">
              <input
                type="text"
                placeholder={activePortal === "volunteer" ? "คุยกับพี่ก้าว ค้นหา ควิซตัวตน..." : "สอบถามกฎเกณฑ์ สกัดข้อมูลด้วย /classify..."}
                className="flex-1 text-xs p-2 bg-slate-100 rounded-xl outline-indigo-500 font-medium placeholder-slate-400 text-slate-800"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
              />
              <button
                onClick={() => handleSendMessage()}
                disabled={!chatInput.trim() || isChatLoading}
                className="p-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition-all disabled:bg-slate-200"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <button
            id="chat-trigger-btn"
            onClick={() => setIsChatOpen(true)}
            className="bg-gradient-to-r from-indigo-600 to-violet-700 text-white px-5 py-3 rounded-full shadow-2xl flex items-center gap-2 border border-indigo-500/30 hover:scale-105 transition-all duration-300 font-semibold"
          >
            <MessageSquare className="w-5 h-5 shrink-0" />
            <span className="text-xs">
              {activePortal === "volunteer" ? "คุยกับ พี่ก้าวอาสา 💬" : "ผู้ช่วยผู้จัดการ AI 🏢"}
            </span>
          </button>
        )}
      </div>

      {/* -----------------------------------------------------------------
          E-PORTFOLIO PREVIEW & GENERATE MODAL (READY FOR TCAS / PDF PRINT)
          ----------------------------------------------------------------- */}
      {showPortfolioModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col border border-slate-200 animate-in zoom-in-95 duration-300">
            
            {/* Modal Header */}
            <div className="bg-slate-900 text-white px-6 py-4 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white">🎓</div>
                <div>
                  <h3 className="text-sm font-bold font-display">ระบบสร้างแผ่นแฟ้มผลงานด่วน (E-Portfolio TCAS Builder)</h3>
                  <p className="text-[10px] text-slate-400">รองรับสัดส่วนกระดาษ A4 สำหรับพิมพ์หรือแปลงเป็น PDF ทันที</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    window.print();
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-1.5 rounded-lg flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> สั่งพิมพ์ / ส่งออก PDF
                </button>
                <button
                  onClick={() => setShowPortfolioModal(false)}
                  className="text-slate-400 hover:text-white font-bold px-2 text-sm"
                >
                  ✕ ปิดหน้านี้
                </button>
              </div>
            </div>

            {/* Printable Portfolio Canvas container */}
            <div className="flex-1 overflow-y-auto p-6 bg-slate-100 flex justify-center">
              
              {/* PORTFOLIO CANVAS SHEET */}
              <div id="portfolio-sheet" className="w-[794px] min-h-[1123px] bg-white text-slate-800 p-12 relative shadow-lg border border-slate-300 rounded flex flex-col justify-between font-sans">
                
                {/* Upper Section */}
                <div>
                  {/* Decorative Header Bar */}
                  <div className="flex justify-between items-start border-b-4 border-indigo-600 pb-5">
                    <div>
                      <span className="text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">OFFICIAL TRANSCRIPT</span>
                      <h1 className="text-3xl font-extrabold text-slate-900 font-display tracking-tight mt-1">E-PORTFOLIO</h1>
                      <p className="text-xs text-indigo-600 font-semibold uppercase tracking-widest mt-0.5">GOOD DEED HUB • ก้าวจิตอาสา</p>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] text-slate-400 font-bold uppercase">รหัสตรวจสอบใบรับรอง</div>
                      <div className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border mt-0.5">GDH-993-2026</div>
                      <div className="text-[9px] text-emerald-600 font-bold mt-1">🟢 การันตีข้อมูลแท้ 100%</div>
                    </div>
                  </div>

                  {/* Student Details Grid */}
                  <div className="grid grid-cols-12 gap-6 my-8">
                    {/* Left: General Profile Card */}
                    <div className="col-span-8 space-y-3.5">
                      <div className="space-y-0.5">
                        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">ชื่อ-นามสกุล ผู้เรียน:</span>
                        <h2 className="text-xl font-extrabold text-slate-900">{profile.name}</h2>
                      </div>
                      <div className="space-y-0.5">
                        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">สถานศึกษาปัจจุบัน:</span>
                        <p className="text-xs font-bold text-slate-700">{profile.schoolOrUni || "โรงเรียนมัธยมศึกษาตอนปลาย"}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-4 pt-1">
                        <div>
                          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">สายคุณค่าความสนใจ:</span>
                          <p className="text-xs font-extrabold text-indigo-600">{profile.personalityTrack || "ผู้มีจิตสาธารณะทั่วไป (ทำควิซวิเคราะห์แล้ว)"}</p>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">ระดับชั้นจิตอาสา:</span>
                          <p className="text-xs font-bold text-slate-700">Level {profile.level} (Hero Rank)</p>
                        </div>
                      </div>
                    </div>

                    {/* Right: Big Status Badge */}
                    <div className="col-span-4 bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col justify-center items-center text-center">
                      <Award className="w-10 h-10 text-indigo-600 mb-1" />
                      <div className="text-[20px] font-extrabold text-indigo-600 font-mono leading-none">{profile.hoursAccumulated}</div>
                      <div className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">ชั่วโมงสะสมรวมทั้งหมด</div>
                      <div className="w-full border-t border-slate-200 my-2"></div>
                      <div className="text-[10px] font-bold text-slate-600">{profile.completedActivities.length} โครงการจิตอาสา</div>
                    </div>
                  </div>

                  {/* COMPLETED PROJECTS SUMMARY LIST */}
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-slate-900 border-b pb-1 flex items-center gap-1">
                      📋 รายชื่อโครงการจิตอาสาที่ลงนามตรวจสอบความถูกต้องแล้ว (Verified Projects)
                    </h3>
                    
                    <div className="space-y-3">
                      {profile.completedActivities.map((actId, idx) => {
                        const actObj = activities.find(a => a.id === actId);
                        if (!actObj) return null;
                        return (
                          <div key={actId} className="border border-slate-200 rounded-xl p-4 flex justify-between items-start hover:bg-indigo-50/10 transition-all">
                            <div className="space-y-1 max-w-[80%]">
                              <div className="flex items-center gap-2">
                                <span className="bg-indigo-100 text-indigo-800 text-[8px] font-bold px-2 py-0.5 rounded-full">
                                  {actObj.category}
                                </span>
                                <span className="text-[9px] text-slate-400 font-mono">{actObj.date}</span>
                              </div>
                              <h4 className="text-xs font-extrabold text-slate-900">{actObj.activity_name}</h4>
                              <p className="text-[10px] text-slate-500 leading-tight">สปอนเซอร์จัดโดย: {actObj.organization}</p>
                              <p className="text-[9px] text-slate-400 leading-tight">📍 พื้นที่จัดงาน: {actObj.location.specific_place}</p>
                            </div>
                            <div className="text-right">
                              <span className="text-xs font-extrabold text-indigo-600 font-mono bg-indigo-50 px-2.5 py-1 rounded border border-indigo-100 inline-block">
                                +{actObj.hours_earned} ชั่วโมง
                              </span>
                              <div className="text-[8px] text-emerald-600 font-bold mt-1">✔️ ลายเซ็นรับรองออนไลน์</div>
                            </div>
                          </div>
                        );
                      })}
                      
                      {profile.completedActivities.length === 0 && (
                        <div className="text-center py-6 border border-dashed rounded-xl text-slate-400 text-xs">
                          ยังไม่มีชั่วโมงจิตอาสาที่ได้รับการบันทึก สมัครเข้าร่วมกิจกรรมเลยเพื่อสะสมคะแนนผลงาน!
                        </div>
                      )}
                    </div>
                  </div>

                  {/* CERTIFICATE GRAPHICS AT THE BOTTOM (BEAUTIFUL MINI-CERTIFICATE RENDERING) */}
                  {profile.completedActivities.map((actId) => {
                    const actObj = activities.find(a => a.id === actId);
                    if (!actObj) return null;
                    return (
                      <div key={`cert-${actId}`} className="mt-8 border-4 border-double border-indigo-900 rounded-2xl p-6 text-center bg-indigo-50/10 relative overflow-hidden">
                        {/* Beautiful background pattern */}
                        <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-600/5 rounded-full blur-xl"></div>
                        
                        <span className="text-[8px] font-bold text-indigo-600 tracking-widest uppercase">CERTIFICATE OF GOOD DEED</span>
                        <h4 className="text-sm font-extrabold text-slate-900 font-display mt-1">ใบรับรองการเข้าร่วมกิจกรรมบำเพ็ญประโยชน์เพื่อสังคม</h4>
                        <p className="text-[10px] text-slate-500 mt-1">เกียรติบัตรนี้ออกให้ไว้เพื่อแสดงว่า</p>
                        <h5 className="text-base font-extrabold text-indigo-950 my-1 font-display border-b border-indigo-200/50 inline-block pb-0.5 px-6">
                          {profile.name}
                        </h5>
                        
                        <p className="text-[10px] text-slate-600 leading-relaxed max-w-md mx-auto mt-1">
                          ได้เข้าร่วมกิจกรรม <b>"{actObj.activity_name}"</b> วันที่ {actObj.date}
                          <br />
                          บำเพ็ญตนสะสมคุณประโยชน์จิตอาสารวมเป็นเวลา <b>{actObj.hours_earned} ชั่วโมง</b> และผ่านการลงทะเบียนประเมินผลเรียบร้อยแล้ว
                        </p>

                        <div className="mt-4 flex justify-between items-center text-[9px] text-slate-400 font-bold uppercase max-w-sm mx-auto">
                          <div>
                            <div className="text-slate-800 font-bold border-b border-slate-300 pb-1 italic px-4 font-display">ก้าวจิตอาสา</div>
                            <span className="text-[8px]">ระบบรับรองสิทธิ์และสมองกล Core AI</span>
                          </div>
                          <div>
                            <div className="text-slate-800 font-bold border-b border-slate-300 pb-1 italic px-4 truncate max-w-[150px]">
                              {actObj.organization}
                            </div>
                            <span className="text-[8px]">องค์กรพันธมิตรผู้ประเมิน</span>
                          </div>
                        </div>

                        {/* Gold Badge absolute */}
                        <div className="absolute bottom-3 right-4 w-10 h-10 bg-amber-400 border border-amber-300 rounded-full flex items-center justify-center text-[8px] font-bold text-amber-900 uppercase tracking-tight shadow-md select-none transform rotate-12">
                          VERIFIED
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Lower Footer */}
                <div className="border-t pt-4 flex justify-between items-center text-[9px] text-slate-400 font-semibold uppercase">
                  <span>พิมพ์เมื่อวันที่: {new Date().toLocaleDateString("th-TH")}</span>
                  <span>บันทึกด้วยระบบสมองกล ก้าวจิตอาสา (Good Deed Hub) 🏆</span>
                  <span>หน้า 1/1</span>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* PRINT-SPECIFIC CSS STYLING OVERLAY TO HIDE OTHER ELEMENTS DURING WINDOW.PRINT() */}
      <style>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #portfolio-sheet, #portfolio-sheet * {
            visibility: visible;
          }
          #portfolio-sheet {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            border: none;
            box-shadow: none;
            padding: 0;
            margin: 0;
          }
        }
      `}</style>
    </div>
  );
}
