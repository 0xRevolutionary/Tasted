import { type ClassValue } from '@/lib/cn';
import { buttonStyles, type ButtonStyleOptions } from '@/components/ui/Button';
import { Link, type LinkProps } from 'react-router-dom';

export type ButtonLinkProps = LinkProps &
  ButtonStyleOptions & {
    readonly className?: ClassValue;
  };

export const ButtonLink = ({ variant, size, fullWidth, className, ...rest }: ButtonLinkProps) => (
  <Link {...rest} className={buttonStyles({ variant, size, fullWidth, className })} />
);
