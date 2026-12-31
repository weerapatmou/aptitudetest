import { configure, fireEvent, render, screen, within } from '@testing-library/react';
import { App } from '@/demo/App';
import { English } from '..';
import { loadLessons } from '../content';
import { loadProgress } from '../store';

// Lesson chunks load asynchronously; under a full parallel run that can take a few seconds.
configure({ asyncUtilTimeout: 10000 });

beforeEach(() => {
  window.localStorage.clear();
  Element.prototype.scrollIntoView = vi.fn();
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
});

const renderEn = (sub: string) => {
  const onSub = vi.fn();
  const onNav = vi.fn();
  render(<English sub={sub} onSub={onSub} onNav={onNav} />);
  return { onSub, onNav };
};

describe('English section', () => {
  it('the site header has a 4th tab that opens English', async () => {
    window.history.replaceState(null, '', '/#/interview-prep');
    render(<App />);
    const tab = (await screen.findAllByRole('button', { name: 'English' }))[0]!;
    fireEvent.click(tab);
    expect(window.location.hash).toBe('#/english');
    expect(await screen.findByRole('heading', { level: 1, name: 'เห็นภาษาอังกฤษแบบที่เจ้าของภาษาเห็นในหัว' })).toBeInTheDocument();
  });

  it('map: one primary way on, every stage, and the sub-tabs', async () => {
    const { onSub } = renderEn('');
    const start = await screen.findByRole('button', { name: /เริ่มบทแรก: The present simple/ });
    expect(document.querySelectorAll('section[id^="stage-"]')).toHaveLength(8);
    const tabs = screen.getByRole('navigation', { name: 'English' });
    expect(within(tabs).getAllByRole('button').map((b) => b.textContent)).toEqual(['แผนที่การเรียน', 'ทวนวันนี้', 'ดูต่อเนื่อง', 'ฝึกพูดตาม', 'ประโยคใช้จริง', 'คำศัพท์เป็นภาพ']);
    fireEvent.click(start);
    expect(onSub).toHaveBeenCalledWith('lesson/s1-01');
    fireEvent.click(within(tabs).getByRole('button', { name: 'ฝึกพูดตาม' }));
    expect(onSub).toHaveBeenLastCalledWith('shadow/1');
  });

  it('lesson: five beats in the contents, in order', async () => {
    renderEn('lesson/s1-04');
    expect(await screen.findByRole('heading', { level: 1, name: 'The present continuous' })).toBeInTheDocument();
    const ids = [...document.querySelectorAll('section[id]')].map((s) => s.id);
    expect(ids).toEqual(['scene', 'picture', 'contrast', 'notice', 'practice']);
    expect(screen.getAllByRole('link', { name: '02 Picture' }).length).toBeGreaterThan(0);
  });

  it('contrast hides the feeling until asked', async () => {
    renderEn('lesson/s1-04');
    const contrast = await screen.findByRole('heading', { level: 2, name: /Contrast/ });
    const sec = contrast.closest('section')!;
    const before = within(sec).getAllByRole('button', { name: 'ดูความรู้สึก' }).length;
    fireEvent.click(within(sec).getAllByRole('button', { name: 'ดูความรู้สึก' })[0]!);
    expect(within(sec).getAllByRole('button', { name: 'ดูความรู้สึก' })).toHaveLength(before - 1);
  });

  it('finishing "Use it" records the score and schedules a review', async () => {
    const lessons = await loadLessons('th');
    const l = lessons['s1-01'];
    renderEn('lesson/s1-01');
    const sec = (await screen.findByRole('heading', { level: 2, name: /Use it/ })).closest('section')!;
    const cards = [...sec.querySelectorAll(':scope > div > div')].slice(0, l.practice!.length);
    l.practice!.forEach((q, i) => {
      const card = within(cards[i] as HTMLElement);
      if (q.type === 'build') {
        const inBank = (b: HTMLElement) => !b.closest('[aria-label="เรียงประโยค"]') && !(b as HTMLButtonElement).disabled;
        for (const w of q.words) fireEvent.click(card.getAllByRole('button', { name: w }).find(inBank)!);
        fireEvent.click(card.getByRole('button', { name: 'ตรวจ' }));
      } else {
        const options = card.getAllByRole('button').filter((b) => !b.getAttribute('aria-label'));
        fireEvent.click(options[q.answer]!);
      }
    });
    expect(await screen.findByText(new RegExp(`^${l.practice!.length} / ${l.practice!.length}$`))).toBeInTheDocument();
    const rec = loadProgress().lessons['s1-01'];
    expect(rec.best).toBe(100);
    expect(rec.box).toBe(1);
  });

  it('daily mix asks you to start a lesson first', async () => {
    renderEn('daily');
    expect(await screen.findByText(/ยังไม่มีบทที่เรียนไป/)).toBeInTheDocument();
  });

  it('phrases: the list opens a situation with scene, chunks and drill', async () => {
    const { onSub } = renderEn('phrases');
    const card = await screen.findByRole('button', { name: /When you don't catch it/ });
    fireEvent.click(card);
    expect(onSub).toHaveBeenLastCalledWith('phrases/survival');
  });

  it('phrases: finishing the drill schedules the situation', async () => {
    renderEn('phrases/survival');
    expect(await screen.findByRole('heading', { level: 1, name: "When you don't catch it" })).toBeInTheDocument();
    expect([...document.querySelectorAll('section[id]')].map((s) => s.id)).toEqual(['scene', 'chunks', 'drill']);
    const drill = document.getElementById('drill')!;
    // answer every item (pick the first option), moving on each time
    for (let i = 0; i < 20; i++) {
      const next = within(drill).queryByRole('button', { name: /ข้อต่อไป/ });
      if (next) {
        fireEvent.click(next);
        continue;
      }
      const opts = within(drill).queryAllByRole('button').filter((b) => b.className.includes('gg-en'));
      if (!opts.length) break;
      fireEvent.click(opts[0]!);
    }
    expect(await within(drill).findByRole('button', { name: /ทำอีกรอบ/ })).toBeInTheDocument();
    const book = JSON.parse(window.localStorage.getItem('gg.phrases.v1')!);
    expect(book.items.survival.runs).toBe(1);
  });

  it('vocab: packs, then a pack with four practice modes', async () => {
    const { onSub } = renderEn('vocab');
    const pack = await screen.findByRole('button', { name: /สนามบิน/ });
    fireEvent.click(pack);
    expect(onSub).toHaveBeenLastCalledWith('vocab/airport');
  });

  it('vocab: See → Say grades a card into the review book', async () => {
    renderEn('vocab/airport');
    expect(await screen.findByRole('heading', { level: 1, name: 'At the airport' })).toBeInTheDocument();
    const modes = screen.getByRole('navigation', { name: 'At the airport' });
    expect(within(modes).getAllByRole('button').map((b) => b.textContent)).toEqual(['เรียนจากภาพ', 'ดูภาพแล้วพูด', 'ฟังแล้วเลือกภาพ', 'เติมคำ']);
    fireEvent.click(within(modes).getByRole('button', { name: 'ดูภาพแล้วพูด' }));
    fireEvent.click(screen.getByRole('button', { name: 'เฉลย' }));
    fireEvent.click(screen.getByRole('button', { name: 'จำได้' }));
    const book = JSON.parse(window.localStorage.getItem('gg.vocab.v1')!);
    expect(Object.values(book.items)).toHaveLength(1);
  });

  it('vocab: review with nothing due says so', async () => {
    renderEn('vocab/review');
    expect(await screen.findByText(/วันนี้ยังไม่มีใบที่ถึงรอบทวน/)).toBeInTheDocument();
  });

  it('phrases and vocab in English mode use English labels and notes', async () => {
    window.localStorage.setItem('gg.lang', 'en');
    renderEn('phrases/survival');
    expect(await screen.findByRole('heading', { level: 2, name: /What would you say\?/ })).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: 'Show Thai' })[0]!);
    expect(screen.getByText(/The most common way to say you missed/)).toBeInTheDocument();
  });

  it('vocab in English mode: modes and no Thai hint button', async () => {
    window.localStorage.setItem('gg.lang', 'en');
    renderEn('vocab/airport');
    const modes = await screen.findByRole('navigation', { name: 'At the airport' });
    expect(within(modes).getAllByRole('button').map((b) => b.textContent)).toEqual(['Learn', 'See → Say', 'Hear → Pick', 'Fill the gap']);
    fireEvent.click(screen.getAllByRole('button', { name: 'Reveal' })[0]!);
    expect(screen.queryByRole('button', { name: 'Thai hint' })).toBeNull();
  });

  it('switching to English explanations keeps progress', async () => {
    window.localStorage.setItem('gg.progress.v1', JSON.stringify({ lessons: { 's1-01': { box: 1, runs: 1, best: 90, due: '2999-01-01' } }, lastId: 's1-01' }));
    renderEn('');
    await screen.findByRole('button', { name: /เรียนต่อ/ });
    fireEvent.click(screen.getByRole('radio', { name: 'ENG' }));
    expect(await screen.findByRole('button', { name: /Continue: The present simple negative/ })).toBeInTheDocument();
    expect(screen.getByText('90%')).toBeInTheDocument();
  });
});
