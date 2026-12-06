import type { ReactNode, SVGProps } from "react";

export type IconProps = SVGProps<SVGSVGElement> & {
  size?: number;
};

type IconBaseProps = IconProps & {
  children: ReactNode;
};

function IconBase({ children, size = 20, ...props }: IconBaseProps) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
      width={size}
      {...props}
    >
      {children}
    </svg>
  );
}

export function ArrowLeftIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M19 12H5" />
      <path d="m12 19-7-7 7-7" />
    </IconBase>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="m5 12 4.5 4.5L19 7" />
    </IconBase>
  );
}

export function EditIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
    </IconBase>
  );
}

export function ExternalLinkIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M14 3h7v7" />
      <path d="m10 14 11-11" />
      <path d="M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5" />
    </IconBase>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="m6 9 6 6 6-6" />
    </IconBase>
  );
}

export function ChevronUpIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="m18 15-6-6-6 6" />
    </IconBase>
  );
}

export function HomeIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="m3 10 9-7 9 7" />
      <path d="M5 9v11h14V9" />
      <path d="M9.5 20v-5h5v5" />
    </IconBase>
  );
}

export function ImagesIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect height="14" rx="2" width="17" x="3.5" y="5" />
      <circle cx="8.5" cy="10" r="1.25" />
      <path d="m4 17 4.5-4 3.5 3 2.5-2 5 4" />
    </IconBase>
  );
}

export function ImagePlusIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect height="14" rx="2" width="17" x="3.5" y="5" />
      <path d="m4 17 4.5-4 3.5 3 2.5-2 5 4" />
      <path d="M18 3v6M15 6h6" />
    </IconBase>
  );
}

export function MusicIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M9 18V5l10-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="16" cy="16" r="3" />
    </IconBase>
  );
}

export function PlayIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="m9 6 10 6-10 6V6Z" />
    </IconBase>
  );
}

export function PauseIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M8 5v14M16 5v14" />
    </IconBase>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </IconBase>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="10.75" cy="10.75" r="6.25" />
      <path d="m16 16 4.5 4.5" />
    </IconBase>
  );
}

export function UserPlusIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M3 20c.8-3.3 2.8-5 6-5s5.2 1.7 6 5" />
      <path d="M19 8v6M16 11h6" />
    </IconBase>
  );
}

export function SettingsIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.42 1.42-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.03 1.55V21h-2v-.09a1.7 1.7 0 0 0-1.03-1.55 1.7 1.7 0 0 0-1.88.34l-.06.06-1.42-1.42.06-.06A1.7 1.7 0 0 0 9.4 15a1.7 1.7 0 0 0-1.55-1.03H7v-2h.85A1.7 1.7 0 0 0 9.4 11a1.7 1.7 0 0 0-.34-1.88L9 9.06l1.42-1.42.06.06a1.7 1.7 0 0 0 1.88.34A1.7 1.7 0 0 0 13.39 6.5V6h2v.5a1.7 1.7 0 0 0 1.03 1.54 1.7 1.7 0 0 0 1.88-.34l.06-.06 1.42 1.42-.06.06A1.7 1.7 0 0 0 19.4 11a1.7 1.7 0 0 0 1.55 1.03H21v2h-.05A1.7 1.7 0 0 0 19.4 15Z" />
    </IconBase>
  );
}

export function TrashIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 7h16" />
      <path d="M10 11v5M14 11v5" />
      <path d="m6 7 1 13h10l1-13" />
      <path d="m9 7 1-3h4l1 3" />
    </IconBase>
  );
}

export function XIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="m6 6 12 12M18 6 6 18" />
    </IconBase>
  );
}

export function SkipBackIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M18 18 9.5 12 18 6v12Z" fill="currentColor" stroke="none" />
      <path d="M6 6v12" strokeWidth="2.2" />
    </IconBase>
  );
}

export function SkipForwardIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="m6 18 8.5-6L6 6v12Z" fill="currentColor" stroke="none" />
      <path d="M18 6v12" strokeWidth="2.2" />
    </IconBase>
  );
}

/** Circular arrow with the step drawn inside; `direction` mirrors it. */
export function SeekIcon({
  direction = 1,
  ...props
}: IconProps & { direction?: -1 | 1 }) {
  return (
    <IconBase {...props}>
      <g transform={direction === -1 ? "matrix(-1 0 0 1 24 0)" : undefined}>
        <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3" />
        <path d="M18 3v4h-4" />
      </g>
      <text
        fill="currentColor"
        fontFamily="inherit"
        fontSize="7.5"
        fontWeight="700"
        stroke="none"
        textAnchor="middle"
        x="12"
        y="14.6"
      >
        10
      </text>
    </IconBase>
  );
}

export function VolumeIcon({ level = 1, ...props }: IconProps & { level?: number }) {
  return (
    <IconBase {...props}>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4v-5Z" />
      {level <= 0 ? (
        <path d="m16 9.5 5 5M21 9.5l-5 5" />
      ) : (
        <>
          <path d="M15.5 9.2a4 4 0 0 1 0 5.6" />
          {level > 0.5 ? <path d="M18.4 6.6a7.6 7.6 0 0 1 0 10.8" /> : null}
        </>
      )}
    </IconBase>
  );
}

export function ListMusicIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 6h11M4 11h11M4 16h7" />
      <path d="M18 18.5V8l3-1" />
      <circle cx="16" cy="18.5" r="2" />
    </IconBase>
  );
}

export function VideoIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect height="12" rx="2.5" width="14" x="3" y="6" />
      <path d="m17 10.5 4-2.5v8l-4-2.5" />
    </IconBase>
  );
}

export function ExpandIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M15 3h6v6M9 21H3v-6" />
      <path d="m21 3-7 7M3 21l7-7" />
    </IconBase>
  );
}

export function FlipIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 11a8 8 0 0 1 14-5l2 2" />
      <path d="M20 4v4h-4" />
      <path d="M20 13a8 8 0 0 1-14 5l-2-2" />
      <path d="M4 20v-4h4" />
    </IconBase>
  );
}
