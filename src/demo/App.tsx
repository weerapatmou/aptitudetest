import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { RotationPuzzle } from '@/rotation-puzzle';
import { MatchingPartsPuzzle } from '@/matching-parts-puzzle';
import { PolygonAssemblyPuzzle } from '@/polygon-assembly-puzzle';
import { NumberSeriesPuzzle } from '@/number-series-puzzle';
import { TwoDPuzzle } from '@/two-d-puzzle';
import { ApproximateCalculationPuzzle } from '@/approximate-calculation-puzzle';
import { BlockTouchingPuzzle } from '@/block-touching-puzzle';
import { CubeCountingPuzzle } from '@/cube-counting-puzzle';
import { RotatedBlockPuzzle } from '@/rotated-block-puzzle';
import { FlipBoxPuzzle } from '@/flip-box-puzzle';
import { FindingRotatedShapesPuzzle } from '@/finding-rotated-shapes-puzzle';
import { JigsawPuzzle } from '@/jigsaw-puzzle';
import { HiddenFiguresPuzzle } from '@/hidden-figures-puzzle';
import { DotWalkingTest } from '@/dot-walking-test';
import { ReadBackDrill } from '@/read-back-drill';
import { PerceptualSpeedTest } from '@/perceptual-speed';
import { FlightMemoryTest } from '@/flight-memory';
import { NetFoldingPuzzle } from '@/net-folding';
import { AbstractMatricesPuzzle } from '@/abstract-matrices';
import { InstrumentReadingTest } from '@/instrument-reading';
import { SiapMultitaskTest } from '@/siap-multitask';
import { TargetTrackingTest } from '@/target-tracking';
import { Pro1Simulation } from '@/pro1-sim';
import { Pro1SeriesPictureTest } from '@/pro1-series-picture';
import { Pro1BoxFoldingTest } from '@/pro1-box-folding';
import { Pro1ShapeScanningTest } from '@/pro1-shape-scanning';
import { Pro1MemoryPassageTest } from '@/pro1-memory-passage';
import { Pro1ApproximationTest } from '@/pro1-approximation';
import { Pro1DeviationTest } from '@/pro1-deviation';
import { Pro1Cube3dTest } from '@/pro1-cube-3d';
import { Pro1NumberSeriesTest } from '@/pro1-number-series';
import { Pro1ShapeFieldTest } from '@/pro1-shape-field';
import { MockSolidNetsTest } from '@/mock-solid-nets';
import { MockCubeAssemblyTest } from '@/mock-cube-assembly';
import { MockJigsawTest } from '@/mock-jigsaw';
import { MockSimilarityTest } from '@/mock-similarity';
import { CubePaintAssemblyTest } from '@/cube-paint-assembly';
import { ScanMatchingTest } from '@/scan-matching';
import { Med1SymbolAdditionTest } from '@/med1-symbol-addition';
import { Med1SymbolFindingTest } from '@/med1-symbol-finding';
import { Med1D2Test } from '@/med1-d2';
import { UdlrTest } from '@/udlr';
import { MathProblemTest } from '@/math-problem';
import { AircraftRotationTest } from '@/aircraft-rotation';
import { GridMemoryTest } from '@/grid-memory';
import { DeviationScanningTest } from '@/deviation-scanning';
import { JoystickPro3Test } from '@/joystick-pro3';
import { MultitaskPro3Test } from '@/multitask-pro3';
import { PassageRecallTest } from '@/passage-recall';
import { SeriesPictureMixTest } from '@/series-picture-mix';
import { CubeAssembly2PartTest } from '@/cube-assembly-2part';
import { FoldingBoxNetTest } from '@/folding-box-net';
import { HomePage } from './home/HomePage';
import { SiapPage } from './about/SiapPage';
import { ProgressPage } from './progress/ProgressPage';
import { RoundConfirm, testName } from '@/shared/progress/RoundConfirm';
import { TestStatsContext, type TestStatsCtx } from '@/shared/progress/statsContext';
import { TestStatsSheet } from '@/shared/progress/TestStatsPanel';
import { closePractice } from '@/shared/progress/sessions';
import { InterviewHub } from '@/interview/InterviewHub';
import { InterviewGuide } from '@/interview/InterviewGuide';
import { MockInterview } from '@/interview/MockInterview';
import { Pro2Form } from '@/interview/Pro2Form';
import { CaptainDrill } from '@/interview/CaptainDrill';
import { InterviewPrep } from '@/interview/InterviewPrep';
import { TechQA } from '@/interview/TechQA';
import { AvMed } from '@/interview/AvMed';
import { isMode, isTestId, type Mode, type TestId } from './home/catalog';
import { hashFor, parseHash, type Route } from './route';
import { recordVisit } from './home/store';
import { isAnchorHash, scrollToId } from '@/shared/inPage';
import { BackLabelContext } from '@/shared/layout';
import { TABS as INTERVIEW_TABS } from '@/interview/ui';

// Basic Knowledge is large (lessons, figures, past papers): load it on first visit only.
const BasicKnowledge = lazy(() => import('@/basic-knowledge').then((m) => ({ default: m.BasicKnowledge })));
// English (Picture Grammar): same, and its lessons load per language on top.
const English = lazy(() => import('@/english').then((m) => ({ default: m.English })));

const STORAGE_KEY = 'puzzle:active';
const SUB_KEY = 'puzzle:active-sub';

/** Route from the URL hash (#/rotation, #/bk/tang/physics/incline). */
function hashRoute(): Route | null {
  if (typeof window === 'undefined') return null;
  return parseHash(window.location.hash);
}

function readRoute(): Route {
  if (typeof window === 'undefined') return { mode: 'home', sub: '' };
  const fromHash = hashRoute();
  if (fromHash) return fromHash;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!isMode(raw)) return { mode: 'home', sub: '' };
  return { mode: raw, sub: window.localStorage.getItem(SUB_KEY) ?? '' };
}

/** Pages with their own section header; every other mode is a test module. */
const SHELL_PAGES = new Set<Mode>([
  'home',
  'about-siap',
  'progress',
  'interview-prep',
  'interview',
  'interview-guide',
  'interview-mock',
  'interview-form',
  'interview-tech',
  'interview-avmed',
  'captain-drill',
  'bk',
  'english',
]);
const RETURN_KEY = 'puzzle:return';

/** Name of the page a test module's Back button returns to. */
function backLabelFor(m: Mode): string {
  if (m === 'about-siap') return 'เกี่ยวกับ SIAP';
  if (m === 'progress') return 'พัฒนาการ';
  if (m === 'bk') return 'Basic Knowledge';
  if (m === 'english') return 'English';
  return INTERVIEW_TABS.find((t) => t.id === m)?.label ?? 'Aptitude Test';
}

function readReturn(): Mode {
  try {
    const v = window.sessionStorage.getItem(RETURN_KEY);
    return isMode(v) && SHELL_PAGES.has(v) ? v : 'home';
  } catch {
    return 'home';
  }
}

const urlFor = (m: Mode, sub = '') => (m === 'home' ? window.location.pathname + window.location.search : hashFor(m, sub));

export function App() {
  const [route, setRoute] = useState<Route>(() => readRoute());
  const { mode, sub } = route;
  const routeRef = useRef(route);
  routeRef.current = route;
  // Where a test module's Back goes: the page it was opened from (e.g. the
  // captain drill), not always the Aptitude list.
  const [returnTo, setReturnTo] = useState<Mode>(() => (typeof window === 'undefined' ? 'home' : readReturn()));
  const returnRef = useRef(returnTo);
  returnRef.current = returnTo;

  // Keep localStorage + URL in step with the active mode.
  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, mode);
    window.localStorage.setItem(SUB_KEY, sub);
    if (isTestId(mode)) recordVisit(mode);
  }, [mode, sub]);

  // Practice items build up into one round per test; leaving the test (or
  // coming back after a long break) closes that round into the log.
  useEffect(() => {
    closePractice(Date.now(), { keep: mode });
  }, [mode]);

  // On first load, reflect a restored module in the URL without a new entry.
  // A section hash (#summary, e.g. from a new tab) is kept as a scroll target.
  useEffect(() => {
    const anchor = isAnchorHash(window.location.hash) && !hashRoute() ? window.location.hash.slice(1) : null;
    if (mode !== 'home' && !hashRoute()) window.history.replaceState({ fromHome: false }, '', urlFor(mode, sub));
    if (anchor) requestAnimationFrame(() => scrollToId(decodeURIComponent(anchor)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Browser Back / Forward and manual hash edits. A section hash (#summary)
  // is not a route: stay on the page, put the route back and scroll to it.
  useEffect(() => {
    const sync = () => {
      const hash = window.location.hash;
      if (isAnchorHash(hash) && !hashRoute()) {
        const cur = routeRef.current;
        window.history.replaceState(window.history.state, '', urlFor(cur.mode, cur.sub));
        scrollToId(decodeURIComponent(hash.slice(1)));
        return;
      }
      setRoute(hashRoute() ?? { mode: 'home', sub: '' });
    };
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  const navigate = useCallback((next: Mode, nextSub = '') => {
    const cur = routeRef.current;
    if (cur.mode === next && cur.sub === nextSub) return;
    if (!SHELL_PAGES.has(next) && SHELL_PAGES.has(cur.mode)) {
      returnRef.current = cur.mode;
      setReturnTo(cur.mode);
      try {
        window.sessionStorage.setItem(RETURN_KEY, cur.mode);
      } catch {
        /* ignore */
      }
    }
    if (next === 'home' && window.history.state?.fromHome) {
      // We came from home — step back so Back/Forward stay natural.
      window.history.back();
    } else {
      window.history.pushState({ fromHome: cur.mode === 'home' }, '', urlFor(next, nextSub));
    }
    const r = { mode: next, sub: nextSub };
    routeRef.current = r;
    setRoute(r);
    window.scrollTo(0, 0);
  }, []);

  const nav = useCallback((m: Mode) => navigate(m), [navigate]);
  const home = useCallback(() => navigate('home'), [navigate]);
  const bkNav = useCallback((s: string) => navigate('bk', s), [navigate]);
  const enNav = useCallback((s: string) => navigate('english', s), [navigate]);
  const back = useCallback(() => navigate(returnRef.current), [navigate]);
  const progressNav = useCallback((s: string) => navigate('progress', s), [navigate]);
  const openProgress = useCallback((s?: string) => navigate('progress', s ?? ''), [navigate]);

  // The open test's statistics dialog (header "สถิติ" button, practice toast).
  const [statsTest, setStatsTest] = useState<TestId | null>(null);
  useEffect(() => setStatsTest(null), [mode]);
  const closeStats = useCallback(() => setStatsTest(null), []);
  const statsCtx = useMemo<TestStatsCtx | null>(() => (isTestId(mode) ? { test: mode, open: () => setStatsTest(mode) } : null), [mode]);

  return (
    <>
      <TestStatsContext.Provider value={statsCtx}>{renderPage()}</TestStatsContext.Provider>
      <RoundConfirm onOpenProgress={openProgress} onOpenStats={setStatsTest} page={`${mode}/${sub}`} />
      {statsTest && <TestStatsSheet test={statsTest} title={testName(statsTest)} onClose={closeStats} onOpenProgress={openProgress} />}
    </>
  );

  function renderPage() {
  if (mode === 'progress') return <ProgressPage sub={sub} onSub={progressNav} onSelect={nav} onNav={nav} />;
  if (mode === 'home') return <HomePage onSelect={nav} onOpenSiap={() => nav('about-siap')} onOpenPage={nav} />;
  if (mode === 'about-siap') return <SiapPage onHome={home} onSelect={nav} onNav={nav} />;
  if (mode === 'interview-prep') return <InterviewPrep onHome={home} onNav={nav} />;
  if (mode === 'interview') return <InterviewHub onHome={home} onNav={nav} />;
  if (mode === 'interview-guide') return <InterviewGuide onHome={home} onNav={nav} />;
  if (mode === 'interview-mock') return <MockInterview onHome={home} onNav={nav} />;
  if (mode === 'interview-form') return <Pro2Form onHome={home} onNav={nav} />;
  if (mode === 'interview-tech') return <TechQA onHome={home} onNav={nav} />;
  if (mode === 'interview-avmed') return <AvMed onHome={home} onNav={nav} />;
  if (mode === 'captain-drill') return <CaptainDrill onHome={home} onNav={nav} />;
  if (mode === 'bk')
    return (
      <Suspense fallback={<div className="min-h-full bg-bg flex items-center justify-center text-text-dim">กำลังโหลด Basic Knowledge…</div>}>
        <BasicKnowledge sub={sub} onSub={bkNav} onNav={nav} />
      </Suspense>
    );
  if (mode === 'english')
    return (
      <Suspense fallback={<div className="min-h-full bg-bg flex items-center justify-center text-text-dim">กำลังโหลด English…</div>}>
        <English sub={sub} onSub={enNav} onNav={nav} />
      </Suspense>
    );

  return (
    <BackLabelContext.Provider value={backLabelFor(returnTo)}>
    <div className="relative">
      {mode === 'rotation' && <RotationPuzzle difficulty="medium" onHome={back} />}
      {mode === 'matching' && <MatchingPartsPuzzle difficulty="medium" onHome={back} />}
      {mode === 'polygon-assembly' && <PolygonAssemblyPuzzle difficulty="medium" onHome={back} />}
      {mode === 'number-series' && <NumberSeriesPuzzle onHome={back} />}
      {mode === 'two-d-puzzle' && <TwoDPuzzle onHome={back} />}
      {mode === 'approximate-calculation' && <ApproximateCalculationPuzzle onHome={back} />}
      {mode === 'block-touching' && <BlockTouchingPuzzle onHome={back} />}
      {mode === 'cube-counting' && <CubeCountingPuzzle onHome={back} />}
      {mode === 'rotated-block' && <RotatedBlockPuzzle onHome={back} />}
      {mode === 'flip-box' && <FlipBoxPuzzle onHome={back} />}
      {mode === 'finding-rotated-shapes' && <FindingRotatedShapesPuzzle onHome={back} />}
      {mode === 'jigsaw-puzzle' && <JigsawPuzzle onHome={back} />}
      {mode === 'hidden-figures' && <HiddenFiguresPuzzle onHome={back} />}
      {mode === 'dot-walking' && <DotWalkingTest onHome={back} />}
      {mode === 'read-back' && <ReadBackDrill onHome={back} />}
      {mode === 'perceptual-speed' && <PerceptualSpeedTest onHome={back} />}
      {mode === 'flight-memory' && <FlightMemoryTest onHome={back} />}
      {mode === 'net-folding' && <NetFoldingPuzzle onHome={back} />}
      {mode === 'abstract-matrices' && <AbstractMatricesPuzzle onHome={back} />}
      {mode === 'instrument-reading' && <InstrumentReadingTest onHome={back} />}
      {mode === 'siap-multitask' && <SiapMultitaskTest onHome={back} />}
      {mode === 'target-tracking' && <TargetTrackingTest onHome={back} />}
      {mode === 'pro1-sim' && <Pro1Simulation onHome={back} onSelect={nav} />}
      {mode === 'pro1-series-picture' && <Pro1SeriesPictureTest onHome={back} />}
      {mode === 'pro1-box-folding' && <Pro1BoxFoldingTest onHome={back} />}
      {mode === 'pro1-shape-scanning' && <Pro1ShapeScanningTest onHome={back} />}
      {mode === 'pro1-memory-passage' && <Pro1MemoryPassageTest onHome={back} />}
      {mode === 'pro1-approximation' && <Pro1ApproximationTest onHome={back} />}
      {mode === 'pro1-deviation' && <Pro1DeviationTest onHome={back} />}
      {mode === 'pro1-cube-3d' && <Pro1Cube3dTest onHome={back} />}
      {mode === 'pro1-number-series' && <Pro1NumberSeriesTest onHome={back} />}
      {mode === 'pro1-shape-field' && <Pro1ShapeFieldTest onHome={back} />}
      {mode === 'mock-solid-nets' && <MockSolidNetsTest onHome={back} />}
      {mode === 'mock-cube-assembly' && <MockCubeAssemblyTest onHome={back} />}
      {mode === 'mock-jigsaw' && <MockJigsawTest onHome={back} />}
      {mode === 'mock-similarity' && <MockSimilarityTest onHome={back} />}
      {mode === 'cube-paint-assembly' && <CubePaintAssemblyTest onHome={back} />}
      {mode === 'scan-matching' && <ScanMatchingTest onHome={back} />}
      {mode === 'med1-symbol-addition' && <Med1SymbolAdditionTest onHome={back} />}
      {mode === 'med1-symbol-finding' && <Med1SymbolFindingTest onHome={back} />}
      {mode === 'med1-d2' && <Med1D2Test onHome={back} />}
      {mode === 'udlr' && <UdlrTest onHome={back} />}
      {mode === 'math-problem' && <MathProblemTest onHome={back} />}
      {mode === 'aircraft-rotation' && <AircraftRotationTest onHome={back} />}
      {mode === 'grid-memory' && <GridMemoryTest onHome={back} />}
      {mode === 'deviation-scanning' && <DeviationScanningTest onHome={back} />}
      {mode === 'joystick-pro3' && <JoystickPro3Test onHome={back} />}
      {mode === 'multitask-pro3' && <MultitaskPro3Test onHome={back} />}
      {mode === 'passage-recall' && <PassageRecallTest onHome={back} />}
      {mode === 'series-picture-mix' && <SeriesPictureMixTest onHome={back} />}
      {mode === 'cube-assembly-2part' && <CubeAssembly2PartTest onHome={back} />}
      {mode === 'folding-box-net' && <FoldingBoxNetTest onHome={back} />}
    </div>
    </BackLabelContext.Provider>
  );
  }
}

export default App;
