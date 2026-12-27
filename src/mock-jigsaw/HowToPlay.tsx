/** A tiny worked example: three pieces (one turned over) and the square they make. */
function Example() {
  // square 0..60 cut by the line x = 24 and an arc across the right part
  const pieces = [
    { d: 'M0 0L24 0L24 60L0 60Z', c: [12, 30], at: [34, 45], rot: -28, flip: false },
    { d: 'M24 0L60 0L60 26Q42 40 24 30Z', c: [42, 15], at: [108, 42], rot: 140, flip: false },
    { d: 'M24 30Q42 40 60 26L60 60L24 60Z', c: [42, 46], at: [178, 40], rot: 20, flip: true },
  ];
  const ink = 'var(--text)';
  return (
    <div className="flex flex-wrap items-center gap-4">
      <svg width={220} height={92} viewBox="0 0 220 92" aria-label="ตัวอย่างชิ้นส่วน">
        {pieces.map((p, i) => (
          <path
            key={i}
            d={p.d}
            transform={`translate(${p.at[0]} ${p.at[1]}) rotate(${p.rot})${p.flip ? ' scale(-1 1)' : ''} translate(${-p.c[0]} ${-p.c[1]})`}
            fill="var(--accent)"
            fillOpacity={0.16}
            stroke={ink}
            strokeWidth={1.5}
            strokeLinejoin="round"
          />
        ))}
        <text x={178} y={86} fontSize={11} textAnchor="middle" fill="var(--accent-warm)">
          ชิ้นนี้ถูกพลิก
        </text>
      </svg>
      <span className="text-2xl text-text-dim">→</span>
      <svg width={72} height={72} viewBox="-6 -6 72 72" aria-label="รูปที่ต่อได้">
        <path d="M24 0L24 60M24 30Q42 40 60 26" fill="none" stroke={ink} strokeWidth={1.4} />
        <path d="M0 0L60 0L60 60L0 60Z" fill="none" stroke={ink} strokeWidth={2} />
      </svg>
    </div>
  );
}

/** Thai how-to: the task, what counts, how to work fast, the keys. */
export function HowToPlay() {
  return (
    <details className="rounded-2xl border border-border bg-bg-card p-4 text-sm leading-relaxed" open>
      <summary className="cursor-pointer font-display text-lg">วิธีทำ</summary>
      <div className="mt-2 space-y-3 text-text-dim">
        <p className="text-text">
          ทางซ้ายมีชิ้นส่วน 3–6 ชิ้นวางกระจาย แต่ละชิ้นถูก<b>หมุน</b> และบางชิ้นถูก<b>พลิกคว่ำ</b> (กลับด้านเหมือนส่องกระจก)
          ทางขวามีรูป 5 รูป (A–E) ที่ขีดเส้นแบ่งไว้ เลือกรูปที่ช่องทุกช่องตรงกับชิ้นส่วนครบทุกชิ้นพอดี
        </p>
        <Example />
        <ul className="list-disc space-y-1 pl-5">
          <li>ชิ้นส่วนกับรูปวาดขนาดเท่ากัน — ขนาดใช้เทียบได้</li>
          <li>ขอบโค้งของชิ้นส่วนต้องไปอยู่ตรงเส้นโค้งหรือขอบโค้งของรูป ดูว่าโค้ง<b>นูน</b>หรือ<b>เว้า</b></li>
          <li>ตัวเลือกผิดมักต่างจากรูปที่ถูกแค่เส้นตัดเส้นเดียวที่ถูกเลื่อน หรือแบ่งแบบอื่นทั้งรูปแต่จำนวนช่องเท่ากัน</li>
          <li>เริ่มจากชิ้นที่เด่นที่สุด หาว่าตัวเลือกไหนไม่มีช่องรูปนั้น ตัดทิ้งก่อน แล้วค่อยเช็คชิ้นที่เหลือ</li>
        </ul>
        <p>
          ข้อสอบเก่า 20 ข้อใน 6 นาที = <b className="text-text">18 วินาทีต่อข้อ</b> ถ้าข้อไหนเกิน ~25 วินาทีให้ข้ามไปก่อน
        </p>
        <p className="font-mono text-xs">ปุ่มลัด: A–E หรือ 1–5 ตอบ · ← → เลื่อนข้อ (โหมดสอบ) · Enter ไปข้อต่อไป (โหมดฝึก)</p>
      </div>
    </details>
  );
}
