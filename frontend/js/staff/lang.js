/* ========== Language (EN / AR) ========== */
const $ = (id) => document.getElementById(id);
const ar = {
    // sidebar + header
    "Student Affairs":"شؤون الطلاب", "ai staff portal":"بوابة الموظفين الذكية", "workspace":"مساحة العمل",
    "management":"الإدارة", "other":"أخرى", "Dashboard":"لوحة التحكم", "All Tickets":"كل التذاكر",
    "Needs Clarification":"تحتاج توضيح", "My Asssigned Tickets":"التذاكر المسندة لي", "My Assigned Tickets":"التذاكر المسندة لي",
    "Financial Verification":"التحقق المالي", "Student Records":"سجلات الطلاب", "Knowledge Base":"قاعدة المعرفة",
    "Notifications":"الإشعارات", "Settings":"الإعدادات", "Ahmed Nasser":"أحمد ناصر", "Affairs Officer":"موظف شؤون الطلاب",
    "Affairs staff portal":"بوابة موظفي الشؤون", "Ticket Details":"تفاصيل التذكرة",
    "Search tickets or students...":"ابحث في التذاكر أو الطلاب...",

    // dashboard
    "Monday, May 26":"الاثنين، 26 مايو", "Good morning, Ahmed":"صباح الخير يا أحمد",
    "Here’s an overview of student requests and service tickets.":"نظرة عامة على طلبات الطلاب وتذاكر الخدمة.",
    "Manage all tickets":"إدارة كل التذاكر", "Total Tickets":"إجمالي التذاكر", "+12 this week":"+12 هذا الأسبوع",
    "Open Tickets":"التذاكر المفتوحة", "16.9% of total":"16.9% من الإجمالي", "In Progress":"قيد المعالجة",
    "8 assigned to you":"8 مسندة لك", "Resolved":"تم الحل", "+8.4% this month":"+8.4% هذا الشهر",
    "Requires follow-up":"تحتاج متابعة", "Recent tickets":"أحدث التذاكر",
    "Latest requests requiring staff attention.":"آخر الطلبات التي تحتاج انتباه الموظفين.", "View all tickets":"عرض كل التذاكر",

    // table + data
    "Ticket ID":"رقم التذكرة", "Student":"الطالب", "Category":"الفئة", "Subject":"الموضوع", "Submitted":"تاريخ التقديم",
    "Status":"الحالة", "Priority":"الأولوية", "View details":"عرض التفاصيل",
    "Open":"مفتوحة", "Rejected":"مرفوضة", "High":"عالية", "Medium":"متوسطة", "Low":"منخفضة",
    "Financial":"مالية", "Academic Registration":"التسجيل الأكاديمي", "Technical Support":"دعم فني", "General Inquiry":"استفسار عام",
    "Payment completed, registration locked":"تم الدفع والتسجيل ما زال مقفولًا",
    "Unable to register required course":"تعذّر تسجيل مقرر إجباري",
    "Portal sign-in access issue":"مشكلة في تسجيل الدخول للبوابة",
    "Elective course approval request":"طلب موافقة على مقرر اختياري",
    "Duplicate semester fee charge":"خصم مكرر لمصروفات الفصل",
    "Receipt not reflected in balance":"الإيصال لم يظهر في الرصيد",

    // all tickets
    "Ticket Management":"إدارة التذاكر", "Search, filter, and manage all student service requests.":"ابحث وفلتر وأدر كل طلبات خدمة الطلاب.",
    "Refresh tickets":"تحديث التذاكر", "Search by ticket ID or student name...":"ابحث برقم التذكرة أو اسم الطالب...",
    "All categories":"كل الفئات", "All statuses":"كل الحالات", "Clear":"مسح", "Showing":"عرض", "of":"من", "tickets":"تذكرة",
    "Last updated just now":"آخر تحديث الآن", "Page 1 of 42":"صفحة 1 من 42", "Previous":"السابق", "Next":"التالي",
    "No tickets found in this category.":"لا توجد تذاكر في هذه الفئة.",
    "Try changing your filters or reset them to see all student requests.":"جرّب تغيير الفلاتر أو أعد ضبطها لعرض كل الطلبات.",
    "Reset all filters":"إعادة ضبط الفلاتر",

    // ticket details
    "Back to all tickets":"العودة لكل التذاكر", "Verify payment":"التحقق من الدفع", "Request clarification":"طلب توضيح",
    "Student information":"بيانات الطالب", "Student name":"اسم الطالب", "Student ID":"رقم الطالب", "Email address":"البريد الإلكتروني",
    "Department":"القسم", "Complaint details":"تفاصيل الشكوى", "Student message":"رسالة الطالب", "View document":"عرض المستند",
    "AI classification":"تصنيف الذكاء الاصطناعي", "Student Affairs AI analysis":"تحليل مساعد شؤون الطلاب",
    "96% confidence":"نسبة الثقة 96%", "Suggested category":"الفئة المقترحة", "Detected intent":"النية المكتشفة",
    "Recommended action":"الإجراء الموصى به", "Payment not reflected":"الدفع لم يظهر", "Verify transaction":"التحقق من المعاملة",
    "Run classification again":"إعادة التصنيف", "Analyzing student message...":"جاري تحليل رسالة الطالب...",
    "Checking intent, category, and urgency":"فحص النية والفئة والأولوية", "Ticket activity":"نشاط التذكرة",
    "Ticket created":"تم إنشاء التذكرة", "Student submitted a service request.":"قدّم الطالب طلب خدمة.",
    "AI classification completed":"اكتمل تصنيف الذكاء الاصطناعي", "Classified with 96% confidence.":"تم التصنيف بثقة 96%.",
    "Assigned to Ahmed Nasser":"أُسندت إلى أحمد ناصر", "Ticket moved from Open to In Progress.":"انتقلت التذكرة من مفتوحة إلى قيد المعالجة.",
    "Staff comment added":"تمت إضافة تعليق الموظف", "Request sent for review.":"تم إرسال الطلب للمراجعة.",
    "Update status":"تحديث الحالة", "Keep the student informed about progress.":"أبقِ الطالب على اطلاع بالتقدم.",
    "Internal comment":"تعليق داخلي", "Resolution comment *":"تعليق الحل *", "Add a note for your team...":"أضف ملاحظة لفريقك...",
    "Enter resolution details...":"اكتب تفاصيل الحل...", "Update ticket":"تحديث التذكرة",
    "A resolution comment is required.":"تعليق الحل مطلوب.", "Assigned staff":"الموظف المسؤول",
    "Student Affairs Officer":"موظف شؤون الطلاب", "Update successful":"تم التحديث بنجاح", "Action completed":"تم تنفيذ الإجراء",
    "Clarification request sent to the student.":"تم إرسال طلب التوضيح للطالب.", "AI classification completed.":"اكتمل التصنيف.",

    // financial verification
    "Secure finance workflow":"مسار مالي آمن", "Back to ticket":"العودة للتذكرة", "Review financial transaction":"مراجعة المعاملة المالية",
    "Validate the student’s payment before updating their account.":"تحقق من دفع الطالب قبل تحديث حسابه.",
    "Student complaint":"شكوى الطالب", "Payment information":"بيانات الدفع",
    "Transaction details submitted by the student.":"تفاصيل المعاملة المقدمة من الطالب.",
    "Transaction ID":"رقم المعاملة", "Payment method":"طريقة الدفع", "Payment amount":"المبلغ المدفوع", "Payment date":"تاريخ الدفع",
    "Uploaded receipt":"الإيصال المرفوع", "View receipt":"عرض الإيصال", "Database verification":"التحقق من قاعدة البيانات",
    "Check against finance records.":"مطابقة مع السجلات المالية.", "Preview verification outcome":"معاينة نتيجة التحقق",
    "Valid · Unused":"صالحة · غير مستخدمة", "Transaction not found":"المعاملة غير موجودة", "Already used":"مستخدمة من قبل",
    "Checking transaction...":"جاري فحص المعاملة...", "Transaction verified successfully.":"تم التحقق من المعاملة بنجاح.",
    "The transaction exists and has not been used.":"المعاملة موجودة ولم تُستخدم.", "Transaction ID not found.":"رقم المعاملة غير موجود.",
    "No matching record exists in the financial database.":"لا يوجد سجل مطابق في قاعدة البيانات المالية.",
    "This transaction ID has already been used.":"رقم المعاملة هذا مستخدم من قبل.",
    "Previously applied to student ID 2020-08741.":"سبق تطبيقه على الطالب رقم 2020-08741.",
    "Payment confirmed":"تم تأكيد الدفع", "Student balance and ticket status are now updated.":"تم تحديث رصيد الطالب وحالة التذكرة.",
    "Confirm payment":"تأكيد الدفع", "Reject ticket":"رفض التذكرة",
    "All verification actions are logged for audit purposes.":"كل إجراءات التحقق تُسجَّل لأغراض المراجعة.",
    "Reject this ticket?":"رفض هذه التذكرة؟",
    "The student will be notified that the submitted transaction could not be verified. This action will be recorded.":"سيتم إبلاغ الطالب بأنه تعذّر التحقق من المعاملة. سيتم تسجيل هذا الإجراء.",
    "Reason for rejection":"سبب الرفض", "Cancel":"إلغاء",
    "Payment confirmed and ticket updated successfully.":"تم تأكيد الدفع وتحديث التذكرة بنجاح.",
    "Ticket rejected. The student has been notified.":"تم رفض التذكرة وإبلاغ الطالب."
    
};
Object.assign(ar, {
    "Student Affairs AI":"شؤون الطلاب الذكية",
    "Manage your university service operations from one unified workspace.":"أدر عمليات خدمات الجامعة من مساحة عمل موحّدة.",
    "This workspace is ready to be connected to your university data.":"مساحة العمل هذه جاهزة للربط ببيانات جامعتك.",
    "Return to dashboard":"العودة إلى لوحة التحكم",
     "Good morning,":"صباح الخير،",
    "Log out?":"تسجيل الخروج؟",
    "Are you sure you want to log out of the staff portal?":"هل أنت متأكد أنك تريد تسجيل الخروج من بوابة الموظفين؟",
    "Log out":"تسجيل الخروج",
        "Browse the college regulations and guidance articles used by the AI assistant.":"تصفّح لائحة الكلية والمقالات الإرشادية التي يعتمد عليها المساعد الذكي.",
    "Search articles by title or content...":"ابحث في المقالات بالعنوان أو المحتوى...",
    "articles":"مقالات",
    "Title":"العنوان",
    "Preview":"معاينة",
    "Last updated":"آخر تحديث",
    "Read article":"قراءة المقال",
    "Loading articles...":"جاري تحميل المقالات...",
    "No articles yet":"لا توجد مقالات بعد",
    "The knowledge base is empty.":"قاعدة المعرفة فارغة.",
    "No articles found":"لا توجد مقالات",
    "Try a different search term.":"جرّب كلمة بحث مختلفة.",
    "Could not load articles":"تعذّر تحميل المقالات",
    "Clear search":"مسح البحث",
    "Close":"إغلاق",
        "Tickets waiting for more information from the student.":"تذاكر تنتظر معلومات إضافية من الطالب.",
    "tickets need clarification":"تذاكر تحتاج توضيحًا",
    "Refresh":"تحديث",
    "Request info":"طلب معلومات",
    "Mark clarified":"تم التوضيح",
    "Request information":"طلب معلومات",
    "Message to the student":"رسالة للطالب",
    "Tell the student what is missing...":"اكتب للطالب ما هو الناقص...",
    "Please write the message first.":"اكتب الرسالة أولًا.",
    "Send request":"إرسال الطلب",
    "No tickets need clarification":"لا توجد تذاكر تحتاج توضيحًا",
    "Every ticket has the information it needs.":"كل التذاكر مكتملة المعلومات.",
    "Loading tickets...":"جاري تحميل التذاكر...",
    "Could not load tickets":"تعذّر تحميل التذاكر",
    "Something went wrong":"حدث خطأ",
    "Manage your profile, password and language.":"أدر ملفك الشخصي وكلمة المرور واللغة.",
    "Loading...":"جاري التحميل...",
    "Member since":"عضو منذ",
    "Permissions":"الصلاحيات",
    "Full access":"صلاحيات كاملة",
    "No specific permissions assigned":"لا توجد صلاحيات محددة",
    "View tickets":"عرض التذاكر",
    "Filter tickets":"فلترة التذاكر",
    "Update ticket status":"تحديث حالة التذكرة",
    "Resolve tickets":"حل التذاكر",
    "Verify payments":"التحقق من المدفوعات",
    "Administrator":"مدير النظام",
    "Account details":"بيانات الحساب",
    "Update your name and email address.":"عدّل اسمك وبريدك الإلكتروني.",
    "Full name":"الاسم الكامل",
    "Save changes":"حفظ التغييرات",
    "Change password":"تغيير كلمة المرور",
    "Use at least 8 characters.":"استخدم 8 أحرف على الأقل.",
    "Current password":"كلمة المرور الحالية",
    "New password":"كلمة المرور الجديدة",
    "Confirm new password":"تأكيد كلمة المرور الجديدة",
    "Language":"اللغة",
    "Switch between English and Arabic.":"بدّل بين الإنجليزية والعربية.",
    "Switch language":"تغيير اللغة",
        "Manage your profile and language.":"أدر ملفك الشخصي واللغة.",
    "Profile":"الملف الشخصي",
    "Update your name and profile picture.":"عدّل اسمك وصورتك الشخصية.",
    "Choose photo":"اختيار صورة",
    "Remove photo":"حذف الصورة",
    "JPG, PNG or WebP. It is resized automatically.":"JPG أو PNG أو WebP. يتم تصغيرها تلقائيًا."
});

/* قاموس موحّد: بيتجاهل حالة الحروف والمسافات الزيادة */
const norm = s => s.replace(/\s+/g, " ").trim().toLowerCase();
const arN = {};
Object.keys(ar).forEach(k => { arN[norm(k)] = ar[k]; });
const origText = new WeakMap(), origAttr = new WeakMap();
let lang = localStorage.getItem("lang") || "en";

function translateTree(root){
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
        const p = n.parentElement;
        if (!p || /^(SCRIPT|STYLE)$/.test(p.tagName) || p.id === "langBtn") continue;
        if (lang === "ar") {
            const src = origText.has(n) ? origText.get(n) : n.nodeValue;
            const trimmed = src.trim();
            const tr = arN[norm(trimmed)];
            if (tr) {
                origText.set(n, src);
                n.nodeValue = src.replace(trimmed, tr);
            }
        } else if (origText.has(n)) {
            n.nodeValue = origText.get(n);
            origText.delete(n);
        }
    }
    (root.querySelectorAll ? root.querySelectorAll("[placeholder]") : []).forEach(el => {
        const src = origAttr.has(el) ? origAttr.get(el) : el.placeholder;
        const tr = arN[norm(src)];
        if (lang === "ar" && tr) { origAttr.set(el, src); el.placeholder = tr; }
        else if (lang !== "ar" && origAttr.has(el)) { el.placeholder = origAttr.get(el); origAttr.delete(el); }
    });
}

function applyLang(){
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    translateTree(document.body);
    const btn = $("langBtn");
    if (btn) btn.textContent = lang === "ar" ? "English" : "العربية";
    const d = $("todayDate");
    if (d) d.textContent = new Date().toLocaleDateString(lang === "ar" ? "ar-EG" : "en-US", {weekday:"long", month:"long", day:"numeric"});
}

/* أي عنصر بيتضاف بعد كده (جداول، رسائل الشات...) بيتترجم لوحده */
new MutationObserver(muts => {
    if (lang !== "ar") return;
    muts.forEach(m => m.addedNodes.forEach(node => {
        if (node.nodeType === 1) translateTree(node);
        else if (node.nodeType === 3 && node.parentElement) translateTree(node.parentElement);
    }));
}).observe(document.body, {childList:true, subtree:true});

if ($("langBtn")) $("langBtn").addEventListener("click", () => {
    lang = lang === "ar" ? "en" : "ar";
    localStorage.setItem("lang", lang);
    applyLang();
});
applyLang();
    