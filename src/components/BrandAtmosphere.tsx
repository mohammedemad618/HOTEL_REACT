'use client';

import React from 'react';
import { IconNuraMark } from '@/components/Icons';

export default function BrandAtmosphere() {
  return (
    <div className="brand-atmosphere" aria-hidden="true">
      <div className="brand-mesh" />
      <div className="brand-haze brand-haze-1" />
      <div className="brand-haze brand-haze-2" />
      <div className="brand-sheen" />
      <div className="brand-orb brand-orb-1" />
      <div className="brand-orb brand-orb-2" />
      <div className="brand-orb brand-orb-3" />
      <div className="brand-beam brand-beam-1" />
      <div className="brand-beam brand-beam-2" />
      <div className="brand-constellation brand-constellation-1" />
      <div className="brand-constellation brand-constellation-2" />
      <IconNuraMark className="brand-mark brand-mark-1" />
      <IconNuraMark className="brand-mark brand-mark-2" />
      <IconNuraMark className="brand-mark brand-mark-3" />
      <div className="brand-grain" />
    </div>
  );
}
