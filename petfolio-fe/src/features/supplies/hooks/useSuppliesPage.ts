import { useState, useEffect, useMemo, useCallback } from 'react';
import { Effect } from 'effect';
import { getConsumableDetail } from '@/features/supplies/api/getConsumableDetailApi';
import { getConsumablesEffect } from '@/features/supplies/api/getConsumables.effect';
import { getConsumableDetailEffect } from '@/features/supplies/api/getConsumableDetail.effect';
import { deleteConsumableEffect } from '@/features/supplies/api/deleteConsumable.effect';
import type { HttpError } from '@/api/effect/errors';
import { useEffectMutation } from '@/shared/hooks/useEffectMutation';
import type { ConsumableItem, ConsumableDetailData } from '@/features/supplies/types/consumable';
import { usePets } from '@/features/pet';
import { dday } from '@/features/supplies/utils/supplyUtils';

export function useSuppliesPage(initialItems: ConsumableItem[] | null) {
  const [items, setItems] = useState<ConsumableItem[]>(initialItems || []);
  const { pets: globalPets, stickerImages, mainPetId } = usePets();
  const [loading, setLoading] = useState(!initialItems);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [detailCache, setDetailCache] = useState<Record<number, ConsumableDetailData>>({});
  
  const [showForm, setShowForm] = useState(false);
  const [editData, setEditData] = useState<ConsumableDetailData | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ConsumableItem | null>(null);
  const [effectError, setEffectError] = useState<HttpError | null>(null);

  const { mutate: deleteEffect, error: deleteError } = useEffectMutation(
    (id: number) => deleteConsumableEffect(id)
  );

  const allStickers = useMemo(() => {
    if (mainPetId && stickerImages[mainPetId]) return stickerImages[mainPetId].map(s => s.imageUrl);
    if (globalPets.length > 0 && stickerImages[globalPets[0].id]) return stickerImages[globalPets[0].id].map(s => s.imageUrl);
    return Object.values(stickerImages).flat().map(s => s.imageUrl);
  }, [stickerImages, mainPetId, globalPets]);

  useEffect(() => {
    if (items.length > 0) {
      items.forEach(async (it) => {
        if (!detailCache[it.id]) {
          try {
            const res = await getConsumableDetail(it.id);
            if (res.data) setDetailCache(prev => ({ ...prev, [it.id]: res.data }));
          } catch (e) {
            console.error(`Failed to pre-fetch detail for item ${it.id}`, e);
          }
        }
      });
    }
  }, [items, detailCache]);

  const load = useCallback(async () => {
    setLoading(true);
    setEffectError(null);
    const exit = await Effect.runPromiseExit(getConsumablesEffect());
    
    if (exit._tag === 'Success') {
      const data = (exit.value as { data: ConsumableItem[] }).data;
      setItems(data ?? []);
    } else if (exit.cause._tag === 'Fail') {
      setEffectError(exit.cause.error as HttpError);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (initialItems) return;
    const timer = setTimeout(() => { load(); }, 0);
    return () => clearTimeout(timer);
  }, [load, initialItems]);

  const toggleExpand = async (id: number) => {
    if (expanded === id) { setExpanded(null); return; }
    setExpanded(id);
    if (!detailCache[id]) {
      const exit = await Effect.runPromiseExit(getConsumableDetailEffect(id));
      if (exit._tag === 'Success') {
        const data = (exit.value as { data: ConsumableDetailData }).data;
        setDetailCache(prev => ({ ...prev, [id]: data }));
      } else if (exit.cause._tag === 'Fail') {
        setEffectError(exit.cause.error as HttpError);
      }
    }
  };

  const handleEdit = async (item: ConsumableItem) => {
    try {
      const res = await getConsumableDetail(item.id);
      setEditData(res.data);
      setShowForm(true);
    } catch { 
      setEditData(null); 
      setShowForm(true); 
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await deleteEffect(deleteTarget.id);
    if (deleteError) setEffectError(deleteError);
    setDeleteTarget(null);
    load();
  };

  const soonItems = useMemo(() => {
    return items.filter(i => dday(i.nextPurchaseDate) <= 7).sort((a,b) => dday(a.nextPurchaseDate)-dday(b.nextPurchaseDate));
  }, [items]);

  return {
    items, globalPets, stickerImages, allStickers, soonItems,
    loading, expanded, detailCache,
    showForm, editData, deleteTarget, effectError,
    setShowForm, setEditData, setDeleteTarget, setEffectError,
    load, toggleExpand, handleEdit, handleDelete
  };
}
