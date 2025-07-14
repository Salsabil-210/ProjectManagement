# Task Management System

نظام إدارة المهام مع واجهة ويب حديثة وخادم خلفي قوي.

## المتطلبات

- Node.js (v14 أو أحدث)
- PostgreSQL
- npm أو yarn

## التثبيت والتشغيل

### 1. إعداد قاعدة البيانات

```bash
# إنشاء قاعدة بيانات PostgreSQL
createdb task_management
```

### 2. تشغيل الخادم الخلفي

```bash
cd backend
npm install
npm start
```

الخادم سيعمل على المنفذ 5000

### 3. تشغيل التطبيق الأمامي

```bash
cd frontend
npm install
npm start
```

التطبيق سيعمل على المنفذ 3000

## الميزات

- ✅ تسجيل الدخول والخروج
- ✅ إدارة المستخدمين
- ✅ إدارة المشاريع
- ✅ إدارة المهام
- ✅ واجهة مستخدم حديثة
- ✅ أمان عالي مع API keys
- ✅ قاعدة بيانات PostgreSQL

## API Key

API Key المستخدم: `your-secret-api-key-123`

## الروابط

- التطبيق الأمامي: http://localhost:3000
- الخادم الخلفي: http://localhost:5000
- وثائق API: http://localhost:5000/health 