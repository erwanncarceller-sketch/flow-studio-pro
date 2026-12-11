import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import "./buttons-core.css";

type Variant = "primary" | "secondary" | "ghost";

const classFor = (variant: Variant) => `pat-button pat-button--${variant}`;

type ButtonLinkProps = { href: string; variant?: Variant; children: ReactNode };

export function ButtonLink({ href, variant = "primary", children }: ButtonLinkProps) {
  return (
    <Link className={classFor(variant)} href={href}>
      {children}
    </Link>
  );
}

type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> & { variant?: Variant };

export function Button({ variant = "primary", type = "button", ...props }: ButtonProps) {
  return <button className={classFor(variant)} type={type} {...props} />;
}