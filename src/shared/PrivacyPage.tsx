import { useState } from 'react';
import { LogoMark } from '@/shared/LogoMark';

/**
 * Privacy policy, reachable at #/privacy without signing in (Google's OAuth
 * consent screen links to it). Fill in CONTACT before opening the site to
 * the public: PDPA expects a way to reach whoever runs it.
 */
export const CONTACT = '';
const UPDATED = { th: '30 ธันวาคม 2569', en: '30 December 2026' };

type Lang = 'th' | 'en';

const TEXT: Record<Lang, { title: string; back: string; sections: { h: string; p: string[] }[] }> = {
  th: {
    title: 'นโยบายความเป็นส่วนตัว',
    back: 'กลับ',
    sections: [
      {
        h: 'เก็บข้อมูลอะไรบ้าง',
        p: [
          'เมื่อเข้าสู่ระบบด้วย Google เราได้รับชื่อ อีเมล และรูปโปรไฟล์ของบัญชี Google เพื่อใช้ระบุว่าคุณเป็นใคร',
          'ความคืบหน้าการฝึก เช่น บทเรียนที่ทำแล้ว คะแนน สถิติรายวัน และค่าตั้งค่าของแบบฝึก',
          'ข้อความที่คุณเขียนในส่วน Interview เช่น คำตอบที่ฝึกไว้และแบบฟอร์ม Pro 2',
        ],
      },
      {
        h: 'ใช้ทำอะไร',
        p: [
          'ใช้เพื่อให้ความคืบหน้าของคุณตามไปทุกเครื่องที่เข้าสู่ระบบด้วยบัญชีเดียวกันเท่านั้น',
          'เราไม่ขายข้อมูล ไม่แสดงโฆษณา และไม่ใช้เครื่องมือติดตามหรือวิเคราะห์พฤติกรรม',
        ],
      },
      {
        h: 'เก็บไว้ที่ไหน ใครเห็นได้',
        p: [
          'ข้อมูลเก็บใน Google Firebase (Firestore) บนเซิร์ฟเวอร์ในกรุงเทพฯ ประเทศไทย และในเบราว์เซอร์ของเครื่องที่คุณใช้ (localStorage)',
          'กฎความปลอดภัยของฐานข้อมูลอนุญาตให้เฉพาะบัญชีของคุณอ่านและเขียนข้อมูลของคุณได้',
        ],
      },
      {
        h: 'เก็บนานแค่ไหน และการลบ',
        p: [
          'เก็บไว้จนกว่าคุณจะลบ กดรูปโปรไฟล์ที่มุมขวาบน แล้วเลือก "ลบบัญชีและข้อมูล" ข้อมูลทั้งหมดในระบบจะถูกลบทันทีและกู้คืนไม่ได้',
          'เมื่อออกจากระบบ ข้อมูลจะถูกลบออกจากเบราว์เซอร์ของเครื่องนั้นด้วย',
        ],
      },
    ],
  },
  en: {
    title: 'Privacy policy',
    back: 'Back',
    sections: [
      {
        h: 'What we collect',
        p: [
          'When you sign in with Google we receive your Google account name, email address and profile picture, to know who you are.',
          'Your practice progress: lessons done, scores, daily stats and practice settings.',
          'What you write in the Interview section, such as practice answers and the Pro 2 form.',
        ],
      },
      {
        h: 'Why',
        p: [
          'Only to keep your progress the same on every device where you sign in with the same account.',
          'We do not sell data, show ads, or use tracking or analytics tools.',
        ],
      },
      {
        h: 'Where it is kept, and who can see it',
        p: [
          'In Google Firebase (Firestore) on servers in Bangkok, Thailand, and in the browser of each device you use (localStorage).',
          "The database's security rules let only your account read or write your data.",
        ],
      },
      {
        h: 'How long, and deleting it',
        p: [
          'Until you delete it: tap your profile picture at the top right and choose "Delete account and data". Everything is deleted at once and cannot be recovered.',
          'Signing out also removes your data from that device’s browser.',
        ],
      },
    ],
  },
};

export function PrivacyPage() {
  const [lang, setLang] = useState<Lang>('th');
  const t = TEXT[lang];
  const back = () => {
    if (window.history.length > 1) window.history.back();
    else window.location.hash = '';
  };
  return (
    <div className="min-h-full bg-bg">
      <header className="border-b border-border bg-bg">
        <div className="mx-auto flex h-16 max-w-3xl items-center gap-3 px-4 md:px-8">
          <LogoMark />
          <span className="font-display text-lg font-medium text-text">TG Aptitude</span>
          <div className="ml-auto flex items-center gap-2">
            <div className="flex rounded-xl border border-border bg-bg-card p-0.5 text-sm">
              {(['th', 'en'] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  aria-pressed={lang === l}
                  className={`h-8 rounded-[10px] px-3 ${lang === l ? 'bg-accent font-medium text-white' : 'text-text-dim hover:text-text'}`}
                >
                  {l.toUpperCase()}
                </button>
              ))}
            </div>
            <button onClick={back} className="h-9 rounded-[10px] px-3 text-sm text-text-dim hover:bg-bg-card-hover hover:text-text">
              {t.back}
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-10 md:px-8">
        <h1 className="font-display text-2xl font-medium text-text">{t.title}</h1>
        <p className="mt-1 text-sm text-text-dim">{lang === 'th' ? `ปรับปรุงล่าสุด ${UPDATED.th}` : `Last updated ${UPDATED.en}`}</p>
        <div className="mt-8 space-y-8">
          {t.sections.map((s) => (
            <section key={s.h}>
              <h2 className="font-display text-lg font-medium text-text">{s.h}</h2>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-text-dim">
                {s.p.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </section>
          ))}
          {CONTACT && (
            <section>
              <h2 className="font-display text-lg font-medium text-text">{lang === 'th' ? 'ติดต่อ' : 'Contact'}</h2>
              <p className="mt-2 text-text-dim">{CONTACT}</p>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
