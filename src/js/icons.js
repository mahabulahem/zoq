/* ═════════════════ أيقونات ═════════════════ */
/* رسم موحّد على شبكة 24: خط واحد، وزوايا مدوّرة، وتعبئة خفيفة من لون الأيقونة نفسه */
/* رسم موحّد على شبكة 24: خط واحد، وزوايا مدوّرة، وتعبئة خفيفة من لون الأيقونة نفسه */
/* رسم موحّد على شبكة 24: خط واحد، وزوايا مدوّرة، وتعبئة خفيفة من لون الأيقونة نفسه */
var I = {
  find:'<circle cx="10.8" cy="10.8" r="6.8" fill="currentColor" fill-opacity=".18"/><path d="M15.8 15.8 20.5 20.5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  home:'<path d="M3.8 11.3a2 2 0 0 1 .8-1.6l6.2-4.9a2 2 0 0 1 2.4 0l6.2 4.9a2 2 0 0 1 .8 1.6v7.2a2 2 0 0 1-2 2H5.8a2 2 0 0 1-2-2z" fill="currentColor" fill-opacity=".18"/><path d="M9.5 20.3v-4.6a1.5 1.5 0 0 1 1.5-1.5h2a1.5 1.5 0 0 1 1.5 1.5v4.6"/>',
  exp:'<path d="M5 5.5A2.5 2.5 0 0 1 7.5 3h9A2.5 2.5 0 0 1 19 5.5V21l-2.7-1.7-2.1 1.7-2.2-1.7L9.8 21l-2.1-1.7L5 21z" fill="currentColor" fill-opacity=".18"/><path d="M12 7.3v7m0 0-2.7-2.7M12 14.3l2.7-2.7"/>',
  sal:'<path d="M5.9 8.5h12.2a1.5 1.5 0 0 1 1.5 1.4l.7 8.9a2 2 0 0 1-2 2.2H5.7a2 2 0 0 1-2-2.2l.7-8.9a1.5 1.5 0 0 1 1.5-1.4z" fill="currentColor" fill-opacity=".18"/><path d="M8.5 11.5V7a3.5 3.5 0 0 1 7 0v4.5"/>',
  cust:'<circle cx="9" cy="8" r="3.6" fill="currentColor" fill-opacity=".18"/><path d="M2.7 20c.3-3.7 2.8-5.8 6.3-5.8s6 2.1 6.3 5.8z" fill="currentColor" fill-opacity=".18"/><path d="M15.8 4.7a3.6 3.6 0 0 1 0 6.6M17.8 14.6c2.1.8 3.3 2.7 3.5 5.4"/>',
  more:'<rect x="3.8" y="3.8" width="6.8" height="6.8" rx="2.2" fill="currentColor" fill-opacity=".18"/><rect x="13.4" y="3.8" width="6.8" height="6.8" rx="2.2"/><rect x="3.8" y="13.4" width="6.8" height="6.8" rx="2.2"/><rect x="13.4" y="13.4" width="6.8" height="6.8" rx="2.2" fill="currentColor" fill-opacity=".18"/>',
  cap:'<path d="M3.5 9.3 12 3.5l8.5 5.8z" fill="currentColor" fill-opacity=".18"/><path d="M5.8 12v5M9.9 12v5M14.1 12v5M18.2 12v5M3.8 20.3h16.4"/>',
  cfg:'<path d="M4 7.2h7M18.8 7.2H20M4 16.8h1.2M13 16.8h7"/><circle cx="15" cy="7.2" r="2.9" fill="currentColor" fill-opacity=".18"/><circle cx="9" cy="16.8" r="2.9" fill="currentColor" fill-opacity=".18"/>',
  sum:'<path d="M10.8 4.2a8.2 8.2 0 1 0 9 9h-7a2 2 0 0 1-2-2z" fill="currentColor" fill-opacity=".18"/><path d="M14.6 3.5a8.2 8.2 0 0 1 5.9 5.9h-5.2a.7.7 0 0 1-.7-.7z"/>',
  sheet:'<rect x="3.5" y="3.5" width="17" height="17" rx="3" fill="currentColor" fill-opacity=".18"/><path d="M3.5 9.2h17M3.5 14.8h17M9.3 9.2v11.3"/>',
  'in':'<path d="M12 3.5v11m0 0-4-4M12 14.5l4-4"/><path d="M4 14.5h3.2l1.3 2.5h7l1.3-2.5H20V18a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 18z" fill="currentColor" fill-opacity=".18"/>',
  out:'<path d="M12.5 3.5H7A2.5 2.5 0 0 0 4.5 6v12A2.5 2.5 0 0 0 7 20.5h5.5z" fill="currentColor" fill-opacity=".18"/><path d="M9.5 12H20m0 0-3.5-3.5M20 12l-3.5 3.5"/>',
  edit:'<path d="M4 20l1-4.5L16 4.5a2.3 2.3 0 0 1 3.3 0l.2.2a2.3 2.3 0 0 1 0 3.3L8.5 19z" fill="currentColor" fill-opacity=".18"/><path d="M13.8 6.7 17.3 10.2"/>',
  del:'<path d="M6 7.2h12l-.9 11.5a2 2 0 0 1-2 1.8H8.9a2 2 0 0 1-2-1.8z" fill="currentColor" fill-opacity=".18"/><path d="M4.3 7.2h15.4M9 7V5.2a1.7 1.7 0 0 1 1.7-1.7h2.6A1.7 1.7 0 0 1 15 5.2V7M10.3 11.3v5M13.7 11.3v5"/>',
  pri:'<path d="M10.3 4.5a2 2 0 0 1 3.4 0l7 12.5a2 2 0 0 1-1.7 3H5a2 2 0 0 1-1.7-3z" fill="currentColor" fill-opacity=".18"/><path d="M12 9.3v4"/><circle cx="12" cy="16.5" r="1.15" fill="currentColor" stroke="none"/>',
  syp:'<circle cx="12" cy="12" r="8.7" fill="currentColor" fill-opacity=".18"/><path d="M14.9 9.1a2.7 2.7 0 0 0-5.2 1.1v2.7c0 1.2-.4 2.1-1.2 2.9h6.7M8.3 12.4h4.7"/>',
  ar:'<path d="M14.5 5.5 8 12l6.5 6.5"/>',
  obl:'<rect x="3.5" y="5" width="17" height="15.5" rx="3" fill="currentColor" fill-opacity=".18"/><path d="M3.5 9.8h17M8 3v3.6M16 3v3.6"/><path d="m8.6 15.2 2.3 2.3 4.5-4.7"/>',
  note:'<path d="M6.5 3.5h11a3 3 0 0 1 3 3v7.8l-6.2 6.2H6.5a3 3 0 0 1-3-3v-11a3 3 0 0 1 3-3z" fill="currentColor" fill-opacity=".18"/><path d="M20.3 14.3h-4a2 2 0 0 0-2 2v4M7.8 8.3h8.4M7.8 12.3h4.7"/>',
  task:'<rect x="3.5" y="3.5" width="17" height="17" rx="4.5" fill="currentColor" fill-opacity=".18"/><path d="m7.9 12.3 2.8 2.8 5.4-5.9"/>',
  merch:'<path d="M5.3 3.5h13.4l1.9 5.3a2.85 2.85 0 0 1-5.7.4 2.9 2.9 0 0 1-5.8 0 2.85 2.85 0 0 1-5.7-.4z" fill="currentColor" fill-opacity=".18"/><path d="M5 12v6.5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V12M9.7 20.3v-3.3a1.5 1.5 0 0 1 1.5-1.5h1.6a1.5 1.5 0 0 1 1.5 1.5v3.3"/>',
  phone:'<path d="M8.7 4.3 10 7.7a1.5 1.5 0 0 1-.4 1.7l-1.3 1.1a12.5 12.5 0 0 0 5.2 5.2l1.1-1.3a1.5 1.5 0 0 1 1.7-.4l3.4 1.3a1.5 1.5 0 0 1 1 1.5c-.1 2.3-1.7 3.9-3.9 3.7C9.5 19.9 4.1 14.5 3.5 7.2c-.2-2.2 1.4-3.8 3.7-3.9a1.5 1.5 0 0 1 1.5 1z" fill="currentColor" fill-opacity=".18"/>',
  whats:'<path d="M12 3.5a8.5 8.5 0 0 0-7.4 12.7L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5z" fill="currentColor" fill-opacity=".18"/><path d="M9.3 8.5c-1.3 2.8 3 7.5 6.3 6.3l.2-1.6-2-.8-1 1c-1-.5-1.7-1.2-2.2-2.2l1-1-.8-2z"/>',
  pdf:'<path d="M7 3h6.6L19 8.4V18.5a2.5 2.5 0 0 1-2.5 2.5H7a2.5 2.5 0 0 1-2.5-2.5v-13A2.5 2.5 0 0 1 7 3z" fill="currentColor" fill-opacity=".18"/><path d="M13.5 3.2v3.3a2 2 0 0 0 2 2h3.3"/><path d="M8 13h7.5M8 16.8h4.5"/>',
  cost:'<rect x="4.8" y="3" width="14.4" height="18" rx="3" fill="currentColor" fill-opacity=".18"/><rect x="8" y="6.2" width="8" height="3.6" rx="1.2"/><circle cx="8.8" cy="13.4" r="1.15" fill="currentColor" stroke="none"/><circle cx="12" cy="13.4" r="1.15" fill="currentColor" stroke="none"/><circle cx="15.2" cy="13.4" r="1.15" fill="currentColor" stroke="none"/><circle cx="8.8" cy="17.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="12" cy="17.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="15.2" cy="17.2" r="1.15" fill="currentColor" stroke="none"/>',
  cloud:'<path d="M7.2 19a4.3 4.3 0 0 1-.6-8.55 5.7 5.7 0 0 1 11-.95A4.8 4.8 0 0 1 16.8 19z" fill="currentColor" fill-opacity=".18"/><path d="M12 16v-5m0 0-2.3 2.3M12 11l2.3 2.3"/>',
  save:'<path d="M6 3.5h9.7l4.8 4.8V18a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 18V6A2.5 2.5 0 0 1 6 3.5z" fill="currentColor" fill-opacity=".18"/><path d="M8 3.7v3.8a1 1 0 0 0 1 1h5a1 1 0 0 0 1-1V3.7M7.5 20.3v-5a1.5 1.5 0 0 1 1.5-1.5h6a1.5 1.5 0 0 1 1.5 1.5v5"/>',
  share:'<path d="M12 14.5v-11m0 0-4 4M12 3.5l4 4"/><path d="M7.5 11H7a2.5 2.5 0 0 0-2.5 2.5V18A2.5 2.5 0 0 0 7 20.5h10a2.5 2.5 0 0 0 2.5-2.5v-4.5A2.5 2.5 0 0 0 17 11h-.5" fill="currentColor" fill-opacity=".18"/>',
  csv:'<path d="M12 3.5v11m0 0-4-4M12 14.5l4-4M4.5 16v2A2.5 2.5 0 0 0 7 20.5h10a2.5 2.5 0 0 0 2.5-2.5v-2"/>',
  thread:'<path d="M7.5 6.5h9v11h-9z" fill="currentColor" fill-opacity=".18"/><rect x="5" y="3.5" width="14" height="3" rx="1.2" fill="currentColor" fill-opacity=".18"/><rect x="5" y="17.5" width="14" height="3" rx="1.2" fill="currentColor" fill-opacity=".18"/><path d="M7.7 10.7l8.6-2M7.7 14.2l8.6-2M9.5 17.3l6.8-1.6M16.5 11.3c2.8.3 4 1.5 4 3.2"/>',
  sock:'<path d="M8.3 3.5h6.9v7.7c0 .9.4 1.7 1.1 2.2l1.7 1.3a3.7 3.7 0 0 1-4.5 5.9l-3.7-2.8a4.5 4.5 0 0 1-1.8-3.6V4.5z" fill="currentColor" fill-opacity=".18"/><path d="M8.2 7.3h7M15.2 11.5a4.3 4.3 0 0 0-4 4.3"/>',
  lock:'<rect x="4.5" y="10.3" width="15" height="10.7" rx="3" fill="currentColor" fill-opacity=".18"/><path d="M7.8 10.3V7.7a4.2 4.2 0 0 1 8.4 0v2.6M12 14.3v2.7"/>',
  faceid:'<path d="M3.5 8V6A2.5 2.5 0 0 1 6 3.5h2M16 3.5h2A2.5 2.5 0 0 1 20.5 6v2M20.5 16v2a2.5 2.5 0 0 1-2.5 2.5h-2M8 20.5H6A2.5 2.5 0 0 1 3.5 18v-2M8.5 9v1.2M15.5 9v1.2M12.2 9v3.5h-1M8.8 15.3a4.5 4.5 0 0 0 6.4 0"/>',
  bolt:'<path d="M13.5 2.8 5.3 13.2a.7.7 0 0 0 .6 1.1h5l-1 6.9 8.5-10.5a.7.7 0 0 0-.6-1.1h-5.1z" fill="currentColor" fill-opacity=".18"/>',
  machine:'<rect x="3" y="9" width="18" height="8.8" rx="2.5" fill="currentColor" fill-opacity=".18"/><circle cx="12" cy="13.4" r="2.3"/><path d="M7 9V6.2M12 9V6.2M17 9V6.2M5.8 17.8V21M18.2 17.8V21"/><circle cx="7" cy="4.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="12" cy="4.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="17" cy="4.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="6.3" cy="13.4" r="1.15" fill="currentColor" stroke="none"/><circle cx="17.7" cy="13.4" r="1.15" fill="currentColor" stroke="none"/>',
  rent:'<path d="M5.5 6A2.5 2.5 0 0 1 8 3.5h8A2.5 2.5 0 0 1 18.5 6v14.5h-13z" fill="currentColor" fill-opacity=".18"/><path d="M3.5 20.5h17M10 20.3v-3a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v3"/><circle cx="9.5" cy="8" r="1.15" fill="currentColor" stroke="none"/><circle cx="14.5" cy="8" r="1.15" fill="currentColor" stroke="none"/><circle cx="9.5" cy="12.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="14.5" cy="12.2" r="1.15" fill="currentColor" stroke="none"/>',
  truck:'<path d="M4 5.5h8.5A1.5 1.5 0 0 1 14 7v10H9.7a2.4 2.4 0 0 0-4.7 0H4a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 4 5.5z" fill="currentColor" fill-opacity=".18"/><path d="M14 9.3h3a2 2 0 0 1 1.6.8l2.4 3.1a2 2 0 0 1 .5 1.3v1.3a1.2 1.2 0 0 1-1.2 1.2h-.7M14.7 17H14"/><circle cx="7.3" cy="17.5" r="2.3"/><circle cx="17.2" cy="17.5" r="2.3"/>',
  pipe:'<path d="M6 6.5h7a5 5 0 0 1 5 5V14h-4.5v-1.5A1.5 1.5 0 0 0 12 11H6z" fill="currentColor" fill-opacity=".18"/><path d="M3.5 5.5v6.5M12.3 14h7M9.3 6.3V3.5M7 3.5h4.6"/><path d="M15.7 16.8c.9 1 1.6 1.9 1.6 2.7a1.6 1.6 0 0 1-3.2 0c0-.8.7-1.7 1.6-2.7z" fill="currentColor" fill-opacity=".18"/>',
  paint:'<rect x="3.5" y="3.5" width="13" height="5.8" rx="2" fill="currentColor" fill-opacity=".18"/><path d="M16.5 6.3H18a2 2 0 0 1 2 2v1.7a2 2 0 0 1-2 2h-6a2 2 0 0 0-2 2v.5"/><rect x="8" y="14.5" width="4" height="6.5" rx="1.5" fill="currentColor" fill-opacity=".18"/>',
  tools:'<path d="M20.3 7.5a5 5 0 0 1-6.7 5.6l-6.3 6.5a2.05 2.05 0 0 1-2.9-2.9l6.5-6.3a5 5 0 0 1 5.6-6.7l-2.7 2.8.6 2.5 2.6.7z" fill="currentColor" fill-opacity=".18"/>',
  worker:'<path d="M5.5 10.5a6.5 6.5 0 0 1 13 0z" fill="currentColor" fill-opacity=".18"/><path d="M4 10.5h16M10 4.5v3M14 4.5v3M8 13a4 4 0 0 0 8 0"/><path d="M4.5 21c.6-2.5 3.5-3.8 7.5-3.8s6.9 1.3 7.5 3.8z" fill="currentColor" fill-opacity=".18"/>',
  box:'<path d="M11 3.3a2 2 0 0 1 2 0l6.5 3.5a2 2 0 0 1 1 1.7v7a2 2 0 0 1-1 1.7L13 20.7a2 2 0 0 1-2 0l-6.5-3.5a2 2 0 0 1-1-1.7v-7a2 2 0 0 1 1-1.7z" fill="currentColor" fill-opacity=".18"/><path d="m3.8 7.6 8.2 4.4 8.2-4.4M12 12v8.8M7.8 5.1l8.2 4.5"/>',
  wallet:'<path d="M5.5 7.5h12A2.5 2.5 0 0 1 20 10v7.5a2.5 2.5 0 0 1-2.5 2.5H6a2.5 2.5 0 0 1-2.5-2.5V6" fill="currentColor" fill-opacity=".18"/><path d="M17 7.5V5.8A1.8 1.8 0 0 0 15.2 4H5.3a1.75 1.75 0 0 0 0 3.5M20.7 11.8h-4a2 2 0 0 0 0 4h4z"/>',
  water:'<path d="M12 3c2.3 2.5 6 6.9 6 10.5a6 6 0 0 1-12 0C6 9.9 9.7 5.5 12 3z" fill="currentColor" fill-opacity=".18"/><path d="M9.2 14a2.9 2.9 0 0 0 2.9 2.9"/>',
  debt:'<circle cx="12" cy="12" r="8.7" fill="currentColor" fill-opacity=".18"/><path d="M12 7.3V12l3.2 2"/>',
  air:'<path d="M3.5 8.5h10a2.75 2.75 0 1 0-2.7-3.3M3.5 12.2h14a2.9 2.9 0 1 1-2.8 3.6M3.5 16h6.3a2.3 2.3 0 1 1-2.2 2.9"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="3" fill="currentColor" fill-opacity=".18"/><path d="m3.8 7.3 6.9 5a2.2 2.2 0 0 0 2.6 0l6.9-5"/>',
  pin:'<path d="M12 21.3c4-3.7 7-7.2 7-11a7 7 0 1 0-14 0c0 3.8 3 7.3 7 11z" fill="currentColor" fill-opacity=".18"/><circle cx="12" cy="10.2" r="2.6"/>',
  ai:'<path d="M10.5 4.5 12.2 9a2 2 0 0 0 1.2 1.2l4.5 1.7-4.5 1.7a2 2 0 0 0-1.2 1.2l-1.7 4.5-1.7-4.5a2 2 0 0 0-1.2-1.2l-4.5-1.7L7.6 10.2A2 2 0 0 0 8.8 9z" fill="currentColor" fill-opacity=".18"/><path d="M18.5 3.5v4M16.5 5.5h4M19 17v3.5M17.3 18.7h3.5"/>',
  send:'<path d="M20.7 3.3 3.8 8.9a.7.7 0 0 0 0 1.3l6.7 3.3 3.3 6.7a.7.7 0 0 0 1.3 0z" fill="currentColor" fill-opacity=".18"/><path d="M10.5 13.5 15 9"/>',
  dots:'<circle cx="5.5" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="18.5" cy="12" r="1.7" fill="currentColor" stroke="none"/>',
  cal:'<rect x="3.5" y="5" width="17" height="15.5" rx="3" fill="currentColor" fill-opacity=".18"/><path d="M3.5 9.8h17M8 3v3.6M16 3v3.6"/><circle cx="8" cy="13.6" r="1.15" fill="currentColor" stroke="none"/><circle cx="12" cy="13.6" r="1.15" fill="currentColor" stroke="none"/><circle cx="16" cy="13.6" r="1.15" fill="currentColor" stroke="none"/><circle cx="8" cy="17" r="1.15" fill="currentColor" stroke="none"/><circle cx="12" cy="17" r="1.15" fill="currentColor" stroke="none"/>',
  chart:'<rect x="4" y="12.5" width="4" height="8" rx="1.3" fill="currentColor" fill-opacity=".18"/><rect x="10" y="7.5" width="4" height="13" rx="1.3" fill="currentColor" fill-opacity=".18"/><rect x="16" y="3.5" width="4" height="17" rx="1.3" fill="currentColor" fill-opacity=".18"/>',
  cash:'<rect x="2.5" y="6" width="19" height="12" rx="2.7" fill="currentColor" fill-opacity=".18"/><circle cx="12" cy="12" r="2.7"/><path d="M6 10v4M18 10v4"/>',
  drop:'<path d="M12 3c2.3 2.5 6 6.9 6 10.5a6 6 0 0 1-12 0C6 9.9 9.7 5.5 12 3z" fill="currentColor" fill-opacity=".18"/>',
  scale:'<path d="M12 3.5v17M8 20.5h8M4.8 7.2h14.4"/><path d="M4.8 7.5 2.3 13.5a2.6 2.6 0 0 0 5 0z" fill="currentColor" fill-opacity=".18"/><path d="M19.2 7.5l-2.5 6a2.6 2.6 0 0 0 5 0z" fill="currentColor" fill-opacity=".18"/>',
  man:'<circle cx="12" cy="7.5" r="4" fill="currentColor" fill-opacity=".18"/><path d="M4.5 20.5c.4-4 3.3-6.3 7.5-6.3s7.1 2.3 7.5 6.3z" fill="currentColor" fill-opacity=".18"/><path d="m10.3 14.5 1.7 2.8 1.7-2.8"/>',
  woman:'<path d="M7 12.5V8.5a5 5 0 0 1 10 0v4a1.3 1.3 0 0 1-1.3 1.3H8.3A1.3 1.3 0 0 1 7 12.5z" fill="currentColor" fill-opacity=".18"/><path d="M9.3 9.3c2 0 3.7-.8 4.6-2.3.2 1.2.5 1.8 1 2.3"/><path d="M4.5 20.7c.5-2.9 2.7-4.5 5.2-4.9l2.3 2 2.3-2c2.5.4 4.7 2 5.2 4.9z" fill="currentColor" fill-opacity=".18"/>',
  kid:'<circle cx="12" cy="12.8" r="7.7" fill="currentColor" fill-opacity=".18"/><path d="M12 5c-1.7 0-2-1.8-.5-2.3M9.3 15.3a3.6 3.6 0 0 0 5.4 0"/><circle cx="9.3" cy="11.6" r="1.15" fill="currentColor" stroke="none"/><circle cx="14.7" cy="11.6" r="1.15" fill="currentColor" stroke="none"/>',
  flag:'<path d="M5.5 21V3.5"/><path d="M5.5 4.5c4-2 7.5 2 13.5 0l-2 4.5 2 4.5c-6 2-9.5-2-13.5 0z" fill="currentColor" fill-opacity=".18"/>',
  key:'<circle cx="8" cy="15.5" r="4.7" fill="currentColor" fill-opacity=".18"/><path d="M11.4 12.1 19.5 4M16.3 7.2l2.7 2.7M13.7 9.8l1.7 1.7"/>',
  tag:'<path d="M12.8 3.5H18.5a2 2 0 0 1 2 2v5.7a2.5 2.5 0 0 1-.7 1.8l-6.8 6.8a2.5 2.5 0 0 1-3.5 0l-5.3-5.3a2.5 2.5 0 0 1 0-3.5L11 4.2a2.5 2.5 0 0 1 1.8-.7z" fill="currentColor" fill-opacity=".18"/><circle cx="16" cy="8" r="1.15" fill="currentColor" stroke="none"/>',
  fx:'<path d="M4 8.5h15m0 0-3.5-3.5M19 8.5 15.5 12M20 15.5H5m0 0 3.5-3.5M5 15.5 8.5 19"/>',
  split:'<circle cx="6.8" cy="7" r="3" fill="currentColor" fill-opacity=".18"/><circle cx="17.2" cy="17" r="3" fill="currentColor" fill-opacity=".18"/><path d="M18.5 5.5l-13 13"/>',
  zakat:'<path d="M12 12.5 8.3 8.9a2.5 2.5 0 0 1 3.7-3.3 2.5 2.5 0 0 1 3.7 3.3z" fill="currentColor" fill-opacity=".18"/><path d="M3.5 14v6.5M3.5 15.3h3.7a4 4 0 0 1 2.6 1l1 .9h2.7a1.5 1.5 0 0 1 0 3M13.8 17.6l4.5-2.4a1.7 1.7 0 0 1 1.7 2.9l-4.8 2.8a4 4 0 0 1-2 .5H3.5"/>',
  idea:'<path d="M8.7 15.5a6.5 6.5 0 1 1 6.6 0V17a1 1 0 0 1-1 1H9.7a1 1 0 0 1-1-1z" fill="currentColor" fill-opacity=".18"/><path d="M10 21h4"/>',
  back:'<path d="M9.5 5.5 16 12l-6.5 6.5"/>',
  undo:'<path d="M8 4.5 4 8.5l4 4M4.3 8.5H14a5.5 5.5 0 0 1 0 11H8.5"/>',
  sync:'<path d="M20 11.5a8 8 0 0 0-14.2-4.3L4 9.2M4 4.5v4.7h4.7M4 12.5a8 8 0 0 0 14.2 4.3l1.8-2M20 19.5v-4.7h-4.7"/>'
};
/* أيقونة كل تصنيف مصروف — المطابقة بجزء من الاسم لتشتغل مع أي صياغة */
var CATIC = [
  ['خيط',   'thread'], ['خيوط', 'thread'], ['سباندكس','thread'], ['بوليستر','thread'], ['ليكرا','thread'],
  ['كهرب',  'bolt'],
  ['مكن',   'machine'], ['مستلزمات','tools'],
  ['أجار',  'rent'], ['اجار', 'rent'], ['ايجار','rent'],
  ['نقل',   'truck'],
  ['صحي',   'pipe'],
  ['دهان',  'paint'],
  ['سقيفة', 'rent'],
  ['أجور',  'worker'], ['اجور','worker'], ['اجر','worker'], ['عمال','worker'],
  ['تجهيز', 'box'],
  ['ضاغط',  'air'],
  ['ذمم',   'debt'],
  ['مصروف', 'wallet'],
  ['ماء',   'water'], ['مي','water'],
  ['أخرى',  'dots']
];
function catIcon(c){
  var s=str(c);
  for(var i=0;i<CATIC.length;i++) if(s.indexOf(CATIC[i][0])>-1) return CATIC[i][1];
  return 'exp';
}
/* أيقونة البيعة حسب نوع الجورب المذكور بالبيان */
function saleIcon(item){
  var s=str(item);
  if(s.indexOf('نسوان')>-1) return 'woman';
  if(s.indexOf('ولاد')>-1 || s.indexOf('اطفال')>-1 || s.indexOf('أطفال')>-1) return 'kid';
  if(s.indexOf('رجال')>-1) return 'man';
  return 'sal';
}
function svg(p,s){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'
  +(s||1.7)+'" stroke-linecap="round" stroke-linejoin="round">'+(I[p]||I.dots)+'</svg>'; }
/* شاشة فارغة: رسمة + سطر يشرح ما المفروض يعمل */
function emp(ic,t,sub){
  return '<div class="empty2"><div class="ei">'+svg(ic,1.7)+'</div>'
    + '<div class="et">'+esc(t)+'</div>'
    + (sub?('<div class="es">'+esc(sub)+'</div>'):'')+'</div>';
}
