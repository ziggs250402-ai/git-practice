import { useEffect, useRef, useState } from 'react';
import { api } from '../shared/api.js';
import { Frame, Notice } from '../shared/PageFrame.jsx';

const MODES = [
  { id: 'race', title: 'Đường đua tốc độ', icon: '🏁', description: 'Gõ nhanh để đưa tay đua băng về đích.', time: 45 },
  { id: 'word-shooter', title: 'Săn từ mục tiêu', icon: '🎯', description: 'Ngắm chuẩn từng từ, tích điểm qua mỗi lượt.', time: 60 },
  { id: 'rhythm', title: 'Nhịp điệu từ ngữ', icon: '🎵', description: 'Giữ combo liên tục để nhân điểm thưởng.', time: 60 },
  { id: 'adventure', title: 'Hành trình từ vựng', icon: '🗺️', description: 'Chinh phục từng chặng qua chuỗi từ mới.', time: 60 },
];
const FALLBACK = ['focus', 'keyboard', 'journey', 'practice', 'accuracy', 'progress', 'rhythm', 'challenge', 'discover', 'brilliant'];
const WORD_THEMES = ['Khám phá vũ trụ', 'Thiên nhiên', 'Công nghệ', 'Du lịch', 'Ẩm thực', 'Thể thao'];

function Runner({ color = '#c5f277', helmet = '#fff' }) {
  return <svg className="runner-svg" viewBox="0 0 100 100" role="img" aria-label="Nhân vật đang chạy"><ellipse cx="50" cy="91" rx="28" ry="5" fill="#151b2c" opacity=".18"/><path d="M46 55 34 72 21 78" fill="none" stroke="#f5bd89" strokeWidth="9" strokeLinecap="round"/><path d="m51 57 17 10 13-4" fill="none" stroke="#f5bd89" strokeWidth="9" strokeLinecap="round"/><path d="m47 76-10 12-12 1m34-13 13 10 12-3" fill="none" stroke="#222942" strokeWidth="10" strokeLinecap="round"/><path d="m42 46 17 1 9 26-20 7-11-20z" fill={color}/><circle cx="53" cy="29" r="15" fill="#f5bd89"/><path d="M38 29c1-17 27-22 34-5l-3 8-6-8-22 3z" fill={helmet}/><path d="M43 29h18" stroke="#272d45" strokeWidth="3" strokeLinecap="round"/><path d="m34 48-10 13-8-1m47-11 11 11 9-1" fill="none" stroke="#f5bd89" strokeWidth="8" strokeLinecap="round"/></svg>;
}

export function Games({ user }) {
  const [game, setGame] = useState('race'), [words, setWords] = useState(FALLBACK), [index, setIndex] = useState(0), [typed, setTyped] = useState('');
  const [score, setScore] = useState(0), [combo, setCombo] = useState(0), [playing, setPlaying] = useState(false), [loading, setLoading] = useState(false);
  const [seconds, setSeconds] = useState(45), [error, setError] = useState(''), [board, setBoard] = useState([]), [theme, setTheme] = useState(WORD_THEMES[0]), [level, setLevel] = useState('A2');
  const [history, setHistory] = useState(() => { try { const saved = JSON.parse(localStorage.getItem('tm-game-history') || '[]'); return Array.isArray(saved) ? saved : []; } catch { return []; } });
  const scoreRef = useRef(0), gameRef = useRef('race'), comboRef = useRef(0), wordsRef = useRef(FALLBACK), inputRef = useRef(null), playingRef = useRef(false), startedAtRef = useRef(0), indexRef = useRef(index), themeRef = useRef(theme), levelRef = useRef(level);
  indexRef.current = index; themeRef.current = theme; levelRef.current = level;
  const selectedMode = MODES.find((mode) => mode.id === game) || MODES[0];
  useEffect(() => { api('/games/leaderboard').then(setBoard).catch(() => {}); }, []);
  useEffect(() => {
    if (!playing) return undefined;
    const id = setInterval(() => setSeconds((value) => {
      if (value <= 1) { clearInterval(id); setSeconds(0); finishGame('time'); return 0; }
      return value - 1;
    }), 1000);
    return () => clearInterval(id);
  }, [playing]);
  async function finishGame(reason = 'quit') {
    if (!playingRef.current) return;
    playingRef.current = false;
    const session = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, game: gameRef.current, score: scoreRef.current, words: indexRef.current, duration: Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000)), theme: themeRef.current, level: levelRef.current, endedAt: new Date().toISOString(), reason };
    setPlaying(false);
    setHistory((current) => { const next = [session, ...current].slice(0, 20); try { localStorage.setItem('tm-game-history', JSON.stringify(next)); } catch {} return next; });
    if (user) try { await api('/games/scores', { method: 'POST', body: JSON.stringify({ game: gameRef.current, score: scoreRef.current }) }); setBoard(await api('/games/leaderboard')); }
    catch (e) { setError(e.message); }
  }
  async function start(mode = game) {
    setLoading(true); setError('');
    try {
      const data = await api('/games/words', { method: 'POST', body: JSON.stringify({ theme, level }) });
      if (!Array.isArray(data.words) || data.words.length < 5) throw new Error('Gemini chưa trả về đủ từ. Hãy thử lại.');
      wordsRef.current = data.words; setWords(data.words);
    } catch (e) {
      wordsRef.current = FALLBACK; setWords(FALLBACK);
      setError(`Chưa tạo được từ bằng Gemini (${e.message}). Ván này dùng bộ từ dự phòng.`);
    }
    const chosen = MODES.find((item) => item.id === mode) || MODES[0];
    gameRef.current = mode; playingRef.current = true; startedAtRef.current = Date.now(); scoreRef.current = 0; comboRef.current = 0;
    setGame(mode); setScore(0); setCombo(0); setIndex(0); setTyped(''); setSeconds(chosen.time); setPlaying(true); setLoading(false);
    window.setTimeout(() => inputRef.current?.focus(), 0);
  }
  function onInput(event) {
    const value = event.target.value; setTyped(value);
    const target = wordsRef.current[index % wordsRef.current.length];
    if (value.trim().toLowerCase() === target.toLowerCase()) {
      const nextCombo = comboRef.current + 1; comboRef.current = nextCombo; setCombo(nextCombo);
      const base = target.length * 10;
      const points = gameRef.current === 'rhythm' ? base * Math.min(5, 1 + Math.floor(nextCombo / 4)) : gameRef.current === 'adventure' ? base + Math.floor(nextCombo / 3) * 25 : gameRef.current === 'word-shooter' ? base + 20 : base;
      scoreRef.current += points; setScore(scoreRef.current); setIndex((n) => n + 1); setTyped('');
    } else if (value.length > 0 && !target.toLowerCase().startsWith(value.toLowerCase())) { comboRef.current = 0; setCombo(0); }
  }
  const progress = Math.min(100, (index / 20) * 100);
  return <Frame eyebrow="TYPEMIND ARCADE · PLAY MODE" title="Chọn thử thách" description="Vào sân, chinh phục từng từ và tạo combo. Gemini sẽ chọn từ mới theo chủ đề bạn thích.">
    <Notice error={error}/>
    {!playing ? <>
      <section className="arcade-lobby">
        <div className="arcade-lobby-copy"><span className="arcade-kicker">✦ READY PLAYER ONE</span><h2>Mỗi từ đúng,<br/><em>tiến gần chiến thắng.</em></h2><p>Chọn màn chơi, gọi Gemini tạo thử thách riêng rồi bắt đầu cuộc đua của bạn.</p><div className="arcade-controls"><label>Thế giới<select value={theme} onChange={(e) => setTheme(e.target.value)}>{WORD_THEMES.map((item) => <option key={item}>{item}</option>)}</select></label><label>Độ khó<select value={level} onChange={(e) => setLevel(e.target.value)}><option>A1 · Dễ</option><option value="A2">A2 · Vừa</option><option>B1 · Thử thách</option></select></label></div></div>
        <div className="lobby-art" aria-label="Minh họa trò chơi đua từ"><div className="lobby-sun"/><span className="lobby-cloud cloud-one">✦</span><span className="lobby-cloud cloud-two">✧</span><div className="lobby-platform platform-back"/><div className="lobby-platform platform-front"/><div className="lobby-flag">FINISH</div><div className="lobby-runner"><Runner/></div><div className="lobby-word-float float-one">focus</div><div className="lobby-word-float float-two">+120 XP</div><div className="lobby-art-caption">TYPE QUEST <b>01 / 04</b></div></div>
      </section>
      <div className="arcade-section-head"><div><span className="eyebrow">CHỌN GAME MODE</span><h2>Hôm nay bạn muốn chơi gì?</h2></div><span className="arcade-live"><i/> 4 màn chơi</span></div>
      <div className="arcade-mode-grid">{MODES.map((mode, i) => <article key={mode.id} className={`arcade-mode mode-${i}`}><div className="mode-top"><span className="mode-icon">{mode.icon}</span><span className="mode-number">0{i + 1}</span></div><h3>{mode.title}</h3><p>{mode.description}</p><div className="mode-bottom"><span>◷ {mode.time} GIÂY</span><button onClick={() => start(mode.id)} disabled={loading}>{loading ? 'Đang gọi Gemini…' : 'CHƠI NGAY ↗'}</button></div></article>)}</div>
    </> : <section className={`arcade-arena arena-${game}`}>
      <div className="arena-header"><div><span className="arcade-kicker">✦ LIVE CHALLENGE</span><h2>{selectedMode.icon} {selectedMode.title}</h2></div><button className="arena-exit" onClick={finishGame}>Thoát ván ×</button></div>
      <div className="arena-hud"><div><small>ĐIỂM SỐ</small><b>{score.toLocaleString()}</b></div><div><small>COMBO</small><b className={combo >= 3 ? 'combo-hot' : ''}>×{combo}</b></div><div className="arena-clock"><small>THỜI GIAN</small><b>{String(Math.floor(seconds / 60)).padStart(2, '0')}:{String(seconds % 60).padStart(2, '0')}</b></div></div>
      <div className={`race-scene scene-${game}`} style={{ '--race-progress': `${Math.min(66, index * 3.3)}%` }}><div className="scene-sun"/><span className="scene-star star-a">✦</span><span className="scene-star star-b">✧</span><div className="scene-mountain mountain-a"/><div className="scene-mountain mountain-b"/><div className="scene-track"><div className="track-lane lane-one"><span className="lane-dash"/><span className="lane-dash"/><span className="lane-dash"/><span className="runner-avatar"><Runner/></span></div><div className="track-lane lane-two"><span className="lane-dash"/><span className="lane-dash"/><span className="lane-dash"/><span className="rival-avatar"><Runner color="#ffcc5c" helmet="#fff0c7"/></span></div><div className="track-finish">🏁</div>{game === 'word-shooter' && <div className="shooter-target" key={index}>✹</div>}{game === 'adventure' && <div className="adventure-gem gem-one">◆</div>}{game === 'adventure' && <div className="adventure-gem gem-two">◆</div>}</div>{game === 'rhythm' && <div className="beat-ring"><i/><i/><i/></div>}<div className="scene-label">{game === 'race' ? 'NEON VALLEY' : game === 'word-shooter' ? 'TARGET RANGE' : game === 'rhythm' ? 'BEAT STAGE' : 'FOREST QUEST'} · {theme.toUpperCase()}</div></div>
      <div className="arena-progress"><div className="progress-label"><span>{game === 'race' ? 'TIẾN ĐỘ CUỘC ĐUA' : game === 'word-shooter' ? 'MỤC TIÊU ĐÃ HẠ' : game === 'rhythm' ? 'NHỊP ĐIỆU' : 'CHẶNG ĐƯỜNG'}</span><b>{index} từ {game === 'adventure' ? `· Chặng ${Math.floor(index / 5) + 1}` : ''}</b></div><div className="progress-track"><i style={{ width: `${progress}%` }}/></div></div>
      <div className="typing-quest"><div className="quest-target"><small>{game === 'word-shooter' ? 'MỤC TIÊU ĐANG TỚI' : game === 'rhythm' ? 'GÕ THEO NHỊP' : game === 'adventure' ? `CHẶNG ${Math.floor(index / 5) + 1} · TỪ CẦN VƯỢT QUA` : 'TỪ TIẾP THEO'}</small><div>{(words[index % words.length] || '').split('').map((char, i) => <span key={`${index}-${i}`} className={i < typed.length ? (char.toLowerCase() === typed[i]?.toLowerCase() ? 'key-correct' : 'key-wrong') : ''}>{char}</span>)}</div><small className="quest-hint">{game === 'word-shooter' ? 'GÕ ĐÚNG ĐỂ BẮN HẠ MỤC TIÊU' : game === 'rhythm' ? 'COMBO ×3 ĐỂ KÍCH HOẠT NHÂN ĐIỂM' : game === 'adventure' ? 'MỖI 5 TỪ MỞ KHÓA CHẶNG MỚI' : 'GÕ TỪ ĐỂ TĂNG TỐC'} <b>↵</b></small></div><div className="quest-input-wrap"><input ref={inputRef} value={typed} onChange={onInput} placeholder={game === 'word-shooter' ? 'Nhắm và gõ từ…' : game === 'rhythm' ? 'Bắt nhịp, gõ từ…' : 'Bắt đầu gõ ở đây…'} aria-label="Gõ từ mục tiêu"/><span>⌨</span></div></div>
      <div className="arena-footer"><span>⚡ {combo >= 3 ? 'COMBO ĐANG BÙNG NỔ!' : 'Gõ chính xác để giữ chuỗi combo'}</span><span>TỪ VỰNG BỞI <b>GEMINI AI</b> ✦</span></div>
    </section>}
    <section className="arcade-leaderboard"><div className="arcade-section-head"><div><span className="eyebrow">HALL OF FAME</span><h2>Bảng thành tích</h2></div><span className="leader-trophy">🏆</span></div>{board.length ? board.slice(0, 8).map((item, i) => <div className="leader-row" key={`${item.game}-${item.name}-${i}`}><b className={`leader-rank rank-${i}`}>{String(i + 1).padStart(2, '0')}</b><span className="leader-avatar">{item.name?.slice(0, 1)?.toUpperCase() || '?'}</span><span className="leader-name">{item.name}<small>{MODES.find((mode) => mode.id === item.game)?.title || item.game}</small></span><b className="leader-score">{Number(item.score).toLocaleString()} <small>PTS</small></b></div>) : <p>Chưa có kỷ lục. Đăng nhập và chơi để trở thành người đầu tiên trên bảng vàng!</p>}</section>
    <section className="arcade-history"><div className="arcade-section-head"><div><span className="eyebrow">YOUR RECENT RUNS</span><h2>Lịch sử ván chơi</h2></div><span className="history-count">{history.length} / 20 ván</span></div>{history.length ? history.map((session) => <div className="game-history-row" key={session.id}><span className="history-mode-icon">{MODES.find((mode) => mode.id === session.game)?.icon || '🎮'}</span><span className="history-mode-name">{MODES.find((mode) => mode.id === session.game)?.title || session.game}<small>{new Date(session.endedAt).toLocaleString('vi-VN')} · {session.theme} · {session.level}</small></span><span className="history-words">{session.words} từ<small>{session.duration} giây</small></span><b className="history-points">{Number(session.score).toLocaleString()} <small>PTS</small></b></div>) : <p className="history-empty">Các ván bạn kết thúc sẽ được lưu tại đây trên thiết bị này.</p>}</section>
  </Frame>;
}
