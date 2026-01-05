# 🔧 إعداد Git للمشروع

## تثبيت Git على Windows

### الطريقة 1: التحميل المباشر (موصى به)
1. قم بزيارة: https://git-scm.com/download/win
2. حمّل النسخة المناسبة لنظامك (64-bit أو 32-bit)
3. شغّل المثبت واتبع التعليمات
4. اختر الإعدادات الافتراضية (موصى به للمبتدئين)
5. بعد التثبيت، أعد فتح PowerShell أو Terminal

### الطريقة 2: استخدام winget (Windows Package Manager)
```powershell
winget install --id Git.Git -e --source winget
```

### الطريقة 3: استخدام Chocolatey
```powershell
choco install git
```

## التحقق من التثبيت

بعد تثبيت Git، تحقق من التثبيت:
```bash
git --version
```

يجب أن ترى شيئاً مثل: `git version 2.xx.x`

## إعداد Git للمرة الأولى

بعد تثبيت Git، قم بإعداد معلوماتك:

```bash
git config --global user.name "Your Name"
git config --global user.email "your.email@example.com"
```

## تهيئة المشروع

بعد تثبيت Git، قم بتنفيذ:

```bash
# تهيئة المستودع
git init

# إضافة جميع الملفات
git add .

# إنشاء أول commit
git commit -m "Initial commit: Hotel Management System"
```

## الملفات المستبعدة (.gitignore)

المشروع يحتوي على ملف `.gitignore` جاهز يستبعد:
- `node_modules/` - التبعيات
- `.next/` - ملفات Next.js المبنية
- `.env*` - ملفات البيئة (مهم للأمان!)
- ملفات النظام والبناء

## ⚠️ مهم جداً

**لا تقم برفع ملف `.env.local` إلى Git!**
هذا الملف يحتوي على:
- مفاتيح JWT السرية
- معلومات اتصال قاعدة البيانات
- معلومات حساسة أخرى

ملف `.gitignore` يستبعد `.env*` تلقائياً، لكن تأكد من عدم رفعه.

## إنشاء مستودع على GitHub

بعد تهيئة Git محلياً:

1. أنشئ مستودع جديد على GitHub
2. اربط المستودع المحلي:
```bash
git remote add origin https://github.com/yourusername/hotel-management-system.git
git branch -M main
git push -u origin main
```

## أوامر Git الأساسية

```bash
# عرض حالة الملفات
git status

# إضافة ملفات للتتبع
git add .

# إنشاء commit
git commit -m "وصف التغييرات"

# رفع التغييرات
git push

# سحب التغييرات
git pull

# عرض السجل
git log
```

---

**ملاحظة**: بعد تثبيت Git، أعد فتح PowerShell/Terminal لتفعيل الأوامر.

