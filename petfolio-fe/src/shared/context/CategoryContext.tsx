import React, { createContext, useContext, useState, useEffect } from 'react';
import { getCategories } from '@/features/transaction/api/getCategoriesApi';
import type { CategoryItem } from '@/features/transaction/types/category';

interface CategoryContextValue {
  categories: CategoryItem[];
  /** categoryName 목록 (ex: ['사료','간식',...]) */
  categoryNames: string[];
  /** categoryId → categoryName 맵 */
  categoryMap: Record<number, string>;
  loading: boolean;
}

const CategoryContext = createContext<CategoryContextValue>({
  categories: [],
  categoryNames: [],
  categoryMap: {},
  loading: true,
});

export const useCategories = () => useContext(CategoryContext);

export const CategoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getCategories();
        if (res.data) setCategories(res.data);
      } catch (e) {
        console.error('카테고리 로딩 실패:', e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const categoryNames = categories.map(c => c.categoryName);
  const categoryMap = categories.reduce<Record<number, string>>((acc, c) => {
    acc[c.categoryId] = c.categoryName;
    return acc;
  }, {});

  return (
    <CategoryContext.Provider value={{ categories, categoryNames, categoryMap, loading }}>
      {children}
    </CategoryContext.Provider>
  );
};
