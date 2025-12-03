import { GraduationCap } from 'lucide-react';
import { ImageResponse } from 'next/og';

// Route segment config
export const runtime = 'edge';

// Image metadata
export const size = {
  width: 32,
  height: 32,
};
export const contentType = 'image/png';

// Image generation
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          fontSize: 24,
          background: '#23395B', // Dark blue from sidebar theme
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#90AFC5', // Primary soft blue
          borderRadius: 6,
        }}
      >
        <GraduationCap size={24} />
      </div>
    ),
    {
      ...size,
    }
  );
}
