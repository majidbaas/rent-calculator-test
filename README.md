# ماشین‌حساب تعدیل اجاره

## اجرای محلی
PWA و Service Worker فقط روی `https` یا `localhost` کار می‌کنند. در پوشه پروژه:
`python3 -m http.server 8000` سپس `http://localhost:8000` را باز کنید.
(برای فقط دیدن ماشین‌حساب، دوبار کلیک روی index.html هم کافی است.)

## انتشار روی GitHub Pages
1. در GitHub یک مخزن جدید بسازید (مثلاً `rent-calc`).
2. همه فایل‌های این پوشه را در ریشه مخزن آپلود کنید (Add file ← Upload files ← Commit).
3. Settings ← Pages ← Source: «Deploy from a branch»، شاخه `main` و پوشه `/ (root)` ← Save.
4. بعد از ۱ تا ۲ دقیقه آدرس `https://USERNAME.github.io/rent-calc/` فعال می‌شود.

## نصب روی اندروید
1. آدرس بالا را در Chrome گوشی باز کنید و یک بار صفحه کامل بارگذاری شود.
2. منوی سه‌نقطه ← «Install app» یا «Add to Home screen».
3. از آن پس برنامه بدون اینترنت هم کار می‌کند.

## APK
APK مستقیم ساخته نشده؛ نسخه PWA کامل تحویل شده است.
