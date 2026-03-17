/**
 * 아이콘 barrel export
 * 새 아이콘 추가 시 여기에 export 한 줄만 추가하면 됩니다.
 *
 * 사용 예시:
 *   import { Mic, Joystick } from '@/shared/components/ui/icon';
 */
export { Mic } from './Mic';
export { Joystick } from './Joystick';
export { PopcornIcon } from './PopcornIcon';
export { CheckCircle } from './CheckCircle';

// 레이아웃용 아이콘
export { Home } from './Home';
export { Wallet } from './Wallet';
export { Heart } from './Heart';
export { PiggyBank } from './PiggyBank';
export { Package } from './Package';
export { User } from './User';
export { Menu } from './Menu';
export { Book } from './Book';
export { Activity } from './Activity';
export { BarChart } from './BarChart';
export { PawPrint } from './PawPrint';

// SvgFrame과 IconProps도 re-export (새 아이콘 만들 때 편의용)
export { SvgFrame, type IconProps } from '@/shared/components/common/Assets';
