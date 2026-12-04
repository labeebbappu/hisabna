import Feather from '@expo/vector-icons/Feather';
import type { ComponentProps } from 'react';
import { colors } from '../theme';

export type IconName = ComponentProps<typeof Feather>['name'];

/** A Feather line icon. Always decorative: the control around it carries the label. */
export function Icon({
  name,
  size = 20,
  color = colors.text,
  testID,
}: {
  name: IconName;
  size?: number;
  color?: string;
  testID?: string;
}) {
  return (
    <Feather
      name={name}
      size={size}
      color={color}
      testID={testID}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}
