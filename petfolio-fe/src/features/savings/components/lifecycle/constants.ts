import { LifeCycleResponse } from '@/features/group/types/pet';
import { PetsStikers } from '@/features/user/types/myPetsStiker';

export interface BodyPartInfo {
  key: string;
  label: string;
}

export const BODY_PARTS: BodyPartInfo[] = [
  { key: 'head',  label: '머리' },
  { key: 'chest', label: '가슴' },
  { key: 'waist', label: '허리' },
  { key: 'legs',  label: '다리' },
  { key: 'whole', label: '전신' },
];

// ─── Body Part Positions (percentages for overlay) ──────────────────────────────────
export const PART_POSITIONS: Record<string, { top: string; left: string }> = {
  head:  { top: '25%', left: '50%' },   // 머리 (위 중앙)
  chest: { top: '55%', left: '38%' },   // 가슴 (중간 왼쪽)
  waist: { top: '50%', left: '68%' },   // 허리 (중간 오른쪽)
  legs:  { top: '82%', left: '42%' },   // 다리 (아래쪽 중심부)
  whole: { top: '15%', left: '85%' },   // 전신 (배지처럼 우측 상단 배치)
};

// ─── Dummy Fallback Data ──────────────────────────────────────────────────────
export const DUMMY_PET = {
  id: 0,
  name: '더미퍼피 (연결 안됨)',
  breed: '포메라니안',
};

export const DUMMY_STICKER: PetsStikers = {
  id: -1,
  category_id: 1,
  category_name: 'dummy_dog',
  created_at: new Date().toISOString(),
  image_url: 'https://cdn.pixabay.com/photo/2016/12/13/05/15/puppy-1903313_1280.jpg', // Fallback dog image
};

export const DUMMY_LIFECYCLE_DATA: LifeCycleResponse = {
  currentStageName: '성견기',
  lifeStages: [
    {
      stageName: '자견기 (머리)',
      ageRange: '0~1세',
      stageSummary: '급격한 성장이 이루어지는 시기입니다.',
      petMessage: { headline: '성장 지켜보기', detail: '뼈와 근육 발달을 위해 균형잡힌 영양을 챙겨주세요.' },
      checklist: [{ category: '예방접종', description: '기초 예방접종 5차까지 완료하기' }]
    },
    {
      stageName: '청년기 (가슴)',
      ageRange: '1~2세',
      stageSummary: '에너지가 넘치는 청년기입니다.',
      petMessage: { headline: '충분한 산책', detail: '가슴 근육 발달과 스트레스 해소를 위해 충분히 산책하세요.' },
      checklist: [{ category: '행동교정', description: '올바른 사회화 훈련 지속하기' }]
    },
    {
      stageName: '성견기 (허리)',
      ageRange: '2~7세',
      stageSummary: '건강의 완성 단계, 현재의 체력을 잘 유지해야 하는 시기입니다.',
      petMessage: { headline: '심장사상충 및 체중 관리', detail: '매달 예방약을 챙기고, 허리에 무리가 가지 않도록 체중을 관리하세요.' },
      checklist: [{ category: '정기검진', description: '1년에 한 번 정기 건강검진 받기' }]
    },
    {
      stageName: '노령기 (다리)',
      ageRange: '7세 이상',
      stageSummary: '관절 건강과 면역력이 떨어질 수 있는 시기입니다.',
      petMessage: { headline: '관절염 주의', detail: '무리한 점프나 계단 이동을 피하고 미끄럼 방지 매트를 깔아주세요.' },
      checklist: [{ category: '치아/관절', description: '부드러운 음식 급여 및 관절 영양제 챙기기' }]
    },
    {
      stageName: '전생애 (전신)',
      ageRange: '전연령',
      stageSummary: '건강 관리는 평생 중요합니다.',
      petMessage: { headline: '꾸준한 사랑과 관심', detail: '반려동물은 언제나 보호자의 사랑이 가장 큰 보약입니다.' },
      checklist: [{ category: '평생 관리', description: '매일매일 상태 체크하기' }]
    },
  ]
};
