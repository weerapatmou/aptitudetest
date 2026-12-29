import type { Lesson } from '../../../types';
import { MATH, NONE, PANDA } from './groups';

// Tang · Mathematics · Data, probability & statistics: The College Panda SAT
// Math, chapters 23–26. The book decided what to cover; every explanation,
// example and number here is written fresh for this site, except the real 2025
// exam items folded in from the old statistics lesson (marked `from`).

const L = (id: string) => `tang/math/${id}`;

// ── Ch. 23 · Reading data ──────────────────────────────────────────────────

const readingData: Lesson = {
  id: 'reading-data',
  title: { th: 'การอ่านข้อมูลจากกราฟและตาราง (Reading data)', en: 'Reading data: graphs, charts & tables' },
  summary: {
    th: 'อ่านกราฟแท่ง กราฟเส้น แผนภาพการกระจาย และตารางให้ถูก (ชื่อแกน หน่วย สเกล คำอธิบายสัญลักษณ์) แล้วคิดเลขต่อ: ร้อยละของ ร้อยละที่เปลี่ยน ผลต่าง อัตราส่วน รายได้ = จำนวน × ราคา และพื้นที่ใต้กราฟอัตรา',
    en: 'Read bar graphs, line graphs, scatterplots and tables correctly (axis titles, units, scale, legend), then do the arithmetic: percent of, percent change, differences, ratios, revenue = units × price, and the area under a rate graph.',
  },
  minutes: 22,
  group: MATH.data,
  ref: PANDA(23),
  covers: ['P23:reading-data'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Bar graph / bar chart', th: 'กราฟแท่ง', note: { th: 'ความสูง (หรือความยาว) ของแท่ง = ค่า', en: 'the height (or length) of a bar is the value' } },
        { en: 'Line graph', th: 'กราฟเส้น (ดูแนวโน้มตามเวลา)' },
        { en: 'Scatterplot', th: 'แผนภาพการกระจาย (1 จุด = 1 รายการ มีค่า x และ y)' },
        { en: 'Axis / scale / tick mark', th: 'แกน / สเกล / ขีดแบ่งบนแกน' },
        { en: 'Legend / key', th: 'คำอธิบายสัญลักษณ์ (สีหรือเส้นแต่ละแบบหมายถึงอะไร)' },
        { en: 'in thousands / in millions', th: 'หน่วยเป็นพัน / ล้าน (ต้องคูณกลับ)' },
        { en: 'Trend', th: 'แนวโน้ม (เพิ่มขึ้น ลดลง คงที่)' },
        { en: 'Percent change / percent increase / percent decrease', th: 'ร้อยละที่เปลี่ยนไป / ร้อยละที่เพิ่มขึ้น / ร้อยละที่ลดลง' },
        { en: 'A is what percent of B', th: 'A เป็นกี่เปอร์เซ็นต์ของ B (A ÷ B × 100)' },
        { en: 'Underestimate / overestimate', th: 'ประมาณต่ำไป (ค่าประมาณ < ค่าจริง) / ประมาณสูงไป' },
        { en: 'Rate (per hour, per gallon)', th: 'อัตรา (ต่อชั่วโมง ต่อแกลลอน)' },
        { en: 'Revenue', th: 'รายได้ = จำนวนที่ขาย × ราคาต่อหน่วย' },
      ],
    },

    { kind: 'heading', text: { th: '1. อ่านกราฟก่อนอ่านโจทย์', en: '1. Read the graph before the question' } },
    {
      kind: 'text',
      body: {
        th: 'โจทย์กราฟเป็นข้อที่ง่ายที่สุดของข้อสอบ เพราะเลขที่ใช้มีแค่บวก ลบ คูณ หาร และร้อยละ คนส่วนใหญ่เสียคะแนนเพราะ **อ่านกราฟผิด** ไม่ใช่เพราะคิดเลขผิด ก่อนคิดอะไรให้เช็ก 5 อย่างนี้ทุกครั้ง\n\n- **ชื่อกราฟ (title):** กราฟนี้พูดถึงอะไร ช่วงเวลาไหน\n- **แกนนอนและแกนตั้ง (axes):** แต่ละแกนวัดอะไร หน่วยอะไร\n- **หน่วยพิเศษ:** "(thousands)" "(millions of dollars)" "per 1,000 women" ต้องคูณหรือแปลงกลับก่อนตอบ\n- **สเกล (scale):** ขีดแต่ละขีดห่างกันเท่าไร (5? 10? 0.05?) และแกนตั้ง **เริ่มที่ 0 หรือไม่** ถ้าไม่เริ่มที่ 0 ความสูงของแท่งเทียบกันตรง ๆ ไม่ได้\n- **คำอธิบายสัญลักษณ์ (legend):** สีเข้ม/สีอ่อน เส้นทึบ/เส้นประ หมายถึงกลุ่มไหน\n\nค่าที่อ่านจากกราฟเป็น **ค่าประมาณ** ถ้าจุดอยู่ระหว่างเส้นตาราง ให้ประมาณครึ่งทาง ตัวเลือกในข้อสอบมักห่างกันมากพอที่การประมาณจะไม่ทำให้ผิด',
        en: 'Graph questions are the easiest on the paper: the arithmetic is only add, subtract, multiply, divide and percent. People lose marks by **misreading the graph**, not by miscalculating. Before any arithmetic, check these five things every time:\n\n- **Title:** what is the graph about, and over what period?\n- **Axes:** what does each axis measure, in what unit?\n- **Special units:** "(thousands)", "(millions of dollars)", "per 1,000 women" must be multiplied or converted back before you answer.\n- **Scale:** how far apart are the tick marks (5? 10? 0.05?), and **does the vertical axis start at 0**? If it does not, bar heights cannot be compared as ratios.\n- **Legend:** which shade or line style is which group?\n\nValues read off a graph are **estimates**. If a point sits between grid lines, call it halfway. The answer choices are usually far enough apart that a sensible estimate is safe.',
      },
    },

    { kind: 'heading', text: { th: '2. กราฟแท่งและกราฟแท่งคู่ (Bar graphs)', en: '2. Bar graphs and grouped bars' } },
    {
      kind: 'text',
      body: {
        th: 'ค่าของแต่ละหมวดคือ **ปลายแท่ง** อ่านโดยลากเส้นตรงจากปลายแท่งไปที่แกน\n\n- **กราฟแท่งคู่ (grouped bars):** แต่ละหมวดมีหลายแท่ง เช่น "ค่ารักษาในโรงพยาบาล" กับ "ค่ายา" ถ้าโจทย์ถาม "รวมกัน (combined)" ต้อง **บวกแท่งของหมวดเดียวกัน** ก่อนเทียบ หมวดที่มีแท่งสูงที่สุดแท่งเดียวอาจไม่ใช่หมวดที่ผลรวมมากที่สุด\n- **ค่าประมาณเทียบค่าจริง (estimated vs actual):** ถ้าแท่งค่าประมาณ **สั้นกว่า** แท่งค่าจริง แปลว่า **ประมาณต่ำไป (underestimate)** ถ้ายาวกว่าคือ **ประมาณสูงไป (overestimate)**\n- **แกนตั้งไม่เริ่มที่ 0:** ถ้าแกนเริ่มที่ 40 แท่งที่มีค่า 70 จะดูสูงเป็น 3 เท่าของแท่ง 50 (เพราะ 30 กับ 10) แต่ค่าจริงต่างกันแค่ `70/50 = 1.4` เท่า ให้ใช้ **ตัวเลขบนแกน** เสมอ ไม่ใช่ความสูงที่ตาเห็น\n- **กราฟวงกลม (pie chart)** ที่อาจเจอ: แต่ละชิ้นเป็นร้อยละของทั้งหมด ชิ้นทั้งหมดรวมกัน 100% และมุมของชิ้น = ร้อยละ × 360°',
        en: 'The value of each category is **the end of its bar**: read it by running a straight line from the end of the bar to the axis.\n\n- **Grouped bars:** each category has several bars, e.g. "hospital care" and "prescription drugs". If the question says **combined**, **add the bars of the same category** first, then compare. The category with the single tallest bar is not always the one with the largest total.\n- **Estimated vs actual:** if the estimate bar is **shorter** than the actual bar, the estimate was an **underestimate**; longer means an **overestimate**.\n- **Axis not starting at 0:** if the axis starts at 40, a bar worth 70 looks three times as tall as a bar worth 50 (30 vs 10 above the baseline), yet the values differ by only `70/50 = 1.4` times. Always use **the numbers on the axis**, never the height your eye sees.\n- **Pie charts**, if they appear: each slice is a percent of the whole, the slices add to 100%, and a slice\'s angle = percent × 360°.',
      },
    },

    { kind: 'heading', text: { th: '3. กราฟเส้น: แนวโน้ม จุดสูงสุด และช่องว่างระหว่างเส้น', en: '3. Line graphs: trends, peaks and the gap between lines' } },
    {
      kind: 'text',
      body: {
        th: 'กราฟเส้นใช้ดูการเปลี่ยนแปลงตามเวลา\n\n- **เส้นขึ้น = เพิ่ม เส้นลง = ลด** ยิ่งชันยิ่งเปลี่ยนเร็ว (ความชันของแต่ละช่วง = ค่าที่เปลี่ยน ÷ เวลาที่ผ่านไป)\n- **"ทุกปี" (each year)** แปลว่า **ทุกช่วง** ต้องเป็นไปตามนั้น ถ้ามีช่วงเดียวที่สวนทาง ข้อความ "ลดลงทุกปี" ก็เป็นเท็จ ต่างจาก "โดยรวมลดลง (generally decreased)"\n- **รูปแบบซ้ำตามฤดูกาล (seasonal pattern):** เช่น ยอดขายสูงทุกไตรมาสกรกฎาคม–กันยายน ให้หาช่วงที่สูงสุดในทุกรอบ\n- **สองเส้นในกราฟเดียว:** ผลต่างระหว่างสองกลุ่ม ณ เวลาหนึ่ง = **ระยะในแนวตั้ง** ระหว่างสองเส้น ช่องว่างแคบที่สุดคือผลต่างน้อยที่สุด เส้นตัดกันคือจุดที่สองกลุ่มเท่ากัน\n- **"สองเท่า" (twice):** หาจุดเวลาที่ค่าของเส้นหนึ่ง = 2 × ค่าของอีกเส้น',
        en: 'Line graphs show change over time.\n\n- **Up = increase, down = decrease.** The steeper the segment, the faster the change (the slope of a segment = change in value ÷ time elapsed).\n- **"Each year"** means **every single segment** must do that. One segment going the other way makes "decreased each year" false; that is different from "generally decreased".\n- **Seasonal patterns:** e.g. sales peak every July–September quarter. Find the period that is highest in every cycle.\n- **Two lines on one graph:** the difference between the groups at one time is the **vertical distance** between the lines. The narrowest gap is the smallest difference; a crossing is where the two are equal.\n- **"Twice":** find the time when one line\'s value = 2 × the other\'s.',
      },
    },
    {
      kind: 'figure',
      id: 'mda-chart',
      params: { a: 2, b: 5 },
      caption: {
        th: 'เลือกเดือน A และ B แล้วดูเส้นประที่ลากไปอ่านค่าบนแกน แกนตั้งเป็น "พันคน" ช่องขวาโชว์ทั้ง "A เป็นกี่ % ของ B" กับ "ร้อยละที่เปลี่ยนจาก A ไป B" ลองสลับ A กับ B แล้วดูว่าตัวหารเปลี่ยน คำตอบจึงเปลี่ยน',
        en: 'Pick months A and B and follow the dashed lines to the axis. The axis is in thousands. The readout shows both "A is what % of B" and "percent change from A to B". Swap A and B: the divisor changes, so the answers change.',
      },
    },

    { kind: 'heading', text: { th: '4. แผนภาพการกระจาย (Scatterplots)', en: '4. Scatterplots' } },
    {
      kind: 'text',
      body: {
        th: 'แต่ละจุดคือ **หนึ่งรายการ** (คนหนึ่งคน วันหนึ่งวัน เที่ยวบินหนึ่งเที่ยว) ที่มีสองค่า: ค่าบนแกนนอน (x) กับค่าบนแกนตั้ง (y)\n\n- "คนที่นอนน้อยที่สุดอายุเท่าไร" → หาจุดที่ **ต่ำที่สุด** (y น้อยสุด) แล้วอ่านค่า **x** ของจุดนั้น ระวังอย่าตอบค่า y\n- "วันไหนรวมกันมากที่สุด" เมื่อ x กับ y เป็นเวลาไปและกลับ → รวม `x + y` ของแต่ละจุด จุดที่ดูสูงที่สุดอาจไม่ใช่ผลรวมมากที่สุด\n- ถ้าแกนทั้งสองวัดสิ่งเดียวกัน (เช่น เวลาที่วางแผน vs เวลาจริง) เส้น `y = x` แบ่งกราฟ: จุดเหนือเส้นคือค่าจริงมากกว่าแผน ระยะในแนวตั้งจากเส้นคือส่วนต่าง\n- เส้นแนวโน้ม (line of best fit) ในแผนภาพการกระจายเรียนต่อในบท Statistics II',
        en: 'Each dot is **one subject** (a person, a day, a flight) with two values: the horizontal value (x) and the vertical value (y).\n\n- "How old was the person who slept least?" → find the **lowest** dot (smallest y), then read its **x**. Do not answer with the y-value.\n- "Which day had the greatest total?" when x and y are the times there and back → add `x + y` for each dot. The highest-looking dot is not always the largest total.\n- If both axes measure the same thing (planned vs actual time), the line `y = x` splits the graph: dots above it are actual > planned, and the vertical distance from the line is the difference.\n- Lines of best fit on scatterplots are taught in Statistics II.',
      },
    },

    { kind: 'heading', text: { th: '5. คิดเลขกับค่าที่อ่านได้', en: '5. Arithmetic on the values you read' } },
    {
      kind: 'text',
      body: {
        th: 'โจทย์มักถามเลขแบบเดียวกับบทร้อยละ ความต่างที่สำคัญคือ **ตัวหาร**\n\n- **"A เป็นกี่เปอร์เซ็นต์ของ B"** → `A/B × 100` (B คือตัวที่ตามหลังคำว่า "of")\n- **"ร้อยละที่เปลี่ยนจาก A ไป B"** → `(B − A)/A × 100` หารด้วย **ค่าเดิม** เสมอ ถ้าผลติดลบคือลดลง\n- ลด 25% แล้วต้องเพิ่ม **มากกว่า** 25% ถึงจะกลับที่เดิม เพราะตัวหารเปลี่ยน (30 → 24 คือลด 20% แต่ 24 → 30 คือเพิ่ม 25%)\n- **"ค่าเปลี่ยนเท่ากัน"** (เพิ่ม 6 ทั้งคู่) ไม่ได้แปลว่า **ร้อยละที่เปลี่ยนเท่ากัน** ถ้าค่าเริ่มต้นต่างกัน\n- **เศษส่วน/อัตราส่วน:** "มวลสมองหมาป่าเป็นเศษเท่าไรของหมู" → `หมาป่า/หมู` แล้วทำให้เป็นเศษส่วนอย่างต่ำ\n- **รายได้ (revenue) = จำนวนที่ขาย × ราคาต่อหน่วย:** สินค้าที่ขายได้มากที่สุดอาจไม่ได้รายได้มากที่สุด ต้องคูณทุกตัวแล้วเทียบ',
        en: 'The arithmetic is the same as in the percent chapter. What matters most is **the divisor**.\n\n- **"A is what percent of B"** → `A/B × 100` (B is the number after "of").\n- **"Percent change from A to B"** → `(B − A)/A × 100`: always divide by the **original** value. A negative result is a decrease.\n- After a 25% decrease you need **more** than a 25% increase to get back, because the divisor changes (30 → 24 is −20%, but 24 → 30 is +25%).\n- **Equal changes** (both +6) are not **equal percent changes** when the starting values differ.\n- **Fractions and ratios:** "a wolf\'s brain is what fraction of a pig\'s" → `wolf/pig`, then simplify.\n- **Revenue = units sold × price per unit:** the best-selling product need not earn the most. Multiply for every product, then compare.',
      },
    },
    { kind: 'formula', label: { th: 'A เป็นกี่เปอร์เซ็นต์ของ B', en: 'A is what percent of B' }, expr: 'percent = (A / B) × 100%', vars: [{ sym: 'B', meaning: { th: 'ค่าที่ตามหลังคำว่า "of" (ตัวเทียบ)', en: 'the value after "of" (the reference)' } }] },
    {
      kind: 'formula',
      label: { th: 'ร้อยละที่เปลี่ยน (หารด้วยค่าเดิม)', en: 'Percent change (divide by the original)' },
      expr: 'percent change = (new − old) / old × 100%',
      vars: [
        { sym: 'old', meaning: { th: 'ค่าก่อนเปลี่ยน (ค่าเดิม)', en: 'the value before the change' } },
        { sym: 'new', meaning: { th: 'ค่าหลังเปลี่ยน ผลบวก = เพิ่ม ผลลบ = ลด', en: 'the value after; positive = increase, negative = decrease' } },
      ],
    },
    {
      kind: 'formula',
      label: { th: 'รายได้', en: 'Revenue' },
      expr: 'revenue = units sold × price per unit',
      vars: [{ sym: 'units', meaning: { th: 'อ่านจากกราฟ ระวังหน่วย "พัน"', en: 'read from the graph; watch for "thousands"' } }],
    },

    { kind: 'heading', text: { th: '6. กราฟของ "อัตรา" และกราฟที่มีบริบท', en: '6. Graphs of rates, and graphs with a story' } },
    {
      kind: 'text',
      body: {
        th: 'ถ้าแกนตั้งเป็น **อัตรา** (สายต่อชั่วโมง กิโลกรัมต่อชั่วโมง ไมล์ต่อแกลลอน) ค่าที่อ่านได้ **ไม่ใช่ผลรวม** ต้องคูณกับเวลาหรือระยะ\n\n- **ผลรวม = อัตรา × เวลา** ทำทีละช่วงแล้วบวก ซึ่งก็คือ **พื้นที่ใต้กราฟ** อย่าเอาอัตรามาเฉลี่ยแล้วคูณเวลารวม เพราะแต่ละช่วงยาวไม่เท่ากัน\n- **กราฟสิ้นเปลืองเชื้อเพลิง (ไมล์ต่อแกลลอน หรือ km/L):** ระยะทาง = ความเร็ว × เวลา แล้ว **น้ำมันที่ใช้ = ระยะทาง ÷ (ระยะต่อหน่วยน้ำมัน)** ต้องอ่านค่าที่ความเร็วที่โจทย์ให้เท่านั้น\n- **ค่าพื้นฐาน (baseline):** กราฟน้ำหนักรถบรรทุกตลอดวัน จุดต่ำสุด (ตอนเริ่มและตอนจบ) คือ **น้ำหนักรถเปล่า** ส่วนจุดสูงสุดคือรถตอนบรรทุกเต็ม ของที่บรรทุกได้ = สูงสุด − รถเปล่า ไม่ใช่ค่าสูงสุดเฉย ๆ\n- **"เวลาที่ใช้กลับสู่ค่าเริ่มต้น" (recovery time):** นับจากจุดเริ่มเหตุการณ์จนเส้นกลับมาที่ค่าเดิม แล้วเทียบสองเหตุการณ์\n- เขียนหน่วยกำกับทุกขั้น หน่วยจะบอกเองว่าต้องคูณหรือหาร: `(สาย/ชั่วโมง) × ชั่วโมง = สาย`, `ไมล์ ÷ (ไมล์/แกลลอน) = แกลลอน`',
        en: 'When the vertical axis is a **rate** (calls per hour, kilograms per hour, miles per gallon), the value you read is **not a total**: multiply by time or divide into distance.\n\n- **Total = rate × time**, segment by segment, then add. That is the **area under the graph**. Do not average the rates and multiply by the total time; the segments are not equally long.\n- **Fuel-economy graphs (miles per gallon, km/L):** distance = speed × time, then **fuel used = distance ÷ (distance per unit of fuel)**. Read the economy at the speed in the question only.\n- **Baseline:** on a graph of a truck\'s weight through the day, the lowest value (at the start and end) is the **empty truck**; the peak is the truck fully loaded. The load it can carry = peak − empty, not the peak itself.\n- **"Time to return to the starting value" (recovery time):** count from the start of the event until the line is back at its starting level, then compare the two events.\n- Write units at every step and they tell you whether to multiply or divide: `(calls/hour) × hours = calls`, `miles ÷ (miles/gallon) = gallons`.',
      },
    },
    { kind: 'formula', label: { th: 'ผลรวมจากกราฟอัตรา = พื้นที่ใต้กราฟ', en: 'Total from a rate graph = area under it' }, expr: 'total = r₁t₁ + r₂t₂ + r₃t₃ + …', vars: [{ sym: 'r', meaning: { th: 'อัตราในช่วงนั้น (ต่อหน่วยเวลา)', en: 'the rate in that segment (per unit time)' } }, { sym: 't', meaning: { th: 'ความยาวของช่วงเวลานั้น', en: 'how long that segment lasts' } }] },
    {
      kind: 'formula',
      label: { th: 'น้ำมันที่ใช้จากกราฟความสิ้นเปลือง', en: 'Fuel used from a fuel-economy graph' },
      expr: 'distance = speed × time      fuel = distance ÷ economy',
      vars: [{ sym: 'economy', meaning: { th: 'ระยะต่อหน่วยน้ำมัน (mi/gal หรือ km/L) อ่านที่ความเร็วนั้น', en: 'distance per unit of fuel (mi/gal or km/L) read at that speed' } }],
    },
    {
      kind: 'figure',
      id: 'mda-rate-area',
      params: { r1: 8, r2: 5, r3: 3 },
      caption: {
        th: 'แกนตั้งเป็น "อัตราการใช้น้ำมัน (ร้อย kg ต่อชั่วโมง)" ไม่ใช่น้ำมันที่ใช้ ดูพื้นที่ระบายสีสะสมไปตามเวลา: แต่ละสี่เหลี่ยม = อัตรา × เวลา (ช่วงไต่ระดับ 1 ชม. บินระดับ 4 ชม. ร่อนลง 2 ชม. ยาวไม่เท่ากัน) และบรรทัดสุดท้ายในช่องขวาโชว์คำตอบผิดที่ได้จากการเฉลี่ยอัตรา',
        en: 'The vertical axis is fuel flow (hundreds of kg per hour), not fuel used. Watch the shaded area build up: each rectangle is rate × time (climb 1 h, cruise 4 h, descent 2 h, so the legs are unequal). The last readout line shows the wrong answer you get by averaging the rates.',
      },
    },

    {
      kind: 'example',
      q: {
        th: 'กราฟแท่งแสดงจำนวนผู้โดยสาร (ล้านคน) ของสนามบินแห่งหนึ่ง: 2017 = 20, 2018 = 25, 2019 = 30, 2020 = 24, 2021 = 20, 2022 = 26 ช่วงปีติดกันคู่ใดมีร้อยละที่เพิ่มขึ้นเท่ากับร้อยละที่ลดลงจาก 2019 ไป 2020',
        en: 'A bar graph shows an airport\'s passengers (millions): 2017 = 20, 2018 = 25, 2019 = 30, 2020 = 24, 2021 = 20, 2022 = 26. For which pair of consecutive years was the percent increase equal to the percent decrease from 2019 to 2020?',
      },
      choices: ['2017 to 2018', '2018 to 2019', '2020 to 2021', '2021 to 2022', NONE],
      answer: 1,
      steps: [
        { th: '2019 → 2020: `(24 − 30)/30 = −6/30 = −20%` ต้องหาคู่ที่ **เพิ่ม 20%**', en: '2019 → 2020: `(24 − 30)/30 = −6/30 = −20%`. We need a **20% increase**.' },
        { th: '2017 → 2018: `5/20 = +25%`  2018 → 2019: `5/25 = +20%` ✓  2020 → 2021: `−4/24 ≈ −16.7%`  2021 → 2022: `6/20 = +30%`', en: '2017 → 2018: `5/20 = +25%`. 2018 → 2019: `5/25 = +20%` ✓. 2020 → 2021: `−4/24 ≈ −16.7%`. 2021 → 2022: `6/20 = +30%`.' },
        { th: 'ตอบ B (กับดัก: 2021 → 2022 เพิ่ม 6 ล้านคนเท่ากับที่ลดไป 6 ล้าน แต่ตัวหารคือ 20 ไม่ใช่ 30 จึงเป็น 30%)', en: 'Answer B. (Trap: 2021 → 2022 rises by 6 million, the same amount as the drop, but the divisor is 20, not 30, so it is 30%.)' },
      ],
    },
    {
      kind: 'example',
      q: {
        th: 'กราฟขั้นบันไดแสดงอัตราการใช้น้ำมันของเครื่องบินใบพัดลำหนึ่ง: 600 kg/h ใน 0.5 ชั่วโมงแรก (ไต่ระดับ) 400 kg/h ใน 2 ชั่วโมงถัดไป (บินระดับ) และ 300 kg/h ใน 0.5 ชั่วโมงสุดท้าย (ร่อนลง) เที่ยวบินนี้ใช้น้ำมันทั้งหมดกี่กิโลกรัม',
        en: 'A step graph shows a turboprop\'s fuel flow: 600 kg/h for the first 0.5 hour (climb), 400 kg/h for the next 2 hours (cruise), and 300 kg/h for the last 0.5 hour (descent). How many kilograms of fuel did the flight burn?',
      },
      choices: ['1,250 kg', '950 kg', '1,300 kg', '1,700 kg', NONE],
      answer: 0,
      steps: [
        { th: 'แกนตั้งเป็นอัตรา จึงต้องคูณเวลาแต่ละช่วง (พื้นที่ใต้กราฟ)', en: 'The axis is a rate, so multiply by each segment\'s time (the area under the graph).' },
        { th: '`600 × 0.5 = 300`, `400 × 2 = 800`, `300 × 0.5 = 150` kg', en: '`600 × 0.5 = 300`, `400 × 2 = 800`, `300 × 0.5 = 150` kg.' },
        { th: 'รวม `300 + 800 + 150 = 1,250 kg` ตอบ A (950 คือลืมช่วงไต่ระดับ, 1,300 คือเฉลี่ยอัตรา `(600 + 400 + 300)/3 × 3 h` หรือคิดทุกช่วงเป็น 1 ชั่วโมง, 1,700 คือคิดช่วง 0.5 ชั่วโมงเป็น 1 ชั่วโมง)', en: 'Total `300 + 800 + 150 = 1,250 kg`. Answer A. (950 forgets the climb; 1,300 averages the rates, `(600 + 400 + 300)/3 × 3 h`, which is the same as giving every segment 1 hour; 1,700 treats the 0.5-hour segments as 1 hour.)' },
      ],
      calc: { got: () => 600 * 0.5 + 400 * 2 + 300 * 0.5, want: 1250 },
    },
    {
      kind: 'example',
      q: {
        th: 'แผนภาพการกระจายแสดงเวลาบินตามแผน (แกนนอน) กับเวลาบินจริง (แกนตั้ง) เป็นนาที ของ 4 เที่ยวบิน อ่านได้ดังนี้ P (60, 75), Q (90, 95), R (120, 118), S (45, 70) เที่ยวบินใดช้ากว่าแผนมากที่สุด',
        en: 'A scatterplot shows planned flight time (horizontal) against actual flight time (vertical), in minutes, for 4 flights: P (60, 75), Q (90, 95), R (120, 118), S (45, 70). Which flight ran the most minutes over its plan?',
      },
      choices: ['P', 'Q', 'R', 'S', NONE],
      answer: 3,
      steps: [
        { th: 'เกินแผน = จริง − แผน = `y − x` (ระยะในแนวตั้งจากเส้น y = x)', en: 'Minutes over plan = actual − planned = `y − x` (the vertical distance from the line y = x).' },
        { th: 'P: `75 − 60 = 15`, Q: `95 − 90 = 5`, R: `118 − 120 = −2` (เร็วกว่าแผน), S: `70 − 45 = 25`', en: 'P: `75 − 60 = 15`, Q: `95 − 90 = 5`, R: `118 − 120 = −2` (early), S: `70 − 45 = 25`.' },
        { th: 'S ช้าที่สุด 25 นาที ตอบ D (R มีเวลาจริงมากที่สุดแต่เร็วกว่าแผน จุดที่ "สูงสุด" ไม่ใช่คำตอบ)', en: 'S is 25 minutes over. Answer D. (R has the longest actual time but was early: the highest dot is not the answer.)' },
      ],
    },
    {
      kind: 'example',
      q: {
        th: 'กราฟความสิ้นเปลืองของรถคันหนึ่ง: ที่ 40 km/h วิ่งได้ 8 km/L, ที่ 80 km/h วิ่งได้ 16 km/L, ที่ 120 km/h วิ่งได้ 10 km/L ถ้าขับด้วยความเร็วคงที่ 80 km/h นาน 3 ชั่วโมง จะใช้น้ำมันกี่ลิตร',
        en: 'A car\'s fuel-economy graph shows 8 km/L at 40 km/h, 16 km/L at 80 km/h and 10 km/L at 120 km/h. How many litres of fuel are needed to drive for 3 hours at a constant 80 km/h?',
      },
      choices: ['5 L', '30 L', '15 L', '48 L', NONE],
      answer: 2,
      steps: [
        { th: 'ระยะทาง `= 80 km/h × 3 h = 240 km`', en: 'Distance `= 80 km/h × 3 h = 240 km`.' },
        { th: 'อ่านความสิ้นเปลืองที่ 80 km/h = 16 km/L ดังนั้นน้ำมัน `= 240 km ÷ 16 km/L = 15 L`', en: 'Economy at 80 km/h = 16 km/L, so fuel `= 240 km ÷ 16 km/L = 15 L`.' },
        { th: 'ตอบ C (5 L คือคิดแค่ชั่วโมงเดียว `80/16`, 30 L คืออ่านค่าที่ 40 km/h `240/8`, 48 L คือเอา `3 × 16` ซึ่งหน่วยไม่ใช่ลิตร)', en: 'Answer C. (5 L covers only one hour, `80/16`; 30 L reads the 40 km/h value, `240/8`; 48 L is `3 × 16`, whose unit is not litres.)' },
      ],
      calc: { got: () => (80 * 3) / 16, want: 15 },
    },

    {
      kind: 'check',
      q: { th: 'กราฟเส้นแสดงปริมาณฝนเดือนมีนาคม 90 mm และเดือนกรกฎาคม 360 mm ปริมาณฝนเดือนมีนาคมเป็นกี่เปอร์เซ็นต์ของเดือนกรกฎาคม', en: 'A line graph shows 90 mm of rain in March and 360 mm in July. March\'s rainfall was what percent of July\'s?' },
      choices: ['400%', '75%', '300%', '25%'],
      answer: 3,
      why: { th: '"ของเดือนกรกฎาคม" → หารด้วยกรกฎาคม: `90/360 = 0.25 = 25%` (400% คือกลับด้าน, 75% คือน้อยกว่ากี่เปอร์เซ็นต์, 300% คือร้อยละที่เพิ่มจากมีนาคมไปกรกฎาคม)', en: '"of July\'s" → divide by July: `90/360 = 0.25 = 25%`. (400% is upside down; 75% is how much less; 300% is the percent increase from March to July.)' },
      calc: { got: () => (90 / 360) * 100, want: 25 },
    },
    {
      kind: 'check',
      q: { th: 'ในกราฟแท่งคู่ "ค่าประมาณ vs ค่าจริง" แท่งค่าประมาณของเมือง X สั้นกว่าแท่งค่าจริง แปลว่าอะไร', en: 'On a paired bar graph of estimated vs actual values, city X\'s estimate bar is shorter than its actual bar. What does that mean?' },
      choices: [
        { th: 'ผู้วิจัยประมาณค่าของเมือง X ต่ำไป (underestimate)', en: 'The researchers underestimated city X' },
        { th: 'ผู้วิจัยประมาณค่าของเมือง X สูงไป (overestimate)', en: 'The researchers overestimated city X' },
        { th: 'ค่าประมาณถูกต้องพอดี', en: 'The estimate was exactly right' },
        { th: 'สรุปไม่ได้จากกราฟ', en: 'It cannot be told from the graph' },
      ],
      answer: 0,
      why: { th: 'แท่งสั้นกว่า = ค่าน้อยกว่า ค่าประมาณ < ค่าจริง คือ "ประมาณต่ำไป"', en: 'A shorter bar is a smaller value: estimate < actual is an underestimate.' },
    },
    {
      kind: 'check',
      q: {
        th: 'กราฟแท่งแสดงจำนวนที่นั่งที่ขายได้ในเที่ยวบินหนึ่ง: Economy 300, Premium economy 80, Business 40, First 8 ราคาต่อที่นั่ง $200, $600, $1,800 และ $5,000 ตามลำดับ ชั้นโดยสารใดทำรายได้มากที่สุด',
        en: 'A bar graph shows the seats sold on a flight: Economy 300, Premium economy 80, Business 40, First 8. The fares are $200, $600, $1,800 and $5,000 respectively. Which cabin earned the most revenue?',
      },
      choices: ['Economy', 'Premium economy', 'Business', 'First'],
      answer: 2,
      why: { th: 'รายได้ = ที่นั่ง × ราคา: Economy `300 × 200 = $60,000`, Premium `80 × 600 = $48,000`, Business `40 × 1,800 = $72,000`, First `8 × 5,000 = $40,000` → Business (แท่งสูงสุดคือ Economy แต่รายได้ไม่สูงสุด)', en: 'Revenue = seats × fare: Economy `300 × 200 = $60,000`, Premium `80 × 600 = $48,000`, Business `40 × 1,800 = $72,000`, First `8 × 5,000 = $40,000` → Business. (Economy has the tallest bar but not the most revenue.)' },
    },
    {
      kind: 'check',
      q: {
        th: 'กราฟแท่งที่แกนตั้ง **เริ่มที่ 40** แท่งของเส้นทาง P สูงถึง 70 และของเส้นทาง Q สูงถึง 50 แท่ง P จึงดูสูงเป็น 3 เท่าของแท่ง Q จริง ๆ แล้วค่าของ P เป็นกี่เท่าของ Q',
        en: 'On a bar graph whose vertical axis **starts at 40**, route P\'s bar reaches 70 and route Q\'s reaches 50, so P\'s bar looks 3 times as tall. How many times Q\'s value is P\'s value really?',
      },
      choices: ['1.4', '2', '3', '20'],
      answer: 0,
      why: { th: 'ใช้ตัวเลขบนแกน ไม่ใช่ความสูงที่เห็น: `70/50 = 1.4` เท่า (3 เท่ามาจาก `(70 − 40)/(50 − 40)` ซึ่งวัดจากเส้นฐาน 40 ไม่ใช่จาก 0, 20 คือผลต่าง)', en: 'Use the axis numbers, not the drawn heights: `70/50 = 1.4` times. (3 comes from `(70 − 40)/(50 − 40)`, measured from the 40 baseline instead of 0; 20 is the difference.)' },
      calc: { got: () => 70 / 50, want: 1.4 },
    },
    {
      kind: 'check',
      q: {
        th: 'กราฟเส้นแสดงจำนวนผู้โดยสาร (พันคน) ของเส้นทางหนึ่ง: 2019 = 52, 2020 = 47, 2021 = 44, 2022 = 46, 2023 = 41 ข้อใดอธิบายแนวโน้มได้ดีที่สุด',
        en: 'A line graph shows a route\'s passengers (thousands): 2019 = 52, 2020 = 47, 2021 = 44, 2022 = 46, 2023 = 41. Which best describes the trend?',
      },
      choices: [
        { th: 'เพิ่มขึ้นทุกปี', en: 'It increased every year.' },
        { th: 'โดยรวมลดลง แต่เพิ่มขึ้นจาก 2021 ไป 2022', en: 'It generally decreased, but rose from 2021 to 2022.' },
        { th: 'ลดลงทุกปี', en: 'It decreased every year.' },
        { th: 'คงที่', en: 'It stayed the same.' },
      ],
      answer: 1,
      why: { th: 'ช่วง 2021 → 2022 เส้นขึ้น (44 → 46) จึงพูดว่า "ลดลงทุกปี" ไม่ได้ แต่ภาพรวม 52 → 41 คือลดลง', en: 'The 2021 → 2022 segment goes up (44 → 46), so "decreased every year" is false, though overall 52 → 41 is a decrease.' },
    },

    {
      kind: 'tip',
      body: {
        th: '**ลำดับการอ่านกราฟที่ไม่พลาด:** ชื่อกราฟ → แกนและหน่วย (มี "thousands" ไหม) → สเกลต่อช่อง (เริ่มที่ 0 ไหม) → legend → แล้วค่อยอ่านโจทย์\n\n**กับดักที่เจอบ่อย**\n- ใช้ตัวหารผิด: "A เป็นกี่ % ของ B" หารด้วย B แต่ "ร้อยละที่เปลี่ยน" หารด้วยค่าเดิม\n- ตอบค่าแกนผิด: ถามอายุแต่ตอบชั่วโมงนอน\n- แกนตั้งเป็น **อัตรา** แต่ไปตอบเป็นผลรวม (ต้องคูณเวลา = พื้นที่ใต้กราฟ)\n- ลืมค่าพื้นฐาน (น้ำหนักรถเปล่า) หรือลืมคูณหน่วย "พัน/ล้าน"\n- "ทุกปี" ต้องจริงทุกช่วง ช่วงเดียวสวนทางก็ผิด\n\n**ทางลัด:** ถ้าตัวเลือกห่างกันมาก ไม่ต้องอ่านละเอียด ประมาณแล้วตัดตัวเลือกได้เลย ใช้เวลากับข้อคำนวณที่ยากกว่าแทน',
        en: '**A reading order that never fails:** title → axes and units (any "thousands"?) → scale per grid square (does it start at 0?) → legend → only then the question.\n\n**Common traps**\n- Wrong divisor: "A is what % of B" divides by B, but "percent change" divides by the original value.\n- Answering with the wrong axis: asked for an age, answering with hours of sleep.\n- The axis is a **rate** but you answer as if it were a total (multiply by time = area under the graph).\n- Forgetting the baseline (the empty truck) or the "thousands/millions" multiplier.\n- "Each year" must hold for every segment; one segment the other way makes it false.\n\n**Shortcut:** when the choices are far apart, estimate and eliminate instead of reading precisely. Save the time for harder calculations.',
      },
    },
    { kind: 'see', to: L('percent-interest'), label: { th: 'ร้อยละที่เปลี่ยนแปลงแบบละเอียด', en: 'Percent change in depth' } },
    { kind: 'see', to: L('probability'), label: { th: 'ต่อไป: ความน่าจะเป็นจากตาราง', en: 'Next: probability from tables' } },
    { kind: 'see', to: L('statistics-2'), label: { th: 'เส้นแนวโน้มในแผนภาพการกระจาย', en: 'Lines of best fit on scatterplots' } },
    { kind: 'see', to: L('speed-units'), label: { th: 'อัตราและการแปลงหน่วย', en: 'Rates and unit conversion' } },
  ],
  quiz: [
    {
      id: 'r1',
      q: {
        th: 'แกนตั้งของกราฟแท่งเขียนว่า "Cargo (thousands of tonnes)" แท่งเดือนมีนาคมสูง 3.5 และแท่งเดือนเมษายนสูง 2.75 เดือนมีนาคมขนสินค้ามากกว่าเดือนเมษายนกี่ตัน',
        en: 'A bar graph\'s vertical axis is labelled "Cargo (thousands of tonnes)". March\'s bar reaches 3.5 and April\'s reaches 2.75. How many more tonnes of cargo were carried in March than in April?',
      },
      choices: ['0.75 t', '75 t', '750 t', '7,500 t'],
      answer: 2,
      explain: { th: 'ผลต่างบนแกน `3.5 − 2.75 = 0.75` พันตัน `= 0.75 × 1,000 = 750` ตัน (0.75 คือลืมคูณ 1,000, 7,500 คือคูณ 10,000)', en: 'Difference on the axis: `3.5 − 2.75 = 0.75` thousand tonnes `= 0.75 × 1,000 = 750` tonnes. (0.75 forgets the ×1,000; 7,500 multiplies by 10,000.)' },
      lesson: L('reading-data'),
      calc: { got: () => (3.5 - 2.75) * 1000, want: 750 },
    },
    {
      id: 'r2',
      q: {
        th: 'กราฟเส้นแสดงชั่วโมงบินของโรงเรียนการบิน: เดือนพฤษภาคม 240 ชั่วโมง เดือนสิงหาคม 300 ชั่วโมง ชั่วโมงบินเดือนพฤษภาคมเป็นกี่เปอร์เซ็นต์ของเดือนสิงหาคม',
        en: 'A line graph shows a flying school\'s flight hours: 240 hours in May and 300 hours in August. May\'s hours were what percent of August\'s?',
      },
      choices: ['125%', '80%', '20%', '25%'],
      answer: 1,
      explain: { th: '"ของเดือนสิงหาคม" หารด้วย 300: `240/300 = 0.8 = 80%` (125% กลับด้าน, 20% คือน้อยกว่าสิงหาคมกี่ %, 25% คือร้อยละที่เพิ่มจากพฤษภาคมไปสิงหาคม `60/240`)', en: '"of August\'s" divides by 300: `240/300 = 0.8 = 80%`. (125% is upside down; 20% is how much less than August; 25% is the increase from May to August, `60/240`.)' },
      lesson: L('reading-data'),
      calc: { got: () => (240 / 300) * 100, want: 80 },
    },
    {
      id: 'r3',
      q: {
        th: 'จากกราฟ จำนวนผู้โดยสารรายสัปดาห์ลดจาก 1,250 คนเหลือ 1,000 คน ลดลงกี่เปอร์เซ็นต์',
        en: 'According to a graph, weekly passengers fell from 1,250 to 1,000. By what percent did they decrease?',
      },
      choices: ['20%', '25%', '80%', '0.2%'],
      answer: 0,
      explain: { th: 'หารด้วยค่าเดิม: `(1,250 − 1,000)/1,250 = 250/1,250 = 0.2 = 20%` (25% คือหารด้วยค่าใหม่ 1,000, 80% คืออัตราส่วน 1,000/1,250 ไม่ใช่การลด, 0.2% คือลืมคูณ 100)', en: 'Divide by the original: `(1,250 − 1,000)/1,250 = 250/1,250 = 0.2 = 20%`. (25% divides by the new value 1,000; 80% is the ratio 1,000/1,250, not the decrease; 0.2% forgets the ×100.)' },
      lesson: L('reading-data'),
      calc: { got: () => ((1250 - 1000) / 1250) * 100, want: 20 },
    },
    {
      id: 'r4',
      q: {
        th: 'กราฟแท่งแสดงจำนวนตั๋วทัวร์ที่ขายได้: ทัวร์ P 400 ใบ, Q 250 ใบ, R 150 ใบ, S 90 ใบ ราคาตั๋ว $50, $90, $160 และ $250 ตามลำดับ ทัวร์ใดทำรายได้มากที่สุด',
        en: 'A bar graph shows tour tickets sold: tour P 400, Q 250, R 150, S 90. The ticket prices are $50, $90, $160 and $250 respectively. Which tour earned the most revenue?',
      },
      choices: ['P', 'Q', 'R', 'S'],
      answer: 2,
      explain: { th: 'P `400 × 50 = $20,000`, Q `250 × 90 = $22,500`, R `150 × 160 = $24,000`, S `90 × 250 = $22,500` → R (P ขายได้มากที่สุด S ราคาแพงที่สุด แต่ไม่ใช่รายได้สูงสุด)', en: 'P `400 × 50 = $20,000`, Q `250 × 90 = $22,500`, R `150 × 160 = $24,000`, S `90 × 250 = $22,500` → R. (P sells the most and S is the dearest, but neither earns the most.)' },
      lesson: L('reading-data'),
    },
    {
      id: 'r5',
      q: {
        th: 'กราฟแท่งคู่เปรียบเทียบผู้โดยสารที่ "คาดการณ์" กับ "จริง" (ล้านคน) ของสนามบิน 3 แห่ง: I. W คาด 3.2 จริง 3.0  II. X คาด 2.1 จริง 2.4  III. Z คาด 1.5 จริง 1.8 สนามบินใดที่คาดการณ์ต่ำไป',
        en: 'A paired bar graph compares forecast and actual passengers (millions) at three airports: I. W forecast 3.2, actual 3.0. II. X forecast 2.1, actual 2.4. III. Z forecast 1.5, actual 1.8. For which airports was the forecast an underestimate?',
      },
      choices: ['II and III only', 'I only', 'II only', 'I, II and III'],
      answer: 0,
      explain: { th: 'ประมาณต่ำไป = ค่าคาด < ค่าจริง: X (2.1 < 2.4) และ Z (1.5 < 1.8) ส่วน W คาดสูงไป (3.2 > 3.0) ตอบ II และ III', en: 'Underestimate = forecast < actual: X (2.1 < 2.4) and Z (1.5 < 1.8). W was overestimated (3.2 > 3.0). So II and III only.' },
      lesson: L('reading-data'),
    },
    {
      id: 'r6',
      q: {
        th: 'กราฟเส้นแสดงร้อยละที่นั่งที่ขายได้ของสายการบิน A: 62, 58, 55, 51, 49 และสายการบิน B: 30, 33, 35, 34, 38 ในปี 2019–2023 ข้อใดถูกต้อง',
        en: 'A line graph shows the percent of seats sold by airline A: 62, 58, 55, 51, 49 and by airline B: 30, 33, 35, 34, 38 for 2019–2023. Which statement is true?',
      },
      choices: [
        { th: 'ทั้งสองสายการบินเพิ่มขึ้นทุกปี', en: 'Both airlines increased every year.' },
        { th: 'ทั้งสองสายการบินลดลงทุกปี', en: 'Both airlines decreased every year.' },
        { th: 'A ลดลงทุกปี และ B เพิ่มขึ้นทุกปี', en: 'A decreased every year and B increased every year.' },
        { th: 'A ลดลงทุกปี ส่วน B โดยรวมเพิ่มขึ้นแต่ไม่ได้เพิ่มทุกปี', en: 'A decreased every year; B generally increased but not every year.' },
      ],
      answer: 3,
      explain: { th: 'A ลดทุกช่วง (62 → 58 → 55 → 51 → 49) แต่ B ลดจาก 35 เป็น 34 ในปี 2021 → 2022 จึง "เพิ่มทุกปี" ไม่ได้ (ตัวเลือก C ผิดตรงนี้)', en: 'A falls in every segment (62 → 58 → 55 → 51 → 49), but B drops from 35 to 34 in 2021 → 2022, so "increased every year" is false (that is what sinks choice C).' },
      lesson: L('reading-data'),
    },
    {
      id: 'r7',
      q: {
        th: 'แผนภาพการกระจายแสดงชั่วโมงบิน (x) กับคะแนนเครื่องฝึกบิน (y) ของนักบิน 5 คน: (200, 78), (450, 85), (300, 92), (600, 81), (150, 70) นักบินที่ได้คะแนนสูงสุดมีชั่วโมงบินเท่าไร',
        en: 'A scatterplot shows flight hours (x) and simulator score (y) for 5 pilots: (200, 78), (450, 85), (300, 92), (600, 81), (150, 70). How many flight hours does the pilot with the highest score have?',
      },
      choices: ['150', '600', '450', '300'],
      answer: 3,
      explain: { th: 'คะแนนสูงสุดคือ y = 92 ที่จุด (300, 92) จึงตอบ x = 300 (600 คือชั่วโมงบินมากที่สุด ซึ่งไม่ได้คะแนนสูงสุด)', en: 'The highest score is y = 92 at (300, 92), so the answer is x = 300. (600 is the most hours, which does not have the top score.)' },
      lesson: L('reading-data'),
      calc: {
        got: () => {
          const pts = [[200, 78], [450, 85], [300, 92], [600, 81], [150, 70]];
          return pts.reduce((best, p) => (p[1]! > best[1]! ? p : best))[0]!;
        },
        want: 300,
      },
    },
    {
      id: 'r8',
      q: {
        th: 'กราฟแสดงน้ำหนักรวมของรถบรรทุกน้ำมันเครื่องบินตลอดเช้า: เริ่มที่ 11 ตัน (รถเปล่า) เพิ่มขึ้นจนสูงสุด 29 ตันขณะเติมน้ำมันที่คลัง แล้วลดลงกลับมาที่ 11 ตันเมื่อเติมให้เครื่องบินจนหมด รถคันนี้ส่งน้ำมันให้เครื่องบินไปกี่ตัน',
        en: 'A graph shows the total weight of an aircraft refuelling truck through the morning: it starts at 11 tonnes (empty), rises to a peak of 29 tonnes while filling at the depot, then falls back to 11 tonnes as it empties its fuel into aircraft. How many tonnes of fuel did it deliver?',
      },
      choices: ['11 t', '18 t', '29 t', '40 t'],
      answer: 1,
      explain: { th: 'น้ำมันที่ส่ง = สูงสุด − รถเปล่า `= 29 − 11 = 18` ตัน (29 คือน้ำหนักรวมรถกับน้ำมัน, 11 คือรถเปล่า, 40 คือเอามาบวกกัน)', en: 'Fuel delivered = peak − empty `= 29 − 11 = 18` tonnes. (29 is truck plus fuel; 11 is the empty truck; 40 adds them.)' },
      lesson: L('reading-data'),
      calc: { got: () => 29 - 11, want: 18 },
    },
    {
      id: 'r9',
      q: {
        th: 'กราฟอัตราการใช้น้ำมัน: 900 kg/h ใน 0.5 ชั่วโมงแรก 600 kg/h ใน 2.5 ชั่วโมงถัดไป และ 450 kg/h ใน 1 ชั่วโมงสุดท้าย ใช้น้ำมันทั้งหมดกี่กิโลกรัม',
        en: 'A fuel-flow graph shows 900 kg/h for the first 0.5 hour, 600 kg/h for the next 2.5 hours and 450 kg/h for the last 1 hour. How much fuel was used in total?',
      },
      choices: ['1,950 kg', '2,850 kg', '2,600 kg', '2,400 kg'],
      answer: 3,
      explain: { th: '`900 × 0.5 + 600 × 2.5 + 450 × 1 = 450 + 1,500 + 450 = 2,400 kg` (1,950 คือคิดทุกช่วงเป็น 1 ชั่วโมง, 2,850 คือคิดช่วงแรกเป็น 1 ชั่วโมง, 2,600 คือเฉลี่ยอัตรา `650 × 4`)', en: '`900 × 0.5 + 600 × 2.5 + 450 × 1 = 450 + 1,500 + 450 = 2,400 kg`. (1,950 gives every segment 1 hour; 2,850 gives the first segment 1 hour; 2,600 averages the rates, `650 × 4`.)' },
      lesson: L('reading-data'),
      calc: { got: () => 900 * 0.5 + 600 * 2.5 + 450 * 1, want: 2400 },
    },
    {
      id: 'r10',
      q: {
        th: 'กราฟความสิ้นเปลืองของรถ: ที่ 60 km/h วิ่งได้ 20 km/L และที่ 100 km/h วิ่งได้ 12.5 km/L ถ้าขับที่ 100 km/h คงที่นาน 2.5 ชั่วโมง ต้องใช้น้ำมันกี่ลิตร',
        en: 'A car\'s fuel-economy graph shows 20 km/L at 60 km/h and 12.5 km/L at 100 km/h. How many litres are needed to drive at a constant 100 km/h for 2.5 hours?',
      },
      choices: ['20 L', '12.5 L', '8 L', '31.25 L'],
      answer: 0,
      explain: { th: 'ระยะ `100 × 2.5 = 250 km` น้ำมัน `250 ÷ 12.5 = 20 L` (12.5 L คืออ่านค่าที่ 60 km/h `250/20`, 8 L คือคิดชั่วโมงเดียว `100/12.5`, 31.25 คือ `2.5 × 12.5` คูณแทนหาร)', en: 'Distance `100 × 2.5 = 250 km`; fuel `250 ÷ 12.5 = 20 L`. (12.5 L uses the 60 km/h value, `250/20`; 8 L covers one hour, `100/12.5`; 31.25 is `2.5 × 12.5`, multiplying instead of dividing.)' },
      lesson: L('reading-data'),
      calc: { got: () => (100 * 2.5) / 12.5, want: 20 },
    },
    {
      id: 'r11',
      q: {
        th: 'กราฟเส้นสองเส้นแสดงที่นั่งที่ขายได้ต่อเดือน เที่ยวบิน A: 120, 150, 180, 210 เที่ยวบิน B: 80, 90, 90, 140 (เดือน 1–4) เดือนใดที่ A ขายได้เป็นสองเท่าของ B',
        en: 'Two lines show seats sold per month. Flight A: 120, 150, 180, 210. Flight B: 80, 90, 90, 140 (months 1–4). In which month did A sell twice as many seats as B?',
      },
      choices: [
        { th: 'เดือน 1', en: 'Month 1' },
        { th: 'เดือน 2', en: 'Month 2' },
        { th: 'เดือน 3', en: 'Month 3' },
        { th: 'เดือน 4', en: 'Month 4' },
      ],
      answer: 2,
      explain: { th: 'อัตราส่วน A/B: `120/80 = 1.5`, `150/90 ≈ 1.67`, `180/90 = 2` ✓, `210/140 = 1.5` → เดือน 3', en: 'A/B: `120/80 = 1.5`, `150/90 ≈ 1.67`, `180/90 = 2` ✓, `210/140 = 1.5` → month 3.' },
      lesson: L('reading-data'),
    },
    {
      id: 'r12',
      q: {
        th: 'กราฟอุณหภูมิน้ำมันเครื่อง: รอบที่ 1 เริ่มเดินเครื่องที่นาทีที่ 0 ที่ 40 °C และกลับมาที่ 40 °C ที่นาทีที่ 25 รอบที่ 2 เริ่มที่นาทีที่ 40 ที่ 40 °C และกลับมาที่ 40 °C ที่นาทีที่ 75 รอบที่ 2 ใช้เวลากลับสู่ค่าเริ่มต้นนานกว่ารอบที่ 1 กี่นาที',
        en: 'An oil-temperature graph: run 1 starts at minute 0 at 40 °C and is back to 40 °C at minute 25; run 2 starts at minute 40 at 40 °C and is back to 40 °C at minute 75. How many minutes longer did run 2 take to return to its starting value than run 1?',
      },
      choices: ['10 min', '25 min', '35 min', '75 min'],
      answer: 0,
      explain: { th: 'รอบ 1: `25 − 0 = 25` นาที รอบ 2: `75 − 40 = 35` นาที ต่างกัน `35 − 25 = 10` นาที (75 คืออ่านเวลาบนแกนตรง ๆ โดยไม่ลบเวลาเริ่ม)', en: 'Run 1: `25 − 0 = 25` min. Run 2: `75 − 40 = 35` min. Difference `35 − 25 = 10` min. (75 reads the clock time without subtracting the start.)' },
      lesson: L('reading-data'),
      calc: { got: () => (75 - 40) - (25 - 0), want: 10 },
    },
    {
      id: 'r13',
      q: {
        th: 'กราฟเส้นสองเส้นแสดงร้อยละเที่ยวบินตรงเวลา สายการบิน A: 82, 78, 85, 80 สายการบิน B: 70, 75, 79, 72 ในปี 2020, 2021, 2022, 2023 ปีใดที่สองสายการบินต่างกันน้อยที่สุด',
        en: 'Two lines show the on-time percentage of airline A: 82, 78, 85, 80 and airline B: 70, 75, 79, 72 in 2020, 2021, 2022 and 2023. In which year was the difference between the airlines smallest?',
      },
      choices: ['2020', '2021', '2022', '2023'],
      answer: 1,
      explain: { th: 'ระยะในแนวตั้งระหว่างสองเส้น: 2020 `12`, 2021 `3`, 2022 `6`, 2023 `8` → 2021 (2022 เป็นปีที่ทั้งสองสูงสุด แต่ไม่ได้ใกล้กันที่สุด)', en: 'Vertical gaps: 2020 `12`, 2021 `3`, 2022 `6`, 2023 `8` → 2021. (2022 is the peak for both, not the closest.)' },
      lesson: L('reading-data'),
      calc: {
        got: () => {
          const a = [82, 78, 85, 80];
          const b = [70, 75, 79, 72];
          const gaps = a.map((v, i) => Math.abs(v - b[i]!));
          return 2020 + gaps.indexOf(Math.min(...gaps));
        },
        want: 2021,
      },
    },
  ],
};

// ── Ch. 24 · Probability ───────────────────────────────────────────────────

const probability: Lesson = {
  id: 'probability',
  title: { th: 'ความน่าจะเป็น (Probability)', en: 'Probability' },
  summary: {
    th: 'ความน่าจะเป็น = กลุ่มเป้าหมาย ÷ กลุ่มที่พิจารณา การนับผลลัพธ์ด้วยหลักการคูณ ความน่าจะเป็นจากตารางสองทาง (เลือกตัวส่วนให้ถูก) "และ / หรือ / ไม่" ความน่าจะเป็นแบบมีเงื่อนไขที่กลับด้านไม่ได้ ตารางไม่ครบ ร้อยละถ่วงน้ำหนัก และเหตุการณ์หลายขั้นด้วยแผนภาพต้นไม้',
    en: 'Probability = target group ÷ group under consideration. Counting outcomes with the multiplication principle, probability from two-way tables (pick the right denominator), "and / or / not", conditional probabilities that cannot be reversed, incomplete tables, weighted percentages, and multi-step events with tree diagrams.',
  },
  minutes: 26,
  weight: { th: 'ข้อสอบ 2025: ข้อ 22', en: '2025 paper: Q22' },
  group: MATH.data,
  ref: PANDA(24),
  covers: ['P24:probability'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Probability', th: 'ความน่าจะเป็น (ค่าระหว่าง 0 ถึง 1)' },
        { en: 'Outcome / sample space', th: 'ผลลัพธ์ / แซมเปิลสเปซ (ผลลัพธ์ทั้งหมดที่เป็นไปได้)' },
        { en: 'Event', th: 'เหตุการณ์ (กลุ่มของผลลัพธ์ที่เราสนใจ)' },
        { en: 'chosen at random', th: 'สุ่มเลือก (ทุกตัวมีโอกาสเท่ากัน)' },
        { en: 'Two-way table', th: 'ตารางสองทาง (แจกแจงตามสองลักษณะ)' },
        { en: 'Conditional probability / given that', th: 'ความน่าจะเป็นแบบมีเงื่อนไข / เมื่อรู้ว่า', note: { th: '`P(A | B)` อ่านว่า ความน่าจะเป็นของ A เมื่อรู้ว่าเป็น B', en: '`P(A | B)` reads "the probability of A given B"' } },
        { en: 'Complement (not A)', th: 'ส่วนเติมเต็ม (ไม่เกิด A)' },
        { en: 'Mutually exclusive', th: 'ไม่เกิดร่วมกัน (เกิดพร้อมกันไม่ได้)' },
        { en: 'Independent events', th: 'เหตุการณ์อิสระ (ผลของอันหนึ่งไม่กระทบอีกอัน)' },
        { en: 'With / without replacement', th: 'หยิบแล้วใส่คืน / ไม่ใส่คืน' },
        { en: 'at least / at most / no more than', th: 'อย่างน้อย (≥) / อย่างมาก (≤) / ไม่เกิน (≤)' },
        { en: 'Proportion', th: 'สัดส่วน (เศษส่วนของกลุ่ม ใช้แทนความน่าจะเป็นได้)' },
      ],
    },

    { kind: 'heading', text: { th: '1. ความน่าจะเป็นคืออะไร', en: '1. What probability means' } },
    {
      kind: 'text',
      body: {
        th: 'ถ้าทุกผลลัพธ์มีโอกาสเท่ากัน (สุ่ม) ความน่าจะเป็นของเหตุการณ์คือ **จำนวนผลลัพธ์ที่ต้องการ ÷ จำนวนผลลัพธ์ทั้งหมด**\n\n- ค่าอยู่ระหว่าง **0 (เป็นไปไม่ได้) ถึง 1 (เกิดแน่นอน)** เขียนเป็นเศษส่วน ทศนิยม หรือร้อยละก็ได้ (1/4 = 0.25 = 25%)\n- **ส่วนเติมเต็ม (complement):** โอกาสที่ "ไม่เกิด" = `1 − P(เกิด)` ใช้มากกับคำว่า "อย่างน้อยหนึ่ง" เพราะคิด "ไม่เกิดเลย" ง่ายกว่า\n- ระวังอย่าสับสนกับ **อัตราต่อรอง (odds):** ลูกบอลเขียว 5 ลูกจาก 20 ลูก ความน่าจะเป็นคือ 5/20 = 1/4 ไม่ใช่ 5/15 (5/15 คือ เขียว : ไม่เขียว)\n\nในข้อสอบแบบ SAT ความน่าจะเป็นเกือบทุกข้อมาจาก **ตารางข้อมูล** จึงเขียนนิยามให้ใช้งานได้ตรงกว่าว่า **ความน่าจะเป็น = จำนวนในกลุ่มเป้าหมาย ÷ จำนวนในกลุ่มที่กำลังพิจารณา**',
        en: 'When every outcome is equally likely (random), the probability of an event is **the number of outcomes you want ÷ the number of possible outcomes**.\n\n- It lies between **0 (impossible) and 1 (certain)**, written as a fraction, decimal or percent (1/4 = 0.25 = 25%).\n- **Complement:** the chance it does **not** happen = `1 − P({it} happens)`. It is the tool for "at least one", because "none at all" is easier to work out.\n- Do not confuse probability with **odds**: 5 green balls out of 20 give a probability of 5/20 = 1/4, not 5/15 (5/15 is green : not green).\n\nOn SAT-style papers nearly every probability question comes from **a table of data**, so the working definition is: **probability = number in the target group ÷ number in the group under consideration**.',
      },
    },
    { kind: 'formula', label: { th: 'นิยาม', en: 'Definition' }, expr: 'P(E) = n(E) / n(S)      0 ≤ P(E) ≤ 1', vars: [{ sym: 'n(E)', meaning: { th: 'จำนวนผลลัพธ์ที่ทำให้เกิด E (กลุ่มเป้าหมาย)', en: 'number of outcomes in E (target group)' } }, { sym: 'n(S)', meaning: { th: 'จำนวนผลลัพธ์ทั้งหมดที่พิจารณา', en: 'number of outcomes under consideration' } }] },
    { kind: 'formula', label: { th: 'ส่วนเติมเต็ม', en: 'Complement' }, expr: 'P(not E) = 1 − P(E)      P({at} least one) = 1 − P(none)' },

    { kind: 'heading', text: { th: '2. นับผลลัพธ์ทั้งหมด: หลักการคูณ', en: '2. Counting the outcomes: the multiplication principle' } },
    {
      kind: 'text',
      body: {
        th: 'ถ้าเลือกเป็นขั้น ๆ ขั้นแรกมี n₁ แบบ ขั้นที่สองมี n₂ แบบ … จำนวนผลลัพธ์ทั้งหมด = `n₁ × n₂ × …`\n\n- ทอยลูกเต๋า 2 ลูก: `6 × 6 = 36` ผล (ผลรวม 7 มี 6 ผล จึงได้ 6/36 = 1/6)\n- กุญแจรหัส 3 วง วงละ 1–100: `100 × 100 × 100 = 100³` รหัส\n- รหัส 3 หลักจากเลข 1–9 **ห้ามซ้ำ:** `9 × 8 × 7 = 504` (หลักถัดไปเหลือตัวเลือกน้อยลง 1)\n- โยนเหรียญ n ครั้ง: `2ⁿ` ผล\n\nอ่าน **เงื่อนไข** ให้ดี: ถ้าโจทย์บอกว่ารหัสเป็นเลขเดียวกันทั้ง 3 วง ผลลัพธ์ที่เป็นไปได้เหลือแค่ 100 แบบ ไม่ใช่ 100³',
        en: 'If a choice is made in stages, with n₁ ways for the first stage, n₂ for the second, and so on, the total number of outcomes is `n₁ × n₂ × …`.\n\n- Two dice: `6 × 6 = 36` outcomes (a total of 7 happens in 6 of them, so 6/36 = 1/6).\n- A lock with 3 wheels showing 1–100: `100 × 100 × 100 = 100³` codes.\n- 3-digit codes from 1–9 **with no repeats**: `9 × 8 × 7 = 504` (each later digit has one fewer choice).\n- n coin tosses: `2ⁿ` outcomes.\n\nRead the **condition** carefully: if you know the code uses the same number on all three wheels, only 100 codes remain possible, not 100³.',
      },
    },
    { kind: 'formula', label: { th: 'หลักการคูณ', en: 'Multiplication principle' }, expr: 'total outcomes = n₁ × n₂ × n₃ × …', vars: [{ sym: 'nₖ', meaning: { th: 'จำนวนวิธีของขั้นที่ k (ไม่ใส่คืนแล้วลดลงทีละ 1)', en: 'ways for stage k (drops by 1 each stage without replacement)' } }] },

    { kind: 'heading', text: { th: '3. ความน่าจะเป็นจากตาราง: เลือกตัวส่วนให้ถูก', en: '3. Probability from a table: choose the right denominator' } },
    {
      kind: 'text',
      body: {
        th: 'ทุกข้อจากตารางมีสองคำถามเท่านั้น: **กลุ่มที่พิจารณาคือใคร (ตัวส่วน)** และ **ในกลุ่มนั้นใครคือเป้าหมาย (ตัวเศษ)**\n\n- "ถ้าสุ่ม **ผู้โดยสารชั้นธุรกิจ** หนึ่งคน…" → ตัวส่วน = ยอดรวมแถวชั้นธุรกิจ (ไม่ใช่ยอดรวมทั้งหมด)\n- "ถ้าสุ่ม **ยานพาหนะ** หนึ่งคันจากทั้งหมด…" → ตัวส่วน = ยอดรวมทั้งตาราง\n- คำที่บอกตัวส่วน: **if a ___ is chosen, of the ___, among the ___, given that ___, what fraction of the ___** คำที่ตามหลังคำเหล่านี้คือกลุ่มที่พิจารณา\n- "สัดส่วนของการรุกล้ำทางวิ่ง (runway incursions) ที่เกิดจากนักบินส่วนบุคคล" → กลุ่มที่พิจารณาคือ **การรุกล้ำทางวิ่งทั้งหมด** (ยอดรวมคอลัมน์ของการรุกล้ำ) ส่วนนักบินส่วนบุคคลเป็นเป้าหมาย ไม่ใช่ยอดรวมของนักบินส่วนบุคคล\n\nตัวเศษต้องเป็น **ส่วนหนึ่งของตัวส่วนเสมอ** ถ้าตัวเศษมีคนที่ไม่อยู่ในตัวส่วน แปลว่าเลือกผิด',
        en: 'Every table question asks just two things: **who is the group under consideration (the denominator)**, and **who in that group is the target (the numerator)**.\n\n- "If a **business-class passenger** is chosen at random…" → denominator = the business-class row total (not the grand total).\n- "If a **vehicle** is chosen at random from all of them…" → denominator = the grand total.\n- Words that point at the denominator: **if a ___ is chosen, of the ___, among the ___, given that ___, what fraction of the ___**. The phrase after them is the group under consideration.\n- "The proportion of runway incursions caused by private pilots" → the group considered is **all runway incursions** (the incursion column total); private pilots are the target. It is not the private pilots\' total.\n\nThe numerator must always be **part of the denominator**. If your numerator contains people who are not in the denominator, you picked the wrong group.',
      },
    },
    { kind: 'formula', label: { th: 'ความน่าจะเป็นแบบมีเงื่อนไขจากตาราง', en: 'Conditional probability from a table' }, expr: 'P(A | B) = n(A and B) / n(B)', vars: [{ sym: 'n(B)', meaning: { th: 'ยอดรวมของกลุ่มที่พิจารณา (แถวหรือคอลัมน์ B)', en: 'total of the group considered (row or column B)' } }, { sym: 'n(A and B)', meaning: { th: 'ช่องที่เป็นทั้ง A และ B', en: 'the cell that is both A and B' } }] },
    {
      kind: 'figure',
      id: 'mda-two-way',
      params: { a: 42, b: 30, c: 8, d: 20 },
      caption: {
        th: 'เลือกคำถามแล้วดูว่าพื้นที่สีฟ้า (ตัวส่วน) เปลี่ยนเป็นทั้งตาราง คอลัมน์ "เช้า" หรือแถว "ล่าช้า" ตัวเศษ (กรอบส้ม) ยังเป็นช่องเดิม แต่คำตอบเปลี่ยน เลือก "หรือ" แล้วดูว่าช่องที่ซ้อนกันถูกลบออกหนึ่งครั้ง',
        en: 'Pick a question and watch the blue area (the denominator) switch between the whole table, the Morning column and the Delayed row. The numerator (orange box) is the same cell, yet the answer changes. Pick "or" and see the overlapping cell subtracted once.',
      },
    },

    { kind: 'heading', text: { th: '4. "และ" "หรือ" "ไม่" จากตาราง', en: '4. "And", "or" and "not" from a table' } },
    {
      kind: 'text',
      body: {
        th: '- **และ (and):** ช่องเดียวที่ตรงทั้งสองลักษณะ เช่น "เที่ยวบินเช้า **และ** ล่าช้า" = ช่องเช้า-ล่าช้า\n- **หรือ (or) แบบกลุ่มไม่ทับกัน:** บวกช่องกันตรง ๆ เช่น "เครื่องบินลำตัวแคบที่ผลิตกะแรก **หรือ** ลำตัวกว้างที่ผลิตกะสาม" `= (120 + 85)/ทั้งหมด` เพราะไม่มีลำไหนเป็นทั้งสองอย่าง\n- **หรือ (or) แบบทับกัน:** "เช้า **หรือ** ล่าช้า" = คอลัมน์เช้า + แถวล่าช้า − ช่องเช้า-ล่าช้า (ช่องนี้ถูกนับซ้ำสองครั้ง ต้องลบออกหนึ่งครั้ง)\n- **ไม่ (not):** `1 − P` หรือรวมช่องที่เหลือ\n- **อย่างน้อย / ไม่เกิน:** "ประสบการณ์อย่างน้อย 4 ปี" = 4 ปี + 5 ปีขึ้นไป, "สมาชิกไม่เกิน 2 คน" = 1 คน + 2 คน\n- **ผลลัพธ์ที่ผิด (incorrect result):** ในตารางผลตรวจ การตรวจผิดมีสองแบบ: **ผลบวกลวง** (ไม่ป่วยแต่ตรวจเป็นบวก) และ **ผลลบลวง** (ป่วยแต่ตรวจเป็นลบ) ต้องรวมทั้งสองช่อง',
        en: '- **And:** the single cell that matches both features, e.g. "morning **and** delayed" = the morning–delayed cell.\n- **Or, groups that do not overlap:** just add the cells, e.g. "a narrow-body built on shift 1 **or** a wide-body built on shift 3" `= (120 + 85)/total`, since no aircraft is both.\n- **Or, groups that overlap:** "morning **or** delayed" = morning column + delayed row − the morning–delayed cell (that cell was counted twice, so remove it once).\n- **Not:** `1 − P`, or add up the remaining cells.\n- **At least / no more than:** "at least 4 years of experience" = 4 years + 5 or more; "no more than 2 members" = 1 + 2.\n- **Incorrect result:** in a test-results table a test can be wrong in two ways: a **false positive** (not ill but tests positive) and a **false negative** (ill but tests negative). Add both cells.',
      },
    },
    { kind: 'formula', label: { th: '"หรือ" เมื่อกลุ่มทับกัน', en: '"Or" when the groups overlap' }, expr: 'n(A or B) = n(A) + n(B) − n(A and B)' },

    { kind: 'heading', text: { th: '5. กลับด้านเงื่อนไขไม่ได้', en: '5. A conditional probability cannot be turned around' } },
    {
      kind: 'text',
      body: {
        th: '`P(ล่าช้า | เย็น)` กับ `P(เย็น | ล่าช้า)` ใช้ **ช่องเดียวกัน** เป็นตัวเศษ แต่ใช้ **ตัวส่วนคนละกลุ่ม** จึงไม่เท่ากัน\n\nตัวอย่าง: ช่างซ่อมบำรุงอากาศยานที่มีประสบการณ์อย่างน้อย 4 ปีมี 3,000 คน จากช่างอากาศยานทั้งหมด 6,000 คน แต่จากช่างทุกสาขาที่มีประสบการณ์อย่างน้อย 4 ปี 15,000 คน\n\n- "สุ่ม **ช่างอากาศยาน** ความน่าจะเป็นที่มีประสบการณ์ ≥ 4 ปี" `= 3,000/6,000 = 0.5`\n- "สุ่ม **ช่างที่มีประสบการณ์ ≥ 4 ปี** ความน่าจะเป็นที่เป็นช่างอากาศยาน" `= 3,000/15,000 = 0.2`\n\nข้อสอบชอบถามสองข้อนี้ติดกัน และใส่คำตอบของอีกข้อไว้ในตัวเลือก',
        en: '`P(delayed | evening)` and `P(evening | delayed)` use **the same cell** on top but **different groups** underneath, so they are not equal.\n\nExample: 3,000 aircraft mechanics have at least 4 years of experience, out of 6,000 aircraft mechanics in all, but out of 15,000 technicians of every trade with at least 4 years.\n\n- "An **aircraft mechanic** is chosen; probability of ≥ 4 years" `= 3,000/6,000 = 0.5`.\n- "A **technician with ≥ 4 years** is chosen; probability of being an aircraft mechanic" `= 3,000/15,000 = 0.2`.\n\nPapers love to ask both back to back, with each answer planted among the other\'s choices.',
      },
    },
    {
      kind: 'table',
      caption: { th: 'เที่ยวบิน 500 เที่ยวของสนามบินแห่งหนึ่ง (ใช้กับตัวอย่างและแบบฝึกถัดไป)', en: '500 flights at one airport (used in the next example and check)' },
      head: ['', { th: 'เช้า', en: 'Morning' }, { th: 'บ่าย', en: 'Afternoon' }, { th: 'เย็น', en: 'Evening' }, { th: 'รวม', en: 'Total' }],
      rows: [
        [{ th: 'ล่าช้า', en: 'Delayed' }, '18', '32', '50', '100'],
        [{ th: 'ตรงเวลา', en: 'On time' }, '132', '168', '100', '400'],
        [{ th: 'รวม', en: 'Total' }, '150', '200', '150', '500'],
      ],
    },

    { kind: 'heading', text: { th: '6. ตารางไม่ครบ ร้อยละ และการคิดย้อนกลับ', en: '6. Incomplete tables, percentages and working backwards' } },
    {
      kind: 'text',
      body: {
        th: '- **ตารางไม่ครบ:** เติมช่องว่างจากความจริงที่ว่า **ทุกแถวและทุกคอลัมน์รวมได้ยอดรวม** เติมช่องที่ขาดแค่ตัวเดียวก่อน แล้วช่องอื่นจะตามมา\n- **ตารางร้อยละ:** หมวดที่หายไป = 100% − ผลรวมของหมวดอื่น\n- **รวมร้อยละจากหลายกลุ่ม (ร้อยละถ่วงน้ำหนัก):** แปลงเป็น **จำนวน** ก่อน `จำนวน = ร้อยละ × ขนาดกลุ่ม` แล้วรวม ÷ ทั้งหมด **ห้ามเอาร้อยละมาเฉลี่ยกันตรง ๆ** เพราะกลุ่มใหญ่ไม่เท่ากัน (8% ของ 300 กับ 4% ของ 700 รวมได้ `(24 + 28)/1,000 = 5.2%` ไม่ใช่ 6%)\n- **คำบอกอัตราส่วน:** "กลุ่มยาหายมากกว่ากลุ่มยาหลอก 2 เท่า" และ "ทุก 1 คนที่หาย มี 3 คนที่ไม่หาย" → สร้างช่องในตารางจากอัตราส่วนแล้วค่อยหาความน่าจะเป็น\n- **คิดย้อนกลับ:** โจทย์ให้ความน่าจะเป็นแล้วถามจำนวน → ตั้งตัวแปรให้ช่องที่ไม่รู้ เช่น `x/(x + 90) = 1/4` แล้วแก้สมการ (ได้ x = 30) อ่านให้ดีว่าโจทย์ถาม x หรือถามยอดรวม',
        en: '- **Incomplete tables:** fill the blanks using the fact that **every row and every column adds up to its total**. Start with a line that is missing only one number; the rest follow.\n- **Percent tables:** the missing category = 100% − the sum of the others.\n- **Combining percents from several groups (weighted percent):** turn them into **counts** first, `count = percent × group size`, then add and divide by the total. **Never average the percents directly**: the groups differ in size (8% of 300 and 4% of 700 give `(24 + 28)/1,000 = 5.2%`, not 6%).\n- **Ratio clues:** "twice as many were cured by the drug as by the placebo" and "for every 1 cured, 3 were not" → build the table cells from the ratios, then find the probability.\n- **Working backwards:** given a probability and asked for a count → let the unknown cell be x, e.g. `x/(x + 90) = 1/4`, and solve (x = 30). Check whether the question wants x or a total.',
      },
    },
    { kind: 'formula', label: { th: 'ร้อยละรวมของหลายกลุ่ม', en: 'Overall percent of several groups' }, expr: 'overall = (p₁n₁ + p₂n₂ + …) / (n₁ + n₂ + …)', vars: [{ sym: 'pₖ', meaning: { th: 'ร้อยละ (เป็นทศนิยม) ของกลุ่ม k', en: 'rate (as a decimal) in group k' } }, { sym: 'nₖ', meaning: { th: 'ขนาดของกลุ่ม k', en: 'size of group k' } }] },

    { kind: 'heading', text: { th: '7. หลายขั้นต่อกัน: แผนภาพต้นไม้', en: '7. Several steps in a row: tree diagrams' } },
    {
      kind: 'text',
      body: {
        th: 'เมื่อเหตุการณ์เกิดต่อกันหลายขั้น ให้ **คูณความน่าจะเป็นตามกิ่ง** แล้ว **บวกกิ่ง** ที่ตรงกับสิ่งที่โจทย์ถาม\n\n- **อิสระ (independent):** ผลขั้นแรกไม่เปลี่ยนโอกาสขั้นที่สอง เช่น ผ่านการตรวจสองด่านที่ไม่เกี่ยวกัน `P(ผ่านทั้งคู่) = 0.9 × 0.8 = 0.72` หรือหยิบแล้ว **ใส่คืน**\n- **ไม่ใส่คืน (without replacement):** ขั้นที่สองตัวส่วนลด 1 และตัวเศษอาจลด 1 แดง 3 น้ำเงิน 2 หยิบสองใบได้แดงทั้งคู่ `= 3/5 × 2/4 = 3/10` (ถ้าใส่คืนจะเป็น `3/5 × 3/5 = 9/25`)\n- **สีละใบ** มีสองกิ่ง (แดง→น้ำเงิน และ น้ำเงิน→แดง) ต้องบวกทั้งสอง\n- **อย่างน้อยหนึ่ง** = `1 − P(ไม่เกิดเลย)` เร็วกว่าบวกทุกกิ่ง\n- ผลรวมของทุกกิ่งปลายเท่ากับ 1 เสมอ ใช้ตรวจคำตอบได้',
        en: 'When events happen in stages, **multiply along each path** of the tree, then **add the paths** that match the question.\n\n- **Independent:** the first result does not change the second chance, e.g. passing two unrelated checks: `P(both) = 0.9 × 0.8 = 0.72`, or drawing **with replacement**.\n- **Without replacement:** at the second draw the denominator drops by 1, and the numerator may too. 3 red and 2 blue, draw two, both red `= 3/5 × 2/4 = 3/10` (with replacement it would be `3/5 × 3/5 = 9/25`).\n- **One of each** has two paths (red→blue and blue→red): add both.\n- **At least one** = `1 − P(none)`, faster than adding every path.\n- The end branches always add to 1, a handy check.',
      },
    },
    { kind: 'formula', label: { th: 'เหตุการณ์ต่อกัน', en: 'Events in sequence' }, expr: 'P(A and B) = P(A) × P(B)  (independent)      P(A then B) = P(A) × P(B | A)', vars: [{ sym: 'P(B | A)', meaning: { th: 'โอกาสของ B หลังจากที่ A เกิดแล้ว (เช่น หลังหยิบไปแล้วหนึ่งใบ)', en: 'the chance of B after A has happened (e.g. after one draw)' } }] },
    {
      kind: 'figure',
      id: 'mda-tree',
      params: { r: 3, b: 2 },
      caption: {
        th: 'สลับ "ใส่คืน / ไม่ใส่คืน" แล้วดูตัวเลขบนกิ่งที่สองเปลี่ยน เลือกเหตุการณ์ "สีละใบ" เพื่อเห็นว่าต้องบวกสองกิ่ง และ "แดงอย่างน้อย 1" ที่ได้ค่าเท่ากับ 1 − P(น้ำเงินทั้งคู่)',
        en: 'Switch between with and without replacement and watch the second-stage numbers change. Choose "one of each" to see two paths added, and "at least one red" to see it equal 1 − P(both blue).',
      },
    },

    {
      kind: 'example',
      q: {
        th: 'บนเที่ยวบินหนึ่ง ผู้โดยสารชั้นธุรกิจซื้อแพ็กเกจ Wi-Fi 6 คน ไม่ซื้อ 18 คน ชั้นประหยัดซื้อ 34 คน ไม่ซื้อ 142 คน ถ้าสุ่มผู้โดยสาร **ชั้นธุรกิจ** หนึ่งคน ความน่าจะเป็นที่เขาซื้อแพ็กเกจ Wi-Fi คือเท่าใด',
        en: 'On a flight, 6 business-class passengers bought the Wi-Fi package and 18 did not; in economy, 34 bought it and 142 did not. If a **business-class** passenger is chosen at random, what is the probability that the passenger bought the Wi-Fi package?',
      },
      choices: ['3/100', '3/20', '1/5', '1/4', NONE],
      answer: 3,
      steps: [
        { th: 'กลุ่มที่พิจารณา = ผู้โดยสารชั้นธุรกิจ `6 + 18 = 24` คน', en: 'Group under consideration = business class: `6 + 18 = 24` passengers.' },
        { th: 'กลุ่มเป้าหมาย = ชั้นธุรกิจที่ซื้อ Wi-Fi = 6 คน → `6/24 = 1/4` ตอบ D', en: 'Target = business class buying Wi-Fi = 6 → `6/24 = 1/4`. Answer D.' },
        { th: 'ตัวลวง: 3/100 = 6/200 (ใช้ทั้งลำ), 3/20 = 6/40 (ใช้ทุกคนที่ซื้อ Wi-Fi), 1/5 = 40/200 (ความน่าจะเป็นที่ผู้โดยสารคนใดก็ได้ซื้อ Wi-Fi)', en: 'Traps: 3/100 = 6/200 (the whole flight); 3/20 = 6/40 (everyone who bought Wi-Fi); 1/5 = 40/200 (any passenger buying Wi-Fi).' },
      ],
      calc: { got: () => 6 / (6 + 18), want: 0.25 },
    },
    {
      kind: 'example',
      q: {
        th: 'จากตารางเที่ยวบิน 500 เที่ยวด้านบน ถ้าสุ่มเที่ยวบินที่ **ล่าช้า** หนึ่งเที่ยว ความน่าจะเป็นที่เป็นเที่ยวบินช่วงเย็นคือเท่าใด',
        en: 'Using the table of 500 flights above, if a **delayed** flight is chosen at random, what is the probability that it was an evening flight?',
      },
      choices: ['1/10', '1/3', '1/2', '3/10', NONE],
      answer: 2,
      steps: [
        { th: '"สุ่มเที่ยวบินที่ล่าช้า" → ตัวส่วน = แถวล่าช้า = 100 เที่ยว', en: '"A delayed flight is chosen" → denominator = the Delayed row = 100 flights.' },
        { th: 'ในนั้นเป็นช่วงเย็น 50 เที่ยว → `P(เย็น | ล่าช้า) = 50/100 = 1/2` ตอบ C', en: '50 of them are evening flights → `P(evening | delayed) = 50/100 = 1/2`. Answer C.' },
        { th: 'เทียบกับคำถามกลับด้าน `P(ล่าช้า | เย็น) = 50/150 = 1/3` (ตัวเลือก B) ช่องเดียวกันแต่ตัวส่วนต่างกัน ส่วน 1/10 = 50/500 และ 3/10 = 150/500 คือใช้ทั้งหมดเป็นตัวส่วน', en: 'Compare the reverse, `P(delayed | evening) = 50/150 = 1/3` (choice B): same cell, different denominator. 1/10 = 50/500 and 3/10 = 150/500 use the grand total.' },
      ],
      calc: { got: () => 50 / 100, want: 0.5 },
    },
    {
      kind: 'example',
      q: {
        th: 'นักเรียนการบินสองรุ่นเลือกเครื่องฝึกแบบ A หรือ B รุ่นที่ 1: A 45 คน B 75 คน รุ่นที่ 2: เลือก B 84 คน ส่วนจำนวนที่เลือก A ไม่ทราบ ถ้าสุ่มนักเรียนรุ่นที่ 2 หนึ่งคน ความน่าจะเป็นที่เลือก A คือ 0.3 รุ่นที่ 2 มีนักเรียนทั้งหมดกี่คน',
        en: 'Cadets in two cohorts chose trainer type A or B. Cohort 1: A 45, B 75. Cohort 2: 84 chose B; the number choosing A is unknown. If a cohort-2 cadet is chosen at random, the probability of preferring A is 0.3. How many cadets are in cohort 2?',
      },
      choices: ['36', '120', '84', '280', NONE],
      answer: 1,
      steps: [
        { th: 'ให้รุ่นที่ 2 เลือก A = x คน ตัวส่วนคือทั้งรุ่น `x + 84`', en: 'Let x cohort-2 cadets choose A; the denominator is the whole cohort, `x + 84`.' },
        { th: '`x/(x + 84) = 0.3` ⇒ `x = 0.3x + 25.2` ⇒ `0.7x = 25.2` ⇒ `x = 36`', en: '`x/(x + 84) = 0.3` ⇒ `x = 0.3x + 25.2` ⇒ `0.7x = 25.2` ⇒ `x = 36`.' },
        { th: 'ทั้งรุ่น `36 + 84 = 120` คน ตอบ B (36 คือจำนวนที่เลือก A ไม่ใช่ทั้งรุ่น, 280 มาจาก `84/0.3` ซึ่งเข้าใจผิดว่า 84 คน คือ 30%)', en: 'Whole cohort `36 + 84 = 120`. Answer B. (36 is only those choosing A; 280 is `84/0.3`, wrongly treating the 84 as the 30%.)' },
      ],
      calc: { got: () => (0.3 * 84) / (1 - 0.3) + 84, want: 120, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: {
        th: 'ฝูงบิน A มีเครื่องบิน 40 ลำ ต้องเปลี่ยนชิ้นส่วนหนึ่ง 15% ฝูงบิน B มี 60 ลำ ต้องเปลี่ยน 5% ถ้าสุ่มเครื่องบินหนึ่งลำจากทั้งสองฝูง (100 ลำ) ความน่าจะเป็นที่ต้องเปลี่ยนชิ้นส่วนคือเท่าใด',
        en: 'Fleet A has 40 aircraft, 15% of which need a part replaced; fleet B has 60 aircraft, 5% of which need it. If one of the 100 aircraft is chosen at random, what is the probability that it needs the part?',
      },
      choices: ['10%', '11%', '20%', '9%', NONE],
      answer: 3,
      steps: [
        { th: 'แปลงเป็นจำนวนลำ: A `0.15 × 40 = 6` ลำ, B `0.05 × 60 = 3` ลำ', en: 'Turn into counts: A `0.15 × 40 = 6` aircraft, B `0.05 × 60 = 3` aircraft.' },
        { th: '`(6 + 3)/100 = 9%` ตอบ D', en: '`(6 + 3)/100 = 9%`. Answer D.' },
        { th: '10% คือเฉลี่ยร้อยละตรง ๆ (ผิดเพราะฝูง B ใหญ่กว่า), 11% คือสลับขนาดฝูง `0.15 × 60 + 0.05 × 40`, 20% คือบวกร้อยละ', en: '10% averages the percents (wrong: fleet B is bigger); 11% swaps the fleet sizes, `0.15 × 60 + 0.05 × 40`; 20% adds the percents.' },
      ],
      calc: { got: () => ((0.15 * 40 + 0.05 * 60) / 100) * 100, want: 9, tol: 1e-9 },
    },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q22',
      q: {
        th: 'กุญแจรหัสมี 3 วง แต่ละวงหมุนได้เลข 1–100 ถ้ารู้ว่ารหัสที่ถูกเป็นเลขเดียวกันทั้ง 3 วง (เช่น 12-12-12) โอกาสที่จะเปิดได้ในการลองครั้งเดียวคือเท่าใด',
        en: 'A lock has 3 wheels, each showing 1–100. If you know the code uses the same number on all three wheels (e.g. 12-12-12), what is the probability of opening it in one try?',
      },
      choices: ['0.01', '0.001', '0.0001', '0.00001', NONE],
      answer: 0,
      steps: [
        { th: 'รหัสที่เป็นไปได้ภายใต้เงื่อนไขนี้มีแค่ 1-1-1 ถึง 100-100-100 คือ 100 แบบ', en: 'Under that condition the possible codes are only 1-1-1 to 100-100-100: 100 options.' },
        { th: 'ลองครั้งเดียว `P = 1/100 = 0.01` ตอบ A', en: 'One try: `P = 1/100 = 0.01`. Answer A.' },
        { th: 'ระวัง: ถ้าโจทย์ถามว่า "หมุนสุ่มแล้วได้เลขเหมือนกันทั้ง 3 วง" จะเป็น `100/100³ = 0.0001` และถ้าไม่รู้อะไรเลย เปิดได้ในครั้งเดียว `1/100³ = 0.000001` โจทย์ที่จำมาไม่ชัดว่าแบบไหน ชุดฝึกใช้แบบแรก', en: 'Careful: if it asked "a random setting shows the same number on all three", it would be `100/100³ = 0.0001`; knowing nothing at all, one try opens it with `1/100³ = 0.000001`. The recalled wording is unclear; the practice sets use the first reading.' },
      ],
      calc: { got: () => 1 / 100, want: 0.01, tol: 1e-12 },
    },

    {
      kind: 'check',
      q: { th: 'ทอยลูกเต๋า 2 ลูก ความน่าจะเป็นที่ผลรวมเท่ากับ 7 คือเท่าใด', en: 'Two dice are rolled. What is the probability that the total is 7?' },
      choices: ['1/12', '1/9', '1/6', '7/36'],
      answer: 2,
      why: { th: 'ผลทั้งหมด `6 × 6 = 36` แบบ ผลรวม 7 มี (1,6), (2,5), (3,4), (4,3), (5,2), (6,1) = 6 แบบ → `6/36 = 1/6`', en: '`6 × 6 = 36` outcomes. A total of 7: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1), which is 6 → `6/36 = 1/6`.' },
      calc: { got: () => 6 / 36, want: 1 / 6, tol: 1e-12 },
    },
    {
      kind: 'check',
      q: { th: 'เที่ยวบินสองเที่ยวที่ไม่เกี่ยวข้องกัน แต่ละเที่ยวมีโอกาสล่าช้า 0.1 ความน่าจะเป็นที่ **อย่างน้อยหนึ่งเที่ยว** ล่าช้าคือเท่าใด', en: 'Two unrelated flights each have a 0.1 chance of delay. What is the probability that **at least one** is delayed?' },
      choices: ['0.01', '0.19', '0.2', '0.81'],
      answer: 1,
      why: { th: '`1 − P(ไม่ล่าช้าทั้งคู่) = 1 − 0.9 × 0.9 = 1 − 0.81 = 0.19` (0.2 คือบวก 0.1 + 0.1 ซึ่งนับกรณีล่าช้าทั้งคู่ซ้ำ, 0.01 คือล่าช้าทั้งคู่, 0.81 คือไม่ล่าช้าเลย)', en: '`1 − P(neither delayed) = 1 − 0.9 × 0.9 = 1 − 0.81 = 0.19`. (0.2 adds 0.1 + 0.1 and double-counts "both"; 0.01 is both delayed; 0.81 is neither.)' },
      calc: { got: () => 1 - 0.9 * 0.9, want: 0.19, tol: 1e-12 },
    },
    {
      kind: 'check',
      q: {
        th: 'ผลตรวจสุขภาพ 500 คน: คนที่มีภาวะนี้ตรวจเป็นบวก 46 คน ลบ 4 คน คนที่ไม่มีภาวะนี้ตรวจเป็นบวก 18 คน ลบ 432 คน ความน่าจะเป็นที่การตรวจให้ผลผิดคือเท่าใด',
        en: 'A screening of 500 people: among those with the condition, 46 tested positive and 4 negative; among those without it, 18 tested positive and 432 negative. What is the probability that the test gave an incorrect result?',
      },
      choices: ['0.8%', '3.6%', '4.4%', '12.8%'],
      answer: 2,
      why: { th: 'ผลผิด = ผลลบลวง 4 + ผลบวกลวง 18 = 22 → `22/500 = 4.4%` (0.8% นับแค่ผลลบลวง, 3.6% นับแค่ผลบวกลวง, 12.8% คือผลบวกทั้งหมด 64/500)', en: 'Wrong results = 4 false negatives + 18 false positives = 22 → `22/500 = 4.4%`. (0.8% counts only false negatives; 3.6% only false positives; 12.8% is all positives, 64/500.)' },
      calc: { got: () => ((4 + 18) / 500) * 100, want: 4.4, tol: 1e-9 },
    },
    {
      kind: 'check',
      q: { th: 'ถุงลูกเรือมีป้ายสีแดง 3 ใบ สีน้ำเงิน 2 ใบ หยิบ 2 ใบโดยไม่ใส่คืน ความน่าจะเป็นที่ได้แดงทั้งคู่คือเท่าใด', en: 'A crew bag holds 3 red and 2 blue tags. Two tags are drawn without replacement. What is the probability that both are red?' },
      choices: ['9/25', '3/10', '6/25', '1/2'],
      answer: 1,
      why: { th: '`3/5 × 2/4 = 6/20 = 3/10` ใบที่สองเหลือแดง 2 ใบจาก 4 ใบ (9/25 คือคิดแบบใส่คืน `3/5 × 3/5`)', en: '`3/5 × 2/4 = 6/20 = 3/10`: for the second tag, 2 red remain out of 4. (9/25 is with replacement, `3/5 × 3/5`.)' },
      calc: { got: () => (3 / 5) * (2 / 4), want: 0.3, tol: 1e-12 },
    },
    {
      kind: 'check',
      q: { th: 'จากตารางเที่ยวบิน 500 เที่ยว ถ้าสุ่มเที่ยวบินหนึ่งเที่ยว ความน่าจะเป็นที่เป็นเที่ยวบินช่วงเย็น **หรือ** ล่าช้าคือเท่าใด', en: 'Using the table of 500 flights, if one flight is chosen at random, what is the probability that it was an evening flight **or** delayed?' },
      choices: ['0.1', '0.3', '0.5', '0.4'],
      answer: 3,
      why: { th: '`(150 + 100 − 50)/500 = 200/500 = 0.4` ช่องเย็น-ล่าช้า 50 เที่ยวถูกนับทั้งในคอลัมน์และแถว ต้องลบออกหนึ่งครั้ง (0.5 คือนับซ้ำ, 0.1 คือ "และ", 0.3 คือเย็นอย่างเดียว)', en: '`(150 + 100 − 50)/500 = 200/500 = 0.4`. The 50 evening-delayed flights sit in both the column and the row, so subtract them once. (0.5 double-counts; 0.1 is "and"; 0.3 is evening only.)' },
      calc: { got: () => (150 + 100 - 50) / 500, want: 0.4, tol: 1e-12 },
    },
    {
      kind: 'check',
      q: { th: 'รหัสประกอบด้วยตัวอักษร 2 ตัว (A–Z) ตามด้วยตัวเลข 3 หลัก (0–9) ซ้ำได้ มีรหัสได้ทั้งหมดกี่แบบ', en: 'A code is 2 letters (A–Z) followed by 3 digits (0–9), repeats allowed. How many codes are possible?' },
      choices: ['676,000', '6,760', '1,757,600', '78,000'],
      answer: 0,
      why: { th: '`26 × 26 × 10 × 10 × 10 = 676 × 1,000 = 676,000` (1,757,600 คือตัวอักษร 3 ตัวกับตัวเลข 2 หลัก, 78,000 คือ `26 × 3 × 1,000` บวกแทนคูณ)', en: '`26 × 26 × 10 × 10 × 10 = 676 × 1,000 = 676,000`. (1,757,600 is 3 letters and 2 digits; 78,000 is `26 × 3 × 1,000`, treating the letters as 26 × 3.)' },
      calc: { got: () => 26 * 26 * 10 * 10 * 10, want: 676000 },
    },

    {
      kind: 'tip',
      body: {
        th: '**ก่อนคิดทุกข้อ ถามตัวเองว่า "สุ่มจากใคร"** วงกลมกลุ่มนั้นในตารางแล้วใช้ยอดรวมของกลุ่มนั้นเป็นตัวส่วน\n\n**กับดักที่เจอบ่อย**\n- ใช้ยอดรวมทั้งตารางทั้งที่โจทย์จำกัดกลุ่มแล้ว (หรือกลับกัน)\n- กลับด้านเงื่อนไข: `P(A | B) ≠ P(B | A)`\n- เฉลี่ยร้อยละของกลุ่มที่ขนาดไม่เท่ากัน → ต้องแปลงเป็นจำนวนก่อน\n- "หรือ" แล้วนับช่องที่ทับกันซ้ำ\n- ไม่ใส่คืนแต่ลืมลดตัวส่วน\n- คิดย้อนกลับได้ x แล้วตอบ x ทั้งที่โจทย์ถามยอดรวม\n\n**ทางลัด:** "อย่างน้อยหนึ่ง" ใช้ `1 − P(ไม่เกิดเลย)` และตารางไม่ครบให้เริ่มจากแถว/คอลัมน์ที่ขาดตัวเดียว',
        en: '**Before every table question, ask "chosen from whom?"** Circle that group in the table and use its total as the denominator.\n\n**Common traps**\n- Using the grand total when the question has narrowed the group (or the reverse).\n- Turning a condition around: `P(A | B) ≠ P(B | A)`.\n- Averaging percents of groups of different sizes → convert to counts first.\n- Counting the overlap twice in an "or" question.\n- Forgetting to shrink the denominator without replacement.\n- Solving for x when working backwards, then answering x when the question asked for a total.\n\n**Shortcuts:** "at least one" is `1 − P(none)`, and an incomplete table starts with the row or column missing only one number.',
      },
    },
    { kind: 'see', to: L('reading-data'), label: { th: 'อ่านตารางและกราฟให้ถูก', en: 'Reading tables and graphs' } },
    { kind: 'see', to: L('statistics'), label: { th: 'ต่อไป: ค่าเฉลี่ย มัธยฐาน และ SD', en: 'Next: mean, median and SD' } },
    { kind: 'see', to: L('percent-interest'), label: { th: 'ร้อยละ (ใช้กับตารางร้อยละ)', en: 'Percent (for percent tables)' } },
    { kind: 'see', to: L('statistics-2'), label: { th: 'ใช้สัดส่วนในตัวอย่างประมาณประชากร', en: 'Using a sample proportion to estimate a population' } },
  ],
  quiz: [
    {
      id: 'p1',
      q: { th: 'กล่องมีลูกบอลแดง 4 ลูก เขียว 5 ลูก เหลือง 11 ลูก สุ่มหยิบหนึ่งลูก ความน่าจะเป็นที่ได้สีเขียวคือเท่าใด', en: 'A box has 4 red, 5 green and 11 yellow balls. One ball is drawn at random. What is the probability that it is green?' },
      choices: ['1/20', '1/4', '1/3', '5/11'],
      answer: 1,
      explain: { th: '`5/(4 + 5 + 11) = 5/20 = 1/4` (1/3 คือ เขียว : ไม่เขียว = 5 : 15 ซึ่งเป็นอัตราต่อรอง, 5/11 คือ เขียว/เหลือง, 1/20 คือโอกาสได้ลูกใดลูกหนึ่งที่ระบุ)', en: '`5/(4 + 5 + 11) = 5/20 = 1/4`. (1/3 is green : not green = 5 : 15, the odds; 5/11 is green/yellow; 1/20 is one particular ball.)' },
      lesson: L('probability'),
      calc: { got: () => 5 / (4 + 5 + 11), want: 0.25 },
    },
    {
      id: 'p2',
      q: {
        th: 'เที่ยวบิน A320 ตรงเวลา 84 เที่ยว ล่าช้า 16 เที่ยว เที่ยวบิน B737 ตรงเวลา 63 เที่ยว ล่าช้า 37 เที่ยว ถ้าสุ่มเที่ยวบิน **B737** หนึ่งเที่ยว ความน่าจะเป็นที่ล่าช้าคือเท่าใด',
        en: 'A320 flights: 84 on time, 16 late. B737 flights: 63 on time, 37 late. If a **B737** flight is chosen at random, what is the probability that it was late?',
      },
      choices: ['0.16', '0.265', '0.37', '0.698'],
      answer: 2,
      explain: { th: 'ตัวส่วน = B737 ทั้งหมด `63 + 37 = 100` → `37/100 = 0.37` (0.265 = 53/200 ล่าช้าทั้งหมด, 0.698 = 37/53 กลับด้านเงื่อนไข, 0.16 คืออัตราล่าช้าของ A320)', en: 'Denominator = all B737 flights, `63 + 37 = 100` → `37/100 = 0.37`. (0.265 = 53/200, all late flights; 0.698 = 37/53, the reversed condition; 0.16 is the A320 late rate.)' },
      lesson: L('probability'),
      calc: { got: () => 37 / (63 + 37), want: 0.37 },
    },
    {
      id: 'p3',
      q: { th: 'จากข้อมูลข้อที่แล้ว ถ้าสุ่มเที่ยวบินที่ **ล่าช้า** หนึ่งเที่ยว ความน่าจะเป็นที่เป็น B737 คือเท่าใด (ปัดทศนิยม 3 ตำแหน่ง)', en: 'Using the same data, if a **late** flight is chosen at random, what is the probability that it was a B737 (to 3 decimal places)?' },
      choices: ['0.698', '0.37', '0.185', '0.302'],
      answer: 0,
      explain: { th: 'ตัวส่วน = เที่ยวบินล่าช้าทั้งหมด `16 + 37 = 53` → `37/53 ≈ 0.698` (0.37 คือคำตอบข้อที่แล้ว, 0.185 = 37/200, 0.302 = 16/53 คือส่วนของ A320)', en: 'Denominator = all late flights, `16 + 37 = 53` → `37/53 ≈ 0.698`. (0.37 is the previous answer; 0.185 = 37/200; 0.302 = 16/53, the A320 share.)' },
      lesson: L('probability'),
      calc: { got: () => Math.round((37 / 53) * 1000) / 1000, want: 0.698 },
    },
    {
      id: 'p4',
      q: { th: 'ตารางร้อยละแบบเครื่องบินที่นักบินชอบ: Airbus 35%, Boeing 30%, Embraer 12%, ATR 8%, อื่น ๆ (ไม่ได้ระบุ) ถ้าสุ่มนักบินหนึ่งคน ความน่าจะเป็นที่ชอบ Embraer หรือ "อื่น ๆ" คือเท่าใด', en: 'An incomplete percent table of pilots\' favourite makers: Airbus 35%, Boeing 30%, Embraer 12%, ATR 8%, other (blank). If a pilot is chosen at random, what is the probability that the favourite is Embraer or "other"?' },
      choices: ['12%', '15%', '85%', '27%'],
      answer: 3,
      explain: { th: 'อื่น ๆ `= 100 − (35 + 30 + 12 + 8) = 15%` → Embraer หรืออื่น ๆ `= 12 + 15 = 27%` (85% คือผลรวมของหมวดที่ระบุ, 15% คืออื่น ๆ อย่างเดียว)', en: 'Other `= 100 − (35 + 30 + 12 + 8) = 15%` → Embraer or other `= 12 + 15 = 27%`. (85% is the sum of the listed makers; 15% is "other" alone.)' },
      lesson: L('probability'),
      calc: { got: () => 12 + (100 - (35 + 30 + 12 + 8)), want: 27 },
    },
    {
      id: 'p5',
      q: {
        th: 'ตารางยอดขายบนเครื่อง 3 เที่ยวบิน (ไม่ครบ): เที่ยว 1 ขนม 40 กล่อง เครื่องดื่ม ? รวม 100 / เที่ยว 2 ขนม ? เครื่องดื่ม 75 รวม 120 / เที่ยว 3 ขนม 30 เครื่องดื่ม 50 รวม 80 ขนมที่ขายบนเที่ยว 2 คิดเป็นเศษเท่าไรของขนมที่ขายทั้งหมด',
        en: 'An incomplete table of on-board sales on 3 flights: flight 1 snacks 40, drinks ?, total 100; flight 2 snacks ?, drinks 75, total 120; flight 3 snacks 30, drinks 50, total 80. Flight 2 accounted for what fraction of all snacks sold?',
      },
      choices: ['9/23', '3/8', '3/20', '1/3'],
      answer: 0,
      explain: { th: 'ขนมเที่ยว 2 `= 120 − 75 = 45` ขนมทั้งหมด `= 40 + 45 + 30 = 115` → `45/115 = 9/23` (3/8 = 45/120 ใช้ยอดเที่ยว 2, 3/20 = 45/300 ใช้ยอดทั้งหมด, 1/3 คือคิดว่าสามเที่ยวเท่ากัน)', en: 'Flight 2 snacks `= 120 − 75 = 45`; all snacks `= 40 + 45 + 30 = 115` → `45/115 = 9/23`. (3/8 = 45/120 uses flight 2\'s total; 3/20 = 45/300 the grand total; 1/3 assumes the flights are equal.)' },
      lesson: L('probability'),
      calc: { got: () => (120 - 75) / (40 + (120 - 75) + 30), want: 9 / 23, tol: 1e-12 },
    },
    {
      id: 'p6',
      q: { th: 'จำนวนเที่ยวบินที่ล่าช้าต่อเที่ยวบินทั้งหมดของเครื่องบิน 4 แบบ: P 18 จาก 120, Q 22 จาก 160, R 15 จาก 90, S 30 จาก 220 ถ้าสุ่มเที่ยวบินของแบบใดแบบหนึ่ง แบบใดมีโอกาสได้เที่ยวบินล่าช้ามากที่สุด', en: 'Delayed flights out of all flights for four aircraft types: P 18 of 120, Q 22 of 160, R 15 of 90, S 30 of 220. Choosing a flight of one type at random, which type gives the highest probability of a delayed flight?' },
      choices: ['P', 'Q', 'R', 'S'],
      answer: 2,
      explain: { th: 'P `0.150`, Q `0.1375`, R `15/90 ≈ 0.167`, S `≈ 0.136` → R (S มีจำนวนล่าช้ามากที่สุด 30 เที่ยว แต่สัดส่วนน้อย)', en: 'P `0.150`, Q `0.1375`, R `15/90 ≈ 0.167`, S `≈ 0.136` → R. (S has the most delays, 30, but the smallest share.)' },
      lesson: L('probability'),
    },
    {
      id: 'p7',
      q: { th: 'โรงเรียน A นักเรียน 60 จาก 240 คนบินเดี่ยวได้ก่อน 15 ชั่วโมง โรงเรียน B 45 จาก 300 คน ความน่าจะเป็นของโรงเรียน A มากกว่าโรงเรียน B เท่าใด', en: 'At school A, 60 of 240 students soloed before 15 hours; at school B, 45 of 300. How much greater is the probability at school A than at school B?' },
      choices: ['0.05', '0.10', '0.15', '0.25'],
      answer: 1,
      explain: { th: '`60/240 − 45/300 = 0.25 − 0.15 = 0.10` (0.05 คือ `(60 − 45)/300` ลบจำนวนก่อนหาร ซึ่งใช้ตัวส่วนผิด)', en: '`60/240 − 45/300 = 0.25 − 0.15 = 0.10`. (0.05 is `(60 − 45)/300`, subtracting counts first, with the wrong denominators.)' },
      lesson: L('probability'),
      calc: { got: () => 60 / 240 - 45 / 300, want: 0.1, tol: 1e-12 },
    },
    {
      id: 'p8',
      q: {
        th: 'เครื่องสแกนกระเป๋า 1,000 ใบ: กระเป๋าที่มีของต้องห้าม ถูกแจ้งเตือน 57 ใบ ไม่ถูกแจ้งเตือน 3 ใบ กระเป๋าที่ไม่มี ถูกแจ้งเตือน 40 ใบ ไม่ถูกแจ้งเตือน 900 ใบ ความน่าจะเป็นที่เครื่องให้ผลผิดคือเท่าใด',
        en: 'A bag scanner checked 1,000 bags. Bags with a banned item: 57 flagged, 3 not flagged. Bags without: 40 flagged, 900 not flagged. What is the probability that the scanner gave a wrong result?',
      },
      choices: ['0.3%', '4.0%', '9.7%', '4.3%'],
      answer: 3,
      explain: { th: 'ผลผิด = มีแต่ไม่แจ้ง 3 + ไม่มีแต่แจ้ง 40 = 43 → `43/1,000 = 4.3%` (0.3% และ 4.0% นับแค่แบบเดียว, 9.7% คือแจ้งเตือนทั้งหมด 97 ใบ)', en: 'Wrong = 3 missed + 40 false alarms = 43 → `43/1,000 = 4.3%`. (0.3% and 4.0% count only one kind; 9.7% is all 97 flagged bags.)' },
      lesson: L('probability'),
      calc: { got: () => ((3 + 40) / 1000) * 100, want: 4.3, tol: 1e-9 },
    },
    {
      id: 'p9',
      q: { th: 'เที่ยวบินช่วงเช้า 300 เที่ยว ล่าช้า 6% เที่ยวบินช่วงเย็น 200 เที่ยว ล่าช้า 15% สัดส่วนของเที่ยวบินทั้งหมดที่ล่าช้าคือเท่าใด', en: 'Of 300 morning flights, 6% were delayed; of 200 evening flights, 15% were delayed. What proportion of all the flights were delayed?' },
      choices: ['0.096', '0.105', '0.114', '0.21'],
      answer: 0,
      explain: { th: '`(0.06 × 300 + 0.15 × 200)/500 = (18 + 30)/500 = 0.096` (0.105 คือเฉลี่ยร้อยละ, 0.114 คือสลับจำนวนเที่ยวบิน, 0.21 คือบวกร้อยละ)', en: '`(0.06 × 300 + 0.15 × 200)/500 = (18 + 30)/500 = 0.096`. (0.105 averages the percents; 0.114 swaps the flight counts; 0.21 adds the percents.)' },
      lesson: L('probability'),
      calc: { got: () => (0.06 * 300 + 0.15 * 200) / 500, want: 0.096, tol: 1e-12 },
    },
    {
      id: 'p10',
      q: { th: 'ในการสอบเครื่องฝึกบิน รุ่น B สอบไม่ผ่าน 24 คน ถ้าสุ่มนักเรียนรุ่น B หนึ่งคน ความน่าจะเป็นที่สอบผ่านคือ 5/8 รุ่น B มีนักเรียนทั้งหมดกี่คน', en: 'In a simulator check, 24 cohort-B cadets failed. If a cohort-B cadet is chosen at random, the probability of having passed is 5/8. How many cadets are in cohort B?' },
      choices: ['24', '40', '64', '15'],
      answer: 2,
      explain: { th: 'ผ่าน x คน: `x/(x + 24) = 5/8` ⇒ `8x = 5x + 120` ⇒ `x = 40` ทั้งรุ่น `40 + 24 = 64` (40 คือจำนวนที่ผ่าน, 15 คือ 5/8 ของ 24)', en: 'x passed: `x/(x + 24) = 5/8` ⇒ `8x = 5x + 120` ⇒ `x = 40`; whole cohort `40 + 24 = 64`. (40 is only those who passed; 15 is 5/8 of 24.)' },
      lesson: L('probability'),
      calc: { got: () => (5 * 24) / (8 - 5) + 24, want: 64 },
    },
    {
      id: 'p11',
      q: {
        th: 'ทดลองสายรัดข้อมือกันเมาเครื่องบินแบบใหม่เทียบกับสายรัดหลอก (placebo) สายรัดใหม่: ไม่มีอาการ 96 คน มีอาการ 24 คน จำนวนคนที่ไม่มีอาการเมื่อใช้สายรัดใหม่มากกว่าเมื่อใช้สายรัดหลอก 4 เท่า และในกลุ่มสายรัดหลอก ทุก 3 คนที่ไม่มีอาการ มี 5 คนที่มีอาการ ถ้าผู้โดยสารได้สายรัดหลอก ความน่าจะเป็นที่จะไม่มีอาการคือเท่าใด',
        en: 'A trial compared a new anti-airsickness wristband with a placebo band. New band: 96 symptom-free, 24 with symptoms. Four times as many passengers were symptom-free with the new band as with the placebo band, and with the placebo band, for every 3 symptom-free passengers, 5 had symptoms. If a passenger gets the placebo band, what is the probability of being symptom-free?',
      },
      choices: ['3/5', '3/8', '1/4', '1/5'],
      answer: 1,
      explain: { th: 'สายรัดหลอกไม่มีอาการ `96 ÷ 4 = 24` คน มีอาการ `24 × 5/3 = 40` คน → `24/(24 + 40) = 24/64 = 3/8` (3/5 คืออัตราส่วนไม่มีอาการ : มีอาการ, 1/4 = 24/96, 1/5 = 24/120 ใช้ยอดของสายรัดใหม่เป็นตัวส่วน)', en: 'Placebo band symptom-free `96 ÷ 4 = 24`; with symptoms `24 × 5/3 = 40` → `24/(24 + 40) = 24/64 = 3/8`. (3/5 is the symptom-free : symptoms ratio; 1/4 = 24/96; 1/5 = 24/120 uses the new band\'s total.)' },
      lesson: L('probability'),
      calc: {
        got: () => {
          const free = 96 / 4;
          const sick = (free * 5) / 3;
          return free / (free + sick);
        },
        want: 3 / 8,
        tol: 1e-12,
      },
    },
    {
      id: 'p12',
      q: { th: 'นักบินต้องผ่านการตรวจสองด่านที่เป็นอิสระต่อกัน โอกาสผ่านด่านแรก 0.9 ด่านที่สอง 0.8 ความน่าจะเป็นที่ผ่านทั้งสองด่านคือเท่าใด', en: 'A pilot must pass two independent checks. The chance of passing the first is 0.9 and the second 0.8. What is the probability of passing both?' },
      choices: ['0.02', '0.85', '0.98', '0.72'],
      answer: 3,
      explain: { th: 'อิสระ → คูณ: `0.9 × 0.8 = 0.72` (0.85 คือเฉลี่ย, 0.98 คือผ่านอย่างน้อยหนึ่งด่าน `1 − 0.1 × 0.2`, 0.02 คือตกทั้งสองด่าน)', en: 'Independent → multiply: `0.9 × 0.8 = 0.72`. (0.85 is the average; 0.98 is passing at least one, `1 − 0.1 × 0.2`; 0.02 is failing both.)' },
      lesson: L('probability'),
      calc: { got: () => 0.9 * 0.8, want: 0.72, tol: 1e-12 },
    },
    {
      id: 'p13',
      q: { th: 'สุ่มเลือก 2 คนจากกัปตัน 5 คนและนักบินผู้ช่วย 3 คน (ไม่ซ้ำคน) ความน่าจะเป็นที่ได้นักบินผู้ช่วยทั้งสองคนคือเท่าใด', en: 'Two people are chosen at random from 5 captains and 3 first officers (no one chosen twice). What is the probability that both are first officers?' },
      choices: ['9/64', '3/8', '3/28', '5/14'],
      answer: 2,
      explain: { th: '`3/8 × 2/7 = 6/56 = 3/28` (9/64 คือคิดแบบใส่คืน, 3/8 คือเลือกแค่คนเดียว, 5/14 คือโอกาสได้กัปตันทั้งคู่ `5/8 × 4/7`)', en: '`3/8 × 2/7 = 6/56 = 3/28`. (9/64 is with replacement; 3/8 is one pick only; 5/14 is both captains, `5/8 × 4/7`.)' },
      lesson: L('probability'),
      calc: { got: () => (3 / 8) * (2 / 7), want: 3 / 28, tol: 1e-12 },
    },
    {
      id: 'p14',
      q: { th: 'สร้างรหัส 3 หลักจากเลข 1–9 โดยห้ามใช้เลขซ้ำ ได้ทั้งหมดกี่รหัส', en: 'How many 3-digit codes can be made from the digits 1–9 if no digit may repeat?' },
      choices: ['504', '729', '84', '27'],
      answer: 0,
      explain: { th: '`9 × 8 × 7 = 504` (729 = 9³ คือยอมให้ซ้ำ, 84 คือไม่สนลำดับ, 27 = 9 × 3)', en: '`9 × 8 × 7 = 504`. (729 = 9³ allows repeats; 84 ignores order; 27 = 9 × 3.)' },
      lesson: L('probability'),
      calc: { got: () => 9 * 8 * 7, want: 504 },
    },
    {
      id: 'p15',
      q: {
        th: 'ลูกเรือที่ประจำฐานภูเก็ต 60 คน พูดได้ 1 ภาษา 9 คน, 2 ภาษา 21 คน, 3 ภาษา 18 คน และ 4 ภาษาขึ้นไป 12 คน ถ้าสุ่มลูกเรือฐานภูเก็ตหนึ่งคน ความน่าจะเป็นที่เขาพูดได้ **ไม่เกิน 2 ภาษา** คือเท่าใด',
        en: 'Of 60 cabin crew based in Phuket, 9 speak 1 language, 21 speak 2, 18 speak 3 and 12 speak 4 or more. If a Phuket-based crew member is chosen at random, what is the probability that the person speaks **no more than 2** languages?',
      },
      choices: ['3/20', '7/20', '17/20', '1/2'],
      answer: 3,
      explain: { th: '"ไม่เกิน 2" = 1 หรือ 2 ภาษา: `(9 + 21)/60 = 30/60 = 1/2` (3/20 = 9/60 นับแค่ 1 ภาษา, 7/20 = 21/60 นับแค่ 2 ภาษาพอดี, 17/20 = 51/60 คือ "อย่างน้อย 2 ภาษา")', en: '"No more than 2" = 1 or 2 languages: `(9 + 21)/60 = 30/60 = 1/2`. (3/20 = 9/60 counts only 1 language; 7/20 = 21/60 only exactly 2; 17/20 = 51/60 is "at least 2".)' },
      lesson: L('probability'),
      calc: { got: () => (9 + 21) / (9 + 21 + 18 + 12), want: 0.5 },
    },
  ],
};

// ── Ch. 25 · Statistics I ──────────────────────────────────────────────────

const statistics: Lesson = {
  id: 'statistics',
  title: { th: 'สถิติ 1: ค่ากลางและการกระจาย (Statistics I)', en: 'Statistics I: centre and spread' },
  summary: {
    th: 'ค่าเฉลี่ย มัธยฐาน ฐานนิยม พิสัย และส่วนเบี่ยงเบนมาตรฐาน การอ่านค่าจากตารางความถี่ ฮิสโทแกรม และแผนภาพจุด ผลของค่าผิดปกติ และโจทย์ค่าเฉลี่ยที่ต้องคิดเป็น "ผลรวม" (รวมข้อสอบจริงปี 2025)',
    en: 'Mean, median, mode, range and standard deviation; reading them from frequency tables, histograms and dot plots; what outliers do; and average word problems solved through totals (with real 2025 exam items).',
  },
  minutes: 28,
  weight: { th: 'ข้อสอบ 2025: ข้อ 7, 20, 21', en: '2025 paper: Q7, Q20, Q21' },
  group: MATH.data,
  ref: PANDA(25),
  covers: ['P25:mean-median-and-mode', 'P25:range-and-standard-deviation', 'P25:histograms-and-dot-plots', 'P25:word-problems-involving-averages'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Mean / average (arithmetic mean)', th: 'ค่าเฉลี่ยเลขคณิต' },
        { en: 'Median', th: 'มัธยฐาน (ค่าตรงกลางเมื่อเรียงแล้ว)' },
        { en: 'Mode', th: 'ฐานนิยม (ค่าที่ซ้ำมากที่สุด)' },
        { en: 'Range', th: 'พิสัย (มากสุด − น้อยสุด)' },
        { en: 'Standard deviation (SD)', th: 'ส่วนเบี่ยงเบนมาตรฐาน (ข้อมูลกระจายห่างจากค่าเฉลี่ยแค่ไหน)' },
        { en: 'Outlier', th: 'ค่าผิดปกติ (ค่าที่อยู่ห่างจากข้อมูลส่วนใหญ่มาก)' },
        { en: 'Frequency / frequency table', th: 'ความถี่ / ตารางแจกแจงความถี่' },
        { en: 'Histogram', th: 'ฮิสโทแกรม (กราฟแท่งของความถี่ แท่งติดกัน)' },
        { en: 'Dot plot', th: 'แผนภาพจุด (1 จุด = ข้อมูล 1 ค่า)' },
        { en: 'Data set / data point', th: 'ชุดข้อมูล / ข้อมูลหนึ่งค่า' },
        { en: 'Spread / variability', th: 'การกระจาย / ความแปรปรวน' },
        { en: 'Order of operations (PEMDAS / BODMAS)', th: 'ลำดับการคำนวณ: วงเล็บ ยกกำลัง คูณหาร บวกลบ' },
      ],
    },

    { kind: 'heading', text: { th: '1. ค่าเฉลี่ย มัธยฐาน ฐานนิยม (Mean, median, and mode)', en: '1. Mean, median, and mode' } },
    {
      kind: 'text',
      body: {
        th: 'สามค่านี้ตอบคำถามเดียวกันว่า "ข้อมูลส่วนใหญ่อยู่แถวไหน" แต่วัดคนละแบบ\n\n- **ค่าเฉลี่ย (mean):** บวกทุกค่าแล้วหารด้วยจำนวนข้อมูล เช่น 4, 8, 3, 3, 7 → `25/5 = 5` นึกภาพเป็น **จุดสมดุลของไม้กระดก** ทุกค่ามีผล ค่าที่ห่างมากดึงค่าเฉลี่ยได้แรง\n- **มัธยฐาน (median):** **เรียงจากน้อยไปมากก่อน** แล้วเอาตัวตรงกลาง 3, 3, **4**, 7, 8 → 4 ถ้าจำนวนข้อมูลเป็นเลขคู่ ไม่มีตัวกลางตัวเดียว ให้ **เฉลี่ยสองตัวกลาง**: 3, 3, **4, 7**, 8, 9 → `(4 + 7)/2 = 5.5`\n- **ตำแหน่งของมัธยฐาน:** ข้อมูล n ตัว (เรียงแล้ว) ถ้า n คี่ อยู่ตำแหน่ง `(n + 1)/2` ถ้า n คู่ คือค่าเฉลี่ยของตำแหน่ง `n/2` กับ `n/2 + 1` เช่น 101 ตัว → ตัวที่ 51; 100 ตัว → ตัวที่ 50 กับ 51 (วิธีจำของหนังสือ: เอา n หาร 2 ถ้าได้เศษให้ปัดขึ้นเป็นตำแหน่งนั้น ถ้าลงตัวให้ใช้ตำแหน่งนั้นกับตัวถัดไป ลองกับ 3 ตัวและ 4 ตัวเพื่อเช็กความจำ)\n- **ฐานนิยม (mode):** ค่าที่ปรากฏบ่อยที่สุด มีได้มากกว่าหนึ่งค่า หรือไม่มีเลยถ้าทุกค่าซ้ำเท่ากัน\n\n**มัธยฐานแปลว่า:** อย่างน้อยครึ่งหนึ่งของข้อมูล **≥ มัธยฐาน** และอย่างน้อยครึ่งหนึ่ง **≤ มัธยฐาน** แต่มัธยฐานไม่ได้บอกผลรวม ค่าสูงสุด หรือค่าต่ำสุด\n\nเวลาคำนวณค่าเฉลี่ยยาว ๆ ต้องทำตาม **ลำดับการคำนวณ**: คูณ/หารก่อน บวก/ลบทีหลัง และหารด้วยจำนวนหลังจากรวมเสร็จ',
        en: 'All three answer "where is most of the data?", each in its own way.\n\n- **Mean:** add every value and divide by how many there are, e.g. 4, 8, 3, 3, 7 → `25/5 = 5`. Picture it as **the balance point of a seesaw**: every value counts, and a far-away value pulls the mean hard.\n- **Median:** **sort first**, then take the middle value: 3, 3, **4**, 7, 8 → 4. With an even count there is no single middle, so **average the two middle values**: 3, 3, **4, 7**, 8, 9 → `(4 + 7)/2 = 5.5`.\n- **Where the median sits:** for n sorted values, if n is odd it is position `(n + 1)/2`; if n is even it is the average of positions `n/2` and `n/2 + 1`. So 101 values → the 51st; 100 values → the 50th and 51st. (The book\'s memory trick: halve n; if you get a fraction, round up and that is the position; if it is whole, use that position and the next. Test it on 3 and 4 values to be sure.)\n- **Mode:** the value that appears most often. There can be more than one, or none if every value appears equally often.\n\n**What the median means:** at least half the values are **≥ the median** and at least half are **≤ it**. It says nothing about the total, the maximum or the minimum.\n\nIn a long mean calculation follow the **order of operations**: multiply/divide before add/subtract, and divide by the count only after the total is complete.',
      },
    },
    { kind: 'formula', label: { th: 'ค่าเฉลี่ย', en: 'Mean' }, expr: 'x̄ = (x₁ + x₂ + … + xₙ) / n = Σx / n', vars: [{ sym: 'n', meaning: { th: 'จำนวนข้อมูล', en: 'number of values' } }, { sym: 'Σx', meaning: { th: 'ผลรวมของทุกค่า', en: 'sum of all values' } }] },
    { kind: 'formula', label: { th: 'ตำแหน่งของมัธยฐาน (เรียงแล้ว)', en: 'Position of the median (sorted)' }, expr: 'n {odd}: position (n + 1)/2      n even: average of positions n/2 and n/2 + 1' },

    { kind: 'heading', text: { th: '2. พิสัยและส่วนเบี่ยงเบนมาตรฐาน (Range and standard deviation)', en: '2. Range and standard deviation' } },
    {
      kind: 'text',
      body: {
        th: 'ค่ากลางบอกว่าข้อมูลอยู่ตรงไหน ค่าการกระจายบอกว่าข้อมูล **ห่างกันแค่ไหน**\n\n- **พิสัย (range)** `= มากสุด − น้อยสุด` คิดง่ายแต่ใช้แค่สองค่า ค่าผิดปกติตัวเดียวเปลี่ยนพิสัยได้มาก พิสัย 5 ชั่วโมงบอกแค่ว่าตัวมากสุดกับน้อยสุดห่างกัน 5 ชั่วโมง (อาจเป็น 2 กับ 7 หรือ 30 กับ 35) ไม่ได้บอกค่าเฉลี่ยหรือมัธยฐาน\n- **ส่วนเบี่ยงเบนมาตรฐาน (SD)** คือ "ระยะห่างโดยทั่วไป" ของข้อมูลจากค่าเฉลี่ย **ข้อมูลเกาะกลุ่มใกล้ค่าเฉลี่ย → SD เล็ก** ข้อมูลกระจายห่างค่าเฉลี่ย → SD ใหญ่ เช่น 1, 1, 1, 6, 8, 9 กระจายกว่า 5, 5, 5, 6, 6, 7 จึงมี SD มากกว่า\n- ข้อสอบ **ไม่ให้คำนวณ SD** ให้ **เปรียบเทียบ** เท่านั้น ดูว่าชุดไหนอยู่ห่างค่าเฉลี่ยมากกว่า (สูตรด้านล่างมีไว้ให้เข้าใจว่า SD มาจากระยะห่างจากค่าเฉลี่ยยกกำลังสอง)\n- **SD มีสองแบบ:** ของประชากร `σ` หารด้วย n และของตัวอย่าง `s` หารด้วย n − 1 (ได้ค่าใหญ่กว่าเล็กน้อย) ตัวเลข SD ที่หนังสือหรือเครื่องคิดเลขบอกมักเป็นแบบตัวอย่าง เช่น 2, 2, 2, 5, 6, 7 มีค่าเฉลี่ย 4 ผลรวมระยะห่างยกกำลังสอง 26 ได้ `s = √(26/5) ≈ 2.28` แต่ `σ = √(26/6) ≈ 2.08` ถ้าแค่เปรียบเทียบว่าชุดไหนกระจายกว่า ใช้แบบไหนก็ได้คำตอบเดียวกัน (แผนภาพจุดด้านล่างแสดง σ)\n- **ตัดค่าที่ห่างค่าเฉลี่ยที่สุด** ออก → SD ลดมากที่สุด ส่วนการตัดค่าที่ใกล้ค่าเฉลี่ยออกแทบไม่ลด (หรือทำให้ SD เพิ่มเล็กน้อย)\n- **บวกค่าคงที่ c ทุกตัว:** ค่าเฉลี่ย มัธยฐาน ฐานนิยม **เพิ่ม c** แต่พิสัยและ SD **ไม่เปลี่ยน** (ทั้งกลุ่มเลื่อนไปพร้อมกัน ระยะห่างเท่าเดิม)\n- **คูณ k ทุกตัว:** ทุกค่าข้างต้นคูณ k (พิสัยและ SD คูณ |k|)\n- ตารางความถี่สองตารางที่ **ความถี่เหมือนกัน** แต่ค่าห่างกันต่างกัน (61, 62, 63, 64 นาที vs 40, 55, 70, 85 นาที) ชุดที่ค่าอยู่ชิดกันมี SD เล็กกว่า',
        en: 'A centre says where the data is; a spread says **how far apart** it is.\n\n- **Range** `= maximum − minimum`. Easy, but it uses only two values, so a single outlier can change it a lot. A range of 5 hours only says the largest and smallest differ by 5 hours (2 vs 7, or 30 vs 35); it says nothing about the mean or median.\n- **Standard deviation (SD)** is the "typical distance" of the values from the mean. **Values clustered near the mean → small SD**; values spread far from it → large SD. So 1, 1, 1, 6, 8, 9 is more spread out than 5, 5, 5, 6, 6, 7 and has the larger SD.\n- Papers **never ask you to calculate an SD**, only to **compare**: which set sits farther from its mean? (The formula below is there so you see SD is built from squared distances from the mean.)\n- **Two kinds of SD:** the population SD `σ` divides by n; the sample SD `s` divides by n − 1 (slightly larger). SDs quoted by books and calculators are usually sample SDs: 2, 2, 2, 5, 6, 7 has mean 4 and squared distances adding to 26, so `s = √(26/5) ≈ 2.28` while `σ = √(26/6) ≈ 2.08`. When you only compare which set is more spread out, either kind gives the same answer. (The dot plot below shows σ.)\n- **Removing the values farthest from the mean** lowers the SD the most; removing values near the mean hardly lowers it (it can even raise it slightly).\n- **Add a constant c to every value:** the mean, median and mode **go up by c**, but the range and SD **do not change** (the whole set slides together; the gaps stay the same).\n- **Multiply every value by k:** all of the above are multiplied by k (range and SD by |k|).\n- Two frequency tables with **the same frequencies** but different spacing (61, 62, 63, 64 min vs 40, 55, 70, 85 min): the set whose values sit closer together has the smaller SD.',
      },
    },
    { kind: 'formula', label: { th: 'พิสัย', en: 'Range' }, expr: 'range = maximum − minimum' },
    {
      kind: 'formula',
      label: { th: 'ส่วนเบี่ยงเบนมาตรฐาน (ไว้เข้าใจ ไม่ต้องคำนวณในข้อสอบ)', en: 'Standard deviation (to understand; not calculated on the paper)' },
      expr: 'σ = √( Σ(x − x̄)² / n )      sample SD: s = √( Σ(x − x̄)² / (n − 1) )',
      vars: [
        { sym: 'x − x̄', meaning: { th: 'ระยะห่างของแต่ละค่าจากค่าเฉลี่ย', en: 'each value\'s distance from the mean' } },
        { sym: 'n − 1', meaning: { th: 'ใช้เมื่อเป็นข้อมูลตัวอย่าง (ค่าจะใหญ่กว่า σ เล็กน้อย)', en: 'used for a sample (slightly larger than σ)' } },
      ],
    },
    { kind: 'formula', label: { th: 'บวกหรือคูณทุกค่า', en: 'Adding to or multiplying every value' }, expr: 'x + c: mean, median, mode + c; range, SD unchanged      k·x: all × k (range, SD × |k|)' },

    { kind: 'heading', text: { th: '3. ฮิสโทแกรม แผนภาพจุด และตารางความถี่ (Histograms and dot plots)', en: '3. Histograms, dot plots and frequency tables' } },
    {
      kind: 'text',
      body: {
        th: 'กราฟเหล่านี้บอก **ความถี่** ว่าแต่ละค่ามีกี่ตัว ไม่ใช่ตัวข้อมูลเอง\n\n- **ค่าเฉลี่ย** = Σ(ค่า × ความถี่) ÷ Σความถี่ เช่น นักเรียนการบิน 60 คน จองเครื่องฝึกบินสัปดาห์ที่แล้ว 0 ครั้ง 6 คน, 1 ครั้ง 24 คน, 2 ครั้ง 18 คน, 3 ครั้ง 12 คน → `(0·6 + 1·24 + 2·18 + 3·12)/60 = 96/60 = 1.6` ครั้ง ห้ามเอาความถี่มาเฉลี่ยกัน\n- **มัธยฐาน** ไม่ต้องเขียนข้อมูลทุกตัว: กราฟเรียงค่าไว้ให้แล้ว หาตำแหน่งกลาง (60 คน → ตัวที่ 30 และ 31) แล้ว **นับความถี่สะสม**: 6 คนแรกได้ 0, คนที่ 7–30 ได้ 1, คนที่ 31–48 ได้ 2 → `(1 + 2)/2 = 1.5`\n- **ฮิสโทแกรมแบบช่วง (0–5, 5–10, …):** บอกได้แค่ว่ามัธยฐานอยู่ **ในช่วงไหน** ไม่รู้ค่าแน่นอน คำถามมักเป็น "ค่าใดเป็นมัธยฐานได้"\n- **แผนภาพจุด:** นับจุดแต่ละคอลัมน์เป็นความถี่ แล้วทำแบบเดียวกัน\n- **ค่าผิดปกติ (outlier):** ค่าที่ห่างจากกลุ่ม **ดึงค่าเฉลี่ย** และขยายพิสัยและ SD แต่ **มัธยฐานแทบไม่ขยับ** (ตัดค่าผิดปกติสูงออก → ค่าเฉลี่ยลด พิสัยลด SD ลด มัธยฐานมักเท่าเดิมหรือขยับนิดเดียว ต้องนับเช็กทุกครั้ง)\n- **ข้อมูลเบ้ (skewed):** ถ้ามีหางยาวไปทางค่ามาก ค่าเฉลี่ยจะถูกดึงไปทางหางนั้น ค่าเฉลี่ย > มัธยฐาน\n- **เทียบ SD จากรูปทรง:** ข้อมูลกองอยู่ **สองปลาย** (รูปตัว U) ห่างค่าเฉลี่ยมาก → SD ใหญ่ ข้อมูลกองอยู่ใกล้ค่าเฉลี่ย → SD เล็ก จำนวนข้อมูลเท่ากันก็ได้ SD ต่างกัน',
        en: 'These graphs give **frequencies** (how many of each value), not the values themselves.\n\n- **Mean** = Σ(value × frequency) ÷ Σfrequency. E.g. 60 cadets booked the simulator 0 times last week (6 cadets), once (24), twice (18), 3 times (12) → `(0·6 + 1·24 + 2·18 + 3·12)/60 = 96/60 = 1.6` sessions. Never average the frequencies.\n- **Median** without writing out every value: the graph has already sorted them. Find the middle positions (60 values → the 30th and 31st) and **count cumulative frequencies**: the first 6 are 0, the 7th–30th are 1, the 31st–48th are 2 → `(1 + 2)/2 = 1.5`.\n- **Histograms with intervals (0–5, 5–10, …):** you can only tell **which interval** holds the median, not its exact value. The question is usually "which could be the median?"\n- **Dot plots:** count the dots in each column as the frequency and work the same way.\n- **Outliers:** a value far from the rest **drags the mean** and stretches the range and SD, but **barely moves the median**. (Removing a high outlier → the mean, range and SD drop; the median usually stays or moves slightly. Always count to check.)\n- **Skewed data:** with a long tail towards large values, the mean is pulled towards the tail: mean > median.\n- **Comparing SD from the shape:** data piled at **both ends** (a U shape) is far from the mean → large SD; data piled near the mean → small SD. Equal counts can still have very different SDs.',
      },
    },
    { kind: 'formula', label: { th: 'ค่าเฉลี่ยจากตารางความถี่', en: 'Mean from a frequency table' }, expr: 'x̄ = Σ(f · x) / Σf', vars: [{ sym: 'f', meaning: { th: 'ความถี่ของแต่ละค่า', en: 'frequency of each value' } }, { sym: 'Σf', meaning: { th: 'จำนวนข้อมูลทั้งหมด', en: 'total number of data points' } }] },
    {
      kind: 'figure',
      id: 'math-stats',
      caption: {
        th: 'ข้อมูลเริ่มต้นคือตารางในปี 2025 ข้อ 20 ค่าเฉลี่ยคือจุดที่ไม้กระดกสมดุล ลองเพิ่มความถี่ของ 95 ทีละ 1: ค่าเฉลี่ยค่อย ๆ ขยับขึ้นทีละนิด (84 → 85 → 85.83 → 86.54) แต่มัธยฐานกระโดดจาก 82 เป็น 86, 88, 90 เพราะมัธยฐานขึ้นกับว่าค่าไหนอยู่ตำแหน่งตรงกลางเท่านั้น',
        en: 'The data is the table from 2025 Q20. The mean is where the seesaw balances. Raise the frequency of 95 one step at a time: the mean creeps up a little each time (84 → 85 → 85.83 → 86.54), while the median jumps from 82 to 86, 88 and 90, because it depends only on which value sits in the middle position.',
      },
    },
    {
      kind: 'figure',
      id: 'mda-dotplot',
      params: { x: 14 },
      caption: {
        th: 'เลื่อนจุดสีส้มจาก 4 ไป 15 แล้วดูว่าค่าเฉลี่ย (สามเหลี่ยม) พิสัย และ SD เพิ่มตาม แต่มัธยฐาน (เส้นเขียว) ยังอยู่ที่ 4 เปิดแถบ mean ± SD เพื่อเห็นว่าค่าผิดปกติทำให้แถบกว้างขึ้น (SD ในรูปนี้คือ σ ที่หารด้วย n)',
        en: 'Slide the orange dot from 4 to 15: the mean (triangle), the range and the SD all grow, but the median (green line) stays at 4. Turn on the mean ± SD band to see the outlier widen it. (The SD here is σ, dividing by n.)',
      },
    },

    { kind: 'heading', text: { th: '4. โจทย์ปัญหาค่าเฉลี่ย (Word problems involving averages)', en: '4. Word problems involving averages' } },
    {
      kind: 'text',
      body: {
        th: 'กฎข้อเดียวที่ใช้ได้ทุกข้อ: **คิดเป็นผลรวม** เพราะ `ผลรวม = ค่าเฉลี่ย × จำนวน` ค่าเฉลี่ยเอามาบวกลบกันตรง ๆ ไม่ได้ แต่ผลรวมบวกลบได้เสมอ\n\n- **หาค่าที่หายไป:** ผลรวมที่ต้องมี = ค่าเฉลี่ย × จำนวน แล้วลบผลรวมที่รู้แล้ว\n- **รวมสองกลุ่ม (ค่าเฉลี่ยถ่วงน้ำหนัก):** `(n₁x̄₁ + n₂x̄₂)/(n₁ + n₂)` ห้ามเฉลี่ยค่าเฉลี่ยตรง ๆ ถ้าสองกลุ่มขนาดไม่เท่ากัน คำตอบจะเอนไปทางกลุ่มที่ใหญ่กว่า\n- **มีสมาชิกใหม่เข้ามา:** ให้กลุ่มเดิมมี x คน `x̄_เดิม · x + ค่าใหม่ = x̄_ใหม่ · (x + 1)` แล้วแก้หา x หรือค่าใหม่\n- **ค่าเฉลี่ยของบางส่วน:** ผลรวมทั้งหมด − ผลรวมส่วนที่รู้ = ผลรวมส่วนที่เหลือ แล้วหารด้วยจำนวนของส่วนนั้น\n- **ความเร็วเฉลี่ย** ก็เป็นค่าเฉลี่ยถ่วงน้ำหนัก: ระยะทางรวม ÷ เวลารวม ไม่ใช่เฉลี่ยความเร็วสองค่า',
        en: 'One rule cracks every one of these: **think in totals**, because `total = average × count`. Averages cannot be added or subtracted directly; totals always can.\n\n- **Missing value:** required total = average × count; subtract the known total.\n- **Combining two groups (weighted average):** `(n₁x̄₁ + n₂x̄₂)/(n₁ + n₂)`. Never just average the two averages; with unequal groups the answer leans towards the bigger group.\n- **Someone joins:** let the original group have x members: `old mean · x + new value = new mean · (x + 1)`, then solve for x or for the new value.\n- **Average of a part:** total of all − total of the known part = total of the rest; divide by how many are in that part.\n- **Average speed** is a weighted average too: total distance ÷ total time, not the average of two speeds.',
      },
    },
    { kind: 'formula', label: { th: 'คิดเป็นผลรวม', en: 'Think in totals' }, expr: 'total = average × count' },
    { kind: 'formula', label: { th: 'รวมสองกลุ่ม', en: 'Combined average of two groups' }, expr: 'x̄ = (n₁x̄₁ + n₂x̄₂) / (n₁ + n₂)', vars: [{ sym: 'nₖ, x̄ₖ', meaning: { th: 'จำนวนและค่าเฉลี่ยของกลุ่ม k', en: 'size and mean of group k' } }] },

    {
      kind: 'example',
      from: 'SPTG 2025 · Q20',
      q: {
        th: 'ข้อมูล 10 ค่า: ค่า 75, 78, 86, 90, 95 มีความถี่ 2, 3, 1, 2, 2 ให้ x เป็นค่าเฉลี่ย และ y เป็นมัธยฐาน จงหา |x − y|',
        en: 'A table has 10 values. Value: 75, 78, 86, 90, 95; frequency: 2, 3, 1, 2, 2. Let x be the mean and y the median. Find |x − y|.',
      },
      choices: ['2', '1', '3', '4', NONE],
      answer: 0,
      steps: [
        { th: 'ผลรวม `75·2 + 78·3 + 86·1 + 90·2 + 95·2 = 150 + 234 + 86 + 180 + 190 = 840` ค่าเฉลี่ย `840/10 = 84`', en: 'Total: `75·2 + 78·3 + 86·1 + 90·2 + 95·2 = 150 + 234 + 86 + 180 + 190 = 840`. Mean `840/10 = 84`.' },
        { th: '10 ค่า → มัธยฐานคือค่าเฉลี่ยของตัวที่ 5 และ 6 นับความถี่สะสม: ตัวที่ 1–2 = 75, ตัวที่ 3–5 = 78, ตัวที่ 6 = 86 → `(78 + 86)/2 = 82`', en: '10 values → the median is the average of the 5th and 6th. Cumulative counts: 1st–2nd = 75, 3rd–5th = 78, 6th = 86 → `(78 + 86)/2 = 82`.' },
        { th: '`|84 − 82| = 2` ตอบ A', en: '`|84 − 82| = 2`. Answer A.' },
      ],
      calc: { got: () => Math.abs((75 * 2 + 78 * 3 + 86 * 1 + 90 * 2 + 95 * 2) / 10 - (78 + 86) / 2), want: 2 },
    },
    {
      kind: 'example',
      from: 'SPTG 2025 · Q21',
      q: {
        th: 'จำนวน 7 จำนวนคือ 21, 24, 29, 22, 28, 25 และ x ถ้าค่าเฉลี่ยเท่ากับ 25 จงหา x',
        en: 'Seven numbers are 21, 24, 29, 22, 28, 25 and x. If the mean is 25, find x.',
      },
      choices: ['26', '25', '24', '27', NONE],
      answer: 0,
      steps: [
        { th: 'ผลรวมที่ต้องมี `7 × 25 = 175`', en: 'Required total: `7 × 25 = 175`.' },
        { th: 'ผลรวมที่รู้ `21 + 24 + 29 + 22 + 28 + 25 = 149` ดังนั้น `x = 175 − 149 = 26` ตอบ A', en: 'Known total: `21 + 24 + 29 + 22 + 28 + 25 = 149`, so `x = 175 − 149 = 26`. Answer A.' },
      ],
      calc: { got: () => 7 * 25 - (21 + 24 + 29 + 22 + 28 + 25), want: 26 },
    },
    {
      kind: 'example',
      q: {
        th: 'ลูกเรือ 6 คนมีน้ำหนักเฉลี่ย 72 kg เมื่อลูกเรือคนที่ 7 เข้ามา น้ำหนักเฉลี่ยกลายเป็น 74 kg ลูกเรือคนใหม่หนักกี่กิโลกรัม',
        en: 'A crew of 6 has an average mass of 72 kg. When a seventh crew member joins, the average becomes 74 kg. What is the new member\'s mass?',
      },
      choices: ['74', '76', '86', '88', NONE],
      answer: 2,
      steps: [
        { th: 'คิดเป็นผลรวม: เดิม `6 × 72 = 432 kg` ใหม่ `7 × 74 = 518 kg`', en: 'Think in totals: before `6 × 72 = 432 kg`; after `7 × 74 = 518 kg`.' },
        { th: 'คนใหม่ `= 518 − 432 = 86 kg` ตอบ C', en: 'New member `= 518 − 432 = 86 kg`. Answer C.' },
        { th: 'เช็กอีกแบบ: คนใหม่ต้องเท่ากับค่าเฉลี่ยใหม่ 74 บวกกับส่วนที่ "แจก" ให้ 6 คนเดิมคนละ 2 kg `= 74 + 6 × 2 = 86` (76 คือบวก 2 ครั้งเดียว, 88 คือคูณ 7 แทน 6)', en: 'Another check: the newcomer equals the new mean, 74, plus the 2 kg "handed out" to each of the 6 originals: `74 + 6 × 2 = 86`. (76 adds the 2 only once; 88 multiplies by 7 instead of 6.)' },
      ],
      calc: { got: () => 7 * 74 - 6 * 72, want: 86 },
    },
    {
      kind: 'example',
      q: {
        th: 'นักเรียนการบินห้อง A 12 คนได้คะแนนเฉลี่ย 78 ห้อง B 18 คนได้คะแนนเฉลี่ย 88 คะแนนเฉลี่ยของทั้งสองห้องรวมกันคือเท่าใด',
        en: 'In class A, 12 cadets averaged 78 on a test; in class B, 18 cadets averaged 88. What is the average of the two classes combined?',
      },
      choices: ['83', '84', '85', '86', NONE],
      answer: 1,
      steps: [
        { th: 'ผลรวมห้อง A `12 × 78 = 936` ห้อง B `18 × 88 = 1,584`', en: 'Class A total `12 × 78 = 936`; class B total `18 × 88 = 1,584`.' },
        { th: '`(936 + 1,584)/(12 + 18) = 2,520/30 = 84` ตอบ B', en: '`(936 + 1,584)/(12 + 18) = 2,520/30 = 84`. Answer B.' },
        { th: '83 คือเฉลี่ย 78 กับ 88 ตรง ๆ ซึ่งผิดเพราะห้อง B ใหญ่กว่า คำตอบจึงต้องเอนเข้าหา 88', en: '83 just averages 78 and 88, which is wrong: class B is larger, so the answer must lean towards 88.' },
      ],
      calc: { got: () => (12 * 78 + 18 * 88) / (12 + 18), want: 84 },
    },
    {
      kind: 'example',
      q: {
        th: 'แผนภาพจุดแสดงจำนวนรายงานนกชนเครื่องบิน (bird strike) เดือนที่แล้วของสนามบิน 9 แห่ง: 0, 1, 1, 1, 2, 2, 3, 3, 11 ถ้าตัดสนามบินที่มี 11 รายงานออก ค่าใดลดลง I. ค่าเฉลี่ย II. มัธยฐาน III. พิสัย',
        en: 'A dot plot shows last month\'s bird-strike reports at 9 airports: 0, 1, 1, 1, 2, 2, 3, 3, 11. If the airport with 11 reports is removed, which of these measures decrease? I. The mean. II. The median. III. The range.',
      },
      choices: ['I only', 'I and III only', 'II and III only', 'I, II and III', NONE],
      answer: 3,
      steps: [
        { th: 'ค่าเฉลี่ย: ก่อน `24/9 ≈ 2.67` หลัง `13/8 ≈ 1.63` → ลดลง (I ถูก)', en: 'Mean: before `24/9 ≈ 2.67`, after `13/8 ≈ 1.63` → it drops (I true).' },
        { th: 'มัธยฐาน: ก่อน 9 ค่า ตัวที่ 5 = 2 หลังตัดเหลือ 8 ค่า (0, 1, 1, **1, 2**, 2, 3, 3) เฉลี่ยตัวที่ 4 และ 5 `= (1 + 2)/2 = 1.5` → ลดลง (II ถูก)', en: 'Median: before, 9 values, the 5th = 2; after, 8 values (0, 1, 1, **1, 2**, 2, 3, 3), the 4th and 5th average `(1 + 2)/2 = 1.5` → it drops (II true).' },
        { th: 'พิสัย: `11 − 0 = 11` → `3 − 0 = 3` ลดลง (III ถูก) ตอบ D', en: 'Range: `11 − 0 = 11` → `3 − 0 = 3`, a drop (III true). Answer D.' },
        { th: 'บทเรียน: มัธยฐาน **มัก** ไม่ค่อยขยับเมื่อตัดค่าผิดปกติ แต่ไม่ใช่เสมอไป ที่นี่สองค่ากลางเป็นคนละค่ากัน มัธยฐานจึงขยับ ต้องนับตำแหน่งใหม่ทุกครั้ง (ตัวเลือก B คือคนที่ตอบตามความจำโดยไม่นับ)', en: 'Lesson: the median **usually** barely moves when an outlier goes, but not always. Here the two new middle values differ, so it moves. Always recount the positions. (Choice B is what you get from memory without counting.)' },
      ],
    },

    {
      kind: 'check',
      q: { th: 'มัธยฐานของข้อมูล 3, 9, 4, 7, 10, 2 คือเท่าใด', en: 'What is the median of 3, 9, 4, 7, 10, 2?' },
      choices: ['4', '5.5', '5.83', '7'],
      answer: 1,
      why: { th: 'เรียงก่อน: 2, 3, **4, 7**, 9, 10 มี 6 ตัว (คู่) มัธยฐาน `(4 + 7)/2 = 5.5` (5.83 คือค่าเฉลี่ย, 7 คือตัวกลางของข้อมูลที่ยังไม่เรียง)', en: 'Sort first: 2, 3, **4, 7**, 9, 10. Six values (even), so the median is `(4 + 7)/2 = 5.5`. (5.83 is the mean; 7 is a middle value of the unsorted list.)' },
      calc: { got: () => (4 + 7) / 2, want: 5.5 },
    },
    {
      kind: 'check',
      q: { th: '(SPTG 2025 · ข้อ 7) `2025 + 2025 × 0 + 2025 ÷ 2025 = ?`', en: '(SPTG 2025 · Q7) `2025 + 2025 × 0 + 2025 ÷ 2025 = ?`' },
      choices: ['2025', '1', '2026', '0'],
      answer: 2,
      why: { th: 'คูณหารก่อนบวกลบ: `2025 × 0 = 0` และ `2025 ÷ 2025 = 1` จึงได้ `2025 + 0 + 1 = 2026` (คิดซ้ายไปขวาจะได้ 1 ผิด) ลำดับเดียวกันนี้ใช้ตอนคำนวณ `Σ(f·x)` ในตารางความถี่', en: 'Multiply and divide before adding: `2025 × 0 = 0` and `2025 ÷ 2025 = 1`, so `2025 + 0 + 1 = 2026`. (Going left to right gives 1, wrongly.) The same order applies when you work out `Σ(f·x)` for a frequency table.' },
      calc: { got: () => 2025 + 2025 * 0 + 2025 / 2025, want: 2026 },
    },
    {
      kind: 'check',
      q: { th: 'ชุดข้อมูลใดมีส่วนเบี่ยงเบนมาตรฐานมากที่สุด', en: 'Which list has the largest standard deviation?' },
      choices: ['10, 10, 10, 10', '8, 9, 11, 12', '20, 21, 22, 23', '2, 6, 14, 18'],
      answer: 3,
      why: { th: 'ทุกชุดดูที่ระยะห่างจากค่าเฉลี่ยของตัวเอง: 10, 10, 10, 10 ห่าง 0 (SD = 0), 8, 9, 11, 12 กับ 20, 21, 22, 23 ห่างแค่ 1–2 ส่วน 2, 6, 14, 18 ห่างค่าเฉลี่ย 10 ถึง 4–8 → SD มากที่สุด (ค่าใหญ่อย่าง 20–23 ไม่ได้แปลว่ากระจายมาก)', en: 'Look at each list\'s distances from its own mean: 10, 10, 10, 10 → 0 (SD = 0); 8, 9, 11, 12 and 20, 21, 22, 23 → only 1–2; 2, 6, 14, 18 sit 4–8 from their mean of 10 → the largest SD. (Big values like 20–23 do not mean big spread.)' },
    },
    {
      kind: 'check',
      q: { th: 'ถ้าบวก 5 เข้าไปในทุกค่าของชุดข้อมูล ข้อใดถูก', en: 'If 5 is added to every value in a data set, which statement is true?' },
      choices: [
        { th: 'ค่าเฉลี่ยและมัธยฐานเพิ่ม 5 แต่พิสัยและ SD เท่าเดิม', en: 'The mean and median rise by 5; the range and SD stay the same.' },
        { th: 'ค่าเฉลี่ย มัธยฐาน พิสัย และ SD เพิ่ม 5 ทั้งหมด', en: 'The mean, median, range and SD all rise by 5.' },
        { th: 'ค่าเฉลี่ยเพิ่ม 5 และ SD เพิ่ม 5 แต่มัธยฐานเท่าเดิม', en: 'The mean and SD rise by 5; the median stays the same.' },
        { th: 'ไม่มีค่าใดเปลี่ยน', en: 'Nothing changes.' },
      ],
      answer: 0,
      why: { th: 'ทั้งกลุ่มเลื่อนขึ้นพร้อมกัน ค่ากลางทุกตัวจึงเพิ่ม 5 แต่ระยะห่างระหว่างค่าเท่าเดิม พิสัยและ SD จึงไม่เปลี่ยน', en: 'The whole set slides up together, so every centre rises by 5, but the gaps between values are unchanged, so the range and SD stay put.' },
    },
    {
      kind: 'check',
      q: { th: 'ฮิสโทแกรมแสดงจำนวนเที่ยวบินในเดือนที่แล้วของนักศึกษา 25 คน: 0 เที่ยว 4 คน, 1 เที่ยว 9 คน, 2 เที่ยว 6 คน, 3 เที่ยว 5 คน, 4 เที่ยว 1 คน มัธยฐานคือเท่าใด', en: 'A histogram shows last month\'s flights for 25 students: 0 flights 4 students, 1 flight 9, 2 flights 6, 3 flights 5, 4 flights 1. What is the median?' },
      choices: ['1.6', '1', '2', '6'],
      answer: 1,
      why: { th: '25 คน → ตัวที่ 13 ความถี่สะสม: คนที่ 1–4 = 0, คนที่ 5–13 = 1 → มัธยฐาน = 1 (1.6 คือค่าเฉลี่ย `40/25`, 2 คือค่ากลางของแกน 0–4, 6 คือความถี่ตรงกลาง)', en: '25 values → the 13th. Cumulative: students 1–4 = 0, students 5–13 = 1 → median = 1. (1.6 is the mean, `40/25`; 2 is the middle of the 0–4 axis; 6 is the middle frequency.)' },
      calc: {
        got: () => {
          const d = [0, 1, 2, 3, 4].flatMap((v, i) => Array.from({ length: [4, 9, 6, 5, 1][i]! }, () => v));
          return d[(d.length - 1) / 2]!;
        },
        want: 1,
      },
    },
    {
      kind: 'check',
      q: { th: 'คะแนนเครื่องฝึกบิน 5 ครั้งเฉลี่ย 86 คะแนน 3 ครั้งแรกเฉลี่ย 82 คะแนน 2 ครั้งหลังเฉลี่ยเท่าใด', en: 'Five simulator scores average 86. The first three average 82. What is the average of the last two?' },
      choices: ['84', '90', '92', '94'],
      answer: 2,
      why: { th: 'ผลรวม 5 ครั้ง `5 × 86 = 430` 3 ครั้งแรก `3 × 82 = 246` 2 ครั้งหลังรวม `430 − 246 = 184` เฉลี่ย `184/2 = 92` (84 คือเฉลี่ย 86 กับ 82 ตรง ๆ)', en: 'All five total `5 × 86 = 430`; the first three `3 × 82 = 246`; the last two total `430 − 246 = 184`, average `184/2 = 92`. (84 just averages 86 and 82.)' },
      calc: { got: () => (5 * 86 - 3 * 82) / 2, want: 92 },
    },

    {
      kind: 'tip',
      body: {
        th: '**สามคำที่ช่วยทุกข้อ:** มัธยฐาน → **เรียงก่อน** ค่าเฉลี่ย → **คิดเป็นผลรวม** SD → **ดูระยะห่างจากค่าเฉลี่ย**\n\n**กับดักที่เจอบ่อย**\n- หามัธยฐานโดยไม่เรียงข้อมูล หรือลืมเฉลี่ยสองตัวกลางเมื่อ n คู่\n- ตารางความถี่: เอาความถี่มาเฉลี่ย หรือหารด้วยจำนวนแถวแทนจำนวนข้อมูลทั้งหมด\n- เฉลี่ยค่าเฉลี่ยของกลุ่มที่ขนาดไม่เท่ากัน\n- คิดว่าค่าใหญ่ = SD ใหญ่ (SD ดูการกระจาย ไม่ใช่ขนาด)\n- ตอบเร็วว่า "มัธยฐานเปลี่ยน" เมื่อตัดค่าผิดปกติ ต้องนับตำแหน่งใหม่ก่อน\n- เปลี่ยนค่าผิดปกติแล้วรีบตอบว่าพิสัยเปลี่ยน ให้คำนวณใหม่ทั้ง max และ min\n\n**ทางลัด:** ค่าผิดปกติตัวเดียวกระทบ ค่าเฉลี่ย พิสัย SD มาก แต่มัธยฐานกับฐานนิยมแทบไม่กระทบ',
        en: '**Three phrases that solve most questions:** median → **sort first**; mean → **think in totals**; SD → **look at distances from the mean**.\n\n**Common traps**\n- Taking the median without sorting, or forgetting to average the two middle values when n is even.\n- Frequency tables: averaging the frequencies, or dividing by the number of rows instead of the number of data points.\n- Averaging the averages of groups of different sizes.\n- Thinking large values mean a large SD (SD is about spread, not size).\n- Saying "the median changes" when an outlier goes, without recounting the positions.\n- Assuming the range changes when an outlier is replaced: recompute both the max and the min.\n\n**Shortcut:** a single outlier hits the mean, range and SD hard, but hardly touches the median or mode.',
      },
    },
    { kind: 'see', to: L('statistics-2'), label: { th: 'ต่อไป: สถิติ 2 (การสุ่มตัวอย่าง เส้นแนวโน้ม ช่วงความเชื่อมั่น)', en: 'Next: Statistics II (sampling, best-fit lines, confidence intervals)' } },
    { kind: 'see', to: L('probability'), label: { th: 'ความน่าจะเป็น', en: 'Probability' } },
    { kind: 'see', to: L('reading-data'), label: { th: 'อ่านกราฟและตารางให้ถูก', en: 'Reading graphs and tables' } },
    { kind: 'see', to: L('speed-units'), label: { th: 'ความเร็วเฉลี่ย = ระยะทางรวม ÷ เวลารวม', en: 'Average speed = total distance ÷ total time' } },
  ],
  quiz: [
    {
      id: 's1',
      q: { th: 'ค่าเฉลี่ยของ 6, 10, 7, 25, 12 คือเท่าใด', en: 'What is the mean of 6, 10, 7, 25, 12?' },
      choices: ['10', '12', '19', '60'],
      answer: 1,
      explain: { th: '`(6 + 10 + 7 + 25 + 12)/5 = 60/5 = 12` (10 คือมัธยฐาน, 19 คือพิสัย, 60 คือผลรวมที่ยังไม่หาร)', en: '`(6 + 10 + 7 + 25 + 12)/5 = 60/5 = 12`. (10 is the median; 19 is the range; 60 is the total before dividing.)' },
      lesson: L('statistics'),
      calc: { got: () => (6 + 10 + 7 + 25 + 12) / 5, want: 12 },
    },
    {
      id: 's2',
      q: { th: 'มัธยฐานของ 31, 18, 25, 40, 22, 29 คือเท่าใด', en: 'What is the median of 31, 18, 25, 40, 22, 29?' },
      choices: ['25', '27.5', '29', '27'],
      answer: 3,
      explain: { th: 'เรียง: 18, 22, **25, 29**, 31, 40 (6 ตัว) → `(25 + 29)/2 = 27` (27.5 คือค่าเฉลี่ย `165/6`, 25 และ 29 คือเอาตัวกลางแค่ตัวเดียว)', en: 'Sorted: 18, 22, **25, 29**, 31, 40 (6 values) → `(25 + 29)/2 = 27`. (27.5 is the mean, `165/6`; 25 and 29 take only one middle value.)' },
      lesson: L('statistics'),
      calc: { got: () => (25 + 29) / 2, want: 27 },
    },
    {
      id: 's3',
      q: { th: 'ข้อมูล 4, 7, 7, 2, 9, 7, 4, 12 มีฐานนิยมและพิสัยเท่าใด', en: 'What are the mode and the range of 4, 7, 7, 2, 9, 7, 4, 12?' },
      choices: [
        { th: 'ฐานนิยม 7 พิสัย 10', en: 'mode 7, range 10' },
        { th: 'ฐานนิยม 7 พิสัย 12', en: 'mode 7, range 12' },
        { th: 'ฐานนิยม 4 พิสัย 10', en: 'mode 4, range 10' },
        { th: 'ฐานนิยม 6.5 พิสัย 10', en: 'mode 6.5, range 10' },
      ],
      answer: 0,
      explain: { th: '7 ปรากฏ 3 ครั้ง (4 ปรากฏ 2 ครั้ง) → ฐานนิยม 7 พิสัย `12 − 2 = 10` (12 คือลืมลบค่าน้อยสุด, 6.5 คือค่าเฉลี่ย `52/8`)', en: '7 appears 3 times (4 appears twice) → mode 7; range `12 − 2 = 10`. (12 forgets to subtract the minimum; 6.5 is the mean, `52/8`.)' },
      lesson: L('statistics'),
    },
    {
      id: 's4',
      q: { th: 'ข้อมูล 81 ค่าเรียงจากน้อยไปมาก มัธยฐานคือค่าตำแหน่งใด', en: 'A list of 81 values is in increasing order. Which position is the median?' },
      choices: [
        { th: 'ตัวที่ 40', en: 'the 40th' },
        { th: 'ตัวที่ 40.5', en: 'the 40.5th' },
        { th: 'ตัวที่ 41', en: 'the 41st' },
        { th: 'ค่าเฉลี่ยของตัวที่ 40 และ 41', en: 'the average of the 40th and 41st' },
      ],
      answer: 2,
      explain: { th: 'n = 81 เป็นเลขคี่ → ตำแหน่ง `(81 + 1)/2 = 41` (มีข้อมูล 40 ตัวอยู่ทั้งก่อนและหลังตัวที่ 41) การเฉลี่ยสองตัวใช้เมื่อ n คู่เท่านั้น', en: 'n = 81 is odd → position `(81 + 1)/2 = 41` (40 values lie on each side of it). Averaging two values is only for even n.' },
      lesson: L('statistics'),
    },
    {
      id: 's5',
      q: { th: 'จำนวนครั้งที่ต้องบินวนกลับ (go-around) ต่อวันใน 20 วัน: 0 ครั้ง 3 วัน, 1 ครั้ง 5 วัน, 2 ครั้ง 7 วัน, 3 ครั้ง 5 วัน ค่าเฉลี่ยต่อวันคือเท่าใด', en: 'Go-arounds per day over 20 days: 0 on 3 days, 1 on 5 days, 2 on 7 days, 3 on 5 days. What is the mean number per day?' },
      choices: ['1.5', '8.5', '2', '1.7'],
      answer: 3,
      explain: { th: '`(0·3 + 1·5 + 2·7 + 3·5)/20 = 34/20 = 1.7` (1.5 คือเฉลี่ยค่า 0–3 โดยไม่สนความถี่, 8.5 คือ 34 หารด้วย 4 แถว, 2 คือมัธยฐาน)', en: '`(0·3 + 1·5 + 2·7 + 3·5)/20 = 34/20 = 1.7`. (1.5 averages 0–3 ignoring frequencies; 8.5 divides 34 by the 4 rows; 2 is the median.)' },
      lesson: L('statistics'),
      calc: { got: () => (0 * 3 + 1 * 5 + 2 * 7 + 3 * 5) / 20, want: 1.7, tol: 1e-12 },
    },
    {
      id: 's6',
      q: { th: 'จากข้อมูลข้อที่แล้ว (20 วัน) มัธยฐานคือเท่าใด', en: 'Using the same 20 days, what is the median?' },
      choices: ['1.5', '2', '1.7', '2.5'],
      answer: 1,
      explain: { th: '20 ค่า → เฉลี่ยตัวที่ 10 และ 11 ความถี่สะสม: วันที่ 1–3 = 0, 4–8 = 1, 9–15 = 2 → ตัวที่ 10 และ 11 เป็น 2 ทั้งคู่ → มัธยฐาน 2 (1.7 คือค่าเฉลี่ย)', en: '20 values → average of the 10th and 11th. Cumulative: days 1–3 = 0, 4–8 = 1, 9–15 = 2 → the 10th and 11th are both 2 → median 2. (1.7 is the mean.)' },
      lesson: L('statistics'),
      calc: {
        got: () => {
          const d = [0, 1, 2, 3].flatMap((v, i) => Array.from({ length: [3, 5, 7, 5][i]! }, () => v));
          return (d[9]! + d[10]!) / 2;
        },
        want: 2,
      },
    },
    {
      id: 's7',
      q: { th: 'ฮิสโทแกรมชั่วโมงบินเดือนที่แล้วของนักบิน 30 คน: 0–10 ชม. 4 คน, 10–20 ชม. 9 คน, 20–30 ชม. 8 คน, 30–40 ชม. 6 คน, 40–50 ชม. 3 คน มัธยฐานอยู่ในช่วงใด', en: 'A histogram of last month\'s flight hours for 30 pilots: 0–10 h 4 pilots, 10–20 h 9, 20–30 h 8, 30–40 h 6, 40–50 h 3. In which interval does the median lie?' },
      choices: ['0–10', '10–20', '20–30', '30–40'],
      answer: 2,
      explain: { th: '30 คน → ตัวที่ 15 และ 16 สะสม: 4, 13, 21 → ตัวที่ 14–21 อยู่ในช่วง 20–30 ทั้งตัวที่ 15 และ 16 จึงอยู่ในช่วงนี้ (10–20 เป็นช่วงที่สูงที่สุด แต่ไม่ใช่ช่วงของมัธยฐาน)', en: '30 values → the 15th and 16th. Cumulative: 4, 13, 21 → values 14–21 are in 20–30, so both the 15th and 16th are there. (10–20 is the tallest bar, not the median\'s interval.)' },
      lesson: L('statistics'),
    },
    {
      id: 's8',
      q: { th: 'เวลาแท็กซี่ 9 เที่ยว (นาที): 8, 9, 10, 10, 11, 12, 12, 13, 41 ภายหลังพบว่า 41 พิมพ์ผิด ค่าจริงคือ 14 ถ้าแก้ค่า ค่าใดจะเปลี่ยนมากที่สุด', en: 'Taxi times for 9 flights (minutes): 8, 9, 10, 10, 11, 12, 12, 13, 41. The 41 was a typo for 14. When it is corrected, which measure changes the most?' },
      choices: [
        { th: 'ค่าเฉลี่ย', en: 'Mean' },
        { th: 'มัธยฐาน', en: 'Median' },
        { th: 'พิสัย', en: 'Range' },
        { th: 'ไม่มีค่าใดเปลี่ยน', en: 'None of them changes' },
      ],
      answer: 2,
      explain: { th: 'ค่าเฉลี่ย `126/9 = 14` → `99/9 = 11` (เปลี่ยน 3) มัธยฐานตัวที่ 5 = 11 ทั้งก่อนและหลัง (ไม่เปลี่ยน) พิสัย `41 − 8 = 33` → `14 − 8 = 6` (เปลี่ยน 27) → พิสัยเปลี่ยนมากที่สุด', en: 'Mean `126/9 = 14` → `99/9 = 11` (changes by 3). Median: the 5th value is 11 before and after (no change). Range `41 − 8 = 33` → `14 − 8 = 6` (changes by 27) → the range changes most.' },
      lesson: L('statistics'),
    },
    {
      id: 's9',
      q: { th: 'ข้อมูล 50, 48, 52, 49, 51, 20, 80 (ค่าเฉลี่ย 50) ตัดค่าคู่ใดออกแล้ว SD ลดลงมากที่สุด', en: 'Data: 50, 48, 52, 49, 51, 20, 80 (mean 50). Removing which pair lowers the standard deviation the most?' },
      choices: ['48 and 52', '49 and 51', '50 and 51', '20 and 80'],
      answer: 3,
      explain: { th: 'SD มาจากระยะห่างจากค่าเฉลี่ย 20 และ 80 ห่าง 30 ทั้งคู่ ตัดออกแล้วข้อมูลที่เหลือเกาะกลุ่มที่ 48–52 → SD ลดมากที่สุด', en: 'SD comes from distances to the mean. 20 and 80 are each 30 away; once they go, the rest cluster at 48–52 → the biggest drop in SD.' },
      lesson: L('statistics'),
    },
    {
      id: 's10',
      q: { th: 'จำนวนเที่ยวบินขาออกต่อวันใน 30 วัน: รันเวย์ A มีค่า 40, 41, 42, 43 ด้วยความถี่ 5, 10, 10, 5 รันเวย์ B มีค่า 20, 30, 50, 60 ด้วยความถี่ 5, 10, 10, 5 ข้อใดถูก', en: 'Daily departures over 30 days: runway A had values 40, 41, 42, 43 with frequencies 5, 10, 10, 5; runway B had values 20, 30, 50, 60 with frequencies 5, 10, 10, 5. Which is true?' },
      choices: [
        { th: 'SD ของรันเวย์ A น้อยกว่า', en: 'Runway A has the smaller SD.' },
        { th: 'SD ของรันเวย์ B น้อยกว่า', en: 'Runway B has the smaller SD.' },
        { th: 'SD เท่ากันเพราะความถี่เหมือนกัน', en: 'The SDs are equal because the frequencies match.' },
        { th: 'เปรียบเทียบไม่ได้', en: 'They cannot be compared.' },
      ],
      answer: 0,
      explain: { th: 'ความถี่เท่ากันแต่ค่าของ A ห่างกันแค่ 1 ส่วนของ B ห่างกัน 10–20 ข้อมูลของ A เกาะกลุ่มกว่า → SD น้อยกว่า (ความถี่เหมือนกันไม่ได้ทำให้ SD เท่ากัน)', en: 'Same frequencies, but A\'s values are 1 apart while B\'s are 10–20 apart. A is tightly clustered → smaller SD. (Matching frequencies do not make the SDs equal.)' },
      lesson: L('statistics'),
    },
    {
      id: 's11',
      q: { th: 'เครื่องบินบินช่วงแรก 2 ชั่วโมงด้วยความเร็วเฉลี่ย 450 km/h และช่วงที่สอง 3 ชั่วโมงด้วยความเร็วเฉลี่ย 500 km/h ความเร็วเฉลี่ยตลอดเที่ยวบินคือเท่าใด', en: 'An aircraft flies a 2-hour leg at an average 450 km/h and a 3-hour leg at an average 500 km/h. What is its average speed for the whole flight?' },
      choices: ['475 km/h', '480 km/h', '485 km/h', '490 km/h'],
      answer: 1,
      explain: { th: 'ระยะรวม `450 × 2 + 500 × 3 = 900 + 1,500 = 2,400 km` เวลารวม 5 ชั่วโมง → `2,400/5 = 480 km/h` (475 คือเฉลี่ยความเร็วสองค่าตรง ๆ)', en: 'Total distance `450 × 2 + 500 × 3 = 900 + 1,500 = 2,400 km` over 5 hours → `2,400/5 = 480 km/h`. (475 just averages the two speeds.)' },
      lesson: L('statistics'),
      calc: { got: () => (450 * 2 + 500 * 3) / (2 + 3), want: 480 },
    },
    {
      id: 's12',
      q: { th: 'คะแนนสอบ 4 ครั้งของนักเรียนการบินเฉลี่ย 82 ครั้งที่ 5 ต้องได้กี่คะแนนจึงจะทำให้ค่าเฉลี่ยทั้ง 5 ครั้งเป็น 85', en: 'A cadet\'s 4 test scores average 82. What score on the 5th test makes the average of all 5 equal 85?' },
      choices: ['85', '88', '97', '100'],
      answer: 2,
      explain: { th: 'ต้องมีผลรวม `5 × 85 = 425` มีแล้ว `4 × 82 = 328` → ครั้งที่ 5 `= 425 − 328 = 97` (88 คือบวก 85 + 3 ครั้งเดียว ทั้งที่ต้องชดเชยให้ 4 ครั้งก่อนคนละ 3 คะแนนด้วย)', en: 'Needed total `5 × 85 = 425`; current total `4 × 82 = 328` → 5th score `= 425 − 328 = 97`. (88 adds 3 to 85 only once, forgetting the 3 points owed to each of the first four tests.)' },
      lesson: L('statistics'),
      calc: { got: () => 5 * 85 - 4 * 82, want: 97 },
    },
    {
      id: 's13',
      q: { th: 'กลุ่มหนึ่งมี n คน อายุเฉลี่ย 60 ปี เมื่อมีคนเพิ่มอีก 4 คน อายุเฉลี่ย 75 ปี อายุเฉลี่ยของทั้งกลุ่มเป็น 63 ปี n เท่ากับเท่าใด', en: 'A group of n people has an average age of 60. When 4 more people with an average age of 75 join, the average age of everyone is 63. What is n?' },
      choices: ['12', '20', '4', '16'],
      answer: 3,
      explain: { th: '`60n + 4 × 75 = 63(n + 4)` ⇒ `60n + 300 = 63n + 252` ⇒ `3n = 48` ⇒ `n = 16` (20 คือจำนวนคนทั้งหมดหลังรวม)', en: '`60n + 4 × 75 = 63(n + 4)` ⇒ `60n + 300 = 63n + 252` ⇒ `3n = 48` ⇒ `n = 16`. (20 is everyone after the 4 join.)' },
      lesson: L('statistics'),
      calc: { got: () => (4 * 75 - 63 * 4) / (63 - 60), want: 16 },
    },
    {
      id: 's14',
      q: { th: 'ความล่าช้าของเที่ยวบิน 7 เที่ยว (นาที): 12, 5, 30, 12, 8, 41, 12 ข้อใดจริง I. ฐานนิยมเท่ากับมัธยฐาน II. ค่าเฉลี่ยมากกว่ามัธยฐาน III. พิสัยน้อยกว่า 35 นาที', en: 'Delays of 7 flights (minutes): 12, 5, 30, 12, 8, 41, 12. Which are true? I. The mode equals the median. II. The mean is greater than the median. III. The range is less than 35 minutes.' },
      choices: ['I and II only', 'I only', 'II only', 'I, II and III'],
      answer: 0,
      explain: { th: 'เรียง: 5, 8, 12, **12**, 12, 30, 41 มัธยฐาน 12 ฐานนิยม 12 (I ถูก) ค่าเฉลี่ย `120/7 ≈ 17.1` > 12 เพราะค่าสูง 30 และ 41 ดึงค่าเฉลี่ยขึ้น (II ถูก) พิสัย `41 − 5 = 36` ไม่น้อยกว่า 35 (III ผิด) → I และ II', en: 'Sorted: 5, 8, 12, **12**, 12, 30, 41. Median 12, mode 12 (I true). Mean `120/7 ≈ 17.1` > 12, because the high values 30 and 41 pull the mean up (II true). Range `41 − 5 = 36`, not less than 35 (III false) → I and II only.' },
      lesson: L('statistics'),
    },
    {
      id: 's15',
      q: { th: 'เวลาแท็กซี่ออก 10 เที่ยว (นาที): 14, 15, 15, 16, 18, 18, 18, 20, 22, 30 ถ้าเพิ่มเที่ยวบินใหม่ที่ใช้เวลา 30 นาทีเข้าไป ค่าใดเปลี่ยน', en: 'Taxi-out times of 10 flights (minutes): 14, 15, 15, 16, 18, 18, 18, 20, 22, 30. If a new flight with a 30-minute taxi-out is added, which measures change?' },
      choices: [
        { th: 'ค่าเฉลี่ยและมัธยฐานเท่านั้น', en: 'The mean and the median only' },
        { th: 'ค่าเฉลี่ยเท่านั้น', en: 'The mean only' },
        { th: 'ค่าเฉลี่ยและพิสัยเท่านั้น', en: 'The mean and the range only' },
        { th: 'ค่าเฉลี่ย มัธยฐาน ฐานนิยม และพิสัย', en: 'The mean, median, mode and range' },
      ],
      answer: 1,
      explain: { th: 'มัธยฐาน: 10 ค่า → `(18 + 18)/2 = 18` เป็น 11 ค่า → ตัวที่ 6 = 18 (ไม่เปลี่ยน) ฐานนิยม: 18 ยังซ้ำ 3 ครั้ง ส่วน 30 ซ้ำแค่ 2 ครั้ง (ไม่เปลี่ยน) พิสัย: ค่ามากสุดยังเป็น 30 `30 − 14 = 16` (ไม่เปลี่ยน) ค่าเฉลี่ย: `186/10 = 18.6` → `216/11 ≈ 19.6` (เปลี่ยน) → ค่าเฉลี่ยเท่านั้น', en: 'Median: 10 values → `(18 + 18)/2 = 18`; 11 values → the 6th = 18 (no change). Mode: 18 still appears 3 times, 30 only twice (no change). Range: the maximum is still 30, `30 − 14 = 16` (no change). Mean: `186/10 = 18.6` → `216/11 ≈ 19.6` (changes) → the mean only.' },
      lesson: L('statistics'),
    },
    {
      id: 's16',
      q: { th: 'ชั่วโมงบินเดือนนี้ของนักบิน 9 คน: 42, 55, 58, 60, 61, 63, 65, 68, 97 ภายหลังพบว่า 97 บันทึกผิด ค่าที่ถูกคือ 13 ถ้าแก้ค่า ข้อใดอธิบายผลได้ถูกต้อง', en: 'This month\'s flight hours for 9 pilots: 42, 55, 58, 60, 61, 63, 65, 68, 97. The 97 turns out to be an error; the correct value is 13. When it is corrected, which statement is true?' },
      choices: [
        { th: 'ค่าเฉลี่ยเปลี่ยนมากที่สุด ส่วนพิสัยไม่เปลี่ยนเลย', en: 'The mean changes the most, and the range does not change at all.' },
        { th: 'พิสัยเปลี่ยนมากที่สุด', en: 'The range changes the most.' },
        { th: 'มัธยฐานเปลี่ยนมากที่สุด', en: 'The median changes the most.' },
        { th: 'ไม่มีค่าใดเปลี่ยน', en: 'None of the three changes.' },
      ],
      answer: 0,
      explain: { th: 'พิสัย: ก่อน `97 − 42 = 55` หลัง (13, 42, …, 68) `68 − 13 = 55` เท่าเดิม! มัธยฐาน: ตัวที่ 5 จาก 61 เป็น 60 (เปลี่ยน 1) ค่าเฉลี่ย: `569/9 ≈ 63.2` → `485/9 ≈ 53.9` (เปลี่ยน ≈ 9.3) → ค่าเฉลี่ยเปลี่ยนมากที่สุด อย่ารีบตอบว่าพิสัยเปลี่ยน ต้องคิดทั้งค่ามากสุดและน้อยสุดใหม่', en: 'Range: before `97 − 42 = 55`; after (13, 42, …, 68) `68 − 13 = 55`, unchanged! Median: the 5th value goes from 61 to 60 (a change of 1). Mean: `569/9 ≈ 63.2` → `485/9 ≈ 53.9` (a change of ≈ 9.3) → the mean changes the most. Do not assume the range changes: recompute both the max and the min.' },
      lesson: L('statistics'),
    },
    {
      id: 's17',
      q: { th: 'สุ่มเที่ยวบิน 60 เที่ยว พบว่ามัธยฐานของเวลาล่าช้าคือ 7 นาที ข้อใดต้องเป็นจริง', en: 'A random sample of 60 flights has a median delay of 7 minutes. Which statement must be true?' },
      choices: [
        { th: 'เวลาล่าช้ารวมของ 60 เที่ยวคือ 420 นาที', en: 'The total delay of the 60 flights is 420 minutes.' },
        { th: 'อย่างน้อยครึ่งหนึ่งของเที่ยวบินในตัวอย่างล่าช้า 7 นาทีหรือมากกว่า', en: 'At least half of the flights in the sample were delayed by 7 minutes or more.' },
        { th: 'ค่าเฉลี่ยของเวลาล่าช้าคือ 7 นาที', en: 'The mean delay is 7 minutes.' },
        { th: 'เที่ยวบินที่ล่าช้ามากที่สุดกับน้อยที่สุดต่างกัน 7 นาที', en: 'The longest and shortest delays differ by 7 minutes.' },
      ],
      answer: 1,
      explain: { th: 'นิยามของมัธยฐาน: อย่างน้อยครึ่งหนึ่ง ≥ มัธยฐาน และอย่างน้อยครึ่งหนึ่ง ≤ มัธยฐาน ผลรวม (420 = 60 × 7) ใช้ได้เฉพาะเมื่อ 7 เป็นค่าเฉลี่ย ซึ่งโจทย์ไม่ได้บอก และผลต่างมากสุด − น้อยสุดคือพิสัย ไม่ใช่มัธยฐาน', en: 'By definition, at least half the values are ≥ the median and at least half are ≤ it. A total of 420 = 60 × 7 would need 7 to be the mean, which is not given, and max − min is the range, not the median.' },
      lesson: L('statistics'),
    },
  ],
};

// ── Ch. 26 · Statistics II ─────────────────────────────────────────────────

const statistics2: Lesson = {
  id: 'statistics-2',
  title: { th: 'สถิติ 2: ตัวอย่าง เส้นแนวโน้ม และการสรุปผล (Statistics II)', en: 'Statistics II: samples, best-fit lines and conclusions' },
  summary: {
    th: 'ประชากรกับตัวอย่าง การสุ่มและอคติ การใช้สัดส่วนในตัวอย่างประมาณประชากร เส้นแนวโน้ม (ทำนาย ส่วนเหลือ ความชัน จุดตัดแกน y) ค่าคลาดเคลื่อน ช่วงความเชื่อมั่น และการออกแบบการทดลอง: การสุ่มเลือกกับการสุ่มจัดกลุ่ม ความสัมพันธ์กับเหตุและผล',
    en: 'Population vs sample, random sampling and bias, scaling a sample proportion up to a population, lines of best fit (prediction, residuals, slope, y-intercept), margin of error, confidence intervals, and experimental design: random selection vs random assignment, association vs causation.',
  },
  minutes: 30,
  group: MATH.data,
  ref: PANDA(26),
  covers: ['P26:statistical-sampling', 'P26:using-and-interpreting-the-line-of-best-fit', 'P26:margin-of-error', 'P26:confidence-intervals', 'P26:experimental-design-and-conclusions'],
  blocks: [
    {
      kind: 'terms',
      items: [
        { en: 'Population', th: 'ประชากร (ทุกหน่วยที่เราอยากรู้)' },
        { en: 'Sample / random sample', th: 'ตัวอย่าง / ตัวอย่างสุ่ม (ทุกหน่วยในประชากรมีโอกาสถูกเลือกเท่ากัน)' },
        { en: 'Sample mean / population mean', th: 'ค่าเฉลี่ยของตัวอย่าง / ค่าเฉลี่ยของประชากร (ค่าจริง)' },
        { en: 'Bias', th: 'อคติ (วิธีเก็บข้อมูลทำให้ผลเอียงไปทางหนึ่งเสมอ)' },
        { en: 'Line of best fit / trend line', th: 'เส้นแนวโน้ม (เส้นตรงที่เข้ากับจุดมากที่สุด)' },
        { en: 'Predicted value', th: 'ค่าทำนาย (ค่า y บนเส้น)' },
        { en: 'Residual', th: 'ส่วนเหลือ = ค่าจริง − ค่าทำนาย' },
        { en: 'Extrapolation', th: 'การทำนายนอกช่วงข้อมูล (เสี่ยง)' },
        { en: 'Margin of error', th: 'ค่าคลาดเคลื่อน (ระยะ ± รอบค่าประมาณ)' },
        { en: 'Confidence interval', th: 'ช่วงความเชื่อมั่น (ช่วงที่ค่าจริงน่าจะอยู่)' },
        { en: 'Observational study / experiment', th: 'การศึกษาเชิงสังเกต / การทดลอง (ผู้วิจัยกำหนดการรักษาเอง)' },
        { en: 'Random assignment', th: 'การสุ่มจัดเข้ากลุ่ม (ทำให้สรุปเหตุและผลได้)' },
        { en: 'Association (correlation) / causation', th: 'ความสัมพันธ์ / เหตุและผล' },
        { en: 'Placebo / control group', th: 'ยาหลอก / กลุ่มควบคุม' },
        { en: 'Generalize', th: 'สรุปผลไปถึงทั้งประชากร' },
      ],
    },

    { kind: 'heading', text: { th: '1. การสุ่มตัวอย่าง (Statistical sampling)', en: '1. Statistical sampling' } },
    {
      kind: 'text',
      body: {
        th: 'เป้าหมายของสถิติคือ **ประมาณค่าของประชากรจากข้อมูลที่มีจำกัด** เราสำรวจทุกหน่วยไม่ได้ (แพง ใช้เวลานาน และพอสำรวจเสร็จข้อมูลก็เก่าแล้ว) จึงเลือก **ตัวอย่าง (sample)** มาวัด แล้วใช้ **ค่าเฉลี่ยของตัวอย่าง** ประมาณ **ค่าเฉลี่ยของประชากร**\n\nตัวอย่างที่ดีต้องเป็นแบบนี้\n\n- **สุ่ม (random):** ทุกหน่วยในประชากรมีโอกาสถูกเลือกเท่ากัน ปัจจัยอื่นที่เราไม่ได้วัดจะ "เฉลี่ยหักล้างกัน" ไป\n- **มาจากประชากรที่สนใจจริง:** อยากรู้อาหารที่นักศึกษาปี 1 ชอบ ต้องสุ่มจาก **นักศึกษาปี 1 ทั้งหมด** ไม่ใช่ทั้งมหาวิทยาลัย และไม่ใช่เฉพาะคนในโรงอาหารแห่งเดียว\n- **ใหญ่พอ:** ตัวอย่างใหญ่ให้ค่าประมาณแม่นกว่า แต่ **ขนาดใหญ่แก้อคติไม่ได้** ตัวอย่าง 2,000 คนจากโพลออนไลน์ที่คนเลือกตอบเองยังเอียงอยู่ดี\n\nอคติที่พบบ่อย: เลือกจากคนที่หาง่าย (convenience) ให้คนอาสาตอบเอง (voluntary response) หรือสุ่มจากประชากรผิดกลุ่ม\n\n**ใช้สัดส่วนจากตัวอย่างประมาณประชากร:** ถ้าตัวอย่างสุ่ม 800 คน มี 120 คนที่มีโดรน และประชากรทั้งหมด 30,000 คน คาดว่ามี `30,000 × 120/800 = 4,500` คน ถ้าถามว่า "B ได้มากกว่า A กี่คน" ให้คูณผลต่างของสัดส่วนกับประชากร',
        en: 'The goal of statistics is to **estimate something about a population from limited data**. We cannot measure everyone (too costly, too slow, and the data would be stale by the time we finished), so we measure a **sample** and use the **sample mean** to estimate the **population mean**.\n\nA good sample is:\n\n- **Random:** every member of the population has the same chance of being picked, so the factors we did not measure "average out".\n- **Drawn from the population you actually care about:** to learn what first-year students like to eat, sample from **all first-year students**, not the whole university and not just one dining hall.\n- **Big enough:** a larger sample gives a more precise estimate, but **size never cures bias**. 2,000 people answering an online poll by choice are still a skewed group.\n\nCommon biases: picking whoever is easy to reach (convenience), letting people volunteer (voluntary response), or sampling the wrong population.\n\n**Scaling a sample proportion up to the population:** if 120 of a random sample of 800 own a drone and the population is 30,000, expect `30,000 × 120/800 = 4,500`. For "how many more votes will B get than A", multiply the difference of the proportions by the population.',
      },
    },
    { kind: 'formula', label: { th: 'ประมาณจำนวนในประชากรจากตัวอย่าง', en: 'Estimating a population count from a sample' }, expr: 'expected count = N × (count in sample / sample size)', vars: [{ sym: 'N', meaning: { th: 'ขนาดของประชากรทั้งหมด', en: 'size of the whole population' } }] },

    { kind: 'heading', text: { th: '2. ใช้และตีความเส้นแนวโน้ม (Using and interpreting the line of best fit)', en: '2. Using and interpreting the line of best fit' } },
    {
      kind: 'text',
      body: {
        th: '**เส้นแนวโน้ม** เป็นเส้นตรงที่ลากผ่านกลางกลุ่มจุดในแผนภาพการกระจาย ใช้แทนความสัมพันธ์โดยรวม\n\n- **ทำนาย:** "ที่ x = 6 คาดว่า y เท่าไร" → ขึ้นจาก x ไปชน **เส้น** แล้วอ่าน y บนเส้น ไม่ใช่อ่านจุดข้อมูลที่อยู่ใกล้ ๆ\n- **ส่วนเหลือ (residual) = ค่าจริง − ค่าทำนาย:** จุด **เหนือเส้น** = ค่าจริงมากกว่าที่ทำนาย (ส่วนเหลือบวก) จุด **ใต้เส้น** = น้อยกว่า (ลบ) "มีกี่คนที่มากกว่าที่เส้นทำนาย" → นับจุดเหนือเส้นที่ค่า x นั้น\n- **จุดที่ไกลเส้นที่สุด** = ส่วนเหลือมากที่สุด (วัดในแนวตั้ง) มักเป็นค่าผิดปกติ **จุดที่ทำนายได้ดีที่สุด** คือจุดที่ใกล้เส้นที่สุด\n- **ความชัน (slope)** = **การเปลี่ยนแปลงที่ทำนายของ y เมื่อ x เพิ่มขึ้น 1 หน่วย** ต้องมีคำว่า "ทำนาย/คาดว่า" ทิศทาง (เพิ่ม/ลด) และหน่วยของทั้งสองแกน ถ้าทั้งสองแกนเป็น "พันดอลลาร์" หน่วยพันตัดกัน: ความชัน 1.8 ของกราฟเงินที่ประหยัดค่าน้ำมันได้ (แกน y) เทียบกับเงินที่ลงทุนปรับปรุงเครื่องยนต์ (แกน x) = คาดว่าประหยัดได้เพิ่มราว $1.8 ต่อเงินลงทุนที่เพิ่ม $1 (ไม่ใช่ $1,800)\n- **ความชันจากสองจุดบนเส้น:** `m = (y₂ − y₁)/(x₂ − x₁)` เลือกจุดที่เส้นผ่านจุดตัดตารางพอดี\n- **จุดตัดแกน y (y-intercept)** = **ค่า y ที่ทำนายเมื่อ x = 0** หลายครั้งไม่มีความหมายในชีวิตจริง (น้ำหนักเครื่องบิน 0 ตัน) เพราะเป็นการทำนายนอกช่วงข้อมูล\n\n**ข้อควรระวังในการใช้เส้นแนวโน้ม**\n\n- **ทำนายนอกช่วงข้อมูล (extrapolation):** ข้อมูลมีแค่ x = 2–10 ชั่วโมง อย่าเอาเส้นไปทำนายที่ x = 40\n- **ค่าผิดปกติ** ดึงเส้นให้เอียงได้ ถ้าเป็นกรณีพิเศษควรตัดออก\n- **ข้อมูลจริงอาจไม่ใช่เส้นตรง:** การเติบโตแบบดอกเบี้ยทบต้นช่วงแรกดูเหมือนเส้นตรง แต่เป็นเลขชี้กำลัง',
        en: 'A **line of best fit** is a straight line through the middle of the dots on a scatterplot, standing for the overall relationship.\n\n- **Predict:** "what y is expected at x = 6?" → go up from x to the **line** and read y on the line, not a nearby data point.\n- **Residual = actual − predicted:** a dot **above the line** is higher than predicted (positive residual); **below** is lower (negative). "How many were greater than predicted?" → count the dots above the line at that x.\n- **The dot farthest from the line** has the largest residual (measured vertically) and is often an outlier. The dot **best predicted** by the line is the one closest to it.\n- **Slope** = **the predicted change in y for each 1-unit increase in x**. Say "predicted/expected", the direction (increase/decrease) and the units of both axes. If both axes are in thousands of dollars, the thousands cancel: on a graph of fuel savings (y) against money spent on engine upgrades (x), a slope of 1.8 means about $1.8 more saved for each extra $1 spent (not $1,800).\n- **Slope from two points on the line:** `m = (y₂ − y₁)/(x₂ − x₁)`. Pick points where the line crosses grid intersections exactly.\n- **y-intercept** = **the predicted y when x = 0**. It is often meaningless in real life (an aircraft weighing 0 tonnes) because it lies outside the data.\n\n**Dangers of using a best-fit line**\n\n- **Extrapolation:** the data cover only x = 2–10 hours; do not use the line to predict at x = 40.\n- **Outliers** can tilt the line; remove them if they are special cases.\n- **The real pattern may not be straight:** compound growth looks linear at first but is exponential.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'เส้นแนวโน้มและส่วนเหลือ', en: 'Best-fit line and residual' },
      expr: 'ŷ = mx + b      residual = y − ŷ      m = (y₂ − y₁)/(x₂ − x₁)',
      vars: [
        { sym: 'ŷ', meaning: { th: 'ค่าทำนาย (อ่านบนเส้น)', en: 'predicted value (read on the line)' } },
        { sym: 'm', meaning: { th: 'ความชัน: y ที่คาดว่าจะเปลี่ยนเมื่อ x เพิ่ม 1 หน่วย', en: 'slope: expected change in y per 1 unit of x' } },
        { sym: 'b', meaning: { th: 'จุดตัดแกน y: y ที่ทำนายเมื่อ x = 0', en: 'y-intercept: predicted y when x = 0' } },
      ],
    },
    {
      kind: 'figure',
      id: 'mda-scatter',
      params: { pick: 8, shift: 0, x: 6 },
      caption: {
        th: 'เลือกจุดหนึ่งแล้วยกขึ้นหรือกดลง ดูเส้นแนวโน้มเอียงตามและส่วนเหลือ (เส้นประส้ม) เปลี่ยน แล้วเลื่อน "ทำนายที่ x" ออกนอกแถบฟ้า ช่องขวาจะเตือนว่าเป็นการทำนายนอกช่วงข้อมูล',
        en: 'Pick a point and push it up or down: the best-fit line tilts and its residual (orange dashes) changes. Then slide "predict at x" outside the shaded band and the readout warns that you are extrapolating.',
      },
    },

    { kind: 'heading', text: { th: '3. ค่าคลาดเคลื่อน (Margin of error)', en: '3. Margin of error' } },
    {
      kind: 'text',
      body: {
        th: 'ค่าประมาณจากตัวอย่างไม่ตรงค่าจริงเป๊ะ จึงบอกพร้อม **ค่าคลาดเคลื่อน** เช่น "ราคาเฉลี่ย $120,000 ค่าคลาดเคลื่อน $8,000" แปลว่าค่าเฉลี่ยจริงน่าจะอยู่ระหว่าง $112,000 ถึง $128,000 (ช่วงนี้คือ **ช่วงความเชื่อมั่น**)\n\nค่าคลาดเคลื่อนขึ้นกับสองอย่าง\n\n- **ขนาดตัวอย่าง:** ยิ่งใหญ่ ยิ่งแคบ ค่าคลาดเคลื่อนแปรผกผันกับ `√n` คร่าว ๆ: **เพิ่มตัวอย่าง 4 เท่า ค่าคลาดเคลื่อนเหลือครึ่งเดียว** (ไม่ใช่เหลือ 1/4)\n- **ความแปรปรวนของข้อมูล (SD):** ข้อมูลกระจายมาก → ค่าคลาดเคลื่อนมาก กลุ่มที่คล้ายกัน (เช่น ลูกเรือที่ทำงานตามตารางเวรเดียวกัน) ให้ค่าคลาดเคลื่อนเล็กกว่า\n- (เพิ่มเติม) ถ้าต้องการ **ระดับความเชื่อมั่นสูงขึ้น** เช่น 99% แทน 95% ช่วงจะ **กว้างขึ้น**\n\nเราคุมความแปรปรวนไม่ค่อยได้ แต่คุมขนาดตัวอย่างได้ ที่ไม่ใช้ตัวอย่างใหญ่มากทุกครั้งเพราะแพงและใช้เวลา\n\n**เปรียบเทียบค่าประมาณสองค่า:** ดูช่วงของแต่ละค่า ถ้าช่วงทับกัน (54 ± 4 คือ 50–58 กับ 50 ± 3 คือ 47–53) ยังสรุปไม่ได้ว่าค่าจริงของกลุ่มแรกมากกว่า ส่วนค่าเฉลี่ยของตัวอย่างที่ต่างกัน 0.5 ไม่ได้แปลว่าค่าจริงต่างกัน 0.5 พอดี และถ้าสองตัวอย่างมีความแปรปรวนใกล้กัน ตัวที่ค่าคลาดเคลื่อนเล็กกว่าน่าจะมีขนาดตัวอย่างใหญ่กว่า',
        en: 'A sample estimate is never exactly right, so it comes with a **margin of error**: "mean price $120,000 with a margin of error of $8,000" means the true mean is likely between $112,000 and $128,000 (that range is the **confidence interval**).\n\nThe margin of error depends on two things:\n\n- **Sample size:** bigger → narrower. It shrinks roughly like `1/√n`: **4 times the sample halves the margin of error** (it does not quarter it).\n- **Variability of the data (SD):** more spread → larger margin. A group of similar people (e.g. crew working the same duty roster) gives a smaller margin.\n- (Also) a **higher confidence level**, say 99% instead of 95%, gives a **wider** interval.\n\nWe can rarely control the variability, but we can control the sample size. Huge samples are not always used because they cost time and money.\n\n**Comparing two estimates:** look at both intervals. If they overlap (54 ± 4 is 50–58 and 50 ± 3 is 47–53), you cannot conclude that the first group\'s true mean is larger. Sample means 0.5 apart do not mean the true means are exactly 0.5 apart. And if two samples have similar variability, the one with the smaller margin of error probably had the larger sample.',
      },
    },
    {
      kind: 'formula',
      label: { th: 'ค่าคลาดเคลื่อนโดยประมาณ (ระดับ 95%)', en: 'Approximate margin of error (95% level)' },
      expr: '{MOE} ≈ 1.96 · SD / √n      interval = estimate ± {MOE}',
      vars: [
        { sym: 'n', meaning: { th: 'ขนาดตัวอย่าง (n × 4 → MOE ÷ 2)', en: 'sample size (n × 4 → MOE ÷ 2)' } },
        { sym: 'SD', meaning: { th: 'ความแปรปรวนของข้อมูล', en: 'spread of the data' } },
      ],
    },
    {
      kind: 'figure',
      id: 'mda-moe',
      params: { n: 25, sd: 5 },
      caption: {
        th: 'แต่ละเส้นคือช่วงความเชื่อมั่นจากการสุ่มหนึ่งครั้ง เพิ่ม n ให้เป็น 4 เท่า (เช่น 25 → 100) แล้วดูช่วงแคบลงครึ่งหนึ่ง เพิ่ม SD แล้วช่วงกว้างขึ้น สังเกตว่าราว 19 ใน 20 ช่วงครอบค่าจริงไม่ว่า n เท่าไร',
        en: 'Each bar is the confidence interval from one sample. Make n four times bigger (25 → 100) and the bars halve in width; raise the SD and they widen. About 19 of 20 bars contain the true mean whatever n is.',
      },
    },

    { kind: 'heading', text: { th: '4. ช่วงความเชื่อมั่น (Confidence intervals)', en: '4. Confidence intervals' } },
    {
      kind: 'text',
      body: {
        th: 'ข้อสอบไม่ให้คำนวณ แต่ให้ **ตีความ** ถ้าสุ่มงานละลายน้ำแข็งเครื่องบิน (de-icing) 50 ครั้งที่สนามบินแห่งหนึ่งในฤดูหนาวนี้ ได้ช่วงความเชื่อมั่น 95% ของเวลาเฉลี่ยต่อครั้งเป็น 11.2 ถึง 12.6 นาที ข้อสรุปที่ถูกคือ\n\n**"มีความเป็นไปได้ (plausible) ว่าเวลาเฉลี่ยที่แท้จริงของงาน de-icing ทั้งหมดที่สนามบินนี้ในฤดูหนาวนี้ อยู่ระหว่าง 11.2 ถึง 12.6 นาที"**\n\nสิ่งที่ช่วงความเชื่อมั่น **ไม่ได้** บอก\n\n- **ไม่ได้พูดถึงข้อมูลแต่ละค่า:** พูดว่า "95% ของงาน de-icing ใช้เวลา 11.2–12.6 นาที" ผิด ช่วงนี้เป็นของ **ค่าเฉลี่ย** เท่านั้น งานแต่ละครั้งอาจใช้ 6 หรือ 20 นาทีก็ได้\n- **ไม่ได้ขยายไปนอกประชากรที่สุ่ม:** สุ่มในฤดูหนาวนี้ก็สรุปถึงฤดูหนาวก่อน ๆ หรือสิบปีที่ผ่านมาไม่ได้ สุ่มจากสนามบินนี้ก็สรุปถึงทุกสนามบินไม่ได้\n- **ไม่ได้แปลว่า "ช่วงนี้มีโอกาส 95% ที่จะครอบค่าจริง":** "95%" คือ **อัตราความสำเร็จของวิธี** ถ้าทำการสุ่มซ้ำหลาย ๆ ครั้ง (ครั้งละ 50 งาน) แต่ละครั้งจะได้ช่วงต่างกัน และราว 95% ของช่วงเหล่านั้นจะครอบค่าเฉลี่ยจริง\n\nระดับความเชื่อมั่นมีได้หลายระดับ (90%, 95%, 99%) ยิ่งสูงยิ่งต้องใช้ช่วงกว้าง',
        en: 'You never calculate one; you **interpret** it. If a random sample of 50 aircraft de-icing jobs at one airport this winter gives a 95% confidence interval of 11.2 to 12.6 minutes for the mean time per job, the correct conclusion is:\n\n**"It is plausible that the true mean time of all de-icing jobs at this airport this winter is between 11.2 and 12.6 minutes."**\n\nWhat a confidence interval does **not** say:\n\n- **Nothing about individual values:** "95% of de-icing jobs took 11.2–12.6 minutes" is wrong. The interval is about the **mean** only; a single job might take 6 or 20 minutes.\n- **Nothing beyond the population sampled:** jobs from this winter say nothing about earlier winters or the past decade; this airport says nothing about every airport.\n- **Not "a 95% chance this interval contains the true mean":** the 95% is **the success rate of the method**. Repeat the sampling many times (50 jobs each) and you get a different interval each time; about 95% of those intervals contain the true mean.\n\nThere are other levels (90%, 95%, 99%); the higher the level, the wider the interval must be.',
      },
    },

    { kind: 'heading', text: { th: '5. การออกแบบการทดลองและการสรุปผล (Experimental design and conclusions)', en: '5. Experimental design and conclusions' } },
    {
      kind: 'text',
      body: {
        th: '**ความสัมพันธ์ไม่ใช่เหตุและผล (association ≠ causation):** ถ้าสุ่มนักเรียนการบินที่นั่งสมาธิทุกวัน 150 คน กับที่ไม่นั่งสมาธิ 150 คน แล้วพบว่ากลุ่มแรกสอบเครื่องฝึกบินได้ดีกว่า สรุปได้แค่ว่า **"การนั่งสมาธิมีความสัมพันธ์ทางบวกกับคะแนนสอบ"** ไม่ได้แปลว่าการนั่งสมาธิทำให้คะแนนดีขึ้น อาจมี **ตัวแปรแฝง (confounding)** เช่น คนที่นั่งสมาธิทุกวันมีวินัยกว่าอยู่แล้ว\n\nสองคำที่ต้องแยกให้ออก\n\n- **สุ่มเลือก (random selection / sampling):** เลือกผู้เข้าร่วมแบบสุ่มจากประชากร → **สรุปไปถึงประชากรนั้นได้ (generalize)**\n- **สุ่มจัดกลุ่ม (random assignment):** ผู้วิจัยสุ่มว่าใครได้การรักษาแบบไหน (เช่น โยนเหรียญทีละคน) → **สรุปเหตุและผลได้ (causation)** เพราะปัจจัยอื่นกระจายเท่า ๆ กันทั้งสองกลุ่ม\n\nสี่กรณี\n\n- **ไม่สุ่มเลือก & ไม่สุ่มจัดกลุ่ม:** สรุปถึงประชากรไม่ได้ และสรุปเหตุและผลไม่ได้ (เช่น ให้ครีมตัวใหม่กับผู้ป่วยคลินิก A ให้ครีมหลอกกับคลินิก B)\n- **ไม่สุ่มเลือก & สุ่มจัดกลุ่ม:** สรุปเหตุและผลได้ แต่เฉพาะกับกลุ่มแบบผู้เข้าร่วม สรุปถึงทุกคนไม่ได้\n- **สุ่มเลือก & ไม่สุ่มจัดกลุ่ม:** สรุปความสัมพันธ์ถึงประชากรได้ แต่สรุปเหตุและผลไม่ได้ (คนเลือกกลุ่มเอง อาจต่างกันตั้งแต่แรก)\n- **สุ่มเลือก & สุ่มจัดกลุ่ม:** สรุปได้ทั้งเหตุและผล และสรุปถึงประชากรได้\n\nข้อสรุปที่ **ผิดเสมอ:** "ทุกคนที่ทำ X จะได้ผล Y แน่นอน" (สถิติเป็นการสรุปภาพรวม ไม่ใช่การรับประกันรายบุคคล) และข้อสรุปเกี่ยวกับสิ่งที่ไม่ได้วัด (เช่น นั่งสมาธินานแค่ไหนถึงจะดี) การให้ผู้เข้าร่วม **แบ่งกลุ่มกันเอง** แล้วค่อยโยนเหรียญเลือกกลุ่ม ไม่ใช่การสุ่มจัดกลุ่ม เพราะเพื่อนอาจเลือกอยู่กลุ่มเดียวกัน',
        en: '**Association is not causation.** If researchers randomly pick 150 cadets who meditate daily and 150 who do not, and the meditators score better on simulator checks, the only safe conclusion is **"there is a positive association between meditation and check scores"**. It does not show that meditation causes better scores; a **confounding** factor may be at work (daily meditators may simply be more disciplined).\n\nTwo terms to keep apart:\n\n- **Random selection (sampling):** participants are picked at random from a population → results **generalize** to that population.\n- **Random assignment:** the researchers randomly decide who gets which treatment (e.g. a coin toss for each person) → you can conclude **cause and effect**, because other factors spread evenly over the groups.\n\nFour cases:\n\n- **Not randomly selected & not randomly assigned:** no generalizing and no causation (e.g. a new cream for clinic A\'s patients, a placebo cream for clinic B\'s).\n- **Not randomly selected & randomly assigned:** causation, but only for people like the participants; no generalizing to everyone.\n- **Randomly selected & not randomly assigned:** the association generalizes to the population, but no causation (people chose their own group and may differ from the start).\n- **Randomly selected & randomly assigned:** causation, and it generalizes to the population.\n\nConclusions that are **always wrong**: "everyone who does X will certainly get Y" (statistics describes groups; it guarantees nothing for an individual), and claims about something never measured (such as how long people meditate). Letting participants **split themselves** into groups and then tossing a coin to pick the treated group is not random assignment, because friends may choose to stay together.',
      },
    },
    {
      kind: 'table',
      caption: { th: 'สรุปได้อะไรจากการออกแบบแต่ละแบบ', en: 'What each design lets you conclude' },
      head: ['', { th: 'สุ่มจัดกลุ่ม', en: 'Randomly assigned' }, { th: 'ไม่สุ่มจัดกลุ่ม', en: 'Not randomly assigned' }],
      rows: [
        [{ th: 'สุ่มเลือก', en: 'Randomly selected' }, { th: 'เหตุและผล + สรุปถึงประชากร', en: 'Causation + generalize' }, { th: 'แค่ความสัมพันธ์ + สรุปถึงประชากร', en: 'Association only + generalize' }],
        [{ th: 'ไม่สุ่มเลือก', en: 'Not randomly selected' }, { th: 'เหตุและผล เฉพาะกลุ่มที่ศึกษา', en: 'Causation, for the study group only' }, { th: 'แค่ความสัมพันธ์ เฉพาะกลุ่มที่ศึกษา', en: 'Association only, study group only' }],
      ],
    },

    {
      kind: 'example',
      q: {
        th: 'สุ่มผู้โดยสาร 400 คน: ชอบที่นั่งริมทางเดิน 152 คน ริมหน้าต่าง 196 คน ไม่มีความชอบ 52 คน สายการบินมีผู้โดยสาร 25,000 คนต่อสัปดาห์ คาดว่าผู้ที่ชอบริมหน้าต่างจะมากกว่าผู้ที่ชอบริมทางเดินกี่คนต่อสัปดาห์',
        en: 'In a random sample of 400 passengers, 152 prefer an aisle seat, 196 a window seat and 52 have no preference. The airline carries 25,000 passengers a week. About how many more passengers a week are expected to prefer a window than an aisle?',
      },
      choices: ['1,100', '2,750', '9,500', '12,250', NONE],
      answer: 1,
      steps: [
        { th: 'ผลต่างในตัวอย่าง `196 − 152 = 44` คน จาก 400 คน', en: 'Difference in the sample: `196 − 152 = 44` out of 400.' },
        { th: 'ขยายไปทั้งประชากร `25,000 × 44/400 = 2,750` คน ตอบ B', en: 'Scale up: `25,000 × 44/400 = 2,750`. Answer B.' },
        { th: 'ตัวลวง: 12,250 = `25,000 × 196/400` (ริมหน้าต่างอย่างเดียว), 9,500 = `25,000 × 152/400` (ริมทางเดินอย่างเดียว), 1,100 = `44 × 25` (หาร 25,000 ด้วย 1,000 แทน 400)', en: 'Traps: 12,250 = `25,000 × 196/400` (window only); 9,500 = `25,000 × 152/400` (aisle only); 1,100 = `44 × 25` (dividing 25,000 by 1,000 instead of 400).' },
      ],
      calc: { got: () => (25000 * (196 - 152)) / 400, want: 2750 },
    },
    {
      kind: 'example',
      q: {
        th: 'เส้นแนวโน้มของน้ำมันที่ใช้ (kg) เทียบกับระยะบิน (km) ผ่านจุด (200, 1,500) และ (600, 3,100) จากเส้นนี้ เที่ยวบิน 450 km คาดว่าจะใช้น้ำมันกี่กิโลกรัม',
        en: 'A line of best fit for fuel burned (kg) against flight distance (km) passes through (200, 1,500) and (600, 3,100). Based on the line, how much fuel is a 450 km flight predicted to burn?',
      },
      choices: ['2,300 kg', '1,800 kg', '2,500 kg', '3,300 kg', NONE],
      answer: 2,
      steps: [
        { th: 'ความชัน `m = (3,100 − 1,500)/(600 − 200) = 1,600/400 = 4` kg ต่อ km (คาดว่าใช้น้ำมันเพิ่ม 4 kg ทุก 1 km)', en: 'Slope `m = (3,100 − 1,500)/(600 − 200) = 1,600/400 = 4` kg per km (about 4 kg more fuel for each extra km).' },
        { th: 'จาก (200, 1,500) ไป x = 450 คือเพิ่ม 250 km: `ŷ = 1,500 + 4 × 250 = 2,500 kg` ตอบ C', en: 'From (200, 1,500) to x = 450 is 250 km more: `ŷ = 1,500 + 4 × 250 = 2,500 kg`. Answer C.' },
        { th: 'ตัวลวง: 2,300 = ค่ากลางของ 1,500 กับ 3,100 (450 ไม่ใช่จุดกึ่งกลาง), 1,800 = `4 × 450` ลืมจุดตัดแกน y (เส้นคือ `ŷ = 4x + 700`), 3,300 = `1,500 + 4 × 450` บวกทั้ง x แทนส่วนที่เพิ่ม', en: 'Traps: 2,300 is halfway between 1,500 and 3,100 (450 is not the midpoint); 1,800 = `4 × 450` forgets the intercept (the line is `ŷ = 4x + 700`); 3,300 = `1,500 + 4 × 450` adds the whole x instead of the change.' },
      ],
      calc: { got: () => 1500 + ((3100 - 1500) / (600 - 200)) * (450 - 200), want: 2500 },
    },
    {
      kind: 'example',
      q: {
        th: 'เส้นแนวโน้ม `ŷ = 0.004x + 1.2` ทำนายน้ำมันที่ใช้ (ตัน) จากระยะบิน x (km) เที่ยวบิน 800 km ใช้น้ำมันจริง 4.8 ตัน ส่วนเหลือของเที่ยวบินนี้เท่ากับเท่าใด',
        en: 'The best-fit line `ŷ = 0.004x + 1.2` predicts fuel burned (tonnes) from distance x (km). An 800 km flight actually burned 4.8 tonnes. What is the residual for this flight?',
      },
      choices: ['4.4 t', '−0.4 t', '5.2 t', '0.4 t', NONE],
      answer: 3,
      steps: [
        { th: 'ค่าทำนาย `ŷ = 0.004 × 800 + 1.2 = 3.2 + 1.2 = 4.4` ตัน', en: 'Predicted `ŷ = 0.004 × 800 + 1.2 = 3.2 + 1.2 = 4.4` tonnes.' },
        { th: 'ส่วนเหลือ = จริง − ทำนาย `= 4.8 − 4.4 = 0.4` ตัน (บวก แปลว่าจุดอยู่เหนือเส้น ใช้น้ำมันมากกว่าที่ทำนาย) ตอบ D', en: 'Residual = actual − predicted `= 4.8 − 4.4 = 0.4` tonnes (positive: the dot is above the line, more fuel than predicted). Answer D.' },
        { th: 'ตัวลวง: −0.4 คือลบกลับด้าน (ทำนาย − จริง), 4.4 คือค่าทำนาย, 5.2 คือบวกจริงกับ 0.4 อีกที', en: 'Traps: −0.4 subtracts the wrong way (predicted − actual); 4.4 is the prediction; 5.2 adds 0.4 to the actual value.' },
      ],
      calc: { got: () => 4.8 - (0.004 * 800 + 1.2), want: 0.4, tol: 1e-9 },
    },
    {
      kind: 'example',
      q: {
        th: 'สุ่มการลงจอดของ A320 60 ครั้งที่สนามบินแห่งหนึ่งในเดือนที่แล้ว ได้ช่วงความเชื่อมั่น 95% ของระยะลงจอดเฉลี่ยเป็น 1,420 ถึง 1,500 เมตร ข้อสรุปใดเหมาะสมที่สุด',
        en: 'A random sample of 60 A320 landings at one airport last month gives a 95% confidence interval of 1,420 to 1,500 m for the mean landing distance. Which conclusion is most appropriate?',
      },
      choices: [
        { th: 'มีความเป็นไปได้ว่าระยะลงจอดเฉลี่ยที่แท้จริงของการลงจอด A320 ทั้งหมดที่สนามบินนี้ในเดือนที่แล้วอยู่ระหว่าง 1,420 ถึง 1,500 m', en: 'It is plausible that the true mean landing distance of all A320 landings at this airport last month is between 1,420 and 1,500 m.' },
        { th: '95% ของการลงจอด A320 ที่สนามบินนี้ในเดือนที่แล้วใช้ระยะ 1,420 ถึง 1,500 m', en: '95% of the A320 landings at this airport last month used between 1,420 and 1,500 m.' },
        { th: 'มีความเป็นไปได้ว่าระยะลงจอดเฉลี่ยของเครื่องบินทุกแบบที่สนามบินนี้อยู่ระหว่าง 1,420 ถึง 1,500 m', en: 'It is plausible that the mean landing distance of all aircraft types at this airport is between 1,420 and 1,500 m.' },
        { th: 'มีความเป็นไปได้ว่าระยะลงจอดเฉลี่ยของ A320 ที่สนามบินนี้ตลอดปีที่ผ่านมาอยู่ระหว่าง 1,420 ถึง 1,500 m', en: 'It is plausible that the mean A320 landing distance at this airport over the past year is between 1,420 and 1,500 m.' },
        NONE,
      ],
      answer: 0,
      steps: [
        { th: 'ช่วงความเชื่อมั่นพูดถึง **ค่าเฉลี่ยที่แท้จริง** ของ **ประชากรที่สุ่มมา** เท่านั้น: A320, สนามบินนี้, เดือนที่แล้ว → ตอบ A', en: 'A confidence interval is about the **true mean** of **the population sampled**: A320s, this airport, last month → Answer A.' },
        { th: 'B พูดถึงการลงจอดแต่ละครั้ง (ไม่ใช่ค่าเฉลี่ย) C ขยายไปเครื่องบินทุกแบบ D ขยายไปทั้งปี ทั้งหมดเกินกว่าข้อมูลที่เก็บ', en: 'B talks about individual landings (not the mean); C widens to all aircraft types; D widens to a whole year. All go beyond the data collected.' },
      ],
    },
    {
      kind: 'example',
      q: {
        th: 'ผู้วิจัยรับอาสาสมัคร 200 คนที่สนามบินแห่งหนึ่ง แล้ว **สุ่มจัด** ให้ครึ่งหนึ่งได้ยาแก้อาการเจ็ตแล็กชนิดใหม่ อีกครึ่งได้ยาหลอก กลุ่มที่ได้ยาใหม่มีอาการเจ็ตแล็กน้อยกว่าอย่างมีนัยสำคัญ ข้อสรุปใดเหมาะสมที่สุด',
        en: 'Researchers recruit 200 volunteers at one airport and **randomly assign** half to a new jet-lag pill and half to a placebo. The pill group reports significantly less jet lag. Which conclusion is most appropriate?',
      },
      choices: [
        { th: 'ยาใหม่ลดอาการเจ็ตแล็กของนักเดินทางทุกคนทั่วโลก', en: 'The pill reduces jet lag for all travellers worldwide.' },
        { th: 'ยาใหม่ทำให้อาการเจ็ตแล็กลดลงสำหรับคนแบบอาสาสมัครในการศึกษา แต่สรุปไปถึงนักเดินทางทั้งหมดไม่ได้', en: 'The pill reduces jet lag for people like the study\'s volunteers, but the result cannot be generalized to all travellers.' },
        { th: 'สรุปได้แค่ว่ามีความสัมพันธ์ บอกไม่ได้ว่ายาทำให้อาการลดลง', en: 'There is only an association; the pill cannot be said to cause anything.' },
        { th: 'นักเดินทางทุกคนที่กินยานี้จะมีอาการเจ็ตแล็กน้อยลงแน่นอน', en: 'Every traveller who takes the pill will certainly have less jet lag.' },
        NONE,
      ],
      answer: 1,
      steps: [
        { th: '**สุ่มจัดกลุ่ม** → สรุปเหตุและผลได้ (ตัด C ทิ้ง)', en: '**Randomly assigned** → cause and effect can be concluded (rules out C).' },
        { th: '**ไม่ได้สุ่มเลือก** (อาสาสมัครที่สนามบินเดียว) → สรุปถึงนักเดินทางทั้งหมดไม่ได้ (ตัด A) และสถิติไม่รับประกันรายบุคคล (ตัด D) → ตอบ B', en: '**Not randomly selected** (volunteers at one airport) → no generalizing to all travellers (rules out A), and statistics guarantees nothing for individuals (rules out D) → Answer B.' },
      ],
    },

    {
      kind: 'check',
      q: { th: 'สายการบินอยากรู้ความพึงพอใจเฉลี่ยของผู้โดยสาร **ชั้นธุรกิจ** ในปีที่แล้ว วิธีใดให้ผลน่าเชื่อถือที่สุด', en: 'An airline wants the average satisfaction of its **business-class** passengers last year. Which method gives the most valid result?' },
      choices: [
        { th: 'สุ่มผู้โดยสาร 500 คนจากทุกชั้นโดยสารในปีที่แล้ว', en: 'A random sample of 500 passengers from all cabins last year' },
        { th: 'ผู้โดยสาร 2,000 คนที่เลือกตอบโพลออนไลน์เอง', en: '2,000 passengers who chose to answer an online poll' },
        { th: 'สุ่มผู้โดยสารชั้นธุรกิจ 500 คนจากปีที่แล้ว', en: 'A random sample of 500 business-class passengers from last year' },
        { th: 'สุ่มผู้โดยสารชั้นธุรกิจ 300 คนจากเส้นทางเดียว', en: 'A random sample of 300 business-class passengers on one route' },
      ],
      answer: 2,
      why: { th: 'ต้องสุ่มจากประชากรที่สนใจ (ชั้นธุรกิจ ปีที่แล้ว ทุกเส้นทาง) ข้อแรกผิดกลุ่ม ข้อสองเป็นอาสาตอบเอง (อคติ แม้จะใหญ่) ข้อสี่แคบเกินไปแค่เส้นทางเดียว', en: 'Sample at random from the population of interest (business class, last year, all routes). The first is the wrong group; the second is self-selected (biased however large); the fourth covers only one route.' },
    },
    {
      kind: 'check',
      q: { th: 'ข้อใดน่าจะทำให้ค่าคลาดเคลื่อนของค่าประมาณลดลง', en: 'Which change is most likely to reduce the margin of error of an estimate?' },
      choices: [
        { th: 'ใช้ตัวอย่างเล็กลง', en: 'Using a smaller sample' },
        { th: 'สุ่มตัวอย่างที่ใหญ่ขึ้นจากประชากรเดิม', en: 'Taking a larger random sample from the same population' },
        { th: 'สุ่มจากประชากรที่ข้อมูลหลากหลายกว่า', en: 'Sampling from a more varied population' },
        { th: 'ใช้ระดับความเชื่อมั่นสูงขึ้นเป็น 99%', en: 'Using a higher confidence level of 99%' },
      ],
      answer: 1,
      why: { th: 'ตัวอย่างใหญ่ขึ้น → ค่าคลาดเคลื่อนเล็กลง ตัวอย่างเล็กลง ข้อมูลหลากหลายขึ้น และระดับความเชื่อมั่นสูงขึ้น ล้วนทำให้ช่วงกว้างขึ้น', en: 'A larger sample → a smaller margin. A smaller sample, more varied data and a higher confidence level all make the interval wider.' },
    },
    {
      kind: 'check',
      q: { th: 'แผนภาพการกระจายของค่าน้ำมันที่ประหยัดได้ต่อปี (แกน y, พันดอลลาร์) เทียบกับเงินที่ลงทุนปรับปรุงเครื่องยนต์ (แกน x, พันดอลลาร์) ของเครื่องบิน 20 ลำ มีเส้นแนวโน้มที่ความชัน 1.8 ข้อใดตีความความชันได้ดีที่สุด', en: 'A scatterplot of yearly fuel savings (y, thousands of dollars) against money spent on engine upgrades (x, thousands of dollars) for 20 aircraft has a best-fit slope of 1.8. Which is the best interpretation of the slope?' },
      choices: [
        { th: 'เงินที่ประหยัดได้คาดว่าเพิ่ม $1,800 ทุกเงินลงทุนที่เพิ่ม $1', en: 'Savings are expected to rise by $1,800 for each extra $1 spent on upgrades.' },
        { th: 'เงินลงทุนคาดว่าเพิ่ม $1.8 ทุกเงินที่ประหยัดได้เพิ่ม $1', en: 'Upgrade spending is expected to rise by $1.8 for each extra $1 of savings.' },
        { th: 'เงินที่ประหยัดได้ตามการทำนายของเครื่องบินที่ไม่ได้ลงทุนปรับปรุงเลย', en: 'The predicted savings of an aircraft with no upgrade spending.' },
        { th: 'เงินที่ประหยัดได้คาดว่าเพิ่มราว $1.8 ทุกเงินลงทุนที่เพิ่ม $1', en: 'Savings are expected to rise by about $1.8 for each extra $1 spent on upgrades.' },
      ],
      answer: 3,
      why: { th: 'ความชัน = y ที่เปลี่ยนต่อ x 1 หน่วย: 1.8 พันดอลลาร์ต่อ 1 พันดอลลาร์ = $1.8 ต่อ $1 (หน่วยพันตัดกัน) ข้อแรกลืมว่าแกน x ก็เป็นพัน ข้อสองสลับแกน ข้อสามคือจุดตัดแกน y', en: 'Slope = change in y per 1 unit of x: 1.8 thousand dollars per 1 thousand dollars = $1.8 per $1 (the thousands cancel). The first forgets the x-axis is in thousands too; the second swaps the axes; the third is the y-intercept.' },
    },
    {
      kind: 'check',
      q: { th: 'สายการบินสุ่มลูกเรือมา 120 คนเพื่อทดลองตารางเวรแบบใหม่ที่ช่วยลดความล้า ต้องตัดสินว่าใครได้ตารางใหม่ วิธีใดเป็นการสุ่มจัดกลุ่มที่ทำให้สรุปผลได้น่าเชื่อถือ', en: 'An airline randomly selects 120 cabin crew to trial a new anti-fatigue roster and must decide who gets it. Which method is a random assignment that supports a reliable conclusion?' },
      choices: [
        { th: 'ใส่ชื่อทุกคนในกล่องแล้วจับทีละใบ 60 ชื่อแรกที่จับได้ได้ตารางใหม่', en: 'Put every name in a box and draw them one by one; the first 60 names drawn get the new roster.' },
        { th: 'ลูกเรือที่ประจำฐานกรุงเทพฯ ได้ตารางใหม่', en: 'Crew based in Bangkok get the new roster.' },
        { th: 'ลูกเรือที่อาสาได้ตารางใหม่', en: 'Crew who volunteer get the new roster.' },
        { th: 'ให้ลูกเรือแบ่งทีมกันเองสองทีม แล้วโยนเหรียญเลือกทีมที่ได้ตารางใหม่', en: 'The crew split themselves into two teams; a coin toss picks which team gets the new roster.' },
      ],
      answer: 0,
      why: { th: 'ต้องสุ่ม **รายบุคคล** ข้อสองเลือกตามลักษณะ (ฐานต่างกัน งานต่างกันตั้งแต่แรก) ข้อสามคนเลือกเอง (คนที่อาสาอาจล้าน้อยหรือมากกว่าอยู่แล้ว) ข้อสี่ลูกเรือเลือกทีมเอง เพื่อนสนิทอาจอยู่ด้วยกัน การโยนเหรียญครั้งเดียวกับทีมที่จัดเองจึงไม่ใช่การสุ่มรายบุคคล', en: 'Each **individual** must be randomized. The second chooses by a trait (different bases differ from the start); the third lets people choose (volunteers may already be more or less tired); in the fourth the crew pick their own teams, so friends can stay together, and one coin toss over self-made teams is not individual randomization.' },
    },
    {
      kind: 'check',
      q: { th: 'ตัวอย่างสุ่ม 100 คนให้ค่าคลาดเคลื่อน 6 นาที ถ้าใช้ตัวอย่าง 400 คนจากประชากรเดิม (ความแปรปรวนเท่าเดิม) ค่าคลาดเคลื่อนจะประมาณเท่าใด', en: 'A random sample of 100 gives a margin of error of 6 minutes. With a sample of 400 from the same population (same variability), the margin of error is about how many minutes?' },
      choices: ['1.5', '12', '3', '24'],
      answer: 2,
      why: { th: 'ค่าคลาดเคลื่อนแปรผกผันกับ `√n`: n เพิ่ม 4 เท่า → `√4 = 2` → `6/2 = 3` นาที (1.5 คือหารด้วย 4, 12 และ 24 คือคิดว่าตัวอย่างใหญ่ขึ้นแล้วคลาดเคลื่อนมากขึ้น)', en: 'The margin shrinks like `1/√n`: n × 4 → `√4 = 2` → `6/2 = 3` minutes. (1.5 divides by 4; 12 and 24 wrongly grow with the sample.)' },
      calc: { got: () => 6 * Math.sqrt(100 / 400), want: 3 },
    },
    {
      kind: 'check',
      q: { th: 'ตัวอย่าง A ให้ค่าเฉลี่ย 54 นาที ค่าคลาดเคลื่อน 4 นาที ตัวอย่าง B ให้ค่าเฉลี่ย 50 นาที ค่าคลาดเคลื่อน 3 นาที (ระดับ 95% ทั้งคู่) ข้อสรุปใดสมเหตุสมผล', en: 'Sample A gives a mean of 54 minutes with a margin of error of 4; sample B gives 50 minutes with a margin of 3 (both 95%). Which conclusion is reasonable?' },
      choices: [
        { th: 'ค่าเฉลี่ยจริงของ A มากกว่าของ B 4 นาทีพอดี', en: 'A\'s true mean is exactly 4 minutes more than B\'s.' },
        { th: 'ค่าเฉลี่ยจริงของ A มากกว่าของ B แน่นอน', en: 'A\'s true mean is definitely greater than B\'s.' },
        { th: '95% ของข้อมูลในกลุ่ม A อยู่ระหว่าง 50 ถึง 58 นาที', en: '95% of the values in group A lie between 50 and 58 minutes.' },
        { th: 'ช่วง 50–58 กับ 47–53 ทับกัน ข้อมูลจึงยังไม่พอจะสรุปว่าค่าเฉลี่ยจริงของ A มากกว่า', en: 'The intervals 50–58 and 47–53 overlap, so the data do not show convincingly that A\'s true mean is greater.' },
      ],
      answer: 3,
      why: { th: 'ช่วงของ A คือ `54 ± 4 = 50–58` ของ B คือ `50 ± 3 = 47–53` ทับกันที่ 50–53 ค่าจริงของทั้งสองอาจเท่ากันได้ ข้อ A และ B มั่นใจเกินไป ข้อ C ตีความช่วงเป็นข้อมูลรายตัว', en: 'A\'s interval is `54 ± 4 = 50–58`, B\'s is `50 ± 3 = 47–53`; they overlap at 50–53, so the true means could be equal. A and B are overconfident; C reads the interval as individual values.' },
    },

    {
      kind: 'tip',
      body: {
        th: '**คำในตัวเลือกที่ควรระวัง:** "ทำให้ / causes" (ต้องมีการสุ่มจัดกลุ่ม) "ทุกคน / every / will" (สถิติไม่รับประกันรายบุคคล) "95% ของข้อมูล" (ช่วงความเชื่อมั่นพูดถึงค่าเฉลี่ย) และชื่อประชากรที่กว้างกว่าที่สุ่มจริง (ทุกชนิด ทุกปี ทุกประเทศ)\n\n**เส้นแนวโน้ม 3 ประโยคสำเร็จรูป**\n- ความชัน: "การเปลี่ยนแปลงที่ทำนายของ [y] ต่อ [x] ที่เพิ่ม 1 [หน่วย]"\n- จุดตัดแกน y: "[y] ที่ทำนายเมื่อ [x] = 0"\n- ส่วนเหลือ: "จริง − ทำนาย" (เหนือเส้น = บวก)\n\n**กับดักตัวเลข:** อ่านค่าบนเส้น ไม่ใช่จุดข้อมูล อ่านหน่วยทั้งสองแกน (พันตัดกัน) และจำว่าตัวอย่าง × 4 → ค่าคลาดเคลื่อน ÷ 2\n\n**ทางลัดเลือกข้อ:** ตัดตัวเลือกที่สรุปเกินการออกแบบ (เหตุและผลโดยไม่สุ่มจัดกลุ่ม หรือสรุปถึงประชากรโดยไม่สุ่มเลือก) มักเหลือคำตอบเดียว',
        en: '**Words to distrust in the choices:** "causes" (needs random assignment), "every / will" (statistics guarantees nothing for individuals), "95% of the values" (a confidence interval is about the mean), and any population wider than the one sampled (all species, every year, every country).\n\n**Three ready-made best-fit sentences**\n- Slope: "the predicted change in [y] for each 1 [unit] increase in [x]".\n- y-intercept: "the predicted [y] when [x] = 0".\n- Residual: "actual − predicted" (above the line = positive).\n\n**Number traps:** read the line, not a data point; read the units of both axes (thousands cancel); remember sample × 4 → margin ÷ 2.\n\n**Fast elimination:** cross out every choice that claims more than the design allows (causation without random assignment, or generalizing without random selection); usually one answer is left.',
      },
    },
    { kind: 'see', to: L('statistics'), label: { th: 'สถิติ 1: ค่าเฉลี่ย มัธยฐาน SD', en: 'Statistics I: mean, median, SD' } },
    { kind: 'see', to: L('linear-models'), label: { th: 'ตีความความชันและจุดตัดในแบบจำลองเชิงเส้น', en: 'Interpreting slope and intercept in linear models' } },
    { kind: 'see', to: L('lines'), label: { th: 'ความชันและสมการเส้นตรง', en: 'Slope and equations of lines' } },
    { kind: 'see', to: L('growth'), label: { th: 'เชิงเส้นกับเลขชี้กำลัง (ทำไมเส้นตรงอาจหลอกตา)', en: 'Linear vs exponential (why a straight line can mislead)' } },
    { kind: 'see', to: L('probability'), label: { th: 'ความน่าจะเป็นจากตาราง', en: 'Probability from tables' } },
  ],
  quiz: [
    {
      id: 't1',
      q: { th: 'เพื่อประมาณเวลาแท็กซี่ออกเฉลี่ยของทุกเที่ยวบินที่สายการบินหนึ่งทำการบินในปี 2025 นักวิเคราะห์สุ่มเที่ยวบินเหล่านั้นมา 200 เที่ยว ประชากรคืออะไร', en: 'To estimate the mean taxi-out time of all flights an airline operated in 2025, an analyst randomly selects 200 of those flights. What is the population?' },
      choices: [
        { th: 'เที่ยวบิน 200 เที่ยวที่ถูกเลือก', en: 'The 200 selected flights' },
        { th: 'ทุกเที่ยวบินที่สายการบินนี้ทำการบินในปี 2025', en: 'All flights the airline operated in 2025' },
        { th: 'ทุกเที่ยวบินของทุกสายการบิน', en: 'All flights of all airlines' },
        { th: 'เวลาแท็กซี่ออกเฉลี่ยของ 200 เที่ยว', en: 'The mean taxi-out time of the 200 flights' },
      ],
      answer: 1,
      explain: { th: 'ประชากร = ทุกหน่วยที่อยากรู้ (ทุกเที่ยวบินของสายการบินนี้ในปี 2025) 200 เที่ยวคือตัวอย่าง และค่าเฉลี่ยของ 200 เที่ยวคือค่าสถิติจากตัวอย่าง', en: 'Population = everything we want to know about (all of this airline\'s 2025 flights). The 200 flights are the sample, and their mean is a sample statistic.' },
      lesson: L('statistics-2'),
    },
    {
      id: 't2',
      q: { th: 'สุ่มชาวเมือง 250 คน พบว่า 60 คนเคยขึ้นเครื่องบินในปีที่ผ่านมา เมืองนี้มีประชากร 18,000 คน คาดว่ามีคนที่เคยขึ้นเครื่องบินในปีที่ผ่านมากี่คน', en: 'In a random sample of 250 residents, 60 had flown in the past year. The town has 18,000 residents. About how many residents are expected to have flown in the past year?' },
      choices: ['4,320', '4,500', '13,680', '17,940'],
      answer: 0,
      explain: { th: '`18,000 × 60/250 = 18,000 × 0.24 = 4,320` (4,500 คือปัด 24% เป็น 25%, 13,680 คือคนที่ไม่เคยบิน, 17,940 คือเอา 18,000 − 60)', en: '`18,000 × 60/250 = 18,000 × 0.24 = 4,320`. (4,500 rounds 24% up to 25%; 13,680 is those who had not flown; 17,940 is 18,000 − 60.)' },
      lesson: L('statistics-2'),
      calc: { got: () => (18000 * 60) / 250, want: 4320 },
    },
    {
      id: 't3',
      q: { th: 'เส้นแนวโน้ม `ŷ = −1.98x + 15` ทำนายอุณหภูมิอากาศภายนอก (°C) ที่ความสูง x พันฟุต อุณหภูมิที่ทำนายที่ความสูง 8,000 ฟุตคือเท่าใด', en: 'The best-fit line `ŷ = −1.98x + 15` predicts the outside air temperature (°C) at an altitude of x thousand feet. What is the predicted temperature at 8,000 feet?' },
      choices: ['15 °C', '−15.84 °C', '30.84 °C', '−0.84 °C'],
      answer: 3,
      explain: { th: 'x เป็นพันฟุต → x = 8: `ŷ = −1.98 × 8 + 15 = −15.84 + 15 = −0.84 °C` (15 คือจุดตัดแกน y, −15.84 คือลืมบวก 15, 30.84 คือเครื่องหมายผิด)', en: 'x is in thousands of feet → x = 8: `ŷ = −1.98 × 8 + 15 = −15.84 + 15 = −0.84 °C`. (15 is the intercept; −15.84 forgets the +15; 30.84 has a sign error.)' },
      lesson: L('statistics-2'),
      calc: { got: () => -1.98 * 8 + 15, want: -0.84, tol: 1e-9 },
    },
    {
      id: 't4',
      q: { th: 'จากเส้นในข้อที่แล้ว ข้อใดตีความ −1.98 ได้ดีที่สุด', en: 'For the line in the previous question, which is the best interpretation of −1.98?' },
      choices: [
        { th: 'อุณหภูมิที่ระดับน้ำทะเลคือ −1.98 °C', en: 'The temperature at sea level is −1.98 °C.' },
        { th: 'อุณหภูมิเพิ่มขึ้น 1.98 °C ทุกความสูงที่เพิ่ม 1,000 ฟุต', en: 'The temperature rises 1.98 °C for each 1,000 ft of altitude.' },
        { th: 'อุณหภูมิที่ทำนายลดลง 1.98 °C ทุกความสูงที่เพิ่ม 1,000 ฟุต', en: 'The predicted temperature drops 1.98 °C for each 1,000 ft increase in altitude.' },
        { th: 'อุณหภูมิที่ทำนายลดลง 1.98 °C ทุกความสูงที่เพิ่ม 1 ฟุต', en: 'The predicted temperature drops 1.98 °C for each 1 ft increase in altitude.' },
      ],
      answer: 2,
      explain: { th: 'ความชันติดลบ = ลดลง และ x มีหน่วยเป็นพันฟุต → ลด 1.98 °C ต่อ 1,000 ฟุต (ข้อแรกสับสนกับจุดตัดแกน y ซึ่งคือ 15 °C, ข้อสองผิดทิศ, ข้อสี่ผิดหน่วย)', en: 'A negative slope means a decrease, and x is in thousands of feet → a drop of 1.98 °C per 1,000 ft. (The first confuses it with the intercept, which is 15 °C; the second has the wrong direction; the fourth the wrong unit.)' },
      lesson: L('statistics-2'),
    },
    {
      id: 't5',
      q: { th: 'เส้น `ŷ = −42x + 5,600` ทำนายน้ำมันที่เหลือ (kg) เมื่อเวลาผ่านไป x นาทีหลังขึ้นบิน ค่า 5,600 หมายถึงอะไร', en: 'The line `ŷ = −42x + 5,600` predicts the fuel remaining (kg) x minutes after takeoff. What does 5,600 represent?' },
      choices: [
        { th: 'น้ำมันที่ทำนายว่ามีอยู่ตอนขึ้นบิน (x = 0)', en: 'The predicted fuel on board at takeoff (x = 0)' },
        { th: 'น้ำมันที่ใช้ต่อนาที', en: 'The fuel burned per minute' },
        { th: 'จำนวนนาทีจนน้ำมันหมด', en: 'The number of minutes until the fuel runs out' },
        { th: 'น้ำมันที่ใช้ทั้งเที่ยวบิน', en: 'The fuel burned during the whole flight' },
      ],
      answer: 0,
      explain: { th: 'จุดตัดแกน y = ค่าที่ทำนายเมื่อ x = 0 คือตอนขึ้นบิน (42 คือน้ำมันที่ใช้ต่อนาที, เวลาจนหมดคือ `5,600/42 ≈ 133` นาที)', en: 'The y-intercept is the predicted value at x = 0, i.e. at takeoff. (42 is the fuel per minute; the time to empty is `5,600/42 ≈ 133` minutes.)' },
      lesson: L('statistics-2'),
    },
    {
      id: 't6',
      q: { th: 'แผนภาพการกระจายแสดงจำนวนเที่ยวบินต่อวัน (x) กับจำนวนผู้โดยสารเฉลี่ยต่อเที่ยว (y) พร้อมเส้นแนวโน้ม จุดที่ไกลเส้นที่สุดอยู่ที่ x = 12, y = 140 วันนั้นมีผู้โดยสารทั้งหมดกี่คน', en: 'A scatterplot shows flights per day (x) against average passengers per flight (y), with a best-fit line. The point farthest from the line is at x = 12, y = 140. How many passengers flew that day in total?' },
      choices: ['140', '12', '1,680', '152'],
      answer: 2,
      explain: { th: 'ผู้โดยสารรวม = จำนวนเที่ยว × เฉลี่ยต่อเที่ยว `= 12 × 140 = 1,680` (140 คือค่าเฉลี่ยต่อเที่ยว, 12 คือจำนวนเที่ยว, 152 คือเอามาบวกกัน)', en: 'Total = flights × average per flight `= 12 × 140 = 1,680`. (140 is the average per flight; 12 the number of flights; 152 adds them.)' },
      lesson: L('statistics-2'),
      calc: { got: () => 12 * 140, want: 1680 },
    },
    {
      id: 't7',
      q: { th: 'จุดข้อมูลจุดหนึ่งอยู่ **ใต้** เส้นแนวโน้ม ข้อใดถูก', en: 'A data point lies **below** the line of best fit. Which statement is true?' },
      choices: [
        { th: 'ค่าจริงมากกว่าค่าทำนาย ส่วนเหลือเป็นบวก', en: 'The actual value is greater than predicted; the residual is positive.' },
        { th: 'ค่าจริงน้อยกว่าค่าทำนาย ส่วนเหลือเป็นลบ', en: 'The actual value is less than predicted; the residual is negative.' },
        { th: 'จุดนี้ผิดพลาดและต้องตัดทิ้ง', en: 'The point is an error and must be removed.' },
        { th: 'ความชันของเส้นต้องเป็นลบ', en: 'The slope of the line must be negative.' },
      ],
      answer: 1,
      explain: { th: 'ใต้เส้น → y จริง < ŷ → ส่วนเหลือ `y − ŷ < 0` จุดที่อยู่ห่างเส้นไม่จำเป็นต้องผิด และตำแหน่งของจุดหนึ่งไม่ได้บอกความชันของเส้น', en: 'Below the line → actual y < ŷ → residual `y − ŷ < 0`. A point off the line is not necessarily an error, and one point\'s position says nothing about the slope.' },
      lesson: L('statistics-2'),
    },
    {
      id: 't8',
      q: { th: 'เส้นแนวโน้มสร้างจากข้อมูลทางวิ่งยาว 1,500–3,000 m ถ้านำไปทำนายที่ทางวิ่งยาว 6,000 m ปัญหาหลักคืออะไร', en: 'A best-fit line was built from runways 1,500–3,000 m long. If it is used to predict for a 6,000 m runway, what is the main problem?' },
      choices: [
        { th: 'ความชันน้อยเกินไป', en: 'The slope is too small.' },
        { th: 'จุดตัดแกน y ติดลบ', en: 'The y-intercept is negative.' },
        { th: 'ตัวอย่างใหญ่เกินไป', en: 'The sample is too large.' },
        { th: '6,000 m อยู่นอกช่วงข้อมูลมาก แนวโน้มอาจไม่เป็นแบบเดิม', en: '6,000 m is far outside the data, so the trend may not hold there.' },
      ],
      answer: 3,
      explain: { th: 'เป็นการทำนายนอกช่วงข้อมูล (extrapolation) เราไม่รู้ว่าความสัมพันธ์ยังเป็นเส้นตรงที่ 6,000 m หรือไม่ ตัวเลือกอื่นไม่เกี่ยวกับปัญหานี้', en: 'This is extrapolation: nobody knows whether the relationship is still a straight line at 6,000 m. The other choices are not the issue.' },
      lesson: L('statistics-2'),
    },
    {
      id: 't9',
      q: { th: 'ต้องการประมาณชั่วโมงนอนเฉลี่ยต่อคืน โดยสุ่ม 200 คนจากกลุ่มหนึ่ง กลุ่มใดน่าจะให้ค่าคลาดเคลื่อนน้อยที่สุด', en: 'To estimate mean hours of sleep per night, 200 people are sampled at random from one group. Which group is likely to give the smallest margin of error?' },
      choices: [
        { th: 'นักเรียนการบินในหอพักเดียวกันที่มีเวลาปิดไฟและตื่นเหมือนกัน', en: 'Cadets in one dormitory with the same lights-out and wake-up times' },
        { th: 'ชาวเมืองใหญ่แห่งหนึ่ง', en: 'Residents of a large city' },
        { th: 'ผู้โดยสารที่สนามบิน', en: 'Travellers at an airport' },
        { th: 'คนที่เลือกตอบแบบสำรวจการนอนออนไลน์', en: 'People who chose to answer an online sleep survey' },
      ],
      answer: 0,
      explain: { th: 'ขนาดตัวอย่างเท่ากัน ค่าคลาดเคลื่อนจึงขึ้นกับความแปรปรวน กลุ่มที่ตารางชีวิตเหมือนกันมีชั่วโมงนอนใกล้กัน → SD เล็ก → ค่าคลาดเคลื่อนเล็กที่สุด (กลุ่มสุดท้ายยังมีอคติด้วย)', en: 'With equal sample sizes, the margin depends on variability. People on the same schedule sleep similar hours → small SD → smallest margin. (The last group is also biased.)' },
      lesson: L('statistics-2'),
    },
    {
      id: 't10',
      q: { th: 'ถ้าต้องการให้ค่าคลาดเคลื่อนเหลือครึ่งหนึ่ง (ความแปรปรวนเท่าเดิม) ต้องคูณขนาดตัวอย่างด้วยเท่าใด', en: 'To halve the margin of error (same variability), the sample size must be multiplied by what?' },
      choices: ['2', '4', '√2', '8'],
      answer: 1,
      explain: { th: 'ค่าคลาดเคลื่อน ∝ `1/√n` อยากให้ `√n` เพิ่ม 2 เท่า → n เพิ่ม `2² = 4` เท่า (2 คือคิดว่าแปรผกผันกับ n ตรง ๆ)', en: 'Margin ∝ `1/√n`. To double `√n`, n must grow `2² = 4` times. (2 assumes the margin is inversely proportional to n itself.)' },
      lesson: L('statistics-2'),
      calc: { got: () => Math.pow(1 / 0.5, 2), want: 4 },
    },
    {
      id: 't11',
      q: { th: 'สุ่มเที่ยวบิน A350 ของสายการบินหนึ่ง 50 เที่ยวในปีที่แล้ว ได้ช่วงความเชื่อมั่น 95% ของเสียงในห้องโดยสารเฉลี่ยเป็น 78 ถึง 82 dB ข้อสรุปใดเหมาะสมที่สุด', en: 'A random sample of 50 of an airline\'s A350 flights last year gives a 95% confidence interval of 78 to 82 dB for the mean cabin noise. Which conclusion is most appropriate?' },
      choices: [
        { th: '95% ของเที่ยวบิน A350 ของสายการบินนี้ในปีที่แล้วมีเสียง 78–82 dB', en: '95% of the airline\'s A350 flights last year had a noise level of 78–82 dB.' },
        { th: 'มีความเป็นไปได้ว่าเสียงเฉลี่ยของเครื่องบินทุกแบบของทุกสายการบินอยู่ที่ 78–82 dB', en: 'It is plausible that the mean noise on every aircraft type of every airline is 78–82 dB.' },
        { th: 'มีความเป็นไปได้ว่าเสียงเฉลี่ยที่แท้จริงของเที่ยวบิน A350 ทั้งหมดของสายการบินนี้ในปีที่แล้วอยู่ที่ 78–82 dB', en: 'It is plausible that the true mean cabin noise of all the airline\'s A350 flights last year is between 78 and 82 dB.' },
        { th: 'เที่ยวบินถัดไปมีโอกาส 95% ที่เสียงจะอยู่ที่ 78–82 dB', en: 'The next flight has a 95% chance of a noise level of 78–82 dB.' },
      ],
      answer: 2,
      explain: { th: 'ช่วงความเชื่อมั่นพูดถึงค่าเฉลี่ยที่แท้จริงของประชากรที่สุ่มมา (A350 ของสายการบินนี้ ปีที่แล้ว) ไม่ใช่เที่ยวบินรายเที่ยว และไม่ขยายไปทุกแบบทุกสายการบิน', en: 'The interval is about the true mean of the population sampled (this airline\'s A350s, last year), not individual flights, and it does not extend to every type and airline.' },
      lesson: L('statistics-2'),
    },
    {
      id: 't12',
      q: { th: 'คำว่า "95%" ในช่วงความเชื่อมั่น 95% หมายถึงอะไร', en: 'What does the "95%" in a 95% confidence interval refer to?' },
      choices: [
        { th: '95% ของข้อมูลในตัวอย่างอยู่ในช่วงนี้', en: '95% of the sample values lie in the interval.' },
        { th: 'ช่วงนี้ช่วงเดียวมีโอกาส 95% ที่จะครอบค่าเฉลี่ยจริง', en: 'This one interval has a 95% chance of containing the true mean.' },
        { th: '95% ของประชากรอยู่ในช่วงนี้', en: '95% of the population lies in the interval.' },
        { th: 'ถ้าสุ่มซ้ำหลายครั้ง ราว 95% ของช่วงที่สร้างด้วยวิธีนี้จะครอบค่าเฉลี่ยจริง', en: 'If the sampling were repeated many times, about 95% of the intervals built this way would contain the true mean.' },
      ],
      answer: 3,
      explain: { th: '95% คืออัตราความสำเร็จของวิธีในระยะยาว ไม่ใช่สัดส่วนของข้อมูล และ (ตามที่บทนี้สอน) ไม่ใช่โอกาสของช่วงใดช่วงหนึ่ง', en: 'The 95% is the long-run success rate of the method, not a share of the data, and (as this chapter teaches) not the chance for any single interval.' },
      lesson: L('statistics-2'),
    },
    {
      id: 't13',
      q: { th: 'นักวิจัยสุ่มสนามบิน 120 แห่ง พบหลักฐานชัดว่าสนามบินที่มีทางวิ่งมากกว่ามีนาทีล่าช้าต่อเที่ยวบินน้อยกว่า ข้อสรุปใดได้รับการสนับสนุนดีที่สุด', en: 'Researchers randomly sampled 120 airports and found strong evidence that airports with more runways have fewer delay minutes per flight. Which conclusion is best supported?' },
      choices: [
        { th: 'การเพิ่มทางวิ่งทำให้ความล่าช้าลดลง', en: 'Adding runways causes delays to fall.' },
        { th: 'ความล่าช้าที่น้อยทำให้สนามบินสร้างทางวิ่งเพิ่ม', en: 'Low delays cause airports to build more runways.' },
        { th: 'ในสนามบินโดยทั่วไป จำนวนทางวิ่งมีความสัมพันธ์ทางลบกับนาทีล่าช้าต่อเที่ยวบิน', en: 'Among airports in general, the number of runways is negatively associated with delay minutes per flight.' },
        { th: 'จำนวนทางวิ่งมีความสัมพันธ์ทางบวกกับนาทีล่าช้า', en: 'The number of runways is positively associated with delay minutes.' },
      ],
      answer: 2,
      explain: { th: 'สุ่มเลือก → สรุปถึงสนามบินโดยทั่วไปได้ แต่เป็นการสังเกต (ไม่มีการสุ่มจัด) → สรุปได้แค่ความสัมพันธ์ ทางวิ่งมากขึ้นแต่ล่าช้าน้อยลง = ความสัมพันธ์ทางลบ', en: 'Random selection → it generalizes to airports in general, but it is observational (no random assignment) → association only. More runways with fewer delays = a negative association.' },
      lesson: L('statistics-2'),
    },
    {
      id: 't14',
      q: { th: 'สุ่มผู้ใหญ่ 400 คนจากทั่วประเทศ แล้วสุ่มจัดแต่ละคนเข้าวิธีฝึก A หรือ B กลุ่ม A ได้คะแนนสูงกว่าอย่างมีนัยสำคัญ ข้อสรุปใดเหมาะสมที่สุด', en: '400 adults are randomly selected from the whole country and each is randomly assigned to training method A or B. Group A scores significantly higher. Which conclusion is most appropriate?' },
      choices: [
        { th: 'สรุปได้แค่ความสัมพันธ์ และสรุปถึงประชากรไม่ได้', en: 'Only an association, and no generalizing to the population.' },
        { th: 'วิธี A ทำให้คะแนนสูงขึ้น และสรุปถึงผู้ใหญ่ทั่วประเทศได้', en: 'Method A causes higher scores, and this generalizes to adults across the country.' },
        { th: 'วิธี A ทำให้คะแนนสูงขึ้น แต่เฉพาะ 400 คนนี้', en: 'Method A causes higher scores, but only for these 400 people.' },
        { th: 'สรุปอะไรไม่ได้เพราะไม่ได้ทดสอบผู้ใหญ่ทุกคน', en: 'Nothing can be concluded because not every adult was tested.' },
      ],
      answer: 1,
      explain: { th: 'สุ่มเลือก → สรุปถึงประชากรได้, สุ่มจัดกลุ่ม → สรุปเหตุและผลได้ มีทั้งสองอย่าง (ไม่จำเป็นต้องทดสอบทุกคน เพราะนั่นคือหน้าที่ของตัวอย่างสุ่ม)', en: 'Random selection → generalize; random assignment → causation. Both are present. (Testing everyone is unnecessary; that is what a random sample is for.)' },
      lesson: L('statistics-2'),
    },
    {
      id: 't15',
      q: { th: 'สุ่มนักบิน 300 คนจากทะเบียนนักบินของประเทศ นักบินแต่ละคนเลือกเองว่าจะใช้แอปจัดการความล้าหรือไม่ ผู้ใช้แอปรายงานความล้าน้อยกว่าอย่างมีนัยสำคัญ ข้อสรุปใดเหมาะสมที่สุด', en: '300 pilots are randomly selected from the national pilot register. Each pilot decides whether to use a fatigue app. App users report significantly less fatigue. Which conclusion is most appropriate?' },
      choices: [
        { th: 'แอปทำให้นักบินทุกคนล้าน้อยลง', en: 'The app causes less fatigue for all pilots.' },
        { th: 'แอปทำให้ล้าน้อยลง แต่เฉพาะ 300 คนนี้', en: 'The app causes less fatigue, but only for these 300 pilots.' },
        { th: 'สรุปอะไรเกี่ยวกับนักบินไม่ได้เลย', en: 'Nothing can be concluded about any pilots.' },
        { th: 'ในนักบินที่ขึ้นทะเบียนทั้งหมด การใช้แอปมีความสัมพันธ์กับความล้าที่น้อยลง แต่บอกไม่ได้ว่าแอปเป็นสาเหตุ', en: 'Among all registered pilots, using the app is associated with less fatigue, but the app cannot be shown to be the cause.' },
      ],
      answer: 3,
      explain: { th: 'สุ่มเลือก → สรุปถึงนักบินที่ขึ้นทะเบียนได้ แต่ไม่ได้สุ่มจัด (นักบินเลือกเอง คนที่เลือกใช้แอปอาจใส่ใจสุขภาพอยู่แล้ว) → สรุปได้แค่ความสัมพันธ์', en: 'Random selection → it generalizes to registered pilots, but there is no random assignment (pilots chose, and app users may already look after themselves better) → association only.' },
      lesson: L('statistics-2'),
    },
    {
      id: 't16',
      q: {
        th: 'สนามบินสุ่มเที่ยวบินวันจันทร์และวันอังคารมาวัดเวลาแท็กซี่ออก (ความแปรปรวนของสองวันใกล้เคียงกัน) วันจันทร์: ค่าเฉลี่ย 14.2 นาที ค่าคลาดเคลื่อน 0.4 นาที วันอังคาร: ค่าเฉลี่ย 13.1 นาที ค่าคลาดเคลื่อน 0.9 นาที ข้อสรุปใดสมเหตุสมผล',
        en: 'An airport samples Monday and Tuesday flights at random to measure taxi-out time (the two days have similar variability). Monday: mean 14.2 min, margin of error 0.4 min. Tuesday: mean 13.1 min, margin of error 0.9 min. Which conclusion is reasonable?',
      },
      choices: [
        { th: 'ตัวอย่างของวันจันทร์น่าจะมีจำนวนเที่ยวบินมากกว่าของวันอังคาร', en: 'The Monday sample probably contained more flights than the Tuesday sample.' },
        { th: 'ค่าเฉลี่ยจริงของวันจันทร์มากกว่าวันอังคาร 1.1 นาทีพอดี', en: 'Monday\'s true mean was exactly 1.1 minutes longer than Tuesday\'s.' },
        { th: 'เที่ยวบินส่วนใหญ่ของวันจันทร์ใช้เวลาแท็กซี่ 13.8–14.6 นาที', en: 'Most Monday flights had taxi-out times between 13.8 and 14.6 minutes.' },
        { th: 'มีความเป็นไปได้สูงว่าค่าเฉลี่ยจริงของวันอังคารมากกว่าวันจันทร์', en: 'It is very likely that Tuesday\'s true mean was greater than Monday\'s.' },
      ],
      answer: 0,
      explain: {
        th: 'ความแปรปรวนใกล้กัน ค่าคลาดเคลื่อนจึงขึ้นกับขนาดตัวอย่าง วันจันทร์คลาดเคลื่อนน้อยกว่า → น่าจะใช้ตัวอย่างใหญ่กว่า (ถ้าโจทย์ไม่บอกว่าความแปรปรวนใกล้กัน ข้อนี้ก็สรุปแน่ไม่ได้ เพราะข้อมูลที่กระจายน้อยก็ทำให้คลาดเคลื่อนน้อยได้) ข้อ B มั่นใจเกินไป ค่าจริงไม่จำเป็นต้องต่างเท่าค่าในตัวอย่าง ข้อ C ตีความช่วงเป็นข้อมูลรายเที่ยว ข้อ D กลับทิศ: ช่วง 13.8–14.6 กับ 12.2–14.0 ไม่ทับกัน และวันจันทร์สูงกว่า',
        en: 'With similar variability, the margin of error depends on sample size, and Monday\'s is smaller → Monday probably had the larger sample. (Without the similar-variability condition this could not be concluded: less spread data also gives a smaller margin.) B is overconfident: the true means need not differ by the sample difference. C reads the interval as individual flights. D has it backwards: the intervals 13.8–14.6 and 12.2–14.0 do not overlap, and Monday is the higher one.',
      },
      lesson: L('statistics-2'),
    },
  ],
};

export const data: Lesson[] = [readingData, probability, statistics, statistics2];
