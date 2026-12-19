/** Icons and styles of the mail screen. It is always light, like a web mail client, so the theme variables the
 *  inner panels (broadcast, domain, settings) use are set to light values inside it. */
const PATHS: Record<string, string> = {
  mail: "M3 6h18v12H3z M3 7l9 6 9-6",
  search: "M11 4a7 7 0 100 14 7 7 0 000-14z M20 20l-4-4",
  pencil: "M4 20h4L19 9l-4-4L4 16z",
  inbox: "M4 5h16v14H4z M4 14h4l2 2h4l2-2h4",
  star: "M12 4l2.4 5 5.4.6-4 3.8 1.1 5.4-4.9-2.8-4.9 2.8 1.1-5.4-4-3.8 5.4-.6z",
  reply: "M9 7L4 12l5 5 M4 12h10a6 6 0 016 6",
  send: "M4 4l17 8-17 8 3-8z M7 12h14",
  file: "M6 3h8l4 4v14H6z M14 3v4h4",
  group: "M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7z M3 20c0-4 2.700-6 6-6s6 2 6 6 M16 5a3 3 0 010 6 M17 14c2.500.5 4 2.500 4 5",
  globe: "M12 3a9 9 0 100 18 9 9 0 000-18z M3 12h18 M12 3c3 3 3 15 0 18 M12 3c-3 3-3 15 0 18",
  gear: "M12 9a3 3 0 100 6 3 3 0 000-6z M12 3v3 M12 18v3 M3 12h3 M18 12h3 M5.600 5.600l2.100 2.100 M16.300 16.300l2.100 2.100 M5.600 18.400l2.100-2.100 M16.300 7.700l2.100-2.100",
  refresh: "M20 12a8 8 0 11-2.300-5.600 M20 4v5h-5",
  back: "M20 12H5 M11 6l-6 6 6 6",
  check: "M5 12l5 5 9-10",
  menu: "M4 6h16 M4 12h16 M4 18h16",
  left: "M15 5l-7 7 7 7",
  right: "M9 5l7 7-7 7",
  alert: "M12 3a9 9 0 100 18 9 9 0 000-18z M12 8v5 M12 16h.01",
};

export function MailIcon({ name, size = 18 }: { name: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden style={{ flexShrink: 0 }}>
      <path d={PATHS[name]} />
    </svg>
  );
}

export const MAIL_CSS = `
.gm{position:relative;--lx-bg:#f6f8fc;--lx-panel:#fff;--lx-card:#fff;--lx-card2:#f6f8fc;--lx-in:#f6f8fc;--lx-border:#e0e3e7;--lx-text:#1f1f1f;--lx-mut:#5f6368;--lx-dim:#80868b;--lx-cyan:#0b57d0;background:#f6f8fc;color:#1f1f1f;color-scheme:light;font-size:14px}
.gm .lx-ghost{background:#fff;color:#1f1f1f;border:1px solid #dadce0}
.gm .lx-ghost:hover{background:#f1f3f4;color:#1f1f1f;border-color:#c4c7c5}
.gm .lx-in{border-color:#e0e3e7}
.gm input[type=checkbox]{width:16px!important;height:16px;flex:none;margin:0;accent-color:#0b57d0}
.gm [style*="251, 191, 36"]{color:#b06000!important}
.gm-top{display:flex;align-items:center;gap:16px;padding:10px 16px}
.gm-brand{display:flex;align-items:center;gap:8px;width:200px;color:#5f6368}
.gm-logo{display:flex;color:#d93025}
.gm-brand h1{font-size:22px;font-weight:400}
.gm-search{flex:1;max-width:720px;display:flex;align-items:center;gap:12px;height:48px;padding:0 18px;border-radius:24px;background:#e9eef6;color:#444746;min-width:0}
.gm-search:focus-within{background:#fff;box-shadow:0 1px 3px rgba(60,64,67,.3)}
.gm .gm-search input{flex:1;min-width:0;background:transparent!important;border:0!important;outline:0!important;box-shadow:none!important;padding:0!important;font-size:16px;color:#1f1f1f!important}
.gm-acct{margin-left:auto;display:flex;align-items:center;gap:14px}
.gm-auto{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:500;white-space:nowrap}
.gm-avatar{display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;background:#7b57d0;color:#fff;font-weight:600}
.gm-body{flex:1;min-height:0;display:flex;padding:0 16px 12px 0}
.gm-side{width:232px;flex-shrink:0;overflow-y:auto;padding:6px 0}
.gm-compose{display:flex;align-items:center;gap:14px;height:56px;margin:0 0 14px 10px;padding:0 24px 0 18px;border-radius:16px;background:#c2e7ff;color:#001d35;font-weight:500}
.gm-compose:hover{box-shadow:0 2px 6px rgba(60,64,67,.3)}
.gm-folder{display:flex;align-items:center;gap:16px;width:100%;height:32px;padding:0 14px 0 26px;border-radius:0 16px 16px 0;text-align:left;white-space:nowrap}
.gm-folder span{flex:1}
.gm-folder:hover{background:#eceef1}
.gm-folder[aria-current=page]{background:#d3e3fd;color:#041e49;font-weight:700}
.gm-folder b{font-size:12px}
.gm-main{flex:1;min-width:0;display:flex;flex-direction:column;background:#fff;border-radius:16px;overflow:hidden}
.gm-banner{margin:10px 12px 0;padding:10px 14px;border-radius:8px;background:#fef7e0;font-size:13px}
.gm-banner.bad{background:#fce8e6;color:#a50e0e}
.gm-banner a{color:#0b57d0;text-decoration:underline}
.gm-bar{display:flex;align-items:center;gap:10px;min-height:48px;padding:6px 14px;border-bottom:1px solid #f1f3f4}
.gm-count{margin-left:auto;font-size:12px;color:#5f6368;white-space:nowrap}
.gm-tool{display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;color:#444746}
.gm-tool:hover{background:#f1f3f4}
.gm-scroll{flex:1;min-height:0;overflow-y:auto;padding-bottom:88px}
.gm-page{padding:16px 16px 88px}
.gm-row{display:flex;align-items:center;gap:12px;width:100%;height:40px;padding:0 16px;border-bottom:1px solid #f1f3f4;background:#f2f6fc}
.gm-row.unread{background:#fff;font-weight:700}
.gm-row:hover{box-shadow:inset 1px 0 0 #dadce0,0 1px 3px 1px rgba(60,64,67,.18);position:relative;z-index:1}
.gm-star{display:flex;color:#c4c7c5}
.gm-star.on{color:#f4b400}
.gm-star.on svg{fill:currentColor}
.gm-open{display:flex;align-items:center;gap:16px;flex:1;min-width:0;height:100%;text-align:left;font-weight:inherit}
.gm-from{width:180px;flex-shrink:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gm-sub{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#5f6368}
.gm-date{flex-shrink:0;font-size:12px;font-weight:600}
.gm-skel{display:block;height:10px;border-radius:5px;background:#eceff3}
.gm-tool:disabled{opacity:.35;background:none}
.gm-bar>input{margin:0 2px}
.gm-body.narrow .gm-side{width:76px}
.gm-body.narrow .gm-folder span,.gm-body.narrow .gm-folder b,.gm-body.narrow .gm-compose span{display:none}
.gm-body.narrow .gm-compose{padding:0 18px}
.gm-compose-win{position:absolute;right:16px;bottom:0;z-index:60;display:flex;flex-direction:column;width:min(520px,calc(100% - 32px));height:min(480px,calc(100% - 16px));background:#fff;border-radius:12px 12px 0 0;box-shadow:0 8px 30px rgba(0,0,0,.3);overflow:hidden}
.gm-compose-win header{display:flex;justify-content:space-between;align-items:center;padding:9px 16px;background:#f2f6fc;font-weight:600;font-size:14px}
.gm-compose-win header button{font-size:20px;line-height:1}
.gm .gm-compose-win>input,.gm .gm-compose-win textarea{background:#fff!important;color:#1f1f1f!important;border:0!important;outline:0!important;box-shadow:none!important;border-radius:0!important;margin:0 16px!important;padding:9px 0!important;font-size:14px;width:auto}
.gm .gm-compose-win>input{border-bottom:1px solid #e0e3e7!important}
.gm .gm-compose-win textarea{flex:1;resize:none;min-height:0}
.gm-compose-win p{margin:0 16px 6px;font-size:12px;color:#a50e0e}
.gm-compose-win footer{display:flex;align-items:center;gap:12px;padding:10px 16px;font-size:12px;color:#5f6368}
.gm-empty{padding:56px 16px;text-align:center;color:#5f6368}
.gm-thread{padding:16px 24px 0}
.gm-thread h2{font-size:22px;font-weight:400;margin:0 0 18px;overflow-wrap:anywhere}
.gm-msg{display:flex;gap:14px;padding:14px 0;border-bottom:1px solid #f1f3f4}
.gm-msg .gm-avatar{flex-shrink:0;width:40px;height:40px}
.gm-msg header{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;font-size:14px}
.gm-msg header span{font-size:12px;color:#5f6368}
.gm-msg p{margin-top:8px;white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.6}
.gm-reply{margin:18px 0 0 54px;border-radius:12px;border:1px solid #e0e3e7;box-shadow:0 1px 3px rgba(60,64,67,.2);padding:12px}
.gm .gm-reply textarea{width:100%;background:#fff!important;border:0!important;outline:0!important;box-shadow:none!important;color:#1f1f1f!important;resize:vertical;font-size:14px}
.gm-send{background:#0b57d0;color:#fff;border-radius:18px;padding:8px 26px;font-weight:500}
.gm-send:disabled{opacity:.45}
@media (max-width:900px){
.gm-top{flex-wrap:wrap;gap:8px}
.gm-brand{width:auto}
.gm-search{order:3;flex-basis:100%;height:42px}
.gm-body{flex-direction:column;padding:0 8px 8px}
.gm-side{width:100%;display:flex;align-items:center;gap:6px;overflow-x:auto;overflow-y:hidden;flex-shrink:0;padding:4px 0 8px}
.gm-compose{margin:0;height:36px;padding:0 14px;border-radius:12px;white-space:nowrap}
.gm-folders{display:flex;gap:4px}
.gm-folder{width:auto;gap:8px;padding:0 12px;border-radius:16px}
.gm-row{height:auto;gap:10px;padding:8px 12px}
.gm-open{flex-wrap:wrap;gap:2px 10px}
.gm-from{width:auto;flex:1}
.gm-sub{order:4;flex-basis:100%}
.gm-body.narrow .gm-side{display:none}
.gm-compose-win{right:0;width:100%;height:100%;border-radius:0}
.gm-reply{margin-left:0}
.gm-thread{padding:12px 14px 0}
}
`;
