import React from 'react';
import TransactionEditForm from './TransactionEditForm';
import TransactionAddForm from './TransactionAddForm';
import type { TransactionItem, TransactionFormProps } from '../types';

/**
 * 분기 래퍼: mode에 따라 AddForm / EditForm을 렌더링
 */
const TransactionForm: React.FC<TransactionFormProps> = (props) => {
  const { mode, transaction, dateString, categoryOptions, petList, onSave, onCancel } = props;

  if (mode === 'edit' && transaction) {
    return (
      <TransactionEditForm
        transaction={transaction}
        categoryOptions={categoryOptions}
        petList={petList}
        onSave={onSave}
        onCancel={onCancel}
      />
    );
  }

  return (
    <TransactionAddForm
      dateString={dateString ?? ''}
      categoryOptions={categoryOptions}
      petList={petList}
      onSave={(data) => {
        // AddForm 결과를 TransactionItem으로 변환
        onSave({
          id: `new-${Date.now()}`,
          store: '',
          category: data.category,
          amount: data.amount,
          time: new Date().toTimeString().slice(0, 5),
          isPet: true,
          pets: data.pets,
          recordedBy: '',
        });
      }}
      onCancel={onCancel}
    />
  );
};

TransactionForm.displayName = 'TransactionForm';
export default TransactionForm;
