import type { ReactNode } from 'react';
import { StoreScroll } from '@/features/store/ui/StoreScroll';
import { StoreNotice } from '@/features/store/ui/StoreNotice';
import { PhysicalStore } from '@/features/store/ui/PhysicalStore';

export default function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <StoreScroll />
      <StoreNotice />
      {children}
      <PhysicalStore />
    </>
  );
}
