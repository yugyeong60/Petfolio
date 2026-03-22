import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/shared/components/common/Button';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { Card } from '@/shared/components/common/Card';
import { PetSticker } from '@/shared/components/common/PetSticker';
import { getConsumables } from '@/features/supplies/api/getConsumablesApi';
import { getConsumableDetail } from '@/features/supplies/api/getConsumableDetailApi';
import { createConsumable } from '@/features/supplies/api/createConsumableApi';
import { updateConsumable } from '@/features/supplies/api/updateConsumableApi';
import { deleteConsumable } from '@/features/supplies/api/deleteConsumableApi';
import { request } from '@/api/request';
import type { ConsumableItem, ConsumableDetailData, CreateConsumableRequest, UpdateConsumableRequest } from '@/features/supplies/types/consumable';

/* ── helpers ─── */
const DAY = 86_400_000;
const strip = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const parse = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const fmt = (d: Date) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const info = (item: ConsumableItem, now: Date) => {
  const t = Math.max(1, item.purchaseCycleDays);
  const el = Math.ceil((now.getTime() - parse(item.lastPurchaseDate).getTime()) / DAY);
  const left = Math.ceil((parse(item.nextPurchaseDate).getTime() - now.getTime()) / DAY);
  const pct = Math.min(100, Math.max(0, (el / t) * 100));
  const st = left <= 0 ? 'danger' : left <= 7 ? 'warning' : 'normal';
  return { t, el, left, pct, st };
};

const CATS = [
  { id: 1, name: '사료', emoji: '🍖', bg: '#FFF3E0', color: '#E65100' },
  { id: 2, name: '간식', emoji: '🦴', bg: '#FFF8E1', color: '#F57F17' },
  { id: 3, name: '병원', emoji: '🏥', bg: '#FFEBEE', color: '#C62828' },
  { id: 4, name: '미용', emoji: '✂️', bg: '#FFF3E0', color: '#BF360C' },
  { id: 5, name: '장난감', emoji: '🧸', bg: '#E3F2FD', color: '#1565C0' },
  { id: 6, name: '용품', emoji: '🧹', bg: '#F3E5F5', color: '#7B1FA2' },
  { id: 7, name: '펫시터', emoji: '🧑‍⚕️', bg: '#E0F2F1', color: '#00695C' },
  { id: 8, name: '기타', emoji: '📦', bg: '#ECEFF1', color: '#546E7A' },
];
const catByName = (n: string) => CATS.find(c => c.name === n) ?? CATS[CATS.length - 1];

interface Pet { id: number; name: string; species: string; breed: string; imageUrl?: string; }

const inputCls = `w-full px-4 py-3.5 text-[15px] outline-none rounded-xl text-[var(--color-pet-text-dark)] transition-all duration-200 font-[inherit] box-border bg-[var(--color-pet-input-bg)] border-[1.5px] border-transparent`;

/* ══════════════ 미니 캘린더 (날짜 선택용) ══════════════ */
const DAYS_KR = ['일','월','화','수','목','금','토'];

const MiniCal = ({ value, onChange }: { value: string; onChange: (v: string) => void }) => {
  const sel = parse(value);
  const [viewY, setViewY] = useState(sel.getFullYear());
  const [viewM, setViewM] = useState(sel.getMonth());

  const first = new Date(viewY, viewM, 1).getDay();
  const last = new Date(viewY, viewM + 1, 0).getDate();
  const prevLast = new Date(viewY, viewM, 0).getDate();
  const todayStr = fmt(strip(new Date()));

  const cells: { day: number; cur: boolean; dateStr: string }[] = [];
  for (let i = first - 1; i >= 0; i--) {
    const d = prevLast - i;
    const pm = viewM === 0 ? 11 : viewM - 1;
    const py = viewM === 0 ? viewY - 1 : viewY;
    cells.push({ day: d, cur: false, dateStr: fmt(new Date(py, pm, d)) });
  }
  for (let d = 1; d <= last; d++) {
    cells.push({ day: d, cur: true, dateStr: fmt(new Date(viewY, viewM, d)) });
  }
  const rem = 7 - (cells.length % 7);
  if (rem < 7) for (let d = 1; d <= rem; d++) {
    const nm = viewM === 11 ? 0 : viewM + 1;
    const ny = viewM === 11 ? viewY + 1 : viewY;
    cells.push({ day: d, cur: false, dateStr: fmt(new Date(ny, nm, d)) });
  }

  const prev = () => { if (viewM === 0) { setViewM(11); setViewY(viewY-1); } else setViewM(viewM-1); };
  const next = () => { if (viewM === 11) { setViewM(0); setViewY(viewY+1); } else setViewM(viewM+1); };

  return (
    <div className="select-none">
      {/* 헤더 */}
      <div className="flex items-center justify-between mb-2">
        <button type="button" onClick={prev} className="w-8 h-8 flex items-center justify-center rounded-full bg-transparent border-none text-[var(--color-pet-text-dim)] cursor-pointer text-[16px] hover:bg-[var(--color-pet-input-bg)] transition-colors">‹</button>
        <span className="text-[14px] font-bold text-[var(--color-pet-text-dark)]">{viewY}년 {viewM + 1}월</span>
        <button type="button" onClick={next} className="w-8 h-8 flex items-center justify-center rounded-full bg-transparent border-none text-[var(--color-pet-text-dim)] cursor-pointer text-[16px] hover:bg-[var(--color-pet-input-bg)] transition-colors">›</button>
      </div>
      {/* 요일 */}
      <div className="grid grid-cols-7 text-center mb-1">
        {DAYS_KR.map((d, i) => (
          <div key={d} className="text-[11px] font-semibold py-1"
            style={{ color: i === 0 ? '#FF3B30' : i === 6 ? '#007AFF' : 'var(--color-pet-text-secondary)' }}>{d}</div>
        ))}
      </div>
      {/* 날짜 그리드 */}
      <div className="grid grid-cols-7 gap-px">
        {cells.map(c => {
          const isSel = c.dateStr === value;
          const isToday = c.dateStr === todayStr;
          return (
            <button key={c.dateStr} type="button" onClick={() => onChange(c.dateStr)}
              className="flex items-center justify-center h-[36px] rounded-[10px] border-none cursor-pointer transition-all duration-150"
              style={{
                background: isSel ? '#3182f6' : isToday ? '#f0f4ff' : 'transparent',
                color: isSel ? '#fff' : !c.cur ? 'var(--color-pet-text-dim)' : 'var(--color-pet-text-dark)',
                fontSize: 13,
                fontWeight: isSel || isToday ? 700 : 400,
              }}>
              {c.day}
            </button>
          );
        })}
      </div>
    </div>
  );
};

const pageVariants = {
  enter: { opacity: 0, y: 40 },
  center: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

/* ══════════════ 다단계 등록/수정 폼 ══════════════ */
type FormStep = 'pet' | 'category' | 'info';

const SupplyWizard = ({ mode, initial, pets, onClose, onSave }: {
  mode: 'create' | 'edit';
  initial?: { categoryId: number; name: string; purchaseCycleDays: number; lastPurchaseDate: string; purchaseUrl: string; petIds?: number[] };
  pets: Pet[];
  onClose: () => void;
  onSave: (data: CreateConsumableRequest | UpdateConsumableRequest) => Promise<void>;
}) => {
  const isEdit = mode === 'edit';
  const [step, setStep] = useState<FormStep>(isEdit ? 'pet' : 'pet');
  const [selPets, setSelPets] = useState<number[]>(initial?.petIds ?? []);
  const [catId, setCatId] = useState(initial?.categoryId ?? 0);
  const [name, setName] = useState(initial?.name ?? '');
  const [cycle, setCycle] = useState(String(initial?.purchaseCycleDays ?? 30));
  const [lastDate, setLastDate] = useState(initial?.lastPurchaseDate ?? fmt(new Date()));
  const [url, setUrl] = useState(initial?.purchaseUrl ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const nextDate = (() => { try { const d = parse(lastDate); d.setDate(d.getDate()+(parseInt(cycle)||30)); return fmt(d); } catch { return ''; } })();
  const togglePet = (id: number) => { setSelPets(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]); setError(''); };

  const handleSave = async () => {
    if (saving) return;
    if (!name.trim()) { setError('이름을 입력해주세요.'); return; }
    setSaving(true); setError('');
    try {
      await onSave({ categoryId: catId, name: name.trim(), purchaseCycleDays: parseInt(cycle)||30, lastPurchaseDate: lastDate, nextPurchaseDate: nextDate, purchaseUrl: url, petIds: selPets });
      onClose();
    } catch { setError('저장에 실패했습니다.'); } finally { setSaving(false); }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.4 }}
      className="fixed inset-0 z-50 overflow-y-auto bg-[var(--color-pet-bg)]">

      {/* 프로그레스 바 */}
      <div className="sticky top-0 z-10 bg-[var(--color-pet-bg)] px-6 pt-4 pb-2">
        <div className="flex gap-2">
          {['pet', 'category', 'info'].map((s, i) => (
            <div key={s} className="flex-1 h-[3px] rounded-full overflow-hidden bg-[#e5e8eb]">
              <div className={`h-full rounded-full transition-all duration-500 ${
                (['pet','category','info'].indexOf(step) >= i) ? 'bg-[#3182f6] w-full' : 'w-0'
              }`} />
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {/* ── Step 1: 반려동물 선택 ── */}
        {step === 'pet' && (
          <motion.div key="pet" variants={pageVariants} initial="enter" animate="center" exit="exit"
            transition={{ duration: 0.35 }}
            className="min-h-[calc(100vh-60px)] flex flex-col items-center px-6 pt-8 pb-10">

            <Paragraph typography="t2" fontWeight="bold" textAlign="center" style={{ marginBottom: 8 }}>
              <Paragraph.Text>누구를 위한 소모품인가요?</Paragraph.Text>
            </Paragraph>
            <Paragraph typography="t5" color="var(--color-pet-text-secondary)" textAlign="center" style={{ marginBottom: 36 }}>
              <Paragraph.Text>반려동물을 선택해주세요</Paragraph.Text>
            </Paragraph>

            <div className="w-full max-w-[400px] flex flex-col gap-3">
              {pets.map((p, idx) => {
                const sel = selPets.includes(p.id);
                return (
                  <motion.div key={p.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}>
                    <Card elevation={sel ? 'medium' : 'low'} radius="large" padding="medium"
                      clickable onClick={() => togglePet(p.id)}
                      htmlStyle={sel ? { border: '2px solid #3182f6', background: '#f8faff' } : { border: '2px solid transparent' }}>
                      <div className="flex items-center gap-4">
                        <PetSticker
                          type="default"
                          size="lg"
                          imageUrl={p.imageUrl}
                          alt={p.name}
                          className={sel ? 'ring-2 ring-[#3182f6] ring-offset-2' : 'opacity-70'}
                        />
                        <div className="flex-1">
                          <div className="text-[17px] font-bold text-[var(--color-pet-text-dark)]">{p.name}</div>
                          <div className="text-[13px] text-[var(--color-pet-text-secondary)] mt-0.5">
                            {p.species === 'DOG' ? '🐶 강아지' : '🐱 고양이'} · {p.breed}
                          </div>
                        </div>
                        {/* 체크 */}
                        <div className={`w-7 h-7 rounded-full flex items-center justify-center transition-all duration-200 ${
                          sel ? 'bg-[#3182f6] text-white' : 'bg-[var(--color-pet-input-bg)]'
                        }`}>
                          {sel && <span className="text-[14px]">✓</span>}
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}

              <div className="mt-6">
                <Button display="block" size="xlarge" color="primary" disabled={selPets.length === 0}
                  onClick={() => setStep('category')}>
                  다음
                </Button>
              </div>
              <div className="text-center mt-2">
                <span onClick={onClose} className="text-sm text-[var(--color-pet-text-secondary)] cursor-pointer">← 돌아가기</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* ── Step 2: 카테고리 선택 ── */}
        {step === 'category' && (
          <motion.div key="category" variants={pageVariants} initial="enter" animate="center" exit="exit"
            transition={{ duration: 0.35 }}
            className="min-h-[calc(100vh-60px)] flex flex-col items-center px-6 pt-8 pb-10">

            <div className="text-[48px] mb-4">📦</div>
            <Paragraph typography="t2" fontWeight="bold" textAlign="center" style={{ marginBottom: 8 }}>
              <Paragraph.Text>어떤 종류의 소모품인가요?</Paragraph.Text>
            </Paragraph>
            <Paragraph typography="t5" color="var(--color-pet-text-secondary)" textAlign="center" style={{ marginBottom: 36 }}>
              <Paragraph.Text>카테고리를 선택해주세요</Paragraph.Text>
            </Paragraph>

            <div className="w-full max-w-[400px] grid grid-cols-4 gap-2.5">
              {CATS.map((c, idx) => {
                const sel = catId === c.id;
                return (
                  <motion.div key={c.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.05 }}>
                    <Card elevation={sel ? 'medium' : 'low'} radius="large"
                      clickable onClick={() => setCatId(c.id)}
                      htmlStyle={sel ? { border: '2px solid #3182f6', background: '#f8faff', padding: '12px 4px' } : { border: '2px solid transparent', padding: '12px 4px' }}>
                      <div className="flex flex-col items-center gap-1.5">
                        <span className="text-[28px]">{c.emoji}</span>
                        <span className={`text-[11px] font-semibold ${sel ? 'text-[#3182f6]' : 'text-[var(--color-pet-text-dark)]'}`}>{c.name}</span>
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>

            <div className="w-full max-w-[400px] mt-8 flex flex-col gap-3">
              <Button display="block" size="xlarge" color="primary" disabled={catId === 0}
                onClick={() => setStep('info')}>
                다음
              </Button>
              <div className="text-center mt-1">
                <span onClick={() => setStep('pet')} className="text-sm text-[var(--color-pet-text-secondary)] cursor-pointer">← 이전</span>
              </div>
            </div>
          </motion.div>
        )}

        {/* ── Step 3: 소모품 정보 ── */}
        {step === 'info' && (
          <motion.div key="info" variants={pageVariants} initial="enter" animate="center" exit="exit"
            transition={{ duration: 0.35 }}
            className="min-h-[calc(100vh-60px)] flex flex-col items-center px-6 pt-8 pb-10">

            <div className="text-[48px] mb-4">📋</div>
            <Paragraph typography="t2" fontWeight="bold" textAlign="center" style={{ marginBottom: 8 }}>
              <Paragraph.Text>소모품 정보를 입력해주세요</Paragraph.Text>
            </Paragraph>
            <Paragraph typography="t5" color="var(--color-pet-text-secondary)" textAlign="center" style={{ marginBottom: 28 }}>
              <Paragraph.Text>마지막 단계예요!</Paragraph.Text>
            </Paragraph>

            <div className="w-full max-w-[400px] flex flex-col gap-4">

              {/* 이름 */}
              <Card elevation="low" radius="large" padding="medium">
                <div className="text-[14px] font-bold text-[var(--color-pet-text-dark)] mb-2.5">✏️ 소모품 이름</div>
                <input type="text" value={name} onChange={e => { setName(e.target.value); setError(''); }}
                  placeholder="예: 오리젠 퍼피 사료 11.4kg" className={inputCls} />
              </Card>

              {/* 교체 주기 */}
              <Card elevation="low" radius="large" padding="medium">
                <div className="text-[14px] font-bold text-[var(--color-pet-text-dark)] mb-2.5">🔄 교체 주기</div>
                <div className="relative mb-3">
                  <input type="number" min="1" value={cycle} onChange={e => setCycle(e.target.value)}
                    placeholder="주기" className={`${inputCls} pr-10`} />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[13px] text-[var(--color-pet-text-secondary)]">일</span>
                </div>
              </Card>

              {/* 마지막 구매일 - 미니 캘린더 */}
              <Card elevation="low" radius="large" padding="medium">
                <div className="text-[14px] font-bold text-[var(--color-pet-text-dark)] mb-2.5">📅 마지막 구매일</div>
                <MiniCal value={lastDate} onChange={setLastDate} />
                {nextDate && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                    className="mt-3 px-4 py-3 rounded-xl bg-[#f0f4ff] flex items-center gap-2.5">
                    <span className="text-[18px]">🔔</span>
                    <div>
                      <div className="text-[11px] text-[var(--color-pet-text-secondary)]">다음 교체 예정일</div>
                      <div className="text-[15px] font-bold text-[#3182f6]">{nextDate}</div>
                    </div>
                  </motion.div>
                )}
              </Card>

              {/* 구매 링크 */}
              <Card elevation="low" radius="large" padding="medium">
                <div className="text-[14px] font-bold text-[var(--color-pet-text-dark)] mb-2.5">🔗 구매 링크 <span className="font-normal text-[var(--color-pet-text-dim)]">(선택)</span></div>
                <input type="text" value={url} onChange={e => setUrl(e.target.value)}
                  placeholder="https://..." className={inputCls} />
              </Card>

              {/* 미리보기 */}
              {name.trim() && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
                  <div style={{ marginBottom: 8 }}>
                    <span className="text-[13px] font-semibold text-[var(--color-pet-text-secondary)]">👀 미리보기</span>
                  </div>
                  <Card elevation="medium" radius="large" padding="medium"
                    htmlStyle={{ background: 'linear-gradient(135deg, #f8faff 0%, #fff 100%)' }}>
                    <div className="flex items-center gap-3.5">
                      <div className="w-[48px] h-[48px] rounded-2xl flex items-center justify-center text-[24px]"
                        style={{ background: (CATS.find(c => c.id === catId) ?? CATS[0]).bg }}>
                        {(CATS.find(c => c.id === catId) ?? CATS[0]).emoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[15px] font-bold text-[var(--color-pet-text-dark)] truncate">{name.trim()}</div>
                        <div className="text-[12px] text-[var(--color-pet-text-secondary)] mt-0.5">{cycle}일 주기</div>
                        <div className="flex gap-1.5 mt-2 flex-wrap">
                          {(() => { const c = CATS.find(c => c.id === catId) ?? CATS[0];
                            return <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold" style={{ background: c.bg, color: c.color }}>{c.emoji} {c.name}</span>; })()}
                          {selPets.map(pid => { const p = pets.find(x=>x.id===pid);
                            return p ? <span key={pid} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#f0f4ff] text-[#3182f6]">🐾 {p.name}</span> : null; })}
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              )}

              {error && (
                <Paragraph typography="t7" color="#dc2626" textAlign="center">
                  <Paragraph.Text>{error}</Paragraph.Text>
                </Paragraph>
              )}

              <Button display="block" size="xlarge" color="primary" loading={saving} onClick={handleSave}>
                {isEdit ? '수정하기' : '등록하기'}
              </Button>
              <div className="text-center mt-1">
                <span onClick={() => setStep('category')} className="text-sm text-[var(--color-pet-text-secondary)] cursor-pointer">← 이전</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

/* ══════════════ 삭제 확인 ══════════════ */
const DeleteConfirm = ({ name, onConfirm, onCancel, loading }: { name: string; onConfirm: () => void; onCancel: () => void; loading: boolean }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onCancel}>
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
      className="bg-white rounded-2xl w-[85%] max-w-[340px] p-8 text-center" onClick={e => e.stopPropagation()}>
      <div className="text-[40px] mb-3">🗑️</div>
      <Paragraph typography="t3" fontWeight="bold" textAlign="center" style={{ marginBottom: 8 }}>
        <Paragraph.Text>삭제하시겠어요?</Paragraph.Text>
      </Paragraph>
      <Paragraph typography="t5" color="var(--color-pet-text-secondary)" textAlign="center" style={{ marginBottom: 24 }}>
        <Paragraph.Text><strong>{name}</strong>을(를) 삭제하면 되돌릴 수 없어요.</Paragraph.Text>
      </Paragraph>
      <div className="flex gap-3">
        <Button display="block" size="large" color="light" onClick={onCancel}>취소</Button>
        <Button display="block" size="large" color="danger" loading={loading} onClick={onConfirm}>삭제</Button>
      </div>
    </motion.div>
  </div>
);

/* ══════════════ 메인 페이지 ══════════════ */
export default function SuppliesPage() {
  const today = strip(new Date());
  const [items, setItems] = useState<ConsumableItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [pets, setPets] = useState<Pet[]>([]);

  const [view, setView] = useState<'list' | 'create' | 'edit'>('list');
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [detailCache, setDetailCache] = useState<Record<number, ConsumableDetailData>>({});
  const [editItem, setEditItem] = useState<ConsumableItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ConsumableItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [r, p] = await Promise.all([
        getConsumables(),
        request<{ data: Pet[] }>('/api/v1/pets', 'GET'),
      ]);
      setItems(r.data ?? []);
      setPets((p.data ?? []).map(pet => ({
        ...pet,
        // 추후 API에서 imageUrl 받아오면 여기만 교체
        imageUrl: undefined,
      })));
    } catch {/**/} finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const sorted = [...items].sort((a, b) => info(a, today).left - info(b, today).left);
  const urgent = sorted.filter(i => info(i, today).left <= 7);

  const upcoming: { label: string; sub: string }[] = [];
  if (!loading) {
    const byLeft: Record<number, ConsumableItem[]> = {};
    urgent.forEach(item => { const l = info(item, today).left; if (!byLeft[l]) byLeft[l] = []; byLeft[l].push(item); });
    Object.entries(byLeft).sort(([a],[b]) => +a - +b).forEach(([l, its]) => {
      const left = +l;
      upcoming.push({ label: left<=0 ? '오늘' : left===1 ? '내일' : `${left}일 뒤`, sub: its.map(i => i.name.length>8 ? i.name.slice(0,8)+'…' : i.name).join(', ') });
    });
  }

  const thisMonth = items.filter(i => { const n = parse(i.nextPurchaseDate); return n.getMonth()===today.getMonth() && n.getFullYear()===today.getFullYear(); }).length;
  const msg = loading ? '' : items.length===0 ? '소모품을 등록해보세요 📦' : urgent.length===0 ? '모든 소모품이\n충분해요 👍' : `${urgent.length}개 소모품,\n곧 교체 예정이에요 🐾`;

  const toggleExpand = async (item: ConsumableItem) => {
    if (expandedId === item.id) { setExpandedId(null); return; }
    setExpandedId(item.id);
    if (!detailCache[item.id]) {
      try { const r = await getConsumableDetail(item.id); setDetailCache(p => ({ ...p, [item.id]: r.data })); } catch {/**/}
    }
  };

  const handleCreate = async (data: CreateConsumableRequest | UpdateConsumableRequest) => { await createConsumable(data as CreateConsumableRequest); await load(); };
  const handleUpdate = async (data: CreateConsumableRequest | UpdateConsumableRequest) => { if (!editItem) return; await updateConsumable(editItem.id, data as UpdateConsumableRequest); await load(); };
  const handleDelete = async () => {
    if (!deleteTarget) return; setDeleting(true);
    try { await deleteConsumable(deleteTarget.id); setItems(p => p.filter(i => i.id !== deleteTarget.id)); setDeleteTarget(null); setExpandedId(null); }
    catch {/**/} finally { setDeleting(false); }
  };

  return (
    <div className="relative min-h-screen bg-[var(--color-pet-bg)]">
      <AnimatePresence mode="wait">
        {/* ══ 리스트 뷰 ══ */}
        {view === 'list' && (
          <motion.div key="list" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }} style={{ paddingBottom: 100 }}>
            <div className="max-w-[460px] mx-auto">

              {/* 블루 헤더 */}
              <div style={{ margin:'0 16px', borderRadius:20, background:'linear-gradient(145deg, #4364F7 0%, #6FB1FC 100%)', padding:'28px 24px 22px', position:'relative', overflow:'hidden' }}>
                <div style={{ position:'absolute', right:-20, top:-20, width:100, height:100, borderRadius:'50%', background:'rgba(255,255,255,0.08)' }} />
                <div style={{ position:'absolute', right:40, bottom:-10, width:60, height:60, borderRadius:'50%', background:'rgba(255,255,255,0.05)' }} />
                <div style={{ position:'relative', zIndex:1 }}>
                  <h2 style={{ fontSize:22, fontWeight:800, color:'#fff', margin:0, lineHeight:1.4, letterSpacing:'-0.02em', whiteSpace:'pre-line' }}>
                    {loading ? <span style={{ display:'inline-block', width:180, height:28, borderRadius:8, background:'rgba(255,255,255,0.15)' }} /> : msg}
                  </h2>
                  {!loading && items.length > 0 && (
                    <div className="flex gap-2 mt-4 flex-wrap">
                      {[['이번 달 교체', `${thisMonth}개`], ['총 등록', `${items.length}개`]].map(([l,v]) => (
                        <div key={l} className="flex items-center gap-1.5 bg-white/[0.18] rounded-full px-3.5 py-1.5">
                          <span className="text-[12px] text-white/65">{l}</span>
                          <span className="text-[14px] font-extrabold text-white">{v}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {upcoming.length > 0 && (
                    <div className="flex gap-2.5 mt-4">
                      {upcoming.map((g, i) => (
                        <div key={i} className="flex-1 bg-white/[0.15] rounded-2xl px-4 py-3.5">
                          <div className="text-[15px] font-extrabold text-white mb-1">{g.label}</div>
                          <div className="text-[11px] text-white/55 leading-snug">{g.sub}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* 리스트 */}
              <div className="px-4 pt-5">
                {!loading && items.length > 0 && (
                  <>
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-[15px] font-bold text-[var(--color-pet-text-dark)]">내 소모품</span>
                      <span className="text-[13px] text-[var(--color-pet-text-secondary)]">총 {items.length}개</span>
                    </div>

                    <div className="flex flex-col gap-3">
                      {sorted.map(item => {
                        const i = info(item, today);
                        const isOpen = expandedId === item.id;
                        const badgeColor = i.st==='danger' ? '#dc2626' : i.st==='warning' ? '#ea580c' : '#3182f6';
                        const badgeBg = i.st==='danger' ? '#fef2f2' : i.st==='warning' ? '#fff7ed' : '#f0f4ff';
                        const cat = catByName(item.categoryName);
                        const detail = detailCache[item.id];

                        return (
                          <Card key={item.id} elevation="low" radius="large" padding="medium" clickable onClick={() => toggleExpand(item)}>
                            <div className="flex items-center gap-3.5">
                              <div style={{ width:44, height:44, borderRadius:'50%', background:cat.bg, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20, flexShrink:0 }}>{cat.emoji}</div>
                              <div className="flex-1 min-w-0">
                                <div className="text-[15px] font-semibold text-[var(--color-pet-text-dark)] truncate">{item.name}</div>
                                <div className="text-[12px] text-[var(--color-pet-text-secondary)] mt-0.5">{item.purchaseCycleDays}일 주기</div>
                              </div>
                              <div style={{ padding:'5px 12px', borderRadius:8, fontSize:13, fontWeight:700, color:badgeColor, background:badgeBg, flexShrink:0 }}>
                                {i.st==='danger' ? '만료' : `D-${i.left}`}
                              </div>
                              <span className={`text-[10px] text-[var(--color-pet-text-dim)] transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>▼</span>
                            </div>

                            <div style={{ maxHeight: isOpen ? 400 : 0, overflow:'hidden', opacity: isOpen ? 1 : 0, transition:'max-height 0.35s ease, opacity 0.3s ease' }}>
                              <div className="pt-3">
                                <div className="flex gap-1.5 flex-wrap mb-3">
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold" style={{ background:cat.bg, color:cat.color }}>{cat.emoji} {cat.name}</span>
                                  {detail?.pets?.map(p => (
                                    <span key={p.petId} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#f0f4ff] text-[#3182f6]">🐾 {p.petName}</span>
                                  ))}
                                </div>

                                <div className="bg-[var(--color-pet-input-bg)] rounded-xl p-3 mb-3">
                                  <div className="flex justify-between mb-1.5">
                                    <span className="text-[12px] text-[var(--color-pet-text-secondary)]">주기 진행률</span>
                                    <span className="text-[12px] font-bold" style={{ color:badgeColor }}>{Math.round(i.pct)}%</span>
                                  </div>
                                  <div className="h-[5px] rounded-full bg-[#e5e8eb] overflow-hidden">
                                    <div className="h-full rounded-full transition-all duration-700" style={{ background:badgeColor, width:isOpen?`${i.pct}%`:'0%' }} />
                                  </div>
                                  <div className="flex justify-between mt-1">
                                    <span className="text-[10px] text-[var(--color-pet-text-dim)]">{i.el}일 경과</span>
                                    <span className="text-[10px] text-[var(--color-pet-text-dim)]">{i.t}일 주기</span>
                                  </div>
                                </div>

                                <div className="flex flex-col gap-2 mb-3">
                                  {[['마지막 구매', item.lastPurchaseDate], ['다음 교체', item.nextPurchaseDate], ...(item.purchaseUrl ? [['구매 링크', item.purchaseUrl]] : [])].map(([label, val]) => (
                                    <div key={label} className="flex justify-between items-center">
                                      <span className="text-[13px] text-[var(--color-pet-text-secondary)]">{label}</span>
                                      <span className="text-[13px] font-semibold text-[var(--color-pet-text-dark)] max-w-[55%] text-right truncate">{val}</span>
                                    </div>
                                  ))}
                                </div>

                                <div className="flex gap-2.5" onClick={e => e.stopPropagation()}>
                                  <Button display="block" size="medium" color="danger" variant="weak" onClick={() => setDeleteTarget(item)}>삭제</Button>
                                  <div className="flex-[2]">
                                    <Button display="block" size="medium" color="primary" onClick={() => { setEditItem(item); setView('edit'); setExpandedId(null); }}>수정</Button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </Card>
                        );
                      })}
                    </div>
                  </>
                )}

                {!loading && items.length === 0 && (
                  <div className="flex flex-col items-center pt-16 gap-3">
                    <div className="text-[40px]">📦</div>
                    <Paragraph typography="t4" fontWeight="bold" textAlign="center">
                      <Paragraph.Text>등록된 소모품이 없어요</Paragraph.Text>
                    </Paragraph>
                    <Paragraph typography="t6" color="var(--color-pet-text-secondary)" textAlign="center">
                      <Paragraph.Text>아래 버튼을 눌러 등록해보세요</Paragraph.Text>
                    </Paragraph>
                  </div>
                )}
              </div>

              <div className="fixed bottom-20 left-0 right-0 flex justify-center z-50">
                <Button size="xlarge" color="primary" onClick={() => setView('create')}
                  htmlStyle={{ borderRadius: 24, padding: '0 28px', boxShadow: '0 4px 16px rgba(49,130,246,0.35)' }}>
                  + 등록하기
                </Button>
              </div>
            </div>
          </motion.div>
        )}

        {view === 'create' && (
          <SupplyWizard key="create" mode="create" pets={pets}
            onClose={() => setView('list')} onSave={handleCreate} />
        )}

        {view === 'edit' && editItem && (
          <SupplyWizard key="edit" mode="edit" pets={pets}
            initial={{ categoryId: catByName(editItem.categoryName).id, name: editItem.name, purchaseCycleDays: editItem.purchaseCycleDays, lastPurchaseDate: editItem.lastPurchaseDate, purchaseUrl: editItem.purchaseUrl ?? '', petIds: detailCache[editItem.id]?.pets?.map(p=>p.petId) }}
            onClose={() => { setView('list'); setEditItem(null); }} onSave={handleUpdate} />
        )}
      </AnimatePresence>

      {deleteTarget && <DeleteConfirm name={deleteTarget.name} onConfirm={handleDelete} onCancel={() => setDeleteTarget(null)} loading={deleting} />}
    </div>
  );
}
