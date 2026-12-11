// ===================================================
//  FOUNDATION (helpers, storage)
// ==========================================================
'use strict';

/* Part A: helpers */

function $(selector, parent) {
  return (parent || document).querySelector(selector);
}

function $$(selector, parent) {
  return Array.from((parent || document).querySelectorAll(selector));
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function setVisible(element, visible) {
  element.style.display = visible ? '' : 'none';
}


/* Part B: storage */

const STORAGE_KEYS = {
  reportMonth: 'admin.reportMonth',
  toast: 'admin.pendingToast',
  language: 'admin.language',
};

function getCurrentLanguage() {
  return readStorage(STORAGE_KEYS.language, 'en');
}

const TRANSLATIONS = {
  en: {
    dashboard: 'Dashboard',
    knowledgeBase: 'Knowledge Base',
    staffManagement: 'Staff Management',
    performanceReports: 'Performance Reports',
    settings: 'Settings',
    logout: 'Logout',
    adminWorkspace: 'ADMIN WORKSPACE',
    adminAccess: 'Admin access',
    allSystemsOperational: 'All systems operational',
    adminPortal: 'ADMIN PORTAL',
    systemAdministrator: 'System Administrator',
    overview: 'OVERVIEW',
    welcomeBack: 'Welcome Back, Admin',
    dashboardDescription: 'Here’s a clear view of student affairs activity and your core administration tools.',
    demonstrationData: 'Demonstration data',
    sampleDataNote: 'Ticket counts below are sample data for May 2025.',
    openTickets: 'Open tickets',
    awaitingStaffReview: 'Awaiting staff review',
    inProgressTickets: 'In Progress tickets',
    currentlyBeingHandled: 'Currently being handled',
    openTicketsNumber: '42',
    inProgressTicketsNumber: '31',
    resolvedTickets: 'Resolved tickets',
    resolvedTicketsNumber: '86',
    completedThisMonth: 'Completed this month',
    rejectedTickets: 'Rejected tickets',
    rejectedTicketsNumber: '12',
    closedWithoutAction: 'Closed without action',
    administrationTools: 'Administration tools',
    administrationDescription: 'Everything you need to manage Student Affairs operations.',
    knowledgeBaseDescription: 'Publish and maintain college regulations and student guidance.',
    manageArticles: 'Manage articles',
    staffAccounts: 'Staff Accounts',
    staffAccountsDescription: 'Control staff access, account status, and ticket permissions.',
    manageAccounts: 'Manage accounts',
    reportsDescription: 'Generate monthly ticket reports and export them as CSV.',
    generateReport: 'Generate report',
    studentAffairs: 'Student Affairs',
    Damanhour: 'Damanhour',
    knowledgeBaseManagement: 'Knowledge Base Management',
    backToKnowledgeBase: '← Back to Knowledge Base',
    addNewArticle: 'Add New Article',
    articleIntro: 'Create clear, accurate guidance for students and Student Affairs staff.',
    articleDetails: 'Article details',
    requiredFieldsNote: 'All fields are required before publishing.',
    articleTitle: 'Article Title',
    articleTitlePlaceholder: 'Enter a clear, descriptive title',
    articleTitleHint: 'Use the same terminology students see across college services.',
    articleContent: 'Article Content',
    articleContentPlaceholder: 'Write the regulation, process, or guidance here...',
    articleContentHint: 'Keep information concise, structured, and easy to scan.',
    cancel: 'Cancel',
    saveArticle: 'Save Article',
    articleForm: 'Article Form',
    contentManagement: 'CONTENT MANAGEMENT',
    knowledgeBaseIntro: 'Keep college regulations and student affairs information accurate and accessible.',
    addArticle: 'Add Article',
    allArticles: 'All articles',
    publishedArticlesCount: '4 published articles',
    searchByTitle: 'Search by title...',
    lastUpdated: 'Last Updated',
    actions: 'Actions',
    edit: 'Edit',
    delete: 'Delete',
    showingArticlesCount: 'Showing 4 of 4 articles',
    studentCodeOfConduct: 'Student Code of Conduct',
    studentCodeOfConductDescription: 'Guidelines outlining expected student behavior, academic integrity, and campus community standards.',
    articleDate1: 'May 24, 2025',
    tuitionPaymentRegulations: 'Tuition Payment Regulations',
    tuitionPaymentRegulationsDescription: 'Important information about payment schedules, methods, and financial policies.',
    articleDate2: 'May 18, 2025',
    academicAppealProcess: 'Academic Appeal Process',
    academicAppealProcessDescription: 'A step-by-step guide to submitting an academic appeal and tracking its status.',
    articleDate3: 'Apr 29, 2025',
    studentIDReplacement: 'Student ID Replacement',
    studentIDReplacementDescription: 'Requirements and steps for replacing a lost or damaged student ID card.',
    articleDate4: 'Apr 12, 2025',
    monthlyReporting: "MONTHLY REPORTING",
    reportsIntro: "Generate a monthly summary of ticket counts and export the data for your records.",
    reportingMonth: "Reporting month",
    sampleData: "SAMPLE DATA",
    ticketReportMay2025: "Ticket report — May 2025",
    generatedFromSampleData: "Generated from sample ticket data for visual demonstration.",
    exportCSV: "Export CSV",
    openTicketsPercentage: "25% of total tickets",
    inProgressTicketsPercentage: "18% of total tickets",
    resolvedTicketsPercentage: "50% of total tickets",
    rejectedTicketsPercentage: "7% of total tickets",
    ticketsByStatus: "Tickets by status",
    monthlyStatusDistribution: "Monthly status distribution",
    totalTickets: "Total tickets",
    totalTicketsNumber: "171",
    chartNumber100: "100",
    chartNumber75: "75",
    chartNumber50: "50",
    chartNumber25: "25",
    chartNumber0: "0",
    openBarNumber: "42",
    inProgressBarNumber: "31",
    resolvedBarNumber: "86",
    rejectedBarNumber: "12",
    open: "Open",
    inProgress: "In Progress",
    resolved: "Resolved",
    rejected: "Rejected",
    accessControl: "ACCESS CONTROL",
    staffManagementIntro: "Manage staff accounts, access status, and ticket handling permissions.",
    addStaff: "Add Staff",
    staffAccountsCount: "3 active of 4 accounts",
    searchStaffPlaceholder: "Search name or email...",
    staffName: "Staff Name",
    department: "Department",
    permissions: "Permissions",
    accountStatus: "Account Status",
    studentServices: "Student Services",
    financeOffice: "Finance Office",
    academicAffairs: "Academic Affairs",
    permissions3: "3 permissions",
    permissions2: "2 permissions",
    permissions4: "4 permissions",
    permissions0: '0 permissions',
    permissions1: '1 permission',
    permissions5: '5 permissions',
    active: "Active",
    inactive: "Inactive",
    deactivate: "Deactivate",
    activate: "Activate",
    staffTableFooter: "Showing 4 of 4 staff accounts",
    activeOfAccounts: '{active} active of {total} accounts',
    showingStaffAccounts: 'Showing {shown} of {total} staff accounts',
    admissions: 'Admissions',
    staffPermissions: 'Staff permissions',
    staffPermissionsIntro: 'Select exactly what this staff member can do.',
    viewTickets: 'View Tickets',
    viewTicketsDescription: 'Access assigned and department tickets',
    filterTickets: 'Filter Tickets',
    filterTicketsDescription: 'Use ticket search and filtering tools',
    updateTicketStatus: 'Update Ticket Status',
    updateTicketStatusDescription: 'Move tickets through workflow stages',
    resolveTickets: 'Resolve Tickets',
    resolveTicketsDescription: 'Mark completed tickets as resolved',
    verifyPayments: 'Verify Payments',
    verifyPaymentsDescription: 'Confirm and validate student payments',
    editStaffAccount: 'Edit Staff Account',
    saveChanges: 'Save Changes',
    backToStaffManagement: '← Back to Staff Management',
    accountManagement: 'ACCOUNT MANAGEMENT',
    addStaffAccount: 'Add Staff Account',
    staffAccountIntro: 'Manage account details, access status, and ticket permissions.',
    accountInformation: 'Account information',
    staffDetailsIntro: 'Provide the staff member’s college details.',
    fullName: 'Full Name',
    namePlaceholder: 'e.g. Noor Ali',
    emailAddress: 'Email Address',
    emailPlaceholder: 'name@northbridge.edu',
    createAccount: 'Create Account',
    administration: 'ADMINISTRATION',
    settingsDescription: 'Manage your preferred interface language.',
    workspacePreferences: 'Workspace preferences',
    workspacePreferencesDescription: 'These settings apply to your administrator account.',
    interfaceLanguage: 'Interface language',
    emailNotifications: 'Email notifications',
    importantUpdatesOnly: 'Important updates only',
    allActivity: 'All activity',
    none: 'None',
    saveSettings: 'Save Settings',
    settingsSaved: 'Settings saved successfully.',
    dashboardDataTitle: 'Live Data',
    dashboardDataNote: 'Ticket counts for {month}.',
      },

  ar: {
    dashboard: 'لوحة التحكم',
    knowledgeBase: 'قاعدة المعرفة',
    staffManagement: 'إدارة الموظفين',
    performanceReports: 'تقارير الأداء',
    settings: 'الإعدادات',
    logout: 'تسجيل الخروج',
    adminWorkspace: 'مساحة عمل المسؤول',
    adminAccess: 'صلاحيات المسؤول',
    allSystemsOperational: 'جميع الأنظمة تعمل بشكل طبيعي',
    adminPortal: 'بوابة المسؤول',
    systemAdministrator: 'مسؤول النظام',
    overview: 'نظرة عامة',
    welcomeBack: 'مرحبًا بعودتك، مسؤول النظام',
    dashboardDescription: 'إليك نظرة واضحة على أنشطة شؤون الطلاب وأدوات الإدارة الأساسية.',
    demonstrationData: 'بيانات تجريبية',
    sampleDataNote: 'أعداد التذاكر أدناه بيانات تجريبية لشهر مايو ٢٠٢٥.',
    openTickets: 'التذاكر المفتوحة',
    awaitingStaffReview: 'في انتظار مراجعة الموظفين',
    inProgressTickets: 'التذاكر قيد المعالجة',
    currentlyBeingHandled: 'يتم التعامل معها حاليًا',
    openTicketsNumber: '٤٢',
    inProgressTicketsNumber: '٣١',
    resolvedTickets: 'التذاكر التي تم حلها',
    resolvedTicketsNumber: '٨٦',
    completedThisMonth: 'تم إنجازها هذا الشهر',
    rejectedTickets: 'التذاكر المرفوضة',
    rejectedTicketsNumber: '١٢',
    closedWithoutAction: 'تم إغلاقها دون اتخاذ إجراء',
    administrationTools: 'أدوات الإدارة',
    administrationDescription: 'كل ما تحتاجه لإدارة عمليات شؤون الطلاب.',
    knowledgeBaseDescription: 'نشر وتحديث لوائح الكلية وإرشادات الطلاب.',
    manageArticles: 'إدارة المقالات',
    staffAccounts: 'حسابات الموظفين',
    staffAccountsDescription: 'التحكم في صلاحيات الموظفين وحالة الحسابات وأذونات التذاكر.',
    manageAccounts: 'إدارة الحسابات',
    reportsDescription: 'إنشاء تقارير شهرية عن التذاكر وتصديرها بصيغة CSV.',
    generateReport: 'إنشاء تقرير',
    studentAffairs: 'شؤون الطلاب',
    Damanhour : 'دمنهور',
    knowledgeBaseManagement: 'إدارة قاعدة المعرفة',
    backToKnowledgeBase: '← العودة إلى قاعدة المعرفة',
    addNewArticle: 'إضافة مقال جديد',
    articleIntro: 'أنشئ إرشادات واضحة ودقيقة للطلاب وموظفي شؤون الطلاب.',
    articleDetails: 'تفاصيل المقال',
    requiredFieldsNote: 'جميع الحقول مطلوبة قبل النشر.',
    articleTitle: 'عنوان المقال',
    articleTitlePlaceholder: 'أدخل عنوانًا واضحًا ووصفًا للمقال',
    articleTitleHint: 'استخدم نفس المصطلحات التي يراها الطلاب في خدمات الكلية.',
    articleContent: 'محتوى المقال',
    articleContentPlaceholder: 'اكتب اللائحة أو الإجراء أو الإرشادات هنا...',
    articleContentHint: 'اجعل المعلومات مختصرة ومنظمة وسهلة القراءة.',
    cancel: 'إلغاء',
    saveArticle: 'حفظ المقال',
    articleForm: 'نموذج المقال',
    contentManagement: 'إدارة المحتوى',
    knowledgeBaseIntro: 'حافظ على دقة لوائح الكلية ومعلومات شؤون الطلاب وسهولة الوصول إليها.',
    addArticle: 'إضافة مقال',
    allArticles: 'جميع المقالات',
    publishedArticlesCount: '٤ مقالات منشورة',
    searchByTitle: 'البحث حسب العنوان...',
    lastUpdated: 'آخر تحديث',
    actions: 'الإجراءات',
    edit: 'تعديل',
    delete: 'حذف',
    showingArticlesCount: 'عرض ٤ من ٤ مقالات',
    studentCodeOfConduct: 'قواعد السلوك الطلابي',
    studentCodeOfConductDescription: 'إرشادات توضح السلوك المتوقع من الطلاب، والنزاهة الأكاديمية، ومعايير مجتمع الكلية.',
    articleDate1: '٢٤ مايو ٢٠٢٥',
    tuitionPaymentRegulations: 'لوائح سداد المصروفات الدراسية',
    tuitionPaymentRegulationsDescription: 'معلومات مهمة عن مواعيد السداد وطرقه والسياسات المالية.',
    articleDate2: '١٨ مايو ٢٠٢٥',
    academicAppealProcess: 'إجراءات التظلم الأكاديمي',
    academicAppealProcessDescription: 'دليل خطوة بخطوة لتقديم التظلم الأكاديمي ومتابعة حالته.',
    articleDate3: '٢٩ أبريل ٢٠٢٥',
    studentIDReplacement: 'استخراج بدل فاقد أو تالف للبطاقة الجامعية',
    studentIDReplacementDescription: 'المتطلبات والخطوات اللازمة لاستبدال بطاقة جامعية مفقودة أو تالفة.',
    articleDate4: '١٢ أبريل ٢٠٢٥',
    monthlyReporting: "التقارير الشهرية",
    reportsIntro: "إنشاء ملخص شهري لعدد التذاكر وتصدير البيانات للاحتفاظ بها.",
    reportingMonth: "شهر التقرير",
    sampleData: "بيانات تجريبية",
    ticketReportMay2025: "تقرير التذاكر — مايو ٢٠٢٥",
    generatedFromSampleData: "تم إنشاء التقرير من بيانات تذاكر تجريبية للعرض التوضيحي.",
    exportCSV: "تصدير CSV",
    openTicketsPercentage: "٢٥٪ من إجمالي التذاكر",
    inProgressTicketsPercentage: "١٨٪ من إجمالي التذاكر",
    resolvedTicketsPercentage: "٥٠٪ من إجمالي التذاكر",
    rejectedTicketsPercentage: "٧٪ من إجمالي التذاكر",
    ticketsByStatus: "التذاكر حسب الحالة",
    monthlyStatusDistribution: "توزيع الحالات شهريًا",
    totalTickets: "إجمالي التذاكر",
    totalTicketsNumber: "١٧١",
    chartNumber100: "١٠٠",
    chartNumber75: "٧٥",
    chartNumber50: "٥٠",
    chartNumber25: "٢٥",
    chartNumber0: "٠",
    openBarNumber: "٤٢",
    inProgressBarNumber: "٣١",
    resolvedBarNumber: "٨٦",
    rejectedBarNumber: "١٢",
    open: "مفتوحة",
    inProgress: "قيد المعالجة",
    resolved: "تم حلها",
    rejected: "مرفوضة",
    accessControl: "التحكم في الصلاحيات",
    staffManagementIntro: "إدارة حسابات الموظفين وحالة الوصول وصلاحيات التعامل مع التذاكر.",
    addStaff: "إضافة موظف",
    staffAccountsCount: "٣ حسابات نشطة من أصل ٤",
    searchStaffPlaceholder: "البحث بالاسم أو البريد الإلكتروني...",
    staffName: "اسم الموظف",
    department: "القسم",
    permissions: "الصلاحيات",
    accountStatus: "حالة الحساب",
    studentServices: "خدمات الطلاب",
    financeOffice: "مكتب الشؤون المالية",
    academicAffairs: "الشؤون الأكاديمية",
    permissions3: "٣ صلاحيات",
    permissions2: "٢ صلاحية",
    permissions4: "٤ صلاحيات",
    permissions0: '٠ صلاحيات',
    permissions1: '١ صلاحية',
    permissions5: '٥ صلاحيات',
    active: "نشط",
    inactive: "غير نشط",
    deactivate: "إلغاء التفعيل",
    activate: "تفعيل",
    staffTableFooter: "عرض ٤ من أصل ٤ حسابات للموظفين",
    activeOfAccounts: '{active} حساب نشط من أصل {total}',
    showingStaffAccounts: 'عرض {shown} من أصل {total} حسابات الموظفين',
    admissions: 'القبول والتسجيل',
    staffPermissions: 'صلاحيات الموظف',
    staffPermissionsIntro: 'حدد بالضبط ما يمكن لهذا الموظف القيام به.',
    viewTickets: 'عرض التذاكر',
    viewTicketsDescription: 'الوصول إلى التذاكر المخصصة وقسم الموظف',
    filterTickets: 'تصفية التذاكر',
    filterTicketsDescription: 'استخدام أدوات البحث والتصفية للتذاكر',
    updateTicketStatus: 'تحديث حالة التذكرة',
    updateTicketStatusDescription: 'نقل التذاكر بين مراحل سير العمل',
    resolveTickets: 'حل التذاكر',
    resolveTicketsDescription: 'تحديد التذاكر المكتملة على أنها تم حلها',
    verifyPayments: 'التحقق من المدفوعات',
    verifyPaymentsDescription: 'تأكيد مدفوعات الطلاب والتحقق من صحتها',
    editStaffAccount: 'تعديل حساب الموظف',
    saveChanges: 'حفظ التغييرات',
    backToStaffManagement: '← العودة إلى إدارة الموظفين',
    accountManagement: 'إدارة الحسابات',
    addStaffAccount: 'إضافة حساب موظف',
    staffAccountIntro: 'إدارة تفاصيل الحساب وحالة الوصول وصلاحيات التذاكر.',
    accountInformation: 'معلومات الحساب',
    staffDetailsIntro: 'أدخل البيانات الجامعية الخاصة بالموظف.',
    fullName: 'الاسم بالكامل',
    namePlaceholder: 'مثال: نور علي',
    emailAddress: 'البريد الإلكتروني',
    emailPlaceholder: 'name@northbridge.edu',
    createAccount: 'إنشاء الحساب',
    administration: 'الإدارة',
    settingsDescription: 'إدارة لغة واجهة الاستخدام المفضلة لديك.',    workspacePreferences: 'تفضيلات مساحة العمل',
    workspacePreferencesDescription: 'تنطبق هذه الإعدادات على حساب المسؤول الخاص بك.',
    interfaceLanguage: 'لغة الواجهة',
    emailNotifications: 'إشعارات البريد الإلكتروني',
    importantUpdatesOnly: 'التحديثات المهمة فقط',
    allActivity: 'كل الأنشطة',
    none: 'لا شيء',
    saveSettings: 'حفظ الإعدادات',
    settingsSaved: 'تم حفظ الإعدادات بنجاح.',
    dashboardDataTitle: 'بيانات مباشرة',
   dashboardDataNote: 'أعداد التذاكر لشهر {month}.',

  }
};

function t(key) {
  const language = getCurrentLanguage();
  const translations = TRANSLATIONS[language] || TRANSLATIONS.en;

  return translations[key] || TRANSLATIONS.en[key] || key;
}


function applyLanguage() {
  const language = getCurrentLanguage();

  document.documentElement.lang = language;
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';

  $$('[data-i18n]').forEach(function (element) {
    const key = element.dataset.i18n;
    element.textContent = t(key);
  });


  $$('[data-i18n-placeholder]').forEach(function (element) {
    const key = element.dataset.i18nPlaceholder;
    element.placeholder = t(key);
  });
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // Storage is unavailable: the page still works for this visit.
  }
}

function removeStorage(key) {
    try {
        localStorage.removeItem(key);
    } catch (error) {
        // Nothing to remove.
    }
}

// Dashboard====================//


async function initDashboard() {
  const openCount = $('#dashboardOpenCount');
  const inProgressCount = $('#dashboardInProgressCount');
  const resolvedCount = $('#dashboardResolvedCount');
  const rejectedCount = $('#dashboardRejectedCount');

  const titleElement = $('#dashboardDataTitle');
  const noteElement = $('#dashboardDataNote');

  if (
    !openCount ||
    !inProgressCount ||
    !resolvedCount ||
    !rejectedCount ||
    !titleElement ||
    !noteElement
  ) {
    return;
  }

  const now = new Date();

  const month = `${now.getFullYear()}-${String(
    now.getMonth() + 1
  ).padStart(2, '0')}`;

  const locale = getCurrentLanguage() === 'ar' ? 'ar-EG' : 'en-US';

  const formattedMonth = new Date(
    now.getFullYear(),
    now.getMonth(),
    1
  ).toLocaleDateString(locale, {
    month: 'long',
    year: 'numeric'
  });

  titleElement.textContent = t('dashboardDataTitle');

  noteElement.textContent = t('dashboardDataNote').replace(
    '{month}',
    formattedMonth
  );

  try {
    const data = await apiRequest(
      `/reports/performance?month=${encodeURIComponent(month)}`
    );

    const numberFormatter = new Intl.NumberFormat(locale);

    openCount.textContent = numberFormatter.format(
      data.statuses.OPEN ?? 0
    );

    inProgressCount.textContent = numberFormatter.format(
      data.statuses.IN_PROGRESS ?? 0
    );

    resolvedCount.textContent = numberFormatter.format(
      data.statuses.RESOLVED ?? 0
    );

    rejectedCount.textContent = numberFormatter.format(
      data.statuses.REJECTED ?? 0
    );
  } catch (error) {
    console.error('Dashboard data error:', error);
    showToast(error.message);
  }
}



// ==========================================================
// KNOWLEDGE BASE API
// ==========================================================

const API_BASE_URL = 'http://localhost:3000/api';

async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('accessToken');

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers
    }
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || 'Something went wrong.');
  }

  return data;
}
/* Part D: data access */


function getQueryId() {
  const raw = new URLSearchParams(window.location.search).get('id');
  return raw === null ? null : Number(raw);
}


// ==========================================================
//  TOAST AND LOGOUT
// ==========================================================

let toastTimer = null;

function removeToast() {
  const existing = $('.toast');
  if (existing) existing.remove();
  window.clearTimeout(toastTimer);
}

function showToast(message) {
  removeToast();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');

  const iconBox = document.createElement('span');
  iconBox.innerHTML = '<i class="icon icon-16 fa-solid fa-check" aria-hidden="true"></i>';

  const closeButton = document.createElement('button');
  closeButton.type = 'button';
  closeButton.setAttribute('aria-label', 'Dismiss');
  closeButton.innerHTML = '<i class="icon icon-16 fa-solid fa-xmark" aria-hidden="true"></i>';
  closeButton.addEventListener('click', removeToast);

  toast.append(iconBox, document.createTextNode(message), closeButton);
  ($('.app-shell') || document.body).appendChild(toast);

  toastTimer = window.setTimeout(removeToast, 3000);
}

// A form save moves the user to another page, so its message waits for that page.
function queueToast(message) {
  writeStorage(STORAGE_KEYS.toast, message);
}

function showPendingToast() {
  const message = readStorage(STORAGE_KEYS.toast, null);
  if (message) {
    removeStorage(STORAGE_KEYS.toast);
    showToast(message);
  }
}

function initLogout() {
  const logout = $('.logout');
  if (!logout) return;

  logout.addEventListener('click', function (event) {
    event.preventDefault();

    localStorage.removeItem('accessToken');
    localStorage.removeItem('currentUser');

    window.location.href = '../login.html';
  });
}

// ==========================================================
// ADMIN PROFILE
// ==========================================================

function initAdminProfile() {
  const currentUser = readStorage('currentUser', null);

  const userName =
    typeof currentUser?.name === 'string' && currentUser.name.trim()
      ? currentUser.name.trim()
      : currentUser?.email || 'Admin';

  const nameParts = userName.trim().split(/\s+/);

  const initials = nameParts.length > 1
    ? nameParts.slice(0, 2).map(part => Array.from(part)[0]).join('')
    : Array.from(userName).slice(0, 2).join('');

  $$('.profile').forEach(function (profile) {
    const nameElement = $('strong', profile);
    const avatarElement = $('.avatar', profile);

    if (nameElement) {
      nameElement.textContent = userName;
    }

    if (avatarElement) {
      avatarElement.textContent = initials.toUpperCase();
    }
  });
}


// ==========================================================
// MOBILE DRAWER
// ==========================================================

function closeDrawer() {
  const sidebar = $('.sidebar');
  const scrim = $('.nav-scrim');
  if (sidebar) sidebar.classList.remove('sidebar-open');
  if (scrim) scrim.remove();
}

function openDrawer() {
  const sidebar = $('.sidebar');
  const shell = $('.app-shell');
  if (!sidebar || !shell || $('.nav-scrim')) return;

  const scrim = document.createElement('button');
  scrim.type = 'button';
  scrim.className = 'nav-scrim';
  scrim.setAttribute('aria-label', 'Close navigation');
  scrim.addEventListener('click', closeDrawer);

  shell.prepend(scrim);
  sidebar.classList.add('sidebar-open');
}

function initDrawer() {
  const menuButton = $('.menu-button');
  const closeButton = $('.mobile-close');
  if (menuButton) menuButton.addEventListener('click', openDrawer);
  if (closeButton) closeButton.addEventListener('click', closeDrawer);
}




// ==========================================================
// CONFIRMATION DIALOG AND EMPTY STATE
// ==========================================================

/* Part A: confirmation dialog */


function closeDialog() {
  const existing = $('.dialog-backdrop');
  if (existing) existing.remove();
}

function openConfirmDialog(options) {
  closeDialog();

  const backdrop = document.createElement('div');
  backdrop.className = 'dialog-backdrop';
  backdrop.setAttribute('role', 'presentation');
  backdrop.innerHTML = `
    <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
      <div class="dialog-icon">
        <i class="icon fa-regular fa-trash-can" aria-hidden="true"></i>
      </div>
      <h2 id="dialog-title">${escapeHtml(options.title)}</h2>
      <p>${escapeHtml(options.text)}</p>
      <div class="dialog-actions">
        <button type="button" class="button button-outline" data-dialog="cancel">
          <span>Cancel</span>
        </button>
        <button type="button" class="button button-danger" data-dialog="confirm">
          <span>${escapeHtml(options.action)}</span>
        </button>
      </div>
    </div>`;

  // A press on the dark backdrop closes the dialog; a press inside it does not.
  backdrop.addEventListener('mousedown', closeDialog);
  $('.dialog', backdrop).addEventListener('mousedown', function (event) {
    event.stopPropagation();
  });
  $('[data-dialog="cancel"]', backdrop).addEventListener('click', closeDialog);
  $('[data-dialog="confirm"]', backdrop).addEventListener('click', function () {
    options.onConfirm();
    closeDialog();
  });

  ($('.app-shell') || document.body).appendChild(backdrop);
}



/* Part B: empty state */
function emptyStateHtml(iconClass, title, text, actionHtml) {
  return `
    <div class="empty-state">
      <div>
        <i class="icon icon-26 ${iconClass}" aria-hidden="true"></i>
      </div>
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(text)}</p>
      ${actionHtml}
    </div>`;
}

const CLEAR_SEARCH_BUTTON = `
  <button type="button" class="button button-outline" data-action="clear-search">
    <span>Clear search</span>
  </button>`;






// ==========================================================
//  KNOWLEDGE BASE LIST (knowledge-base.html)
// ==========================================================

function articleRowHtml(article) {
  const title = article.title;
  const content = article.content;

  const updated = article.updatedAt
    ? new Date(article.updatedAt).toLocaleDateString(
        getCurrentLanguage() === 'ar' ? 'ar-EG' : 'en-US',
        {
          year: 'numeric',
          month: 'short',
          day: 'numeric'
        }
      )
    : '';

  return `
    <tr data-id="${article.id}">
      <td>
        <div class="title-cell">
          <span class="file-icon">
            <i class="icon icon-18 fa-regular fa-file-lines" aria-hidden="true"></i>
          </span>
          <div>
            <strong>${escapeHtml(title)}</strong>
            <span>${escapeHtml(content)}</span>
          </div>
        </div>
      </td>
      <td>
        <span class="date-cell">${escapeHtml(updated)}</span>
      </td>
      <td>
        <div class="row-actions">
          <a href="article-form.html?id=${article.id}" title="Edit article">
            <i class="icon icon-17 fa-solid fa-pen" aria-hidden="true"></i>
            <span>${t('edit')}</span>
          </a>
          <button type="button" class="delete-action" title="Delete article">
            <i class="icon icon-17 fa-regular fa-trash-can" aria-hidden="true"></i>
            <span>${t('delete')}</span>
          </button>
        </div>
      </td>
    </tr>`;
}

async function initKnowledgeBase() {
  const card = $('.table-card');
  if (!card) return;

  const countText = $('.table-toolbar p', card);
  const searchInput = $('.search-box input', card);
  const tableScroll = $('.table-scroll', card);
  const tableBody = $('tbody', card);
  const footer = $('.table-footer', card);

  let articles = [];

  try {
    articles = await apiRequest('/knowledge-base');
  } catch (error) {
    console.error('Failed to load articles:', error);
    showToast(error.message);
  }

  function render() {
    const query = searchInput.value.toLowerCase();
    const filtered = articles.filter(function (article) {
      return article.title.toLowerCase().includes(query);
    });

    countText.textContent = getCurrentLanguage() === 'ar'
      ? `${articles.length} مقالات منشورة`
      : `${articles.length} published articles`;

    footer.textContent = getCurrentLanguage() === 'ar'
       ? `عرض ${filtered.length} من ${articles.length} مقالات`
       : `Showing ${filtered.length} of ${articles.length} articles`;

    const oldEmpty = $('.empty-state', card);
    if (oldEmpty) oldEmpty.remove();

    if (filtered.length) {
      tableBody.innerHTML = filtered.map(articleRowHtml).join('');
      setVisible(tableScroll, true);
    } else {
      setVisible(tableScroll, false);
      const addButton = `
        <a href="article-form.html" class="button button-primary">
          <i class="icon icon-18 fa-solid fa-plus" aria-hidden="true"></i>
          <span>Add Article</span>
        </a>`;
      tableScroll.insertAdjacentHTML('afterend', emptyStateHtml(
        'fa-solid fa-book',
        'No articles found',
        query ? 'Try a different title or clear your search.' : 'Add your first knowledge base article to get started.',
        query ? CLEAR_SEARCH_BUTTON : addButton
      ));
    }
  }

  searchInput.addEventListener('input', render);

  card.addEventListener('click', function (event) {
    if (event.target.closest('[data-action="clear-search"]')) {
      searchInput.value = '';
      render();
      return;
    }

    const deleteButton = event.target.closest('.delete-action');
    if (!deleteButton) return;

    const id = Number(deleteButton.closest('tr').dataset.id);
    const article = articles.find(function (item) {
      return item.id === id;
    });
    if (!article) return;

    openConfirmDialog({
      title: 'Delete this article?',
      text: '\u201C' + article.title + '\u201D will be permanently removed from the knowledge base. This action cannot be undone.',
      action: 'Delete article',
      onConfirm: async function () {
        try {
          await apiRequest(`/knowledge-base/${id}`, {
            method: 'DELETE'
          });

          articles = articles.filter(function (item) {
            return item.id !== id;
          });

          render();
          showToast('Article deleted successfully.');

        } catch (error) {
          console.error('Failed to delete article:', error);
          showToast(error.message);
        }
      }
    });
  });

  render();
}



// ==========================================================
// ARTICLE FORM (article-form.html)
// ==========================================================

async function initArticleForm() {
  const form = $('form.form-card');
  if (!form) return;

  const heading = $('.page-intro h1');
  const titleInput = $('input', form);
  const contentInput = $('textarea', form);

  // Edit mode when the address carries ?id= of a saved article; otherwise Add mode.
  // Edit mode when the address carries ?id= of a saved article.
const id = getQueryId();
let editing = null;

if (id !== null) {
  try {
    const articles = await apiRequest('/knowledge-base');

    editing = articles.find(function (item) {
      return item.id === id;
    }) || null;

    if (!editing) {
      showToast('Article not found.');
      return;
    }

    heading.textContent = 'Edit Article';
    titleInput.value = editing.title;
    contentInput.value = editing.content;

  } catch (error) {
    console.error('Failed to load article:', error);
    showToast(error.message);
    return;
  }
}

  form.addEventListener('submit', async function (event) {
  event.preventDefault();

  if (!titleInput.value.trim() || !contentInput.value.trim()) return;

  const articleData = {
    title: titleInput.value.trim(),
    content: contentInput.value.trim()
  };

  try {
    if (editing) {
      // Update an existing article
      await apiRequest(`/knowledge-base/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(articleData)
      });
    } else {
      // Create a new article
      await apiRequest('/knowledge-base', {
        method: 'POST',
        body: JSON.stringify(articleData)
      });
    }

    queueToast(
      editing
        ? 'Article updated successfully.'
        : 'Article published successfully.'
    );

    window.location.href = 'knowledge-base.html';

  } catch (error) {
    console.error('Failed to save article:', error);
    showToast(error.message);
  }
});
}


// ==========================================================
// STAFF LIST (staff-management.html)
// ==========================================================

function staffRowHtml(person) {
  const initials = person.name.split(' ').map(function (part) {
    return part[0];
  }).join('').slice(0, 2);

  const statusText = person.active ? t('active') : t('inactive');
  const statusClass = person.active ? 'active' : 'inactive';
  const toggleButton = person.active
   ? `<button type="button" class="delete-action" data-action="deactivate"><span>${t('deactivate')}</span></button>`
   : `<button type="button" data-action="activate"><span>${t('activate')}</span></button>`;

  return `
    <tr data-id="${person.id}">
      <td>
        <div class="person-cell">
          <div class="mini-avatar">${escapeHtml(initials)}</div>
          <div>
            <strong>${escapeHtml(person.name)}</strong>
            <span>${escapeHtml(person.email)}</span>
          </div>
        </div>
      </td>
      <td>${escapeHtml(t(
      person.department === 'Student Services' ? 'studentServices' :
      person.department === 'Finance Office' ? 'financeOffice' :
      person.department === 'Academic Affairs' ? 'academicAffairs' :
      person.department
   ))}</td>
      <td>
        <span class="permission-count">
          <i class="icon icon-15 fa-solid fa-shield-halved" aria-hidden="true"></i>
          ${t('permissions' + person.permissions.length)}
        </span>
      </td>
      <td>
        <span class="status-badge ${statusClass}">
          <span class="status-dot"></span>
          ${statusText}
        </span>
      </td>
      <td>
        <div class="row-actions">
          <a href="staff-form.html?id=${person.id}" title="Edit staff">
            <i class="icon icon-17 fa-solid fa-pen" aria-hidden="true"></i>
            <span>${t('edit')}</span>
          </a>
          ${toggleButton}
        </div>
      </td>
    </tr>`;
}

async function initStaffList() {
  const card = $('.table-card');
  if (!card) return;

  const countText = $('.table-toolbar p', card);
  const searchInput = $('.search-box input', card);
  const tableScroll = $('.table-scroll', card);
  const tableBody = $('tbody', card);
  const footer = $('.table-footer', card);

  let staff = [];

  // Get staff members from the backend
  try {
    const response = await apiRequest('/staff-management');

    staff = response.map(function (person) {
      return {
        id: person.id,
        name: person.name,
        email: person.email,
        active: person.isActive,
        department: person.staffProfile.department,
        permissions: person.staffProfile.permissions
      };
    });

  } catch (error) {
    console.error('Failed to load staff:', error);
    showToast(error.message);
    return;
  }

  function render() {
    const query = searchInput.value.toLowerCase();

    const filtered = staff.filter(function (person) {
      return (person.name + ' ' + person.email)
        .toLowerCase()
        .includes(query);
    });

    const activeCount = staff.filter(function (person) {
      return person.active;
    }).length;

    countText.textContent = t('activeOfAccounts')
      .replace('{active}', activeCount)
      .replace('{total}', staff.length);

    footer.textContent = t('showingStaffAccounts')
      .replace('{shown}', filtered.length)
      .replace('{total}', staff.length);

    const oldEmpty = $('.empty-state', card);
    if (oldEmpty) oldEmpty.remove();

    if (filtered.length) {
      tableBody.innerHTML = filtered.map(staffRowHtml).join('');
      setVisible(tableScroll, true);
    } else {
      setVisible(tableScroll, false);

      tableScroll.insertAdjacentHTML('afterend', emptyStateHtml(
        'fa-solid fa-users',
        'No staff accounts found',
        'Try a different name or email address.',
        CLEAR_SEARCH_BUTTON
      ));
    }
  }

  searchInput.addEventListener('input', render);

  card.addEventListener('click', async function (event) {
  // Clear search
  if (event.target.closest('[data-action="clear-search"]')) {
    searchInput.value = '';
    render();
    return;
  }

  // Activate or deactivate staff account
  const toggleButton = event.target.closest(
    '[data-action="activate"], [data-action="deactivate"]'
  );

  if (!toggleButton) return;

  const row = toggleButton.closest('tr');
  const id = Number(row.dataset.id);

  const person = staff.find(function (item) {
    return item.id === id;
  });

  if (!person) return;

  const newStatus = !person.active;

  toggleButton.disabled = true;

  try {
    await apiRequest(`/staff-management/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        isActive: newStatus
      })
    });

    // Update the local data after backend success
    person.active = newStatus;

    render();

    showToast(
      newStatus
        ? 'Staff account activated successfully.'
        : 'Staff account deactivated successfully.'
    );

  } catch (error) {
    console.error('Failed to update staff status:', error);
    toggleButton.disabled = false;
    showToast(error.message);
  }
});

  render();
}


// ==========================================================
// STAFF FORM (staff-form.html)
// ==========================================================

async function initStaffForm() {
  const form = $('form.staff-form');
  if (!form) return;

  const heading = $('.page-intro h1');
  const submitLabel = $('button[type="submit"] span', form);
  const textInputs = $$('.field-grid input', form);
  const selects = $$('.field-grid select', form);
  const checkboxes = $$('.permission-option input', form);

  const nameInput = textInputs[0];
  const emailInput = textInputs[1];
  const departmentSelect = selects[0];
  const statusSelect = selects[1];

  function permissionOf(checkbox) {
    return checkbox.value;
}

    // Edit mode: load staff data from the backend.
  const id = getQueryId();
  let editing = null;

  if (id !== null) {
    try {
      const response = await apiRequest('/staff-management');

      const person = response.find(function (item) {
        return item.id === id;
      });

      if (!person) {
        showToast('Staff member not found.');
        return;
      }

      editing = {
        id: person.id,
        name: person.name,
        email: person.email,
        department: person.staffProfile.department,
        active: person.isActive,
        permissions: person.staffProfile.permissions
      };

      heading.textContent = t('editStaffAccount');
      submitLabel.textContent = t('saveChanges');

      nameInput.value = editing.name;
      emailInput.value = editing.email;
      departmentSelect.value = editing.department;
      statusSelect.value = editing.active ? 'active' : 'inactive';

      checkboxes.forEach(function (checkbox) {
        checkbox.checked = editing.permissions.includes(permissionOf(checkbox));
      });

    } catch (error) {
      console.error('Failed to load staff member:', error);
      showToast(error.message);
      return;
    }
  }



  // The browser has already checked the required name and email fields here.
  form.addEventListener('submit', async function (event) {
  event.preventDefault();

  if (!nameInput.value.trim() || !emailInput.value.trim()) return;

  const staffData = {
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    department: departmentSelect.value,
    isActive: statusSelect.value === 'active',
    permissions: checkboxes.filter(function (checkbox) {
      return checkbox.checked;
    }).map(permissionOf)
  };

  try {
    if (editing) {
      // Update an existing staff member
      await apiRequest(`/staff-management/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(staffData)
      });

      queueToast('Staff account updated successfully.');

    } else {
      // Create a new staff member
      const response = await apiRequest('/staff-management', {
        method: 'POST',
        body: JSON.stringify(staffData)
      });

      queueToast('Staff account created successfully.');

      // Show the temporary password to the Admin.
      alert(
        'Staff account created successfully!\n\n' +
        'Temporary password: ' + response.temporaryPassword +
        '\n\nPlease save this password securely.'
      );
    }

    window.location.href = 'staff-management.html';

  } catch (error) {
    console.error('Failed to save staff account:', error);
    showToast(error.message);
  }
});
}



// ==========================================================
// PERFORMANCE REPORTS (reports.html)
// ==========================================================

function monthLabel(month) {
  return new Date(month + '-02').toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });
}

async function initReports() {
  const monthInput = $('.month-field input');
  const generateButton = $('.report-controls .button-primary');
  const exportButton = $('.report-header .button-outline');
  const reportHeader = $('.report-header');
  const reportTitle = $('.report-header h2');
  const summary = $('.report-summary');
  const chart = $('.chart-card');

  if (!monthInput || !generateButton || !exportButton) return;
  const savedMonth = readStorage(STORAGE_KEYS.reportMonth, null);

  if (savedMonth) {
    monthInput.value = savedMonth;
  }

  monthInput.addEventListener('change', function () {
    writeStorage(STORAGE_KEYS.reportMonth, monthInput.value);
  });

  const generateLabel = $('span', generateButton);

  const statusConfig = [
    {
      key: 'OPEN',
      css: 'open',
      numberKey: 'openTicketsNumber',
      percentageKey: 'openTicketsPercentage',
      barNumberKey: 'openBarNumber',
    },
    {
      key: 'IN_PROGRESS',
      css: 'progress',
      numberKey: 'inProgressTicketsNumber',
      percentageKey: 'inProgressTicketsPercentage',
      barNumberKey: 'inProgressBarNumber',
    },
    {
      key: 'RESOLVED',
      css: 'resolved',
      numberKey: 'resolvedTicketsNumber',
      percentageKey: 'resolvedTicketsPercentage',
      barNumberKey: 'resolvedBarNumber',
    },
    {
      key: 'REJECTED',
      css: 'rejected',
      numberKey: 'rejectedTicketsNumber',
      percentageKey: 'rejectedTicketsPercentage',
      barNumberKey: 'rejectedBarNumber',
    },
  ];

  let generatedMonth = monthInput.value;
  let reportData = null;
  let loading = false;

  const numberFormatter = new Intl.NumberFormat(
    document.documentElement.lang === 'ar' ? 'ar-EG' : 'en-US',
  );

  async function loadReport(month) {
    if (loading) return;

    loading = true;
    generateButton.disabled = true;
    generateLabel.textContent = 'Generating…';

    let loadingPanel = $('.loading-panel');

    if (!loadingPanel) {
      reportHeader.insertAdjacentHTML(
        'afterend',
        `
        <div class="loading-panel">
          <div class="spinner"></div>
          <strong>Preparing your report</strong>
          <span>Loading ticket data from the database…</span>
        </div>
        `,
      );

      loadingPanel = $('.loading-panel');
    }

    setVisible(summary, false);
    setVisible(chart, false);

    try {
      const data = await apiRequest(
        `/reports/performance?month=${encodeURIComponent(month)}`,
      );

      reportData = statusConfig.map(function (status) {
        return {
          status: status.key,
          count: data.statuses[status.key] || 0,
          percentage: data.percentages[status.key] || 0,
        };
      });

      generatedMonth = data.month;

      reportTitle.textContent =
        'Ticket Report — ' + monthLabel(generatedMonth);

      const subtitle = $('p', reportHeader);

      if (subtitle) {
        subtitle.textContent = 'Generated from live ticket data.';
      }

      setVisible($('.sample-tag'), false);

      const summaryCards = $$('.summary-card');

      reportData.forEach(function (item, index) {
        const card = summaryCards[index];

        if (!card) return;

        const numberElement = $('strong', card);
        const percentageElement = $('small', card);

        if (numberElement) {
          numberElement.textContent = numberFormatter.format(item.count);
        }

        if (percentageElement) {
          percentageElement.textContent =
            item.percentage + '% of total tickets';
        }
      });

      const totalElement = $('.total-box strong');

      if (totalElement) {
        totalElement.textContent = numberFormatter.format(data.total);
      }

      const maxCount = Math.max(
        ...reportData.map(function (item) {
          return item.count;
        }),
        1,
      );

      reportData.forEach(function (item, index) {
        const status = statusConfig[index];
        const bar = $('.bar.' + status.css);

        if (!bar) return;

        const barNumber = $('span', bar);

        if (barNumber) {
          barNumber.textContent = numberFormatter.format(item.count);
        }

        const height =
          item.count === 0 ? 0 : Math.max(4, (item.count / maxCount) * 86);

        bar.style.height = height + '%';
      });

      if (loadingPanel) {
        loadingPanel.remove();
      }

      setVisible(summary, true);
      setVisible(chart, true);

      showToast('Performance report generated.');
    } catch (error) {
      if (loadingPanel) {
        loadingPanel.remove();
      }

      setVisible(summary, true);
      setVisible(chart, true);

      showToast(error.message || 'Failed to load performance report.');
    } finally {
      generateButton.disabled = false;
      generateLabel.textContent = 'Generate Report';
      loading = false;
    }
  }

  generateButton.addEventListener('click', function () {
    loadReport(monthInput.value);
  });

  exportButton.addEventListener('click', function () {
    if (!reportData) {
      showToast('Generate a report first.');
      return;
    }

    const rows = reportData.map(function (item) {
      return item.status + ',' + item.count;
    });

    const csv =
      'Status,Ticket Count\n' +
      rows.join('\n') +
      '\nTotal,' +
      reportData.reduce(function (sum, item) {
        return sum + item.count;
      }, 0);

    const url = URL.createObjectURL(
      new Blob([csv], { type: 'text/csv' }),
    );

    const link = document.createElement('a');
    link.href = url;
    link.download = 'student-affairs-report-' + generatedMonth + '.csv';
    link.click();

    URL.revokeObjectURL(url);

    showToast('CSV report downloaded successfully.');
  });

  loadReport(monthInput.value);
}

// ==========================================================
// SETTINGS (settings.html)
// ==========================================================
function initSettings() {
  const saveButton = $('.settings-card .button');
  if (!saveButton) return;

  const languageSelect = $('#language-select');

  if (languageSelect) {
    languageSelect.value = getCurrentLanguage();
  }

  saveButton.addEventListener('click', function () {
    if (languageSelect) {
      writeStorage(STORAGE_KEYS.language, languageSelect.value);
      applyLanguage();
    }

    showToast(t('settingsSaved'));
  });
}

// ==========================================================
//  PAGE ROUTER
// ==========================================================

const PAGE_INITIALIZERS = {
  'dashboard.html': 'initDashboard',
  'knowledge-base.html': 'initKnowledgeBase',
  'article-form.html': 'initArticleForm',
  'staff-management.html': 'initStaffList',
  'staff-form.html': 'initStaffForm',
  'reports.html': 'initReports',
  'settings.html': 'initSettings'
};

function initAdmin() {
  // Shared behavior: runs on every Admin page, the Dashboard included.
  applyLanguage();
  showPendingToast();
  initLogout();
  initDrawer();
  initAdminProfile();

  // Page behavior: only the code for the current file runs.
  const pageName = window.location.pathname.split('/').pop();
  const initName = PAGE_INITIALIZERS[pageName];
  if (initName && typeof window[initName] === 'function') {
    window[initName]();
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAdmin);
} else {
  initAdmin();
}