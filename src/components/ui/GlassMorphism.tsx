
import React from 'react';
import { cn } from '@/lib/utils';

interface GlassMorphismProps {
  children: React.ReactNode;
  className?: string;
  intensity?: 'low' | 'medium' | 'high';
}

const GlassMorphism: React.FC<GlassMorphismProps> = ({
  children,
  className,
  intensity = 'medium',
}) => {
  const getIntensityClasses = () => {
    switch (intensity) {
      case 'low':
        return 'glass-surface backdrop-blur-sm border shadow-sm';
      case 'high':
        return 'glass-surface backdrop-blur-xl border shadow-xl';
      case 'medium':
      default:
        return 'glass-surface backdrop-blur-md border shadow-lg';
    }
  };

  return (
    <div className={cn(getIntensityClasses(), 'rounded-xl', className)}>
      {children}
    </div>
  );
};

export default GlassMorphism;
