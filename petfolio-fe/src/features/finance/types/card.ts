export interface RegisterCardRequest {
  cardNo: string;
  cvc: string;
}

export interface CardItem {
  cardId: number;
  cardCompany: string;
  cardName: string;
  maskedCardNo: string;
  validThru?: string;
  monthlyTransactionCount?: number;
  balance?: number;
}
