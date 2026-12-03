# Sign in (Arabic)

![Sign in (Arabic)](24-SignInAr.png)

**Screen ID:** S-ONB-02 (Arabic, RTL). **Flow:** Onboarding (sign-in).

## Purpose
The right-to-left Arabic version of Sign in (S-ONB-02). The user enters a phone number to get a one-time code, or signs in with Google or Apple. Arabic is deferred until the English screens are signed off; this mockup only fixes the RTL layout.

## How you get here and where it goes
- From: Welcome / Splash, or sign-out, with the language set to Arabic.
- To: Enter code (no Arabic version is drawn; the prototype's "إرسال الرمز" link jumps straight to Group (Arabic)); Join with code via "انضم إلى مجموعة".
- Back button links to Home in Arabic (RTL) in the prototype.

## Components
Only what differs from Sign in (S-ONB-02) is listed.
- **Layout**: `dir="rtl"`, `lang="ar"`; everything mirrors. The back chevron is flipped to point right.
- **Heading**: "سجّل الدخول إلى حسابنا" with the app name "حسابنا" in the accent colour.
- **Subtext**: "سنرسل لك رمزًا من 6 أرقام. لا حاجة إلى كلمة مرور."
- **Phone field**: label "رقم الجوال"; country code +974 and the number "5512 3456" stay left-to-right.
- **Send code**: primary button "إرسال الرمز".
- **Divider**: "أو".
- **Google / Apple**: "المتابعة عبر Google", "المتابعة عبر Apple" (brand names stay in Latin script).
- **Join link**: "معك رابط دعوة أو رمز؟ انضم إلى مجموعة".
- **Terms line**: "بالمتابعة فإنك توافق على الشروط وسياسة الخصوصية."

## Business logic
- Same rules as the English Sign in: +974 preselected, 6-digit code, 5-minute expiry, WhatsApp option after 30 s, 15-minute lock after 5 wrong codes [handbook S-ONB-02] [T01] [T02].
- Arabic is a full RTL mirror and switching language is instant with no restart [handbook S-ONB-01] [T46].
- Numbers and amounts stay left-to-right in Arabic [handbook S-CHT-01 scenario "Arabic UI"] [T44].
- No truncated text at 200% font size [T46].
- QA runs every test row in Arabic and English [handbook ch. 11].

## Open points
- Arabic is deferred: the MVP is English-first; finish this after English sign-off.
- "Continue without an account" is missing here but present on the English Sign in and required by the handbook [handbook S-ONB-02] [T03].
- The Apple button should show only on iOS and web [handbook S-ONB-02]; the mockup does not say which platform it is.
- The Arabic copy is a draft, not from a text catalogue [screens.md, Open gaps].
- No Arabic Enter code, Wrong code or lockout screens are drawn.
- +974 5512 3456 is placeholder data.
