import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { request } from '@/api/request';
import { Card } from '@/shared/components/common/Card';
import { Button } from '@/shared/components/common/Button';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { getConsumables } from '@/features/supplies/api/getConsumablesApi';
import { getConsumableDetail } from '@/features/supplies/api/getConsumableDetailApi';
import { createConsumable } from '@/features/supplies/api/createConsumableApi';
import { updateConsumable } from '@/features/supplies/api/updateConsumableApi';
import { deleteConsumable } from '@/features/supplies/api/deleteConsumableApi';
import type { ConsumableItem, ConsumableDetailData } from '@/features/supplies/types/consumable';


/* ══════════════ 유틸 ══════════════ */
const strip = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const fmt = (d: Date) =>
  [ d.getFullYear(),
    String(d.getMonth()+1).padStart(2,'0'),
    String(d.getDate()).padStart(2,'0'),
  ].join('-');
const parse = (s: string) => { const p = s.split('-').map(Number); return new Date(p[0], p[1]-1, p[2]); };
const dday = (target: string) => {
  const diff = Math.ceil((parse(target).getTime() - strip(new Date()).getTime()) / 86400000);
  return diff;
};

/* ══════════════ 카테고리 ══════════════ */
const CATS = [
  { id: 1, name: '사료',    emoji: '🍖', bg: '#fdf2e9', color: '#8B7355' },
  { id: 2, name: '간식',    emoji: '🦴', bg: '#eaf5ea', color: '#6B8E6B' },
  { id: 3, name: '병원',    emoji: '🏥', bg: '#fce4e4', color: '#c0564e' },
  { id: 4, name: '미용',    emoji: '✂️', bg: '#fdf8e8', color: '#B8860B' },
  { id: 5, name: '장난감',  emoji: '🧸', bg: '#ebf0f7', color: '#5B7DB1' },
  { id: 6, name: '용품',    emoji: '🧹', bg: '#f0ecf5', color: '#7B68A0' },
  { id: 7, name: '펫시터',  emoji: '🧑‍⚕️', bg: '#fef0e8', color: '#D4845A' },
  { id: 8, name: '기타',    emoji: '📦', bg: '#f0f0f0', color: '#888888' },
];
const catByName = (n: string) => CATS.find(c => c.name === n) ?? CATS[CATS.length - 1];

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
      <div className="flex items-center justify-between mb-2">
        <button type="button" onClick={prev} className="w-8 h-8 flex items-center justify-center rounded-full bg-transparent border-none text-[var(--color-pet-text-dim)] cursor-pointer text-[16px] hover:bg-[var(--color-pet-input-bg)] transition-colors">‹</button>
        <span className="text-[14px] font-bold text-[var(--color-pet-text-dark)]">{viewY}년 {viewM + 1}월</span>
        <button type="button" onClick={next} className="w-8 h-8 flex items-center justify-center rounded-full bg-transparent border-none text-[var(--color-pet-text-dim)] cursor-pointer text-[16px] hover:bg-[var(--color-pet-input-bg)] transition-colors">›</button>
      </div>
      <div className="grid grid-cols-7 text-center mb-1">
        {DAYS_KR.map((d, i) => (
          <div key={d} className="text-[11px] font-semibold py-1"
            style={{ color: i === 0 ? '#FF3B30' : i === 6 ? '#007AFF' : 'var(--color-pet-text-secondary)' }}>{d}</div>
        ))}
      </div>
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

/* ══════════════ 애니메이션 ══════════════ */
const pageVariants = {
  enter: { opacity: 0, y: 40 },
  center: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

/* ══════════════ PetSticker ══════════════ */
const PetSticker = ({ imageUrl, size=64 }: { imageUrl?: string; size?: number }) => (
  <div className="rounded-full overflow-hidden bg-[var(--color-pet-input-bg)] flex items-center justify-center"
    style={{ width: size, height: size }}>
    {imageUrl
      ? <img src={imageUrl} alt="" className="w-full h-full object-cover"/>
      : <span style={{ fontSize: size*0.5 }}>🐾</span>}
  </div>
);

/* ══════════════ 다단계 등록/수정 폼 ══════════════ */
type FormStep = 'pet' | 'category' | 'info';

const SupplyWizard = ({ mode, initial, pets, onClose, onSave }: {
  mode: 'create' | 'edit';
  initial?: ConsumableDetailData;
  pets: { id: number; name: string; imageUrl?: string }[];
  onClose: () => void;
  onSave: () => void;
}) => {
  const isEdit = mode === 'edit';
  const [step, setStep] = useState<FormStep>('pet');
  const [selPets, setSelPets] = useState<number[]>(initial?.pets?.map(p => p.petId) ?? []);
  const [catId, setCatId] = useState(initial?.categoryId ?? 1);
  const [name, setName] = useState(initial?.name ?? '');
  const [cycle, setCycle] = useState(String(initial?.purchaseCycleDays ?? 30));
  const [lastDate, setLastDate] = useState(initial?.lastPurchaseDate ?? fmt(strip(new Date())));
  const [url, setUrl] = useState(initial?.purchaseUrl ?? '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const numCycle = Number(cycle) || 0;
  const nextDate = useMemo(() => {
    if (!lastDate || numCycle <= 0) return '';
    const d = parse(lastDate); d.setDate(d.getDate() + numCycle);
    return fmt(d);
  }, [lastDate, numCycle]);

  const handleSave = async () => {
    if (!name.trim()) { setError('이름을 입력해주세요'); return; }
    if (numCycle <= 0) { setError('교체 주기를 입력해주세요'); return; }
    setSaving(true);
    try {
      const body = {
        categoryId: catId, name: name.trim(),
        purchaseCycleDays: numCycle, lastPurchaseDate: lastDate,
        nextPurchaseDate: nextDate, purchaseUrl: url, petIds: selPets,
      };
      if (isEdit && initial) await updateConsumable(initial.id, body);
      else await createConsumable(body);
      onSave();
    } catch { setError('저장 중 오류가 발생했어요'); }
    finally { setSaving(false); }
  };

  const stepIdx = step === 'pet' ? 0 : step === 'category' ? 1 : 2;
  const progress = ((stepIdx + 1) / 3) * 100;

  return (
    <div className="fixed inset-0 z-50 bg-[var(--color-pet-bg)] flex flex-col overflow-y-auto">
      {/* 프로그레스 + 닫기 */}
      <div className="sticky top-0 z-10 bg-[var(--color-pet-bg)]">
        <div className="h-1 bg-[var(--color-pet-border)]">
          <motion.div className="h-full bg-[#3182f6] rounded-r-full" animate={{ width: `${progress}%` }} transition={{ duration: 0.3 }} />
        </div>
        <button onClick={onClose} className="absolute top-3 left-4 bg-transparent border-none text-[20px] cursor-pointer text-[var(--color-pet-text-secondary)]">✕</button>
      </div>

      <AnimatePresence mode="wait">
        {/* ── Step 1: 반려동물 선택 ── */}
        {step === 'pet' && (
          <motion.div key="pet" variants={pageVariants} initial="enter" animate="center" exit="exit"
            transition={{ duration: 0.35 }}
            className="min-h-[calc(100vh-60px)] flex flex-col items-center px-6 pt-8 pb-10">

            <div className="text-[48px] mb-4">🐾</div>
            <Paragraph typography="t2" fontWeight="bold" textAlign="center" style={{ marginBottom: 8 }}>
              <Paragraph.Text>누구를 위한 소모품인가요?</Paragraph.Text>
            </Paragraph>
            <Paragraph typography="t5" color="var(--color-pet-text-secondary)" textAlign="center" style={{ marginBottom: 28 }}>
              <Paragraph.Text>반려동물을 선택해주세요</Paragraph.Text>
            </Paragraph>

            <div className="w-full max-w-[400px] flex flex-col gap-3">
              {pets.map(p => {
                const on = selPets.includes(p.id);
                return (
                  <Card key={p.id} elevation="low" radius="large" padding="medium"
                    htmlStyle={{ border: on ? '2px solid #3182f6' : '2px solid transparent', cursor: 'pointer' }}
                    onClick={() => setSelPets(on ? selPets.filter(x=>x!==p.id) : [...selPets, p.id])}>
                    <div className="flex items-center gap-3">
                      <PetSticker imageUrl={p.imageUrl} size={44} />
                      <span className="text-[15px] font-semibold text-[var(--color-pet-text-dark)] flex-1">{p.name}</span>
                      {on && <span className="text-[20px]">✅</span>}
                    </div>
                  </Card>
                );
              })}

              <Button display="block" size="xlarge" color="primary" style={{ marginTop: 16 }}
                disabled={selPets.length === 0}
                onClick={() => setStep('category')}>
                다음
              </Button>
            </div>
          </motion.div>
        )}

        {/* ── Step 2: 카테고리 선택 ── */}
        {step === 'category' && (
          <motion.div key="cat" variants={pageVariants} initial="enter" animate="center" exit="exit"
            transition={{ duration: 0.35 }}
            className="min-h-[calc(100vh-60px)] flex flex-col items-center px-6 pt-8 pb-10">

            <div className="text-[48px] mb-4">📦</div>
            <Paragraph typography="t2" fontWeight="bold" textAlign="center" style={{ marginBottom: 8 }}>
              <Paragraph.Text>어떤 종류의 소모품인가요?</Paragraph.Text>
            </Paragraph>
            <Paragraph typography="t5" color="var(--color-pet-text-secondary)" textAlign="center" style={{ marginBottom: 28 }}>
              <Paragraph.Text>카테고리를 선택해주세요</Paragraph.Text>
            </Paragraph>

            <div className="w-full max-w-[400px] grid grid-cols-4 gap-2.5">
              {CATS.map(c => (
                <Card key={c.id} elevation="low" radius="large" padding="small"
                  htmlStyle={{ border: catId === c.id ? '2px solid #3182f6' : '2px solid transparent', cursor: 'pointer', textAlign: 'center' }}
                  onClick={() => setCatId(c.id)}>
                  <div className="text-[28px] mb-1">{c.emoji}</div>
                  <div className="text-[12px] font-semibold" style={{ color: c.color }}>{c.name}</div>
                </Card>
              ))}
            </div>

            <div className="w-full max-w-[400px] mt-6">
              <Button display="block" size="xlarge" color="primary"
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
    </div>
  );
};

/* ══════════════ 삭제 확인 ══════════════ */
const DeleteConfirm = ({ name, onCancel, onConfirm }: {
  name: string; onCancel: () => void; onConfirm: () => void;
}) => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-6">
    <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }}
      className="w-full max-w-[340px]">
      <Card elevation="high" radius="large" padding="large">
        <Paragraph typography="t4" fontWeight="bold" textAlign="center" style={{ marginBottom: 8 }}>
          <Paragraph.Text>정말 삭제할까요?</Paragraph.Text>
        </Paragraph>
        <Paragraph typography="t6" color="var(--color-pet-text-secondary)" textAlign="center" style={{ marginBottom: 20 }}>
          <Paragraph.Text>{name}</Paragraph.Text>
        </Paragraph>
        <div className="flex gap-2">
          <Button display="block" size="medium" color="light" onClick={onCancel}>취소</Button>
          <Button display="block" size="medium" color="danger" onClick={onConfirm}>삭제</Button>
        </div>
      </Card>
    </motion.div>
  </motion.div>
);

/* ══════════════ 메인 페이지 ══════════════ */
export default function SuppliesPage() {
  const [items, setItems] = useState<ConsumableItem[]>([]);
  const [pets, setPets] = useState<{ id: number; name: string; imageUrl?: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [detailCache, setDetailCache] = useState<Record<number, ConsumableDetailData>>({});
  const [showForm, setShowForm] = useState(false);
  const [editData, setEditData] = useState<ConsumableDetailData | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ConsumableItem | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [cRes, pRes] = await Promise.all([
        getConsumables(),
        request<{ data: { id: number; name: string; imageUrl?: string }[] }>('/api/v1/pets', 'GET'),
      ]);
      setItems(cRes.data ?? []);
      setPets(pRes.data ?? []);
    } catch (e) {
      console.warn('데이터 로드 실패:', e);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggleExpand = async (id: number) => {
    if (expanded === id) { setExpanded(null); return; }
    setExpanded(id);
    if (!detailCache[id]) {
      try {
        const res = await getConsumableDetail(id);
        setDetailCache(prev => ({ ...prev, [id]: res.data }));
      } catch {}
    }
  };

  const handleEdit = async (item: ConsumableItem) => {
    try {
      const res = await getConsumableDetail(item.id);
      setEditData(res.data);
      setShowForm(true);
    } catch { setEditData(null); setShowForm(true); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try { await deleteConsumable(deleteTarget.id); } catch {}
    setDeleteTarget(null);
    load();
  };

  /* 상위 요약 */
  const soonItems = useMemo(() => {
    return items.filter(i => dday(i.nextPurchaseDate) <= 7).sort((a,b) => dday(a.nextPurchaseDate)-dday(b.nextPurchaseDate));
  }, [items]);

  if (showForm) {
    return <SupplyWizard
      mode={editData ? 'edit' : 'create'}
      initial={editData ?? undefined}
      pets={pets}
      onClose={() => { setShowForm(false); setEditData(null); }}
      onSave={() => { setShowForm(false); setEditData(null); load(); }}
    />;
  }

  return (
    <div className="min-h-screen pb-24" style={{ background: 'var(--color-pet-bg)' }}>
      {/* 헤더 영역 */}
      <div className="px-5 pt-6 pb-4">
        <Paragraph typography="t1" fontWeight="bold">
          <Paragraph.Text>소모품</Paragraph.Text>
        </Paragraph>
      </div>

      {/* 곧 교체 예정 배너 */}
      {soonItems.length > 0 && (
        <div className="px-5 mb-4">
          <Card elevation="medium" radius="large" padding="medium"
            htmlStyle={{ background: 'linear-gradient(135deg, #e8f0fe 0%, #f0f4ff 100%)' }}>
            <div className="text-[18px] font-bold text-[var(--color-pet-text-dark)] mb-1">
              {soonItems.length}개 소모품,
            </div>
            <div className="text-[18px] font-bold text-[var(--color-pet-text-dark)] mb-3">
              곧 교체 예정이에요 🐾
            </div>
            <div className="flex gap-2 mb-2 flex-wrap">
              <span className="text-[12px] px-2.5 py-1 rounded-full bg-white/70 font-semibold text-[var(--color-pet-text)]">
                이번 달 교체 <b>{soonItems.length}</b>개
              </span>
              <span className="text-[12px] px-2.5 py-1 rounded-full bg-white/70 font-semibold text-[var(--color-pet-text)]">
                총 등록 <b>{items.length}</b>개
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {soonItems.slice(0, 2).map(s => {
                const d = dday(s.nextPurchaseDate);
                return (
                  <Card key={s.id} elevation="low" radius="medium" padding="small"
                    htmlStyle={{ background: 'rgba(255,255,255,0.85)' }}>
                    <div className="text-[13px] font-bold text-[var(--color-pet-text-dark)]">{d <= 0 ? '교체 필요!' : `${d}일 뒤`}</div>
                    <div className="text-[11px] text-[var(--color-pet-text-secondary)] mt-0.5 truncate">{s.name}</div>
                  </Card>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {/* 내 소모품 리스트 */}
      <div className="px-5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[15px] font-bold text-[var(--color-pet-text-dark)]">내 소모품</span>
          <span className="text-[13px] text-[var(--color-pet-text-secondary)]">총 {items.length}개</span>
        </div>

        {loading ? (
          <div className="text-center py-12 text-[var(--color-pet-text-secondary)]">불러오는 중...</div>
        ) : items.length === 0 ? (
          <Card elevation="low" radius="large" padding="large">
            <div className="text-center py-6">
              <div className="text-[48px] mb-3">📦</div>
              <Paragraph typography="t5" color="var(--color-pet-text-secondary)" textAlign="center">
                <Paragraph.Text>등록된 소모품이 없어요</Paragraph.Text>
              </Paragraph>
            </div>
          </Card>
        ) : (
          <div className="flex flex-col gap-2.5">
            {[...items].sort((a, b) => dday(a.nextPurchaseDate) - dday(b.nextPurchaseDate)).map(item => {
              const cat = catByName(item.categoryName);
              const d = dday(item.nextPurchaseDate);
              const isOpen = expanded === item.id;
              const detail = detailCache[item.id];
              return (
                <Card key={item.id} elevation="low" radius="large" padding="medium"
                  onClick={() => toggleExpand(item.id)}
                  htmlStyle={{ cursor: 'pointer' }}>
                  <div className="flex items-center gap-3">
                    <div className="w-[40px] h-[40px] rounded-xl flex items-center justify-center text-[20px]"
                      style={{ background: cat.bg }}>{cat.emoji}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[15px] font-bold text-[var(--color-pet-text-dark)] truncate">{item.name}</div>
                      <div className="text-[12px] text-[var(--color-pet-text-secondary)] mt-0.5">{item.purchaseCycleDays}일 주기</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-bold"
                        style={{ color: d <= 0 ? '#dc2626' : d <= 3 ? '#f59e0b' : d <= 7 ? '#3182f6' : 'var(--color-pet-text-secondary)' }}>
                        {d <= 0 ? '교체 필요' : `D-${d}`}
                      </span>
                      <span className="text-[14px] text-[var(--color-pet-text-dim)] transition-transform duration-200"
                        style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>▼</span>
                    </div>
                  </div>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                        onClick={e => e.stopPropagation()}>
                        <div className="mt-3 pt-3 border-t border-[var(--color-pet-border)]">
                          {/* 태그 */}
                          <div className="flex gap-1.5 flex-wrap mb-3">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold"
                              style={{ background: cat.bg, color: cat.color }}>{cat.emoji} {cat.name}</span>
                            {detail?.pets?.map(p => (
                              <span key={p.petId} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#f0f4ff] text-[#3182f6]">🐾 {p.petName}</span>
                            ))}
                          </div>
                          {/* 상세 정보 */}
                          <div className="grid grid-cols-2 gap-2 text-[12px] mb-3">
                            <div className="text-[var(--color-pet-text-secondary)]">마지막 구매</div>
                            <div className="text-right font-semibold text-[var(--color-pet-text-dark)]">{item.lastPurchaseDate}</div>
                            <div className="text-[var(--color-pet-text-secondary)]">다음 교체일</div>
                            <div className="text-right font-semibold text-[var(--color-pet-text-dark)]">{item.nextPurchaseDate}</div>
                          </div>
                          {item.purchaseUrl && (
                            <a href={item.purchaseUrl} target="_blank" rel="noreferrer"
                              className="text-[12px] text-[#3182f6] underline mb-3 block">🔗 구매 링크</a>
                          )}
                          {/* 수정/삭제 */}
                          <div className="flex gap-2 mt-1">
                            <Button display="block" size="small" color="light" onClick={() => handleEdit(item)}>수정</Button>
                            <Button display="block" size="small" color="danger" onClick={() => setDeleteTarget(item)}>삭제</Button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* FAB */}
      <button
        onClick={() => { setEditData(null); setShowForm(true); }}
        className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 px-6 py-3 rounded-full bg-[#3182f6] text-white font-bold text-[15px] border-none cursor-pointer shadow-lg hover:bg-[#1b6de8] transition-colors"
        style={{ boxShadow: '0 4px 20px rgba(49,130,246,0.35)' }}>
        + 등록하기
      </button>

      {/* 삭제 확인 */}
      <AnimatePresence>
        {deleteTarget && (
          <DeleteConfirm
            name={deleteTarget.name}
            onCancel={() => setDeleteTarget(null)}
            onConfirm={handleDelete}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
