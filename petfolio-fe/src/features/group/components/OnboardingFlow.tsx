import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { motion, AnimatePresence } from 'framer-motion';
import Lottie from 'lottie-react';
import { Button } from '@/shared/components/common/Button';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { createGroup } from '@/features/group/api/group';
import { joinGroup } from '@/features/group/api/group';
import { registerPet } from '@/features/group/api/pet';
import { ApiError } from '@/api/request';

// Lottie ? ë‹ˆë©”ì´??JSON import
import happyDogAnimation from '@/shared/components/lottle/Happy Dog.json';
import blinkingKittyAnimation from '@/shared/components/lottle/Blinking Kitty.json';

type Step = 'choice' | 'create' | 'join' | 'registerPet';

const pageVariants = {
  enter: { opacity: 0, y: 40 },
  center: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

const inputStyle = (hasError = false): React.CSSProperties => ({
  width: '100%', padding: '14px 16px', fontSize: '15px', outline: 'none',
  backgroundColor: hasError ? '#fef8f8' : 'var(--color-pet-input-bg)',
  border: hasError ? '1.5px solid #dc2626' : '1.5px solid transparent',
  borderRadius: '12px', color: 'var(--color-pet-text-dark)', transition: 'all 0.2s',
  fontFamily: 'inherit', boxSizing: 'border-box' as const,
});

const OnboardingFlow: React.FC = () => {
  const router = useRouter();
  const [step, setStep] = useState<Step>('choice');
  const [inviteCode, setInviteCode] = useState('');

  const [groupName, setGroupName] = useState('');
  const [groupLoading, setGroupLoading] = useState(false);
  const [groupError, setGroupError] = useState('');

  const [joinCode, setJoinCode] = useState('');
  const [joinLoading, setJoinLoading] = useState(false);
  const [joinError, setJoinError] = useState('');

  const [petForm, setPetForm] = useState({
    name: '', species: 'DOG' as 'DOG' | 'CAT',
    breed: '', gender: 'MALE' as 'MALE' | 'FEMALE',
    birthdate: '', weight: '', memo: '', is_neutered: false,
  });
  const [petLoading, setPetLoading] = useState(false);
  const [petError, setPetError] = useState('');

  const goHome = () => router.replace('/home');

  const handleCreateGroup = async () => {
    setGroupError('');
    if (!groupName.trim()) { setGroupError('ê·¸ë£¹ ?´ë¦„???…ë ¥?´ì£¼?¸ìš”.'); return; }
    setGroupLoading(true);
    try {
      const res = await createGroup({ name: groupName.trim() });
      setInviteCode(res.data.inviteCode);
      setStep('registerPet');
    } catch (err) {
      setGroupError(err instanceof ApiError ? (err.data?.message || 'ê·¸ë£¹ ?ì„±???¤íŒ¨?ˆìŠµ?ˆë‹¤.') : '?¤íŠ¸?Œí¬ ?¤ë¥˜');
    } finally { setGroupLoading(false); }
  };

  const handleJoinGroup = async () => {
    setJoinError('');
    if (!joinCode.trim()) { setJoinError('ì´ˆë? ì½”ë“œë¥??…ë ¥?´ì£¼?¸ìš”.'); return; }
    setJoinLoading(true);
    try {
      await joinGroup({ inviteCode: joinCode.trim() });
      goHome();
    } catch (err) {
      setJoinError(err instanceof ApiError ? (err.data?.message || 'ì½”ë“œë¥??•ì¸?´ì£¼?¸ìš”.') : '?¤íŠ¸?Œí¬ ?¤ë¥˜');
    } finally { setJoinLoading(false); }
  };

  const handleRegisterPet = async () => {
    setPetError('');
    if (!petForm.name.trim()) { setPetError('?´ë¦„???…ë ¥?´ì£¼?¸ìš”.'); return; }
    if (!petForm.breed.trim()) { setPetError('?ˆì¢…???…ë ¥?´ì£¼?¸ìš”.'); return; }
    setPetLoading(true);
    try {
      await registerPet({
        name: petForm.name.trim(), species: petForm.species,
        breed: petForm.breed.trim(), gender: petForm.gender,
        birthdate: petForm.birthdate || '2020-01-01',
        weight: parseFloat(petForm.weight) || 0,
        memo: petForm.memo, is_neutered: petForm.is_neutered,
      });
      goHome();
    } catch (err) {
      setPetError(err instanceof ApiError ? (err.data?.message || '?±ë¡ ?¤íŒ¨') : '?¤íŠ¸?Œí¬ ?¤ë¥˜');
    } finally { setPetLoading(false); }
  };

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'var(--color-pet-auth-bg)',
      fontFamily: '"Pretendard", "Noto Sans KR", -apple-system, sans-serif',
      overflow: 'auto',
    }}>
      <AnimatePresence mode="wait">
        {/* ==================== STEP: CHOICE ==================== */}
        {step === 'choice' && (
          <motion.div key="choice" variants={pageVariants}
            initial="enter" animate="center" exit="exit"
            transition={{ duration: 0.4 }}
            style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '48px 24px 32px' }}
          >
            {/* ê°•ì•„ì§€ + ê³ ì–‘???¨ê»˜ */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
              <Lottie animationData={happyDogAnimation} loop autoplay renderer={"canvas" as any}
                style={{ width: 220, height: 220, marginRight: -48 }} />
              <Lottie animationData={blinkingKittyAnimation} loop autoplay renderer={"canvas" as any}
                style={{ width: 220, height: 220 }} />
            </div>

            <Paragraph typography="t2" fontWeight="bold" textAlign="center" style={{ marginBottom: 8 }}>
              <Paragraph.Text>ë°˜ë ¤?™ë¬¼ ê°€ê³„ë?,{'\n'}?¨ê»˜ ?œì‘?´ë³¼ê¹Œìš”?</Paragraph.Text>
            </Paragraph>
            <Paragraph typography="t5" color="var(--color-pet-text-secondary)" textAlign="center" style={{ marginBottom: 48 }}>
              <Paragraph.Text>ê°€ì¡±ê³¼ ?¨ê»˜ ?°ë¦¬ ?„ì´??ëª¨ë“  ê²ƒì„ ê¸°ë¡?´ìš”</Paragraph.Text>
            </Paragraph>

            <div style={{ width: '100%', maxWidth: '400px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <Button display="block" size="xlarge" color="primary" onClick={() => setStep('create')}>
                ??ê·¸ë£¹ ë§Œë“¤ê¸?              </Button>
              <Button display="block" size="xlarge" color="dark" variant="weak" onClick={() => setStep('join')}>
                ê¸°ì¡´ ê·¸ë£¹ ì°¸ì—¬?˜ê¸°
              </Button>
            </div>
          </motion.div>
        )}

        {/* ==================== STEP: CREATE ==================== */}
        {step === 'create' && (
          <motion.div key="create" variants={pageVariants}
            initial="enter" animate="center" exit="exit"
            transition={{ duration: 0.4 }}
            style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '48px 24px 32px' }}
          >
            <Lottie animationData={happyDogAnimation} loop autoplay renderer={"canvas" as any}
              style={{ width: 260, height: 260, marginBottom: '8px' }} />

            <Paragraph typography="t2" fontWeight="bold" textAlign="center" style={{ marginBottom: 8 }}>
              <Paragraph.Text>ê·¸ë£¹ ?´ë¦„???•í•´ì£¼ì„¸??/Paragraph.Text>
            </Paragraph>
            <Paragraph typography="t5" color="var(--color-pet-text-secondary)" textAlign="center" style={{ marginBottom: 32 }}>
              <Paragraph.Text>ê°€ê³„ë?ë¥??¨ê»˜ ê´€ë¦¬í•  ê·¸ë£¹?´ì—??/Paragraph.Text>
            </Paragraph>

            <div style={{ width: '100%', maxWidth: '400px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input type="text" value={groupName}
                onChange={(e) => { setGroupName(e.target.value); setGroupError(''); }}
                placeholder="ê·¸ë£¹ ?´ë¦„ (?? ?°ë¦¬ ê°€ì¡?"
                style={{ ...inputStyle(!!groupError), textAlign: 'center', fontWeight: 600, letterSpacing: '0.1em' }}
              />
              {groupError && <Paragraph typography="t7" color="#dc2626" textAlign="center"><Paragraph.Text>{groupError}</Paragraph.Text></Paragraph>}
              <Button display="block" size="xlarge" color="primary" loading={groupLoading} onClick={handleCreateGroup}>
                ê·¸ë£¹ ë§Œë“¤ê¸?              </Button>
              <div style={{ textAlign: 'center', marginTop: '8px' }}>
                <span onClick={() => setStep('choice')} style={{ fontSize: '14px', color: 'var(--color-pet-text-secondary)', cursor: 'pointer' }}>???Œì•„ê°€ê¸?/span>
              </div>
            </div>
          </motion.div>
        )}

        {/* ==================== STEP: JOIN ==================== */}
        {step === 'join' && (
          <motion.div key="join" variants={pageVariants}
            initial="enter" animate="center" exit="exit"
            transition={{ duration: 0.4 }}
            style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '48px 24px 32px' }}
          >
            <Lottie animationData={blinkingKittyAnimation} loop autoplay renderer={"canvas" as any}
              style={{ width: 260, height: 260, marginBottom: '8px' }} />

            <Paragraph typography="t2" fontWeight="bold" textAlign="center" style={{ marginBottom: 8 }}>
              <Paragraph.Text>ì´ˆë? ì½”ë“œë¥??…ë ¥?´ì£¼?¸ìš”</Paragraph.Text>
            </Paragraph>
            <Paragraph typography="t5" color="var(--color-pet-text-secondary)" textAlign="center" style={{ marginBottom: 32 }}>
              <Paragraph.Text>ê°€ì¡±ì´ ê³µìœ ??ì½”ë“œë¡??©ë¥˜?´ìš”</Paragraph.Text>
            </Paragraph>

            <div style={{ width: '100%', maxWidth: '400px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <input type="text" value={joinCode}
                onChange={(e) => { setJoinCode(e.target.value.toUpperCase()); setJoinError(''); }}
                placeholder="ì´ˆë? ì½”ë“œ (?? A1B2C3D4)" maxLength={8}
                style={{
                  ...inputStyle(!!joinError),
                  textAlign: 'center', letterSpacing: '0.1em', fontWeight: 600,
                }}
              />
              {joinError && <Paragraph typography="t7" color="#dc2626" textAlign="center"><Paragraph.Text>{joinError}</Paragraph.Text></Paragraph>}
              <Button display="block" size="xlarge" color="primary" loading={joinLoading} onClick={handleJoinGroup}>
                ì°¸ì—¬?˜ê¸°
              </Button>
              <div style={{ textAlign: 'center', marginTop: '8px' }}>
                <span onClick={() => setStep('choice')} style={{ fontSize: '14px', color: 'var(--color-pet-text-secondary)', cursor: 'pointer' }}>???Œì•„ê°€ê¸?/span>
              </div>
            </div>
          </motion.div>
        )}

        {/* ==================== STEP: REGISTER PET ==================== */}
        {step === 'registerPet' && (
          <motion.div key="pet" variants={pageVariants}
            initial="enter" animate="center" exit="exit"
            transition={{ duration: 0.4 }}
            style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '40px 24px 32px' }}
          >
            {/* ??ì¢…ë¥˜???°ë¼ ?¤ë¥´ê²?*/}
            <div style={{ display: 'flex', alignItems: 'flex-end', marginBottom: '12px' }}>
              <Lottie
                animationData={petForm.species === 'DOG' ? happyDogAnimation : blinkingKittyAnimation}
                loop autoplay renderer={"canvas" as any}
                style={{ width: 220, height: 220 }}
              />
            </div>

            <Paragraph typography="t2" fontWeight="bold" textAlign="center" style={{ marginBottom: 8 }}>
              <Paragraph.Text>?°ë¦¬ ?„ì´ë¥??±ë¡?´ì£¼?¸ìš”</Paragraph.Text>
            </Paragraph>
            <Paragraph typography="t5" color="var(--color-pet-text-secondary)" textAlign="center" style={{ marginBottom: 20 }}>
              <Paragraph.Text>ë°˜ë ¤?™ë¬¼??ê¸°ë³¸ ?•ë³´ë¥??…ë ¥?´ìš”</Paragraph.Text>
            </Paragraph>

            {inviteCode && (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                style={{ padding: '10px 20px', borderRadius: '12px', marginBottom: '16px', background: '#f0f4ff', textAlign: 'center' }}>
                <span style={{ fontSize: '13px', color: '#3182f6', fontWeight: 600 }}>
                  ì´ˆë? ì½”ë“œ: <strong style={{ letterSpacing: '0.1em' }}>{inviteCode}</strong>
                </span><br />
                <span style={{ fontSize: '11px', color: 'var(--color-pet-text-secondary)' }}>ê°€ì¡±ì—ê²?ê³µìœ ?´ì£¼?¸ìš”</span>
              </motion.div>
            )}

            <div style={{ width: '100%', maxWidth: '400px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <input type="text" value={petForm.name} onChange={(e) => { setPetForm(p => ({ ...p, name: e.target.value })); setPetError(''); }}
                placeholder="?´ë¦„ (?? ì´ˆì½”)" style={inputStyle()} />
              <div style={{ display: 'flex', gap: '10px' }}>
                <select value={petForm.species} onChange={(e) => setPetForm(p => ({ ...p, species: e.target.value as 'DOG' | 'CAT' }))}
                  style={{ ...inputStyle(), flex: 1, appearance: 'none' as const }}>
                  <option value="DOG">?¶ ê°•ì•„ì§€</option><option value="CAT">?± ê³ ì–‘??/option>
                </select>
                <select value={petForm.gender} onChange={(e) => setPetForm(p => ({ ...p, gender: e.target.value as 'MALE' | 'FEMALE' }))}
                  style={{ ...inputStyle(), flex: 1, appearance: 'none' as const }}>
                  <option value="MALE">???¨ì•„</option><option value="FEMALE">?€ ?¬ì•„</option>
                </select>
              </div>
              <input type="text" value={petForm.breed} onChange={(e) => setPetForm(p => ({ ...p, breed: e.target.value }))}
                placeholder="?ˆì¢… (?? ?¸ë“¤)" style={inputStyle()} />
              <div style={{ display: 'flex', gap: '10px' }}>
                <input type="date" value={petForm.birthdate} onChange={(e) => setPetForm(p => ({ ...p, birthdate: e.target.value }))}
                  style={{ ...inputStyle(), flex: 1 }} />
                <input type="number" value={petForm.weight} onChange={(e) => setPetForm(p => ({ ...p, weight: e.target.value }))}
                  placeholder="ëª¸ë¬´ê²?(kg)" step="0.1" min="0" style={{ ...inputStyle(), flex: 1 }} />
              </div>
              <input type="text" value={petForm.memo} onChange={(e) => setPetForm(p => ({ ...p, memo: e.target.value }))}
                placeholder="ë©”ëª¨ (? íƒ)" style={inputStyle()} />
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', backgroundColor: '#f7f7f9', borderRadius: '12px', cursor: 'pointer', fontSize: '15px', color: '#1a1a2e' }}>
                <input type="checkbox" checked={petForm.is_neutered} onChange={(e) => setPetForm(p => ({ ...p, is_neutered: e.target.checked }))}
                  style={{ width: '18px', height: '18px', accentColor: '#3182f6' }} />
                ì¤‘ì„±???„ë£Œ
              </label>
              {petError && <Paragraph typography="t7" color="#dc2626" textAlign="center"><Paragraph.Text>{petError}</Paragraph.Text></Paragraph>}
              <Button display="block" size="xlarge" color="primary" loading={petLoading} onClick={handleRegisterPet}>
                ?±ë¡?˜ê¸°
              </Button>
              <div style={{ textAlign: 'center', marginTop: '4px' }}>
                <span onClick={goHome} style={{ fontSize: '14px', color: 'var(--color-pet-text-secondary)', cursor: 'pointer' }}>?˜ì¤‘??? ê²Œ????/span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default OnboardingFlow;
