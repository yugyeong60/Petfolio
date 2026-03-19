import React, { useState } from 'react';
import { joinGroup } from '@/features/group/api/group';
import { Card } from '@/shared/components/common/Card';
import { Box } from '@/shared/components/common/Box';
import { Button } from '@/shared/components/common/Button';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { ApiError } from '@/api/request';

interface Props {
  onJoined: (groupId: number) => void;
  onBack: () => void;
}

const StepJoinGroup: React.FC<Props> = ({ onJoined, onBack }) => {
  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!code.trim()) { setError('초대 코드를 입력해주세요.'); return; }

    setIsLoading(true);
    try {
      const res = await joinGroup({ inviteCode: code.trim() });
      onJoined(res.data.groupId);
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.data?.message || '그룹 참여에 실패했습니다. 코드를 확인해주세요.');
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
            src="/images/onboarding-join.png"
            alt="그룹 참여하기"
            style={{ width: '120px', height: '120px', objectFit: 'contain', marginBottom: '4px' }}
          />
          <Paragraph typography="t3" fontWeight="bold" textAlign="center">
            <Paragraph.Text>그룹 참여하기</Paragraph.Text>
          </Paragraph>
          <Paragraph typography="t6" color="var(--color-pet-text-secondary)" textAlign="center">
            <Paragraph.Text>초대받은 코드를 입력해주세요</Paragraph.Text>
          </Paragraph>
        </Box>

        {/* 입력 폼 */}
        <form onSubmit={handleSubmit} noValidate style={{ width: '100%' }}>
          <Box direction="column" gap="medium" fullWidth>
            <input
              type="text" value={code}
              onChange={(e) => { setCode(e.target.value.toUpperCase()); setError(''); }}
              placeholder="초대 코드 (예: A1B2C3D4)"
              maxLength={8}
              style={{
                width: '100%', padding: '14px 16px', fontSize: '17px', outline: 'none',
                backgroundColor: error ? '#fef8f8' : 'var(--color-pet-input-bg)',
                border: error ? '1.5px solid #dc2626' : '1.5px solid transparent',
                borderRadius: '12px', color: 'var(--color-pet-text-dark)', transition: 'all 0.2s',
                fontFamily: 'inherit', boxSizing: 'border-box',
                textAlign: 'center', letterSpacing: '0.15em', fontWeight: 700,
              }}
            />
            {error && (
              <Paragraph typography="t7" color="#dc2626">
                <Paragraph.Text>{error}</Paragraph.Text>
              </Paragraph>
            )}
            <Button display="block" size="xlarge" color="primary" loading={isLoading} type="submit">
              참여하기
            </Button>
          </Box>
        </form>

        <Paragraph typography="t6" color="var(--color-pet-text-secondary)" textAlign="center">
          <span onClick={onBack} style={{ cursor: 'pointer' }}>← 돌아가기</span>
        </Paragraph>
      </Box>
    </Card>
  );
};

export default StepJoinGroup;
