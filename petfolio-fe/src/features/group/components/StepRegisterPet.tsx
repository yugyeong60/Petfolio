import React, { useState } from 'react';
import { registerPet } from '@/features/group/api/pet';
import { Card } from '@/shared/components/common/Card';
import { Box } from '@/shared/components/common/Box';
import { Button } from '@/shared/components/common/Button';
import { Select } from '@/shared/components/common/Select';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { ApiError } from '@/api/request';

interface Props {
  onRegistered: () => void;
  onSkip: () => void;
}

const inputStyle = (hasError = false): React.CSSProperties => ({
  width: '100%', padding: '14px 16px', fontSize: '15px', outline: 'none',
  backgroundColor: hasError ? '#fef8f8' : 'var(--color-pet-input-bg)',
  border: hasError ? '1.5px solid #dc2626' : '1.5px solid transparent',
  borderRadius: '12px', color: 'var(--color-pet-text-dark)', transition: 'all 0.2s',
  fontFamily: 'inherit', boxSizing: 'border-box' as const,
});

const speciesOptions = [
  { label: '🐶 강아지', value: 'DOG' },
  { label: '🐱 고양이', value: 'CAT' },
];

const genderOptions = [
  { label: '♂ 남아', value: 'MALE' },
  { label: '♀ 여아', value: 'FEMALE' },
];

const StepRegisterPet: React.FC<Props> = ({ onRegistered, onSkip }) => {
  const [form, setForm] = useState({
    name: '', species: 'DOG' as 'DOG' | 'CAT',
    breed: '', gender: 'MALE' as 'MALE' | 'FEMALE',
    birthdate: '', weight: '', memo: '', is_neutered: false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const update = (key: string, value: string | boolean) => {
    setForm(prev => ({ ...prev, [key]: value }));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) { setError('반려동물 이름을 입력해주세요.'); return; }
    if (!form.breed.trim()) { setError('품종을 입력해주세요.'); return; }

    setIsLoading(true);
    try {
      await registerPet({
        name: form.name.trim(),
        species: form.species,
        breed: form.breed.trim(),
        gender: form.gender,
        birthdate: form.birthdate || '2020-01-01',
        weight: parseFloat(form.weight) || 0,
        memo: form.memo,
        is_neutered: form.is_neutered,
      });
      onRegistered();
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.data?.message || '등록에 실패했습니다.');
      } else {
        setError('네트워크 오류가 발생했습니다.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card elevation="medium" radius="large" padding="large">
      <Box direction="column" gap="large" alignItems="center">
        {/* 아이콘 + 타이틀 */}
        <Box direction="column" gap="xsmall" alignItems="center">
          <img
            src="/images/onboarding-pet.png"
            alt="반려동물 등록"
            style={{ width: '120px', height: '120px', objectFit: 'contain', marginBottom: '4px' }}
          />
          <Paragraph typography="t3" fontWeight="bold" textAlign="center">
            <Paragraph.Text>반려동물 등록</Paragraph.Text>
          </Paragraph>
          <Paragraph typography="t6" color="var(--color-pet-text-secondary)" textAlign="center">
            <Paragraph.Text>우리 아이 정보를 입력해주세요</Paragraph.Text>
          </Paragraph>
        </Box>

        {/* 입력 폼 */}
        <form onSubmit={handleSubmit} noValidate style={{ width: '100%' }}>
          <Box direction="column" gap="small" fullWidth>
            {/* 이름 */}
            <input type="text" value={form.name}
              onChange={(e) => update('name', e.target.value)}
              placeholder="이름 (예: 초코)" style={inputStyle()}
            />

            {/* 종류 + 성별 */}
            <Box direction="row" gap="small" fullWidth>
              <Select
                options={speciesOptions}
                value={form.species}
                onChange={(val) => update('species', val)}
                size="large" fullWidth
              />
              <Select
                options={genderOptions}
                value={form.gender}
                onChange={(val) => update('gender', val)}
                size="large" fullWidth
              />
            </Box>

            {/* 품종 */}
            <input type="text" value={form.breed}
              onChange={(e) => update('breed', e.target.value)}
              placeholder="품종 (예: 푸들)" style={inputStyle()}
            />

            {/* 생년월일 + 몸무게 */}
            <Box direction="row" gap="small" fullWidth>
              <input type="date" value={form.birthdate}
                onChange={(e) => update('birthdate', e.target.value)}
                style={{ ...inputStyle(), flex: 1 }}
              />
              <input type="number" value={form.weight}
                onChange={(e) => update('weight', e.target.value)}
                placeholder="몸무게 (kg)" step="0.1" min="0"
                style={{ ...inputStyle(), flex: 1 }}
              />
            </Box>

            {/* 메모 */}
            <input type="text" value={form.memo}
              onChange={(e) => update('memo', e.target.value)}
              placeholder="메모 (선택, 예: 알레르기 있음)" style={inputStyle()}
            />

            {/* 중성화 */}
            <label style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '12px 16px', backgroundColor: 'var(--color-pet-input-bg)', borderRadius: '12px',
              cursor: 'pointer', fontSize: '15px', color: 'var(--color-pet-text-dark)',
            }}>
              <input type="checkbox" checked={form.is_neutered}
                onChange={(e) => update('is_neutered', e.target.checked)}
                style={{ width: '18px', height: '18px', accentColor: '#FF9500' }}
              />
              중성화 완료
            </label>

            {error && (
              <Paragraph typography="t7" color="#dc2626">
                <Paragraph.Text>{error}</Paragraph.Text>
              </Paragraph>
            )}

            <Button display="block" size="xlarge" color="primary" loading={isLoading} type="submit">
              등록하기
            </Button>
          </Box>
        </form>

        <Paragraph typography="t6" color="var(--color-pet-text-secondary)" textAlign="center">
          <span onClick={onSkip} style={{ cursor: 'pointer' }}>나중에 할게요 →</span>
        </Paragraph>
      </Box>
    </Card>
  );
};

export default StepRegisterPet;
