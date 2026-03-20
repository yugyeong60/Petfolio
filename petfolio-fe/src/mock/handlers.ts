// ==========================================
// MSW 중앙 핸들러 통합 — 모든 API Mock
// ==========================================

// 인증
import { handlers as loginHandlers } from './Login';
import { handlers as logoutHandlers } from './Logout';
import { signUpHandlers } from './SignUP';

// 그룹
import { handlers as groupHandlers } from './Group';

// 펫
import { handlers as myPetsHandlers } from './MyPets';
import { handlers as detailPetHandlers } from './DetailPet';
import { handlers as deletePetHandlers } from './DeletePet';
import { handlers as myPetsStikersHandlers } from './MyPetsStikers';
import { handlers as generatePetImageHandlers } from './GeneratePetImage';


// 카드
import { handlers as getCardListHandlers } from './GetCardList';
import { handlers as cardHandlers } from './Card';

// 거래
import { handlers as getTransactionsHandlers } from './GetTransactions';
import { handlers as getTransactionDetailHandlers } from './GetTransactionDetail';
import { handlers as saveTransactionDetailHandlers } from './SaveTransactionDetail';
import { handlers as syncTransactionHandlers } from './SyncTransaction';
import { handlers as updateTransactionDetailHandlers } from './UpdateTransactionDetail';
import { handlers as updatePetExpenseHandlers } from './UpdatePetExpense';
import { handlers as getCategoriesHandlers } from './GetCategories';

// 소모품
import { handlers as createConsumableHandlers } from './CreateConsumable';
import { handlers as getConsumablesHandlers } from './GetConsumables';
import { handlers as getConsumableDetailHandlers } from './GetConsumableDetail';
import { handlers as updateConsumableHandlers } from './UpdateConsumable';
import { handlers as deleteConsumableHandlers } from './DeleteConsumable';
import { handlers as getProfileHandlers } from './GetProfile';

export const handlers = [
  // 인증
  ...loginHandlers,
  ...logoutHandlers,
  ...signUpHandlers,

  // 그룹
  ...groupHandlers,

  // 펫
  ...myPetsHandlers,
  ...detailPetHandlers,
  ...deletePetHandlers,
  ...myPetsStikersHandlers,
  ...generatePetImageHandlers,


  // 카드
  ...getCardListHandlers,
  ...cardHandlers,

  // 거래
  ...getTransactionsHandlers,
  ...getTransactionDetailHandlers,
  ...saveTransactionDetailHandlers,
  ...syncTransactionHandlers,
  ...updateTransactionDetailHandlers,
  ...updatePetExpenseHandlers,
  ...getCategoriesHandlers,

  // 소모품
  ...createConsumableHandlers,
  ...getConsumablesHandlers,
  ...getConsumableDetailHandlers,
  ...updateConsumableHandlers,
  ...deleteConsumableHandlers,
  ...getProfileHandlers,
];
