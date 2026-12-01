import React from 'react';
import { Globe } from 'lucide-react';
import { PlatformId } from '../types/kontenplan';

export const KontenPlanLogo: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M7 15.5L39.5 7.5L41 13.5L8.5 21.5L7 15.5Z"
      fill="#704344"
    />
    <path
      d="M14 13.8L18 19.2M24 11.3L28 16.7M34 8.8L37.5 14.3"
      stroke="#FFF8F3"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <rect
      x="7"
      y="20"
      width="34"
      height="21"
      rx="4.5"
      fill="#704344"
    />
    <path
      d="M21.5 26.2L30 30.5L21.5 34.8V26.2Z"
      fill="#FFF8F3"
    />
  </svg>
);

export const PlatformIcon: React.FC<{ platform: PlatformId; size?: number; className?: string }> = ({
  platform,
  size = 24,
  className = '',
}) => {
  switch (platform) {
    case 'instagram':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="igGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FD5949" />
              <stop offset="50%" stopColor="#D6249F" />
              <stop offset="100%" stopColor="#285AEB" />
            </linearGradient>
            <radialGradient id="igWarm" cx="25%" cy="100%" r="80%">
              <stop offset="0%" stopColor="#FDF497" />
              <stop offset="45%" stopColor="#FD5949" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#D6249F" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect x="4" y="4" width="40" height="40" rx="11" fill="url(#igGrad)" />
          <rect x="4" y="4" width="40" height="40" rx="11" fill="url(#igWarm)" />
          <rect x="12" y="12" width="24" height="24" rx="7" stroke="#FFFFFF" strokeWidth="3" fill="none" />
          <circle cx="24" cy="24" r="5.5" stroke="#FFFFFF" strokeWidth="3" fill="none" />
          <circle cx="31.5" cy="16.5" r="1.8" fill="#FFFFFF" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="11" fill="#18181B" />
          <path
            d="M31.5 18.2C29.3 18.2 27.4 16.6 27 14.4V13.5H23.2V28.4C23.2 30.3 21.7 31.8 19.8 31.8C17.9 31.8 16.4 30.3 16.4 28.4C16.4 26.5 17.9 25 19.8 25C20.2 25 20.6 25.1 21 25.2V21.3C20.6 21.2 20.2 21.2 19.8 21.2C15.8 21.2 12.6 24.4 12.6 28.4C12.6 32.4 15.8 35.6 19.8 35.6C23.8 35.6 27 32.4 27 28.4V20.9C28.4 21.9 30.1 22.5 32 22.5V18.2H31.5Z"
            fill="#FFFFFF"
          />
          <path
            d="M31.5 17.4C29.3 17.4 27.4 15.8 27 13.6V12.7H24V27.6C24 29.5 22.5 31 20.6 31"
            stroke="#25F4EE"
            strokeWidth="1.2"
            fill="none"
          />
        </svg>
      );
    case 'youtube':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="4" y="9" width="40" height="30" rx="9" fill="#DC2626" />
          <path d="M20 17.5L31.5 24L20 30.5V17.5Z" fill="#FFFFFF" />
        </svg>
      );
    case 'facebook':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="11" fill="#1877F2" />
          <path
            d="M26.5 38V26.5H30.4L31 22H26.5V19.1C26.5 17.8 26.9 16.9 28.7 16.9H31.1V12.9C30.7 12.8 29.2 12.7 27.6 12.7C24.2 12.7 21.9 14.8 21.9 18.6V22H18V26.5H21.9V38H26.5Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'x':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="11" fill="#18181B" />
          <path
            d="M29.9 14H33.6L25.5 23.2L35 35H27.5L21.7 27.4L15 35H11.3L20 25.1L10.9 14H18.6L23.9 21L29.9 14ZM28.6 32.8H30.7L17.4 16H15.2L28.6 32.8Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    case 'linkedin':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" className={className} aria-hidden="true">
          <rect x="4" y="4" width="40" height="40" rx="11" fill="#0A66C2" />
          <path
            d="M15.8 20.5H19.8V33.5H15.8V20.5ZM17.8 14C19.1 14 20.1 15 20.1 16.3C20.1 17.6 19.1 18.6 17.8 18.6C16.5 18.6 15.5 17.6 15.5 16.3C15.5 15 16.5 14 17.8 14ZM22.3 20.5H26.1V22.3H26.2C26.7 21.3 28 20.2 29.9 20.2C33.8 20.2 34.5 22.8 34.5 26.2V33.5H30.5V27C30.5 25.5 30.5 23.5 28.4 23.5C26.3 23.5 26 25.1 26 26.9V33.5H22.3V20.5Z"
            fill="#FFFFFF"
          />
        </svg>
      );
    default:
      return (
        <div
          style={{ width: size, height: size }}
          className={`rounded-xl bg-[#704344] text-white flex items-center justify-center shrink-0 ${className}`}
        >
          <Globe className="w-1/2 h-1/2" />
        </div>
      );
  }
};
