// Stand-in for next/link in the single-file preview build: turns app routes into hash routes.
import type { AnchorHTMLAttributes, ReactNode } from "react";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children?: ReactNode; prefetch?: boolean };

export default function Link({ href, children, prefetch: _prefetch, ...rest }: Props) {
  void _prefetch;
  return (
    <a href={`#${href}`} {...rest}>
      {children}
    </a>
  );
}
