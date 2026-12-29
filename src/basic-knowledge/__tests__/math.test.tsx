import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { MathText, parseMath, proseNodes } from '../math';
import { Inline } from '../Rich';

const html = (text: string) => render(<MathText text={text} />).container.querySelector('.bk-math')!.innerHTML;
/** Italic runs, in order. */
const italics = (text: string) => [...render(<MathText text={text} />).container.querySelectorAll('i')].filter((e) => !e.closest('sub,sup')).map((e) => e.textContent);

describe('formula typesetting (ISO 80000 / textbook style)', () => {
  it('a symbol with a descriptive subscript: italic v, upright "av" below', () => {
    expect(html('v_av')).toBe('<i>v</i><sub>av</sub>');
    expect(html('F_T,max')).toBe('<i>F</i><sub>T,max</sub>');
    expect(html('x_{max}')).toBe('<i>x</i><sub>max</sub>');
    expect(html('nc_vΔT')).toBe('<i>nc</i><sub>v</sub>Δ<i>T</i>');
    expect(html('I_iω')).toBe('<i>I</i><sub>i</sub><i>ω</i>');
  });

  it('coordinate and index subscripts are italic', () => {
    expect(html('v_x')).toBe('<i>v</i><sub><i>x</i></sub>');
    expect(html('a_n')).toBe('<i>a</i><sub><i>n</i></sub>');
  });

  it('variables are italic, products split into letters', () => {
    expect(italics('F_T − mg = ma')).toEqual(['F', 'mg', 'ma']);
    expect(italics('a = F/m')).toEqual(['a', 'F', 'm']);
    expect(italics('v² = u² + 2as')).toEqual(['v', 'u', 'as']);
    expect(italics('s = ut + ½at²')).toEqual(['s', 'ut', 'at']);
  });

  it('units after a number stay upright', () => {
    expect(italics('9.8 m/s²')).toEqual([]);
    expect(italics('v_av = 60 km / 1.5 h = 40 km/h')).toEqual(['v']);
    expect(italics('4.2 × 10⁻⁴ J')).toEqual([]);
    expect(italics('1 kW·h = 3.6 × 10⁶ J')).toEqual([]);
    expect(italics('20 °C')).toEqual([]);
  });

  it('only real units count as units; look-alike products stay italic', () => {
    expect(italics('7500 v₁²')).toEqual(['v']);
    expect(italics('c = 4186 J/(kg·K)')).toEqual(['c']);
    expect(italics('V = IR')).toEqual(['V', 'IR']);
    expect(italics('x = A cos(2πft)')).toEqual(['x', 'A', 'ft']);
    expect(italics('ΣF_x = ma_x')).toEqual(['F', 'ma']);
    expect(italics('AD/AB = AE/AC')).toEqual(['AD', 'AB', 'AE', 'AC']);
    expect(italics('IMA = L/h')).toEqual(['L', 'h']);
    expect(italics('ρ = m/V in kg/m³')).toEqual(['ρ', 'm', 'V']);
  });

  it('{…} forces a units-only formula upright', () => {
    expect(italics('F_W = mg   {N = kg × m/s²}')).toEqual(['F', 'mg']);
  });

  it('function names, constants and abbreviations are upright', () => {
    expect(italics('sin θ')).toEqual(['θ']);
    expect(italics('mg sinθ = μ_k mg cosθ')).toEqual(['mg', 'θ', 'μ', 'mg', 'θ']);
    expect(italics('PE = qV')).toEqual(['qV']);
    expect(italics('C = 2πr')).toEqual(['C', 'r']);
    expect(italics('ΔU = Q − W')).toEqual(['U', 'Q', 'W']);
  });

  it('powers: Euler e upright, exponent typeset inside', () => {
    expect(html('e^(−t/τ)')).toBe('e<sup>−<i>t</i>/<i>τ</i></sup>');
    expect(html('x^(3/2)')).toBe('<i>x</i><sup>3/2</sup>');
    expect(html('3^x')).toBe('3<sup><i>x</i></sup>');
  });

  it('English words and Thai inside a formula are upright', () => {
    expect(italics('v_av = l / t = (total distance) / (total time)')).toEqual(['v', 'l', 't']);
    expect(italics('แรงลัพธ์ = ma')).toEqual(['ma']);
  });

  it('nothing is lost: the text reads the same without the marks', () => {
    const plain = (ns: ReturnType<typeof parseMath>): string => ns.map((n) => ('s' in n ? n.s : plain(n.c))).join('');
    expect(plain(parseMath('F_T,max = m(g + a)'))).toBe('FT,max = m(g + a)');
  });
});

describe('symbols in plain prose', () => {
  it('typesets only the words that carry _ or ^', () => {
    const out = render(<>{proseNodes('อัตราส่วน u_A : u_B เท่าใด', 'k')}</>).container.innerHTML;
    expect(out).toContain('<i>u</i><sub>A</sub>');
    expect(out).toContain('<i>u</i><sub>B</sub>');
    expect(out).toContain('อัตราส่วน ');
    expect(out).not.toContain('_');
  });

  it('a Thai subscript in braces is typeset in prose too', () => {
    const out = render(<Inline text="ความต้านทาน R_{ขด} ของขดลวด" />).container.innerHTML;
    expect(out).toContain('<i>R</i><sub>ขด</sub>');
  });

  it('a Thai subscript needs no braces', () => {
    expect(html('V_ขั้ว = ℰ − Ir')).toContain('<i>V</i><sub>ขั้ว</sub>');
    expect(render(<Inline text="แรงดัน V_ขั้ว ลดลง" />).container.innerHTML).toContain('<sub>ขั้ว</sub>');
    expect(html('T(°C) = T(K) − 273')).not.toContain('<i>C</i>');
  });

  it('keeps brackets and punctuation outside the symbol', () => {
    const out = render(<Inline text="Equivalent resistance (R_eq)." />).container.innerHTML;
    expect(out).toMatch(/\(<span class="bk-math"><i>R<\/i><sub>eq<\/sub><\/span>\)\./);
  });

  it('a backtick formula in lesson text is typeset', () => {
    const out = render(<Inline text="then `v_av = s_total / t_total`" />).container.innerHTML;
    expect(out).toContain('<sub>total</sub>');
    expect(out).not.toContain('`');
  });
  it('Unicode superscript letters become a real superscript', () => {
    expect(html('2ⁿ')).toContain('<sup><i>n</i></sup>');
    expect(html('A = P(1 + r)ᵗ')).toContain('<sup><i>t</i></sup>');
    expect(html('aᵐ⁺ⁿ')).toContain('<sup><i>m</i>+<i>n</i></sup>');
    expect(html('eˣ')).toMatch(/^[^<]*e<sup><i>x<\/i><\/sup>/);
    expect(html('m/s²')).not.toContain('<sup>');
  });
});

describe('equations in running text', () => {
  const prose = (t: string) => {
    const el = render(<Inline text={t} />).container;
    return [...el.querySelectorAll('.bk-math')].map((m) => m.textContent);
  };
  it('typesets an equation between symbols', () => {
    expect(prose('ตั้ง ΣF = ma ในแกนที่เคลื่อนที่')).toEqual(['ΣF = ma']);
    expect(prose('Weight (F_W = mg)')).toEqual(['FW = mg']);
    expect(prose('From PV = nRT you need Pa')).toEqual(['PV = nRT']);
    expect(prose('so v = u + at, and')).toEqual(['v = u + at']);
  });
  it('leaves unit identities and word equations alone', () => {
    expect(prose('1 N = 1 kg·m/s²')).toEqual([]);
    expect(prose('Profit = revenue − cost')).toEqual([]);
    expect(prose('red = on, white = high')).toEqual([]);
  });
  it('stops at words, Thai, sentence punctuation and the sentence bracket', () => {
    expect(prose('At 0°C, t = 0 in the formula.')).toEqual(['t = 0']);
    expect(prose('ที่ x = −5 y มีได้ตั้งแต่ −9')).toEqual(['x = −5']);
    expect(prose('(v₂ = 2v₁) 2.78 L/s')).toEqual(['v₂ = 2v₁']);
    expect(prose('KE ≈ pc (like a photon)')).toEqual(['KE ≈ pc']);
    expect(prose('the root is x = 0.')).toEqual(['x = 0']);
  });
});
