import React, { useState, useEffect } from 'react';
import { 
  Scale, Shield, FileText, Search, AlertTriangle, Users, 
  Megaphone, Lock, LogOut, CheckCircle, Clock, Trash2, Plus, 
  Edit3, Calendar, FileCheck, Printer, Cloud, RefreshCw, 
  AlertCircle, ChevronDown, ChevronUp, Database,
  Bell, FileDown, TrendingUp, BarChart2, Briefcase, ShieldCheck, Eye, Share2, X,
  MessageSquare, BookOpen, Award, Sparkles, Send, Gavel
} from 'lucide-react';
import { 
  Case, Grievance, Member, Violation, PenaltyRow, Announcement, AuditLog,
  initialMembers, initialViolations, initialPenalties, criticalNotes, 
  initialAnnouncements, initialCases, initialGrievances, 
  generateCaseId, generateGrievanceId 
} from './utils/initialData';

export default function App() {
  // --- STATE ---
  const [activeTab, setActiveTab] = useState<string>('home');
  const [currentUser, setCurrentUser] = useState<'visitor' | 'judge' | 'chief'>('visitor');
  const [currentUserName, setCurrentUserName] = useState<string>('زائر');
  
  // Database States (loaded from localStorage on mount, falling back to initialData)
  const [cases, setCases] = useState<Case[]>([]);
  const [grievances, setGrievances] = useState<Grievance[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [violations, setViolations] = useState<Violation[]>([]);
  const [penalties, setPenalties] = useState<PenaltyRow[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // Custom confirmation and alert states (bypasses iframe native blocks)
  const [customAlert, setCustomAlert] = useState<{ title: string; message: string; type?: 'info' | 'success' | 'error' } | null>(null);
  const [customConfirm, setCustomConfirm] = useState<{ title: string; message: string; onConfirm: () => void } | null>(null);

  const triggerAlert = (title: string, message: string, type: 'info' | 'success' | 'error' = 'info') => {
    setCustomAlert({ title, message, type });
  };

  const triggerConfirm = (title: string, message: string, onConfirm: () => void) => {
    setCustomConfirm({ title, message, onConfirm });
  };

  // --- 1. PRECEDENTS LIBRARY STATES ---
  const [precedentSearch, setPrecedentSearch] = useState<string>('');
  const [precedentFilter, setPrecedentFilter] = useState<string>('الكل');

  // Hardcoded precedents database
  const [precedents, setPrecedents] = useState([
    {
      id: "PR-2025-01",
      title: "سابقة قضائية: إيقاف استغلال النفوذ والرتب العسكرية",
      date: "2025-05-12",
      category: "الأعراف والتقاليد العسكرية",
      caseDescription: "قام ضابط برتبة نقيب بإجبار مجند مستجد على القيام بأعمال نظافة شخصية وحيازة أغراض خاصة به خارج إطار المهام العسكرية والخدمات الرسمية تحت تهديد العقاب الميداني وتلفيق مذكرات الغياب.",
      ruling: "تنزيل الرتبة العسكرية إلى ملازم أول، الإيقاف عن ممارسة القيادة الميدانية لمدة 6 أشهر، وإعادة تأهيل مسلكي ونفسي في معسكر الإعداد العام مع فرض غرامة مالية لصالح المجند المتضرر.",
      rationale: "الرتبة العسكرية أمانة وتكليف لقيادة الرجال وصون كرامتهم وليست وسيلة للتسلط الشخصي. استغلال النفوذ يهدد الولاء والانضباط والروح المعنوية للأفراد، وهو ما يخالف المادة 3-3 من لوائح الانضباط القضائي لمدينة NICE CITY.",
      judge: "JOHN MARK",
      stamp: "مصادقة الرئاسة"
    },
    {
      id: "PR-2025-02",
      title: "عرف عسكري: إيقاف سحب الصلاحيات عند التقاعس غير المتعمد",
      date: "2025-08-30",
      category: "قرارات الدوائر القضائية",
      caseDescription: "اتُهم جندي أول بالتقاعس في الحراسة الليلية بعد أن رُصد جالساً أثناء خدمته في البوابة الشرقية، ودفع الجندي بالإرهاق الشديد الناتج عن تكليفه بنوبة إضافية لظروف طارئة دون قسط كافٍ من الراحة.",
      ruling: "تخفيف العقوبة المقررة بالبند 5-10 إلى لفت نظر كتابي بسيط دون حسم مالي أو نقاط جزاء، مع توجيه أمر فني لقائد المعسكر بجدولة نوبات الحراسة بالتساوي وصون اللياقة العملياتية للأفراد.",
      rationale: "الأعراف العسكرية تقضي بأن القائد مسؤول عن سلامة أفراده البدنية. تكليف الفرد بنوبتين متتاليتين دون مبرر عملياتي قاهر يمثل ضغطاً يبرر تخفيف العقوبة وفق قاعدة حسن النية القضائية والإنصاف العملياتي.",
      judge: "⚖️ قاضي عسكري عون",
      stamp: "معتمد"
    },
    {
      id: "PR-2026-01",
      title: "سابقة قضائية: إطلاق النار غير المبرر في المناطق الحضرية",
      date: "2026-02-14",
      category: "قرارات الدوائر القضائية",
      caseDescription: "إطلاق نار عشوائي في الهواء من بندقية الخدمة بواسطة رقيب احتفالاً بترقيته داخل نطاق حضري آهِل بالسكان في القطاع الرابع، مما تسبب في ذعر وإتلاف محدود لأسلاك كهربائية عامة.",
      ruling: "الحبس العسكري المغلق لمدة 30 يوماً، حسم 15 نقطة جزاء من السجل العسكري، إحالة السلاح العسكري إلى المخازن وتجميد أهلية حمل السلاح الفردي لمدة سنة كاملة.",
      rationale: "سلاح الخدمة مخصص لحماية الأرواح والمنشآت واستعماله خارج دواعيه العملياتية الرسمية وبغرض الترفيه يُعد جريمة تهدد السلم العام وتسيء لسمعة القطاع العسكري، وهو انتهاك جسيم للبند 2-4 من دليل المخالفات.",
      judge: "JOHN MARK",
      stamp: "مصادقة الرئاسة"
    },
    {
      id: "PR-2026-02",
      title: "عرف عسكري: حيازة الأسلحة والمعدات الخاصة غير المرخصة",
      date: "2026-04-01",
      category: "الأعراف والتقاليد العسكرية",
      caseDescription: "رصد عسكري بحوزته درع واقٍ متطور وجهاز لاسلكي مشفر مستورد من خارج مستودعات الجيش الرسمية دون تقديم إذن كتابي من الهيئة الفنية العسكرية المختصة بالمدينة.",
      ruling: "مصادرة المعدات فوراً وإدخالها مستودعات الجيش مع عقوبة لفت نظر وتعهد خطي بالالتزام التام بالمعدات المصروفة رسمياً.",
      rationale: "توحيد العتاد والاتصالات هو ركيزة السيطرة والتنظيم. الأعراف تمنع دخول أي أجهزة اتصال غير خاضعة لرقابة التشفير المركزي منعاً للاختراق الاستخباراتي أو التداخل اللاسلكي.",
      judge: "⚖️ قاضي عسكري رعد",
      stamp: "معتمد"
    }
  ]);

  // --- 2. SMART DISCIPLINARY CHATBOT "سند" STATES ---
  const [chatMessages, setChatMessages] = useState<any[]>([
    {
      id: "welcome-1",
      sender: 'bot',
      text: 'مرحباً بك في نظام "سند" — المستشار العسكري الذكي لمدينة NICE CITY. أنا هنا لمساعدتك في الاستفسار عن الأنظمة واللوائح العسكرية، وجدول المخالفات والجزاءات، وحالات القضايا والتظلمات. كيف يمكنني خدمتك اليوم؟',
      timestamp: new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [chatInput, setChatInput] = useState<string>('');
  const [chatIsTyping, setChatIsTyping] = useState<boolean>(false);

  // --- 3. INTERACTIVE LAW CODEX STATES ---
  const [codexCategory, setCodexCategory] = useState<string>('الكل');
  const [codexSearch, setCodexSearch] = useState<string>('');

  // Cloud Sync State
  const [cloudEnabled, setCloudEnabled] = useState<boolean>(false);
  const [cloudApiKey, setCloudApiKey] = useState<string>('');
  const [cloudBinId, setCloudBinId] = useState<string>('');
  const [cloudStatus, setCloudStatus] = useState<'idle' | 'syncing' | 'success' | 'error'>('idle');
  const [lastSynced, setLastSynced] = useState<string>('');

  // Login Form State
  const [loginCode, setLoginCode] = useState<string>('');
  const [loginError, setLoginError] = useState<string>('');

  // Search Case State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchedCase, setSearchedCase] = useState<Case | null>(null);
  const [searchError, setSearchError] = useState<string>('');

  // Violations Search/Filter State
  const [violationSearch, setViolationSearch] = useState<string>('');
  const [violationFilter, setViolationFilter] = useState<string>('الكل');

  // Interactive Penalty Matrix State
  const [selectedRank, setSelectedRank] = useState<string>('Cadet (متدرب)');
  const [selectedDegree, setSelectedDegree] = useState<string>('الدرجة الأولى');
  const [calculatedPenalty, setCalculatedPenalty] = useState<string>('فصل');

  // Form Submissions States
  const [caseForm, setCaseForm] = useState({
    plaintiffName: '',
    plaintiffMilitaryId: '',
    plaintiffDept: '',
    defendantName: '',
    defendantMilitaryId: '',
    defendantSector: '',
    caseType: 'مخالفة عسكرية',
    eventDate: '',
    subject: '',
    description: '',
    evidenceDoc: '',
    evidenceVideo: '',
    evidenceNote: '',
    evidenceImage: '',
    witnesses: '',
    contactPhone: ''
  });
  const [caseSuccessMsg, setCaseSuccessMsg] = useState<{ id: string } | null>(null);

  const [grievanceForm, setGrievanceForm] = useState({
    name: '',
    militaryId: '',
    rank: '',
    sector: '',
    decisionNumber: '',
    reason: '',
    request: '',
    attachmentsDoc: '',
    attachmentsVideo: '',
    attachmentsNote: '',
    attachmentsImage: ''
  });
  const [grievanceSuccessMsg, setGrievanceSuccessMsg] = useState<{ id: string } | null>(null);

  // Upload loading states
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Admin Modals & Editors
  const [selectedCaseForEdit, setSelectedCaseForEdit] = useState<Case | null>(null);
  const [selectedGrievanceForEdit, setSelectedGrievanceForEdit] = useState<Grievance | null>(null);
  const [newAnnouncement, setNewAnnouncement] = useState({ title: '', content: '', category: 'تعاميم' });
  const [newMember, setNewMember] = useState({ name: '', rank: '', status: 'نشط' });
  const [newViolation, setNewViolation] = useState({ code: '', degree: 'الدرجة الأولى', title: '', description: '' });

  // 15 Notes - Expandable States
  const [expandedNotes, setExpandedNotes] = useState<{ [key: number]: boolean }>({});

  // Print Preview Dialog State
  const [printCase, setPrintCase] = useState<Case | null>(null);

  // New States for Advanced Features
  const [notifications, setNotifications] = useState<{
    id: string;
    title: string;
    content: string;
    timestamp: string;
    read: boolean;
    type: 'case' | 'grievance' | 'announcement' | 'system';
  }[]>([
    {
      id: 'not-1',
      title: 'جلسة قضائية جديدة معلنة',
      content: 'تم الإعلان عن موعد انعقاد الجلسة للقضية رقم MC-2026-0002 غداً الساعة 08:00 مساءً.',
      timestamp: 'قبل ساعة',
      read: false,
      type: 'announcement'
    },
    {
      id: 'not-2',
      title: 'تظلم جديد بانتظار المراجعة',
      content: 'قام العضو سالم الشمري برفع تظلم جديد برقم GR-2026-0001 ضد قرار الفصل.',
      timestamp: 'قبل 4 ساعات',
      read: false,
      type: 'grievance'
    },
    {
      id: 'not-3',
      title: 'تحديث اللوائح العسكرية للقطاع',
      content: 'اعتمد رئيس القضاة مراجعات جديدة لنقاط الجزاء (SP) ومصفوفة العقوبات.',
      timestamp: 'قبل يومين',
      read: true,
      type: 'system'
    }
  ]);
  const [showNotificationMenu, setShowNotificationMenu] = useState(false);
  const [simulatedSP, setSimulatedSP] = useState<number>(15);
  const [showDocumentPrintModal, setShowDocumentPrintModal] = useState<Case | null>(null);

  // --- SMART FILE UPLOAD HELPER (Zero Failure Rate) ---
  const handleSmartFileUpload = async (file: File): Promise<string> => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      if (res.ok) {
        const data = await res.json();
        if (data.url) return data.url;
      } else {
        const errJson = await res.json().catch(() => ({}));
        alert(`خطأ في رفع الملف: ${errJson.error || 'حدث خطأ في خادم التخزين'}`);
      }
    } catch (err) {
      console.error('Error uploading file to server:', err);
      alert('تعذر الاتصال بخادم رفع الملفات.');
    }

    // Fallback for small non-video files if backend upload fails
    if (!file.type.startsWith('video/')) {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string || file.name);
        reader.onerror = () => resolve(URL.createObjectURL(file));
        reader.readAsDataURL(file);
      });
    }
    return '';
  };

  // --- INITIALIZATION & LIVE CROSS-BROWSER SERVER SYNC ---
  useEffect(() => {
    // Single source of truth: load all state directly from backend database API (/api/store)
    const fetchLiveStore = async () => {
      try {
        const res = await fetch('/api/store');
        if (res.ok) {
          const store = await res.json();
          if (store.cases && Array.isArray(store.cases)) setCases(store.cases);
          if (store.grievances && Array.isArray(store.grievances)) setGrievances(store.grievances);
          if (store.members && Array.isArray(store.members)) setMembers(store.members);
          if (store.announcements && Array.isArray(store.announcements)) setAnnouncements(store.announcements);
          if (store.violations && Array.isArray(store.violations)) setViolations(store.violations);
          if (store.auditLogs && Array.isArray(store.auditLogs)) setAuditLogs(store.auditLogs);
        }
      } catch (err) {
        console.warn('Database connection warning during polling:', err);
      }
    };

    fetchLiveStore();
    // Continuous 2-second background polling ensures all users see real-time changes instantly
    const liveInterval = setInterval(fetchLiveStore, 2000);
    return () => clearInterval(liveInterval);
  }, []);

  // Save cloud settings only
  const saveCloudSettings = (enabled: boolean, apiKey: string, binId: string) => {
    setCloudEnabled(enabled);
    setCloudApiKey(apiKey);
    setCloudBinId(binId);
    addAuditLog('تحديث إعدادات السحابة', `تم تعديل إعدادات التزامن السحابي (الحالة: ${enabled ? 'مفعّل' : 'معطّل'})`);
  };

  // --- AUDIT LOGGER ---
  const addAuditLog = (action: string, details: string) => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      user: currentUser === 'chief' ? 'JOHN MARK (رئيس القضاة)' : currentUser === 'judge' ? 'قاضي عسكري' : 'زائر',
      action,
      details,
      timestamp: new Date().toLocaleString('ar-SA', { hour12: true })
    };
    setAuditLogs(prev => [newLog, ...prev]);
    fetch('/api/audit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newLog)
    }).catch(err => console.error("Error saving audit log to server:", err));
  };

  // --- STRIKE POINT MATRIX CALCULATOR ---
  useEffect(() => {
    const row = penalties.find(p => p.rank === selectedRank);
    if (!row) return;

    let penaltyText = '—';
    switch (selectedDegree) {
      case 'الدرجة الأولى': penaltyText = row.d1; break;
      case 'الدرجة الثانية': penaltyText = row.d2; break;
      case 'الدرجة الثالثة': penaltyText = row.d3; break;
      case 'الدرجة الرابعة': penaltyText = row.d4; break;
      case 'الدرجة الخامسة': penaltyText = row.d5; break;
      case 'الدرجة السادسة': penaltyText = row.d6; break;
      default: penaltyText = '—';
    }
    setCalculatedPenalty(penaltyText);
  }, [selectedRank, selectedDegree, penalties]);

  // --- SMART DISCIPLINARY CHATBOT "سند" ENGINE ---
  const handleSendChatMessage = (forcedText?: string) => {
    const textToSend = (forcedText || chatInput || '').trim();
    if (!textToSend) return;

    // 1. Add User Message
    const userMsg = {
      id: `chat-usr-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setChatIsTyping(true);

    // 2. Generate response with delay
    setTimeout(() => {
      let botResponse = '';
      let violationLink: any = null;

      const lowerText = textToSend.toLowerCase();

      // Check for code match like "3-11" or "بند 3-11"
      const codeRegex = /(\d+-\d+)/;
      const codeMatch = textToSend.match(codeRegex);

      if (codeMatch) {
        const matchedCode = codeMatch[1];
        const foundViolation = violations.find(v => v.code === matchedCode);
        if (foundViolation) {
          botResponse = `بناءً على اللوائح القضائية العسكرية لمدينة NICE CITY، إليك تفاصيل البند رقم (${matchedCode}):
          
• المادة: ${foundViolation.title}
• درجة الجسامة: ${foundViolation.degree}
• التوصيف النظامي: ${foundViolation.description}

هل ترغب في الاسترشاد بهذا البند لتسجيل قضية أو تظلم جديد؟ يمكنك استخدام القاموس الموسوعي لمزيد من الاختيارات.`;
          violationLink = { code: matchedCode };
        } else {
          botResponse = `لم أتمكن من العثور على بند عسكري يحمل الرمز (${matchedCode}) في اللوائح المسجلة حالياً. تأكد من إدخال الرمز بالشكل الصحيح (مثل: 1-1 أو 3-11).`;
        }
      } 
      // Specific Questions
      else if (lowerText.includes('نوم') || lowerText.includes('النوم') || lowerText.includes('غفوة')) {
        const v27 = violations.find(v => v.code === '2-7') || { title: 'أخذ غفوة بدون إذن الديسباتش', degree: 'الدرجة الثانية', description: 'مغادرة الخدمة الميدانية للنوم أو الاسترخاء دون التنسيق مع غرفة العمليات.' };
        const v55 = violations.find(v => v.code === '5-5') || { title: 'مخالفة قوانين النوم كاديت', degree: 'الدرجة الخامسة', description: 'دخول المتدرب في حالة نوم أو كسل أثناء الحصة التدريبية أو الميدانية.' };
        
        botResponse = `النوم أثناء الخدمة العسكرية يُعد مخالفة انضباطية جسيمة تختلف عقوبتها حسب رتبة الفرد وطبيعة الخدمة:

1. البند 2-7 (${v27.degree}): "${v27.title}"
• العقوبة/التوصيف: ${v27.description}

2. البند 5-5 (${v55.degree}): "${v55.title}"
• العقوبة/التوصيف: ${v55.description} (خاص بالأفراد المتدربين والكاديت).

الالتزام باليقظة التامة ركيزة الأمن الميداني في مدينة NICE CITY.`;
        violationLink = { code: '2-7' };
      } 
      else if (lowerText.includes('تظلم') || lowerText.includes('تقديم تظلم') || lowerText.includes('التظلم')) {
        botResponse = `لتقديم تظلم عسكري (طلب نقض أو مراجعة حكم) يرجى اتباع الخطوات التالية بدقة:

1. انتقل إلى تبويب "تقديم تظلم عسكري" من القائمة العلوية.
2. قم بتعبئة بياناتك الشخصية (الاسم، الرتبة، القسم).
3. حدد الرقم المرجعي للقضية أو العقوبة التي تتظلم منها.
4. اكتب أسباب التظلم بدقة (مثلاً: وجود ظروف طارئة، أو عدم كفاية الأدلة).
5. ارفع المستندات والملفات أو الصور المساعدة إن وجدت لتسريع عملية البت.

سيتم مراجعة التظلم من قبل رئيس القضاة "JOHN MARK" والدوائر القضائية المختصة فوراً وستتلقى إشعاراً بالحكم في شاشة الاستعلام.`;
      } 
      else if (lowerText.includes('إطلاق') || lowerText.includes('نار') || lowerText.includes('سلاح')) {
        const v412 = violations.find(v => v.code === '4-12') || { title: 'رفع السلاح الناري بغير الحالات الطارئة', degree: 'الدرجة الرابعة', description: 'إخراج السلاح وتوجيهه دون وجود تهديد مباشر أو تبرير تكتيكي.' };
        botResponse = `استخدام السلاح الناري يخضع لأشد معايير الرقابة الصارمة في مدينة NICE CITY:

• البند 4-12 (${v412.degree}): "${v412.title}"
• التوصيف: ${v412.description}

كذلك يوجد سوابق قضائية معتمدة لدى الرئاسة (مثل السابقة PR-2026-01) تقضي بالحبس العسكري المغلق لمدة 30 يوماً وحسم 15 نقطة جزاء وتجميد رخصة السلاح في حال إطلاق النار العشوائي أو الترفيهي داخل المناطق الحضرية السكنية.`;
        violationLink = { code: '4-12' };
      } 
      else if (lowerText.includes('قضية') || lowerText.includes('قضيه') || lowerText.includes('استعلام')) {
        botResponse = `للاستعلام الفوري عن القضايا العسكرية أو التظلمات:
        
1. توجه إلى قسم "🔍 استعلام القضايا" في الشريط العلوي.
2. أدخل رقم القضية الموحد (مثال: C-123 أو G-456).
3. سيعرض لك النظام تفاصيل المدعين، القاضي المسؤول، قرار الحكم النهائي، وحالة الغرامات المالية ونقاط الجزاء المترتبة.

إذا لم تكن تمتلك رقم القضية، يرجى التواصل مع قسم الأرشيف والشؤون القانونية العسكرية.`;
      } 
      else {
        // Keyword searching
        const matches = violations.filter(v => 
          v.title.toLowerCase().includes(lowerText) || 
          v.description.toLowerCase().includes(lowerText)
        );

        if (matches.length > 0) {
          const topMatches = matches.slice(0, 2);
          botResponse = `بحثت لك في لوائح الانضباط العسكري لمدينة NICE CITY ووجدت المواد التالية التي قد تفيدك في استفسارك:

` + topMatches.map(m => `• بند ${m.code} (${m.degree}): ${m.title}
  التوصيف: ${m.description}`).join('\n\n') + `\n\nتتوفر مواد إضافية ذات صلة في "القاموس الموسوعي"، هل تود الانتقال وتصفحها؟`;
          violationLink = { code: topMatches[0].code };
        } else {
          botResponse = `أهلاً بك عسكرياً. أنا المستشار "سند" — لقد استمعت لاستفسارك بخصوص "${textToSend}"، ولكن لم أجد تطابقاً مباشراً في مسرد المواد السريعة. 

يمكنك الاستفسار بـ:
- رقم بند محدد مثل: "3-11" أو "2-7"
- كلمات مفتاحية واضحة مثل: "نوم أثناء النوبة"، "إطلاق نار عشوائي"، "كيفية رفع تظلم"
- أو تصفح كامل الدليل اللائحي المبوب من خلال تبويب "القاموس الموسوعي".`;
        }
      }

      const botMsg = {
        id: `chat-bot-${Date.now()}`,
        sender: 'bot',
        text: botResponse,
        violationLink,
        timestamp: new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })
      };

      setChatMessages(prev => [...prev, botMsg]);
      setChatIsTyping(false);
    }, 600);
  };

  // --- LOGIN HANDLER ---
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    
    // Default codes: Chief = 1100, Judge = 1101
    if (loginCode === '1100') {
      setCurrentUser('chief');
      setCurrentUserName('JOHN MARK (رئيس القضاة)');
      addAuditLog('تسجيل دخول ناجح', 'قام رئيس القضاة بفتح لوحة التحكم بنجاح');
      setActiveTab('admin');
    } else if (loginCode === '1101') {
      setCurrentUser('judge');
      setCurrentUserName('قاضي عسكري');
      addAuditLog('تسجيل دخول ناجح', 'قام القاضي العسكري بفتح لوحة التحكم بنجاح');
      setActiveTab('admin');
    } else {
      setLoginError('الرمز السري غير صحيح. يرجى المحاولة مرة أخرى.');
    }
  };

  const handleLogout = () => {
    addAuditLog('تسجيل خروج', `قام المستخدم ${currentUserName} بتسجيل الخروج`);
    setCurrentUser('visitor');
    setCurrentUserName('زائر');
    setActiveTab('home');
    setLoginCode('');
  };

  // --- CLOUD SYNC OPERATIONS (Using Live Free API JSONBin.io) ---
  const handleCloudSyncPush = async () => {
    if (!cloudApiKey || !cloudBinId) {
      alert('يرجى تعبئة مفتاح API ومعرف السلة (Bin ID) في إعدادات السحابة أولاً.');
      return;
    }
    setCloudStatus('syncing');
    try {
      const dataToSync = {
        cases,
        grievances,
        announcements,
        members,
        violations,
        auditLogs
      };

      const response = await fetch(`https://api.jsonbin.io/v3/b/${cloudBinId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Master-Key': cloudApiKey
        },
        body: JSON.stringify(dataToSync)
      });

      if (response.ok) {
        const dateStr = new Date().toLocaleString('ar-SA', { hour12: true });
        setLastSynced(dateStr);
        setCloudStatus('success');
        addAuditLog('مزامنة سحابية (رفع)', 'تم رفع وحفظ كامل البيانات على الخادم السحابي بنجاح');
        alert('تم رفع وتزامن البيانات بنجاح!');
      } else {
        throw new Error('فشل الإرسال للخادم');
      }
    } catch (err) {
      console.error(err);
      setCloudStatus('error');
      alert('خطأ أثناء المزامنة السحابية. تأكد من صحة المفتاح ورقم السلة وقوة الاتصال.');
    }
  };

  const handleCloudSyncPull = async () => {
    if (!cloudApiKey || !cloudBinId) {
      alert('يرجى تعبئة مفتاح API ومعرف السلة (Bin ID) في إعدادات السحابة أولاً.');
      return;
    }
    setCloudStatus('syncing');
    try {
      const response = await fetch(`https://api.jsonbin.io/v3/b/${cloudBinId}/latest`, {
        method: 'GET',
        headers: {
          'X-Master-Key': cloudApiKey
        }
      });

      if (response.ok) {
        const json = await response.json();
        const data = json.record;
        
        if (data.cases) setCases(data.cases);
        if (data.grievances) setGrievances(data.grievances);
        if (data.announcements) setAnnouncements(data.announcements);
        if (data.members) setMembers(data.members);
        if (data.violations) setViolations(data.violations);
        if (data.auditLogs) setAuditLogs(data.auditLogs);

        // Also update local Express database store file
        fetch('/api/store', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        }).catch(err => console.error("Error pushing pulled cloud data to database store:", err));

        const dateStr = new Date().toLocaleString('ar-SA', { hour12: true });
        setLastSynced(dateStr);
        setCloudStatus('success');
        addAuditLog('مزامنة سحابية (جلب)', 'تم سحب وتحديث كامل البيانات من الخادم السحابي بنجاح');
        alert('تم سحب وتحديث البيانات من السحابة بنجاح!');
      } else {
        throw new Error('فشل جلب البيانات من الخادم');
      }
    } catch (err) {
      console.error(err);
      setCloudStatus('error');
      alert('خطأ أثناء سحب البيانات. تأكد من صحة المفتاح ورقم السلة.');
    }
  };

  // --- CASE FORM SUBMISSION ---
  const handleCaseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = generateCaseId(cases);
    const newCase: Case = {
      id: newId,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString('ar-SA', { hour12: false, hour: '2-digit', minute: '2-digit' }),
      plaintiffName: caseForm.plaintiffName,
      plaintiffMilitaryId: caseForm.plaintiffMilitaryId,
      plaintiffDept: caseForm.plaintiffDept || 'غير محدد',
      defendantName: caseForm.defendantName,
      defendantMilitaryId: caseForm.defendantMilitaryId || 'غير محدد',
      defendantSector: caseForm.defendantSector || 'غير محدد',
      caseType: caseForm.caseType,
      eventDate: caseForm.eventDate || new Date().toISOString().split('T')[0],
      subject: caseForm.subject,
      description: caseForm.description,
      evidenceDoc: caseForm.evidenceDoc || 'لا يوجد مستندات مرفقة',
      evidenceVideo: caseForm.evidenceVideo || 'لا يوجد فيديوهات مرفقة',
      evidenceNote: caseForm.evidenceNote || 'لا يوجد ملاحظات مرفقة',
      evidenceImage: caseForm.evidenceImage || 'لا يوجد صور مرفقة',
      witnesses: caseForm.witnesses || 'لا يوجد شهود',
      contactPhone: caseForm.contactPhone,
      status: 'تحت المراجعة',
      judgeInCharge: 'لم يحدد بعد'
    };

    const updatedCases = [newCase, ...cases];
    setCases(updatedCases);
    fetch('/api/cases', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newCase)
    }).catch(err => console.error("Error saving case to server:", err));
    addAuditLog('تقديم قضية عسكرية', `تم تسجيل قضية جديدة برقم ${newId} من قبل المدعي ${caseForm.plaintiffName}`);

    // If cloud auto-sync is enabled, attempt auto-sync
    if (cloudEnabled && cloudApiKey && cloudBinId) {
      // Background sync simulation or inline execution
      setTimeout(() => {
        handleCloudSyncPush();
      }, 500);
    }

    setCaseSuccessMsg({ id: newId });
    // Reset form
    setCaseForm({
      plaintiffName: '',
      plaintiffMilitaryId: '',
      plaintiffDept: '',
      defendantName: '',
      defendantMilitaryId: '',
      defendantSector: '',
      caseType: 'مخالفة عسكرية',
      eventDate: '',
      subject: '',
      description: '',
    evidenceDoc: '',
    evidenceVideo: '',
    evidenceNote: '',
    evidenceImage: '',
    witnesses: '',
      contactPhone: ''
    });
  };

  // --- GRIEVANCE FORM SUBMISSION ---
  const handleGrievanceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newId = generateGrievanceId(grievances);
    const newGrievance: Grievance = {
      id: newId,
      name: grievanceForm.name,
      militaryId: grievanceForm.militaryId,
      rank: grievanceForm.rank || 'كاديت',
      sector: grievanceForm.sector || 'غير محدد',
      decisionNumber: grievanceForm.decisionNumber,
      reason: grievanceForm.reason,
      request: grievanceForm.request,
      attachmentsDoc: grievanceForm.attachmentsDoc || 'لا يوجد مستندات',
      attachmentsVideo: grievanceForm.attachmentsVideo || 'لا يوجد فيديوهات',
      attachmentsNote: grievanceForm.attachmentsNote || 'لا يوجد ملاحظات',
      attachmentsImage: grievanceForm.attachmentsImage || 'لا يوجد صور',
      date: new Date().toISOString().split('T')[0],
      status: 'تحت المراجعة'
    };

    const updatedGrievances = [newGrievance, ...grievances];
    setGrievances(updatedGrievances);
    fetch('/api/grievances', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newGrievance)
    }).catch(err => console.error("Error saving grievance to server:", err));
    addAuditLog('تقديم معروض تظلم', `تم تسجيل معروض تظلم جديد برقم ${newId} من قبل العسكري ${grievanceForm.name}`);

    if (cloudEnabled && cloudApiKey && cloudBinId) {
      setTimeout(() => {
        handleCloudSyncPush();
      }, 500);
    }

    setGrievanceSuccessMsg({ id: newId });
    // Reset form
    setGrievanceForm({
      name: '',
      militaryId: '',
      rank: '',
      sector: '',
      decisionNumber: '',
      reason: '',
      request: '',
      attachmentsDoc: '',
      attachmentsVideo: '',
      attachmentsNote: '',
      attachmentsImage: ''
    });
  };

  // --- QUERY CASE ---
  const handleQuery = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchError('');
    setSearchedCase(null);

    const trimmedQuery = searchQuery.trim().toUpperCase();
    if (!trimmedQuery) {
      setSearchError('يرجى إدخال رقم القضية للبحث.');
      return;
    }

    const found = cases.find(c => c.id.toUpperCase() === trimmedQuery);
    if (found) {
      setSearchedCase(found);
      addAuditLog('استعلام عن قضية', `تم الاستعلام بنجاح عن القضية ذات الرقم: ${trimmedQuery}`);
    } else {
      setSearchError(`لا توجد قضية عسكرية مسجلة بالرقم: ${trimmedQuery}`);
    }
  };

  // --- CASE STATUS STYLING HELPER ---
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'تحت المراجعة':
        return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800 border border-amber-300">🟡 تحت المراجعة</span>;
      case 'قيد التحقيق':
        return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-orange-100 text-orange-800 border border-orange-300">🟠 قيد التحقيق</span>;
      case 'بانتظار الجلسة':
        return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 border border-blue-300">🔵 بانتظار الجلسة</span>;
      case 'بانتظار الأدلة':
        return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800 border border-purple-300">🟣 بانتظار الأدلة</span>;
      case 'تم الفصل فيها':
        return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">🟢 تم الفصل فيها</span>;
      case 'مغلقة':
        return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-800 border border-slate-300">⚪ مغلقة</span>;
      case 'مرفوضة':
        return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-rose-100 text-rose-800 border border-rose-300">🔴 مرفوضة</span>;
      case 'مؤجلة':
        return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-800 border border-indigo-300">⏳ مؤجلة</span>;
      default:
        return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">غير معروف</span>;
    }
  };

  const getGrievanceStatusBadge = (status: string) => {
    switch (status) {
      case 'تحت المراجعة':
        return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-amber-100 text-amber-800 border border-amber-300">🟡 تحت المراجعة</span>;
      case 'مقبول':
        return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">🟢 مقبول</span>;
      case 'مرفوض':
        return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-rose-100 text-rose-800 border border-rose-300">🔴 مرفوض</span>;
      case 'إعادة للمراجعة':
        return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-800 border border-indigo-300">🔵 إعادة للمراجعة</span>;
      case 'مغلق':
        return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-800 border border-slate-300">⚪ مغلق</span>;
      default:
        return <span className="px-3 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">غير معروف</span>;
    }
  };

  // Toggle notes accordion
  const toggleNote = (num: number) => {
    setExpandedNotes(prev => ({
      ...prev,
      [num]: !prev[num]
    }));
  };

  return (
      <div className="min-h-screen flex flex-col bg-[#f5ebd6] text-[#3b2a22]">
      
      {/* 1. UNIFIED NAVIGATION HEADER MATCHING THE IMAGE EXACTLY */}
      <header className="bg-[#3b2a22] text-[#f5ebd6] border-b-2 border-[#c5a065] sticky top-0 z-40 shadow-xl">
        {/* Row 1: Logo, Title, and Actions */}
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col md:flex-row justify-between items-center gap-3">
          
          {/* RIGHT SECTION (Arabic RTL standard): Logo & Department Info */}
          <div className="flex items-center gap-3 order-1 md:order-2">
            <div className="text-right">
              <h1 className="text-base lg:text-lg font-bold text-white font-amiri tracking-wide leading-tight">
                قسم الشؤون القضائية العسكرية
              </h1>
              <p className="text-[11px] text-[#c5a065] font-bold tracking-wider leading-none mt-1">
                البوابة الإلكترونية الرسمية
              </p>
            </div>
            
            {/* Circular Gold Seal Logo */}
            <div className="relative w-11 h-11 bg-gradient-to-br from-[#e4be7a] via-[#c5a065] to-[#aa7c11] border border-[#fffef5]/40 rounded-full flex items-center justify-center shadow-lg">
              <svg className="w-6.5 h-6.5 text-[#1e1511]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3v17" />
                <path d="M5 7h14" />
                <path d="M5 7l2 8c0 1.5 1.5 1.5 2 0l1-8" />
                <path d="M19 7l-2 8c0 1.5-1.5 1.5-2 0l-1-8" />
                <path d="M9 20h6" />
              </svg>
            </div>
          </div>

          {/* LEFT SECTION: Login / Session / Notifications / Date */}
          <div className="flex items-center gap-3 order-2 md:order-1 w-full md:w-auto justify-between md:justify-start">
            <div className="flex items-center gap-2">
              {/* Notification Bell Dropdown */}
              <div className="relative">
                <button 
                  onClick={() => setShowNotificationMenu(!showNotificationMenu)}
                  className="relative bg-slate-950/40 hover:bg-[#5a3e2e] border border-[#c5a065]/30 p-2 rounded-md text-amber-400 hover:text-amber-300 transition"
                  title="مركز الإشعارات القضائية العسكرية"
                >
                  <Bell className="w-4 h-4" />
                  {notifications.some(n => !n.read) && (
                    <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-rose-600 text-white rounded-full text-[8px] font-bold flex items-center justify-center animate-bounce">
                      {notifications.filter(n => !n.read).length}
                    </span>
                  )}
                </button>

                {showNotificationMenu && (
                  <div className="absolute right-0 lg:left-0 lg:right-auto mt-2 w-80 bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden z-50 text-right animate-scaleUp">
                    <div className="bg-slate-900 text-white p-3 flex justify-between items-center border-b border-amber-500">
                      <h4 className="text-xs font-bold font-amiri">🔔 مركز الإشعارات القضائية</h4>
                      <button 
                        onClick={() => {
                          setNotifications(notifications.map(n => ({ ...n, read: true })));
                        }}
                        className="text-[9px] bg-slate-800 hover:bg-slate-700 text-amber-400 px-2 py-1 rounded font-bold transition"
                      >
                        تحديد الكل كمقروء
                      </button>
                    </div>
                    <div className="max-h-64 overflow-y-auto divide-y divide-slate-100">
                      {notifications.length === 0 ? (
                        <p className="p-4 text-xs text-slate-400 font-semibold text-center">لا توجد إشعارات جديدة حالياً.</p>
                      ) : (
                        notifications.map(n => (
                          <div 
                            key={n.id} 
                            onClick={() => {
                              setNotifications(notifications.map(notif => notif.id === n.id ? { ...notif, read: true } : notif));
                            }}
                            className={`p-3 hover:bg-slate-50 transition cursor-pointer ${!n.read ? 'bg-amber-50/40 font-bold border-r-2 border-amber-500' : ''}`}
                          >
                            <div className="flex justify-between items-start gap-2 mb-1">
                              <span className="text-xs text-slate-800 font-bold">{n.title}</span>
                              <span className="text-[9px] text-slate-400 font-bold whitespace-nowrap">{n.timestamp}</span>
                            </div>
                            <p className="text-[10px] text-slate-500 font-medium leading-relaxed">{n.content}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {currentUser === 'visitor' ? (
                <button 
                  onClick={() => setActiveTab('login')}
                  className="bg-[#c5a065] text-[#1e1511] hover:bg-[#b08b53] px-4 py-1.5 rounded text-xs font-extrabold transition-all duration-200 hover:shadow-lg"
                >
                  دخول القضاة
                </button>
              ) : (
                <div className="flex items-center gap-1.5">
                  <span 
                    onClick={() => setActiveTab('admin')}
                    className={`px-2.5 py-1 rounded-md text-[10px] font-bold border cursor-pointer flex items-center gap-1 ${
                      currentUser === 'chief' 
                        ? 'bg-amber-950/80 border-[#c5a065] text-[#c5a065]' 
                        : 'bg-slate-900 border-slate-700 text-blue-300'
                    }`}
                  >
                    <Shield className="w-3 h-3 text-[#c5a065]" />
                    {currentUser === 'chief' ? 'رئيس القضاة' : 'قاضي عسكري'}
                  </span>
                  <button 
                    onClick={handleLogout}
                    className="bg-rose-950/80 hover:bg-rose-900 text-rose-300 hover:text-white border border-rose-800 px-2 py-1 rounded-md text-[10px] font-bold transition flex items-center gap-0.5"
                  >
                    <LogOut className="w-3 h-3" />
                    خروج
                  </button>
                </div>
              )}
            </div>

            <div className="text-left hidden md:block border-r border-[#5a3e2e] pr-3">
              <p className="text-[10px] text-[#f5ebd6]/60 font-semibold">{new Date().toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
              <p className="text-[9px] text-[#c5a065]/80 font-bold tracking-wide">العدل أساس الانضباط</p>
            </div>
          </div>
        </div>

        {/* Row 2: Sub-Navigation Menu with wrapping, larger buttons, and NO scrollbar */}
        <div className="w-full bg-[#2d1f19] border-t border-[#c5a065]/20 py-2">
          <div className="max-w-7xl mx-auto px-4 flex flex-wrap justify-center items-center gap-2 lg:gap-3">
            <button 
              onClick={() => setActiveTab('home')}
              className={`px-4 py-2 text-xs lg:text-sm font-bold rounded transition-all duration-200 ${
                activeTab === 'home' 
                  ? 'bg-[#c5a065] text-[#1e1511] font-extrabold shadow-md border border-[#fffef5]/30 scale-105' 
                  : 'hover:bg-[#5a3e2e] text-[#f5ebd6]/90 hover:text-white hover:scale-105'
              }`}
            >
              الرئيسية
            </button>
            <button 
              onClick={() => setActiveTab('file-case')}
              className={`px-4 py-2 text-xs lg:text-sm font-bold rounded transition-all duration-200 ${
                activeTab === 'file-case' 
                  ? 'bg-[#c5a065] text-[#1e1511] font-extrabold shadow-md border border-[#fffef5]/30 scale-105' 
                  : 'hover:bg-[#5a3e2e] text-[#f5ebd6]/90 hover:text-white hover:scale-105'
              }`}
            >
              رفع قضية
            </button>
            <button 
              onClick={() => setActiveTab('file-grievance')}
              className={`px-4 py-2 text-xs lg:text-sm font-bold rounded transition-all duration-200 ${
                activeTab === 'file-grievance' 
                  ? 'bg-[#c5a065] text-[#1e1511] font-extrabold shadow-md border border-[#fffef5]/30 scale-105' 
                  : 'hover:bg-[#5a3e2e] text-[#f5ebd6]/90 hover:text-white hover:scale-105'
              }`}
            >
              رفع تظلم
            </button>
            <button 
              onClick={() => setActiveTab('query-case')}
              className={`px-4 py-2 text-xs lg:text-sm font-bold rounded transition-all duration-200 ${
                activeTab === 'query-case' 
                  ? 'bg-[#c5a065] text-[#1e1511] font-extrabold shadow-md border border-[#fffef5]/30 scale-105' 
                  : 'hover:bg-[#5a3e2e] text-[#f5ebd6]/90 hover:text-white hover:scale-105'
              }`}
            >
              استعلام
            </button>
            <button 
              onClick={() => setActiveTab('violations')}
              className={`px-4 py-2 text-xs lg:text-sm font-bold rounded transition-all duration-200 ${
                activeTab === 'violations' 
                  ? 'bg-[#c5a065] text-[#1e1511] font-extrabold shadow-md border border-[#fffef5]/30 scale-105' 
                  : 'hover:bg-[#5a3e2e] text-[#f5ebd6]/90 hover:text-white hover:scale-105'
              }`}
            >
              المخالفات
            </button>
            <button 
              onClick={() => setActiveTab('members')}
              className={`px-4 py-2 text-xs lg:text-sm font-bold rounded transition-all duration-200 ${
                activeTab === 'members' 
                  ? 'bg-[#c5a065] text-[#1e1511] font-extrabold shadow-md border border-[#fffef5]/30 scale-105' 
                  : 'hover:bg-[#5a3e2e] text-[#f5ebd6]/90 hover:text-white hover:scale-105'
              }`}
            >
              أعضاء القسم
            </button>
            <button 
              onClick={() => setActiveTab('announcements')}
              className={`px-4 py-2 text-xs lg:text-sm font-bold rounded transition-all duration-200 ${
                activeTab === 'announcements' 
                  ? 'bg-[#c5a065] text-[#1e1511] font-extrabold shadow-md border border-[#fffef5]/30 scale-105' 
                  : 'hover:bg-[#5a3e2e] text-[#f5ebd6]/90 hover:text-white hover:scale-105'
              }`}
            >
              الإعلانات
            </button>
            <button 
              onClick={() => setActiveTab('contact')}
              className={`px-4 py-2 text-xs lg:text-sm font-bold rounded transition-all duration-200 ${
                activeTab === 'contact' 
                  ? 'bg-[#c5a065] text-[#1e1511] font-extrabold shadow-md border border-[#fffef5]/30 scale-105' 
                  : 'hover:bg-[#5a3e2e] text-[#f5ebd6]/90 hover:text-white hover:scale-105'
              }`}
            >
              التواصل
            </button>
            <button 
              onClick={() => setActiveTab('precedents')}
              className={`px-4 py-2 text-xs lg:text-sm font-bold rounded transition-all duration-200 ${
                activeTab === 'precedents' 
                  ? 'bg-[#c5a065] text-[#1e1511] font-extrabold shadow-md border border-[#fffef5]/30 scale-105' 
                  : 'hover:bg-[#5a3e2e] text-[#f5ebd6]/90 hover:text-white hover:scale-105'
              }`}
            >
              مستودع السوابق
            </button>
            <button 
              onClick={() => setActiveTab('chatbot')}
              className={`px-4 py-2 text-xs lg:text-sm font-bold rounded transition-all duration-200 ${
                activeTab === 'chatbot' 
                  ? 'bg-[#c5a065] text-[#1e1511] font-extrabold shadow-md border border-[#fffef5]/30 scale-105' 
                  : 'hover:bg-[#5a3e2e] text-[#f5ebd6]/90 hover:text-white hover:scale-105'
              }`}
            >
              شات سنتر
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 py-6">

        {/* ==================== 5.1 HOME TAB ==================== */}
        {activeTab === 'home' && (
          <div className="space-y-6 animate-fadeIn">
            
            {/* Supreme Department Hero Card */}
            <div className="premium-card p-8 text-center bg-gradient-to-b from-[#fdfbf7] via-[#f7f2e7] to-[#eee4d0] border-2 border-[#c5a065] relative overflow-hidden shadow-xl rounded-xl">
              
              {/* Decorative Corner Ornaments */}
              <div className="absolute top-2 right-2 text-[#c5a065] opacity-40 font-serif text-xl">❖</div>
              <div className="absolute top-2 left-2 text-[#c5a065] opacity-40 font-serif text-xl">❖</div>
              <div className="absolute bottom-2 right-2 text-[#c5a065] opacity-40 font-serif text-xl">❖</div>
              <div className="absolute bottom-2 left-2 text-[#c5a065] opacity-40 font-serif text-xl">❖</div>

              {/* Top Seal Emblem Badge */}
              <div className="inline-flex items-center gap-2 bg-[#3b2a22] text-[#f5ebd6] text-xs font-bold px-5 py-1.5 rounded-full border border-[#c5a065] shadow-inner mb-4">
                <Shield className="w-4 h-4 text-[#c5a065]" />
                بوابة وزارة الدفاع والقضاء العسكري - NICE CITY
              </div>
              
              {/* Large Gold Balance Seal */}
              <div className="mx-auto w-28 h-28 bg-gradient-to-br from-[#e4be7a] via-[#c5a065] to-[#aa7c11] border-4 border-double border-[#fffef5] rounded-full flex items-center justify-center shadow-lg my-4 animate-scaleUp hover:rotate-3 transition-transform duration-300 cursor-pointer">
                <svg className="w-16 h-16 text-[#fffef5] drop-shadow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3v17" />
                  <path d="M5 7h14" />
                  <path d="M5 7l2 8c0 1.5 1.5 1.5 2 0l1-8" />
                  <path d="M19 7l-2 8c0 1.5-1.5 1.5-2 0l-1-8" />
                  <path d="M9 20h6" />
                </svg>
              </div>
              
              {/* Grand Amiri Calligraphic Title */}
              <h2 className="text-3xl lg:text-5xl font-bold font-amiri text-[#3b2a22] tracking-wide mt-6 mb-3 drop-shadow-sm leading-tight">
                قسم الشؤون القضائية العسكرية
              </h2>
              
              {/* Subtle line divider under title */}
              <div className="w-56 h-0.5 bg-gradient-to-r from-transparent via-[#c5a065] to-transparent my-4 mx-auto"></div>
              
              {/* Sub-text and Quick Actions container */}
              <div className="max-w-4xl mx-auto mt-4">
                <p className="text-slate-700 text-sm lg:text-base leading-relaxed font-semibold">
                  يسر قسم الشؤون القضائية العسكرية أن يرحب بك في البوابة الإلكترونية الرسمية، لتقديم ومتابعة المعاملات واللوائح القضائية لمدينة <span className="text-[#c5a065] font-bold">NICE CITY</span>.
                </p>
                
                {/* Center Quick action buttons */}
                <div className="mt-8 flex flex-wrap justify-center gap-4">
                  <button 
                    onClick={() => setActiveTab('file-case')}
                    className="bg-[#3b2a22] hover:bg-[#5a3e2e] text-[#f5ebd6] text-xs lg:text-sm font-bold px-6 py-3 rounded-md transition shadow-md hover:scale-[1.02] active:scale-95 flex items-center gap-2 border-2 border-[#c5a065]"
                  >
                    <Scale className="w-4 h-4 text-[#c5a065]" />
                    رفع دعوى جديدة
                  </button>
                  <button 
                    onClick={() => setActiveTab('file-grievance')}
                    className="bg-[#5a3e2e] hover:bg-[#3b2a22] text-[#f5ebd6] text-xs lg:text-sm font-bold px-6 py-3 rounded-md transition shadow-md hover:scale-[1.02] active:scale-95 flex items-center gap-2 border border-[#c5a065]/50"
                  >
                    <FileText className="w-4 h-4 text-[#c5a065]" />
                    تقديم معروض تظلم
                  </button>
                  <button 
                    onClick={() => setActiveTab('query-case')}
                    className="bg-white hover:bg-slate-50 text-[#3b2a22] text-xs lg:text-sm font-bold px-6 py-3 rounded-md transition shadow-md hover:scale-[1.02] active:scale-95 flex items-center gap-2 border border-[#3b2a22]"
                  >
                    <Search className="w-4 h-4 text-[#c5a065]" />
                    استعلام عن قضية
                  </button>
                </div>
              </div>
            </div>

            {/* Department Vision and Scope */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Vision Card */}
              <div className="premium-card p-6">
                <div className="flex items-center gap-3 border-b-2 border-[#c5a065] pb-4 mb-4">
                  <div className="bg-[#3b2a22] p-2 rounded-lg text-[#c5a065] border border-[#c5a065]">
                    <Shield className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-950">رؤية القسم</h3>
                </div>
                <p className="text-slate-600 text-sm leading-relaxed mb-4">
                  تحقيق العدالة العسكرية المطلقة، وصون الحقوق الوظيفية والشخصية لأعضاء القطاع الأمني، وتعزيز الانضباط التام والولاء بين كافة منتسبي القطاعات العسكرية داخل المدينة، لضمان هيبة ومصداقية جهاز إنفاذ القانون.
                </p>
                <div className="bg-amber-50 border-r-4 border-amber-600 p-3 rounded-l-md">
                  <p className="text-xs text-amber-800 font-semibold italic">
                    "الانضباط العسكري أساس نجاح المنظومة الأمنية، والعدل يضمن بقاء الهيبة وثقة الأفراد."
                  </p>
                </div>
              </div>

              {/* Scope Card */}
              <div className="premium-card p-6">
                <div className="flex items-center gap-3 border-b-2 border-[#c5a065] pb-4 mb-4">
                  <div className="bg-[#3b2a22] p-2 rounded-lg text-[#c5a065] border border-[#c5a065]">
                    <Scale className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-950">اختصاصات القسم</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs lg:text-sm text-slate-600 font-semibold">
                  <div className="flex items-center gap-1.5 p-1.5 bg-slate-50 rounded">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600"></span>
                    استقبال الدعاوى العسكرية
                  </div>
                  <div className="flex items-center gap-1.5 p-1.5 bg-slate-50 rounded">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600"></span>
                    النظر في التظلمات والطعون
                  </div>
                  <div className="flex items-center gap-1.5 p-1.5 bg-slate-50 rounded">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600"></span>
                    التحقيق في المخالفات العسكرية
                  </div>
                  <div className="flex items-center gap-1.5 p-1.5 bg-slate-50 rounded">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600"></span>
                    إصدار الأحكام والقرارات
                  </div>
                  <div className="flex items-center gap-1.5 p-1.5 bg-slate-50 rounded">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600"></span>
                    حفظ وأرشفة القضايا وسجلات الطاعة
                  </div>
                  <div className="flex items-center gap-1.5 p-1.5 bg-slate-50 rounded">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600"></span>
                    متابعة تنفيذ الأحكام الصادرة
                  </div>
                </div>
              </div>

            </div>

            {/* Quick Interactive Statistics Widgets */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 text-center">
                <span className="text-slate-400 text-xs font-semibold block mb-1">إجمالي القضايا</span>
                <span className="text-2xl font-extrabold text-slate-900">{cases.length}</span>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 text-center">
                <span className="text-slate-400 text-xs font-semibold block mb-1">القضايا المنتهية</span>
                <span className="text-2xl font-extrabold text-emerald-600">{cases.filter(c => c.status === 'تم الفصل فيها').length}</span>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 text-center">
                <span className="text-slate-400 text-xs font-semibold block mb-1">التظلمات المستلمة</span>
                <span className="text-2xl font-extrabold text-orange-600">{grievances.length}</span>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 text-center">
                <span className="text-slate-400 text-xs font-semibold block mb-1">أعضاء القسم النشطين</span>
                <span className="text-2xl font-extrabold text-blue-600">{members.filter(m => m.status === 'نشط').length}</span>
              </div>
            </div>

            {/* Notice Footer inside Home */}
            <div className="bg-amber-50 border-r-4 border-amber-500 rounded p-4 text-xs text-amber-900 leading-relaxed font-semibold">
              ⚠️ تنبيه قانوني: تمنح اللوائح جميع الأفراد العسكريين الحق في رفع الدعاوى ومتابعتها إلكترونياً لضمان سلامة التعاملات والشفافية. يرجى تزويد النماذج بالبيانات والأدلة الصادقة لعدم الملاحقة بجناية الشهادة الزور.
            </div>

          </div>
        )}

        {/* ==================== 5.2 WRITE CASE TAB ==================== */}
        {activeTab === 'file-case' && (
          <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
            <div className="premium-card p-6">
              <div className="flex items-center gap-3 border-b-2 border-[#c5a065] pb-4 mb-4">
                <Scale className="w-7 h-7 text-[#3b2a22]" />
                <div>
                  <h2 className="text-xl font-bold text-[#3b2a22]">رفع قضية عسكرية جديدة</h2>
                  <p className="text-xs text-slate-500 font-semibold mt-0.5">يرجى تعبئة جميع البيانات بدقة وتدوين أرقام التواصل بشكل صحيح لمتابعة طلبك.</p>
                </div>
              </div>

              {caseSuccessMsg ? (
                <div className="bg-emerald-50 border border-emerald-400 rounded-lg p-6 text-center space-y-4">
                  <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600">
                    <CheckCircle className="w-10 h-10" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">تم تسجيل قضيتك العسكرية بنجاح!</h3>
                  <p className="text-sm text-slate-600 font-medium max-w-md mx-auto">
                    تم إنشاء القضية ووضعها قيد الدراسة. يرجى تدوين رقم القضية التالي لكي تتمكن من تتبع حالتها وجلساتها مستقبلاً:
                  </p>
                  <div className="inline-block bg-slate-900 text-amber-400 font-mono text-xl px-6 py-2.5 rounded-md tracking-wider border-2 border-amber-500 shadow-md">
                    {caseSuccessMsg.id}
                  </div>
                  <div className="pt-2 flex justify-center gap-2">
                    <button 
                      onClick={() => {
                        setCaseSuccessMsg(null);
                        setActiveTab('query-case');
                        setSearchQuery(caseSuccessMsg.id);
                      }}
                      className="bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold px-4 py-2 rounded-md transition"
                    >
                      الانتقال إلى صفحة الاستعلام
                    </button>
                    <button 
                      onClick={() => setCaseSuccessMsg(null)}
                      className="text-slate-500 hover:text-slate-800 text-xs font-bold px-4 py-2"
                    >
                      تقديم دعوى أخرى
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleCaseSubmit} className="space-y-6">
                  
                  {/* Part 1: Plaintiff Information (المدعي) */}
                  <div>
                    <h3 className="text-sm font-bold text-amber-600 border-r-2 border-amber-600 pr-2 mb-3">أولاً: بيانات المدعي (مقدم الطلب)</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">الاسم الكامل للمدعي <span className="text-rose-500">*</span></label>
                        <input 
                          type="text" required
                          value={caseForm.plaintiffName}
                          onChange={(e) => setCaseForm({...caseForm, plaintiffName: e.target.value})}
                          placeholder="مثال: صالح بن محمد الرويلي"
                          className="w-full text-xs font-semibold px-3 py-2.5 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">الكود العسكري للمدعي <span className="text-rose-500">*</span></label>
                        <input 
                          type="text" required
                          value={caseForm.plaintiffMilitaryId}
                          onChange={(e) => setCaseForm({...caseForm, plaintiffMilitaryId: e.target.value})}
                          placeholder="مثال: P-1"
                          className="w-full text-xs font-semibold px-3 py-2.5 border border-[#3b2a22] rounded focus:ring-2 focus:ring-[#c5a065] focus:border-[#c5a065] outline-none bg-[#fffef5]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">الجهة والقطاع العسكري للمدعي <span className="text-rose-500">*</span></label>
                        <input 
                          type="text" required
                          value={caseForm.plaintiffDept}
                          onChange={(e) => setCaseForm({...caseForm, plaintiffDept: e.target.value})}
                          placeholder="مثال: القوات البرية / الاستخبارات"
                          className="w-full text-xs font-semibold px-3 py-2.5 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">يوزر الديسكورد للمدعي <span className="text-rose-500">*</span></label>
                        <input 
                          type="text" required
                          value={caseForm.contactPhone}
                          onChange={(e) => setCaseForm({...caseForm, contactPhone: e.target.value})}
                          placeholder="مثال: user#1234"
                          className="w-full text-xs font-semibold px-3 py-2.5 border border-[#3b2a22] rounded focus:ring-2 focus:ring-[#c5a065] focus:border-[#c5a065] outline-none bg-[#fffef5]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Part 2: Defendant Information (المدعى عليه) */}
                  <div>
                    <h3 className="text-sm font-bold text-amber-600 border-r-2 border-amber-600 pr-2 mb-3">ثانياً: بيانات المدعى عليه</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">اسم المدعى عليه / الرتبة <span className="text-rose-500">*</span></label>
                        <input 
                          type="text" required
                          value={caseForm.defendantName}
                          onChange={(e) => setCaseForm({...caseForm, defendantName: e.target.value})}
                          placeholder="مثال: ملازم أول / علي الهاشمي"
                          className="w-full text-xs font-semibold px-3 py-2.5 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">الكود العسكري للمدعى عليه (إن وجد)</label>
                        <input 
                          type="text"
                          value={caseForm.defendantMilitaryId}
                          onChange={(e) => setCaseForm({...caseForm, defendantMilitaryId: e.target.value})}
                          placeholder="مثال: P-99"
                          className="w-full text-xs font-semibold px-3 py-2.5 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">جهة أو قطاع المدعى عليه</label>
                        <input 
                          type="text"
                          value={caseForm.defendantDept}
                          onChange={(e) => setCaseForm({...caseForm, defendantDept: e.target.value})}
                          placeholder="مثال: الشرطة العسكرية"
                          className="w-full text-xs font-semibold px-3 py-2.5 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Part 3: Case Subject & Description */}
                  <div>
                    <h3 className="text-sm font-bold text-amber-600 border-r-2 border-amber-600 pr-2 mb-3">ثالثاً: تفاصيل الدعوى والموضوع</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">موضوع القضية الرئيسي <span className="text-rose-500">*</span></label>
                        <input 
                          type="text" required
                          value={caseForm.subject}
                          onChange={(e) => setCaseForm({...caseForm, subject: e.target.value})}
                          placeholder="أدخل عنواناً ملخصاً للمشكلة أو المخالفة المعنية"
                          className="w-full text-xs font-semibold px-3 py-2.5 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">وصف الواقعة وتفاصيل الدعوى</label>
                        <textarea 
                          rows={4}
                          value={caseForm.description}
                          onChange={(e) => setCaseForm({...caseForm, description: e.target.value})}
                          placeholder="اكتب هنا سرداً مفصلاً للأحداث والملابسات..."
                          className="w-full text-xs font-semibold px-3 py-2.5 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">الأدلة والمرفقات (روابط فيديو أو مستندات أو ملاحظات)</label>
                          <div className="flex gap-2 flex-wrap">
                            <input 
                              type="file" 
                              id="upload-doc" 
                              className="hidden" 
                              onChange={async (e) => { 
                                if (e.target.files && e.target.files[0]) { 
                                  setUploadingDoc(true);
                                  try {
                                    const fileUrl = await handleSmartFileUpload(e.target.files[0]);
                                    setCaseForm(prev => ({...prev, evidenceDoc: fileUrl}));
                                  } catch (err) {
                                    console.error(err);
                                  } finally {
                                    setUploadingDoc(false);
                                  }
                                } 
                              }} 
                            />
                            <button 
                              type="button"
                              disabled={uploadingDoc}
                              onClick={() => document.getElementById('upload-doc')?.click()}
                              className="bg-[#3b2a22] text-[#f5ebd6] text-xs font-bold px-4 py-2.5 rounded border border-[#c5a065] hover:bg-[#5a3e2e] transition flex items-center gap-1 disabled:opacity-50"
                            >
                              {uploadingDoc ? '⌛ جاري الرفع...' : '📎 رفع مستند'}
                            </button>

                            <input 
                              type="file" 
                              id="upload-video" 
                              accept="video/*" 
                              className="hidden" 
                              onChange={async (e) => { 
                                if (e.target.files && e.target.files[0]) { 
                                  setUploadingVideo(true);
                                  try {
                                    const fileUrl = await handleSmartFileUpload(e.target.files[0]);
                                    setCaseForm(prev => ({...prev, evidenceVideo: fileUrl}));
                                  } catch (err) {
                                    console.error(err);
                                  } finally {
                                    setUploadingVideo(false);
                                  }
                                } 
                              }} 
                            />
                            <button 
                              type="button"
                              disabled={uploadingVideo}
                              onClick={() => document.getElementById('upload-video')?.click()}
                              className="bg-[#3b2a22] text-[#f5ebd6] text-xs font-bold px-4 py-2.5 rounded border border-[#c5a065] hover:bg-[#5a3e2e] transition flex items-center gap-1 disabled:opacity-50"
                            >
                              {uploadingVideo ? '⌛ جاري الرفع...' : '🎬 رفع فيديو'}
                            </button>

                            <input 
                              type="file" 
                              id="upload-image" 
                              accept="image/*" 
                              className="hidden" 
                              onChange={async (e) => { 
                                if (e.target.files && e.target.files[0]) { 
                                  setUploadingImage(true);
                                  try {
                                    const fileUrl = await handleSmartFileUpload(e.target.files[0]);
                                    setCaseForm(prev => ({...prev, evidenceImage: fileUrl}));
                                  } catch (err) {
                                    console.error(err);
                                  } finally {
                                    setUploadingImage(false);
                                  }
                                } 
                              }} 
                            />
                            <button 
                              type="button"
                              disabled={uploadingImage}
                              onClick={() => document.getElementById('upload-image')?.click()}
                              className="bg-[#3b2a22] text-[#f5ebd6] text-xs font-bold px-4 py-2.5 rounded border border-[#c5a065] hover:bg-[#5a3e2e] transition flex items-center gap-1 disabled:opacity-50"
                            >
                              {uploadingImage ? '⌛ جاري الرفع...' : '🖼️ رفع صورة'}
                            </button>

                            <button 
                              type="button"
                              onClick={() => setCaseForm({...caseForm, evidenceNote: caseForm.evidenceNote + ' [ملاحظة جديدة]'})}
                              className="bg-[#3b2a22] text-[#f5ebd6] text-xs font-bold px-4 py-2.5 rounded border border-[#c5a065] hover:bg-[#5a3e2e] transition"
                            >
                              📝 ملاحظة
                            </button>
                          </div>

                          {/* Currently Uploaded Attachments Badge List */}
                          {(caseForm.evidenceDoc || caseForm.evidenceVideo || caseForm.evidenceImage) && (
                            <div className="mt-3 p-3 bg-emerald-50/50 text-emerald-800 border border-emerald-200 rounded text-xs space-y-2">
                              <div className="font-extrabold flex items-center gap-1 text-slate-800">
                                <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                المرفقات التي تم رفعها بنجاح للجنة القضائية:
                              </div>
                              <div className="space-y-1 bg-white p-2 rounded border border-emerald-100 font-medium">
                                {caseForm.evidenceDoc && (
                                  <div className="flex items-center justify-between text-slate-700">
                                    <span>📄 مستند: <span className="font-mono text-[11px] text-amber-700 font-bold">{caseForm.evidenceDoc.split('/').pop()}</span></span>
                                    <button type="button" onClick={() => setCaseForm({...caseForm, evidenceDoc: ''})} className="text-rose-500 hover:text-rose-700 font-extrabold text-[11px]">حذف</button>
                                  </div>
                                )}
                                {caseForm.evidenceVideo && (
                                  <div className="flex items-center justify-between text-slate-700">
                                    <span>🎬 فيديو: <span className="font-mono text-[11px] text-amber-700 font-bold">{caseForm.evidenceVideo.split('/').pop()}</span></span>
                                    <button type="button" onClick={() => setCaseForm({...caseForm, evidenceVideo: ''})} className="text-rose-500 hover:text-rose-700 font-extrabold text-[11px]">حذف</button>
                                  </div>
                                )}
                                {caseForm.evidenceImage && (
                                  <div className="flex items-center justify-between text-slate-700">
                                    <span>🖼️ صورة: <span className="font-mono text-[11px] text-amber-700 font-bold">{caseForm.evidenceImage.split('/').pop()}</span></span>
                                    <button type="button" onClick={() => setCaseForm({...caseForm, evidenceImage: ''})} className="text-rose-500 hover:text-rose-700 font-extrabold text-[11px]">حذف</button>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}

                          <input 
                            type="text"
                            value={caseForm.evidenceNote}
                            onChange={(e) => setCaseForm({...caseForm, evidenceNote: e.target.value})}
                            placeholder="ضع روابط الأدلة أو وصفاً لها هنا بعد الرفع"
                            className="w-full text-xs font-semibold px-3 py-2.5 border border-[#3b2a22] rounded focus:ring-2 focus:ring-[#c5a065] focus:border-[#c5a065] outline-none bg-[#fffef5] mt-2"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">أسماء الشهود (إن وجد)</label>
                          <input 
                            type="text"
                            value={caseForm.witnesses}
                            onChange={(e) => setCaseForm({...caseForm, witnesses: e.target.value})}
                            placeholder="مثال: الرقيب الأول سليمان الرويس"
                            className="w-full text-xs font-semibold px-3 py-2.5 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Submission buttons */}
                  <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                    <button 
                      type="button"
                      onClick={() => setActiveTab('home')}
                      className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold px-5 py-3 rounded transition"
                    >
                      إلغاء الرجوع للرئيسية
                    </button>
                    <button 
                      type="submit"
                      className="bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold px-6 py-3 rounded transition shadow flex items-center gap-1.5"
                    >
                      <FileCheck className="w-4 h-4" />
                      إرسال القضية وتوليد رقم المتابعة
                    </button>
                  </div>

                </form>
              )}
            </div>
          </div>
        )}

        {/* ==================== 5.3 WRITE GRIEVANCE TAB ==================== */}
        {activeTab === 'file-grievance' && (
          <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
            <div className="premium-card p-6">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-4">
                <FileText className="w-7 h-7 text-amber-600" />
                <div>
                  <h2 className="text-xl font-bold text-slate-900">رفع معروض تظلم جديد</h2>
                  <p className="text-xs text-slate-500 font-semibold mt-0.5">يستخدم هذا النموذج لمن يرغب في الاعتراض على قرار أو عقوبة أو إجراء إداري صادر ضده.</p>
                </div>
              </div>

              {grievanceSuccessMsg ? (
                <div className="bg-emerald-50 border border-emerald-400 rounded-lg p-6 text-center space-y-4">
                  <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto text-emerald-600">
                    <CheckCircle className="w-10 h-10" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">تم تسجيل معروض التظلم بنجاح!</h3>
                  <p className="text-sm text-slate-600 font-medium max-w-md mx-auto">
                    تم رفع معروض تظلمك لمراجعته من قبل رئيس القضاة أو اللجان القضائية العسكرية المختصة. رقم المتابعة الخاص بالتظلم هو:
                  </p>
                  <div className="inline-block bg-slate-900 text-amber-400 font-mono text-xl px-6 py-2.5 rounded-md tracking-wider border-2 border-amber-500 shadow-md">
                    {grievanceSuccessMsg.id}
                  </div>
                  <div className="pt-2">
                    <p className="text-xs text-slate-500 font-bold mb-3">يمكنك متابعة التظلم عبر التحدث مع الدائرة أو مراجعة لوحة تحكم القسم.</p>
                    <button 
                      onClick={() => setGrievanceSuccessMsg(null)}
                      className="bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold px-4 py-2 rounded-md transition"
                    >
                      تقديم معروض تظلم آخر
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleGrievanceSubmit} className="space-y-6">
                  
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">الاسم بالكامل <span className="text-rose-500">*</span></label>
                      <input 
                        type="text" required
                        value={grievanceForm.name}
                        onChange={(e) => setGrievanceForm({...grievanceForm, name: e.target.value})}
                        placeholder="مثال: يوسف الدوسري"
                        className="w-full text-xs font-semibold px-3 py-2.5 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">الكود العسكري <span className="text-rose-500">*</span></label>
                      <input 
                        type="text" required
                        value={grievanceForm.militaryId}
                        onChange={(e) => setGrievanceForm({...grievanceForm, militaryId: e.target.value})}
                        placeholder="مثال: P-1"
                        className="w-full text-xs font-semibold px-3 py-2.5 border border-[#3b2a22] rounded focus:ring-2 focus:ring-[#c5a065] focus:border-[#c5a065] outline-none bg-[#fffef5]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">الرتبة الحالية</label>
                      <input 
                        type="text"
                        value={grievanceForm.rank}
                        onChange={(e) => setGrievanceForm({...grievanceForm, rank: e.target.value})}
                        placeholder="مثال: Officer I"
                        className="w-full text-xs font-semibold px-3 py-2.5 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">القطاع / الإدارة العسكرية</label>
                      <input 
                        type="text"
                        value={grievanceForm.sector}
                        onChange={(e) => setGrievanceForm({...grievanceForm, sector: e.target.value})}
                        placeholder="مثال: LSPD"
                        className="w-full text-xs font-semibold px-3 py-2.5 border border-[#3b2a22] rounded focus:ring-2 focus:ring-[#c5a065] focus:border-[#c5a065] outline-none bg-[#fffef5]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">رقم القرار / العقوبة المعترض عليها</label>
                      <input 
                        type="text"
                        value={grievanceForm.decisionNumber}
                        onChange={(e) => setGrievanceForm({...grievanceForm, decisionNumber: e.target.value})}
                        placeholder="مثال: DEC-9981"
                        className="w-full text-xs font-semibold px-3 py-2.5 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">المرفقات أو الملفات المساعدة</label>
                      <div className="flex gap-2 flex-wrap mb-2">
                        <input 
                          type="file" 
                          id="grievance-upload-doc" 
                          className="hidden" 
                          onChange={async (e) => { 
                            if (e.target.files && e.target.files[0]) { 
                              setUploadingDoc(true);
                              try {
                                const fileUrl = await handleSmartFileUpload(e.target.files[0]);
                                setGrievanceForm(prev => ({...prev, attachmentsDoc: fileUrl}));
                              } catch (err) {
                                console.error(err);
                              } finally {
                                setUploadingDoc(false);
                              }
                            } 
                          }} 
                        />
                        <button 
                          type="button"
                          disabled={uploadingDoc}
                          onClick={() => document.getElementById('grievance-upload-doc')?.click()}
                          className="bg-[#3b2a22] text-[#f5ebd6] text-xs font-bold px-3 py-2 rounded border border-[#c5a065] hover:bg-[#5a3e2e] transition flex items-center gap-1 disabled:opacity-50"
                        >
                          {uploadingDoc ? '⌛ جاري الرفع...' : '📎 رفع ملف / مستند'}
                        </button>

                        <input 
                          type="file" 
                          id="grievance-upload-video" 
                          accept="video/*" 
                          className="hidden" 
                          onChange={async (e) => { 
                            if (e.target.files && e.target.files[0]) { 
                              setUploadingVideo(true);
                              try {
                                const fileUrl = await handleSmartFileUpload(e.target.files[0]);
                                setGrievanceForm(prev => ({...prev, attachmentsVideo: fileUrl}));
                              } catch (err) {
                                console.error(err);
                              } finally {
                                setUploadingVideo(false);
                              }
                            } 
                          }} 
                        />
                        <button 
                          type="button"
                          disabled={uploadingVideo}
                          onClick={() => document.getElementById('grievance-upload-video')?.click()}
                          className="bg-[#3b2a22] text-[#f5ebd6] text-xs font-bold px-3 py-2 rounded border border-[#c5a065] hover:bg-[#5a3e2e] transition flex items-center gap-1 disabled:opacity-50"
                        >
                          {uploadingVideo ? '⌛ جاري الرفع...' : '🎬 رفع فيديو'}
                        </button>

                        <input 
                          type="file" 
                          id="grievance-upload-image" 
                          accept="image/*" 
                          className="hidden" 
                          onChange={async (e) => { 
                            if (e.target.files && e.target.files[0]) { 
                              setUploadingImage(true);
                              try {
                                const fileUrl = await handleSmartFileUpload(e.target.files[0]);
                                setGrievanceForm(prev => ({...prev, attachmentsImage: fileUrl}));
                              } catch (err) {
                                console.error(err);
                              } finally {
                                setUploadingImage(false);
                              }
                            } 
                          }} 
                        />
                        <button 
                          type="button"
                          disabled={uploadingImage}
                          onClick={() => document.getElementById('grievance-upload-image')?.click()}
                          className="bg-[#3b2a22] text-[#f5ebd6] text-xs font-bold px-3 py-2 rounded border border-[#c5a065] hover:bg-[#5a3e2e] transition flex items-center gap-1 disabled:opacity-50"
                        >
                          {uploadingImage ? '⌛ جاري الرفع...' : '🖼️ رفع صورة'}
                        </button>
                      </div>

                      {/* Currently Uploaded Attachments Badge List */}
                      {(grievanceForm.attachmentsDoc || grievanceForm.attachmentsVideo || grievanceForm.attachmentsImage) && (
                        <div className="mt-3 p-3 bg-emerald-50/50 text-emerald-800 border border-emerald-200 rounded text-xs space-y-2 mb-2">
                          <div className="font-extrabold flex items-center gap-1 text-slate-800">
                            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            المرفقات التي تم رفعها بنجاح مع معروض التظلم:
                          </div>
                          <div className="space-y-1 bg-white p-2 rounded border border-emerald-100 font-medium">
                            {grievanceForm.attachmentsDoc && (
                              <div className="flex items-center justify-between text-slate-700">
                                <span>📄 مستند: <span className="font-mono text-[11px] text-amber-700 font-bold">{grievanceForm.attachmentsDoc.split('/').pop()}</span></span>
                                <button type="button" onClick={() => setGrievanceForm({...grievanceForm, attachmentsDoc: ''})} className="text-rose-500 hover:text-rose-700 font-extrabold text-[11px]">حذف</button>
                              </div>
                            )}
                            {grievanceForm.attachmentsVideo && (
                              <div className="flex items-center justify-between text-slate-700">
                                <span>🎬 فيديو: <span className="font-mono text-[11px] text-amber-700 font-bold">{grievanceForm.attachmentsVideo.split('/').pop()}</span></span>
                                <button type="button" onClick={() => setGrievanceForm({...grievanceForm, attachmentsVideo: ''})} className="text-rose-500 hover:text-rose-700 font-extrabold text-[11px]">حذف</button>
                              </div>
                            )}
                            {grievanceForm.attachmentsImage && (
                              <div className="flex items-center justify-between text-slate-700">
                                <span>🖼️ صورة: <span className="font-mono text-[11px] text-amber-700 font-bold">{grievanceForm.attachmentsImage.split('/').pop()}</span></span>
                                <button type="button" onClick={() => setGrievanceForm({...grievanceForm, attachmentsImage: ''})} className="text-rose-500 hover:text-rose-700 font-extrabold text-[11px]">حذف</button>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      <input 
                        type="text"
                        value={grievanceForm.attachmentsDoc || ''}
                        onChange={(e) => setGrievanceForm({...grievanceForm, attachmentsDoc: e.target.value})}
                        placeholder="ضع هنا روابط أو وصف للملفات المرفوعة"
                        className="w-full text-xs font-semibold px-3 py-2.5 border border-[#3b2a22] rounded focus:ring-2 focus:ring-[#c5a065] focus:border-[#c5a065] outline-none bg-[#fffef5]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">أسباب التظلم بالتفصيل <span className="text-rose-500">*</span></label>
                    <textarea 
                      rows={4} required
                      value={grievanceForm.reason}
                      onChange={(e) => setGrievanceForm({...grievanceForm, reason: e.target.value})}
                      placeholder="اشرح بالتفصيل أسباب اعتراضك ولماذا تعتبر القرار مجحفاً أو غير قانوني..."
                      className="w-full text-xs font-semibold px-3 py-2.5 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">الطلب المطلوب تحقيقه من الدائرة العسكرية</label>
                    <textarea 
                      rows={2}
                      value={grievanceForm.request}
                      onChange={(e) => setGrievanceForm({...grievanceForm, request: e.target.value})}
                      placeholder="مثال: إعادة المحاكمة، إسقاط نقاط المخالفة v3-1، أو إلغاء الإنذار..."
                      className="w-full text-xs font-semibold px-3 py-2.5 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 focus:border-amber-500 outline-none"
                    />
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                    <button 
                      type="button"
                      onClick={() => setActiveTab('home')}
                      className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold px-5 py-3 rounded transition"
                    >
                      إلغاء الرجوع للرئيسية
                    </button>
                    <button 
                      type="submit"
                      className="bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold px-6 py-3 rounded transition shadow flex items-center gap-1.5"
                    >
                      <FileCheck className="w-4 h-4" />
                      إرسال معروض التظلم وتوليد رقم المتابعة
                    </button>
                  </div>

                </form>
              )}

            </div>
          </div>
        )}

        {/* ==================== 5.4 QUERY CASES TAB ==================== */}
        {activeTab === 'query-case' && (
          <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
            <div className="premium-card p-6">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-4">
                <Search className="w-7 h-7 text-amber-600" />
                <div>
                  <h2 className="text-xl font-bold text-slate-900">الاستعلام الإلكتروني عن القضايا العسكرية</h2>
                  <p className="text-xs text-slate-500 font-semibold mt-0.5">أدخل رقم القضية الكامل للبحث في الأرشيف والحصول على تفاصيل التحقيق، الأحكام، وحالة الجلسات الحالية.</p>
                </div>
              </div>

              {/* Inquiry form */}
              <form onSubmit={handleQuery} className="bg-slate-900 p-4 rounded-lg flex flex-col md:flex-row gap-3">
                <div className="flex-grow">
                  <input 
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="أدخل رقم القضية مثال: MC-2026-0001"
                    className="w-full text-sm font-bold bg-slate-800 text-white placeholder-slate-400 px-4 py-3 rounded border border-slate-700 outline-none focus:ring-1 focus:ring-amber-500 uppercase font-mono tracking-wider"
                  />
                </div>
                <button 
                  type="submit"
                  className="bg-amber-600 hover:bg-amber-500 text-white text-xs lg:text-sm font-bold px-6 py-3 rounded transition flex items-center justify-center gap-1.5"
                >
                  <Search className="w-4 h-4" />
                  استعلام والبحث بالأرشيف
                </button>
              </form>

              {searchError && (
                <div className="bg-rose-50 border border-rose-300 text-rose-800 rounded p-4 text-xs font-bold flex items-center gap-2 mt-4 animate-shake">
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  {searchError}
                </div>
              )}

              {/* Query Result Sheet */}
              {searchedCase && (
                <div className="mt-6 border border-slate-300 rounded-lg bg-white overflow-hidden shadow-lg animate-slideUp">
                  
                  {/* Decree/Case Sheet Header */}
                  <div className="bg-slate-900 text-white p-5 border-b border-amber-500 flex justify-between items-start gap-4">
                    <div>
                      <span className="bg-amber-500 text-slate-950 font-extrabold text-[10px] uppercase px-2 py-0.5 rounded tracking-wide">
                        مستند رسمي معتمد
                      </span>
                      <h3 className="text-lg font-bold mt-1 font-amiri">ملف الدعوى العسكرية رقم: <span className="font-mono text-amber-400">{searchedCase.id}</span></h3>
                      <p className="text-xs text-slate-300">قسم الشؤون القضائية العسكرية • مدينة NICE CITY</p>
                    </div>
                    <div>
                      {getStatusBadge(searchedCase.status)}
                    </div>
                  </div>

                  {/* Legal Sheet Content */}
                  <div className="p-6 space-y-6">
                    
                    {/* Dates & Judge */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-3 rounded border border-slate-200 text-xs text-slate-600 font-semibold">
                      <div>
                        <span className="text-slate-400 block text-[10px]">تاريخ ووقت التسجيل</span>
                        <span>{searchedCase.date} | {searchedCase.time}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">تاريخ الواقعة</span>
                        <span>{searchedCase.eventDate}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">القاضي العسكري المختص</span>
                        <span className="text-slate-900 font-bold">{searchedCase.judgeInCharge}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px]">نوع الدعوى</span>
                        <span className="text-amber-700 font-bold">{searchedCase.caseType}</span>
                      </div>
                    </div>

                    {/* Parties involved */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Plaintiff (المدعي) */}
                      <div className="border border-slate-200 rounded p-4 bg-slate-50/50">
                        <span className="text-xs text-amber-700 font-bold block mb-2 border-b border-slate-100 pb-1">👤 المدعي (الجهة المدعية)</span>
                        <p className="text-sm font-bold text-slate-900">{searchedCase.plaintiffName}</p>
                        <p className="text-xs text-slate-500 font-semibold mt-1">الرقم العسكري: {searchedCase.plaintiffMilitaryId}</p>
                        <p className="text-xs text-slate-500 font-semibold">الجهة/القطاع: {searchedCase.plaintiffDept}</p>
                      </div>

                      {/* Defendant (المدعى عليه) */}
                      <div className="border border-slate-200 rounded p-4 bg-slate-50/50">
                        <span className="text-xs text-amber-700 font-bold block mb-2 border-b border-slate-100 pb-1">👤 المدعى عليه (الطرف الآخر)</span>
                        <p className="text-sm font-bold text-slate-900">{searchedCase.defendantName}</p>
                        <p className="text-xs text-slate-500 font-semibold mt-1">الرقم العسكري: {searchedCase.defendantMilitaryId}</p>
                        <p className="text-xs text-slate-500 font-semibold">الجهة/القطاع: {searchedCase.defendantSector}</p>
                      </div>
                    </div>

                    {/* Subject & Description */}
                    <div className="space-y-3">
                      <div className="border-r-4 border-slate-800 pr-3">
                        <span className="text-xs text-slate-400 font-semibold block">موضوع القضية الرئيسي</span>
                        <p className="text-sm font-bold text-slate-900">{searchedCase.subject}</p>
                      </div>
                      <div className="bg-slate-50 p-4 rounded border border-slate-100 text-xs leading-relaxed text-slate-700 font-medium">
                        <span className="text-slate-400 font-semibold block mb-1">وصف الواقعة وتفاصيل الدعوى المرفوعة</span>
                        {searchedCase.description}
                      </div>
                    </div>

                    {/* Evidence & Witnesses */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-semibold">
                      <div className="bg-amber-50/40 p-3 rounded border border-amber-100">
                        <span className="text-amber-800 block mb-1 text-[10px]">🔗 الأدلة والمرفقات المعتمدة بالدعوى</span>
                        <span className="text-slate-700">{searchedCase.evidenceDoc} / {searchedCase.evidenceVideo} / {searchedCase.evidenceNote}</span>
                      </div>
                      <div className="bg-slate-100/50 p-3 rounded border border-slate-200">
                        <span className="text-slate-500 block mb-1 text-[10px]">🗣️ أسماء الشهود وتصريحاتهم</span>
                        <span className="text-slate-700">{searchedCase.witnesses}</span>
                      </div>
                    </div>

                    {/* Official Judgment / Verdict Box */}
                    <div className="border-2 border-amber-500 rounded p-4 bg-amber-50/20 relative overflow-hidden">
                      <div className="absolute top-2 left-2 rotate-12 text-amber-600/10 font-bold text-4xl select-none font-amiri">
                        حكم عسكري
                      </div>
                      <div className="flex items-center gap-2 text-amber-700 font-bold text-sm mb-2">
                        <Scale className="w-4 h-4 text-amber-600" />
                        المنطوق والقرار القضائي العسكري الصادر
                      </div>
                      <p className="text-xs leading-relaxed text-slate-900 font-bold bg-white p-3 rounded border border-amber-100 shadow-sm">
                        {searchedCase.judgment || 'لا يزال الملف قيد الدراسة والتحقيق والمداولة لدى الدائرة ولم يصدر حكم رسمي حتى الآن.'}
                      </p>
                      
                      {searchedCase.judgeNotes && (
                        <div className="mt-3 pt-3 border-t border-amber-200/50 text-xs text-slate-500 font-semibold">
                          <span className="text-slate-400 block text-[10px] mb-0.5">ملاحظات وحيثيات الحكم الملحقة:</span>
                          {searchedCase.judgeNotes}
                        </div>
                      )}
                    </div>

                  </div>

                  {/* Footer Actions */}
                  <div className="bg-slate-100 p-4 border-t border-slate-200 flex justify-between items-center">
                    <button 
                      onClick={() => setPrintCase(searchedCase)}
                      className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold px-4 py-2 rounded transition flex items-center gap-1"
                    >
                      <Printer className="w-4 h-4" />
                      طباعة صك القضية
                    </button>
                    <span className="text-[10px] text-slate-400 font-bold">تاريخ التحديث الأخير: {searchedCase.date}</span>
                  </div>

                </div>
              )}

            </div>
          </div>
        )}

        {/* ==================== 5.6 VIOLATIONS REFERENCE TAB ==================== */}
        {activeTab === 'violations' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="premium-card p-6">
              
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-100 pb-4 mb-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">جدول المخالفات العسكرية الرسمية</h2>
                  <p className="text-xs text-slate-500 font-semibold mt-0.5">الدليل الموحد لتصنيفات البنود والمخالفات العسكرية من الدرجة الأولى حتى السادسة، بالإضافة للدرجة الصفر.</p>
                </div>
                
                {/* Filters */}
                <div className="flex flex-wrap gap-2 w-full md:w-auto">
                  <select 
                    value={violationFilter}
                    onChange={(e) => setViolationFilter(e.target.value)}
                    className="text-xs font-bold border border-slate-300 rounded px-3 py-2 bg-white outline-none focus:ring-1 focus:ring-amber-500"
                  >
                    <option value="الكل">جميع الدرجات</option>
                    <option value="الدرجة الصفر">الدرجة الصفر (الأخطر)</option>
                    <option value="الدرجة الأولى">الدرجة الأولى</option>
                    <option value="الدرجة الثانية">الدرجة الثانية</option>
                    <option value="الدرجة الثالثة">الدرجة الثالثة</option>
                    <option value="الدرجة الرابعة">الدرجة الرابعة</option>
                    <option value="الدرجة الخامسة">الدرجة الخامسة</option>
                    <option value="الدرجة السادسة">الدرجة السادسة</option>
                  </select>

                  <div className="relative flex-grow md:flex-grow-0">
                    <input 
                      type="text"
                      placeholder="البحث بالرمز أو الوصف..."
                      value={violationSearch}
                      onChange={(e) => setViolationSearch(e.target.value)}
                      className="text-xs font-semibold border border-slate-300 rounded pr-8 pl-3 py-2 bg-white outline-none focus:ring-1 focus:ring-amber-500 w-full"
                    />
                    <Search className="w-4 h-4 text-slate-400 absolute right-2.5 top-2.5" />
                  </div>
                </div>
              </div>

              {/* Warnings for Grade 0 */}
              <div className="bg-red-50 border-r-4 border-red-600 rounded p-4 text-xs text-red-900 leading-relaxed font-semibold mb-6 flex gap-3 items-start">
                <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block mb-1 text-red-700">تحذير الدرجة الصفر (الأخطر على الإطلاق)</span>
                  تشمل هذه البنود خيانة اليمين العسكرية والفساد المباشر. العقوبة المقررة لها هي الفصل الفوري من الخدمة العسكرية وإنهاء كامل المعاش التقاعدي مع إدراج الاسم في القائمة السوداء لـ NICE CITY دون إمكانية للعودة أو الاستئناف.
                </div>
              </div>

              {/* Violations grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {violations
                  .filter(v => {
                    const matchesFilter = violationFilter === 'الكل' || v.degree === violationFilter;
                    const matchesSearch = v.title.toLowerCase().includes(violationSearch.toLowerCase()) || 
                                          v.code.includes(violationSearch) ||
                                          v.description.toLowerCase().includes(violationSearch.toLowerCase());
                    return matchesFilter && matchesSearch;
                  })
                  .map((v) => {
                    const isGradeZero = v.degree === 'الدرجة الصفر';
                    return (
                      <div 
                        key={v.id}
                        className={`p-4 rounded-lg border transition duration-200 relative overflow-hidden ${
                          isGradeZero 
                            ? 'bg-rose-50/55 border-rose-300 hover:border-rose-400' 
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {/* Top Indicator */}
                        <div className="flex justify-between items-center mb-2">
                          <span className={`font-mono text-xs font-extrabold px-2 py-0.5 rounded ${
                            isGradeZero ? 'bg-red-600 text-white' : 'bg-slate-900 text-amber-400'
                          }`}>
                            بند {v.code}
                          </span>
                          <span className={`text-[10px] font-bold ${
                            isGradeZero ? 'text-red-700' : 'text-slate-400'
                          }`}>
                            {v.degree}
                          </span>
                        </div>

                        <h4 className="text-sm font-bold text-slate-900 mb-1.5">{v.title}</h4>
                        <p className="text-xs text-slate-600 leading-relaxed font-medium">{v.description}</p>
                        
                        {isGradeZero && (
                          <div className="mt-3 pt-2 border-t border-rose-200 text-[10px] text-red-800 font-extrabold flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5" />
                            عقوبة: طرد مباشر وسحب كامل الحقوق
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>

            </div>
          </div>
        )}

        {/* ==================== 5.7 PENALTIES & POINTS TAB ==================== */}
        {activeTab === 'penalties' && (
          <div className="space-y-6 animate-fadeIn">
            
            <div className="premium-card p-6">
              <div className="border-b border-slate-100 pb-4 mb-4">
                <h2 className="text-xl font-bold text-slate-900">نظام النقاط والجزاءات العسكرية (Strike Point Matrix)</h2>
                <p className="text-xs text-slate-500 font-semibold mt-0.5">يربط هذا الجدول رتبة العضو المعاقب مع الإجراء المتخذ بحسب درجة المخالفة المرتكبة.</p>
              </div>

              {/* 1. Interactive Lookup Calculator */}
              <div className="bg-slate-900 p-5 rounded-lg text-white mb-6 border-b-2 border-amber-500">
                <div className="flex items-center gap-2 text-amber-400 font-bold text-sm mb-4">
                  <Shield className="w-5 h-5 text-orange-500" />
                  حاسبة الاستعلام الفوري عن عقوبة الرتبة والدرجة
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">اختر الرتبة العسكرية المعنية:</label>
                    <select 
                      value={selectedRank}
                      onChange={(e) => setSelectedRank(e.target.value)}
                      className="w-full text-xs font-bold bg-slate-800 border border-slate-700 text-white rounded px-3 py-2.5 outline-none focus:ring-1 focus:ring-amber-500"
                    >
                      {penalties.map((p, idx) => (
                        <option key={idx} value={p.rank}>{p.rank}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-300 mb-1.5">اختر درجة المخالفة المرتكبة:</label>
                    <select 
                      value={selectedDegree}
                      onChange={(e) => setSelectedDegree(e.target.value)}
                      className="w-full text-xs font-bold bg-slate-800 border border-slate-700 text-white rounded px-3 py-2.5 outline-none focus:ring-1 focus:ring-amber-500"
                    >
                      <option value="الدرجة الأولى">الدرجة الأولى</option>
                      <option value="الدرجة الثانية">الدرجة الثانية</option>
                      <option value="الدرجة الثالثة">الدرجة الثالثة</option>
                      <option value="الدرجة الرابعة">الدرجة الرابعة</option>
                      <option value="الدرجة الخامسة">الدرجة الخامسة</option>
                      <option value="الدرجة السادسة">الدرجة السادسة</option>
                    </select>
                  </div>

                  <div className="bg-slate-950 p-3 rounded border border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold block">العقوبة المقررة باللائحة:</span>
                      <span className="text-sm font-extrabold text-amber-400">{calculatedPenalty}</span>
                    </div>
                    <span className="text-xs bg-amber-500/10 text-amber-500 border border-amber-500/20 px-2 py-0.5 rounded font-bold">تطبيق فوري</span>
                  </div>
                </div>
              </div>

              {/* 2. Official Point Matrix Table */}
              <div className="overflow-x-auto border border-slate-200 rounded-lg">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-900 text-white text-[11px] font-bold uppercase tracking-wider">
                    <tr>
                      <th className="p-3.5 border-l border-slate-700">الرتبة العسكرية المعنية</th>
                      <th className="p-3.5 border-l border-slate-700 text-center">الدرجة الأولى</th>
                      <th className="p-3.5 border-l border-slate-700 text-center">الدرجة الثانية</th>
                      <th className="p-3.5 border-l border-slate-700 text-center">الدرجة الثالثة</th>
                      <th className="p-3.5 border-l border-slate-700 text-center">الدرجة الرابعة</th>
                      <th className="p-3.5 border-l border-slate-700 text-center">الدرجة الخامسة</th>
                      <th className="p-3.5 text-center">الدرجة السادسة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-semibold text-slate-700">
                    {penalties.map((row, idx) => {
                      const isHighRank = row.rank.includes('Lieutenant') || row.rank.includes('Sergeant');
                      return (
                        <tr key={idx} className={`hover:bg-slate-50 transition ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'}`}>
                          <td className="p-3.5 border-l border-slate-200 font-bold text-slate-900">{row.rank}</td>
                          
                          <td className={`p-3.5 border-l border-slate-200 text-center ${row.d1 === 'فصل' ? 'text-rose-600 bg-rose-50/20 font-bold' : ''}`}>{row.d1}</td>
                          <td className="p-3.5 border-l border-slate-200 text-center">{row.d2}</td>
                          <td className="p-3.5 border-l border-slate-200 text-center">{row.d3}</td>
                          <td className="p-3.5 border-l border-slate-200 text-center">{row.d4}</td>
                          <td className="p-3.5 border-l border-slate-200 text-center">{row.d5}</td>
                          
                          <td className={`p-3.5 text-center ${isHighRank ? 'text-indigo-600 font-bold' : ''}`}>{row.d6}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Legend mapping colors from PRD */}
              <div className="mt-4 flex flex-wrap gap-4 text-xs font-bold text-slate-600">
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 bg-rose-100 border border-rose-300 rounded"></span>
                  إنهاء الخدمة / فصل (طرد عاجل)
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 bg-slate-100 border border-slate-300 rounded"></span>
                  تأديبية / تكديرية / تدريب مكثف
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-3.5 h-3.5 bg-indigo-50 border border-indigo-200 rounded"></span>
                  تُحال مباشرة إلى إدارة الشرطة العليا
                </div>
              </div>

              {/* 3. Advanced Cumulative SP Simulator & Speedometer Gauge */}
              <div className="mt-8 bg-slate-50 p-6 rounded-lg border border-slate-200">
                <div className="flex items-center gap-2 text-slate-950 font-bold text-sm mb-4 border-b border-slate-200 pb-3">
                  <TrendingUp className="w-5 h-5 text-amber-600 animate-pulse" />
                  محاكاة وتحليل تراكم نقاط الجزاء العسكرية (Cumulative SP Smart Gauge)
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Controls and Feedback */}
                  <div className="space-y-4 text-right">
                    <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                      وفقاً للملاحظات والقواعد الـ 15 المعتمدة بالقسم، يمكنك سحب المؤشر أدناه لمحاكاة تراكم نقاط الجزاء (Strike Points) في الملف العسكري لأي فرد، لمعرفة الإجراء العقابي التلقائي الذي سيصدر ضده من النظام القضائي.
                    </p>

                    <div>
                      <div className="flex justify-between items-center mb-2 text-xs font-bold">
                        <span className="text-slate-500">الحد الأقصى (65 نقطة جزاء)</span>
                        <span className="text-amber-700 text-sm font-extrabold">{simulatedSP} SP (نقطة جزاء تراكمية)</span>
                        <span className="text-slate-500">الحد الأدنى (0)</span>
                      </div>
                      <input 
                        type="range" 
                        min="0" 
                        max="65" 
                        value={simulatedSP}
                        onChange={(e) => setSimulatedSP(Number(e.target.value))}
                        className="w-full accent-amber-600 cursor-pointer h-2 bg-slate-200 rounded-lg"
                      />
                    </div>

                    {/* Calculated Outcome Alert */}
                    <div className={`p-4 rounded border text-xs font-bold leading-relaxed ${
                      simulatedSP >= 60 ? 'bg-red-50 border-red-300 text-red-900' :
                      simulatedSP >= 47 ? 'bg-orange-50 border-orange-300 text-orange-950' :
                      simulatedSP >= 40 ? 'bg-amber-50 border-amber-300 text-amber-900' :
                      simulatedSP >= 30 ? 'bg-yellow-50 border-yellow-300 text-yellow-950' :
                      simulatedSP >= 24 ? 'bg-blue-50 border-blue-300 text-blue-900' :
                      'bg-emerald-50 border-emerald-300 text-emerald-900'
                    }`}>
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <Shield className="w-4 h-4 text-slate-800" />
                        الوضعية والإجراء القانوني الحالي:
                      </div>
                      <p className="text-xs font-extrabold">
                        {simulatedSP >= 60 ? '🛑 إنهاء الخدمات وفصل عاجل: تجاوز العضو لـ 60 نقطة جزاء يستوجب إنهاء خدماته رسمياً وفصله من القطاع العسكري.' :
                         simulatedSP >= 47 ? '⚠️ خفض رتبة وإنذار ثالث (Warn 3): تجاوز العضو لـ 47 نقطة جزاء يستوجب خفض الرتبة وإصدار الإنذار الثالث.' :
                         simulatedSP >= 40 ? '⚠️ إنذار ثاني (Warn 2): تجاوز العضو لـ 40 نقطة جزاء يستوجب إصدار الإنذار الثاني.' :
                         simulatedSP >= 30 ? '⚠️ إنذار أول (Warn 1): تجاوز العضو لـ 30 نقطة جزاء يستوجب إصدار الإنذار الأول.' :
                         simulatedSP >= 24 ? '🔵 خفض رتبة فوري: تجاوز العضو لـ 24 نقطة جزاء (SP) يستوجب تخفيض رتبته فوراً بمعدل رتبة واحدة.' :
                         '🟢 العضو في المنطقة الآمنة والمنضبطة: لا توجد إجراءات عقابية تلقائية تراكمية مفعّلة ضد العضو حالياً.'}
                      </p>
                      {simulatedSP > 0 && simulatedSP < 24 && (
                        <p className="text-[10px] text-slate-500 mt-1 font-semibold">
                          * ملاحظة: يتم تصفير وإزالة 10 نقاط جزاء تلقائياً كل 10 أيام بشرط الالتزام التام والإنتاجية.
                        </p>
                      )}
                    </div>
                  </div>

                  {/* SVG circular speedometer gauge visualization */}
                  <div className="flex flex-col items-center justify-center p-3 bg-white rounded border border-slate-200">
                    <span className="text-[11px] font-bold text-slate-400 mb-2">مقياس الخطورة ومستوى سلامة الملف</span>
                    
                    <div className="relative w-44 h-44 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                        {/* Track ring */}
                        <circle cx="50" cy="50" r="40" stroke="#f1f5f9" strokeWidth="10" fill="none" />
                        {/* Colored gauge stroke (max 65 SP) */}
                        <circle 
                          cx="50" 
                          cy="50" 
                          r="40" 
                          stroke={
                            simulatedSP >= 60 ? '#dc2626' : // Red
                            simulatedSP >= 47 ? '#ea580c' : // Orange
                            simulatedSP >= 40 ? '#f59e0b' : // Yellow-Orange
                            simulatedSP >= 30 ? '#eab308' : // Yellow
                            simulatedSP >= 24 ? '#3b82f6' : // Blue
                            '#10b981' // Emerald
                          }
                          strokeWidth="10" 
                          fill="none" 
                          strokeDasharray="251.2"
                          strokeDashoffset={251.2 - (251.2 * Math.min(simulatedSP, 65)) / 65}
                          strokeLinecap="round"
                          className="transition-all duration-300"
                        />
                      </svg>
                      
                      {/* Central readouts */}
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className="text-2xl font-black font-mono text-slate-900">{simulatedSP}</span>
                        <span className="text-[10px] text-slate-400 font-extrabold">من أصل 65 SP</span>
                        <span className={`text-[9px] px-1.5 py-0.5 rounded font-black mt-1.5 ${
                          simulatedSP >= 60 ? 'bg-red-100 text-red-800' :
                          simulatedSP >= 47 ? 'bg-orange-100 text-orange-800' :
                          simulatedSP >= 40 ? 'bg-amber-100 text-amber-800' :
                          simulatedSP >= 30 ? 'bg-yellow-100 text-yellow-800' :
                          simulatedSP >= 24 ? 'bg-blue-100 text-blue-800' :
                          'bg-emerald-100 text-emerald-800'
                        }`}>
                          {simulatedSP >= 60 ? 'خطورة قصوى' :
                           simulatedSP >= 47 ? 'ملف حرج جداً' :
                           simulatedSP >= 40 ? 'ملف حرج' :
                           simulatedSP >= 30 ? 'ملف منذر' :
                           simulatedSP >= 24 ? 'تخفيض رتبة' :
                           'ملف سليم'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* 3. 15 Important Notes Accordion */}
            <div className="premium-card p-6">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
                <AlertCircle className="w-6 h-6 text-amber-600" />
                <h3 className="text-base font-bold text-slate-900">ملاحظات وقواعد هامة في تطبيق لائحة الجزاءات (15 مادة)</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {criticalNotes.map((note) => {
                  const isOpen = expandedNotes[note.num] || false;
                  return (
                    <div 
                      key={note.num}
                      className="border border-slate-200 rounded-md overflow-hidden bg-white hover:border-slate-300 transition"
                    >
                      <button 
                        onClick={() => toggleNote(note.num)}
                        className="w-full flex justify-between items-center p-3 text-right text-xs font-bold text-slate-800 hover:bg-slate-50 transition gap-2"
                      >
                        <span className="flex items-center gap-2">
                          <span className="w-5 h-5 bg-amber-100 text-amber-800 rounded-full flex items-center justify-center text-[10px] font-extrabold">
                            {note.num}
                          </span>
                          المادة رقم {note.num}
                        </span>
                        {isOpen ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                      </button>
                      
                      {isOpen && (
                        <div className="p-3 bg-slate-50/50 text-xs text-slate-600 leading-relaxed font-semibold border-t border-slate-100 animate-slideUp">
                          {note.text}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

        {/* ==================== 5.8 MEMBERS TAB ==================== */}
        {activeTab === 'members' && (
          <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
            <div className="premium-card p-6">
              <div className="border-b border-slate-100 pb-4 mb-4">
                <h2 className="text-xl font-bold text-slate-900">طاقم ومستشاري الشؤون القضائية العسكرية</h2>
                <p className="text-xs text-slate-500 font-semibold mt-0.5">القائمة المعتمدة للقضاة والمحققين المخولين بعقد الجلسات والنظر في التظلمات بمدينة NICE CITY.</p>
              </div>

              <div className="overflow-hidden border border-slate-200 rounded-lg bg-white shadow-sm">
                <table className="w-full text-right text-xs">
                  <thead className="bg-slate-900 text-white font-bold uppercase tracking-wider text-[11px]">
                    <tr>
                      <th className="p-4 border-l border-slate-700">المنصب / الصفة القضائية</th>
                      <th className="p-4 border-l border-slate-700">الاسم الكامل</th>
                      <th className="p-4 text-center">حالة الخدمة</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-semibold text-slate-700">
                    {members.map((member) => (
                      <tr key={member.id} className="hover:bg-slate-50 transition">
                        <td className="p-4 border-l border-slate-200 font-bold text-slate-900 flex items-center gap-2">
                          {member.rank.includes('رئيس') ? (
                            <span className="bg-amber-100 text-amber-800 text-[10px] px-2 py-0.5 rounded border border-amber-300 font-extrabold">🛡️ {member.rank}</span>
                          ) : (
                            <span className="bg-slate-100 text-slate-800 text-[10px] px-2 py-0.5 rounded border border-slate-300 font-bold">⚖️ {member.rank}</span>
                          )}
                        </td>
                        <td className="p-4 border-l border-slate-200 font-extrabold text-slate-900">{member.name}</td>
                        <td className="p-4 text-center">
                          <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            member.status === 'نشط' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-rose-100 text-rose-800 border border-rose-300'
                          }`}>
                            {member.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </div>
          </div>
        )}

        {/* ==================== 5.9 REGULATIONS TAB ==================== */}
        {activeTab === 'regulations' && (
          <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
            <div className="premium-card p-6">
              <div className="border-b border-slate-100 pb-4 mb-4">
                <h2 className="text-xl font-bold text-slate-900">اللوائح والأنظمة المنظمة للمجلس القضائي</h2>
                <p className="text-xs text-slate-500 font-semibold mt-0.5">المستندات الدستورية المنظمة لعمليات الضبط العسكري وسلامة تطبيق العقوبات التأديبية.</p>
              </div>

              <div className="space-y-4">
                
                <div className="p-4 rounded-md border border-slate-200 bg-white">
                  <h3 className="text-sm font-bold text-amber-700 mb-2">📑 اللائحة التنظيمية للشؤون القضائية</h3>
                  <p className="text-xs leading-relaxed text-slate-600 font-semibold">
                    يختص هذا القسم بشكل مطلق في معالجة القضايا والدعاوى العسكرية المرفوعة ضد منسوبي القطاعات الأمنية أو المرفوعة من الأفراد أنفسهم. أحكام القسم نهائية ولا يجوز الطعن بها إلا أمام رئيس القضاة العسكريين ومجلس الإدارة العليا للمدينة.
                  </p>
                </div>

                <div className="p-4 rounded-md border border-slate-200 bg-white">
                  <h3 className="text-sm font-bold text-amber-700 mb-2">📑 نظام تصنيف المخالفات (0-6)</h3>
                  <p className="text-xs leading-relaxed text-slate-600 font-semibold">
                    يتم تقسيم جميع الأفعال والسلوكيات المخالفة لنظام العمل وقواعد الضبط إلى 7 درجات (من الأولى وحتى السادسة بالإضافة للدرجة الصفر). تزداد العقوبة طردياً بحسب فداحة التهمة المثبتة وبناءً على السوابق القضائية في ملف العضو.
                  </p>
                </div>

                <div className="p-4 rounded-md border border-slate-200 bg-white">
                  <h3 className="text-sm font-bold text-amber-700 mb-2">📑 نظام النقاط والجزاءات المعتمد</h3>
                  <p className="text-xs leading-relaxed text-slate-600 font-semibold">
                    يحصل العضو عند إدانته بمخالفة على عدد من نقاط الجزاء (Strike Points) المحددة بالجدول. يسجل ذلك بالملف الإداري، وفي حال تخطي الحد الأقصى للمقاييس يطبق تنزيل الرتبة أو الإنذارات المتدرجة أو إنهاء الخدمة العسكرية (الفصل).
                  </p>
                </div>

                <div className="p-4 rounded-md border border-slate-200 bg-white">
                  <h3 className="text-sm font-bold text-amber-700 mb-2">📑 لائحة التظلمات والاعتراض ومهلة الطعون</h3>
                  <p className="text-xs leading-relaxed text-slate-600 font-semibold">
                    يُسمح للمنسوب العسكري الصادر ضده حكم أو قرار عقوبة بتقديم معروض تظلم رسمي عبر البوابة الإلكترونية. يجب تقديم الطلب خلال مهلة طعن أقصاها سبعة (7) أيام تقويمية تبدأ من تاريخ تدوين القرار، ويعتبر أي تظلم يقدم بعد انتهاء المدة ملغى مباشرة.
                  </p>
                </div>

                <div className="p-4 rounded-md border border-slate-200 bg-white">
                  <h3 className="text-sm font-bold text-amber-700 mb-2">📑 ضوابط التحقيق القضائي والأحكام العسكرية</h3>
                  <p className="text-xs leading-relaxed text-slate-600 font-semibold">
                    يتم التحقق من الدعوى عبر استدعاء المدعى عليه واستجوابه وإرفاق كاميرات البدلة أو الشهود. يصدر الحكم مسبباً ومستنداً لرمز البند المخالف، وتتولى الشرطة العسكرية مهمة تعميم وتنفيذ الإجراءات التأديبية وسحب العتاد في حال الفصل.
                  </p>
                </div>

                <div className="p-4 rounded-md border border-slate-200 bg-white">
                  <h3 className="text-sm font-bold text-amber-700 mb-2">📑 مدونة السلوك والانضباط لرجال الأمن</h3>
                  <p className="text-xs leading-relaxed text-slate-600 font-semibold">
                    يُفترض برجل الأمن العسكري أن يكون قدوة في المظهر والطاعة وحسن تمثيل القطاع. تغلظ العقوبات في حال ثبوت نية الاستقواء بالسلطة أو معاملة زملائه ورؤسائه بطريقة تسيء للعملية التنظيمية.
                  </p>
                </div>

              </div>

            </div>
          </div>
        )}

        {/* ==================== 5.10 ANNOUNCEMENTS TAB ==================== */}
        {activeTab === 'announcements' && (
          <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
            <div className="premium-card p-6">
              
              <div className="border-b border-slate-100 pb-4 mb-4 flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">قائمة الإعلانات والتعاميم القضائية الرسمية</h2>
                  <p className="text-xs text-slate-500 font-semibold mt-0.5">البلاغات الرسمية المعتمدة الصادرة من مكتب رئيس القضاة بخصوص تنظيم الجلسات والتعيينات وتحديث اللوائح.</p>
                </div>
                <Megaphone className="w-8 h-8 text-amber-600" />
              </div>

              {announcements.length === 0 ? (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-8 text-center text-slate-500 font-bold">
                  لا توجد إعلانات رسمية منشورة حالياً بالقسم.
                </div>
              ) : (
                <div className="space-y-4">
                  {announcements.map((ann) => (
                    <div key={ann.id} className="border border-slate-300 rounded-lg bg-white overflow-hidden shadow-sm">
                      <div className="bg-slate-900 text-white p-3.5 flex justify-between items-center">
                        <span className="bg-amber-600 text-white text-[10px] px-2 py-0.5 rounded font-bold">
                          {ann.category}
                        </span>
                        <span className="text-[10px] font-bold text-slate-300 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          تاريخ النشر: {ann.date}
                        </span>
                      </div>
                      <div className="p-4 space-y-2">
                        <h3 className="text-sm font-bold text-slate-900">{ann.title}</h3>
                        <p className="text-xs leading-relaxed text-slate-600 font-semibold">{ann.content}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>
          </div>
        )}

        {/* ==================== 5.11 CONTACT TAB ==================== */}
        {activeTab === 'contact' && (
          <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
            <div className="premium-card p-6">
              <div className="border-b border-slate-100 pb-4 mb-4">
                <h2 className="text-xl font-bold text-slate-900">قنوات التواصل المعتمدة مع القسم القضائي</h2>
                <p className="text-xs text-slate-500 font-semibold mt-0.5">يرجى استخدام القنوات الرسمية في حال طلب عقد لقاء مباشر مع رئيس القضاة أو تقديم شكاوى عاجلة.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                <div className="bg-white p-5 rounded-lg border border-slate-200 text-center space-y-3 shadow-xs">
                  <div className="w-12 h-12 bg-amber-100 text-amber-700 rounded-full flex items-center justify-center mx-auto">
                    <Shield className="w-6 h-6" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">المقر الإداري الرئيسي</h3>
                  <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                    مكتب الشؤون القضائية العسكرية • الطابق الثالث بالقيادة العامة لشرطة NICE CITY.
                  </p>
                </div>

                <div className="bg-white p-5 rounded-lg border border-slate-200 text-center space-y-3 shadow-xs">
                  <div className="w-12 h-12 bg-orange-100 text-orange-700 rounded-full flex items-center justify-center mx-auto">
                    <Megaphone className="w-6 h-6" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">قناة الديسباتش / البلاغات</h3>
                  <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                    استخدم تردد راديو الطوارئ المعتمد والمثبت في كتيب الشرطة، أو التواصل عبر قنوات ديسكورد السيرفر الرسمية.
                  </p>
                </div>

                <div className="bg-white p-5 rounded-lg border border-slate-200 text-center space-y-3 shadow-xs">
                  <div className="w-12 h-12 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center mx-auto">
                    <Clock className="w-6 h-6" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">أوقات العمل واستقبال المراجعين</h3>
                  <p className="text-xs text-slate-500 font-semibold leading-relaxed">
                    متاحون على مدار الساعة لاستقبال طلبات الدعاوى العاجلة والتظلمات الإلكترونية عبر هذه البوابة.
                  </p>
                </div>

              </div>

            </div>
          </div>
        )}

        {/* ==================== 5.12 MILITARY PRECEDENTS LIBRARY ==================== */}
        {activeTab === 'precedents' && (
          <div className="space-y-6 animate-fadeIn text-right">
            {/* Header Banner */}
            <div className="bg-[#2a1d17] rounded-lg p-6 text-[#f5ebd6] border-r-4 border-[#c5a065] shadow-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-32 h-32 bg-amber-500/5 rounded-full filter blur-2xl"></div>
              <h2 className="text-xl lg:text-2xl font-bold font-amiri text-white flex items-center gap-2 justify-start">
                📜 مستودع السوابق والأعراف العسكرية المعتمدة
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed max-w-3xl mt-2 font-semibold">
                مكتبة رقمية تهدف إلى تعزيز شفافية واتساق الأحكام القضائية العسكرية بمدينة NICE CITY. يحتوي هذا المستودع على القرارات والأعراف والتعاليم التاريخية لتسهيل مراجعة الحالات المتشابهة من قبل القضاة العسكريين والأفراد على حد سواء.
              </p>
            </div>

            {/* Filters and Search */}
            <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="flex gap-1.5 overflow-x-auto w-full md:w-auto scrollbar-none pb-1 md:pb-0">
                {['الكل', 'الأعراف والتقاليد العسكرية', 'قرارات الدوائر القضائية'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setPrecedentFilter(cat)}
                    className={`px-3 py-1.5 rounded text-xs font-bold whitespace-nowrap transition ${
                      precedentFilter === cat 
                        ? 'bg-amber-600 text-white shadow-xs' 
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-80">
                <input
                  type="text"
                  value={precedentSearch}
                  onChange={(e) => setPrecedentSearch(e.target.value)}
                  placeholder="ابحث في السوابق، مبررات الأحكام..."
                  className="w-full text-xs font-semibold px-9 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 outline-none bg-white"
                />
                <Search className="w-4 h-4 text-slate-400 absolute right-3 top-2.5" />
              </div>
            </div>

            {/* Dossiers Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {precedents
                .filter(p => precedentFilter === 'الكل' || p.category === precedentFilter)
                .filter(p => p.title.includes(precedentSearch) || p.caseDescription.includes(precedentSearch) || p.ruling.includes(precedentSearch) || p.rationale.includes(precedentSearch))
                .map((p) => (
                  <div key={p.id} className="bg-white border-2 border-slate-200 hover:border-amber-500/60 rounded-lg shadow-sm transition p-5 flex flex-col justify-between relative overflow-hidden group">
                    {/* Official Stamp Overlay */}
                    <div className="absolute top-2 left-2 border-2 border-dashed border-slate-300 rounded px-2 py-1 text-[8px] font-black uppercase text-slate-400/80 transform -rotate-12 select-none">
                      {p.stamp}
                    </div>

                    <div className="space-y-4">
                      <div className="flex justify-between items-start gap-4">
                        <div>
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold">{p.category}</span>
                          <h3 className="text-sm font-bold text-slate-900 mt-1.5 font-amiri leading-snug">{p.title}</h3>
                        </div>
                        <span className="font-mono text-[10px] text-amber-600 font-extrabold bg-amber-50 px-2 py-1 rounded border border-amber-200">{p.id}</span>
                      </div>

                      <div className="space-y-2 text-xs font-semibold leading-relaxed">
                        <div>
                          <span className="text-slate-400 block text-[10px]">⚖️ ملخص وملابسات القضية:</span>
                          <p className="text-slate-700 bg-slate-50 p-2 rounded border border-slate-100">{p.caseDescription}</p>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">⚔️ الحكم والقرار القضائي الصادر:</span>
                          <p className="text-rose-950 font-bold bg-rose-50/40 p-2 rounded border border-rose-100/60">{p.ruling}</p>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">💡 المبررات والحجية القانونية:</span>
                          <p className="text-slate-600 italic leading-relaxed">{p.rationale}</p>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-slate-100 pt-3 mt-4 flex justify-between items-center text-[10px] text-slate-400 font-bold">
                      <span>تاريخ الصدور: {p.date} • القاضي: {p.judge}</span>
                      <button
                        onClick={() => {
                          triggerAlert(
                            'طباعة وثيقة سابقة قضائية', 
                            `تم تحضير الصك القضائي العسكري رقم ${p.id} للسابقة المعتمدة. يمكنك الاسترشاد بقرارات القاضي ${p.judge} لتسوية دعواك الحالية.`, 
                            'success'
                          );
                        }}
                        className="text-amber-600 hover:text-amber-800 flex items-center gap-1 transition"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        استخراج الصك القضائي
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* ==================== 5.13 SMART DISCIPLINARY CHATBOT "سند" ==================== */}
        {activeTab === 'chatbot' && (
          <div className="max-w-3xl mx-auto space-y-6 animate-fadeIn text-right">
            {/* Header Banner */}
            <div className="bg-[#20293a] text-[#f5ebd6] p-5 rounded-lg border-r-4 border-blue-500 shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center gap-4 justify-between">
              <div className="space-y-1">
                <span className="bg-blue-500/20 text-blue-300 border border-blue-500/30 text-[10px] font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1.5 w-fit">
                  <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping"></span>
                  المساعد الذكي الفوري — متصل حي الآن
                </span>
                <h2 className="text-lg lg:text-xl font-bold font-amiri text-white mt-2 flex items-center gap-2 justify-start">
                  💬 شات سند - المستشار العسكري الذكي
                </h2>
                <p className="text-xs text-slate-300 leading-relaxed max-w-2xl font-semibold">
                  مستشارك المعتمد للإجابة الفورية عن بنود لوائح الانضباط العسكري لمدينة NICE CITY، وجدول الجزاءات، والاستعلام عن قضاياك المعروضة دون مراجعة الشؤون القانونية.
                </p>
              </div>
              <div className="w-16 h-16 bg-slate-900 border border-slate-700 rounded-full flex items-center justify-center text-blue-400 shadow-inner">
                <Sparkles className="w-8 h-8 animate-pulse" />
              </div>
            </div>

            {/* Chat Box */}
            <div className="bg-white border border-slate-200 rounded-lg shadow-md overflow-hidden flex flex-col h-[500px]">
              {/* Messages Area */}
              <div className="flex-grow p-4 overflow-y-auto space-y-4 bg-slate-50/50">
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex gap-3 max-w-[85%] ${
                      msg.sender === 'user' ? 'mr-auto flex-row-reverse' : 'ml-auto'
                    }`}
                  >
                    {/* Avatar */}
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-xs border ${
                      msg.sender === 'user' 
                        ? 'bg-slate-900 text-white border-slate-800' 
                        : 'bg-blue-100 text-blue-700 border-blue-200'
                    }`}>
                      {msg.sender === 'user' ? <Users className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
                    </div>

                    {/* Bubble */}
                    <div className="space-y-1">
                      <div className={`p-3 rounded-lg text-xs leading-relaxed font-semibold shadow-xs ${
                        msg.sender === 'user'
                          ? 'bg-slate-900 text-white rounded-tr-none'
                          : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none'
                      }`}>
                        {/* Format linebreaks nicely */}
                        <div className="whitespace-pre-line">{msg.text}</div>

                        {/* Optional interactive button linked to Codex */}
                        {msg.violationLink && (
                          <button
                            onClick={() => {
                              setCodexSearch(msg.violationLink.code);
                              setActiveTab('codex');
                            }}
                            className="mt-3 w-full bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-[10px] font-bold py-1.5 px-3 rounded flex items-center justify-center gap-1 transition"
                          >
                            <BookOpen className="w-3.5 h-3.5" />
                            🔗 تصفح بند {msg.violationLink.code} تفصيلياً في القاموس
                          </button>
                        )}
                      </div>
                      <span className="text-[9px] text-slate-400 font-bold block px-1 text-left">
                        {msg.timestamp}
                      </span>
                    </div>
                  </div>
                ))}

                {/* Typing status */}
                {chatIsTyping && (
                  <div className="flex gap-3 ml-auto max-w-[80%] items-center">
                    <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-500 border border-blue-100 flex items-center justify-center">
                      <Shield className="w-4 h-4 animate-spin" />
                    </div>
                    <div className="bg-white border border-slate-100 px-4 py-2.5 rounded-lg rounded-tl-none shadow-xs text-slate-400 text-[10px] font-bold flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce"></span>
                      <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                      <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                      سند يحلل الأنظمة والبنود الآن...
                    </div>
                  </div>
                )}
              </div>

              {/* Suggestions chips */}
              <div className="bg-slate-50 border-t border-slate-100 p-3 flex flex-wrap gap-1.5 justify-start">
                <span className="text-[10px] font-black text-slate-400 self-center ml-2">أسئلة شائعة:</span>
                {[
                  'ما هي عقوبة النوم أثناء الخدمة؟',
                  'استفسار عن بند 3-11',
                  'كيف أقدم تظلم عسكري؟',
                  'ما هي عقوبة إطلاق النار العشوائي؟'
                ].map((sug, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setChatInput(sug);
                      handleSendChatMessage(sug);
                    }}
                    className="bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-[10px] font-bold px-2.5 py-1 rounded-full transition shadow-2xs"
                  >
                    {sug}
                  </button>
                ))}
              </div>

              {/* Input Form */}
              <div className="border-t border-slate-200 p-3 bg-white flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendChatMessage();
                  }}
                  placeholder="اسأل سند عن أي بند مثل (بند 1-1)، عقوبة، أو استعلام عن قضية..."
                  className="flex-grow text-xs font-semibold px-4 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-blue-500 outline-none bg-slate-50"
                />
                <button
                  onClick={() => handleSendChatMessage()}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-bold p-2.5 rounded transition shadow-xs flex items-center justify-center"
                >
                  <Send className="w-4 h-4 transform rotate-180" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== 5.14 INTERACTIVE LAW CODEX ==================== */}
        {activeTab === 'codex' && (
          <div className="space-y-6 animate-fadeIn text-right">
            {/* Header Banner */}
            <div className="bg-[#1b263b] rounded-lg p-6 text-slate-100 border-r-4 border-amber-500 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-32 h-32 bg-amber-500/5 rounded-full filter blur-2xl"></div>
              <h2 className="text-xl lg:text-2xl font-bold font-amiri text-white flex items-center gap-2 justify-start">
                📑 القاموس الموسوعي التفاعلي للوائح العسكرية
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed max-w-3xl mt-2 font-semibold">
                طريقة تفاعلية ومبسطة للبحث وتصفح المواد القانونية والعقوبات ومخالفات السلوك مع محرك بحث فوري. يمكنك تصفية المواد حسب الأقسام أو درجات الجسامة للوصول إلى النصوص اللائحية بدقة.
              </p>
            </div>

            {/* Main Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              
              {/* Left filter bar */}
              <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm space-y-4 h-fit">
                <h4 className="text-xs font-black text-slate-800 border-b border-slate-100 pb-2 flex items-center gap-1">
                  <Gavel className="w-4 h-4 text-amber-600" />
                  تصنيف حسب جسامة المخالفة:
                </h4>
                <div className="flex flex-col gap-1.5">
                  {['الكل', 'الدرجة الأولى (جسيمة جداً)', 'الدرجة الثانية (جسيمة)', 'الدرجة الثالثة (متوسطة)', 'الدرجة الرابعة (بسيطة)', 'الدرجة الخامسة (خفيفة)'].map((deg) => (
                    <button
                      key={deg}
                      onClick={() => setCodexCategory(deg)}
                      className={`text-right text-xs font-bold px-3 py-2 rounded transition flex justify-between items-center ${
                        codexCategory === deg
                          ? 'bg-amber-50 text-amber-900 border-r-4 border-amber-500'
                          : 'hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      <span>{deg}</span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        ({deg === 'الكل' 
                          ? violations.length 
                          : violations.filter(v => v.degree === deg).length
                        })
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Right results list */}
              <div className="lg:col-span-3 space-y-4">
                {/* Search and stats bar */}
                <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
                  <span className="text-xs text-slate-500 font-bold">
                    تم العثور على <span className="text-amber-600 font-extrabold">{
                      violations
                        .filter(v => codexCategory === 'الكل' || v.degree === codexCategory)
                        .filter(v => v.code.includes(codexSearch) || v.title.includes(codexSearch) || v.description.includes(codexSearch))
                        .length
                    }</span> مادة ومخالفة مطابقة.
                  </span>
                  <div className="relative w-full sm:w-80">
                    <input
                      type="text"
                      value={codexSearch}
                      onChange={(e) => setCodexSearch(e.target.value)}
                      placeholder="ابحث برقم البند أو اسم المادة عسكرياً..."
                      className="w-full text-xs font-semibold px-9 py-1.5 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 outline-none bg-white"
                    />
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-2.5" />
                  </div>
                </div>

                {/* Grid list of law codes */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {violations
                    .filter(v => codexCategory === 'الكل' || v.degree === codexCategory)
                    .filter(v => v.code.includes(codexSearch) || v.title.includes(codexSearch) || v.description.includes(codexSearch))
                    .map((v) => {
                      const isHighSeverity = v.degree.includes('الأولى') || v.degree.includes('الثانية');
                      const isMediumSeverity = v.degree.includes('الثالثة');
                      
                      return (
                        <div key={v.id} className="bg-white border border-slate-200 hover:border-amber-500/40 rounded-lg shadow-xs p-4 flex flex-col justify-between transition group">
                          <div className="space-y-3">
                            <div className="flex justify-between items-start gap-4">
                              <span className="font-mono text-xs text-slate-900 font-extrabold bg-slate-100 border border-slate-200 px-2 py-0.5 rounded">
                                بند عسكري {v.code}
                              </span>
                              <span className={`text-[9px] font-black px-2 py-0.5 rounded ${
                                isHighSeverity 
                                  ? 'bg-rose-100 text-rose-800 border border-rose-200' 
                                  : isMediumSeverity 
                                    ? 'bg-orange-100 text-orange-800 border border-orange-200' 
                                    : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              }`}>
                                {v.degree}
                              </span>
                            </div>

                            <h3 className="text-sm font-extrabold text-slate-900 group-hover:text-amber-700 transition">{v.title}</h3>
                            <p className="text-xs text-slate-600 leading-relaxed font-semibold">{v.description}</p>
                          </div>

                          {/* Visual Severity Indicator */}
                          <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                            <div className="flex justify-between text-[9px] font-black text-slate-400">
                              <span>درجة الجسامة والعقوبة:</span>
                              <span className={isHighSeverity ? 'text-rose-600' : isMediumSeverity ? 'text-orange-600' : 'text-emerald-600'}>
                                {isHighSeverity ? 'حرجة جداً' : isMediumSeverity ? 'متوسطة' : 'بسيطة ومسلكية'}
                              </span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                              <div className={`h-full rounded-full transition-all duration-500 ${
                                isHighSeverity 
                                  ? 'bg-rose-500 w-full' 
                                  : isMediumSeverity 
                                    ? 'bg-orange-500 w-2/3' 
                                    : 'bg-emerald-500 w-1/3'
                              }`}></div>
                            </div>

                            <div className="flex justify-between items-center pt-2 text-[10px] text-slate-400 font-bold">
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(`بند عسكري ${v.code}: ${v.title}`);
                                  triggerAlert('تم نسخ البند عسكرياً', `تم نسخ مادة البند العسكري رقم ${v.code} بنجاح لاستخدامه في الدعاوى أو التقارير.`, 'success');
                                }}
                                className="hover:text-slate-700 transition flex items-center gap-1"
                              >
                                <Share2 className="w-3 h-3" />
                                نسخ كرمز إدانة
                              </button>
                              <button
                                onClick={() => {
                                  setActiveTab('chatbot');
                                  setChatInput(`استفسار عن بند ${v.code}`);
                                  handleSendChatMessage(`استفسار عن بند ${v.code}`);
                                }}
                                className="text-blue-600 hover:text-blue-800 flex items-center gap-1 transition"
                              >
                                <MessageSquare className="w-3 h-3" />
                                استشر سند
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* ==================== LOGIN SCREEN ==================== */}
        {activeTab === 'login' && (
          <div className="max-w-md mx-auto space-y-6 animate-fadeIn">
            <div className="premium-card p-6">
              
              <div className="text-center space-y-3 pb-4 mb-4 border-b border-slate-100">
                <div className="w-16 h-16 bg-slate-900 border border-amber-500 rounded-full flex items-center justify-center mx-auto shadow-md">
                  <Lock className="w-8 h-8 text-amber-500" />
                </div>
                <h2 className="text-lg font-bold text-slate-900">تسجيل الدخول لبوابة الإدارة والمجلس القضائي</h2>
                <p className="text-xs text-slate-400 font-bold">بوابة مقيدة فقط لرئيس القضاة العسكري والقضاة المعينين برمز سري خاص</p>
              </div>

              {loginError && (
                <div className="bg-rose-50 border border-rose-300 text-rose-800 rounded p-3 text-xs font-bold flex items-center gap-1.5 mb-4">
                  <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  {loginError}
                </div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">أدخل الرمز السري الخاص بالولوج:</label>
                  <input 
                    type="password" required
                    placeholder="ضع كلمة السر"
                    value={loginCode}
                    onChange={(e) => setLoginCode(e.target.value)}
                    className="w-full text-center text-sm font-bold bg-[#fffef5] px-3 py-2.5 border border-[#3b2a22] rounded focus:ring-2 focus:ring-[#c5a065] focus:border-[#c5a065] outline-none"
                  />
                  <p className="text-[10px] text-slate-500 font-bold text-center mt-1.5">
                    🔒 نظام التشفير نشط: الرمز السري الخاص بك آمن ومحمي بالكامل.
                  </p>
                </div>

                {/* Virtual Numerical Keypad */}
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-2">
                  <div className="text-[10px] text-slate-500 font-bold text-center flex items-center justify-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                    لوحة المفاتيح الافتراضية الآمنة
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 max-w-[180px] mx-auto">
                    {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => {
                          if (num === 'C') {
                            setLoginCode('');
                          } else if (num === '⌫') {
                            setLoginCode(prev => prev.slice(0, -1));
                          } else {
                            setLoginCode(prev => prev + num);
                          }
                        }}
                        className="h-9 text-xs font-extrabold bg-white hover:bg-amber-50 border border-slate-200 active:bg-amber-100 rounded text-slate-800 transition flex items-center justify-center shadow-xs"
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xs lg:text-sm font-bold py-3 rounded transition shadow flex items-center justify-center gap-1.5 border border-amber-600/30"
                >
                  <Lock className="w-4 h-4" />
                  التحقق وتسجيل الدخول للمجلس
                </button>
              </form>



            </div>
          </div>
        )}

        {/* ==================== 6. CONTROL PANEL (ADMIN) ==================== */}
        {activeTab === 'admin' && currentUser !== 'visitor' && (
          <div className="space-y-8 animate-fadeIn">
            
            {/* Header Admin Quick Analytics Panel */}
            <div className="bg-slate-900 text-white rounded-lg p-5 border-r-4 border-orange-500 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-xl">
              <div>
                <span className="bg-orange-600 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase">
                  لوحة تحكم المجلس القضائي العسكري
                </span>
                <h2 className="text-xl font-bold mt-2 font-amiri tracking-wide text-amber-400">
                  مرحباً بك سيادة: {currentUserName}
                </h2>
                <p className="text-xs text-slate-300 mt-0.5">يمكنك هنا مراجعة القضايا والتظلمات، والتحكم بالأعضاء واللوائح وفق صلاحيات رتبتك.</p>
              </div>

              {/* Quick action triggers */}
              <div className="flex gap-2">
                <button 
                  onClick={() => {
                    const confirmLogout = window.confirm('هل تود تسجيل الخروج والرجوع للموقع العام؟');
                    if (confirmLogout) handleLogout();
                  }}
                  className="bg-rose-950 hover:bg-rose-900 border border-rose-800 text-rose-300 hover:text-white px-4 py-2.5 rounded text-xs font-bold transition flex items-center gap-1"
                >
                  <LogOut className="w-4 h-4" />
                  تسجيل الخروج
                </button>
              </div>
            </div>

            {/* Grid of live statistics widgets */}
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4 text-center">
              <div className="bg-white p-3.5 rounded-lg shadow-xs border border-slate-200">
                <span className="text-slate-400 text-[10px] font-bold block mb-1">إجمالي القضايا</span>
                <span className="text-lg font-extrabold text-slate-900">{cases.length}</span>
              </div>
              <div className="bg-white p-3.5 rounded-lg shadow-xs border border-slate-200">
                <span className="text-slate-400 text-[10px] font-bold block mb-1">تحت المراجعة</span>
                <span className="text-lg font-extrabold text-amber-600">{cases.filter(c => c.status === 'تحت المراجعة').length}</span>
              </div>
              <div className="bg-white p-3.5 rounded-lg shadow-xs border border-slate-200">
                <span className="text-slate-400 text-[10px] font-bold block mb-1">قيد التحقيق</span>
                <span className="text-lg font-extrabold text-orange-600">{cases.filter(c => c.status === 'قيد التحقيق').length}</span>
              </div>
              <div className="bg-white p-3.5 rounded-lg shadow-xs border border-slate-200">
                <span className="text-slate-400 text-[10px] font-bold block mb-1">تم الفصل فيها</span>
                <span className="text-lg font-extrabold text-emerald-600">{cases.filter(c => c.status === 'تم الفصل فيها').length}</span>
              </div>
              <div className="bg-white p-3.5 rounded-lg shadow-xs border border-slate-200">
                <span className="text-slate-400 text-[10px] font-bold block mb-1">إجمالي التظلمات</span>
                <span className="text-lg font-extrabold text-indigo-600">{grievances.length}</span>
              </div>
              <div className="bg-white p-3.5 rounded-lg shadow-xs border border-slate-200">
                <span className="text-slate-400 text-[10px] font-bold block mb-1">طاقم القضاة</span>
                <span className="text-lg font-extrabold text-blue-600">{members.length}</span>
              </div>
              <div className="bg-white p-3.5 rounded-lg shadow-xs border border-slate-200">
                <span className="text-slate-400 text-[10px] font-bold block mb-1">أحكام اليوم الصادرة</span>
                <span className="text-lg font-extrabold text-purple-600">3</span>
              </div>
              <div className="bg-white p-3.5 rounded-lg shadow-xs border border-slate-200">
                <span className="text-slate-400 text-[10px] font-bold block mb-1">الجلسات اليوم</span>
                <span className="text-lg font-extrabold text-teal-600">2</span>
              </div>
            </div>

            {/* Interactive Stats & Graphical Analytics Dashboard */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-5 rounded-lg border border-slate-200 shadow-xs">
              {/* Card 1: Case Type Distribution */}
              <div className="space-y-4">
                <div className="flex items-center gap-1.5 border-b border-slate-100 pb-2">
                  <BarChart2 className="w-5 h-5 text-amber-600" />
                  <h4 className="text-xs font-bold text-slate-800">توزيع القضايا العسكرية حسب التصنيف</h4>
                </div>
                
                {/* Custom SVG Bar Chart */}
                <div className="h-44 flex items-end justify-between px-4 pb-2 border-b border-slate-200">
                  {['مخالفة عسكرية', 'تظلم إداري', 'إساءة سلطة', 'أخرى'].map((type) => {
                    const count = cases.filter(c => c.caseType === type).length;
                    const maxCount = Math.max(...['مخالفة عسكرية', 'تظلم إداري', 'إساءة سلطة', 'أخرى'].map(t => cases.filter(c => c.caseType === t).length), 1);
                    const pct = (count / maxCount) * 100;
                    return (
                      <div key={type} className="flex flex-col items-center group w-12">
                        <div className="text-[10px] font-black text-amber-700 mb-1 group-hover:scale-110 transition">{count}</div>
                        <div 
                          style={{ height: `${Math.max(pct * 1.2, 8)}px` }} 
                          className="w-8 bg-amber-600 rounded-t hover:bg-amber-500 transition-all duration-500 shadow-xs border-t border-amber-400"
                        />
                        <span className="text-[9px] font-bold text-slate-500 mt-2 rotate-12 md:rotate-0 whitespace-nowrap">{type}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Card 2: Progress Status Metrics Gauge */}
              <div className="space-y-4">
                <div className="flex items-center gap-1.5 border-b border-slate-100 pb-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <h4 className="text-xs font-bold text-slate-800">الحالة التشغيلية ونسب الإنجاز للفصل</h4>
                </div>

                <div className="space-y-3">
                  {[
                    { label: 'تم الفصل فيها ومغلقة', color: 'bg-emerald-500', count: cases.filter(c => c.status === 'تم الفصل فيها' || c.status === 'مغلقة').length },
                    { label: 'قيد التحقيق والبحث', color: 'bg-orange-500', count: cases.filter(c => c.status === 'قيد التحقيق').length },
                    { label: 'تحت المراجعة والتدقيق', color: 'bg-amber-500', count: cases.filter(c => c.status === 'تحت المراجعة').length },
                    { label: 'معلقة (بانتظار أدلة أو حضور)', color: 'bg-blue-500', count: cases.filter(c => c.status === 'بانتظار الأدلة' || c.status === 'بانتظار الجلسة').length },
                  ].map((item) => {
                    const total = cases.length || 1;
                    const pct = Math.round((item.count / total) * 100);
                    return (
                      <div key={item.label} className="space-y-1">
                        <div className="flex justify-between text-[10px] font-extrabold text-slate-600">
                          <span>{item.label}</span>
                          <span>{item.count} قضية ({pct}%)</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div 
                            style={{ width: `${pct}%` }} 
                            className={`h-full ${item.color} rounded-full transition-all duration-500`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Cloud Storage Synchronizer Wizard */}
            <div className="bg-slate-900 text-white rounded-lg p-5 border border-amber-600/30 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="space-y-1 flex-grow">
                <div className="flex items-center gap-2">
                  <Cloud className="w-5 h-5 text-sky-400" />
                  <h3 className="text-sm font-bold text-white">إعدادات التخزين السحابي والتزامن الموحد (Multi-Device Sync)</h3>
                </div>
                <p className="text-xs text-slate-300">
                  اربط موقعك بمستودع سحابي لمشاركة القضايا والمعروضات بين جميع القضاة والزوار على أجهزتهم المختلفة في ديسكورد.
                </p>
                {lastSynced && (
                  <p className="text-[10px] text-emerald-400 font-semibold">تاريخ التزامن الأخير: {lastSynced}</p>
                )}
              </div>

              {/* Mini Form & Triggers */}
              <div className="flex flex-col lg:flex-row gap-2 w-full md:w-auto">
                <div className="flex gap-2">
                  <input 
                    type="password" 
                    placeholder="مفتاح API للـ JSONBin" 
                    value={cloudApiKey} 
                    onChange={(e) => saveCloudSettings(cloudEnabled, e.target.value, cloudBinId)}
                    className="text-xs font-semibold bg-slate-800 text-white px-3 py-2 rounded outline-none border border-slate-700 w-36"
                  />
                  <input 
                    type="text" 
                    placeholder="معرف السلة (Bin ID)" 
                    value={cloudBinId} 
                    onChange={(e) => saveCloudSettings(cloudEnabled, cloudApiKey, e.target.value)}
                    className="text-xs font-semibold bg-slate-800 text-white px-3 py-2 rounded outline-none border border-slate-700 w-32"
                  />
                </div>

                <div className="flex gap-2">
                  <button 
                    onClick={handleCloudSyncPush}
                    disabled={cloudStatus === 'syncing'}
                    className="bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold px-4 py-2 rounded transition flex items-center gap-1.5"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${cloudStatus === 'syncing' ? 'animate-spin' : ''}`} />
                    رفع للسحابة
                  </button>
                  <button 
                    onClick={handleCloudSyncPull}
                    disabled={cloudStatus === 'syncing'}
                    className="bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold px-4 py-2 rounded transition flex items-center gap-1.5"
                  >
                    <Database className="w-3.5 h-3.5" />
                    جلب السحابة
                  </button>
                </div>
              </div>
            </div>

            {/* Multi-Tab Administration System */}
            <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-md">
              
              {/* Tab Navigators */}
              <div className="bg-slate-100 border-b border-slate-200 p-2 flex flex-wrap gap-1.5">
                <h4 className="text-xs font-extrabold text-slate-500 px-3 py-2 border-l border-slate-300">أقسام لوحة التحكم:</h4>
                <span className="bg-amber-100 text-amber-800 text-[10px] px-2 py-0.5 rounded font-extrabold self-center">
                  {currentUser === 'chief' ? '🛡️ رتبة رئيس القضاة (كامل الصلاحيات)' : '⚖️ رتبة قاضي عسكري (صلاحية محدودة)'}
                </span>
              </div>

              <div className="p-6 space-y-10">
                
                {/* 6.1 DATABASE CASES TAB */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">🗂️ إدارة ومعالجة القضايا العسكرية</h3>
                      <p className="text-xs text-slate-500">يتيح لك هذا القسم تعديل حالات القضايا، تدوين الأحكام والقرارات، أرشفة وطباعة الأوراق الرسمية.</p>
                    </div>
                  </div>

                  <div className="overflow-x-auto border border-slate-200 rounded-lg">
                    <table className="w-full text-right text-xs">
                      <thead className="bg-slate-900 text-white font-bold uppercase tracking-wider text-[11px]">
                        <tr>
                          <th className="p-3 border-l border-slate-700">رقم القضية</th>
                          <th className="p-3 border-l border-slate-700">المدعي</th>
                          <th className="p-3 border-l border-slate-700">المدعى عليه</th>
                          <th className="p-3 border-l border-slate-700">نوع القضية</th>
                          <th className="p-3 border-l border-slate-700">تاريخ ووقت</th>
                          <th className="p-3 border-l border-slate-700">الحالة</th>
                          <th className="p-3 text-center">الإجراءات والعمليات</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 font-semibold text-slate-700">
                        {cases.map((c) => (
                          <tr key={c.id} className="hover:bg-slate-50/50">
                            <td className="p-3 border-l border-slate-200 font-mono font-bold text-slate-900">{c.id}</td>
                            <td className="p-3 border-l border-slate-200 font-extrabold text-slate-900">{c.plaintiffName} <span className="text-[10px] text-slate-400">({c.plaintiffMilitaryId})</span></td>
                            <td className="p-3 border-l border-slate-200 font-extrabold text-slate-900">{c.defendantName} <span className="text-[10px] text-slate-400">({c.defendantMilitaryId})</span></td>
                            <td className="p-3 border-l border-slate-200 text-slate-600">{c.caseType}</td>
                            <td className="p-3 border-l border-slate-200 text-slate-500 text-[10px]">{c.date} | {c.time}</td>
                            <td className="p-3 border-l border-slate-200">{getStatusBadge(c.status)}</td>
                            
                            <td className="p-3 text-center flex items-center justify-center gap-1">
                              <button 
                                onClick={() => setSelectedCaseForEdit(c)}
                                className="bg-slate-800 hover:bg-slate-700 text-white text-[10px] px-2.5 py-1.5 rounded transition font-bold flex items-center gap-1"
                              >
                                <Edit3 className="w-3.5 h-3.5 text-amber-500" />
                                معالجة / تعديل
                              </button>

                              {currentUser === 'chief' && (
                                <button 
                                  onClick={() => {
                                    triggerConfirm(
                                      'تأكيد حذف القضية العسكرية',
                                      `هل أنت متأكد من حذف القضية رقم ${c.id} بشكل نهائي من الأرشيف وسجل النظام الموحد؟`,
                                      () => {
                                        setCases(cases.filter(x => x.id !== c.id));
                                        fetch(`/api/cases/${c.id}`, { method: 'DELETE' }).catch(err => console.error(err));
                                        addAuditLog('حذف قضية عسكرية', `تم حذف القضية العسكرية رقم ${c.id} نهائياً بواسطة رئيس القضاة`);
                                        triggerAlert('تم الحذف بنجاح', `تم شطب القضية رقم ${c.id} نهائياً من الأرشيف العسكري.`, 'success');
                                      }
                                    );
                                  }}
                                  className="bg-rose-50 text-rose-600 hover:bg-rose-100 p-1.5 rounded border border-rose-300 transition"
                                  title="حذف القضية (خاص برئيس القضاة فقط)"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 6.5 GRIEVANCES MANAGEMENT */}
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">📄 إدارة طلبات ومعاريض التظلم</h3>
                      <p className="text-xs text-slate-500">مراجعة المعاريض المرفوعة من الأفراد المعترضين على عقوبات أو تنزيل رتب.</p>
                    </div>
                  </div>

                  <div className="overflow-x-auto border border-slate-200 rounded-lg bg-white">
                    <table className="w-full text-right text-xs">
                      <thead className="bg-slate-900 text-white font-bold uppercase tracking-wider text-[11px]">
                        <tr>
                          <th className="p-3 border-l border-slate-700">رقم التظلم</th>
                          <th className="p-3 border-l border-slate-700">مقدم التظلم</th>
                          <th className="p-3 border-l border-slate-700">رقم القرار المعترض عليه</th>
                          <th className="p-3 border-l border-slate-700">تاريخ التقديم</th>
                          <th className="p-3 border-l border-slate-700">الحالة</th>
                          <th className="p-3 text-center">الإجراءات</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 font-semibold text-slate-700">
                        {grievances.map((g) => (
                          <tr key={g.id} className="hover:bg-slate-50/50">
                            <td className="p-3 border-l border-slate-200 font-mono font-bold text-slate-900">{g.id}</td>
                            <td className="p-3 border-l border-slate-200 font-extrabold text-slate-900">{g.name} <span className="text-[10px] text-slate-400">({g.militaryId} - {g.rank})</span></td>
                            <td className="p-3 border-l border-slate-200 text-slate-600">{g.decisionNumber || 'غير محدد'}</td>
                            <td className="p-3 border-l border-slate-200 text-slate-500 text-[10px]">{g.date}</td>
                            <td className="p-3 border-l border-slate-200">{getGrievanceStatusBadge(g.status)}</td>
                            <td className="p-3 text-center">
                              <button 
                                onClick={() => setSelectedGrievanceForEdit(g)}
                                className="bg-slate-800 hover:bg-slate-700 text-white text-[10px] px-2.5 py-1.5 rounded transition font-bold flex items-center gap-1 mx-auto"
                              >
                                <Edit3 className="w-3.5 h-3.5 text-amber-500" />
                                معالجة التظلم
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 6.2 MEMBERS roster MANAGEMENT (CHIEF ONLY) */}
                {currentUser === 'chief' && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-6 border-t border-slate-100">
                    
                    {/* Member creation form */}
                    <div className="premium-card p-5 bg-slate-50/60 h-fit">
                      <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
                        <Users className="w-5 h-5 text-amber-600" />
                        <h4 className="text-sm font-bold text-slate-950">إضافة قاضي / عضو جديد بالقسم</h4>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">الاسم الكامل للقاضي:</label>
                          <input 
                            type="text"
                            value={newMember.name}
                            onChange={(e) => setNewMember({...newMember, name: e.target.value})}
                            placeholder="مثال: العقيد ناصر المطلق"
                            className="w-full text-xs font-semibold px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 outline-none bg-white"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">الصفة / المرتبة القضائية:</label>
                          <input 
                            type="text"
                            value={newMember.rank}
                            onChange={(e) => setNewMember({...newMember, rank: e.target.value})}
                            placeholder="مثال: قاضي عسكري مساعد"
                            className="w-full text-xs font-semibold px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 outline-none bg-white"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">حالة الخدمة الافتراضية:</label>
                          <select 
                            value={newMember.status}
                            onChange={(e) => setNewMember({...newMember, status: e.target.value as 'نشط' | 'موقوف'})}
                            className="w-full text-xs font-bold px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 outline-none bg-white"
                          >
                            <option value="نشط">نشط</option>
                            <option value="موقوف">موقوف مؤقتاً</option>
                          </select>
                        </div>

                        <button 
                          onClick={() => {
                            if (!newMember.name || !newMember.rank) {
                              alert('يرجى كتابة الاسم والصفة أولاً.');
                              return;
                            }
                            const added: Member = {
                              id: `m-${Date.now()}`,
                              name: newMember.name,
                              rank: newMember.rank,
                              status: newMember.status as 'نشط' | 'موقوف'
                            };
                            setMembers([...members, added]);
                            fetch('/api/members', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify(added)
                            }).catch(err => console.error(err));
                            addAuditLog('إضافة عضو قضائي', `تم تعيين العضو ${newMember.name} بصفة ${newMember.rank} من قبل رئيس القضاة`);
                            setNewMember({ name: '', rank: '', status: 'نشط' });
                          }}
                          className="w-full bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold py-2.5 rounded transition shadow flex items-center justify-center gap-1"
                        >
                          <Plus className="w-4 h-4" />
                          إضافة العضو وتفعيل حسابه
                        </button>
                      </div>
                    </div>

                    {/* Member Roster List */}
                    <div className="lg:col-span-2 space-y-3">
                      <h4 className="text-sm font-bold text-slate-900">👥 إدارة ومراقبة شؤون الأعضاء والقضاة</h4>
                      
                      <div className="overflow-hidden border border-slate-200 rounded-lg">
                        <table className="w-full text-right text-xs bg-white">
                          <thead className="bg-slate-900 text-white font-bold text-[10px]">
                            <tr>
                              <th className="p-3 border-l border-slate-700">الصفة والاسم</th>
                              <th className="p-3 border-l border-slate-700 text-center">الحالة الحالية</th>
                              <th className="p-3 text-center">العمليات السريعة</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200 font-semibold text-slate-700">
                            {members.map((m) => (
                              <tr key={m.id} className="hover:bg-slate-50 transition">
                                <td className="p-3 border-l border-slate-200">
                                  <div className="font-extrabold text-slate-900">{m.name}</div>
                                  <div className="text-[10px] text-amber-700">{m.rank}</div>
                                </td>
                                <td className="p-3 border-l border-slate-200 text-center">
                                  <button 
                                    onClick={() => {
                                      if (m.name === 'JOHN MARK') {
                                        triggerAlert('تنبيه أمني عالي', 'لا يمكن إيقاف رتبة أو صلاحيات رئيس القضاة العسكري JOHN MARK من البوابة.', 'error');
                                        return;
                                      }
                                      const nextStatus = m.status === 'نشط' ? 'موقوف' : 'نشط';
                                      const updatedMember = {...m, status: nextStatus};
                                      setMembers(members.map(x => x.id === m.id ? updatedMember : x));
                                      fetch('/api/members', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify(updatedMember)
                                      }).catch(err => console.error(err));
                                      addAuditLog('تعديل حالة عضو', `تم تغيير حالة العضو ${m.name} إلى: ${nextStatus}`);
                                    }}
                                    className={`px-2.5 py-0.5 rounded text-[10px] font-bold ${
                                      m.status === 'نشط' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-rose-100 text-rose-800 border border-rose-300'
                                    }`}
                                  >
                                    {m.status} (اضغط للتغيير)
                                  </button>
                                </td>
                                <td className="p-3 text-center">
                                  <button 
                                    onClick={() => {
                                      if (m.name === 'JOHN MARK') {
                                        triggerAlert('تنبيه أمني عالي', 'لا يجوز حذف رئيس القضاة المعتمد والمؤسس للنظام.', 'error');
                                        return;
                                      }
                                      triggerConfirm(
                                        'عزل وفصل عضو قضائي',
                                        `هل تود إزالة العضو ${m.name} نهائياً من السجل وسحب كامل صلاحياته الأمنية؟`,
                                        () => {
                                          setMembers(members.filter(x => x.id !== m.id));
                                          fetch(`/api/members/${m.id}`, { method: 'DELETE' }).catch(err => console.error(err));
                                          addAuditLog('حذف عضو قضائي', `تم فصل وإزالة العضو ${m.name} من الدائرة العسكرية`);
                                          triggerAlert('تم العزل بنجاح', `تم إخراج العضو ${m.name} من ملاك الشؤون القضائية العسكرية.`, 'success');
                                        }
                                      );
                                    }}
                                    className="text-rose-600 hover:text-rose-800 text-[10px] font-bold"
                                  >
                                    حذف نهائي
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                  </div>
                )}

                {/* 6.3 VIOLATIONS EDITOR (CHIEF ONLY) */}
                {currentUser === 'chief' && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-6 border-t border-slate-100">
                    
                    {/* Violation editor form */}
                    <div className="premium-card p-5 bg-slate-50/60 h-fit">
                      <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
                        <AlertTriangle className="w-5 h-5 text-amber-600" />
                        <h4 className="text-sm font-bold text-slate-950">إضافة بند / مخالفة جديدة بالدليل</h4>
                      </div>

                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">رمز المخالفة:</label>
                            <input 
                              type="text"
                              value={newViolation.code}
                              onChange={(e) => setNewViolation({...newViolation, code: e.target.value})}
                              placeholder="مثال: 3-12"
                              className="w-full text-xs font-semibold px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 outline-none bg-white"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">درجة المخالفة:</label>
                            <select 
                              value={newViolation.degree}
                              onChange={(e) => setNewViolation({...newViolation, degree: e.target.value as any})}
                              className="w-full text-xs font-bold px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 outline-none bg-white"
                            >
                              <option value="الدرجة الأولى">الدرجة الأولى</option>
                              <option value="الدرجة الثانية">الدرجة الثانية</option>
                              <option value="الدرجة الثالثة">الدرجة الثالثة</option>
                              <option value="الدرجة الرابعة">الدرجة الرابعة</option>
                              <option value="الدرجة الخامسة">الدرجة الخامسة</option>
                              <option value="الدرجة السادسة">الدرجة السادسة</option>
                              <option value="الدرجة الصفر">الدرجة الصفر</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">عنوان البند المختصر:</label>
                          <input 
                            type="text"
                            value={newViolation.title}
                            onChange={(e) => setNewViolation({...newViolation, title: e.target.value})}
                            placeholder="مثال: حلاقة الذقن غير المناسبة"
                            className="w-full text-xs font-semibold px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 outline-none bg-white"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">وصف مادة المخالفة الكامل:</label>
                          <textarea 
                            rows={3}
                            value={newViolation.description}
                            onChange={(e) => setNewViolation({...newViolation, description: e.target.value})}
                            placeholder="اكتب التوضيح الميداني للبند وما يترتب عليه..."
                            className="w-full text-xs font-semibold px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 outline-none bg-white"
                          />
                        </div>

                        <button 
                          onClick={() => {
                            if (!newViolation.code || !newViolation.title) {
                              alert('يرجى تعبئة رمز وعنوان البند.');
                              return;
                            }
                            const added: Violation = {
                              id: `v-${Date.now()}`,
                              code: newViolation.code,
                              degree: newViolation.degree as any,
                              title: newViolation.title,
                              description: newViolation.description
                            };
                            setViolations([added, ...violations]);
                            addAuditLog('إضافة بند مخالفة', `تم إضافة بند عسكري جديد برقم ${newViolation.code} للائحة الرسمية`);
                            setNewViolation({ code: '', degree: 'الدرجة الأولى', title: '', description: '' });
                          }}
                          className="w-full bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold py-2.5 rounded transition shadow flex items-center justify-center gap-1"
                        >
                          <Plus className="w-4 h-4" />
                          إضافة البند لجدول المخالفات
                        </button>
                      </div>
                    </div>

                    {/* Violations List for quick deletion */}
                    <div className="lg:col-span-2 space-y-3">
                      <h4 className="text-sm font-bold text-slate-900">📋 إدارة وتحديث دليل المخالفات</h4>
                      
                      <div className="overflow-y-auto max-h-96 border border-slate-200 rounded-lg">
                        <table className="w-full text-right text-xs bg-white">
                          <thead className="bg-slate-900 text-white font-bold text-[10px] sticky top-0">
                            <tr>
                              <th className="p-3 border-l border-slate-700">البند والدرجة</th>
                              <th className="p-3 border-l border-slate-700">العنوان</th>
                              <th className="p-3 text-center">العمليات</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200 font-semibold text-slate-700">
                            {violations.map((v) => (
                              <tr key={v.id} className="hover:bg-slate-50 transition">
                                <td className="p-3 border-l border-slate-200">
                                  <span className="font-mono text-amber-700 block">بند {v.code}</span>
                                  <span className="text-[10px] text-slate-400">{v.degree}</span>
                                </td>
                                <td className="p-3 border-l border-slate-200">{v.title}</td>
                                <td className="p-3 text-center">
                                  <button 
                                    onClick={() => {
                                      triggerConfirm(
                                        'إلغاء بند لائحي عسكري',
                                        `هل تود إلغاء وإزالة المخالفة ${v.code} (${v.title}) من الدليل والموسوعة نهائياً؟`,
                                        () => {
                                          setViolations(violations.filter(x => x.id !== v.id));
                                          fetch(`/api/violations/${v.id}`, { method: 'DELETE' }).catch(err => console.error(err));
                                          addAuditLog('حذف بند مخالفة', `تم حذف مادة المخالفة رقم ${v.code} من اللائحة الرسمية`);
                                          triggerAlert('تم إلغاء البند', `تم إزالة بند المخالفة رقم ${v.code} بنجاح.`, 'success');
                                        }
                                      );
                                    }}
                                    className="text-rose-600 hover:text-rose-800 text-[10px] font-bold"
                                  >
                                    إزالة
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                  </div>
                )}

                {/* 6.6 ANNOUNCEMENTS PUBLISHER (CHIEF ONLY) */}
                {currentUser === 'chief' && (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-6 border-t border-slate-100">
                    
                    {/* Announcement creation form */}
                    <div className="premium-card p-5 bg-slate-50/60 h-fit">
                      <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
                        <Megaphone className="w-5 h-5 text-amber-600" />
                        <h4 className="text-sm font-bold text-slate-950">نشر إعلان / تعميم قضائي جديد</h4>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">نوع الإعلان / الفئة:</label>
                          <select 
                            value={newAnnouncement.category}
                            onChange={(e) => setNewAnnouncement({...newAnnouncement, category: e.target.value})}
                            className="w-full text-xs font-bold px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 outline-none bg-white"
                          >
                            <option value="مواعيد جلسات">مواعيد جلسات</option>
                            <option value="تعاميم">تعاميم</option>
                            <option value="تحديث لوائح">تحديث لوائح</option>
                            <option value="قرارات">قرارات</option>
                            <option value="تعيينات">تعيينات</option>
                            <option value="ترقية">ترقيات</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">عنوان الإعلان الرئيسي:</label>
                          <input 
                            type="text"
                            value={newAnnouncement.title}
                            onChange={(e) => setNewAnnouncement({...newAnnouncement, title: e.target.value})}
                            placeholder="مثال: إعلان موعد الجلسة القضائية رقم 4"
                            className="w-full text-xs font-semibold px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 outline-none bg-white"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1">موضوع ونص التعميم الكامل:</label>
                          <textarea 
                            rows={3}
                            value={newAnnouncement.content}
                            onChange={(e) => setNewAnnouncement({...newAnnouncement, content: e.target.value})}
                            placeholder="اكتب تفاصيل البلاغ العسكري هنا..."
                            className="w-full text-xs font-semibold px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 outline-none bg-white"
                          />
                        </div>

                        <button 
                          onClick={() => {
                            if (!newAnnouncement.title || !newAnnouncement.content) {
                              alert('يرجى تعبئة حقل العنوان والمحتوى لنشر الإعلان.');
                              return;
                            }
                            const added: Announcement = {
                              id: `ann-${Date.now()}`,
                              title: newAnnouncement.title,
                              content: newAnnouncement.content,
                              date: new Date().toISOString().split('T')[0],
                              category: newAnnouncement.category as any
                            };
                            setAnnouncements([added, ...announcements]);
                            fetch('/api/announcements', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify(added)
                            }).catch(err => console.error(err));
                            addAuditLog('نشر إعلان رسمي', `تم نشر إعلان بعنوان: ${newAnnouncement.title}`);
                            setNewAnnouncement({ title: '', content: '', category: 'تعاميم' });
                          }}
                          className="w-full bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold py-2.5 rounded transition shadow flex items-center justify-center gap-1"
                        >
                          <Megaphone className="w-4 h-4" />
                          نشر التعميم للبوابة العامة
                        </button>
                      </div>
                    </div>

                    {/* Published Announcements List */}
                    <div className="lg:col-span-2 space-y-3">
                      <h4 className="text-sm font-bold text-slate-900">📢 إدارة التعاميم المنشورة للعامة</h4>
                      
                      <div className="overflow-y-auto max-h-96 border border-slate-200 rounded-lg">
                        <table className="w-full text-right text-xs bg-white">
                          <thead className="bg-slate-900 text-white font-bold text-[10px] sticky top-0">
                            <tr>
                              <th className="p-3 border-l border-slate-700">الفئة والتاريخ</th>
                              <th className="p-3 border-l border-slate-700">العنوان</th>
                              <th className="p-3 text-center">العمليات</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-200 font-semibold text-slate-700">
                            {announcements.map((ann) => (
                              <tr key={ann.id} className="hover:bg-slate-50 transition">
                                <td className="p-3 border-l border-slate-200">
                                  <span className="bg-amber-100 text-amber-800 text-[10px] px-2 py-0.5 rounded font-extrabold">{ann.category}</span>
                                  <span className="text-[10px] text-slate-400 block mt-1">{ann.date}</span>
                                </td>
                                <td className="p-3 border-l border-slate-200 font-bold">{ann.title}</td>
                                <td className="p-3 text-center">
                                  <button 
                                    onClick={() => {
                                      triggerConfirm(
                                        'حذف وإسقاط إعلان تعميم',
                                        `هل تود حذف هذا التعميم/الإعلان: "${ann.title}" من البوابة العامة للأبد؟`,
                                        () => {
                                          setAnnouncements(announcements.filter(x => x.id !== ann.id));
                                          fetch(`/api/announcements/${ann.id}`, { method: 'DELETE' }).catch(err => console.error(err));
                                          addAuditLog('حذف إعلان رسمي', `تم حذف الإعلان بعنوان: ${ann.title}`);
                                          triggerAlert('تم سحب التعميم', 'تم حذف الإعلان وإزالته من شاشات العرض المفتوحة بنجاح.', 'success');
                                        }
                                      );
                                    }}
                                    className="text-rose-600 hover:text-rose-800 text-[10px] font-bold"
                                  >
                                    حذف نهائي
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                  </div>
                )}

                {/* 6.7 AUDIT LOG SYSTEM (CHIEF ONLY) */}
                {currentUser === 'chief' && (
                  <div className="space-y-4 pt-6 border-t border-slate-100">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="text-base font-extrabold text-slate-900">🛡️ سجل العمليات والمراقبة الأمنية (Audit Logs)</h3>
                        <p className="text-xs text-slate-500">يتتبع النظام تلقائياً وبشكل حي جميع التعديلات والإجراءات والإرسالات المنفذة من قبل القضاة.</p>
                      </div>
                      <button 
                        onClick={() => {
                          const confirmClear = window.confirm('هل أنت متأكد من تصفير سجل العمليات بالكامل؟');
                          if (confirmClear) {
                            setAuditLogs([]);
                            alert('تم تصفير سجل العمليات.');
                          }
                        }}
                        className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold px-3 py-1.5 rounded transition"
                      >
                        تصفير السجل
                      </button>
                    </div>

                    <div className="overflow-y-auto max-h-80 border border-slate-200 rounded-lg">
                      <table className="w-full text-right text-xs bg-white">
                        <thead className="bg-slate-950 text-white font-bold text-[10px] sticky top-0">
                          <tr>
                            <th className="p-3 border-l border-slate-800">وقت وتاريخ الإجراء</th>
                            <th className="p-3 border-l border-slate-800">العضو المسؤول</th>
                            <th className="p-3 border-l border-slate-800">اسم العملية</th>
                            <th className="p-3">تفاصيل التحديث</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 font-semibold text-slate-700 font-mono text-[11px]">
                          {auditLogs.length === 0 ? (
                            <tr>
                              <td colSpan={4} className="p-6 text-center text-slate-400 font-bold">لا يوجد عمليات مسجلة في الجلسة الحالية.</td>
                            </tr>
                          ) : (
                            auditLogs.map((log) => (
                              <tr key={log.id} className="hover:bg-slate-50 transition">
                                <td className="p-3 border-l border-slate-200 text-slate-500">{log.timestamp}</td>
                                <td className="p-3 border-l border-slate-200 text-slate-900 font-bold">{log.user}</td>
                                <td className="p-3 border-l border-slate-200 text-amber-700 font-bold">{log.action}</td>
                                <td className="p-3 text-slate-600 font-bold">{log.details}</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

              </div>

            </div>

          </div>
        )}

      </main>

      {/* ==================== MODAL: CASE PROCESSOR / DETAILS WRITER ==================== */}
      {selectedCaseForEdit && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border-t-4 border-amber-600 animate-scaleUp">
            
            <div className="bg-slate-900 text-white p-5 flex justify-between items-center border-b border-amber-500">
              <div>
                <span className="text-[10px] bg-amber-500 text-slate-950 px-2 py-0.5 rounded font-extrabold uppercase">لوحة معالجة القضايا</span>
                <h3 className="text-base font-bold font-amiri mt-1">تعديل ملف ومجريات القضية: {selectedCaseForEdit.id}</h3>
              </div>
              <button 
                onClick={() => setSelectedCaseForEdit(null)}
                className="text-slate-400 hover:text-white font-bold text-lg"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-6">
              
              {/* Quick case details for context */}
              <div className="bg-slate-50 p-4 rounded border border-slate-200 text-xs text-slate-600 font-semibold grid grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <span className="text-[10px] text-slate-400 block">المدعي:</span>
                  <span className="text-slate-900 font-bold">{selectedCaseForEdit.plaintiffName}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">المدعى عليه:</span>
                  <span className="text-slate-900 font-bold">{selectedCaseForEdit.defendantName}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">نوع الدعوى:</span>
                  <span>{selectedCaseForEdit.caseType}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block">تاريخ التسجيل:</span>
                  <span>{selectedCaseForEdit.date}</span>
                </div>
              </div>

              {/* Uploaded Evidence Downloads */}
              <div className="bg-slate-50 p-4 rounded border border-slate-200 space-y-3">
                <h4 className="text-xs font-extrabold text-slate-900">📁 الأدلة المرفوعة من قبل المدعي (متاحة للتحميل):</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedCaseForEdit.evidenceDoc && (
                    <div className="flex gap-1">
                      <a 
                        href={selectedCaseForEdit.evidenceDoc}
                        download="evidence-document"
                        className="bg-[#3b2a22] text-[#f5ebd6] text-xs font-bold px-3 py-2 rounded border border-[#c5a065] hover:bg-[#5a3e2e] transition flex items-center gap-1"
                      >
                        📄 تحميل مستند
                      </a>
                      <button 
                        type="button"
                        onClick={() => window.open(selectedCaseForEdit.evidenceDoc, '_blank')}
                        className="bg-[#5a3e2e] text-[#f5ebd6] text-xs font-bold px-3 py-2 rounded border border-[#c5a065] hover:bg-[#3b2a22] transition flex items-center gap-1"
                      >
                        👁️ عرض مستند
                      </button>
                    </div>
                  )}
                  {selectedCaseForEdit.evidenceVideo && (
                    <div className="flex gap-1">
                      <a 
                        href={selectedCaseForEdit.evidenceVideo}
                        download="evidence-video"
                        className="bg-[#3b2a22] text-[#f5ebd6] text-xs font-bold px-3 py-2 rounded border border-[#c5a065] hover:bg-[#5a3e2e] transition flex items-center gap-1"
                      >
                        🎬 تحميل فيديو
                      </a>
                      <button 
                        type="button"
                        onClick={() => window.open(selectedCaseForEdit.evidenceVideo, '_blank')}
                        className="bg-[#5a3e2e] text-[#f5ebd6] text-xs font-bold px-3 py-2 rounded border border-[#c5a065] hover:bg-[#3b2a22] transition flex items-center gap-1"
                      >
                        👁️ عرض فيديو
                      </button>
                    </div>
                  )}
                  {selectedCaseForEdit.evidenceNote && (
                    <div className="flex gap-1">
                      <a 
                        href={selectedCaseForEdit.evidenceNote}
                        download="evidence-note"
                        className="bg-[#3b2a22] text-[#f5ebd6] text-xs font-bold px-3 py-2 rounded border border-[#c5a065] hover:bg-[#5a3e2e] transition flex items-center gap-1"
                      >
                        📝 تحميل ملاحظات
                      </a>
                      <button 
                        type="button"
                        onClick={() => window.open(selectedCaseForEdit.evidenceNote, '_blank')}
                        className="bg-[#5a3e2e] text-[#f5ebd6] text-xs font-bold px-3 py-2 rounded border border-[#c5a065] hover:bg-[#3b2a22] transition flex items-center gap-1"
                      >
                        👁️ عرض ملاحظات
                      </button>
                    </div>
                  )}
                  {selectedCaseForEdit.evidenceImage && (
                    <div className="flex gap-1">
                      <a 
                        href={selectedCaseForEdit.evidenceImage}
                        download="evidence-image"
                        className="bg-[#3b2a22] text-[#f5ebd6] text-xs font-bold px-3 py-2 rounded border border-[#c5a065] hover:bg-[#5a3e2e] transition flex items-center gap-1"
                      >
                        🖼️ تحميل صورة
                      </a>
                      <button 
                        type="button"
                        onClick={() => window.open(selectedCaseForEdit.evidenceImage, '_blank')}
                        className="bg-[#5a3e2e] text-[#f5ebd6] text-xs font-bold px-3 py-2 rounded border border-[#c5a065] hover:bg-[#3b2a22] transition flex items-center gap-1"
                      >
                        👁️ عرض صورة
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Status and Judge Assignment */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">تغيير حالة القضية الحالية:</label>
                  <select 
                    value={selectedCaseForEdit.status}
                    onChange={(e) => {
                      const nextStatus = e.target.value as any;
                      setCases(cases.map(c => c.id === selectedCaseForEdit.id ? {...c, status: nextStatus} : c));
                      setSelectedCaseForEdit({...selectedCaseForEdit, status: nextStatus});
                      addAuditLog('تحديث حالة القضية', `تم تعديل حالة القضية ${selectedCaseForEdit.id} إلى: ${nextStatus}`);
                    }}
                    className="w-full text-xs font-bold bg-white border border-slate-300 rounded px-3 py-2.5 outline-none focus:ring-1 focus:ring-amber-500"
                  >
                    <option value="تحت المراجعة">🟡 تحت المراجعة</option>
                    <option value="قيد التحقيق">🟠 قيد التحقيق</option>
                    <option value="بانتظار الأدلة">🟣 بانتظار الأدلة</option>
                    <option value="بانتظار الجلسة">🔵 بانتظار الجلسة</option>
                    <option value="مؤجلة">⏳ مؤجلة</option>
                    <option value="تم الفصل فيها">🟢 تم الفصل فيها</option>
                    <option value="مغلقة">⚪ مغلقة</option>
                    <option value="مرفوضة">🔴 مرفوضة</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">تعيين القاضي العسكري المسؤول:</label>
                  <select 
                    value={selectedCaseForEdit.judgeInCharge}
                    onChange={(e) => {
                      const nextJudge = e.target.value;
                      setCases(cases.map(c => c.id === selectedCaseForEdit.id ? {...c, judgeInCharge: nextJudge} : c));
                      setSelectedCaseForEdit({...selectedCaseForEdit, judgeInCharge: nextJudge});
                      addAuditLog('تعيين قاضي للقضية', `تم تعيين القاضي ${nextJudge} للنظر في القضية ${selectedCaseForEdit.id}`);
                    }}
                    className="w-full text-xs font-bold bg-white border border-slate-300 rounded px-3 py-2.5 outline-none focus:ring-1 focus:ring-amber-500"
                  >
                    <option value="لم يحدد بعد">قم بالاختيار من قائمة القضاة...</option>
                    {members.filter(m => m.status === 'نشط').map(m => (
                      <option key={m.id} value={m.name}>{m.name} ({m.rank})</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Judgment Text */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">منطوق وصيغة الحكم القضائي العسكري (الحكم الصادر):</label>
                <textarea 
                  rows={4}
                  value={selectedCaseForEdit.judgment || ''}
                  onChange={(e) => {
                    const nextJudgment = e.target.value;
                    setCases(cases.map(c => c.id === selectedCaseForEdit.id ? {...c, judgment: nextJudgment} : c));
                    setSelectedCaseForEdit({...selectedCaseForEdit, judgment: nextJudgment});
                  }}
                  placeholder="اكتب هنا الإجراء العقابي بالتفصيل، وتحديد رقم بند المخالفة وعدد النقاط والقرارات التأديبية..."
                  className="w-full text-xs font-semibold px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 outline-none bg-white"
                />
              </div>

              {/* Judge Private Notes */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">ملاحظات وحيثيات الحكم الإضافية بالملف:</label>
                <textarea 
                  rows={2}
                  value={selectedCaseForEdit.judgeNotes || ''}
                  onChange={(e) => {
                    const nextNotes = e.target.value;
                    setCases(cases.map(c => c.id === selectedCaseForEdit.id ? {...c, judgeNotes: nextNotes} : c));
                    setSelectedCaseForEdit({...selectedCaseForEdit, judgeNotes: nextNotes});
                  }}
                  placeholder="ملاحظات سرية أو أسباب اختيار هذه العقوبة تحديداً..."
                  className="w-full text-xs font-semibold px-3 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 outline-none bg-white"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                <button 
                  onClick={() => {
                    setPrintCase(selectedCaseForEdit);
                  }}
                  className="bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold px-4 py-2 rounded transition flex items-center gap-1"
                >
                  <Printer className="w-4 h-4" />
                  طباعة ومراجعة صك الحكم
                </button>

                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      fetch(`/api/cases/${selectedCaseForEdit.id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(selectedCaseForEdit)
                      }).catch(err => console.error("Error updating case:", err));
                      addAuditLog('تحديث ملف قضية', `تم تعديل بيانات القضية ${selectedCaseForEdit.id} بنجاح`);
                      setSelectedCaseForEdit(null);
                    }}
                    className="bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold px-5 py-2.5 rounded transition shadow"
                  >
                    تأكيد وحفظ التحديثات بالملف
                  </button>
                  <button 
                    onClick={() => setSelectedCaseForEdit(null)}
                    className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold px-4 py-2.5 rounded transition"
                  >
                    إغلاق النافذة
                  </button>
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* ==================== MODAL: GRIEVANCE PROCESSOR ==================== */}
      {selectedGrievanceForEdit && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border-t-4 border-amber-600 animate-scaleUp">
            
            <div className="bg-slate-900 text-white p-5 flex justify-between items-center border-b border-amber-500">
              <div>
                <span className="text-[10px] bg-amber-500 text-slate-950 px-2 py-0.5 rounded font-extrabold uppercase">لوحة معالجة التظلمات</span>
                <h3 className="text-base font-bold font-amiri mt-1">مراجعة معروض التظلم: {selectedGrievanceForEdit.id}</h3>
              </div>
              <button 
                onClick={() => setSelectedGrievanceForEdit(null)}
                className="text-slate-400 hover:text-white font-bold text-lg"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-6">
              
              {/* Grievance metadata */}
              <div className="bg-slate-50 p-4 rounded border border-slate-200 text-xs text-slate-600 font-semibold space-y-2">
                <p><span className="text-slate-400">مقدم الطلب:</span> <span className="text-slate-900 font-bold">{selectedGrievanceForEdit.name}</span> (الرقم العسكري: {selectedGrievanceForEdit.militaryId} • قطاع {selectedGrievanceForEdit.sector})</p>
                <p><span className="text-slate-400">رقم القرار المعترض عليه:</span> <span className="text-amber-800 font-bold">{selectedGrievanceForEdit.decisionNumber || 'غير محدد'}</span></p>
                <p className="bg-white p-2.5 rounded border border-slate-100"><span className="text-slate-400 block mb-1">أسباب التظلم والشرح:</span> <span className="text-slate-800">{selectedGrievanceForEdit.reason}</span></p>
                <p className="bg-white p-2.5 rounded border border-slate-100"><span className="text-slate-400 block mb-1">الطلب المرغوب:</span> <span className="text-slate-800">{selectedGrievanceForEdit.request}</span></p>
                <div className="flex flex-wrap gap-2">
                  {selectedGrievanceForEdit.attachmentsDoc && (
                    <>
                      <a href={selectedGrievanceForEdit.attachmentsDoc} download="grievance-doc" className="bg-[#3b2a22] text-[#f5ebd6] text-[10px] font-bold px-2 py-1 rounded border border-[#c5a065] hover:bg-[#5a3e2e]">📄 تحميل مستند</a>
                      <button onClick={() => window.open(selectedGrievanceForEdit.attachmentsDoc, '_blank')} className="bg-[#5a3e2e] text-[#f5ebd6] text-[10px] font-bold px-2 py-1 rounded border border-[#c5a065] hover:bg-[#3b2a22]">👁️ عرض مستند</button>
                    </>
                  )}
                  {selectedGrievanceForEdit.attachmentsVideo && (
                    <>
                      <a href={selectedGrievanceForEdit.attachmentsVideo} download="grievance-video" className="bg-[#3b2a22] text-[#f5ebd6] text-[10px] font-bold px-2 py-1 rounded border border-[#c5a065] hover:bg-[#5a3e2e]">🎬 تحميل فيديو</a>
                      <button onClick={() => window.open(selectedGrievanceForEdit.attachmentsVideo, '_blank')} className="bg-[#5a3e2e] text-[#f5ebd6] text-[10px] font-bold px-2 py-1 rounded border border-[#c5a065] hover:bg-[#3b2a22]">👁️ عرض فيديو</button>
                    </>
                  )}
                  {selectedGrievanceForEdit.attachmentsNote && (
                    <>
                      <a href={selectedGrievanceForEdit.attachmentsNote} download="grievance-note" className="bg-[#3b2a22] text-[#f5ebd6] text-[10px] font-bold px-2 py-1 rounded border border-[#c5a065] hover:bg-[#5a3e2e]">📝 تحميل ملاحظات</a>
                      <button onClick={() => window.open(selectedGrievanceForEdit.attachmentsNote, '_blank')} className="bg-[#5a3e2e] text-[#f5ebd6] text-[10px] font-bold px-2 py-1 rounded border border-[#c5a065] hover:bg-[#3b2a22]">👁️ عرض ملاحظات</button>
                    </>
                  )}
                  {selectedGrievanceForEdit.attachmentsImage && (
                    <>
                      <a href={selectedGrievanceForEdit.attachmentsImage} download="grievance-image" className="bg-[#3b2a22] text-[#f5ebd6] text-[10px] font-bold px-2 py-1 rounded border border-[#c5a065] hover:bg-[#5a3e2e]">🖼️ تحميل صورة</a>
                      <button onClick={() => window.open(selectedGrievanceForEdit.attachmentsImage, '_blank')} className="bg-[#5a3e2e] text-[#f5ebd6] text-[10px] font-bold px-2 py-1 rounded border border-[#c5a065] hover:bg-[#3b2a22]">👁️ عرض صورة</button>
                    </>
                  )}
                </div>
              </div>

              {/* Status and Action Selection */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">اتخاذ قرار حيال التظلم:</label>
                  <select 
                    value={selectedGrievanceForEdit.status}
                    onChange={(e) => {
                      const nextStatus = e.target.value as any;
                      setGrievances(grievances.map(g => g.id === selectedGrievanceForEdit.id ? {...g, status: nextStatus} : g));
                      setSelectedGrievanceForEdit({...selectedGrievanceForEdit, status: nextStatus});
                      addAuditLog('تعديل حالة تظلم', `تم تعديل حالة معروض التظلم ${selectedGrievanceForEdit.id} إلى: ${nextStatus}`);
                    }}
                    className="w-full text-xs font-bold bg-white border border-slate-300 rounded px-3 py-2.5 outline-none focus:ring-1 focus:ring-amber-500"
                  >
                    <option value="تحت المراجعة">🟡 قيد الدراسة والمراجعة</option>
                    <option value="مقبول">🟢 قبول التظلم وإجراء التعديل</option>
                    <option value="مرفوض">🔴 رفض التظلم وتأييد العقوبة</option>
                    <option value="إعادة للمراجعة">🔵 إعادة للمراجعة واستدعاء الأطراف</option>
                    <option value="مغلق">⚪ إغلاق التظلم نهائياً</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">التعليق الرسمي والتبرير الإداري:</label>
                  <input 
                    type="text"
                    value={selectedGrievanceForEdit.comments || ''}
                    onChange={(e) => {
                      const nextComments = e.target.value;
                      setGrievances(grievances.map(g => g.id === selectedGrievanceForEdit.id ? {...g, comments: nextComments} : g));
                      setSelectedGrievanceForEdit({...selectedGrievanceForEdit, comments: nextComments});
                    }}
                    placeholder="مثال: تم قبول تظلمك وسيتم تعديل الرتبة بالملف..."
                    className="w-full text-xs font-semibold px-3 py-2.5 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500 outline-none bg-white"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                <button 
                  onClick={() => {
                    fetch(`/api/grievances/${selectedGrievanceForEdit.id}`, {
                      method: 'PUT',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(selectedGrievanceForEdit)
                    }).catch(err => console.error("Error updating grievance:", err));
                    addAuditLog('معالجة تظلم عسكري', `تم حفظ قرارات التظلم رقم ${selectedGrievanceForEdit.id} بنجاح`);
                    setSelectedGrievanceForEdit(null);
                  }}
                  className="bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold px-5 py-2.5 rounded transition shadow"
                >
                  حفظ القرار والتعليق
                </button>
                <button 
                  onClick={() => setSelectedGrievanceForEdit(null)}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold px-4 py-2.5 rounded transition"
                >
                  إغلاق
                </button>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* ==================== PRINT PREVIEW DIALOG ==================== */}
      {printCase && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md flex items-center justify-center p-4 z-50 overflow-y-auto animate-fadeIn">
          <div className="bg-white rounded-md max-w-4xl w-full p-8 space-y-6 text-slate-900 shadow-2xl relative border-8 border-slate-900 animate-scaleUp">
            
            {/* Header Stamp styling */}
            <div className="border-b-4 border-double border-slate-900 pb-6 flex flex-col md:flex-row justify-between items-center text-center md:text-right gap-4">
              <div className="space-y-1">
                <h2 className="text-xl font-extrabold font-amiri tracking-wide text-slate-900">سيرفر NICE CITY الرسمي</h2>
                <h3 className="text-sm font-bold text-slate-700">دائرة الرقابة والتفتيش والضبط العسكري</h3>
                <h4 className="text-xs font-bold text-slate-500">قسم الشؤون القضائية العسكرية المعتمد</h4>
              </div>

              {/* Logo placeholder inside print */}
              <div className="w-16 h-16 border-2 border-slate-900 rounded-full flex items-center justify-center bg-slate-100">
                <Scale className="w-8 h-8 text-slate-900" />
              </div>

              <div className="space-y-1 text-center md:text-left text-xs font-semibold text-slate-500">
                <p>رقم المستند: <span className="font-mono text-slate-900 font-bold">{printCase.id}</span></p>
                <p>تاريخ الاستخراج: {new Date().toLocaleDateString('ar-SA')}</p>
                <p>حالة الدعوى: <span className="font-bold text-slate-900">{printCase.status}</span></p>
              </div>
            </div>

            {/* Bismillah */}
            <p className="font-amiri text-center text-xl font-bold tracking-widest text-slate-800">
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </p>

            <div className="text-center">
              <h3 className="text-lg font-bold font-amiri underline underline-offset-4 decoration-2 decoration-slate-900">
                صك وقرار قضائي عسكري صادر عن الدائرة القضائية
              </h3>
            </div>

            {/* Print Body Details */}
            <div className="space-y-4 text-xs font-semibold leading-relaxed text-slate-800">
              
              {/* Section 1: Parties */}
              <div className="border border-slate-900 p-3 bg-slate-50">
                <span className="text-[10px] font-bold text-slate-500 block mb-1">أولاً: أطراف الخصومة والدعوى العسكرية الموثقة:</span>
                <p className="mb-1"><strong>الجهة المدعية (المدعي):</strong> {printCase.plaintiffName} • الرقم العسكري: {printCase.plaintiffMilitaryId} • القطاع: {printCase.plaintiffDept}</p>
                <p><strong>الجهة المدعى عليها (المدعى عليه):</strong> {printCase.defendantName} • الرقم العسكري: {printCase.defendantMilitaryId} • القطاع: {printCase.defendantSector}</p>
              </div>

              {/* Section 2: Case Details */}
              <div className="p-2 border border-slate-900">
                <span className="text-[10px] font-bold text-slate-500 block mb-1">ثانياً: تفاصيل ومجريات الواقعة المسجلة:</span>
                <p className="mb-2"><strong>موضوع القضية الرئيسي:</strong> {printCase.subject}</p>
                <p className="bg-slate-50 p-2 border border-slate-200 text-[11px] leading-relaxed"><strong>وصف القضية التفصيلي:</strong> {printCase.description}</p>
              </div>

              {/* Section 3: Verdict */}
              <div className="p-3 border-2 border-slate-900 bg-slate-100">
                <span className="text-[10px] font-bold text-slate-700 block mb-1">ثالثاً: المنطوق والقرار القضائي النهائي الملزم:</span>
                <p className="text-[12px] font-extrabold text-slate-900 leading-relaxed font-amiri">
                  {printCase.judgment || 'لا يزال الملف قيد الدراسة والتحقيق والمداولة ولم يتم النطق بحكم رسمي بالملف حتى تاريخ طباعة هذا المستند.'}
                </p>
                
                {printCase.judgeNotes && (
                  <p className="mt-2 text-[10px] text-slate-500 italic">ملاحظات قضائية ملحقة: {printCase.judgeNotes}</p>
                )}
              </div>

              <div className="pt-4 grid grid-cols-2 text-center text-xs font-bold relative">
                <div>
                  <p className="text-slate-500">القاضي العسكري المختص بالملف</p>
                  <p className="mt-6 text-slate-900 font-extrabold">{printCase.judgeInCharge || 'لم يعين'}</p>
                  <p className="text-[10px] text-slate-400">التوقيع الإلكتروني معتمد</p>
                </div>
                <div className="relative">
                  <p className="text-slate-500 font-bold">رئيس القضاة العسكريين</p>
                  <p className="mt-6 text-slate-900 font-extrabold">JOHN MARK</p>
                  <p className="text-[10px] text-slate-400">توقيع ومصادقة نهائية للمجلس</p>
                  
                  {/* Real Golden Holographic Seal Stamp SVG overlay */}
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 -rotate-12 w-20 h-20 border-4 border-amber-600/60 rounded-full flex flex-col items-center justify-center bg-amber-50/70 p-1 pointer-events-none select-none">
                    <div className="border-2 border-dashed border-amber-600/50 rounded-full w-full h-full flex flex-col items-center justify-center">
                      <Scale className="w-5 h-5 text-amber-700/80" />
                      <span className="text-[7px] font-black text-amber-800">مصادق ومختوم</span>
                      <span className="text-[6px] font-bold text-amber-600">NICE CITY</span>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            <div className="border-t border-slate-300 pt-4 flex justify-between items-center text-[10px] text-slate-400 font-semibold no-print">
              <span>قسم الشؤون القضائية العسكرية • NICE CITY</span>
              <div className="flex gap-2">
                <button 
                  onClick={() => window.print()}
                  className="bg-amber-600 hover:bg-amber-500 text-white font-bold px-4 py-2 rounded transition flex items-center gap-1 shadow-md"
                >
                  <Printer className="w-4 h-4" />
                  تأكيد وطباعة الورقة
                </button>
                <button 
                  onClick={() => setPrintCase(null)}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold px-4 py-2 rounded transition"
                >
                  إغلاق المعاينة
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 5. FOOTER */}
      <footer className="bg-slate-950 text-white border-t-2 border-amber-500 mt-12 py-8 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-6 text-center md:text-right">
          
          <div className="space-y-2">
            <h3 className="text-base font-bold text-amber-400 font-amiri flex items-center justify-center md:justify-start gap-2">
              قسم الشؤون القضائية العسكرية
              <Shield className="w-5 h-5 text-orange-500" />
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              البوابة القضائية الموحدة لتنظيم وضبط الإجراءات القانونية العسكرية لجميع منسوبي القطاعات الأمنية والعسكرية بمدينة <span className="text-orange-500 font-bold">NICE CITY</span>.
            </p>
          </div>

          <div className="space-y-2 flex flex-col justify-center items-center">
            <span className="font-amiri text-lg text-[#c5a065] font-bold">العدل والانضباط والحكمة</span>
            <span className="text-[10px] text-[#c5a065] font-mono">NICE CITY — {new Date().getFullYear()}</span>
          </div>

          <div className="space-y-2 text-center md:text-left text-xs font-semibold text-[#c5a065]">
            <p className="text-[#f5ebd6] font-bold">مشرف ومصمم الموقع: JOHN MARK</p>
            <p>جميع البيانات واللوائح والقرارات القضائية محمية بموجب قانون السرية العسكرية للمدينة.</p>
            <p className="text-[10px] text-slate-500 font-mono">Portal Version 4.1.2 - Premium UI/UX</p>
          </div>

        </div>
      </footer>

      {/* ==================== CUSTOM CONFIRMATION DIALOG ==================== */}
      {customConfirm && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn no-print">
          <div className="bg-[#1e1511] border border-[#c5a065] rounded-lg max-w-md w-full p-6 text-[#f5ebd6] shadow-2xl relative overflow-hidden animate-scaleUp">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full filter blur-2xl"></div>
            
            <div className="flex items-start gap-4 mb-4">
              <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-lg text-amber-400">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="text-right">
                <h3 className="text-base font-bold text-white font-amiri tracking-wide">{customConfirm.title}</h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed font-semibold">{customConfirm.message}</p>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-800/80 pt-4 mt-4">
              <button
                onClick={() => setCustomConfirm(null)}
                className="bg-[#2a1d17] hover:bg-[#38271e] text-slate-400 font-bold px-4 py-2 rounded text-xs transition border border-slate-800"
              >
                إلغاء الأمر
              </button>
              <button
                onClick={() => {
                  customConfirm.onConfirm();
                  setCustomConfirm(null);
                }}
                className="bg-amber-600 hover:bg-amber-500 text-white font-bold px-4 py-2 rounded text-xs transition shadow-md"
              >
                نعم، تأكيد الإجراء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== CUSTOM ALERT DIALOG ==================== */}
      {customAlert && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn no-print">
          <div className="bg-[#161a22] border border-blue-500/30 rounded-lg max-w-md w-full p-6 text-slate-100 shadow-2xl relative overflow-hidden animate-scaleUp">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full filter blur-2xl"></div>
            
            <div className="flex items-start gap-4 mb-4">
              <div className={`p-3 rounded-lg border ${
                customAlert.type === 'success' 
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                  : customAlert.type === 'error' 
                    ? 'bg-rose-500/10 border-rose-500/30 text-rose-400' 
                    : 'bg-blue-500/10 border-blue-500/30 text-blue-400'
              }`}>
                {customAlert.type === 'success' ? (
                  <CheckCircle className="w-6 h-6" />
                ) : customAlert.type === 'error' ? (
                  <AlertTriangle className="w-6 h-6" />
                ) : (
                  <ShieldCheck className="w-6 h-6" />
                )}
              </div>
              <div className="text-right">
                <h3 className="text-base font-bold text-white font-amiri tracking-wide">{customAlert.title}</h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed font-semibold">{customAlert.message}</p>
              </div>
            </div>

            <div className="flex justify-end border-t border-slate-800 pt-4 mt-4">
              <button
                onClick={() => setCustomAlert(null)}
                className={`font-bold px-5 py-2 rounded text-xs transition shadow-md ${
                  customAlert.type === 'success' 
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white' 
                    : customAlert.type === 'error' 
                      ? 'bg-rose-600 hover:bg-rose-500 text-white' 
                      : 'bg-amber-600 hover:bg-amber-500 text-white'
                }`}
              >
                موافق
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
