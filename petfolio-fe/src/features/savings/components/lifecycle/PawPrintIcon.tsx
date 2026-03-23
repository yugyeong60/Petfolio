import React from 'react';
import Image from 'next/image';
import PawPrintImg from '@/shared/components/ui/health/paw_print.png';

export const PawPrintIcon = () => (
  <Image
    src={PawPrintImg}
    alt="발자국"
    width={72}
    height={72}
    style={{ objectFit: 'contain' }}
  />
);
