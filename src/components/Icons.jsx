const paths = {
  arrowRight: <><path d="M4 12h15" /><path d="M13 6l6 6-6 6" /></>,
  arrowLeft: <><path d="M20 12H5" /><path d="M11 6l-6 6 6 6" /></>,
  arrowUpRight: <><path d="M6 18L18 6" /><path d="M8 6h10v10" /></>,
  menu: <><path d="M3 7h18" /><path d="M3 12h18" /><path d="M3 17h18" /></>,
  close: <><path d="M5 5l14 14" /><path d="M19 5L5 19" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="1" /><path d="M3 6l9 7 9-7" /></>,
  pen: <><path d="M12 19l7-7 2 2-7 7-3 1 1-3z" /><path d="M18 5l1-1 2 2-1 1" /><path d="M4 20h4" /></>,
  book: <><path d="M4 5.5A2.5 2.5 0 016.5 3H20v17H6.5A2.5 2.5 0 004 22V5.5z" /><path d="M4 18.5A2.5 2.5 0 016.5 16H20" /></>,
  coffee: <><path d="M4 8h12v6a5 5 0 01-5 5H9a5 5 0 01-5-5V8z" /><path d="M16 9h2a2.5 2.5 0 010 5h-2" /><path d="M7 4c0 1.2-1 1.5-1 3" /><path d="M11 4c0 1.2-1 1.5-1 3" /><path d="M3 21h15" /></>,
  eye: <><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6z" /><circle cx="12" cy="12" r="2.5" /></>,
  compass: <><circle cx="12" cy="12" r="9" /><path d="M15.5 8.5l-2 5-5 2 2-5 5-2z" /></>,
  target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" /></>,
  layers: <><path d="M12 3l9 5-9 5-9-5 9-5z" /><path d="M3 13l9 5 9-5" /><path d="M3 17l9 5 9-5" /></>,
  feather: <><path d="M20 4c-7 0-13 4-14 11l-2 5 5-2c7-1 11-7 11-14z" /><path d="M4 20L16 8" /><path d="M14 10h3" /></>,
  spark: <><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z" /><path d="M19 17l.7 2.3L22 20l-2.3.7L19 23l-.7-2.3L16 20l2.3-.7L19 17z" /></>,
  quote: <><path d="M9 7H5a2 2 0 00-2 2v4a2 2 0 002 2h2v2H3" /><path d="M20 7h-4a2 2 0 00-2 2v4a2 2 0 002 2h2v2h-4" /></>,
  link: <><path d="M10 14a4 4 0 006 .4l2-2a4 4 0 00-5.6-5.6l-1.2 1.2" /><path d="M14 10a4 4 0 00-6-.4l-2 2a4 4 0 005.6 5.6l1.2-1.2" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="M16.5 16.5L21 21" /></>,
  check: <><path d="M4 12l5 5L20 6" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="1" /><path d="M3 10h18" /><path d="M8 3v4" /><path d="M16 3v4" /></>,
}

export default function Icon({ name, size = 24, className = '', strokeWidth = 1.25, ...rest }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...rest}
    >
      {paths[name] || paths.arrowRight}
    </svg>
  )
}
