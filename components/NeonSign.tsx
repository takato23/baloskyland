
import React, { useMemo } from 'react';
import { Text } from '@react-three/drei';
import { Color } from 'three';
import { NeonSignProps } from '../types';

export const NeonSign: React.FC<NeonSignProps> = ({ 
  text, 
  position, 
  rotation = [0, 0, 0], 
  color, 
  size = 1 
}) => {
  
  // Create a vibrant neon color
  const neonColor = useMemo(() => new Color(color).multiplyScalar(1.5), [color]);

  return (
    <group position={position} rotation={rotation as any}>
      {/* Main Glowing Text */}
      <Text
        font="https://fonts.gstatic.com/s/roboto/v18/KFOmCnqEu92Fr1Mu4mxM.woff"
        fontSize={size}
        letterSpacing={0.05}
        lineHeight={1}
        anchorX="center"
        anchorY="middle"
      >
        {text}
        <meshStandardMaterial 
            color={color}
            emissive={neonColor}
            emissiveIntensity={3}
            toneMapped={false}
        />
      </Text>
      
      {/* Bloom/Glow Halo effect (simulated with a slightly larger, transparent layer behind) */}
      <Text
        font="https://fonts.gstatic.com/s/roboto/v18/KFOmCnqEu92Fr1Mu4mxM.woff"
        fontSize={size * 1.05}
        position={[0, 0, -0.02]}
        anchorX="center"
        anchorY="middle"
      >
        {text}
        <meshBasicMaterial color={color} opacity={0.3} transparent />
      </Text>

      {/* Backing structure to give it physical weight */}
      <Text
        font="https://fonts.gstatic.com/s/roboto/v18/KFOmCnqEu92Fr1Mu4mxM.woff"
        fontSize={size}
        position={[0, 0, -0.05]}
        anchorX="center"
        anchorY="middle"
      >
        {text}
        <meshBasicMaterial color="#000000" />
      </Text>
    </group>
  );
};
