import React from 'react';
import { Text } from '@react-three/drei';
import { NeonSignProps } from '../types';

export const NeonText: React.FC<NeonSignProps> = ({ 
  text, 
  position, 
  rotation = [0, 0, 0], 
  color, 
  size = 1 
}) => {
  return (
    <group position={position} rotation={rotation as any}>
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
            emissive={color} 
            emissiveIntensity={2} 
            toneMapped={false}
        />
      </Text>
      
      {/* Optional: Subtle backing for legibility from behind */}
      <Text
        font="https://fonts.gstatic.com/s/roboto/v18/KFOmCnqEu92Fr1Mu4mxM.woff"
        fontSize={size}
        position={[0, 0, 0.05]} // Slightly offset
        anchorX="center"
        anchorY="middle"
        color="#000"
      >
        {text}
        <meshBasicMaterial color="black" opacity={0.2} transparent />
      </Text>
    </group>
  );
};