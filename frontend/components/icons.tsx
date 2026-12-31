import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function Icon({ children, ...props }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {children}
    </svg>
  );
}

export function MoonIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M17 11.6A7.2 7.2 0 1 1 8.4 3a5.8 5.8 0 0 0 8.6 8.6z" />
    </Icon>
  );
}

export function SunIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="10" cy="10" r="3.6" />
      <path d="M10 1.8v1.6M10 16.6v1.6M1.8 10h1.6M16.6 10h1.6M4.2 4.2l1.1 1.1M14.7 14.7l1.1 1.1M4.2 15.8l1.1-1.1M14.7 5.3l1.1-1.1" />
    </Icon>
  );
}

export function ArrowUpIcon(props: IconProps) {
  return (
    <Icon strokeWidth="2.4" {...props}>
      <path d="M10 16.5v-13M4.5 9 10 3.5 15.5 9" />
    </Icon>
  );
}

export function PreviousIcon(props: IconProps) {
  return (
    <Icon strokeWidth="2.4" {...props}>
      <path d="M12.5 4 6.5 10l6 6" />
    </Icon>
  );
}

export function NextIcon(props: IconProps) {
  return (
    <Icon strokeWidth="2.4" {...props}>
      <path d="m7.5 4 6 6-6 6" />
    </Icon>
  );
}

export function FileIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 1.5h8l4 4.5v12.5H4z" />
      <path d="M12 1.5V6h4M7.5 10.5h5M7.5 14h3.5" />
    </Icon>
  );
}

export function NothingFoundIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="8.8" cy="8.8" r="6" />
      <path d="m13.5 13.5 4 4M6.5 8.8h4.6" />
    </Icon>
  );
}
