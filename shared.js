/* =====================================================================
   Pharmacy Portal — shared.js
   by ED&G™

   Fill in SUPABASE_URL / SUPABASE_ANON_KEY below before deploying.
   ===================================================================== */

const SUPABASE_URL = "https://otbdyjvfavghytznxzfd.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_9yzKRyJmB032pbBUcuTNHg_H0Lezdxf";
const LOGIN_EMAIL_DOMAIN = "leave.gdgspecialprojects.local";
const EDGE_FUNCTIONS_URL = `${SUPABASE_URL}/functions/v1`;

const sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
// Pharmacy Admin is a read-only role. The database refuses every write for it; this guard
// additionally stops the browser even trying (friendlier message) except for harmless reads and
// the person's own colour/theme preference.
const RO_ADMIN_RPC_OK = new Set(["get_profile_directory", "get_oncall_people", "get_oncall_pending_swaps", "get_oncall_audit", "get_name_directory", "get_backup_schedule", "get_backup_auto_status", "search_huddle_posts", "set_own_theme", "set_own_color_mode", "set_own_show_dashboard", "set_own_dashboard_layout", "add_personal_task", "update_personal_task", "toggle_personal_task", "delete_personal_task", "carry_over_personal_tasks", "toggle_assigned_task", "get_assigned_tasks", "chat_directory", "chat_start_direct", "chat_create_group", "chat_add_members", "chat_remove_member", "chat_make_owner", "chat_leave", "chat_rename_group", "chat_send", "chat_edit_message", "chat_delete_message", "chat_mark_read", "chat_list", "chat_unread_total", "mark_notifications_read", "clear_notifications", "dismiss_notification"]);
const RO_ADMIN_MSG = "Pharmacy Admin accounts are read-only: you can view everything but cannot make changes.";
(function () {
  const rpc0 = sb.rpc.bind(sb);
  sb.rpc = (fn, args, opts) => (window.__RO_ADMIN && !RO_ADMIN_RPC_OK.has(fn))
    ? Promise.resolve({ data: null, error: { message: RO_ADMIN_MSG } })
    : rpc0(fn, args, opts);
})();
function applyPharmacyAdminMode() {
  window.__RO_ADMIN = true;
  // Task Manager holds only the person's own private lists, so it stays fully usable.
  if (["tasks.html", "chat.html"].includes(window.location.pathname.split("/").pop())) return;
  document.body.classList.add("ro-padmin");
  if (!document.getElementById("roAdminBanner")) {
    const bar = document.createElement("div");
    bar.id = "roAdminBanner"; bar.className = "ro-admin-banner";
    bar.textContent = "Read-only account (Pharmacy Admin): you can view everything, but you cannot request, amend or approve leave or change any data.";
    const tb = document.getElementById("topbar");
    if (tb && tb.parentNode) tb.parentNode.insertBefore(bar, tb.nextSibling); else document.body.prepend(bar);
  }
  const KEEP = /^\s*(search|cancel|close|back|continue|ok|done|clear search|reset filters)\b/i;
  let queued = false;
  const sweep = () => {
    queued = false;
    document.querySelectorAll("button.primary, button.danger, button[data-act='delcomment']").forEach((b) => {
      if (KEEP.test(b.textContent || "")) return;
      b.style.display = "none"; b.setAttribute("data-ro-hidden", "1");
    });
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(sweep); } };
  new MutationObserver(queue).observe(document.body, { childList: true, subtree: true });
  sweep();
}


const LEAVE_TYPE_LABEL = {
  full_day: "Annual Leave (Full Day)",
  annual_part_day: "Annual Leave (Part Day)",
  study_leave: "Study Leave",
  toil_full_day: "TOIL (Full Day)",
  toil_part_day: "TOIL (Part Day)",
  full_day_split: "Annual Leave (Split AL/TOIL)",
};

const ROLE_LABEL = {
  pharmacist: "Pharmacist",
  lead_pharmacist: "Lead Pharmacist",
  superuser: "Clinical Team Lead",
  developer: "Developer",
  technician: "Technician",
  senior_technician: "Senior Technician",
  pharmacy_admin: "Pharmacy Admin",
};

const SITE_LABEL = {
  worthing: "Worthing Hospital",
  st_richards: "St Richard's Hospital",
};

/* =====================================================================
   Colour themes (Developer-settable per user, via set_user_theme() —
   see admin.html) and Light/Dark/Inverted colour modes (each user's own
   choice, via set_own_color_mode() — see the topbar). A theme is just
   the brand accent palette (navy/teal/honey); a colour mode is the
   light-vs-dark surface/text treatment it's drawn on top of. The two
   are independent and combine via the data-theme / data-color-mode
   attributes shared.css reads on <html> — see that file for the actual
   colour values. Keep the key lists here in sync with
   profiles_theme_check / profiles_color_mode_check in schema.sql.
   ===================================================================== */
const THEMES = {
  default:   "Default (Navy & Teal)",
  magenta:   "GD&G (Navy & Magenta)",
  forest:    "Forest",
  crimson:   "Crimson",
  halloween: "Halloween",
  christmas: "Christmas",
  easter:    "Easter",
  antimicrobial: "Antimicrobial",
  swiftie:   "Taylor Quick",
  barbie:    "Barbie-style (pink)",
  fairytale: "Fairytale (Disney-style)",
  autumn:    "Autumn",
  winter:    "Winter",
  spring:    "Spring",
  summer:    "Summer",
  seaside:   "Seaside",
  hills:     "South Downs (hills)",
  stdavid:   "St David's Day (Wales)",
  stgeorge:  "St George's Day (England)",
  stpatrick: "St Patrick's Day (Ireland)",
  standrew:  "St Andrew's Day (Scotland)",
  emergency: "EF / AAU",
  surgical:  "Surgical Care",
  intensive: "Critical Care",
  elderly:   "Elderly Medicine",
  paeds:     "Paediatrics",
  cardiology:  "Cardiology",
  endocrine:   "Endocrine",
  respiratory: "Respiratory",
  nightsky:  "Night Sky / Space",
  deepocean: "Deep Ocean",
  botanical: "Botanical Garden",
  retro80s:  "Retro 80s",
  library:   "Library / Study",
  win98:     "Windows 98",
  arcade:    "Arcade",
  rainforest:"Rainforest",
  tropical:  "Tropical Island",
  skyline:   "City Skyline at Dusk",
  desert:    "Desert Sunset",
  spaceconflict: "Space Conflict",
  edgadp: "ED&G ADP",
  fishzoo: "Fish Zoo",
  rockpool: "Rock Pool",
  flashsale: "Discount Items",
  wizard: "Wizard Academy",
  hospharm: "Hospital Pharmacy",
  clinfo: "Clinical Informatics",
  beelist: "The Bee List\u2122",
  nhsblue: "NHS Blue",
  camo: "Camo",
  ufo: "UFO",
  egypt: "Ancient Egypt",
  rome: "Ancient Rome",
  greece: "Ancient Greece",
  aprilfools: "April Fools",
  wordproc: "Word Processor",
  calmforest: "Calm Forest",
  stormaustin: "Storm Austen",
  aurora: "Northern Lights",
  retropharm: "Retro Pharmacy",
  portalvi: "Pharmacy Portal VI",
  womenshealth: "Women\u2019s Health",
};
const COLOR_MODES = {
  light:    "Light",
  dark:     "Dark",
  inverted: "Inverted",
};
const THEME_STORAGE_KEY = "lm_theme";
const COLOR_MODE_STORAGE_KEY = "lm_color_mode";

// Applies instantly (so the UI never has to wait on a round trip) and
// caches to localStorage purely so the next page load's inline
// bootstrap snippet (see the top of every page's <head>) can set the
// attribute before first paint, avoiding a flash of the wrong palette.
// The database profile row remains the source of truth — requireAuth()
// re-applies from it, and corrects the cache, on every page load.
/* Pharmacy Portal VI: the banner art is the very top strip, above the top bar. Other themes: under it. */
function placeThemeBanner() {
  const b = document.getElementById("themeBanner"), bar = document.getElementById("topbar");
  if (!b || !bar) return;
  if (document.documentElement.getAttribute("data-theme") === "portalvi") {
    if (b.nextElementSibling !== bar) bar.insertAdjacentElement("beforebegin", b);
  } else {
    const anchor = document.getElementById("subnav") || bar;
    if (anchor.nextElementSibling !== b) anchor.insertAdjacentElement("afterend", b);
  }
}
function applyTheme(theme) {
  if (!THEMES[theme]) theme = "default";
  document.documentElement.setAttribute("data-theme", theme);
  try { placeThemeBanner(); } catch (e) {}
  try { if (window.ppMusicSync) window.ppMusicSync(); } catch (e) {}
  try { localStorage.setItem(THEME_STORAGE_KEY, theme); } catch (e) {}
  buildThemeFx();
}

/* ---- Theme by month (Developer sets it in Admin -> Appearance) ----
   THEME_SCHEDULE maps month number (1-12) -> theme. When the current
   month has an entry, it wins over the person's own theme for everyone;
   otherwise their own theme applies. Repeats every year. */
let THEME_SCHEDULE = {};
function scheduledTheme(date) {
  const t = THEME_SCHEDULE[(date || new Date()).getMonth() + 1];
  return THEMES[t] ? t : null;
}
async function loadThemeSchedule() {
  try {
    const { data, error } = await sb.from("theme_schedule").select("month, theme");
    if (error) throw error;
    THEME_SCHEDULE = {};
    (data || []).forEach(r => { THEME_SCHEDULE[r.month] = r.theme; });
  } catch (e) { /* table not created yet, or offline: just use personal themes */ }
  return THEME_SCHEDULE;
}
/* ---- Which themes people may pick for themselves (Developer sets it in
   Admin -> Appearance). THEME_RESTRICTED = themes only a Developer can
   assign; everything else is open to everyone. A person whose theme a
   Developer has LOCKED (profiles.theme_locked) can't change it, and a
   locked theme also beats the monthly schedule. */
let THEME_RESTRICTED = new Set();
async function loadThemeRestrictions() {
  try {
    const { data, error } = await sb.from("theme_restrictions").select("theme");
    if (error) throw error;
    THEME_RESTRICTED = new Set((data || []).map(r => r.theme));
  } catch (e) { /* table not created yet: every theme stays open */ }
  return THEME_RESTRICTED;
}
// The theme this person should actually see right now.
function effectiveTheme(profile) {
  if (profile.theme_locked) return profile.theme;
  return scheduledTheme() || profile.theme;
}
// Called from the topbar's own theme picker.
async function setOwnTheme(theme) {
  const sel = document.getElementById("themeSelectOwn");
  const prev = sel ? sel.dataset.current : null;
  try {
    const { error } = await sb.rpc("set_own_theme", { p_theme: theme });
    if (error) throw error;
    if (sel) sel.dataset.current = theme;
    applyTheme(scheduledTheme() || theme);   // a monthly theme (if any) still shows
  } catch (e) {
    if (typeof uiAlert === "function") uiAlert(e.message || "Could not change theme.");
    if (sel && prev) sel.value = prev;
  }
}
function applyColorMode(mode) {
  if (!COLOR_MODES[mode]) mode = "light";
  document.documentElement.setAttribute("data-color-mode", mode);
  try { localStorage.setItem(COLOR_MODE_STORAGE_KEY, mode); } catch (e) {}
}

// Called from the topbar's own mode picker — a personal display
// preference, so no confirmation dialog, just apply-and-save.
async function setOwnColorMode(mode) {
  applyColorMode(mode);
  try {
    const { error } = await sb.rpc("set_own_color_mode", { p_mode: mode });
    if (error) throw error;
  } catch (e) {
    // Best-effort: it still applies for this browser even if saving it
    // to the account fails (e.g. a dropped connection), so a flaky
    // network never blocks switching modes.
  }
}


/* =====================================================================
   Seasonal animations (Halloween, Christmas, Easter). Built from small
   inline-SVG sprites; all movement is CSS (see "theme fx" in shared.css)
   and is switched off for people who prefer reduced motion and when
   printing. Two layers: a banner strip under the top bar (#themeBanner)
   and a full-page, click-through layer (#themeFx) for falling snow and
   drifting ghosts.
   ===================================================================== */
const FX_SVG = {
  reindeer: `<svg viewBox="0 0 70 46" width="70" height="46" aria-hidden="true">
    <g class="leg lb"><line x1="18" y1="28" x2="15" y2="42" stroke="#6b4423" stroke-width="3" stroke-linecap="round"/></g>
    <g class="leg lf"><line x1="24" y1="29" x2="26" y2="43" stroke="#6b4423" stroke-width="3" stroke-linecap="round"/></g>
    <g class="leg rb"><line x1="38" y1="29" x2="36" y2="43" stroke="#6b4423" stroke-width="3" stroke-linecap="round"/></g>
    <g class="leg rf"><line x1="44" y1="28" x2="48" y2="42" stroke="#6b4423" stroke-width="3" stroke-linecap="round"/></g>
    <ellipse cx="30" cy="25" rx="19" ry="10" fill="#8a5a2b"/>
    <path d="M12,22 Q6,20 7,14" stroke="#6b4423" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="52" cy="15" r="8" fill="#8a5a2b"/>
    <ellipse cx="59" cy="18" rx="4.5" ry="3.6" fill="#6b4423"/>
    <circle cx="62" cy="17" r="2.6" fill="#e63946" class="nose"/>
    <circle cx="53" cy="13" r="1.5" fill="#1b1420"/>
    <polygon points="48,9 45,3 51,7" fill="#8a5a2b"/>
    <g stroke="#d9c7a0" stroke-width="2" fill="none" stroke-linecap="round"><polyline points="50,8 47,0 42,-1"/><polyline points="47,0 49,-4"/><polyline points="55,8 57,0 62,-2"/><polyline points="57,0 54,-3"/></g>
    <path d="M42,19 Q36,24 30,19" stroke="#b91c1c" stroke-width="2.4" fill="none" stroke-linecap="round"/>
  </svg>`,
  ghost: `<svg viewBox="0 0 40 48" width="40" height="48" aria-hidden="true">
    <path d="M4,44 L4,20 Q4,3 20,3 Q36,3 36,20 L36,44 L30,38 L25,44 L20,38 L15,44 L10,38 Z" fill="#f3f4ff"/>
    <ellipse cx="14" cy="21" rx="3.4" ry="4.6" fill="#1b1420"/><ellipse cx="26" cy="21" rx="3.4" ry="4.6" fill="#1b1420"/>
    <ellipse cx="20" cy="31" rx="4" ry="5" fill="#1b1420"/>
    <ellipse cx="9" cy="28" rx="3" ry="1.8" fill="#ffc2d4" opacity=".7"/><ellipse cx="31" cy="28" rx="3" ry="1.8" fill="#ffc2d4" opacity=".7"/>
  </svg>`,
  pumpkin: `<svg viewBox="0 0 56 52" width="56" height="52" aria-hidden="true">
    <rect x="25" y="3" width="6" height="9" rx="2" fill="#5a8a3a"/>
    <path d="M28,5 Q35,2 33,-1" stroke="#5a8a3a" stroke-width="2" fill="none" stroke-linecap="round"/>
    <ellipse cx="28" cy="30" rx="25" ry="19" fill="#f07f13"/>
    <path d="M15,13 Q10,30 15,47 M28,11 Q28,30 28,49 M41,13 Q46,30 41,47" stroke="#c9600a" stroke-width="2" fill="none"/>
    <g class="glow" fill="#ffe066"><polygon points="14,23 24,23 19,32"/><polygon points="32,23 42,23 37,32"/>
      <path d="M14,37 L19,43 L24,37 L28,43 L33,37 L37,43 L42,37 L40,45 L16,45 Z"/></g>
  </svg>`,
  bunny: `<svg viewBox="0 0 50 56" width="46" height="52" aria-hidden="true">
    <ellipse cx="17" cy="14" rx="5" ry="13" fill="#fff"/><ellipse cx="17" cy="15" rx="2.6" ry="9" fill="#ffb3c7"/>
    <ellipse cx="32" cy="14" rx="5" ry="13" fill="#fff" class="ear2"/><ellipse cx="32" cy="15" rx="2.6" ry="9" fill="#ffb3c7"/>
    <ellipse cx="24" cy="42" rx="17" ry="12" fill="#fff"/><circle cx="8" cy="46" r="5" fill="#fff"/>
    <circle cx="24" cy="29" r="12" fill="#fff"/>
    <circle cx="19" cy="27" r="1.9" fill="#3b2f4a"/><circle cx="29" cy="27" r="1.9" fill="#3b2f4a"/>
    <ellipse cx="24" cy="32" rx="2.2" ry="1.6" fill="#ff8fab"/>
    <path d="M24,33.5 Q21,37 18.5,35 M24,33.5 Q27,37 29.5,35" stroke="#3b2f4a" stroke-width="1.1" fill="none" stroke-linecap="round"/>
    <circle cx="15" cy="32" r="2.4" fill="#ffc2d4" opacity=".8"/><circle cx="33" cy="32" r="2.4" fill="#ffc2d4" opacity=".8"/>
    <ellipse cx="14" cy="52" rx="6" ry="3" fill="#fff"/><ellipse cx="32" cy="52" rx="6" ry="3" fill="#fff"/>
  </svg>`,
  bunnySide: `<svg viewBox="0 0 64 52" width="62" height="50" aria-hidden="true">
    <circle cx="8" cy="34" r="5.5" fill="#fff"/>
    <ellipse cx="25" cy="34" rx="19" ry="11.5" fill="#fff"/>
    <ellipse cx="17" cy="40" rx="10" ry="8" fill="#f4eefb"/>
    <ellipse cx="14" cy="47" rx="9" ry="3.2" fill="#fff"/>
    <ellipse cx="42" cy="46" rx="6.5" ry="2.8" fill="#fff"/>
    <path d="M38,38 Q43,43 41,46" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>
    <ellipse cx="46" cy="22" rx="10.5" ry="9.5" fill="#fff"/>
    <ellipse cx="55" cy="25" rx="5.5" ry="4.4" fill="#fff"/>
    <ellipse cx="60" cy="24.5" rx="2" ry="1.6" fill="#ff8fab"/>
    <ellipse cx="38" cy="9" rx="4" ry="12" fill="#fff" transform="rotate(-24 38 9)"/><ellipse cx="38" cy="10" rx="1.9" ry="8" fill="#ffb3c7" transform="rotate(-24 38 10)"/>
    <ellipse cx="46" cy="7" rx="4" ry="12" fill="#fff" transform="rotate(-8 46 7)"/><ellipse cx="46" cy="8" rx="1.9" ry="8" fill="#ffb3c7" transform="rotate(-8 46 8)"/>
    <circle cx="50.5" cy="20" r="1.9" fill="#3b2f4a"/><circle cx="51" cy="19.4" r=".6" fill="#fff"/>
    <circle cx="48" cy="26" r="2.6" fill="#ffc2d4" opacity=".75"/>
    <path d="M57,27.5 Q55,30 52.5,29" stroke="#3b2f4a" stroke-width="1" fill="none" stroke-linecap="round"/>
  </svg>`,
  chick: `<svg viewBox="0 0 40 40" width="36" height="36" aria-hidden="true">
    <path d="M18,6 Q20,1 22,6 M22,6 Q26,2 25,8" stroke="#f4b400" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="20" cy="22" r="14" fill="#ffe14d"/>
    <path d="M6,22 Q1,26 6,29 Q9,26 8,22 Z" fill="#f6c915"/><path d="M34,22 Q39,26 34,29 Q31,26 32,22 Z" fill="#f6c915"/>
    <circle cx="14.5" cy="19" r="2" fill="#2b2233"/><circle cx="25.5" cy="19" r="2" fill="#2b2233"/>
    <circle cx="15" cy="18.4" r=".7" fill="#fff"/><circle cx="26" cy="18.4" r=".7" fill="#fff"/>
    <polygon points="17,24 23,24 20,29" fill="#ff9a1f"/>
    <circle cx="10.5" cy="25" r="2.3" fill="#ffb199" opacity=".8"/><circle cx="29.5" cy="25" r="2.3" fill="#ffb199" opacity=".8"/>
    <g stroke="#ff9a1f" stroke-width="2" stroke-linecap="round"><line x1="15" y1="35" x2="15" y2="39"/><line x1="25" y1="35" x2="25" y2="39"/></g>
  </svg>`,
  // ---- swiftie: generic sparkle motifs only (no likeness, lyrics, logos or album art) ----
  disco: `<svg viewBox="0 0 44 66" width="40" height="60" aria-hidden="true">
    <defs><radialGradient id="dbG" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#cfd6e6"/><stop offset="1" stop-color="#7d86a3"/></radialGradient></defs>
    <line x1="22" y1="0" x2="22" y2="16" stroke="#e8e8f2" stroke-width="1.4"/>
    <circle cx="22" cy="40" r="22" fill="url(#dbG)"/>
    <g stroke="#8d96b3" stroke-width=".8" fill="none" opacity=".85"><ellipse cx="22" cy="40" rx="22" ry="8"/><ellipse cx="22" cy="40" rx="22" ry="15"/><ellipse cx="22" cy="40" rx="8" ry="22"/><ellipse cx="22" cy="40" rx="15" ry="22"/><line x1="0" y1="40" x2="44" y2="40"/><line x1="22" y1="18" x2="22" y2="62"/></g>
    <g class="shine"><path d="M14,30 l2,-5 l2,5 l5,2 l-5,2 l-2,5 l-2,-5 l-5,-2z" fill="#fff"/><circle cx="31" cy="46" r="2" fill="#fff"/><circle cx="16" cy="51" r="1.4" fill="#fff"/></g>
  </svg>`,
  bracelet: (colors) => {
    let b = ""; const n = colors.length;
    for (let i = 0; i < n; i++) b += `<circle cx="${(9 + i * (102 / (n - 1))).toFixed(1)}" cy="${(11 + Math.sin(i * 1.3) * 2).toFixed(1)}" r="5.6" fill="${colors[i]}" stroke="#fff" stroke-width="1"/><circle cx="${(7.5 + i * (102 / (n - 1))).toFixed(1)}" cy="${(9 + Math.sin(i * 1.3) * 2).toFixed(1)}" r="1.5" fill="#fff" opacity=".7"/>`;
    return `<svg viewBox="0 0 120 24" width="108" height="22" aria-hidden="true"><path d="M2,11 Q60,17 118,11" stroke="#fff" stroke-width="1.6" fill="none" opacity=".9"/>${b}</svg>`;
  },
  // ---- antimicrobial: bacteria and viruses (stylised, friendly) ----
  bacillus: `<svg viewBox="0 0 64 28" aria-hidden="true">
    <path d="M54,12 Q60,6 63,10 M54,16 Q59,22 63,19" stroke="#b6f5d2" stroke-width="1.3" fill="none" stroke-linecap="round"/>
    <rect x="3" y="4" width="52" height="20" rx="10" fill="#4fd08f" stroke="#c8ffe3" stroke-width="1.6"/>
    <ellipse cx="18" cy="11" rx="6" ry="2.3" fill="#fff" opacity=".35"/>
    <circle cx="30" cy="16" r="2.2" fill="#238a5b" opacity=".6"/><circle cx="41" cy="12" r="1.7" fill="#238a5b" opacity=".6"/><circle cx="24" cy="17" r="1.4" fill="#238a5b" opacity=".6"/>
  </svg>`,
  cocci: `<svg viewBox="0 0 54 50" aria-hidden="true">
    <g fill="#ffd45c" stroke="#fff0b0" stroke-width="1.5">
      <circle cx="18" cy="14" r="9.5"/><circle cx="36" cy="14" r="9.5"/><circle cx="27" cy="30" r="9.5"/>
      <circle cx="11" cy="32" r="8.5"/><circle cx="43" cy="32" r="8.5"/><circle cx="27" cy="44" r="5.5"/>
    </g>
    <g fill="#fff" opacity=".45"><circle cx="15" cy="11" r="2.6"/><circle cx="33" cy="11" r="2.6"/><circle cx="24" cy="27" r="2.6"/></g>
  </svg>`,
  spirillum: `<svg viewBox="0 0 72 30" aria-hidden="true">
    <path d="M4,15 Q12,1 20,15 T36,15 T52,15 T68,15" stroke="#b27cf5" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M4,15 Q12,1 20,15 T36,15 T52,15 T68,15" stroke="#e6d3ff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".8"/>
  </svg>`,
  virus: (() => {
    let sp = "";
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
      sp += `<line x1="${(25 + 14 * c).toFixed(1)}" y1="${(25 + 14 * s).toFixed(1)}" x2="${(25 + 20.5 * c).toFixed(1)}" y2="${(25 + 20.5 * s).toFixed(1)}" stroke="#ff9db1" stroke-width="2"/><circle cx="${(25 + 22 * c).toFixed(1)}" cy="${(25 + 22 * s).toFixed(1)}" r="2.7" fill="#ff7d96"/>`;
    }
    return `<svg viewBox="0 0 50 50" aria-hidden="true">${sp}<circle cx="25" cy="25" r="14.5" fill="#ff6b8a" stroke="#ffd0da" stroke-width="1.5"/><circle cx="20" cy="21" r="3.2" fill="#fff" opacity=".4"/><circle cx="29" cy="29" r="2" fill="#c43d5e" opacity=".6"/><circle cx="30" cy="20" r="1.6" fill="#c43d5e" opacity=".6"/></svg>`;
  })(),
  phage: `<svg viewBox="0 0 44 64" aria-hidden="true">
    <polygon points="22,2 34,9 34,23 22,30 10,23 10,9" fill="#ffb454" stroke="#ffe3b3" stroke-width="1.5"/>
    <polygon points="22,2 34,9 22,16 10,9" fill="#fff" opacity=".3"/>
    <rect x="17" y="30" width="10" height="3.5" rx="1.5" fill="#e28f26"/>
    <rect x="19.5" y="33" width="5" height="16" fill="#ffcf8a" stroke="#e28f26" stroke-width=".8"/>
    <g stroke="#ffcf8a" stroke-width="2" stroke-linecap="round" fill="none"><path d="M22,49 L7,61"/><path d="M22,49 L22,62"/><path d="M22,49 L37,61"/></g>
  </svg>`,
  capsule: `<svg viewBox="0 0 46 20" width="40" height="17" aria-hidden="true">
    <rect x="1" y="1" width="44" height="18" rx="9" fill="#fff" stroke="#d8f5ff" stroke-width="1"/>
    <path d="M23,1 H36 A9,9 0 0 1 36,19 H23 Z" fill="#a3e635"/>
    <ellipse cx="12" cy="6" rx="6" ry="1.8" fill="#bfeaff" opacity=".7"/>
  </svg>`,
  egg: (c1, c2) => `<svg viewBox="0 0 24 30" width="20" height="25" aria-hidden="true"><ellipse cx="12" cy="17" rx="10" ry="12" fill="${c1}"/><path d="M3,15 Q7,11 12,15 T21,15" stroke="${c2}" stroke-width="2.2" fill="none"/><path d="M4,21 Q8,18 12,21 T20,21" stroke="${c2}" stroke-width="1.6" fill="none"/></svg>`,
  tree: `<svg viewBox="0 0 40 52" width="34" height="44" aria-hidden="true">
    <polygon points="20,2 22,7 27,7 23,10 24.5,15 20,12 15.5,15 17,10 13,7 18,7" fill="#d4af37"/>
    <polygon points="20,8 8,26 32,26" fill="#1f6b3a"/><polygon points="20,18 5,38 35,38" fill="#2f8f50"/><polygon points="20,28 2,48 38,48" fill="#1f6b3a"/>
    <rect x="17" y="46" width="6" height="6" fill="#6b4423"/>
    <circle class="lt a" cx="14" cy="26" r="2" fill="#ffd34d"/><circle class="lt b" cx="26" cy="22" r="2" fill="#ff5a5f"/>
    <circle class="lt b" cx="20" cy="36" r="2" fill="#ffd34d"/><circle class="lt a" cx="11" cy="43" r="2" fill="#ff5a5f"/><circle class="lt b" cx="29" cy="43" r="2" fill="#ffd34d"/>
  </svg>`,
};

// Animations are ON unless the person has turned them off (kept per browser).
const ANIM_STORAGE_KEY = "lm_anim";
function animationsOn() { try { return localStorage.getItem(ANIM_STORAGE_KEY) !== "off"; } catch (e) { return true; } }
function applyAnimPref() {
  document.documentElement.setAttribute("data-anim", animationsOn() ? "on" : "off");
  const b = document.getElementById("animToggle");
  if (b) { b.textContent = animationsOn() ? "Animations: On" : "Animations: Off"; b.setAttribute("aria-pressed", animationsOn() ? "true" : "false"); }
}
function toggleAnimations() {
  try { localStorage.setItem(ANIM_STORAGE_KEY, animationsOn() ? "off" : "on"); } catch (e) {}
  applyAnimPref();
}
applyAnimPref();

function fxRand(a, b) { return a + Math.random() * (b - a); }

/* ---- Easter bunny: every 90 s a bunny hops in from the left (side view),
   stops half-way across, turns to look at the viewer, then hops off to
   the right. Uses the Web Animations API; skipped when animations are
   off or the device prefers reduced motion. ---- */
const BUNNY_EVERY_MS = 90000;
let _bunnyTimer = null, _bunnyRun = 0;
function stopBunnyCycle() { clearTimeout(_bunnyTimer); _bunnyTimer = null; _bunnyRun++; }
function startBunnyCycle() {
  stopBunnyCycle();
  const run = _bunnyRun;
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const alive = () => run === _bunnyRun && document.getElementById("themeBanner");
  async function once() {
    const banner = document.getElementById("themeBanner");
    const actor = banner && banner.querySelector(".bunny-actor");
    if (!actor || reduce || !animationsOn() || document.hidden) return;
    const hop = actor.querySelector(".b-hop"), side = actor.querySelector(".b-side"), front = actor.querySelector(".b-front");
    const W = banner.clientWidth, w = 62, mid = Math.round(W / 2 - w / 2), hopMs = 700;
    const hopFrames = [{ transform: "translateY(0) scale(1.08,.9)" }, { transform: "translateY(-20px) scale(1,1)", offset: .5 }, { transform: "translateY(0) scale(.96,1.04)" }];
    const travel = async (from, to) => {
      const n = Math.max(3, Math.round(Math.abs(to - from) / 64));      // one hop ≈ 64 px
      const move = actor.animate([{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }], { duration: n * hopMs, easing: "linear", fill: "forwards" });
      const h = hop.animate(hopFrames, { duration: hopMs, iterations: n, easing: "ease-out" });
      await Promise.all([move.finished, h.finished]).catch(() => {});
    };
    side.style.display = ""; front.style.display = "none";
    actor.style.display = "";
    await travel(-80, mid);                       // hop in from the left
    if (!alive()) return;
    await sleep(350);
    side.style.display = "none"; front.style.display = "";   // turns to look at the viewer
    const wig = front.animate([{ transform: "rotate(0)" }, { transform: "rotate(-5deg)" }, { transform: "rotate(5deg)" }, { transform: "rotate(0)" }], { duration: 900, iterations: 3 });
    await sleep(2800);
    wig.cancel();
    if (!alive()) return;
    front.style.display = "none"; side.style.display = "";
    await sleep(250);
    await travel(mid, banner.clientWidth + 20);   // hop off to the right
    actor.style.display = "none";
  }
  const loop = async () => {
    try { await once(); } catch (e) {}
    if (run === _bunnyRun) _bunnyTimer = setTimeout(loop, BUNNY_EVERY_MS);
  };
  _bunnyTimer = setTimeout(loop, 2500);        // first visit shortly after the page loads
}

// Pages people see before signing in never use a theme.
const PRE_LOGIN_PAGE = /\/(login|join|index)(\.html)?$|\/$/.test(window.location.pathname);
if (PRE_LOGIN_PAGE) {
  document.documentElement.removeAttribute("data-theme");
  try { localStorage.removeItem("lm_theme"); } catch (e) {}
}

/* =====================================================================
   Scene themes (Barbie-style, Fairytale, Autumn, Winter, Spring, Summer,
   Seaside, South Downs hills). Every picture is generic artwork drawn
   here as inline SVG — no characters, logos or brand imagery. Each theme
   supplies layer() (the faint full-page animation) and banner() (the
   strip under the top bar), both returning HTML strings.
   ===================================================================== */
const SCN = {
  heart: (c) => `<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12,21 C3,14 0,9 0,6 A6,6 0 0 1 12,4 A6,6 0 0 1 24,6 C24,9 21,14 12,21Z" fill="${c}"/></svg>`,
  sparkle: (c) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12,0 C13,8 16,11 24,12 C16,13 13,16 12,24 C11,16 8,13 0,12 C8,11 11,8 12,0Z" fill="${c}"/></svg>`,
  shades: `<svg viewBox="0 0 54 22" aria-hidden="true"><path d="M1,5 H53" stroke="#d81b7a" stroke-width="2.6" stroke-linecap="round"/><path d="M4,6 H25 L23,16 Q21,21 14,21 Q7,21 5.5,15Z" fill="#ff2d95" stroke="#fff" stroke-width="1.3"/><path d="M29,6 H50 L48.5,15 Q47,21 40,21 Q33,21 31,16Z" fill="#ff2d95" stroke="#fff" stroke-width="1.3"/><path d="M8,9 L13,8" stroke="#fff" stroke-width="1.5" opacity=".7" stroke-linecap="round"/><path d="M33,9 L38,8" stroke="#fff" stroke-width="1.5" opacity=".7" stroke-linecap="round"/></svg>`,
  convertible: `<svg viewBox="0 0 96 42" aria-hidden="true"><path d="M3,28 Q3,19 14,18 L36,17 L45,9 L54,10 L57,17 L84,18 Q94,19 94,28 L94,33 H3Z" fill="#ff5fb1" stroke="#fff" stroke-width="1.4"/><path d="M45,9 L54,10 L57,17 L38,17Z" fill="#c9ecff" stroke="#fff" stroke-width="1"/><path d="M8,26 H90" stroke="#fff" stroke-width="1.4" opacity=".6"/><circle cx="24" cy="33" r="8" fill="#3b3b4a"/><circle cx="24" cy="33" r="3.2" fill="#e8e8f0"/><circle cx="72" cy="33" r="8" fill="#3b3b4a"/><circle cx="72" cy="33" r="3.2" fill="#e8e8f0"/></svg>`,
  castle: `<svg viewBox="0 0 130 74" aria-hidden="true">
    <g fill="#2a3790" stroke="#4d5fc8" stroke-width="1"><rect x="22" y="40" width="86" height="34"/><rect x="8" y="32" width="16" height="42"/><rect x="106" y="32" width="16" height="42"/><rect x="52" y="14" width="26" height="60"/><rect x="34" y="30" width="12" height="44"/><rect x="84" y="30" width="12" height="44"/></g>
    <g fill="#f6c945"><polygon points="8,32 16,12 24,32"/><polygon points="106,32 114,12 122,32"/><polygon points="52,14 65,-4 78,14"/></g>
    <g fill="#9a7cf5"><polygon points="34,30 40,16 46,30"/><polygon points="84,30 90,16 96,30"/></g>
    <g stroke="#f6c945" stroke-width="1.2"><line x1="16" y1="12" x2="16" y2="4"/><line x1="114" y1="12" x2="114" y2="4"/><line x1="65" y1="-4" x2="65" y2="-12"/></g>
    <g fill="#f6c945"><polygon points="16,4 24,6 16,8"/><polygon points="114,4 122,6 114,8"/><polygon points="65,-12 74,-9 65,-6"/></g>
    <g fill="#ffe27a"><rect x="60" y="24" width="10" height="14" rx="5"/><rect x="12" y="44" width="6" height="9" rx="3"/><rect x="112" y="44" width="6" height="9" rx="3"/><rect x="37" y="42" width="6" height="9" rx="3"/><rect x="87" y="42" width="6" height="9" rx="3"/><rect x="58" y="52" width="14" height="22" rx="7"/></g>
  </svg>`,
  burst: (c) => { let l = ""; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, x = Math.cos(a), y = Math.sin(a); l += `<line x1="${(30 + 8 * x).toFixed(1)}" y1="${(30 + 8 * y).toFixed(1)}" x2="${(30 + 22 * x).toFixed(1)}" y2="${(30 + 22 * y).toFixed(1)}" stroke="${c}" stroke-width="2" stroke-linecap="round"/><circle cx="${(30 + 27 * x).toFixed(1)}" cy="${(30 + 27 * y).toFixed(1)}" r="2" fill="#fff"/>`; } return `<svg viewBox="0 0 60 60" aria-hidden="true">${l}</svg>`; },
  leaf: (c) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12,2 C20,6 22,15 12,22 C2,15 4,6 12,2Z" fill="${c}"/><path d="M12,5 V21" stroke="rgba(0,0,0,.25)" stroke-width="1"/></svg>`,
  autumnTree: (c) => `<svg viewBox="0 0 44 58" aria-hidden="true"><rect x="19" y="30" width="6" height="28" fill="#6b4423"/><path d="M22,40 L12,30 M22,36 L33,27" stroke="#6b4423" stroke-width="3" fill="none"/><circle cx="22" cy="20" r="14" fill="${c}"/><circle cx="11" cy="28" r="9" fill="${c}"/><circle cx="33" cy="28" r="9" fill="${c}"/><circle cx="17" cy="15" r="4" fill="#fff" opacity=".18"/></svg>`,
  pine: `<svg viewBox="0 0 40 58" aria-hidden="true"><rect x="18" y="50" width="5" height="8" fill="#6b4423"/><polygon points="20,2 34,26 6,26" fill="#2f7d52"/><polygon points="20,14 38,40 2,40" fill="#2f7d52"/><polygon points="20,26 40,52 0,52" fill="#2f7d52"/><polygon points="20,2 26,13 14,13" fill="#fff"/><polygon points="20,14 29,27 11,27" fill="#fff"/><polygon points="20,27 31,43 9,43" fill="#fff"/></svg>`,
  snowman: `<svg viewBox="0 0 40 56" aria-hidden="true"><circle cx="20" cy="44" r="11" fill="#fff" stroke="#c6dcef"/><circle cx="20" cy="26" r="8.5" fill="#fff" stroke="#c6dcef"/><circle cx="20" cy="12" r="6.5" fill="#fff" stroke="#c6dcef"/><rect x="13" y="3" width="14" height="3" fill="#333"/><rect x="15.5" y="-3" width="9" height="7" fill="#333"/><polygon points="20,12 29,14 20,15" fill="#ff8a1f"/><circle cx="17.5" cy="10" r="1" fill="#222"/><circle cx="22.5" cy="10" r="1" fill="#222"/><circle cx="20" cy="26" r="1.2" fill="#555"/><circle cx="20" cy="31" r="1.2" fill="#555"/><path d="M13,19 Q20,24 27,19" stroke="#3b82c4" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M11,30 L2,24 M29,30 L38,24" stroke="#6b4423" stroke-width="2" stroke-linecap="round"/></svg>`,
  tulip: (c) => `<svg viewBox="0 0 20 42" aria-hidden="true"><path d="M10,40 V16" stroke="#3f9a4d" stroke-width="2.4" fill="none"/><path d="M10,36 Q2,32 3,22 Q9,26 10,34 M10,32 Q18,29 17,20 Q11,24 10,31" fill="#4fb860"/><path d="M3,10 Q3,18 10,19 Q17,18 17,10 L14,13 L10,6 L6,13Z" fill="${c}"/></svg>`,
  butterfly: (a, b) => `<svg viewBox="0 0 32 26" aria-hidden="true"><g class="wings"><ellipse cx="9" cy="8" rx="8" ry="7" fill="${a}"/><ellipse cx="23" cy="8" rx="8" ry="7" fill="${a}"/><ellipse cx="10" cy="18" rx="6" ry="5.5" fill="${b}"/><ellipse cx="22" cy="18" rx="6" ry="5.5" fill="${b}"/></g><rect x="15" y="4" width="2" height="18" rx="1" fill="#4a3a55"/><path d="M15.5,4 Q13,0 11,1 M16.5,4 Q19,0 21,1" stroke="#4a3a55" stroke-width=".9" fill="none"/></svg>`,
  bee: `<svg viewBox="0 0 34 24" aria-hidden="true"><g class="wings"><ellipse cx="13" cy="6" rx="7" ry="5" fill="#fff" opacity=".8"/><ellipse cx="21" cy="6" rx="7" ry="5" fill="#fff" opacity=".8"/></g><ellipse cx="17" cy="15" rx="11" ry="7" fill="#ffd23f"/><path d="M12,9 V21 M18,8.5 V21.5 M24,9.5 V20.5" stroke="#3a2e1a" stroke-width="2.4"/><circle cx="29" cy="14" r="3.2" fill="#3a2e1a"/></svg>`,
  petal: (c) => `<svg viewBox="0 0 14 18" aria-hidden="true"><path d="M7,1 C13,5 13,13 7,17 C1,13 1,5 7,1Z" fill="${c}"/></svg>`,
  sun: `<svg viewBox="0 0 84 84" aria-hidden="true"><g class="spin-sun" stroke="#ffc400" stroke-width="4" stroke-linecap="round">${(() => { let r = ""; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; r += `<line x1="${(42 + 26 * Math.cos(a)).toFixed(1)}" y1="${(42 + 26 * Math.sin(a)).toFixed(1)}" x2="${(42 + 38 * Math.cos(a)).toFixed(1)}" y2="${(42 + 38 * Math.sin(a)).toFixed(1)}"/>`; } return r; })()}</g><circle cx="42" cy="42" r="21" fill="#ffd93d" stroke="#fff3a8" stroke-width="2"/></svg>`,
  cloud: `<svg viewBox="0 0 90 38" aria-hidden="true"><g fill="#fff"><circle cx="24" cy="24" r="12"/><circle cx="40" cy="17" r="15"/><circle cx="58" cy="22" r="13"/><circle cx="72" cy="26" r="9"/><rect x="14" y="24" width="64" height="11" rx="5"/></g></svg>`,
  sunflower: `<svg viewBox="0 0 38 58" aria-hidden="true"><path d="M19,56 V26" stroke="#3f9a4d" stroke-width="3"/><path d="M19,46 Q7,44 6,34 Q16,36 19,44 M19,42 Q31,40 32,30 Q22,32 19,40" fill="#4fb860"/><g fill="#ffcf1f">${(() => { let r = ""; for (let i = 0; i < 12; i++) r += `<ellipse cx="19" cy="9" rx="3.6" ry="7" transform="rotate(${i * 30} 19 19)"/>`; return r; })()}</g><circle cx="19" cy="19" r="6.5" fill="#6b3e1b"/></svg>`,
  beachball: `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#fff" stroke="#e8eef5"/><path d="M16,16 L16,1 A15,15 0 0 1 29,8.5Z" fill="#ff5a5f"/><path d="M16,16 L29,23.5 A15,15 0 0 1 16,31Z" fill="#ffd23f"/><path d="M16,16 L3,23.5 A15,15 0 0 1 3,8.5Z" fill="#3b9de0"/><circle cx="16" cy="16" r="3" fill="#fff"/></svg>`,
  gull: `<svg viewBox="0 0 44 22" aria-hidden="true"><g class="wings"><path d="M2,15 Q11,1 22,13 Q33,1 42,15 Q33,9 22,17 Q11,9 2,15Z" fill="#fff" stroke="#7b8ba0" stroke-width=".9" stroke-linejoin="round"/></g></svg>`,
  sailboat: `<svg viewBox="0 0 52 52" aria-hidden="true"><path d="M26,4 V38" stroke="#6b4423" stroke-width="2"/><path d="M27,6 Q44,22 46,36 H27Z" fill="#fff" stroke="#cfdcea"/><path d="M25,12 Q12,24 8,36 H25Z" fill="#ffd7a8" stroke="#e9c28f"/><path d="M4,38 H48 L42,47 Q26,50 10,47Z" fill="#c0392b"/></svg>`,
  lighthouse: `<svg viewBox="0 0 34 66" aria-hidden="true"><polygon points="11,22 23,22 26,62 8,62" fill="#fff" stroke="#cfdcea"/><polygon points="10.2,34 23.8,34 24.6,44 9.4,44" fill="#d64545"/><polygon points="9,50 25,50 25.8,58 8.2,58" fill="#d64545"/><rect x="9" y="14" width="16" height="8" fill="#ffe27a"/><rect x="7" y="21" width="20" height="3" fill="#555"/><polygon points="9,14 17,4 25,14" fill="#d64545"/><rect x="6" y="62" width="22" height="4" fill="#8b9aae"/></svg>`,
  sheep: `<svg viewBox="0 0 42 28" aria-hidden="true"><g stroke="#4a4a52" stroke-width="2" stroke-linecap="round"><line x1="12" y1="20" x2="12" y2="27"/><line x1="18" y1="21" x2="18" y2="27"/><line x1="27" y1="21" x2="27" y2="27"/><line x1="32" y1="20" x2="32" y2="27"/></g><g fill="#fff" stroke="#e4e4ea"><circle cx="13" cy="14" r="7"/><circle cx="21" cy="11" r="8"/><circle cx="29" cy="14" r="7"/><circle cx="20" cy="18" r="7"/></g><g class="head"><ellipse cx="36.5" cy="14" rx="4.5" ry="3.8" fill="#4a4a52"/><ellipse cx="34" cy="10.5" rx="2" ry="1.2" fill="#4a4a52" transform="rotate(-30 34 10.5)"/></g></svg>`,
  windmill: `<svg viewBox="0 0 64 74" aria-hidden="true"><polygon points="22,30 42,30 46,70 18,70" fill="#fff" stroke="#c9d3de"/><polygon points="20,30 32,18 44,30" fill="#5b4636"/><rect x="28" y="52" width="8" height="18" rx="4" fill="#6b4423"/><rect x="26" y="38" width="5" height="6" fill="#8aa5bd"/><rect x="33" y="38" width="5" height="6" fill="#8aa5bd"/><g class="sails" style="transform-origin:32px 24px"><g stroke="#5b4636" stroke-width="2"><line x1="32" y1="24" x2="32" y2="-2"/><line x1="32" y1="24" x2="32" y2="50"/><line x1="32" y1="24" x2="6" y2="24"/><line x1="32" y1="24" x2="58" y2="24"/></g><g fill="#fff" opacity=".85" stroke="#c9d3de" stroke-width=".6"><rect x="33" y="0" width="7" height="14"/><rect x="24" y="34" width="7" height="14"/><rect x="8" y="17" width="14" height="7"/><rect x="42" y="25" width="14" height="7"/></g><circle cx="32" cy="24" r="2.6" fill="#5b4636"/></g></svg>`,
  kite: `<svg viewBox="0 0 56 24" aria-hidden="true"><g class="wings"><path d="M2,13 Q16,3 28,10 Q40,3 54,13 Q42,10 28,16 Q14,10 2,13Z" fill="#a0522d" stroke="#6b3a1f" stroke-width=".8"/></g><path d="M25,15 L22,23 L28,19 L34,23 L31,15Z" fill="#c0642f"/></svg>`,
};
function scnWaves(color, opacity, cls, amp, yBase) {
  let d = "M0,40 "; const W = 2400, step = 40;
  for (let x = 0; x <= W; x += step) d += `L${x},${(yBase + amp * Math.sin(x / 200 * Math.PI)).toFixed(1)} `;
  d += `L${W},40 Z`;
  return `<svg class="scn-wave ${cls}" viewBox="0 0 2400 40" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="${color}" opacity="${opacity}"/></svg>`;
}
function scnRidge(color, base, amp, phase, k) {
  let d = "M0,60 "; for (let x = 0; x <= 1200; x += 20) d += `L${x},${(base + amp * Math.sin(x / 1200 * Math.PI * 2 * k + phase) + amp * .45 * Math.sin(x / 1200 * Math.PI * 2 * k * 2.3 + phase * 1.7)).toFixed(1)} `;
  return `<path d="${d}L1200,60Z" fill="${color}"/>`;
}
const SBX = (cls, html, style) => `<span class="bx ${cls}" style="${style || ""}">${html}</span>`;
const pick = (a, i) => a[i % a.length];

const THEME_SCENES = {
  barbie: {
    layer() {
      const cols = ["#fff", "#ffd1ea", "#ff9ac9", "#ffe3f3"]; let h = "";
      for (let i = 0; i < 22; i++) h += `<i class="sp" style="left:${fxRand(1, 97).toFixed(1)}%;top:${fxRand(3, 95).toFixed(1)}%;font-size:${fxRand(10, 22).toFixed(0)}px;color:${pick(cols, i)};animation-duration:${fxRand(2.5, 6).toFixed(1)}s;animation-delay:${(-fxRand(0, 6)).toFixed(1)}s">&#10022;</i>`;
      for (let i = 0; i < 14; i++) h += `<i class="rise" style="--dx:${fxRand(-80, 80).toFixed(0)}px;left:${fxRand(2, 96).toFixed(1)}%;font-size:${fxRand(14, 28).toFixed(0)}px;color:${pick(["#ff6fb5", "#ff9ac9", "#ff4fa3"], i)};animation-duration:${fxRand(28, 55).toFixed(0)}s;animation-delay:${(-fxRand(0, 55)).toFixed(0)}s">${i % 3 ? "&#9829;" : "&#9825;"}</i>`;
      return h;
    },
    banner() {
      let b = `<span class="bgrd" style="background:#e5177f"></span>`;
      b += SBX("bbob", SCN.shades, "left:10%;top:8px;--w:44") + SBX("bbob", SCN.shades, "left:62%;top:12px;--w:34;animation-delay:-1.5s");
      b += SBX("bcross", `<canvas class="bcarc" width="280" height="140" aria-hidden="true"></canvas>`, "left:0;bottom:2px;--w:112;--still:34%;animation-duration:30s");
      for (let i = 0; i < 9; i++) b += SBX("brise", SCN.heart(pick(["#fff", "#ffd1ea", "#ffe3f3"], i)), `left:${fxRand(3, 95).toFixed(0)}%;--w:${fxRand(10, 20).toFixed(0)};animation-duration:${fxRand(4, 8).toFixed(1)}s;animation-delay:${(-fxRand(0, 8)).toFixed(1)}s`);
      for (let i = 0; i < 16; i++) b += `<i class="bsp" style="left:${fxRand(2, 97).toFixed(0)}%;top:${fxRand(4, 70).toFixed(0)}%;font-size:${fxRand(9, 17).toFixed(0)}px;color:#fff;animation-duration:${fxRand(1.8, 4).toFixed(1)}s;animation-delay:${(-fxRand(0, 4)).toFixed(1)}s">&#10022;</i>`;
      return b;
    },
  },
  fairytale: {
    layer() {
      let h = ""; const cols = ["#fff", "#ffe9a8", "#cfd8ff", "#f6c945"];
      for (let i = 0; i < 40; i++) h += `<i class="sp" style="left:${fxRand(1, 98).toFixed(1)}%;top:${fxRand(2, 96).toFixed(1)}%;font-size:${fxRand(8, 20).toFixed(0)}px;color:${pick(cols, i)};animation-duration:${fxRand(2.2, 6).toFixed(1)}s;animation-delay:${(-fxRand(0, 6)).toFixed(1)}s">${i % 5 === 4 ? "&#10023;" : "&#10022;"}</i>`;
      for (let i = 0; i < 2; i++) h += `<i class="shoot" style="top:${(8 + i * 22)}%;left:${(10 + i * 30)}%;animation-delay:${(-i * 6)}s"></i>`;
      return h;
    },
    banner() {
      let b = "";
      for (let i = 0; i < 26; i++) b += `<i class="bsp" style="left:${fxRand(1, 98).toFixed(0)}%;top:${fxRand(2, 60).toFixed(0)}%;font-size:${fxRand(7, 14).toFixed(0)}px;color:${pick(["#fff", "#ffe9a8", "#cfd8ff"], i)};animation-duration:${fxRand(1.8, 4.5).toFixed(1)}s;animation-delay:${(-fxRand(0, 4)).toFixed(1)}s">&#10022;</i>`;
      b += SBX("", SCN.castle, "left:50%;margin-left:-60px;bottom:0;--w:120");
      [["#ffd34d", 14], ["#ff7eb6", 76], ["#7fc3f0", 90], ["#b79cff", 30]].forEach(([c, l], i) => { b += SBX("bfw", SCN.burst(c), `left:${l}%;top:${(i % 2) * 4 - 2}px;--w:50;animation-duration:${(3.2 + i * .7).toFixed(1)}s;animation-delay:${(-i * 1.1).toFixed(1)}s`); });
      return b;
    },
  },
  autumn: {
    layer() {
      const cols = ["#d9531e", "#e6962b", "#c0392b", "#b8860b", "#a0522d", "#e8b923"]; let h = "";
      for (let i = 0; i < 18; i++) h += `<i class="fall" style="left:${fxRand(0, 98).toFixed(1)}%;width:${fxRand(14, 26).toFixed(0)}px;animation-duration:${fxRand(11, 20).toFixed(1)}s,${fxRand(3, 5).toFixed(1)}s;animation-delay:${(-fxRand(0, 20)).toFixed(1)}s,${(-fxRand(0, 5)).toFixed(1)}s;--sway:${fxRand(20, 70).toFixed(0)}px;opacity:.8">${SCN.leaf(pick(cols, i))}</i>`;
      return h;
    },
    banner() {
      const cols = ["#d9531e", "#e6962b", "#c0392b", "#e8b923", "#b8860b"]; let b = `<span class="bgrd" style="background:#7a4b22;height:8px"></span>`;
      for (let i = 0; i < 7; i++) b += SBX("bsway", SCN.autumnTree(pick(cols, i)), `left:${(3 + i * 14.5).toFixed(0)}%;bottom:5px;--w:${(40 + (i % 3) * 8)};animation-delay:${(-i * .7).toFixed(1)}s`);
      for (let i = 0; i < 12; i++) b += SBX("bfall", SCN.leaf(pick(cols, i)), `left:${fxRand(2, 96).toFixed(0)}%;--w:${fxRand(10, 17).toFixed(0)};--dx:${fxRand(-40, 60).toFixed(0)}px;animation-duration:${fxRand(5, 10).toFixed(1)}s;animation-delay:${(-fxRand(0, 10)).toFixed(1)}s`);
      return b;
    },
  },
  spring: {
    layer() {
      const cols = ["#ffc2d9", "#ff9ec2", "#fff", "#ffd9e8"]; let h = "";
      for (let i = 0; i < 16; i++) h += `<i class="fall" style="left:${fxRand(0, 98).toFixed(1)}%;width:${fxRand(9, 15).toFixed(0)}px;animation-duration:${fxRand(12, 22).toFixed(1)}s,${fxRand(3, 5).toFixed(1)}s;animation-delay:${(-fxRand(0, 22)).toFixed(1)}s,${(-fxRand(0, 5)).toFixed(1)}s;--sway:${fxRand(20, 60).toFixed(0)}px;opacity:.85">${SCN.petal(pick(cols, i))}</i>`;
      return h;
    },
    banner() {
      let b = `<svg class="scn" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">${scnRidge("#b8e08a", 44, 5, 0.6, 2)}${scnRidge("#7fc56a", 52, 4, 2.1, 3)}</svg>`;
      const tc = ["#ff5f9e", "#ffd23f", "#fff", "#c58bff", "#ff8a65"];
      for (let i = 0; i < 9; i++) b += SBX("bsway", SCN.tulip(pick(tc, i)), `left:${(3 + i * 10.6).toFixed(0)}%;bottom:2px;--w:${(14 + (i % 3) * 3)};animation-delay:${(-i * .5).toFixed(1)}s`);
      for (let i = 0; i < 8; i++) b += SBX("bfall", SCN.petal(pick(["#ffc2d9", "#fff", "#ff9ec2"], i)), `left:${fxRand(2, 96).toFixed(0)}%;--w:${fxRand(7, 11).toFixed(0)};--dx:${fxRand(-30, 40).toFixed(0)}px;animation-duration:${fxRand(5, 9).toFixed(1)}s;animation-delay:${(-fxRand(0, 9)).toFixed(1)}s`);
      return b;
    },
  },
  summer: {
    layer() {
      let h = "";
      for (let i = 0; i < 16; i++) h += `<i class="sp" style="left:${fxRand(1, 98).toFixed(1)}%;top:${fxRand(3, 96).toFixed(1)}%;font-size:${fxRand(9, 20).toFixed(0)}px;color:${pick(["#ffd23f", "#fff3a8", "#ffae4d"], i)};animation-duration:${fxRand(2.5, 6).toFixed(1)}s;animation-delay:${(-fxRand(0, 6)).toFixed(1)}s">&#10022;</i>`;
      return h;
    },
    banner() {
      let b = SBX("bsun", SCN.sun, "left:6%;top:-6px;--w:66");
      for (let i = 0; i < 2; i++) b += SBX("bcross", SCN.cloud, `left:0;top:${6 + i * 14}px;--w:${70 - i * 16};--still:${28 + i * 36}%;opacity:.95;animation-duration:${(46 + i * 18)}s;animation-delay:${(-i * 22)}s`);
      for (let i = 0; i < 7; i++) b += SBX("bsway", SCN.sunflower, `left:${(24 + i * 11).toFixed(0)}%;bottom:0;--w:${(24 + (i % 3) * 5)};animation-delay:${(-i * .6).toFixed(1)}s`);
      b += SBX("bbounce", SCN.beachball, "left:14%;bottom:2px;--w:24");
      b += `<span class="bgrd" style="background:#f2d27a;height:5px"></span>`;
      return b;
    },
  },
  seaside: {
    layer() {
      let h = "";
      for (let i = 0; i < 14; i++) h += `<i class="rise" style="--dx:${fxRand(-40, 40).toFixed(0)}px;left:${fxRand(2, 97).toFixed(1)}%;width:${fxRand(8, 20).toFixed(0)}px;opacity:.5;animation-duration:${fxRand(22, 45).toFixed(0)}s;animation-delay:${(-fxRand(0, 45)).toFixed(0)}s"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="5" fill="rgba(255,255,255,.35)" stroke="#7fc8e6"/><circle cx="4" cy="4" r="1.2" fill="#fff"/></svg></i>`;
      return h;
    },
    banner() {
      let b = SBX("", SCN.lighthouse, "left:6%;bottom:6px;--w:26") + `<span class="beam" style="left:calc(6% + 13px);bottom:46px"></span>`;
      b += SBX("bbob", SCN.sailboat, "left:58%;bottom:7px;--w:40;animation-duration:5s");
      b += scnWaves("#2f9fd1", .75, "wvA", 4, 18) + scnWaves("#1a7fb8", .9, "wvB", 3, 28);
      return b;
    },
  },
  hills: {
    layer() {
      let h = "";
      for (let i = 0; i < 4; i++) h += `<span class="xing" style="top:${(6 + i * 18)}%;animation-duration:${(70 + i * 25)}s;animation-delay:${(-i * 30)}s;--w:${130 + i * 30};opacity:.5"><span class="bob">${SCN.cloud}</span></span>`;
      for (let i = 0; i < 10; i++) h += `<i class="rise" style="--dx:${fxRand(-70, 70).toFixed(0)}px;left:${fxRand(2, 97).toFixed(1)}%;font-size:${fxRand(12, 22).toFixed(0)}px;color:#fff;opacity:.6;animation-duration:${fxRand(35, 70).toFixed(0)}s;animation-delay:${(-fxRand(0, 70)).toFixed(0)}s;text-shadow:0 0 6px rgba(120,160,100,.7)">&#10023;</i>`;
      return h;
    },
    banner() {
      let b = `<svg class="scn" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">${scnRidge("#a9d68a", 36, 6, 0.3, 1.5)}${scnRidge("#82bb5e", 44, 6, 2.2, 2)}${scnRidge("#5d9a43", 52, 4, 4.1, 2.6)}</svg>`;
      for (let i = 0; i < 3; i++) b += SBX("bcross", SCN.cloud, `left:0;top:${3 + i * 9}px;--w:${58 - i * 8};--still:${(15 + i * 33)}%;animation-duration:${(60 + i * 22)}s;animation-delay:${(-i * 25)}s`);
      b += SBX("", SCN.windmill, "left:22%;bottom:10px;--w:46");
      [[40, 9], [48, 5], [62, 8], [70, 4], [86, 7], [8, 4]].forEach(([l, bt], i) => { b += SBX("bgraze", SCN.sheep, `left:${l}%;bottom:${bt}px;--w:${26 + (i % 2) * 5};animation-delay:${(-i * 1.1).toFixed(1)}s`); });
      return b;
    },
  },
};

/* =====================================================================
   National-day themes: St David's Day (Wales), St George's Day (England),
   St Patrick's Day (Ireland), St Andrew's Day (Scotland). Generic drawn
   emblems only — daffodils, leeks, a stylised dragon, roses, shamrocks,
   thistles, simple cross/saltire bunting.
   ===================================================================== */
Object.assign(SCN, {
  daffodil: `<svg viewBox="0 0 30 46" aria-hidden="true"><path d="M15,45 V20" stroke="#3f9a4d" stroke-width="2.4" fill="none"/><path d="M15,41 Q5,37 4,26 Q13,30 15,39" fill="#4fb860"/><g fill="#ffe46b" stroke="#f2c230" stroke-width=".6">${(() => { let r = ""; for (let i = 0; i < 6; i++) r += `<ellipse cx="15" cy="6.5" rx="4.2" ry="7.5" transform="rotate(${i * 60} 15 14)"/>`; return r; })()}</g><ellipse cx="15" cy="14" rx="5.2" ry="4.6" fill="#ffb300"/><path d="M10.5,12.5 L12,9.5 L13.5,12 L15,9 L16.5,12 L18,9.5 L19.5,12.5Z" fill="#ff9f00"/></svg>`,
  leek: `<svg viewBox="0 0 18 48" aria-hidden="true"><path d="M7,46 L5.5,24 H12.5 L11,46Z" fill="#f4f7ee" stroke="#cfd8c0" stroke-width=".8"/><path d="M5.5,26 Q-1,12 4,2 Q8,12 9,24Z" fill="#3f9a4d"/><path d="M12.5,26 Q19,12 14,2 Q10,12 9,24Z" fill="#52b265"/><path d="M9,26 Q8,10 9,1 Q10,10 9,26Z" fill="#2f7d3f"/><path d="M6.5,46 q-3,2 -4,1 M11.5,46 q3,2 4,1" stroke="#cfd8c0" stroke-width=".9" fill="none"/></svg>`,
  dragon: `<svg viewBox="0 0 96 56" aria-hidden="true"><g fill="#d4202c" stroke="#8a1018" stroke-width="1.2" stroke-linejoin="round">
    <path d="M6,48 Q24,56 36,42 Q46,32 58,36 Q66,38 70,30 Q72,22 68,14 L76,8 L88,10 L92,16 L84,18 Q80,20 82,26 Q82,34 74,42 Q66,52 52,50 Q40,50 32,52 Q18,56 6,48Z"/>
    <path d="M46,36 Q40,12 60,4 Q54,16 62,24 Q64,14 72,12 Q66,22 68,32Z"/>
    <path d="M30,50 L26,56 M36,52 L34,56 M54,50 L52,56 M62,48 L62,56" stroke-linecap="round" fill="none"/>
    <path d="M76,8 L78,2 L82,8 M84,10 L88,5 L88,11" fill="#8a1018"/></g>
    <circle cx="84" cy="13" r="1.6" fill="#fff"/><path d="M90,15 q4,0 5,-2" stroke="#ffd23f" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`,
  rose: `<svg viewBox="0 0 28 38" aria-hidden="true"><path d="M14,37 V20" stroke="#2f7d3f" stroke-width="2.2" fill="none"/><path d="M14,32 Q5,30 4,22 Q12,23 14,30 M14,29 Q23,27 24,19 Q16,20 14,27" fill="#3f9a4d"/><circle cx="14" cy="12" r="10" fill="#c8102e"/><circle cx="14" cy="12" r="7" fill="#e0233f"/><path d="M14,12 m0,0 q4,-5 0,-6 q-5,0 -5,5 q0,5 6,5 q6,-1 5,-7" stroke="#8c0a1f" stroke-width="1.3" fill="none" stroke-linecap="round"/><circle cx="14" cy="12" r="10" fill="none" stroke="#fff" stroke-width=".8" opacity=".5"/></svg>`,
  shamrock: (c) => `<svg viewBox="-16 -16 32 44" aria-hidden="true"><g fill="${c}" stroke="rgba(0,0,0,.18)" stroke-width=".6">${[0, 120, 240].map(a => `<path transform="rotate(${a})" d="M0,0 C-6,-3 -10,-10 -5,-14 C-2,-16 0,-13 0,-11 C0,-13 2,-16 5,-14 C10,-10 6,-3 0,0Z"/>`).join("")}</g><path d="M0,0 Q2,12 -2,22" stroke="${c}" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`,
  coin: `<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#ffd23f" stroke="#c99a10" stroke-width="1.2"/><circle cx="10" cy="10" r="6" fill="none" stroke="#e8b923" stroke-width="1.2"/><path d="M7,6 Q10,4 13,6" stroke="#fff3a8" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>`,
  potgold: `<svg viewBox="0 0 46 38" aria-hidden="true"><g fill="#ffd23f" stroke="#c99a10" stroke-width=".8"><circle cx="14" cy="10" r="5"/><circle cx="23" cy="7" r="5.5"/><circle cx="32" cy="10" r="5"/><circle cx="19" cy="13" r="4.5"/><circle cx="28" cy="13" r="4.5"/></g><path d="M5,16 Q3,34 12,36 H34 Q43,34 41,16Z" fill="#2c2c34"/><rect x="3" y="14" width="40" height="5" rx="2.5" fill="#42424f"/><path d="M10,22 Q9,30 13,33" stroke="#fff" stroke-width="1.2" fill="none" opacity=".35" stroke-linecap="round"/></svg>`,
  thistle: `<svg viewBox="0 0 24 46" aria-hidden="true"><path d="M12,45 V24" stroke="#4a7a3a" stroke-width="2.4" fill="none"/><path d="M12,38 Q3,35 2,26 Q10,29 12,36 M12,34 Q21,31 22,22 Q14,25 12,32" fill="#5c9a48"/><path d="M5,22 Q4,28 12,30 Q20,28 19,22Z" fill="#5c9a48"/><path d="M6,22 L8,26 L10,22 L12,26 L14,22 L16,26 L18,22" stroke="#3f7a30" stroke-width="1" fill="none"/><g stroke="#a259c4" stroke-width="2.2" stroke-linecap="round"><line x1="12" y1="21" x2="12" y2="6"/><line x1="12" y1="21" x2="7" y2="8"/><line x1="12" y1="21" x2="17" y2="8"/><line x1="12" y1="21" x2="4" y2="12"/><line x1="12" y1="21" x2="20" y2="12"/></g><circle cx="12" cy="17" r="4" fill="#c27ee0"/></svg>`,
  fuzz: `<svg viewBox="0 0 20 20" aria-hidden="true"><g stroke="#fff" stroke-width="1" stroke-linecap="round"><line x1="10" y1="10" x2="10" y2="1"/><line x1="10" y1="10" x2="3" y2="4"/><line x1="10" y1="10" x2="17" y2="4"/><line x1="10" y1="10" x2="1" y2="10"/><line x1="10" y1="10" x2="19" y2="10"/><line x1="10" y1="10" x2="4" y2="16"/><line x1="10" y1="10" x2="16" y2="16"/></g><circle cx="10" cy="10" r="2" fill="#e8f0ff"/></svg>`,
  flagCross: `<svg viewBox="0 0 30 20" aria-hidden="true"><rect x=".5" y=".5" width="29" height="19" fill="#fff" stroke="#c9d0d8"/><rect x="12.5" y="0" width="5" height="20" fill="#c8102e"/><rect x="0" y="7.5" width="30" height="5" fill="#c8102e"/></svg>`,
  flagSaltire: `<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#005EB8"/><path d="M0,0 L30,20 M30,0 L0,20" stroke="#fff" stroke-width="4"/></svg>`,
  flagWales: `<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="10" fill="#fff"/><rect y="10" width="30" height="10" fill="#00812c"/><path d="M8,14 Q10,6 15,8 Q18,4 22,7 Q20,10 22,13 Q16,17 8,14Z" fill="#d4202c" stroke="#8a1018" stroke-width=".5"/></svg>`,
  rainbow: `<svg viewBox="0 0 120 60" preserveAspectRatio="none" aria-hidden="true">${["#e53935", "#fb8c00", "#fdd835", "#43a047", "#1e88e5", "#8e24aa"].map((c, i) => `<path d="M${6 + i * 5},60 A${54 - i * 5},${54 - i * 5} 0 0 1 ${114 - i * 5},60" fill="none" stroke="${c}" stroke-width="5" opacity=".85"/>`).join("")}</svg>`,
});
function scnBunting(cols) {
  let t = ""; const n = 30;
  for (let i = 0; i < n; i++) { const x = i * 40 + 6, y = 4 + 6 * Math.sin(i / n * Math.PI * 4); t += `<polygon points="${x},${y.toFixed(1)} ${x + 28},${(y + 1.5).toFixed(1)} ${x + 14},${(y + 22).toFixed(1)}" fill="${cols[i % cols.length]}" stroke="rgba(0,0,0,.18)" stroke-width=".6"/>`; }
  return `<svg class="scn" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0,3 ${Array.from({ length: n + 1 }, (_, i) => `L${i * 40},${(3 + 6 * Math.sin(i / n * Math.PI * 4)).toFixed(1)}`).join(" ")}" fill="none" stroke="rgba(60,60,60,.55)" stroke-width="1"/>${t}</svg>`;
}
const scnFall = (cls, svg, w, i, dur, sway) => `<i class="${cls}" style="left:${fxRand(0, 98).toFixed(1)}%;width:${w}px;animation-duration:${fxRand(dur[0], dur[1]).toFixed(1)}s,${fxRand(3, 5).toFixed(1)}s;animation-delay:${(-fxRand(0, dur[1])).toFixed(1)}s,${(-fxRand(0, 5)).toFixed(1)}s;--sway:${fxRand(sway[0], sway[1]).toFixed(0)}px;opacity:.85">${svg}</i>`;

/* Critical Care sprites (prefixed "cc"). */
Object.assign(SCN, {
  ccvent: `<svg viewBox="0 0 60 48" aria-hidden="true"><rect x="2" y="4" width="40" height="38" rx="5" fill="#ffffff" stroke="#0a4fb8" stroke-width="2"/><rect x="7" y="9" width="30" height="16" rx="2" fill="#06224d"/><path d="M9,18 L14,18 L16,12 L19,22 L22,16 L26,16 L29,13 L33,18 L36,18" fill="none" stroke="#7dff5a" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="33" r="3.2" fill="#ff3d71"/><circle cx="22" cy="33" r="3.2" fill="#ffc400"/><circle cx="32" cy="33" r="3.2" fill="#00c26e"/><rect x="42" y="14" width="16" height="22" rx="4" fill="#bdeaff" stroke="#0a4fb8" stroke-width="1.6"/><path d="M45,18 H55 M45,25 H55 M45,32 H55" stroke="#0a84ff" stroke-width="1.6"/></svg>`,
  ccpump: `<svg viewBox="0 0 36 44" aria-hidden="true"><rect x="3" y="14" width="30" height="28" rx="4" fill="#ffffff" stroke="#e0245e" stroke-width="2"/><rect x="7" y="18" width="22" height="10" rx="2" fill="#06224d"/><text x="18" y="26" text-anchor="middle" font-size="8" font-family="monospace" fill="#ffee33">2.5</text><circle cx="11" cy="35" r="2.4" fill="#0a84ff"/><circle cx="18" cy="35" r="2.4" fill="#ffc400"/><circle cx="25" cy="35" r="2.4" fill="#00c26e"/><rect x="8" y="4" width="20" height="8" rx="2" fill="#e8f7ff" stroke="#0a4fb8" stroke-width="1.4"/><rect x="10" y="6" width="9" height="4" fill="#ff7a00"/><path d="M28,8 H34" stroke="#0a4fb8" stroke-width="1.6"/></svg>`,
  ccdraeger: `<svg viewBox="0 0 84 80" aria-hidden="true">
<path d="M52 52v18" stroke="#6b86a8" stroke-width="3.4"/><rect x="28" y="68" width="48" height="4" rx="2" fill="#6b86a8"/><circle cx="34" cy="76" r="3" fill="#33465e"/><circle cx="70" cy="76" r="3" fill="#33465e"/>
<g fill="none" stroke-linecap="round" stroke-dasharray="2.2 1.6"><path d="M22 40C10 40 8 52 8 60" stroke="#2f9bff" stroke-width="3.4"/><path d="M22 46C14 46 14 54 14 60" stroke="#8fd0ff" stroke-width="3.4"/></g>
<rect x="3" y="58" width="16" height="12" rx="3" fill="#dff1ff" stroke="#2f7bd0" stroke-width="1.4"/><path d="M7 62h8M7 66h8" stroke="#2f9bff" stroke-width="1.4"/>
<rect x="20" y="6" width="58" height="46" rx="5" fill="#e9edf2" stroke="#3d4a5c" stroke-width="2"/>
<rect x="24" y="10" width="40" height="30" rx="2" fill="#06224d"/>
<path d="M26 18l4 0 3-5 3 9 3-6 4 0 3-3 4 5 4 0 3-2 3 2" fill="none" stroke="#7dff5a" stroke-width="1.4" stroke-linejoin="round"/>
<path d="M26 27c3-4 5-4 8 0s5 4 8 0 5-4 8 0 5 4 8 0" fill="none" stroke="#ffee33" stroke-width="1.4"/>
<path d="M26 36c3 0 3-5 6-5s3 5 6 5 3-5 6-5 3 5 6 5 3-5 6-5" fill="none" stroke="#3cc8ff" stroke-width="1.4"/>
<circle cx="71" cy="24" r="5.4" fill="#fff" stroke="#3d4a5c" stroke-width="1.6"/><path d="M71 24l3-3" stroke="#3d4a5c" stroke-width="1.6" stroke-linecap="round"/>
<circle cx="68" cy="37" r="2" fill="#00c26e"/><circle cx="74" cy="37" r="2" fill="#ffc400"/><circle cx="71" cy="44" r="2" fill="#ff3d71"/>
<rect x="24" y="44" width="40" height="4" rx="2" fill="#2f7bd0"/>
</svg>`,
  ccprisma: `<svg viewBox="0 0 64 80" aria-hidden="true">
<path d="M32 62v8" stroke="#6b86a8" stroke-width="3"/><rect x="10" y="68" width="44" height="4" rx="2" fill="#6b86a8"/><circle cx="14" cy="76" r="3" fill="#33465e"/><circle cx="50" cy="76" r="3" fill="#33465e"/>
<path d="M12 22H4M52 22h8" stroke="#6b86a8" stroke-width="2" stroke-linecap="round"/>
<path d="M8 22v6" stroke="#6b86a8" stroke-width="1.4"/><path d="M3 28h10v18q0 3-3 3H6q-3 0-3-3z" fill="rgba(170,215,255,.6)" stroke="#2f7bd0" stroke-width="1.3"/>
<path d="M56 22v6" stroke="#6b86a8" stroke-width="1.4"/><path d="M51 28h10v18q0 3-3 3h-4q-3 0-3-3z" fill="#ffd84a" stroke="#c99a00" stroke-width="1.3"/>
<rect x="12" y="10" width="40" height="53" rx="5" fill="#fff" stroke="#0a4fb8" stroke-width="2"/>
<rect x="16" y="14" width="32" height="17" rx="2" fill="#06224d"/>
<path d="M18 26l4-1 3-6 3 8 3-5 4 2 4-3 4 1" fill="none" stroke="#7dff5a" stroke-width="1.5" stroke-linejoin="round"/>
<path d="M18 21h8M18 24h5" stroke="#ffee33" stroke-width="1.2" stroke-linecap="round"/>
<rect x="21" y="36" width="22" height="22" rx="3" fill="#f3f7fb" stroke="#9fb4c8" stroke-width="1.4"/>
<path d="M24 40h16v5H24z" fill="#fff" stroke="#e0245e" stroke-width="1.5"/><path d="M24 48h16" stroke="#0a84ff" stroke-width="2"/><path d="M24 52c4 0 4 4 8 4s4-4 8-4" fill="none" stroke="#ffc400" stroke-width="1.8"/><circle cx="26" cy="44" r="1.6" fill="#00c26e"/>
<circle cx="16.5" cy="41" r="3.6" fill="#e8f7ff" stroke="#0a4fb8" stroke-width="1.3"/><path d="M14.5 41h4" stroke="#0a4fb8" stroke-width="1.2"/>
<circle cx="16.5" cy="52" r="3.6" fill="#e8f7ff" stroke="#0a4fb8" stroke-width="1.3"/><path d="M14.5 52h4" stroke="#0a4fb8" stroke-width="1.2"/>
<circle cx="47.5" cy="41" r="3.6" fill="#e8f7ff" stroke="#0a4fb8" stroke-width="1.3"/><path d="M45.5 41h4" stroke="#0a4fb8" stroke-width="1.2"/>
<circle cx="47.5" cy="52" r="3.6" fill="#e8f7ff" stroke="#0a4fb8" stroke-width="1.3"/><path d="M45.5 52h4" stroke="#0a4fb8" stroke-width="1.2"/>
</svg>`,
});

Object.assign(THEME_SCENES, {
  stdavid: {
    layer() {
      let h = ""; const c = ["#ffd84d", "#ffe98a", "#fff", "#ffc400"];
      for (let i = 0; i < 20; i++) h += scnFall("fall", SCN.petal(pick(c, i)), fxRand(10, 18).toFixed(0), i, [12, 22], [20, 60]);
      for (let i = 0; i < 8; i++) h += `<i class="sp" style="left:${fxRand(1, 98).toFixed(1)}%;top:${fxRand(3, 96).toFixed(1)}%;font-size:${fxRand(9, 16).toFixed(0)}px;color:#ffd84d;animation-duration:${fxRand(2.5, 6).toFixed(1)}s;animation-delay:${(-fxRand(0, 6)).toFixed(1)}s">&#10022;</i>`;
      return h;
    },
    banner() {
      let b = `<span class="bgrd" style="background:#2c7a3f;height:7px"></span>` + scnBunting(["#00812c", "#fff", "#d4202c"]);
      for (let i = 0; i < 11; i++) b += SBX("bsway", SCN.daffodil, `left:${(3 + i * 8.8).toFixed(0)}%;bottom:3px;--w:${(18 + (i % 3) * 3)};animation-delay:${(-i * .55).toFixed(1)}s`);
      for (let i = 0; i < 3; i++) b += SBX("bsway", SCN.leek, `left:${(30 + i * 24).toFixed(0)}%;bottom:3px;--w:13;animation-delay:${(-i * .8).toFixed(1)}s`);
      b += SBX("bbob", SCN.dragon, "left:12%;bottom:8px;--w:74;animation-duration:4.5s");
      b += SBX("bbob", SCN.flagWales, "left:90%;bottom:12px;--w:34;animation-duration:3.2s");
      for (let i = 0; i < 10; i++) b += SBX("bfall", SCN.petal(pick(["#ffd84d", "#fff", "#ffe98a"], i)), `left:${fxRand(2, 96).toFixed(0)}%;--w:${fxRand(7, 11).toFixed(0)};--dx:${fxRand(-30, 40).toFixed(0)}px;animation-duration:${fxRand(5, 9).toFixed(1)}s;animation-delay:${(-fxRand(0, 9)).toFixed(1)}s`);
      return b;
    },
  },
  stgeorge: {
    layer() {
      let h = ""; const c = ["#c8102e", "#e0394a", "#fff", "#b00d28"];
      for (let i = 0; i < 20; i++) h += scnFall("fall", SCN.petal(pick(c, i)), fxRand(10, 18).toFixed(0), i, [12, 22], [20, 60]);
      return h;
    },
    banner() {
      let b = scnBunting(["#c8102e", "#fff"]);
      for (let i = 0; i < 6; i++) b += SBX("bsway", SCN.flagCross, `left:${(8 + i * 17).toFixed(0)}%;bottom:14px;--w:30;animation-duration:${(2.6 + (i % 3) * .5).toFixed(1)}s;animation-delay:${(-i * .6).toFixed(1)}s`) + `<span class="bgrd" style="left:calc(${(8 + i * 17).toFixed(0)}% - 1px);width:2px;height:30px;right:auto;background:#7a6a55;opacity:.7"></span>`;
      for (let i = 0; i < 10; i++) b += SBX("bsway", SCN.rose, `left:${(4 + i * 10).toFixed(0)}%;bottom:2px;--w:${(18 + (i % 3) * 3)};animation-delay:${(-i * .5).toFixed(1)}s`);
      for (let i = 0; i < 9; i++) b += SBX("bfall", SCN.petal(pick(["#c8102e", "#e0394a", "#fff"], i)), `left:${fxRand(2, 96).toFixed(0)}%;--w:${fxRand(7, 11).toFixed(0)};--dx:${fxRand(-30, 40).toFixed(0)}px;animation-duration:${fxRand(5, 9).toFixed(1)}s;animation-delay:${(-fxRand(0, 9)).toFixed(1)}s`);
      return b;
    },
  },
  stpatrick: {
    layer() {
      let h = ""; const c = ["#2e9e4f", "#52c26f", "#1f7a3d", "#7ad68f"];
      for (let i = 0; i < 18; i++) h += scnFall("fall", SCN.shamrock(pick(c, i)), fxRand(14, 24).toFixed(0), i, [12, 22], [20, 60]);
      for (let i = 0; i < 10; i++) h += `<i class="sp" style="left:${fxRand(1, 98).toFixed(1)}%;top:${fxRand(3, 96).toFixed(1)}%;font-size:${fxRand(9, 17).toFixed(0)}px;color:#e8b923;animation-duration:${fxRand(2.5, 6).toFixed(1)}s;animation-delay:${(-fxRand(0, 6)).toFixed(1)}s">&#10022;</i>`;
      return h;
    },
    banner() {
      let b = `<span class="bgrd" style="background:#17632f;height:7px"></span>`;
      b += SBX("", SCN.rainbow, "left:34%;bottom:4px;--w:150;opacity:.95");
      b += SBX("", SCN.potgold, "left:70%;bottom:3px;--w:40");
      for (let i = 0; i < 7; i++) b += SBX("bsway", SCN.shamrock(pick(["#52c26f", "#7ad68f", "#2e9e4f"], i)), `left:${(3 + i * 5.2).toFixed(0)}%;bottom:2px;--w:${(18 + (i % 3) * 4)};animation-delay:${(-i * .6).toFixed(1)}s`);
      for (let i = 0; i < 8; i++) b += SBX("bfall", SCN.coin, `left:${fxRand(2, 96).toFixed(0)}%;--w:${fxRand(8, 13).toFixed(0)};--dx:${fxRand(-30, 40).toFixed(0)}px;animation-duration:${fxRand(5, 9).toFixed(1)}s;animation-delay:${(-fxRand(0, 9)).toFixed(1)}s`);
      for (let i = 0; i < 12; i++) b += `<i class="bsp" style="left:${fxRand(2, 97).toFixed(0)}%;top:${fxRand(4, 60).toFixed(0)}%;font-size:${fxRand(8, 14).toFixed(0)}px;color:#ffe27a;animation-duration:${fxRand(1.8, 4).toFixed(1)}s;animation-delay:${(-fxRand(0, 4)).toFixed(1)}s">&#10022;</i>`;
      return b;
    },
  },
  standrew: {
    layer() {
      let h = "";
      for (let i = 0; i < 14; i++) h += `<i class="rise" style="--dx:${fxRand(-60, 60).toFixed(0)}px;left:${fxRand(2, 97).toFixed(1)}%;width:${fxRand(12, 22).toFixed(0)}px;opacity:.7;animation-duration:${fxRand(30, 60).toFixed(0)}s;animation-delay:${(-fxRand(0, 60)).toFixed(0)}s;filter:drop-shadow(0 0 3px rgba(0,94,184,.6))">${SCN.fuzz}</i>`;
      for (let i = 0; i < 8; i++) h += `<i class="sp" style="left:${fxRand(1, 98).toFixed(1)}%;top:${fxRand(3, 96).toFixed(1)}%;font-size:${fxRand(9, 16).toFixed(0)}px;color:#5aa3ea;animation-duration:${fxRand(2.5, 6).toFixed(1)}s;animation-delay:${(-fxRand(0, 6)).toFixed(1)}s">&#10022;</i>`;
      return h;
    },
    banner() {
      let b = scnBunting(["#fff", "#cfe3fa"]);
      for (let i = 0; i < 6; i++) b += SBX("bsway", SCN.flagSaltire, `left:${(8 + i * 17).toFixed(0)}%;bottom:14px;--w:30;animation-duration:${(2.6 + (i % 3) * .5).toFixed(1)}s;animation-delay:${(-i * .6).toFixed(1)}s`) + `<span class="bgrd" style="left:calc(${(8 + i * 17).toFixed(0)}% - 1px);width:2px;height:30px;right:auto;background:#cfe3fa;opacity:.8"></span>`;
      for (let i = 0; i < 10; i++) b += SBX("bsway", SCN.thistle, `left:${(4 + i * 10).toFixed(0)}%;bottom:2px;--w:${(14 + (i % 3) * 3)};animation-delay:${(-i * .5).toFixed(1)}s`);
      for (let i = 0; i < 12; i++) b += SBX("brise", SCN.fuzz, `left:${fxRand(2, 97).toFixed(0)}%;--w:${fxRand(8, 14).toFixed(0)};animation-duration:${fxRand(4, 8).toFixed(1)}s;animation-delay:${(-fxRand(0, 8)).toFixed(1)}s`);
      return b;
    },
  },
});

/* =====================================================================
   Specialty themes: Emergency Hospital Care, Surgical Care, Intensive
   Care, Elderly Medicine, Paediatrics. Generic drawn artwork only.
   ===================================================================== */
Object.assign(SCN, {
  plus: (c) => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7,1H13V7H19V13H13V19H7V13H1V7H7Z" fill="${c}"/></svg>`,
  ambulance: `<svg viewBox="0 0 100 48" aria-hidden="true"><path d="M3,36 V16 Q3,10 9,10 H60 V36Z" fill="#ffd100" stroke="#c9a400" stroke-width="1.2"/><path d="M60,16 H80 Q88,16 92,26 L97,30 Q99,32 99,36 H60Z" fill="#ffd100" stroke="#c9a400" stroke-width="1.2"/><path d="M66,19 H79 Q84,19 87,26 H66Z" fill="#cfe6f5" stroke="#7aa6c8" stroke-width=".8"/><rect x="3" y="24" width="6" height="4" fill="#1b8a3c"/><rect x="3" y="28" width="6" height="4" fill="#ffd100"/><rect x="9" y="28" width="6" height="4" fill="#1b8a3c"/><rect x="9" y="24" width="6" height="4" fill="#ffd100"/><rect x="15" y="24" width="6" height="4" fill="#1b8a3c"/><rect x="15" y="28" width="6" height="4" fill="#ffd100"/><rect x="21" y="28" width="6" height="4" fill="#1b8a3c"/><rect x="21" y="24" width="6" height="4" fill="#ffd100"/><rect x="27" y="24" width="6" height="4" fill="#1b8a3c"/><rect x="27" y="28" width="6" height="4" fill="#ffd100"/><rect x="33" y="28" width="6" height="4" fill="#1b8a3c"/><rect x="33" y="24" width="6" height="4" fill="#ffd100"/><rect x="39" y="24" width="6" height="4" fill="#1b8a3c"/><rect x="39" y="28" width="6" height="4" fill="#ffd100"/><rect x="45" y="28" width="6" height="4" fill="#1b8a3c"/><rect x="45" y="24" width="6" height="4" fill="#ffd100"/><rect x="51" y="24" width="6" height="4" fill="#1b8a3c"/><rect x="51" y="28" width="6" height="4" fill="#ffd100"/><rect x="3" y="32" width="96" height="3" fill="#1b8a3c"/><circle cx="31" cy="17" r="6.5" fill="#fff"/><path d="M31,12 V22 M26,17 H36" stroke="#1f5fa8" stroke-width="3" stroke-linecap="round"/><rect x="34" y="5" width="14" height="5" rx="2" fill="#2a6fb8"/><circle cx="22" cy="38" r="7" fill="#2c2c34"/><circle cx="22" cy="38" r="3" fill="#cfd5dc"/><circle cx="80" cy="38" r="7" fill="#2c2c34"/><circle cx="80" cy="38" r="3" fill="#cfd5dc"/></svg>`,
  siren: (c) => `<svg viewBox="0 0 18 14" aria-hidden="true"><path d="M2,13 A7,11 0 0 1 16,13Z" fill="${c}"/><rect x="0" y="11" width="18" height="3" rx="1" fill="#444"/></svg>`,
  lamp: `<svg viewBox="0 0 60 56" aria-hidden="true"><path d="M30,0 V14" stroke="#9fb0bb" stroke-width="3"/><circle cx="30" cy="34" r="21" fill="#eef3f6" stroke="#9fb0bb" stroke-width="1.6"/><circle cx="30" cy="34" r="13" fill="#fff8d6" stroke="#e3d58b"/><g fill="#fff3a8" stroke="#e3d58b" stroke-width=".6">${[0, 60, 120, 180, 240, 300].map(a => `<circle cx="${(30 + 8 * Math.cos(a * Math.PI / 180)).toFixed(1)}" cy="${(34 + 8 * Math.sin(a * Math.PI / 180)).toFixed(1)}" r="2.6"/>`).join("")}<circle cx="30" cy="34" r="3.2"/></g></svg>`,
  scissors: `<svg viewBox="0 0 30 42" aria-hidden="true"><path d="M11,28 L22,2 M19,28 L8,2" stroke="#d3dce3" stroke-width="3" stroke-linecap="round"/><circle cx="8" cy="34" r="5" fill="none" stroke="#9fb0bb" stroke-width="2.4"/><circle cx="22" cy="34" r="5" fill="none" stroke="#9fb0bb" stroke-width="2.4"/></svg>`,
  scalpel: `<svg viewBox="0 0 16 46" aria-hidden="true"><path d="M6,44 V18 H10 V44Z" fill="#8fa3b0" stroke="#6f8492" stroke-width=".8"/><path d="M6,18 Q8,10 8,1 Q8,10 10,18Z" fill="#e8eef2" stroke="#9fb0bb" stroke-width=".8"/></svg>`,
  monitor: `<svg viewBox="0 0 54 44" aria-hidden="true"><rect x="2" y="2" width="50" height="32" rx="3" fill="#0b1a24" stroke="#9fb0bb" stroke-width="2"/><path d="M6,20 H16 L19,12 L23,28 L26,20 H34 L37,15 L40,22 H48" stroke="#39e08d" stroke-width="1.6" fill="none" stroke-linejoin="round"/><text x="8" y="10" font-size="6" fill="#ffd43b" font-family="Arial,sans-serif">72</text><text x="40" y="10" font-size="6" fill="#7fd0ff" font-family="Arial,sans-serif">98%</text><rect x="22" y="34" width="10" height="5" fill="#9fb0bb"/><rect x="14" y="39" width="26" height="3" rx="1.5" fill="#9fb0bb"/></svg>`,
  dropBag: `<svg viewBox="0 0 26 56" aria-hidden="true"><path d="M13,0 V6" stroke="#9fb0bb" stroke-width="2"/><path d="M4,6 H22 V30 Q13,40 4,30Z" fill="rgba(170,215,255,.45)" stroke="#9bc4e6" stroke-width="1.4"/><path d="M4,22 Q13,26 22,22 V30 Q13,40 4,30Z" fill="rgba(110,180,240,.55)"/><path d="M13,38 V44" stroke="#9bc4e6" stroke-width="1.6"/></svg>`,
  drop: `<svg viewBox="0 0 10 16" aria-hidden="true"><path d="M5,0 Q10,7 10,10.5 A5,5 0 1 1 0,10.5 Q0,7 5,0Z" fill="#7fd0ff"/></svg>`,
  teacup: `<svg viewBox="0 0 48 44" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"><path class="steam" d="M16,14 q-4,-4 0,-8 q4,-4 0,-8"/><path class="steam" style="animation-delay:-1s" d="M24,14 q-4,-4 0,-8 q4,-4 0,-8"/><path class="steam" style="animation-delay:-2s" d="M32,14 q-4,-4 0,-8 q4,-4 0,-8"/></g><path d="M8,18 H40 Q40,36 24,36 Q8,36 8,18Z" fill="#fff" stroke="#d9c8e0" stroke-width="1.4"/><path d="M40,21 Q48,21 46,28 Q44,33 38,32" fill="none" stroke="#d9c8e0" stroke-width="2.4"/><ellipse cx="24" cy="39" rx="19" ry="3.5" fill="#f3e9f6" stroke="#d9c8e0"/><path d="M14,24 q3,-3 6,0 M26,28 q3,-3 6,0" stroke="#e58aab" stroke-width="1.6" fill="none"/></svg>`,
  clock: `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#fffaf0" stroke="#8a6d4b" stroke-width="2.4"/>${[0, 90, 180, 270].map(a => `<line x1="20" y1="4.5" x2="20" y2="8" stroke="#8a6d4b" stroke-width="1.6" transform="rotate(${a} 20 20)"/>`).join("")}<line class="hh" x1="20" y1="20" x2="20" y2="11" stroke="#5b4636" stroke-width="2.4" stroke-linecap="round"/><line class="hm" x1="20" y1="20" x2="20" y2="7" stroke="#5b4636" stroke-width="1.6" stroke-linecap="round"/><circle cx="20" cy="20" r="1.8" fill="#5b4636"/></svg>`,
  glasses: `<svg viewBox="0 0 54 24" aria-hidden="true"><g fill="rgba(200,230,255,.35)" stroke="#6b4f7a" stroke-width="2.2"><circle cx="14" cy="13" r="9.5"/><circle cx="40" cy="13" r="9.5"/></g><path d="M23.5,12 Q27,8 30.5,12" stroke="#6b4f7a" stroke-width="2.2" fill="none"/><path d="M4.5,12 L1,6 M49.5,12 L53,6" stroke="#6b4f7a" stroke-width="2.2" stroke-linecap="round"/></svg>`,
  wool: (c) => `<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="14" cy="16" r="12" fill="${c}"/><path d="M5,10 Q14,16 23,8 M3,17 Q14,23 25,15 M6,24 Q15,20 22,24" stroke="rgba(255,255,255,.55)" stroke-width="1.4" fill="none"/><path d="M24,26 Q30,28 29,22" stroke="${c}" stroke-width="2" fill="none"/></svg>`,
  plant: `<svg viewBox="0 0 30 40" aria-hidden="true"><path d="M15,24 Q4,20 5,8 Q14,10 15,22 M15,24 Q26,20 25,6 Q16,9 15,22 M15,24 V14" fill="#4fb860" stroke="#3f9a4d" stroke-width="1"/><path d="M7,26 H23 L21,38 H9Z" fill="#c9784a" stroke="#a65e36"/></svg>`,
  teddy: `<svg viewBox="0 0 46 52" aria-hidden="true"><g fill="#c68a52" stroke="#a06a38" stroke-width="1.2"><circle cx="9" cy="8" r="6"/><circle cx="37" cy="8" r="6"/><ellipse cx="23" cy="36" rx="14" ry="13"/><circle cx="23" cy="18" r="13"/><ellipse cx="8" cy="34" rx="5" ry="8" transform="rotate(20 8 34)"/><ellipse cx="38" cy="34" rx="5" ry="8" transform="rotate(-20 38 34)"/><ellipse cx="14" cy="48" rx="6" ry="4"/><ellipse cx="32" cy="48" rx="6" ry="4"/></g><circle cx="9" cy="8" r="3" fill="#e9b98a"/><circle cx="37" cy="8" r="3" fill="#e9b98a"/><ellipse cx="23" cy="36" rx="8" ry="8" fill="#e9b98a"/><ellipse cx="23" cy="22" rx="6" ry="4.5" fill="#e9b98a"/><circle cx="18" cy="15" r="1.8" fill="#3b2a1a"/><circle cx="28" cy="15" r="1.8" fill="#3b2a1a"/><ellipse cx="23" cy="20" rx="2.4" ry="1.7" fill="#3b2a1a"/><path d="M23,22 Q20,25 17.5,23 M23,22 Q26,25 28.5,23" stroke="#3b2a1a" stroke-width="1" fill="none"/><path d="M16,29 L23,32 L30,29 L30,35 L23,32 L16,35Z" fill="#d4202c"/></svg>`,
  balloon: (c) => `<svg viewBox="0 0 26 50" aria-hidden="true"><ellipse cx="13" cy="15" rx="11" ry="14" fill="${c}"/><ellipse cx="9" cy="9" rx="3" ry="5" fill="#fff" opacity=".4"/><path d="M11,29 L15,29 L13,32Z" fill="${c}"/><path d="M13,32 Q9,38 14,43 Q18,47 12,50" stroke="#8a8a96" stroke-width="1" fill="none"/></svg>`,
  block: (c, l) => `<svg viewBox="0 0 30 30" aria-hidden="true"><rect x="2" y="2" width="26" height="26" rx="3.5" fill="${c}" stroke="rgba(0,0,0,.2)" stroke-width="1"/><text x="15" y="22.5" text-anchor="middle" font-size="19" font-weight="700" fill="#fff" font-family="Arial,sans-serif">${l}</text></svg>`,
  star: (c) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12,1.5 L15,9 L23,9.6 L17,14.8 L19,22.5 L12,18.3 L5,22.5 L7,14.8 L1,9.6 L9,9Z" fill="${c}" stroke="rgba(0,0,0,.15)" stroke-width=".7" stroke-linejoin="round"/></svg>`,
});
function scnEcg(color, op, cls, style, kind) {
  let d = "M0,20 ";
  if (kind === "pleth") { for (let x = 0; x <= 2400; x += 8) d += `L${x},${(30 - 22 * Math.pow(Math.max(0, Math.sin(x / 160 * Math.PI)), 3) - 3 * Math.sin(x / 80 * Math.PI)).toFixed(1)} `; }
  else if (kind === "wave") { for (let x = 0; x <= 2400; x += 8) d += `L${x},${(20 + 11 * Math.sin(x / 90 * Math.PI) * Math.sin(x / 700)).toFixed(1)} `; }
  else for (let b = 0; b < 12; b++) { const o = b * 200; d += `L${o + 60},20 L${o + 70},16 L${o + 80},20 L${o + 95},20 L${o + 100},26 L${o + 108},2 L${o + 118},37 L${o + 124},20 L${o + 150},20 L${o + 160},13 L${o + 175},20 L${o + 200},20 `; }
  return `<svg class="scn-wave ${cls}" style="${style || ""}" viewBox="0 0 2400 40" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke" opacity="${op}"/></svg>`;
}
const scnNum = (txt, col, left, top, size) => `<span class="bnum" style="left:${left};top:${top}px;color:${col};font-size:${size || 11}px">${txt}</span>`;

Object.assign(THEME_SCENES, {
  emergency: {
    // Calm and uncluttered: a few faint crosses, a quiet heartbeat line and a
    // slow UK-style (yellow, green Battenburg) ambulance. No flashing lights.
    layer() {
      let h = ""; const c = ["#c9d3dd", "#ffe27a", "#a9d8bd"];
      for (let i = 0; i < 6; i++) h += `<i class="rise" style="--dx:${fxRand(-30, 30).toFixed(0)}px;left:${fxRand(4, 95).toFixed(1)}%;width:${fxRand(12, 20).toFixed(0)}px;opacity:.16;animation-duration:${fxRand(90, 140).toFixed(0)}s;animation-delay:${(-fxRand(0, 140)).toFixed(0)}s">${SCN.plus(pick(c, i))}</i>`;
      return h;
    },
    banner() {
      let b = scnEcg("#cfe3f2", .3, "wvA", "height:22px;bottom:0;animation-duration:30s");
      b += SBX("bcross", SCN.ambulance, "left:0;bottom:6px;--w:80;--still:40%;animation-duration:75s");
      return b;
    },
  },
  surgical: {
    layer() {
      let h = "";
      for (let i = 0; i < 16; i++) h += `<i class="rise" style="--dx:${fxRand(-40, 40).toFixed(0)}px;left:${fxRand(2, 97).toFixed(1)}%;width:${fxRand(8, 20).toFixed(0)}px;opacity:.5;animation-duration:${fxRand(22, 45).toFixed(0)}s;animation-delay:${(-fxRand(0, 45)).toFixed(0)}s"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="5" fill="rgba(255,255,255,.4)" stroke="#5fd3c6"/><circle cx="4" cy="4" r="1.2" fill="#fff"/></svg></i>`;
      for (let i = 0; i < 10; i++) h += `<i class="sp" style="left:${fxRand(1, 98).toFixed(1)}%;top:${fxRand(3, 96).toFixed(1)}%;font-size:${fxRand(9, 16).toFixed(0)}px;color:#5fd3c6;animation-duration:${fxRand(2.5, 6).toFixed(1)}s;animation-delay:${(-fxRand(0, 6)).toFixed(1)}s">&#10022;</i>`;
      return h;
    },
    banner() {
      let b = scnEcg("#baf5e6", .85, "wvA", "height:20px;bottom:0;animation-duration:8s");
      b += SBX("bswing", SCN.lamp, "left:14%;top:-4px;--w:54") + SBX("bswing b2", SCN.lamp, "left:74%;top:-4px;--w:54");
      b += SBX("", SCN.monitor, "left:44%;bottom:6px;--w:50");
      b += SBX("bsway", SCN.scissors, "left:30%;bottom:6px;--w:20;animation-delay:-1s") + SBX("bsway", SCN.scalpel, "left:34%;bottom:6px;--w:11;animation-delay:-2s");
      b += SBX("bsway", SCN.scalpel, "left:60%;bottom:6px;--w:11") + SBX("bsway", SCN.scissors, "left:63%;bottom:6px;--w:20;animation-delay:-1.5s");
      for (let i = 0; i < 9; i++) b += `<i class="bubble" style="left:${fxRand(3, 96).toFixed(0)}%;animation-duration:${fxRand(3, 6).toFixed(1)}s;animation-delay:${(-fxRand(0, 6)).toFixed(1)}s;border-color:rgba(255,255,255,.7)"></i>`;
      return b;
    },
  },
  intensive: {
    // Critical Care: bright, colourful monitors, ventilator, syringe pump and drip (sprite names prefixed "cc").
    layer() {
      let h = ""; const t = ["72", "98%", "120/80", "36.8", "16", "SpO2", "HR 68", "BP", "EtCO2 4.8", "MAP 84", "FiO2 40%", "PEEP 5"], c = ["#00a86b", "#0a84ff", "#ff7a00", "#e0245e", "#8b3dff"];
      for (let i = 0; i < 20; i++) h += `<i class="rise" style="--dx:${fxRand(-30, 30).toFixed(0)}px;left:${fxRand(2, 96).toFixed(1)}%;font-size:${fxRand(12, 22).toFixed(0)}px;color:${pick(c, i)};opacity:.3;font-family:ui-monospace,Menlo,monospace;font-weight:700;animation-duration:${fxRand(60, 110).toFixed(0)}s;animation-delay:${(-fxRand(0, 110)).toFixed(0)}s;text-shadow:none">${pick(t, i)}</i>`;
      for (let i = 0; i < 8; i++) h += `<i class="rise" style="--dx:${fxRand(-40, 40).toFixed(0)}px;left:${fxRand(2, 96).toFixed(1)}%;width:${fxRand(14, 24).toFixed(0)}px;opacity:.35;animation-duration:${fxRand(50, 90).toFixed(0)}s;animation-delay:${(-fxRand(0, 90)).toFixed(0)}s">${SCN.heart(pick(["#ff3d71", "#ff7a00", "#0a84ff"], i))}</i>`;
      for (let i = 0; i < 4; i++) h += `<i class="rise" style="--dx:${fxRand(-40, 40).toFixed(0)}px;left:${fxRand(4, 92).toFixed(1)}%;width:${i % 2 ? 40 : 54}px;opacity:.22;animation-duration:${fxRand(70, 110).toFixed(0)}s;animation-delay:${(-fxRand(0, 100)).toFixed(0)}s">${i % 2 ? SCN.ccprisma : SCN.ccdraeger}</i>`;
      return h;
    },
    banner() {
      let b = scnEcg("#7dff5a", 1, "wvA", "height:18px;bottom:36px;animation-duration:15s");
      b += scnEcg("#ffee33", .95, "wvB", "height:16px;bottom:19px;animation-duration:22s;animation-direction:normal", "pleth");
      b += scnEcg("#ff7ad1", .95, "wvA", "height:14px;bottom:3px;animation-duration:32s", "wave");
      b += scnNum("HR 72", "#7dff5a", "3%", 4, 12) + scnNum("SpO2 98%", "#ffffff", "13%", 4, 11) + scnNum("120/80", "#ffee33", "26%", 4, 11);
      b += SBX("", SCN.ccdraeger, "left:36%;bottom:2px;--w:60") + SBX("", SCN.ccprisma, "left:50%;bottom:2px;--w:46") + SBX("", SCN.ccpump, "left:64%;bottom:4px;--w:34");
      b += SBX("bbob", SCN.heart("#ff3d71"), "left:74%;top:6px;--w:20;animation-duration:1.2s");
      b += `<span class="bpulse" style="left:94%;top:8px"></span>`;
      b += SBX("", SCN.dropBag, "left:84%;top:2px;--w:20");
      b += `<span class="bdrip" style="left:calc(84% + 9px);top:34px"></span>`;
      return b;
    },
  },
  elderly: {
    layer() {
      let h = "";
      for (let i = 0; i < 12; i++) h += `<i class="rise" style="--dx:${fxRand(-60, 60).toFixed(0)}px;left:${fxRand(2, 97).toFixed(1)}%;width:${fxRand(12, 22).toFixed(0)}px;opacity:.4;animation-duration:${fxRand(40, 75).toFixed(0)}s;animation-delay:${(-fxRand(0, 75)).toFixed(0)}s">${SCN.heart(pick(["#e58aab", "#c9a7dc", "#f2c0d0"], i))}</i>`;
      for (let i = 0; i < 12; i++) h += scnFall("fall", SCN.petal(pick(["#f2c0d0", "#e8d5f0", "#fff3e0"], i)), fxRand(9, 15).toFixed(0), i, [16, 28], [20, 50]);
      return h;
    },
    banner() {
      let b = `<span class="bgrd" style="background:#9c7b5c;height:7px"></span>`;
      b += SBX("", SCN.teacup, "left:6%;bottom:6px;--w:46") + SBX("", SCN.clock, "left:24%;bottom:8px;--w:40");
      b += SBX("bbob", SCN.glasses, "left:40%;bottom:8px;--w:54;animation-duration:6s");
      b += SBX("", SCN.wool("#e58aab"), "left:56%;bottom:6px;--w:28") + SBX("", SCN.wool("#9a86c4"), "left:61%;bottom:6px;--w:24");
      b += SBX("bsway", SCN.plant, "left:72%;bottom:6px;--w:30") + SBX("bsway", SCN.plant, "left:90%;bottom:6px;--w:26;animation-delay:-1.2s");
      b += SBX("", SCN.teacup, "left:80%;bottom:6px;--w:42");
      for (let i = 0; i < 8; i++) b += SBX("brise", SCN.heart(pick(["#e58aab", "#c9a7dc", "#f2c0d0"], i)), `left:${fxRand(3, 95).toFixed(0)}%;--w:${fxRand(9, 16).toFixed(0)};animation-duration:${fxRand(5, 9).toFixed(1)}s;animation-delay:${(-fxRand(0, 9)).toFixed(1)}s`);
      return b;
    },
  },
  paeds: {
    layer() {
      let h = ""; const bc = ["#ff5a5f", "#ffd23f", "#3b9de0", "#4cc97a", "#c27ee0", "#ff9a3c"];
      for (let i = 0; i < 10; i++) h += `<i class="rise" style="--dx:${fxRand(-70, 70).toFixed(0)}px;left:${fxRand(2, 96).toFixed(1)}%;width:${fxRand(20, 34).toFixed(0)}px;opacity:.55;animation-duration:${fxRand(30, 60).toFixed(0)}s;animation-delay:${(-fxRand(0, 60)).toFixed(0)}s">${SCN.balloon(pick(bc, i))}</i>`;
      for (let i = 0; i < 14; i++) h += scnFall("fall", SCN.star(pick(bc, i)), fxRand(10, 18).toFixed(0), i, [14, 26], [20, 60]);
      return h;
    },
    banner() {
      const bc = ["#ff5a5f", "#ffd23f", "#3b9de0", "#4cc97a", "#c27ee0", "#ff9a3c"];
      let b = `<span class="bgrd" style="background:#5fc46f;height:8px"></span>`;
      b += SBX("", SCN.rainbow, "left:22%;bottom:6px;--w:130;opacity:.95");
      for (let i = 0; i < 2; i++) b += SBX("bcross", SCN.cloud, `left:0;top:${4 + i * 12}px;--w:${60 - i * 14};--still:${25 + i * 40}%;animation-duration:${(50 + i * 20)}s;animation-delay:${(-i * 20)}s`);
      b += SBX("", SCN.block("#ff5a5f", "A"), "left:56%;bottom:6px;--w:26") + SBX("", SCN.block("#3b9de0", "B"), "left:59.5%;bottom:6px;--w:26") + SBX("", SCN.block("#ffb400", "C"), "left:57.7%;bottom:30px;--w:26");
      b += SBX("bbob", SCN.teddy, "left:72%;bottom:6px;--w:38;animation-duration:3.2s");
      for (let i = 0; i < 7; i++) b += SBX("bbob", SCN.balloon(pick(bc, i)), `left:${(4 + i * 6.5).toFixed(0)}%;top:${(-2 + (i % 3) * 3)}px;--w:18;animation-duration:${(3.5 + (i % 4) * .6).toFixed(1)}s;animation-delay:${(-i * .5).toFixed(1)}s`);
      for (let i = 0; i < 6; i++) b += SBX("bbob", SCN.balloon(pick(bc, i + 2)), `left:${(84 + i * 2.6).toFixed(0)}%;top:${(-2 + (i % 3) * 3)}px;--w:16;animation-duration:${(3.5 + (i % 4) * .6).toFixed(1)}s;animation-delay:${(-i * .5).toFixed(1)}s`);
      for (let i = 0; i < 10; i++) b += `<i class="bsp" style="left:${fxRand(2, 97).toFixed(0)}%;top:${fxRand(8, 60).toFixed(0)}%;font-size:${fxRand(8, 14).toFixed(0)}px;color:${pick(["#ffd23f", "#fff", "#ff9a3c"], i)};animation-duration:${fxRand(1.8, 4).toFixed(1)}s;animation-delay:${(-fxRand(0, 4)).toFixed(1)}s">&#10022;</i>`;
      return b;
    },
  },
});

/* =====================================================================
   Specialty themes (2): Cardiology, Endocrine, Respiratory.
   Generic drawn artwork only.
   ===================================================================== */
Object.assign(SCN, {
  heartAnat: `<svg viewBox="0 0 48 52" aria-hidden="true"><path d="M17,10 Q14,0 22,1 L24,10Z" fill="#3b82c4" stroke="#245a8e" stroke-width="1"/><path d="M26,10 Q26,0 36,2 Q40,4 36,10Z" fill="#d4202c" stroke="#8a1018" stroke-width="1"/><path d="M24,48 C6,36 2,24 6,16 C10,9 20,10 24,18 C28,10 38,9 42,16 C46,24 42,36 24,48Z" fill="#e0344a" stroke="#a01428" stroke-width="1.4"/><path d="M12,18 Q10,26 16,34" stroke="#ff9aa8" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".7"/><path d="M24,18 Q22,28 28,40" stroke="#a01428" stroke-width="1.6" fill="none" opacity=".6"/></svg>`,
  bloodcell: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#d4202c" stroke="#9c1220" stroke-width="1"/><ellipse cx="12" cy="12" rx="5" ry="3.6" fill="#a8101f" opacity=".7"/></svg>`,
  stetho: `<svg viewBox="0 0 44 56" aria-hidden="true"><path d="M8,2 V14 Q8,26 22,26 Q36,26 36,14 V2" stroke="#5b6b78" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="8" cy="3" r="3" fill="#8fa3b0"/><circle cx="36" cy="3" r="3" fill="#8fa3b0"/><path d="M22,26 V38" stroke="#5b6b78" stroke-width="3"/><circle cx="22" cy="46" r="8" fill="#c9d3da" stroke="#5b6b78" stroke-width="2.4"/><circle cx="22" cy="46" r="4" fill="#8fa3b0"/></svg>`,
  lungs: `<svg viewBox="0 0 70 60" aria-hidden="true"><path d="M35,4 V26" stroke="#e8a0ac" stroke-width="4" stroke-linecap="round"/><path d="M35,24 Q26,28 20,34 M35,24 Q44,28 50,34" stroke="#e8a0ac" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M30,16 C20,12 10,22 8,38 C6,52 12,58 20,57 C28,56 31,50 31,40Z" fill="#f4a3b4" stroke="#d9778c" stroke-width="1.6"/><path d="M40,16 C50,12 60,22 62,38 C64,52 58,58 50,57 C42,56 39,50 39,40Z" fill="#f4a3b4" stroke="#d9778c" stroke-width="1.6"/><path d="M20,36 Q18,46 22,52 M50,36 Q52,46 48,52" stroke="#fff" stroke-width="2" fill="none" opacity=".45" stroke-linecap="round"/></svg>`,
  inhaler: `<svg viewBox="0 0 40 46" aria-hidden="true"><rect x="12" y="2" width="14" height="22" rx="3" fill="#8fa3b0" stroke="#5b6b78" stroke-width="1.2"/><path d="M8,22 H30 V34 Q30,42 22,42 H8 Q4,42 4,36 V26 Q4,22 8,22Z" fill="#3b9de0" stroke="#1f6aa8" stroke-width="1.4"/><rect x="4" y="34" width="16" height="9" rx="2" fill="#2c8ad0" stroke="#1f6aa8"/><circle cx="26" cy="30" r="2.4" fill="#fff" opacity=".7"/></svg>`,
  wind: `<svg viewBox="0 0 80 26" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M2,9 H52 C64,9 66,0 59,0 C55,0 54,5 57,6"/><path d="M10,18 H66 C77,18 79,10 73,10 C69,10 68,14 71,15"/><path d="M4,24 H36"/></g></svg>`,
  hex: (c) => `<svg viewBox="0 0 30 30" aria-hidden="true"><polygon points="15,2 26,8.5 26,21.5 15,28 4,21.5 4,8.5" fill="none" stroke="${c}" stroke-width="2"/><circle cx="15" cy="2" r="2.4" fill="${c}"/><circle cx="26" cy="21.5" r="2.4" fill="${c}"/><circle cx="4" cy="21.5" r="2.4" fill="${c}"/><path d="M15,15 V9 M15,15 L21,18.5 M15,15 L9,18.5" stroke="${c}" stroke-width="1.4"/></svg>`,
  molecule: (c) => `<svg viewBox="0 0 34 24" aria-hidden="true"><path d="M5,12 L15,5 L25,12 L15,19Z M25,12 L31,6" stroke="${c}" stroke-width="1.8" fill="none"/><circle cx="5" cy="12" r="3.6" fill="${c}"/><circle cx="15" cy="5" r="3" fill="${c}" opacity=".8"/><circle cx="25" cy="12" r="3.6" fill="${c}"/><circle cx="15" cy="19" r="3" fill="${c}" opacity=".8"/><circle cx="31" cy="6" r="2.6" fill="${c}"/></svg>`,
  thyroid: `<svg viewBox="0 0 60 44" aria-hidden="true"><path d="M30,0 V44" stroke="#d9c2e8" stroke-width="7" stroke-linecap="round" opacity=".8"/><path d="M27,18 C12,2 2,14 6,30 C9,42 22,40 27,28Z" fill="#b070d0" stroke="#7d3fa6" stroke-width="1.4"/><path d="M33,18 C48,2 58,14 54,30 C51,42 38,40 33,28Z" fill="#b070d0" stroke="#7d3fa6" stroke-width="1.4"/><path d="M26,20 H34 V25 H26Z" fill="#a05cc2"/><path d="M12,16 Q8,24 12,32" stroke="#e8c8f5" stroke-width="2" fill="none" stroke-linecap="round" opacity=".7"/></svg>`,
  glucometer: `<svg viewBox="0 0 34 54" aria-hidden="true"><rect x="2" y="2" width="30" height="50" rx="7" fill="#2f4f7a" stroke="#1d3558" stroke-width="1.4"/><rect x="6" y="6" width="22" height="16" rx="3" fill="#b8f0d8"/><text x="17" y="19" text-anchor="middle" font-size="11" font-weight="700" fill="#14573a" font-family="Arial,sans-serif">5.6</text><circle cx="17" cy="34" r="6" fill="#5aa0e0" stroke="#1d3558"/><rect x="12" y="44" width="10" height="3" rx="1.5" fill="#8fb0d6"/></svg>`,
  pen: `<svg viewBox="0 0 70 18" aria-hidden="true"><rect x="2" y="3" width="50" height="12" rx="3" fill="#e8eef5" stroke="#9fb0bb" stroke-width="1.2"/><rect x="2" y="3" width="18" height="12" rx="3" fill="#3b9de0"/><rect x="24" y="6" width="14" height="6" rx="1" fill="#fff" stroke="#9fb0bb" stroke-width=".8"/><text x="31" y="11" text-anchor="middle" font-size="5.5" font-weight="700" fill="#2b4a6b" font-family="Arial,sans-serif">10</text><path d="M52,8 H66" stroke="#8fa3b0" stroke-width="1.6"/><path d="M66,8 H69" stroke="#5b6b78" stroke-width="1"/><rect x="50" y="5" width="4" height="8" fill="#9fb0bb"/></svg>`,
});

Object.assign(THEME_SCENES, {
  cardiology: {
    layer() {
      let h = "";
      for (let i = 0; i < 12; i++) h += `<i class="rise" style="--dx:${fxRand(-50, 50).toFixed(0)}px;left:${fxRand(2, 97).toFixed(1)}%;width:${fxRand(14, 24).toFixed(0)}px;opacity:.32;animation-duration:${fxRand(40, 75).toFixed(0)}s;animation-delay:${(-fxRand(0, 75)).toFixed(0)}s">${SCN.bloodcell}</i>`;
      for (let i = 0; i < 10; i++) h += `<i class="rise" style="--dx:${fxRand(-70, 70).toFixed(0)}px;left:${fxRand(2, 97).toFixed(1)}%;width:${fxRand(14, 26).toFixed(0)}px;opacity:.4;animation-duration:${fxRand(40, 80).toFixed(0)}s;animation-delay:${(-fxRand(0, 80)).toFixed(0)}s">${SCN.heart(pick(["#e0425f", "#f0728a", "#c2185b"], i))}</i>`;
      return h;
    },
    banner() {
      let b = scnEcg("#fff", .9, "wvA", "height:22px;bottom:0;animation-duration:12s");
      b += SBX("bheart", SCN.heartAnat, "left:10%;top:4px;--w:44") + SBX("bheart", SCN.heartAnat, "left:86%;top:4px;--w:44;animation-delay:-.4s");
      b += SBX("bsway", SCN.stetho, "left:30%;top:2px;--w:34") + SBX("bsway", SCN.stetho, "left:66%;top:2px;--w:34;animation-delay:-1.5s");
      b += scnNum("72 bpm", "#fff", "46%", 8, 14);
      for (let i = 0; i < 9; i++) b += SBX("brise", SCN.heart(pick(["#fff", "#ffd1d9", "#ffb3c1"], i)), `left:${fxRand(8, 92).toFixed(0)}%;--w:${fxRand(9, 15).toFixed(0)};animation-duration:${fxRand(6, 11).toFixed(1)}s;animation-delay:${(-fxRand(0, 11)).toFixed(1)}s`);
      return b;
    },
  },
  endocrine: {
    layer() {
      let h = ""; const c = ["#7d3fa6", "#1fa39a", "#d99a1f", "#e0709a"];
      for (let i = 0; i < 12; i++) h += `<i class="rise" style="--dx:${fxRand(-50, 50).toFixed(0)}px;left:${fxRand(2, 97).toFixed(1)}%;width:${fxRand(16, 30).toFixed(0)}px;opacity:.35;animation-duration:${fxRand(40, 80).toFixed(0)}s;animation-delay:${(-fxRand(0, 80)).toFixed(0)}s">${i % 2 ? SCN.hex(pick(c, i)) : SCN.molecule(pick(c, i))}</i>`;
      return h;
    },
    banner() {
      let b = `<span class="bgrd" style="background:#7d3fa6;height:6px"></span>`;
      b += SBX("bbreath", SCN.thyroid, "left:8%;bottom:8px;--w:56");
      b += SBX("", SCN.glucometer, "left:28%;bottom:6px;--w:26") + SBX("bbob", SCN.pen, "left:38%;bottom:12px;--w:66;animation-duration:5s");
      b += SBX("bbob", SCN.hex("#7d3fa6"), "left:60%;top:6px;--w:32;animation-duration:5.5s") + SBX("bbob", SCN.molecule("#1fa39a"), "left:70%;top:20px;--w:38;animation-duration:6.5s") + SBX("bbob", SCN.hex("#d99a1f"), "left:82%;top:8px;--w:28;animation-duration:4.8s");
      b += scnNum("5.6 mmol/L", "#14573a", "52%", 38, 11);
      return b;
    },
  },
  respiratory: {
    layer() {
      let h = "";
      for (let i = 0; i < 16; i++) h += `<i class="rise" style="--dx:${fxRand(-40, 40).toFixed(0)}px;left:${fxRand(2, 97).toFixed(1)}%;width:${fxRand(8, 22).toFixed(0)}px;opacity:.5;animation-duration:${fxRand(24, 50).toFixed(0)}s;animation-delay:${(-fxRand(0, 50)).toFixed(0)}s"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="5" fill="rgba(255,255,255,.4)" stroke="#6bc3e6"/><circle cx="4" cy="4" r="1.2" fill="#fff"/></svg></i>`;
      for (let i = 0; i < 4; i++) h += `<span class="xing" style="top:${(12 + i * 20)}%;animation-duration:${(46 + i * 14)}s;animation-delay:${(-i * 17)}s;--w:${70 + i * 12};opacity:.45">${SCN.wind.replace('stroke="#fff"', 'stroke="#7fb8dc"')}</span>`;
      return h;
    },
    banner() {
      let b = "";
      for (let i = 0; i < 3; i++) b += SBX("bcross", SCN.wind, `left:0;top:${6 + i * 14}px;--w:${60 - i * 8};--still:${20 + i * 30}%;opacity:.9;animation-duration:${(26 + i * 9)}s;animation-delay:${(-i * 9)}s`);
      b += SBX("bbreath", SCN.lungs, "left:44%;bottom:2px;--w:62");
      b += SBX("bbreath", SCN.lungs, "left:8%;bottom:4px;--w:44;animation-delay:-1.6s") + SBX("bbreath", SCN.lungs, "left:86%;bottom:4px;--w:44;animation-delay:-.8s");
      b += SBX("bbob", SCN.inhaler, "left:28%;bottom:6px;--w:34;animation-duration:5s") + SBX("bbob", SCN.inhaler, "left:68%;bottom:6px;--w:34;animation-duration:6s");
      b += scnNum("SpO2 98%", "#1b6fa8", "56%", 8, 11);
      for (let i = 0; i < 12; i++) b += `<i class="bubble" style="left:${fxRand(3, 96).toFixed(0)}%;animation-duration:${fxRand(3, 6).toFixed(1)}s;animation-delay:${(-fxRand(0, 6)).toFixed(1)}s;border-color:rgba(255,255,255,.8)"></i>`;
      return b;
    },
  },
});

/* =====================================================================
   General themes: Night Sky / Space, Deep Ocean, Botanical Garden,
   Retro 80s, Library / Study, Windows 98. Generic drawn artwork only.
   ===================================================================== */
const scnShelf = (h) => {
  const cols = ["#8b2e2e", "#2f5d8a", "#3f7a52", "#c9a54a", "#5c3a6e", "#a65e36", "#2d4a4f", "#b8453a", "#4a6fa5", "#6b7f3a"];
  let x = 0, out = "", i = 0;
  while (x < 1600) {
    const w = 9 + (i * 7 % 9), ht = 24 + (i * 13 % 17), c = cols[(i * 5 + (i >> 2)) % cols.length];
    out += `<rect x="${x}" y="${44 - 4 - ht}" width="${w}" height="${ht}" fill="${c}" stroke="rgba(0,0,0,.35)" stroke-width=".8"/><rect x="${x + 2}" y="${44 - 4 - ht + 4}" width="${Math.max(2, w - 4)}" height="2" fill="rgba(255,255,255,.35)"/>`;
    x += w + 1; i++;
  }
  return `<svg class="scn" viewBox="0 0 1600 44" preserveAspectRatio="xMidYMax meet" aria-hidden="true" style="height:${h}px">${out}<rect x="0" y="40" width="1600" height="4" fill="#2a170c"/></svg>`;
};
Object.assign(SCN, {
  moon: `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M26,3 A18,18 0 1 0 37,28 A14.5,14.5 0 1 1 26,3Z" fill="#fff3c4"/><circle cx="14" cy="20" r="2.4" fill="#e8dba5"/><circle cx="21" cy="29" r="1.8" fill="#e8dba5"/></svg>`,
  saturn: `<svg viewBox="0 0 76 44" aria-hidden="true"><g transform="rotate(-16 38 22)"><ellipse cx="38" cy="22" rx="34" ry="7" fill="none" stroke="#c9a46a" stroke-width="3" opacity=".7"/><circle cx="38" cy="22" r="14" fill="#d9a05b"/><path d="M26,18 Q38,13 50,19 M25,26 Q38,22 51,28" stroke="#b97d3a" stroke-width="1.6" fill="none"/><path d="M4,22 A34,7 0 0 0 72,22" fill="none" stroke="#e8c98a" stroke-width="3"/></g></svg>`,
  rocket: `<svg viewBox="-14 0 84 30" aria-hidden="true"><path d="M3,10 L-12,15 L3,20Z" fill="#ffb347"/><path d="M12,8 H44 Q62,8 67,15 Q62,22 44,22 H12Z" fill="#f2f4ff" stroke="#b9c0e8"/><path d="M12,8 L2,1 L8,15 L2,29 L12,22Z" fill="#e0425f"/><circle cx="38" cy="15" r="4.2" fill="#5fb2ff" stroke="#3b7fc0"/><path d="M52,9 Q60,15 52,21" stroke="#e0425f" stroke-width="2.4" fill="none"/></svg>`,
  satellite: `<svg viewBox="0 0 50 26" aria-hidden="true"><rect x="19" y="7" width="12" height="12" rx="2" fill="#cfd6ff" stroke="#8ea2ff"/><rect x="2" y="9" width="14" height="8" fill="#4f6bd8" stroke="#8ea2ff"/><rect x="34" y="9" width="14" height="8" fill="#4f6bd8" stroke="#8ea2ff"/><path d="M25,7 V2" stroke="#cfd6ff" stroke-width="1.4"/><circle cx="25" cy="2" r="1.6" fill="#ff8b8b"/></svg>`,
  fish: (c) => `<svg viewBox="0 0 40 22" aria-hidden="true"><g transform="matrix(-1 0 0 1 40 0)"><path d="M2,11 C10,0 26,0 32,11 C26,22 10,22 2,11Z" fill="${c}"/><path d="M30,11 L40,3 V19Z" fill="${c}"/><circle cx="9" cy="9" r="1.9" fill="#fff"/><circle cx="9" cy="9" r=".8" fill="#123"/></g></svg>`,
  jelly: (c) => `<svg viewBox="0 0 30 44" aria-hidden="true"><path d="M3,18 A12,14 0 0 1 27,18Z" fill="${c}" opacity=".85"/><path d="M7,18 Q6,28 9,38 M12,18 Q13,30 11,42 M18,18 Q17,30 19,42 M23,18 Q24,28 21,38" stroke="${c}" stroke-width="1.8" fill="none" opacity=".7"/></svg>`,
  whale: `<svg viewBox="0 0 124 52" aria-hidden="true"><g transform="matrix(-1 0 0 1 124 0)"><path d="M4,26 Q10,6 50,6 Q100,6 112,24 Q116,30 122,20 Q121,40 108,37 Q100,34 96,37 Q60,50 20,41 Q6,37 4,26Z" fill="#3f6f9e"/><path d="M14,34 Q50,46 94,36 Q60,40 14,34Z" fill="#a9c9e4"/><circle cx="16" cy="24" r="2" fill="#0b1f33"/></g></svg>`,
  weed: (c) => `<svg viewBox="0 0 20 50" aria-hidden="true"><path d="M10,50 C2,40 18,32 10,22 C2,12 16,6 10,0" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`,
  flower: (p, c) => `<svg viewBox="0 0 30 42" aria-hidden="true"><path d="M15,42 V18" stroke="#3f8a55" stroke-width="2.5"/><path d="M15,34 Q6,32 5,25 Q12,25 15,32" fill="#4fae68"/>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="15" cy="9" rx="4.6" ry="7" fill="${p}" transform="rotate(${a} 15 15)"/>`).join("")}<circle cx="15" cy="15" r="3.8" fill="${c}"/></svg>`,
  btulip: (c) => `<svg viewBox="0 0 24 44" aria-hidden="true"><path d="M12,44 V20" stroke="#3f8a55" stroke-width="2.6"/><path d="M12,36 Q4,34 3,26 Q10,27 12,34" fill="#4fae68"/><path d="M4,5 Q3,19 12,22 Q21,19 20,5 L15,11 L12,3 L9,11Z" fill="${c}"/></svg>`,
  monstera: `<svg viewBox="0 0 50 50" aria-hidden="true"><path d="M25,48 V30" stroke="#2f6f40" stroke-width="3"/><path d="M25,30 C4,34 0,12 12,4 C18,10 22,6 25,2 C28,6 32,10 38,4 C50,12 46,34 25,30Z" fill="#3f9a58"/><path d="M25,30 V6 M25,24 L12,14 M25,24 L38,14 M25,18 L16,10 M25,18 L34,10" stroke="#2a7a45" stroke-width="1.2" fill="none"/></svg>`,
  fern: `<svg viewBox="0 0 34 52" aria-hidden="true"><path d="M17,52 Q15,26 20,2" stroke="#2f7a45" stroke-width="2" fill="none"/>${Array.from({ length: 9 }, (_, i) => { const y = 8 + i * 4.6, w = 13 - i * 0.9; return `<path d="M${(17 + i * 0.4).toFixed(1)},${y.toFixed(1)} Q${(17 - w).toFixed(1)},${(y - 4).toFixed(1)} ${(17 - w - 2).toFixed(1)},${(y - 1).toFixed(1)} M${(17 + i * 0.4).toFixed(1)},${y.toFixed(1)} Q${(17 + w).toFixed(1)},${(y - 4).toFixed(1)} ${(17 + w + 2).toFixed(1)},${(y - 1).toFixed(1)}" stroke="#3f9a58" stroke-width="2.4" fill="none" stroke-linecap="round"/>`; }).join("")}</svg>`,
  can: `<svg viewBox="0 0 56 40" aria-hidden="true"><path d="M10,12 H34 L36,34 H8Z" fill="#6fb2d8" stroke="#4a8fb8"/><path d="M34,18 L50,6 L53,10 L36,25Z" fill="#6fb2d8" stroke="#4a8fb8"/><path d="M10,17 Q0,15 2,27 Q4,31 9,29" fill="none" stroke="#4a8fb8" stroke-width="3"/><path d="M14,12 Q22,1 30,12" fill="none" stroke="#4a8fb8" stroke-width="3"/></svg>`,
  palm: `<svg viewBox="0 0 56 72" aria-hidden="true"><path d="M28,72 Q31,42 26,20" stroke="#12052a" stroke-width="3.6" fill="none"/><g fill="#12052a"><path d="M26,20 Q8,8 1,22 Q14,14 26,22Z"/><path d="M26,20 Q12,0 4,6 Q16,6 26,19Z"/><path d="M26,20 Q44,6 54,20 Q42,13 26,22Z"/><path d="M26,20 Q40,0 50,6 Q38,6 26,19Z"/><path d="M26,20 Q26,2 30,0 Q30,10 27,20Z"/></g></svg>`,
  sun80: `<svg viewBox="0 0 100 52" aria-hidden="true"><defs><linearGradient id="g80" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe14a"/><stop offset="1" stop-color="#ff2d95"/></linearGradient><mask id="m80"><rect width="100" height="52" fill="#fff"/><rect y="30" width="100" height="2" fill="#000"/><rect y="36" width="100" height="3" fill="#000"/><rect y="42" width="100" height="4" fill="#000"/><rect y="48" width="100" height="4" fill="#000"/></mask></defs><path d="M0,52 A50,50 0 0 1 100,52Z" fill="url(#g80)" mask="url(#m80)"/></svg>`,
  cassette: `<svg viewBox="0 0 50 32" aria-hidden="true"><rect x="1" y="1" width="48" height="30" rx="3" fill="#2a2a3a" stroke="#6be9ff" stroke-width="1.2"/><rect x="6" y="5" width="38" height="12" rx="2" fill="#ff6fd0"/><circle cx="16" cy="11" r="3.6" fill="#2a2a3a"/><circle cx="34" cy="11" r="3.6" fill="#2a2a3a"/><rect x="12" y="21" width="26" height="7" rx="1.5" fill="#12052a"/></svg>`,
  neonTri: (c) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12,3 L22,21 H2Z" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/></svg>`,
  neonDia: (c) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12,2 L22,12 L12,22 L2,12Z" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round"/></svg>`,
  neonCircle: (c) => `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="${c}" stroke-width="2"/></svg>`,
  banker: `<svg viewBox="0 0 40 46" aria-hidden="true"><path d="M8,6 H32 Q36,6 34,16 H6 Q4,6 8,6Z" fill="#2f7a52" stroke="#1d5238"/><rect x="18" y="16" width="4" height="22" fill="#b4832a"/><ellipse cx="20" cy="40" rx="11" ry="4" fill="#b4832a"/></svg>`,
  globe: `<svg viewBox="0 0 40 50" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="#4a86b8" stroke="#2d5f8a"/><path d="M10,14 Q16,10 20,16 Q18,22 12,22Z M24,22 Q30,20 32,26 Q28,32 24,28Z" fill="#7bbf6f"/><path d="M6,8 Q-2,22 8,34" stroke="#b4832a" stroke-width="2" fill="none"/><path d="M20,35 V42 M12,47 H28" stroke="#b4832a" stroke-width="3"/></svg>`,
  owl: `<svg viewBox="0 0 30 36" aria-hidden="true"><ellipse cx="15" cy="22" rx="10" ry="13" fill="#8a5a33"/><circle cx="10" cy="15" r="5.5" fill="#f3e3c3"/><circle cx="20" cy="15" r="5.5" fill="#f3e3c3"/><circle cx="10" cy="15" r="2.4" fill="#222"/><circle cx="20" cy="15" r="2.4" fill="#222"/><path d="M13,18 L15,22 L17,18Z" fill="#e0a030"/><path d="M6,6 L9,11 M24,6 L21,11" stroke="#8a5a33" stroke-width="3"/></svg>`,
  stackBooks: `<svg viewBox="0 0 40 30" aria-hidden="true"><rect x="2" y="20" width="34" height="8" rx="1.5" fill="#8b2e2e" stroke="rgba(0,0,0,.3)"/><rect x="5" y="12" width="30" height="8" rx="1.5" fill="#2f5d8a" stroke="rgba(0,0,0,.3)"/><rect x="3" y="4" width="32" height="8" rx="1.5" fill="#c9a54a" stroke="rgba(0,0,0,.3)"/></svg>`,
  w98computer: `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="13" fill="#c0c0c0" stroke="#000"/><rect x="5" y="5" width="14" height="9" fill="#008080" stroke="#000" stroke-width=".6"/><rect x="8" y="17" width="8" height="2" fill="#c0c0c0" stroke="#000" stroke-width=".6"/><rect x="5" y="19" width="14" height="3" fill="#c0c0c0" stroke="#000" stroke-width=".6"/></svg>`,
  w98bin: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6,7 H18 L17,22 H7Z" fill="#dfdfdf" stroke="#000"/><path d="M4,7 H20" stroke="#000" stroke-width="2"/><path d="M9,3 H15 V7 H9Z" fill="#c0c0c0" stroke="#000"/><path d="M10,10 V19 M14,10 V19" stroke="#808080"/></svg>`,
  w98folder: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2,6 H10 L12,8 H22 V20 H2Z" fill="#ffe27a" stroke="#000"/></svg>`,
});

Object.assign(THEME_SCENES, {
  nightsky: {
    layer() {
      let h = "";
      for (let i = 0; i < 34; i++) h += `<i class="twk" style="left:${fxRand(1, 98).toFixed(1)}%;top:${fxRand(2, 96).toFixed(1)}%;font-size:${fxRand(6, 15).toFixed(0)}px;color:${pick(["#ffffff", "#ffe9a8", "#bfd0ff"], i)};animation-duration:${fxRand(3, 7).toFixed(1)}s;animation-delay:${(-fxRand(0, 7)).toFixed(1)}s">${i % 5 === 4 ? "&#10022;" : "&#8226;"}</i>`;
      h += `<i class="shoot" style="top:8%;left:12%;animation-delay:-2s"></i><i class="shoot" style="top:30%;left:48%;animation-delay:-8s;animation-duration:17s"></i>`;
      return h;
    },
    banner() {
      let b = "";
      for (let i = 0; i < 16; i++) b += `<i class="twk" style="position:absolute;left:${fxRand(1, 98).toFixed(0)}%;top:${fxRand(3, 52).toFixed(0)}px;font-size:${fxRand(6, 11).toFixed(0)}px;color:#fff;animation-duration:${fxRand(3, 6).toFixed(1)}s;animation-delay:${(-fxRand(0, 6)).toFixed(1)}s">&#8226;</i>`;
      b += SBX("btw", SCN.moon, "left:6%;top:6px;--w:38");
      b += SBX("bbob", SCN.saturn, "left:80%;top:8px;--w:58;animation-duration:7s");
      b += SBX("bbob", SCN.satellite, "left:30%;top:10px;--w:36;animation-duration:6s");
      b += SBX("bcross", SCN.rocket, "left:0;top:22px;--w:62;--still:55%;animation-duration:70s");
      return b;
    },
  },
  deepocean: {
    layer() {
      let h = "";
      for (let i = 0; i < 18; i++) h += `<i class="rise" style="--dx:${fxRand(-30, 30).toFixed(0)}px;left:${fxRand(2, 97).toFixed(1)}%;width:${fxRand(6, 18).toFixed(0)}px;opacity:.4;animation-duration:${fxRand(30, 60).toFixed(0)}s;animation-delay:${(-fxRand(0, 60)).toFixed(0)}s"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="5" fill="rgba(160,230,255,.12)" stroke="rgba(160,230,255,.7)" stroke-width="1"/></svg></i>`;
      for (let i = 0; i < 3; i++) h += `<span class="xing" style="top:${(14 + i * 28)}%;animation-duration:${(80 + i * 25)}s;animation-delay:${(-i * 30)}s;--w:${50 + i * 14};opacity:.22">${SCN.fish(pick(["#7fd6e8", "#9fe3c4", "#a8c8f0"], i))}</span>`;
      return h;
    },
    banner() {
      let b = `<span class="bgrd" style="background:#c9b27a;height:6px"></span>`;
      for (let i = 0; i < 9; i++) b += SBX("bsway", SCN.weed(pick(["#2f9a6a", "#3fb27a", "#238a5c"], i)), `left:${(2 + i * 11.5).toFixed(0)}%;bottom:4px;--w:${(12 + (i % 3) * 4)};animation-delay:${(-i * .8).toFixed(1)}s`);
      b += SBX("bcross", SCN.whale, "left:0;top:6px;--w:100;--still:30%;opacity:.55;animation-duration:110s");
      for (let i = 0; i < 6; i++) b += SBX("bcross", SCN.fish(pick(["#ffb347", "#ff8a65", "#ffd166", "#7fd6e8"], i)), `left:0;top:${12 + (i % 3) * 13}px;--w:${(18 + (i % 3) * 4)};--still:${(12 + i * 15)}%;animation-duration:${(34 + i * 7)}s;animation-delay:${(-i * 9)}s`);
      b += SBX("bbob", SCN.jelly("#ff9ad5"), "left:20%;top:6px;--w:22;animation-duration:7s") + SBX("bbob", SCN.jelly("#b69cff"), "left:72%;top:10px;--w:26;animation-duration:8.5s");
      for (let i = 0; i < 10; i++) b += `<i class="bubble" style="left:${fxRand(3, 96).toFixed(0)}%;animation-duration:${fxRand(4, 8).toFixed(1)}s;animation-delay:${(-fxRand(0, 8)).toFixed(1)}s"></i>`;
      return b;
    },
  },
  botanical: {
    layer() {
      const cols = ["#f7b6d2", "#ffe7a3", "#c9eccf", "#f2c1e0", "#ffd2a8"]; let h = "";
      for (let i = 0; i < 14; i++) h += `<i class="fall" style="left:${fxRand(0, 98).toFixed(1)}%;width:${fxRand(9, 16).toFixed(0)}px;animation-duration:${fxRand(16, 28).toFixed(1)}s,${fxRand(4, 6).toFixed(1)}s;animation-delay:${(-fxRand(0, 28)).toFixed(1)}s,${(-fxRand(0, 6)).toFixed(1)}s;--sway:${fxRand(20, 60).toFixed(0)}px;opacity:.65">${SCN.leaf(pick(cols, i))}</i>`;
      return h;
    },
    banner() {
      let b = `<span class="bgrd" style="background:#2d6a3e;height:7px"></span>`;
      b += SBX("bsway", SCN.monstera, "left:2%;bottom:5px;--w:50") + SBX("bsway", SCN.monstera, "left:92%;bottom:5px;--w:46;animation-delay:-1.4s");
      b += SBX("bsway", SCN.fern, "left:12%;bottom:5px;--w:34;animation-delay:-.6s") + SBX("bsway", SCN.fern, "left:82%;bottom:5px;--w:34;animation-delay:-2s");
      const pet = [["#e75c9a", "#ffd23f"], ["#fff", "#f2c94c"], ["#ff9a5c", "#fff1a8"], ["#b389e8", "#ffd23f"], ["#ff6b81", "#ffe08a"]];
      for (let i = 0; i < 8; i++) { const p = pet[i % pet.length]; b += i % 3 === 2 ? SBX("bsway", SCN.btulip(p[0]), `left:${(22 + i * 7.3).toFixed(0)}%;bottom:5px;--w:15;animation-delay:${(-i * .5).toFixed(1)}s`) : SBX("bsway", SCN.flower(p[0], p[1]), `left:${(22 + i * 7.3).toFixed(0)}%;bottom:5px;--w:${(24 + (i % 2) * 6)};animation-delay:${(-i * .5).toFixed(1)}s`); }
      b += SBX("", SCN.can, "left:60%;bottom:20px;--w:40") + `<i class="bdrip" style="left:calc(60% + 36px);bottom:12px"></i><i class="bdrip" style="left:calc(60% + 41px);bottom:12px;animation-delay:-1.2s"></i>`;
      return b;
    },
  },
  retro80s: {
    layer() {
      let h = ""; const c = ["#ff6fd0", "#6be9ff", "#ffe14a", "#b58bff"];
      for (let i = 0; i < 14; i++) { const f = [SCN.neonTri, SCN.neonDia, SCN.neonCircle][i % 3]; h += `<i class="rise" style="--dx:${fxRand(-60, 60).toFixed(0)}px;left:${fxRand(2, 97).toFixed(1)}%;width:${fxRand(14, 28).toFixed(0)}px;opacity:.38;animation-duration:${fxRand(45, 90).toFixed(0)}s;animation-delay:${(-fxRand(0, 90)).toFixed(0)}s">${f(pick(c, i))}</i>`; }
      return h;
    },
    banner() {
      let b = SBX("", SCN.sun80, "left:calc(50% - 60px);bottom:14px;--w:120");
      b += `<span class="bgrid"></span>`;
      b += SBX("bsway", SCN.palm, "left:6%;bottom:8px;--w:44") + SBX("bsway", SCN.palm, "left:13%;bottom:6px;--w:32;animation-delay:-1.2s") + SBX("bsway", SCN.palm, "left:88%;bottom:8px;--w:44;animation-delay:-.7s");
      b += SBX("bbob", SCN.cassette, "left:26%;top:8px;--w:40;animation-duration:6s");
      b += scnNum("1985", "#6be9ff", "68%", 10, 16);
      return b;
    },
  },
  library: {
    layer() {
      let h = "";
      for (let i = 0; i < 14; i++) h += `<i class="rise" style="--dx:${fxRand(-20, 20).toFixed(0)}px;left:${fxRand(2, 97).toFixed(1)}%;width:${fxRand(3, 7).toFixed(0)}px;opacity:.3;animation-duration:${fxRand(50, 100).toFixed(0)}s;animation-delay:${(-fxRand(0, 100)).toFixed(0)}s"><svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4" fill="#d9a441"/></svg></i>`;
      return h;
    },
    banner() {
      let b = scnShelf(26);
      b += `<span class="bglow" style="left:calc(18% - 14px);bottom:10px;width:76px;height:50px"></span>`;
      b += SBX("", SCN.banker, "left:18%;bottom:22px;--w:30");
      b += SBX("", SCN.globe, "left:34%;bottom:22px;--w:26") + SBX("", SCN.stackBooks, "left:46%;bottom:22px;--w:32");
      b += SBX("", SCN.teacup, "left:58%;bottom:22px;--w:28") + SBX("", SCN.owl, "left:72%;bottom:22px;--w:22") + SBX("", SCN.glasses, "left:84%;bottom:22px;--w:30");
      return b;
    },
  },
  win98: {
    layer() { return ""; },
    banner() {
      const d = new Date(), t = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
      const icon = (svg, label, left) => `<span class="w98-icon" style="left:${left}px">${svg}<em>${label}</em></span>`;
      return icon(SCN.w98computer, "My Computer", 14) + icon(SCN.w98bin, "Recycle Bin", 100) + icon(SCN.w98folder, "Documents", 186)
        + `<span class="w98-task"><span class="w98-start"><b>&#9632;</b> Start</span><span class="w98-win">Pharmacy Portal</span><span class="w98-tray">${t}</span></span>`;
    },
  },
});

/* =====================================================================
   More general themes: Arcade, Rainforest, Tropical Island, City Skyline
   at Dusk, Desert Sunset. Generic drawn artwork only (original pixel
   creatures; no game characters).
   ===================================================================== */
const scnPix = (rows, fill) => {
  let r = "";
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === ".") return;
    const c = typeof fill === "string" ? fill : (fill[ch] || fill.X);
    r += `<rect x="${x}" y="${y}" width="1.04" height="1.04" fill="${c}"/>`;
  }));
  return `<svg viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`;
};
const scnCity = (fill, hMax, win, off) => {
  let x = 0, i = 0, out = "";
  while (x < 1600) {
    const w = 28 + ((i * 37 + off) % 46), h = 16 + ((i * 53 + off) % hMax);
    out += `<rect x="${x}" y="${60 - h}" width="${w}" height="${h}" fill="${fill}"/>`;
    if (i % 5 === 2) out += `<rect x="${x + w / 2 - 1}" y="${60 - h - 9}" width="2" height="9" fill="${fill}"/>`;
    if (win) for (let wy = 60 - h + 4; wy < 54; wy += 7) for (let wx = x + 4; wx < x + w - 4; wx += 7) {
      const k = (wx * 7 + wy * 13 + i) % 7;
      if (k < 2) out += `<rect x="${wx}" y="${wy}" width="2.6" height="3.4" fill="#ffd98a" opacity=".85"${k === 0 && (wx + wy) % 3 === 0 ? ` class="btw" style="animation-duration:${(5 + (wx % 6)).toFixed(0)}s;animation-delay:-${(wy % 7)}s"` : ""}/>`;
    }
    x += w + (i % 3); i++;
  }
  return `<svg class="scn" viewBox="0 0 1600 60" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${out}</svg>`;
};
Object.assign(SCN, {
  slime: (c) => scnPix(["X........X", "XX......XX", ".XXXXXXXX.", "XXXXXXXXXX", "XXXWWWWXXX", "XXXWKKWXXX", "XXXWWWWXXX", "XXXXXXXXXX", ".XX.XX.XX.", "XX......XX"], { X: c, W: "#ffffff", K: "#12052a" }),
  pship: (c) => scnPix(["....X....", "...XXX...", "..XXXXX..", ".XXXXXXX.", "XXXXXXXXX", "XX.XXX.XX"], c),
  pheart: (c) => scnPix([".XX.XX.", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."], c),
  pcoin: scnPix([".XXXX.", "XXXXXX", "XXYXXX", "XXYXXX", "XXXXXX", ".XXXX."], { X: "#ffd400", Y: "#fff3a0" }),
  vine: `<svg viewBox="0 0 16 64" aria-hidden="true"><path d="M8,0 C2,12 14,22 8,34 C2,46 12,54 8,64" stroke="#2f7a45" stroke-width="2.4" fill="none"/><ellipse cx="4.5" cy="15" rx="5" ry="2.6" fill="#3fae62" transform="rotate(-30 4.5 15)"/><ellipse cx="11.5" cy="31" rx="5" ry="2.6" fill="#4fc472" transform="rotate(30 11.5 31)"/><ellipse cx="5" cy="47" rx="5" ry="2.6" fill="#3fae62" transform="rotate(-25 5 47)"/></svg>`,
  frog: `<svg viewBox="0 0 36 28" aria-hidden="true"><ellipse cx="18" cy="18" rx="13" ry="8.5" fill="#5fc24a" stroke="#3f9a34"/><ellipse cx="18" cy="21" rx="8" ry="4.5" fill="#d4f5a8"/><circle cx="10" cy="9" r="4.6" fill="#5fc24a" stroke="#3f9a34"/><circle cx="26" cy="9" r="4.6" fill="#5fc24a" stroke="#3f9a34"/><circle cx="10" cy="9" r="3" fill="#e8403a"/><circle cx="26" cy="9" r="3" fill="#e8403a"/><rect x="9.2" y="7" width="1.6" height="4" rx=".8" fill="#12210d"/><rect x="25.2" y="7" width="1.6" height="4" rx=".8" fill="#12210d"/><path d="M4,25 q2,3 5,1 M32,25 q-2,3 -5,1" stroke="#ff9a3c" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`,
  sloth: `<svg viewBox="0 0 44 46" aria-hidden="true"><path d="M0,6 H44" stroke="#6b4a2a" stroke-width="4" stroke-linecap="round"/><path d="M13,6 Q10,16 17,20 M31,6 Q34,16 27,20" stroke="#8a6a4a" stroke-width="4.5" fill="none" stroke-linecap="round"/><ellipse cx="22" cy="31" rx="11" ry="12" fill="#9c8468"/><ellipse cx="22" cy="21" rx="8.5" ry="7.5" fill="#d9c9a8"/><ellipse cx="17.8" cy="20" rx="2.6" ry="3.4" fill="#5a4630"/><ellipse cx="26.2" cy="20" rx="2.6" ry="3.4" fill="#5a4630"/><circle cx="17.8" cy="20.4" r="1" fill="#fff"/><circle cx="26.2" cy="20.4" r="1" fill="#fff"/><path d="M19.5,25.2 Q22,27.4 24.5,25.2" stroke="#5a4630" stroke-width="1.4" fill="none" stroke-linecap="round"/><ellipse cx="22" cy="23.4" rx="1.4" ry=".9" fill="#3a2c1c"/></svg>`,
  heli: `<svg viewBox="0 0 30 46" aria-hidden="true"><path d="M15,46 V14" stroke="#2f7a45" stroke-width="2.4"/><path d="M15,34 L4,28 L15,30Z M15,22 L26,16 L15,18Z M15,14 L6,6 L15,10Z" fill="#e8402a" stroke="#ffc107" stroke-width="1.2" stroke-linejoin="round"/></svg>`,
  palmC: `<svg viewBox="0 0 64 80" aria-hidden="true"><path d="M30,80 Q36,50 28,24" stroke="#8a5a33" stroke-width="5" fill="none" stroke-linecap="round"/><g stroke="#2f7a45" stroke-width=".8"><path d="M28,24 Q8,10 0,26 Q16,18 28,26Z" fill="#3fae62"/><path d="M28,24 Q12,2 4,6 Q18,6 28,23Z" fill="#4fc472"/><path d="M28,24 Q48,8 62,24 Q46,16 28,26Z" fill="#3fae62"/><path d="M28,24 Q44,0 56,6 Q40,6 28,23Z" fill="#4fc472"/><path d="M28,24 Q28,4 34,0 Q34,12 29,24Z" fill="#2f9a52"/></g><circle cx="26" cy="27" r="2.6" fill="#7a4a22"/><circle cx="31" cy="28" r="2.6" fill="#7a4a22"/></svg>`,
  crab: `<svg viewBox="0 0 34 22" aria-hidden="true"><path d="M5,12 Q0,6 4,3 Q8,4 8,9 M29,12 Q34,6 30,3 Q26,4 26,9" fill="#e5533d" stroke="#b03a28"/><ellipse cx="17" cy="14" rx="11" ry="7" fill="#e5533d" stroke="#b03a28"/><path d="M8,18 l-4,3 M12,20 l-2,2 M22,20 l2,2 M26,18 l4,3" stroke="#b03a28" stroke-width="1.6" stroke-linecap="round"/><path d="M13,8 v-4 M21,8 v-4" stroke="#b03a28" stroke-width="1.4"/><circle cx="13" cy="3.5" r="2" fill="#fff"/><circle cx="21" cy="3.5" r="2" fill="#fff"/><circle cx="13" cy="3.7" r=".9" fill="#222"/><circle cx="21" cy="3.7" r=".9" fill="#222"/></svg>`,
  umbrella: `<svg viewBox="0 0 44 46" aria-hidden="true"><path d="M22,12 V44" stroke="#8a5a33" stroke-width="2.4"/><path d="M2,22 Q22,-6 42,22 Q36,18 32,22 Q27,17 22,22 Q17,17 12,22 Q8,18 2,22Z" fill="#ff6f4d"/><path d="M22,6 Q18,14 12,22 Q17,17 22,22Z M22,6 Q26,14 32,22 Q27,17 22,22Z" fill="#fff"/></svg>`,
  sandmound: `<svg viewBox="0 0 150 20" aria-hidden="true"><path d="M0,20 Q22,3 62,5 Q112,3 150,20Z" fill="#f2d9a0"/><path d="M20,17 Q60,8 110,16" stroke="#e0c07a" stroke-width="1.4" fill="none"/></svg>`,
  cactus: `<svg viewBox="0 0 30 52" aria-hidden="true"><path d="M12,52 V10 Q12,2 15,2 Q18,2 18,10 V52Z" fill="#2e6a45"/><path d="M12,32 H7 Q4,32 4,28 V18 Q4,15 7,15 Q10,15 10,18 V27 H12Z" fill="#2e6a45"/><path d="M18,24 H23 Q26,24 26,20 V12 Q26,9 23,9 Q20,9 20,12 V19 H18Z" fill="#2e6a45"/></svg>`,
  tumble: `<svg viewBox="0 0 26 26" aria-hidden="true"><g class="sails" style="transform-box:fill-box;transform-origin:50% 50%"><g fill="none" stroke="#a67c4e" stroke-width="1.5" stroke-linecap="round"><circle cx="13" cy="13" r="10.5"/><path d="M3,10 Q13,16 23,9 M4,18 Q13,8 22,17 M9,3 Q16,13 9,23 M17,3 Q10,13 17,23"/></g></g></svg>`,
  plane: `<svg viewBox="0 0 34 12" aria-hidden="true"><path d="M2,7 H28 Q33,7 33,6 Q33,5 28,5 H16 L11,1 H9 L12,5 H5 L2,3 V7Z" fill="#cfd6ee"/><circle cx="3" cy="5" r="1.4" fill="#ff5a5a" class="btw" style="animation-duration:3s"/></svg>`,
  dunesun: `<svg viewBox="0 0 80 40" aria-hidden="true"><path d="M0,40 A40,40 0 0 1 80,40Z" fill="#ffd27a"/><path d="M12,40 A28,28 0 0 1 68,40Z" fill="#ffe7a8"/></svg>`,
  joy: `<svg viewBox="0 0 28 34" aria-hidden="true"><rect x="2" y="24" width="24" height="8" rx="2" fill="#35307a" stroke="#6a62d6"/><path d="M14,24 V12" stroke="#c9c9e8" stroke-width="3"/><circle cx="14" cy="9" r="6" fill="#ff4d6d" stroke="#b8304a"/></svg>`,
});

Object.assign(THEME_SCENES, {
  arcade: {
    layer() {
      let h = ""; const c = ["#ff4d9a", "#00e0ff", "#ffd400", "#7dff7a"];
      for (let i = 0; i < 16; i++) h += `<i class="rise" style="--dx:${fxRand(-30, 30).toFixed(0)}px;left:${fxRand(2, 97).toFixed(1)}%;width:${fxRand(8, 16).toFixed(0)}px;opacity:.32;animation-duration:${fxRand(45, 95).toFixed(0)}s;animation-delay:${(-fxRand(0, 95)).toFixed(0)}s"><svg viewBox="0 0 10 10" shape-rendering="crispEdges"><rect width="10" height="10" fill="${pick(c, i)}"/></svg></i>`;
      return h;
    },
    banner() {
      let b = scnNum("1UP", "#ff4d6d", "3%", 5, 11) + scnNum("000260", "#fff", "3%", 19, 11);
      b += scnNum("HI-SCORE", "#ffd400", "40%", 5, 11) + scnNum("042690", "#fff", "41%", 19, 11);
      b += `<span class="bnum btw" style="left:80%;top:12px;color:#5cffc8;font-size:12px;animation-duration:2.6s">INSERT COIN</span>`;
      for (let i = 0; i < 5; i++) b += SBX("bbob", SCN.slime(pick(["#ff4d9a", "#00e0ff", "#7dff7a", "#b58bff", "#ffd400"], i)), `left:${(14 + i * 12)}%;bottom:8px;--w:22;animation-duration:${(3 + i * .4).toFixed(1)}s;animation-delay:${(-i * .6).toFixed(1)}s`);
      b += SBX("bcross", SCN.pship("#5cffc8"), "left:0;bottom:8px;--w:20;--still:76%;animation-duration:60s");
      for (let i = 0; i < 3; i++) b += SBX("", SCN.pheart("#ff4d6d"), `left:${(88 + i * 3.6)}%;bottom:8px;--w:10`);
      b += SBX("bbob", SCN.pcoin, "left:30%;top:6px;--w:12;animation-duration:2.4s");
      return b;
    },
  },
  rainforest: {
    layer() {
      let h = "";
      for (let i = 0; i < 20; i++) h += `<i class="fall" style="left:${fxRand(0, 99).toFixed(1)}%;width:4px;animation-duration:${fxRand(1.8, 3.2).toFixed(1)}s,${fxRand(3, 5).toFixed(1)}s;animation-delay:${(-fxRand(0, 3)).toFixed(1)}s,${(-fxRand(0, 5)).toFixed(1)}s;--sway:6px;opacity:.3">${SCN.drop}</i>`;
      return h;
    },
    banner() {
      let b = `<span class="bgrd" style="background:#0b3d24;height:6px"></span>`;
      b += SBX("bsway", SCN.monstera, "left:1%;bottom:4px;--w:46") + SBX("bsway", SCN.fern, "left:9%;bottom:4px;--w:30;animation-delay:-.8s") + SBX("bsway", SCN.monstera, "left:93%;bottom:4px;--w:44;animation-delay:-1.6s");
      b += SBX("bsway", SCN.heli, "left:17%;bottom:4px;--w:20;animation-delay:-.4s") + SBX("bsway", SCN.flower("#e07bd8", "#ffe08a"), "left:78%;bottom:4px;--w:22") + SBX("bsway", SCN.heli, "left:85%;bottom:4px;--w:18;animation-delay:-1.2s");
      for (let i = 0; i < 7; i++) b += SBX("bhang", SCN.vine, `left:${(6 + i * 14.5).toFixed(0)}%;top:0;--w:${(14 + (i % 3) * 3)};animation-delay:${(-i * .9).toFixed(1)}s`);
      b += SBX("bhang", SCN.sloth, "left:56%;top:0;--w:40;animation-duration:7s");
      b += SBX("bbob", SCN.frog, "left:32%;bottom:6px;--w:30;animation-duration:6s");
      return b;
    },
  },
  tropical: {
    layer() {
      const cols = ["#ff8fab", "#ffb3c7", "#ffd54a", "#ff9a76"]; let h = "";
      for (let i = 0; i < 12; i++) h += `<i class="fall" style="left:${fxRand(0, 98).toFixed(1)}%;width:${fxRand(9, 15).toFixed(0)}px;animation-duration:${fxRand(16, 28).toFixed(1)}s,${fxRand(4, 6).toFixed(1)}s;animation-delay:${(-fxRand(0, 28)).toFixed(1)}s,${(-fxRand(0, 6)).toFixed(1)}s;--sway:${fxRand(20, 60).toFixed(0)}px;opacity:.65">${SCN.leaf(pick(cols, i))}</i>`;
      return h;
    },
    banner() {
      let b = SBX("bsun", SCN.sun, "left:84%;top:2px;--w:34");
      for (let i = 0; i < 2; i++) b += SBX("bcross", SCN.cloud, `left:0;top:${4 + i * 10}px;--w:${46 - i * 10};--still:${22 + i * 40}%;opacity:.9;animation-duration:${(58 + i * 22)}s;animation-delay:${(-i * 26)}s`);
      b += scnWaves("#2fc4d8", .85, "wvA", 3, 20) + scnWaves("#12a0b3", .95, "wvB", 3, 28);
      b += SBX("", SCN.sandmound, "left:2%;bottom:4px;--w:150") + SBX("", SCN.sandmound, "left:78%;bottom:3px;--w:96");
      b += SBX("bsway", SCN.palmC, "left:6%;bottom:12px;--w:44") + SBX("bsway", SCN.palmC, "left:15%;bottom:11px;--w:32;animation-delay:-1.1s") + SBX("bsway", SCN.palmC, "left:86%;bottom:10px;--w:36;animation-delay:-.6s");
      b += SBX("", SCN.umbrella, "left:25%;bottom:10px;--w:26") + SBX("bbob", SCN.crab, "left:90%;bottom:5px;--w:20;animation-duration:3s");
      b += SBX("bbob", SCN.sailboat, "left:55%;bottom:14px;--w:34;animation-duration:5s");
      return b;
    },
  },
  skyline: {
    layer() {
      let h = "";
      for (let i = 0; i < 14; i++) h += `<i class="twk" style="left:${fxRand(1, 98).toFixed(1)}%;top:${fxRand(2, 90).toFixed(1)}%;font-size:${fxRand(5, 10).toFixed(0)}px;color:${pick(["#ffffff", "#ffe2c2"], i)};animation-duration:${fxRand(4, 8).toFixed(1)}s;animation-delay:${(-fxRand(0, 8)).toFixed(1)}s">&#8226;</i>`;
      return h;
    },
    banner() {
      let b = "";
      for (let i = 0; i < 8; i++) b += `<i class="twk" style="position:absolute;left:${fxRand(2, 96).toFixed(0)}%;top:${fxRand(3, 20).toFixed(0)}px;font-size:7px;color:#fff;animation-duration:${fxRand(3, 6).toFixed(1)}s;animation-delay:${(-fxRand(0, 6)).toFixed(1)}s">&#8226;</i>`;
      b += SBX("btw", SCN.moon, "left:8%;top:4px;--w:22");
      b += SBX("bcross", SCN.plane, "left:0;top:9px;--w:34;--still:62%;opacity:.9;animation-duration:95s");
      b += scnCity("#3a2a78", 26, false, 11) + scnCity("#120a2a", 30, true, 0);
      for (let i = 0; i < 4; i++) b += SBX("bcross", `<svg viewBox="0 0 14 4" aria-hidden="true"><circle cx="2" cy="2" r="1.6" fill="#fff6c0"/><circle cx="12" cy="2" r="1.6" fill="#ff5a5a"/></svg>`, `left:0;bottom:1px;--w:12;--still:${(10 + i * 24)}%;animation-duration:${(32 + i * 11)}s;animation-delay:${(-i * 13)}s`);
      return b;
    },
  },
  desert: {
    layer() {
      let h = "";
      for (let i = 0; i < 12; i++) h += `<i class="rise" style="--dx:${fxRand(-60, 60).toFixed(0)}px;left:${fxRand(2, 97).toFixed(1)}%;width:${fxRand(3, 6).toFixed(0)}px;opacity:.35;animation-duration:${fxRand(40, 85).toFixed(0)}s;animation-delay:${(-fxRand(0, 85)).toFixed(0)}s"><svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="4.5" fill="#d9a05b"/></svg></i>`;
      return h;
    },
    banner() {
      let b = SBX("", SCN.dunesun, "left:62%;bottom:16px;--w:80");
      b += `<svg class="scn" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0,60 V34 L60,32 L74,20 L150,20 L164,32 L260,34 V60Z M520,60 V30 L560,28 L572,14 L640,14 L652,28 L720,30 V60Z M900,60 V36 L950,34 L962,24 L1030,24 L1044,34 L1100,36 V60Z" fill="#8a3f4f" opacity=".7"/>${scnRidge("#d98a4a", 42, 5, 0.4, 1.4)}${scnRidge("#b96a35", 48, 5, 2.4, 1.9)}${scnRidge("#8f4d26", 54, 4, 4.3, 2.5)}</svg>`;
      b += SBX("", SCN.cactus, "left:8%;bottom:6px;--w:20") + SBX("", SCN.cactus, "left:14%;bottom:5px;--w:14") + SBX("", SCN.cactus, "left:84%;bottom:6px;--w:22") + SBX("", SCN.cactus, "left:49%;bottom:5px;--w:12");
      b += SBX("bcross", SCN.tumble, "left:0;bottom:4px;--w:16;--still:30%;animation-duration:42s");
      return b;
    },
  },
});

/* =====================================================================
   Space Conflict: an original space-opera look (two fleets trading slow
   laser fire in front of a gas giant). All ships/planets are original.
   ===================================================================== */
Object.assign(SCN, {
  dart: (c1, c2, flip) => `<svg viewBox="0 0 38 20" aria-hidden="true"><g${flip ? ' transform="matrix(-1 0 0 1 38 0)"' : ""}><path d="M36,10 L9,1 L15,10 L9,19Z" fill="${c1}" stroke="rgba(255,255,255,.35)" stroke-width=".8" stroke-linejoin="round"/><path d="M36,10 L19,6.5 L22,10 L19,13.5Z" fill="rgba(255,255,255,.28)"/><circle cx="24" cy="10" r="1.7" fill="#bfe6ff"/><circle cx="5" cy="10" r="3.2" fill="${c2}" opacity=".9"/></g></svg>`,
  frigate: (c1, c2, flip) => `<svg viewBox="0 0 76 26" aria-hidden="true"><g${flip ? ' transform="matrix(-1 0 0 1 76 0)"' : ""}><path d="M4,7 H52 L74,13 L52,19 H4Z" fill="${c1}" stroke="rgba(255,255,255,.3)" stroke-width=".8" stroke-linejoin="round"/><rect x="16" y="2" width="18" height="6" rx="1.5" fill="${c1}" stroke="rgba(255,255,255,.3)" stroke-width=".8"/><rect x="21" y="3.4" width="8" height="2" fill="#bfe6ff"/><path d="M10,10 H46 M10,14 H46" stroke="rgba(255,255,255,.22)" stroke-width="1"/><rect x="0" y="8" width="5" height="3.4" fill="${c2}"/><rect x="0" y="14.4" width="5" height="3.4" fill="${c2}"/></g></svg>`,
  freighter: `<svg viewBox="0 0 70 18" aria-hidden="true"><path d="M2,5 H52 V13 H2Z" fill="#7d8aa6" stroke="rgba(255,255,255,.3)" stroke-width=".8"/><path d="M52,7 L68,9 L52,11Z" fill="#9fb0cc"/><rect x="10" y="2" width="9" height="3" fill="#6a7690"/><rect x="26" y="13" width="14" height="3" fill="#6a7690"/><rect x="0" y="6.4" width="3" height="5" fill="#ffb020"/></svg>`,
  bolt: (c) => `<svg viewBox="0 0 16 4" aria-hidden="true"><rect y=".8" width="16" height="2.4" rx="1.2" fill="${c}"/></svg>`,
  giant: `<svg viewBox="0 0 80 52" aria-hidden="true"><defs><clipPath id="gcl"><circle cx="40" cy="26" r="20"/></clipPath></defs><g transform="rotate(-14 40 26)"><ellipse cx="40" cy="26" rx="38" ry="6.5" fill="none" stroke="#8fb4e8" stroke-width="2.4" opacity=".55"/></g><circle cx="40" cy="26" r="20" fill="#5b6fd6"/><g clip-path="url(#gcl)"><rect x="18" y="12" width="44" height="5" fill="#7d90f0" opacity=".7"/><rect x="18" y="22" width="44" height="6" fill="#3f4fb0" opacity=".7"/><rect x="18" y="33" width="44" height="5" fill="#8fa2f5" opacity=".6"/><circle cx="52" cy="30" r="5" fill="#ffb020" opacity=".55"/></g><g transform="rotate(-14 40 26)"><path d="M2,26 A38,6.5 0 0 0 78,26" fill="none" stroke="#bcd3f5" stroke-width="2.6" opacity=".8"/></g></svg>`,
  cmoon: `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#9aa3b5"/><circle cx="8" cy="9" r="2.6" fill="#7d8698"/><circle cx="16" cy="15" r="3" fill="#7d8698"/><circle cx="14" cy="6.5" r="1.6" fill="#7d8698"/></svg>`,
});
Object.assign(THEME_SCENES, {
  spaceconflict: {
    layer() {
      let h = "";
      for (let i = 0; i < 36; i++) h += `<i class="twk" style="left:${fxRand(1, 98).toFixed(1)}%;top:${fxRand(2, 96).toFixed(1)}%;font-size:${fxRand(5, 13).toFixed(0)}px;color:${pick(["#ffffff", "#bfe6ff", "#ffd9a0"], i)};animation-duration:${fxRand(3, 7).toFixed(1)}s;animation-delay:${(-fxRand(0, 7)).toFixed(1)}s">${i % 6 === 5 ? "&#10022;" : "&#8226;"}</i>`;
      h += `<i class="shoot" style="top:12%;left:20%;animation-delay:-4s"></i>`;
      h += `<span class="xing" style="top:24%;animation-duration:110s;animation-delay:-40s;--w:70;opacity:.28">${SCN.freighter}</span>`;
      return h;
    },
    banner() {
      const blue = "#4aa8ff", amber = "#ffb020";
      let b = `<span class="bglow" style="left:36%;top:2px;width:30%;height:56px;background:radial-gradient(ellipse,rgba(120,90,220,.45),transparent 70%)"></span>`;
      for (let i = 0; i < 14; i++) b += `<i class="twk" style="position:absolute;left:${fxRand(1, 98).toFixed(0)}%;top:${fxRand(3, 54).toFixed(0)}px;font-size:7px;color:#fff;animation-duration:${fxRand(3, 6).toFixed(1)}s;animation-delay:${(-fxRand(0, 6)).toFixed(1)}s">&#8226;</i>`;
      b += SBX("bbob", SCN.giant, "left:46%;top:4px;--w:78;animation-duration:9s") + SBX("btw", SCN.cmoon, "left:62%;top:30px;--w:12");
      b += SBX("bbob", SCN.frigate("#35588c", blue, false), "left:3%;top:20px;--w:70;animation-duration:7s");
      b += SBX("bbob", SCN.dart("#3f6fb8", blue, false), "left:20%;top:8px;--w:34;animation-duration:5s") + SBX("bbob", SCN.dart("#3f6fb8", blue, false), "left:22%;top:34px;--w:30;animation-duration:6s;animation-delay:-2s");
      b += SBX("bbob", SCN.frigate("#8c5a2a", amber, true), "left:84%;top:22px;--w:66;animation-duration:8s;animation-delay:-3s");
      b += SBX("bbob", SCN.dart("#b8762f", amber, true), "left:74%;top:10px;--w:32;animation-duration:5.5s;animation-delay:-1s") + SBX("bbob", SCN.dart("#b8762f", amber, true), "left:72%;top:36px;--w:28;animation-duration:6.5s");
      for (let i = 0; i < 3; i++) b += SBX("bcross", SCN.bolt(blue), `left:0;top:${(18 + i * 13)}px;--w:14;--still:${(34 + i * 6)}%;filter:drop-shadow(0 0 3px ${blue});animation-duration:${(9 + i * 2)}s;animation-delay:${(-i * 3.4)}s`);
      for (let i = 0; i < 3; i++) b += SBX("bcross rev", SCN.bolt(amber), `left:0;top:${(24 + i * 11)}px;--w:14;--still:${(52 + i * 5)}%;filter:drop-shadow(0 0 3px ${amber});animation-duration:${(10 + i * 2)}s;animation-delay:${(-i * 3.9)}s`);
      return b;
    },
  },
});

/* ED&G ADP (Advanced Development Programme): generic intelligence-agency look
   (manila files, TOP SECRET stamps, redacted pages, world-map tracking, satellite). No real agency seal or logo. */
Object.assign(SCN, {
  folder: `<svg viewBox="0 0 52 38" aria-hidden="true"><path d="M2,6 a3,3 0 0 1 3,-3 H18 l4,4 H47 a3,3 0 0 1 3,3 V34 a3,3 0 0 1 -3,3 H5 a3,3 0 0 1 -3,-3Z" fill="#c9a96a" stroke="#8a6d32" stroke-width="1.2"/><rect x="2" y="12" width="48" height="25" rx="3" fill="#dcc08a" stroke="#8a6d32" stroke-width="1.2"/><rect x="8" y="18" width="20" height="3" fill="#7a5c25"/><rect x="8" y="24" width="30" height="2" fill="#7a5c25" opacity=".6"/><text x="40" y="33" text-anchor="middle" font-family="Courier New,monospace" font-weight="700" font-size="7" fill="#b3261e">TS</text></svg>`,
  doc: `<svg viewBox="0 0 34 44" aria-hidden="true"><path d="M2,2 H24 L32,10 V42 H2Z" fill="#efe6cf" stroke="#8a6d32" stroke-width="1.2"/><path d="M24,2 V10 H32" fill="#d9ccaa" stroke="#8a6d32" stroke-width="1"/><rect x="6" y="14" width="22" height="4" fill="#111"/><rect x="6" y="21" width="15" height="4" fill="#111"/><rect x="6" y="28" width="22" height="4" fill="#111"/><rect x="6" y="35" width="10" height="3" fill="#111"/></svg>`,
  stamp: (t, c, w = 130) => `<svg viewBox="0 0 ${w} 30" aria-hidden="true"><rect x="2" y="2" width="${w - 4}" height="26" rx="2" fill="none" stroke="${c}" stroke-width="2.6"/><text x="${w / 2}" y="21" text-anchor="middle" font-family="Courier New,monospace" font-weight="700" font-size="12" letter-spacing="1" fill="${c}">${t}</text></svg>`,
  redact: (w) => `<svg viewBox="0 0 ${w} 8" aria-hidden="true"><rect width="${w}" height="8" fill="#000"/></svg>`,
  worldmap: () => {
    const rows = ["....oooo...ooooo.......", "..ooooooo.ooooooooo....", ".oooooo...ooooooooooo..", "..oooo.....oooooooo....", "...ooo......ooooo......", "....oo.......oo........"];
    let d = "";
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch === "o") d += `<circle cx="${x * 4 + 2}" cy="${y * 4 + 2}" r="1.2"/>`; }));
    return `<svg viewBox="0 0 92 26" aria-hidden="true"><g fill="#4f7aa8" opacity=".85">${d}</g><circle cx="26" cy="9" r="2.4" fill="none" stroke="#e23b34" stroke-width="1"><animate attributeName="r" values="2;6;2" dur="3s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0;1" dur="3s" repeatCount="indefinite"/></circle><circle cx="26" cy="9" r="1.6" fill="#e23b34"/><circle cx="62" cy="13" r="1.6" fill="#e23b34"/><circle cx="74" cy="7" r="1.6" fill="#e23b34"/><path d="M26,9 L62,13 L74,7" fill="none" stroke="#e23b34" stroke-width=".7" stroke-dasharray="2 2" opacity=".8"/></svg>`;
  },
  cam: `<svg viewBox="0 0 40 26" aria-hidden="true"><rect x="2" y="4" width="26" height="12" rx="2" fill="#3a4658" stroke="#8aa0bf" stroke-width="1"/><circle cx="26" cy="10" r="4.5" fill="#0d1420" stroke="#8aa0bf" stroke-width="1"/><circle cx="26" cy="10" r="1.6" fill="#e23b34"/><path d="M12,16 V22 H20" fill="none" stroke="#8aa0bf" stroke-width="2"/></svg>`,
  lens: `<svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="13" cy="13" r="9" fill="rgba(160,200,255,.12)" stroke="#c9a96a" stroke-width="2.6"/><path d="M20,20 L31,31" stroke="#c9a96a" stroke-width="4" stroke-linecap="round"/><path d="M8,10 a6,6 0 0 1 5,-3" fill="none" stroke="#fff" stroke-width="1.4" opacity=".6"/></svg>`,
});
Object.assign(THEME_SCENES, {
  edgadp: {
    layer() {
      let h = "";
      for (let i = 0; i < 7; i++) h += `<i class="rise" style="left:${fxRand(3, 94).toFixed(1)}%;width:${fxRand(30, 44).toFixed(0)}px;opacity:.22;text-shadow:none;animation-duration:${fxRand(70, 110).toFixed(0)}s;animation-delay:${(-fxRand(0, 100)).toFixed(0)}s;--dx:${fxRand(-40, 40).toFixed(0)}px">${SCN.doc}</i>`;
      const co = ["51.5074 N  0.1278 W", "38.9072 N  77.0369 W", "48.8566 N  2.3522 E", "35.6762 N  139.6503 E", "33.3152 N  44.3661 E", "55.7558 N  37.6173 E"];
      for (let i = 0; i < 6; i++) h += `<i class="rise" style="left:${fxRand(2, 88).toFixed(1)}%;font:600 11px 'Courier New',monospace;color:#c9a96a;opacity:.3;text-shadow:none;animation-duration:${fxRand(60, 100).toFixed(0)}s;animation-delay:${(-fxRand(0, 90)).toFixed(0)}s;--dx:0px">${co[i]}</i>`;
      return h;
    },
    banner() {
      let b = `<span class="bscan"></span>`;
      b += SBX("bbob", SCN.folder, "left:3%;top:10px;--w:46;animation-duration:8s") + SBX("bbob", SCN.doc, "left:10%;top:6px;--w:30;animation-duration:7s;animation-delay:-2s");
      b += SBX("btw", SCN.stamp("TOP SECRET", "#e23b34"), "left:19%;top:14px;--w:128;transform:rotate(-5deg)");
      b += SBX("", SCN.worldmap(), "left:38%;top:12px;--w:130");
      b += SBX("bbob", SCN.lens, "left:56%;top:12px;--w:34;animation-duration:5s");
      b += SBX("bsway", SCN.cam, "left:64%;top:6px;--w:42");
      b += SBX("", SCN.redact(86), "left:74%;top:8px;--w:80") + SBX("", SCN.redact(50), "left:74%;top:20px;--w:46") + SBX("", SCN.redact(70), "left:86%;top:14px;--w:64");
      b += SBX("btw", SCN.stamp("RESTRICTED ACCESS", "#c9a96a", 190), "left:78%;top:26px;--w:150;transform:rotate(-3deg)");
      return b;
    },
  },
});

/* Fish Zoo: a bright aquarium (original drawn fish, coral, castle and treasure chest). */
Object.assign(SCN, {
  clown: `<svg viewBox="0 0 40 24" aria-hidden="true"><g transform="matrix(-1 0 0 1 40 0)"><path d="M2,12 C9,1 25,1 31,12 C25,23 9,23 2,12Z" fill="#ff7a1a" stroke="#fff" stroke-width=".6"/><path d="M30,12 L40,4 V20Z" fill="#ff7a1a"/><path d="M12,3 Q9,12 12,21 M22,3.5 Q19,12 22,20.5" stroke="#fff" stroke-width="3" fill="none"/><path d="M13,2 Q18,-1 24,2.5" stroke="#ff7a1a" stroke-width="2" fill="none"/><circle cx="7" cy="10" r="1.9" fill="#fff"/><circle cx="7" cy="10" r=".8" fill="#123"/></g></svg>`,
  angel: (c) => `<svg viewBox="0 0 34 40" aria-hidden="true"><g transform="matrix(-1 0 0 1 34 0)"><path d="M3,20 C8,8 20,8 26,20 C20,32 8,32 3,20Z" fill="${c}"/><path d="M16,10 L22,0 L24,12Z M16,30 L22,40 L24,28Z" fill="${c}" opacity=".85"/><path d="M26,20 L34,12 V28Z" fill="${c}"/><path d="M13,11 V29 M18,10 V30" stroke="rgba(0,40,70,.35)" stroke-width="2"/><circle cx="8" cy="18" r="1.7" fill="#fff"/><circle cx="8" cy="18" r=".7" fill="#123"/></g></svg>`,
  puffer: `<svg viewBox="0 0 34 28" aria-hidden="true"><g transform="matrix(-1 0 0 1 34 0)"><circle cx="16" cy="14" r="11" fill="#f2d06b"/><path d="M8,20 Q16,28 24,20 Q16,24 8,20Z" fill="#fff6d0"/><path d="M26,14 L33,8 V20Z" fill="#e2b948"/><path d="M12,5 l-1,-4 M17,3 l0,-3 M22,5 l1,-4 M8,9 l-3,-2 M25,10 l3,-2" stroke="#e2b948" stroke-width="1.4"/><circle cx="9" cy="11" r="2.4" fill="#fff"/><circle cx="8.6" cy="11" r="1.1" fill="#123"/><path d="M5,17 q2,2 4,0" stroke="#c0902a" stroke-width="1.2" fill="none"/></g></svg>`,
  star5: (c) => `<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M15,2 L18.6,11 L28,11.6 L20.8,17.8 L23,27.4 L15,22.2 L7,27.4 L9.2,17.8 L2,11.6 L11.4,11Z" fill="${c}" stroke="rgba(0,0,0,.15)" stroke-width="1" stroke-linejoin="round"/><circle cx="15" cy="14" r="1.2" fill="rgba(255,255,255,.6)"/><circle cx="10" cy="12" r=".8" fill="rgba(255,255,255,.5)"/><circle cx="20" cy="12" r=".8" fill="rgba(255,255,255,.5)"/></svg>`,
  coral: (c) => `<svg viewBox="0 0 40 46" aria-hidden="true"><path d="M20,46 V26 M20,34 L8,22 V10 M20,28 L32,18 V6 M8,22 L4,16 M32,18 L37,12" stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="8" cy="9" r="3.4" fill="${c}"/><circle cx="32" cy="5" r="3.4" fill="${c}"/><circle cx="4" cy="15" r="2.4" fill="${c}"/><circle cx="37" cy="11" r="2.4" fill="${c}"/></svg>`,
  tankcastle: `<svg viewBox="0 0 70 56" aria-hidden="true"><path d="M4,54 V22 H12 V16 H18 V22 H24 V54Z M46,54 V22 H52 V16 H58 V22 H66 V54Z M24,54 V30 H46 V54Z" fill="#b69cdd" stroke="#6f55a8" stroke-width="1.4"/><path d="M4,22 L8,8 L12,22 M46,22 L52,6 L58,22" fill="#7d62bf" stroke="#6f55a8" stroke-width="1.2"/><path d="M24,54 V42 a11,11 0 0 1 22,0 V54Z" fill="#2a1f4d"/><rect x="28" y="22" width="14" height="8" fill="#b69cdd" stroke="#6f55a8" stroke-width="1.2"/><path d="M32,22 V16 M38,22 V14 L44,17 L38,19" stroke="#6f55a8" fill="#ff5c7a" stroke-width="1.2"/></svg>`,
  chest: `<svg viewBox="0 0 44 34" aria-hidden="true"><path d="M3,14 a19,12 0 0 1 38,0Z" fill="#a8672a" stroke="#5e3612" stroke-width="1.4"/><rect x="3" y="14" width="38" height="18" rx="2" fill="#8a5220" stroke="#5e3612" stroke-width="1.4"/><rect x="3" y="14" width="38" height="4" fill="#f3c640" stroke="#5e3612" stroke-width="1"/><rect x="19" y="16" width="6" height="8" rx="1" fill="#f3c640" stroke="#5e3612" stroke-width="1"/><circle cx="22" cy="20" r="1.2" fill="#5e3612"/><circle cx="12" cy="12" r="2" fill="#f3c640"/><circle cx="19" cy="9" r="2" fill="#f3c640"/><circle cx="28" cy="10" r="2" fill="#f3c640"/></svg>`,
});
Object.assign(THEME_SCENES, {
  fishzoo: {
    layer() {
      let h = "";
      for (let i = 0; i < 16; i++) { const w = fxRand(8, 22).toFixed(0); h += `<i class="rise" style="--dx:${fxRand(-30, 30).toFixed(0)}px;left:${fxRand(2, 97).toFixed(1)}%;width:${w}px;opacity:.5;text-shadow:none;animation-duration:${fxRand(26, 52).toFixed(0)}s;animation-delay:${(-fxRand(0, 52)).toFixed(0)}s"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="5" fill="rgba(120,220,240,.18)" stroke="rgba(60,170,200,.7)" stroke-width="1"/><circle cx="4" cy="4" r="1.2" fill="rgba(255,255,255,.8)"/></svg></i>`; }
      const f = [SCN.clown, SCN.angel("#ffd23f"), SCN.fish("#ff7ab6"), SCN.puffer];
      for (let i = 0; i < 4; i++) h += `<span class="xing" style="top:${(14 + i * 21)}%;animation-duration:${(70 + i * 20)}s;animation-delay:${(-i * 24)}s;--w:${46 + (i % 2) * 14};opacity:.32">${f[i]}</span>`;
      return h;
    },
    banner() {
      let b = `<span class="bgrd" style="background:#e8cf93;height:7px"></span>`;
      b += SBX("bsway", SCN.coral("#ff6f91"), "left:3%;bottom:5px;--w:34") + SBX("bsway", SCN.coral("#ff9a3c"), "left:90%;bottom:5px;--w:36;animation-delay:-1.4s");
      b += SBX("", SCN.tankcastle, "left:12%;bottom:5px;--w:58") + SBX("", SCN.chest, "left:78%;bottom:5px;--w:42");
      for (let i = 0; i < 6; i++) b += SBX("bsway", SCN.weed(pick(["#2f9a6a", "#3fb27a", "#238a5c"], i)), `left:${(34 + i * 7.5).toFixed(0)}%;bottom:5px;--w:${(11 + (i % 3) * 4)};animation-delay:${(-i * .7).toFixed(1)}s`);
      b += SBX("", SCN.star5("#ff7a59"), "left:28%;bottom:4px;--w:20") + SBX("", SCN.star5("#ffb347"), "left:70%;bottom:4px;--w:16;transform:rotate(18deg)");
      const f = [SCN.clown, SCN.angel("#ffd23f"), SCN.fish("#ff7ab6"), SCN.puffer, SCN.angel("#7fa8ff"), SCN.fish("#ffd166"), SCN.clown];
      for (let i = 0; i < 7; i++) b += SBX("bcross", f[i], `left:0;top:${6 + (i % 3) * 12}px;--w:${(24 + (i % 3) * 4)};--still:${(6 + i * 13)}%;animation-duration:${(30 + i * 6)}s;animation-delay:${(-i * 7)}s`);
      b += SBX("bbob", SCN.jelly("#ff9ad5"), "left:54%;top:4px;--w:22;animation-duration:7s");
      for (let i = 0; i < 10; i++) b += `<i class="bubble" style="left:${fxRand(3, 96).toFixed(0)}%;animation-duration:${fxRand(4, 8).toFixed(1)}s;animation-delay:${(-fxRand(0, 8)).toFixed(1)}s;border-color:rgba(255,255,255,.8)"></i>`;
      return b;
    },
  },
});

/* Rock Pool: a bold-outline cartoon seabed town (environment only; original scenery, no characters). */
Object.assign(SCN, {
  kelp: (c) => `<svg viewBox="0 0 22 60" aria-hidden="true"><path d="M11,60 C2,48 20,40 11,28 C3,18 18,10 11,2" stroke="#0d3b2e" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M11,60 C2,48 20,40 11,28 C3,18 18,10 11,2" stroke="${c}" stroke-width="5.5" fill="none" stroke-linecap="round"/></svg>`,
  teapothouse: `<svg viewBox="0 0 64 52" aria-hidden="true"><path d="M10,22 a22,20 0 0 1 44,0 V44 a6,6 0 0 1 -6,6 H16 a6,6 0 0 1 -6,-6Z" fill="#ffb347" stroke="#3b2a14" stroke-width="2.4"/><path d="M54,26 q10,0 8,10 q-1,6 -8,6" fill="none" stroke="#3b2a14" stroke-width="2.4"/><path d="M10,24 q-8,-2 -8,-12" fill="none" stroke="#3b2a14" stroke-width="2.4" stroke-linecap="round"/><rect x="26" y="28" width="12" height="22" rx="6" fill="#7a4a1d" stroke="#3b2a14" stroke-width="2"/><circle cx="20" cy="30" r="4.4" fill="#bfeaff" stroke="#3b2a14" stroke-width="2"/><circle cx="44" cy="30" r="4.4" fill="#bfeaff" stroke="#3b2a14" stroke-width="2"/><path d="M26,4 h12 l-2,5 h-8Z" fill="#ff5c7a" stroke="#3b2a14" stroke-width="2"/></svg>`,
  bootcafe: `<svg viewBox="0 0 60 56" aria-hidden="true"><path d="M14,4 H34 V30 L56,38 Q58,52 50,52 H10 Q4,52 4,44 V10 Q4,4 14,4Z" fill="#a8672a" stroke="#3b2a14" stroke-width="2.4" stroke-linejoin="round"/><path d="M4,40 H56" stroke="#3b2a14" stroke-width="2"/><rect x="14" y="14" width="10" height="10" rx="2" fill="#bfeaff" stroke="#3b2a14" stroke-width="2"/><path d="M8,42 H56 V48 H8Z" fill="#ff5c7a" opacity=".0"/><path d="M0,36 q6,-8 12,0 q6,-8 12,0 q6,-8 12,0 q6,-8 12,0" fill="#ff5c7a" stroke="#3b2a14" stroke-width="2"/></svg>`,
  shellhut: `<svg viewBox="0 0 54 48" aria-hidden="true"><path d="M4,46 Q2,12 27,4 Q52,12 50,46Z" fill="#ffd1dc" stroke="#3b2a14" stroke-width="2.4"/><path d="M27,4 V46 M15,10 Q10,28 12,46 M39,10 Q44,28 42,46" stroke="#3b2a14" stroke-width="1.6" fill="none"/><path d="M19,46 V34 a8,8 0 0 1 16,0 V46Z" fill="#7a4a1d" stroke="#3b2a14" stroke-width="2"/></svg>`,
  anemone: (c) => `<svg viewBox="0 0 30 36" aria-hidden="true"><path d="M15,36 V18" stroke="#3b2a14" stroke-width="6" stroke-linecap="round"/><path d="M15,36 V18" stroke="#3fb27a" stroke-width="3" stroke-linecap="round"/><g stroke="#3b2a14" stroke-width="1.6"><circle cx="15" cy="12" r="4" fill="#ffe36e"/><path d="M15,8 L15,2 M11,9 L6,4 M19,9 L24,4 M10,13 L3,12 M20,13 L27,12" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/></g></svg>`,
  rpjelly: (c) => `<svg viewBox="0 0 34 46" aria-hidden="true"><path d="M3,20 A14,16 0 0 1 31,20 Q27,24 24,21 Q20,25 17,21 Q14,25 10,21 Q6,24 3,20Z" fill="${c}" stroke="#3b2a14" stroke-width="2"/><circle cx="12" cy="13" r="2" fill="rgba(255,255,255,.6)"/><path d="M9,22 Q7,32 10,42 M17,22 Q19,34 16,44 M24,22 Q26,32 22,42" stroke="${c}" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`,
  rpstar: `<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M15,2 L18.6,11 L28,11.6 L20.8,17.8 L23,27.4 L15,22.2 L7,27.4 L9.2,17.8 L2,11.6 L11.4,11Z" fill="#ff8f5c" stroke="#3b2a14" stroke-width="2" stroke-linejoin="round"/></svg>`,
  sign: `<svg viewBox="0 0 40 56" aria-hidden="true"><rect x="18" y="14" width="4" height="42" fill="#7a4a1d" stroke="#3b2a14" stroke-width="1.6"/><path d="M4,4 H28 L36,10 L28,16 H4Z" fill="#ffe36e" stroke="#3b2a14" stroke-width="2"/><path d="M36,22 H12 L4,28 L12,34 H36Z" fill="#ff8f5c" stroke="#3b2a14" stroke-width="2"/></svg>`,
  rpsun: `<svg viewBox="0 0 60 60" aria-hidden="true"><g stroke="#ffe36e" stroke-width="3" stroke-linecap="round" opacity=".9"><path d="M30,2 V10 M30,50 V58 M2,30 H10 M50,30 H58 M10,10 L16,16 M44,44 L50,50 M50,10 L44,16 M16,44 L10,50"/></g><circle cx="30" cy="30" r="13" fill="#fff3a0" stroke="#3b2a14" stroke-width="2"/></svg>`,
});
Object.assign(THEME_SCENES, {
  rockpool: {
    layer() {
      let h = "";
      for (let i = 0; i < 14; i++) { const w = fxRand(9, 24).toFixed(0); h += `<i class="rise" style="--dx:${fxRand(-30, 30).toFixed(0)}px;left:${fxRand(2, 97).toFixed(1)}%;width:${w}px;opacity:.55;text-shadow:none;animation-duration:${fxRand(24, 48).toFixed(0)}s;animation-delay:${(-fxRand(0, 48)).toFixed(0)}s"><svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="5" fill="rgba(255,255,255,.25)" stroke="#3b2a14" stroke-width="1.2"/><circle cx="4" cy="4" r="1.2" fill="#fff"/></svg></i>`; }
      const jc = ["#ff9ad5", "#b69cff", "#ffd36e"];
      for (let i = 0; i < 3; i++) h += `<i class="rise" style="--dx:${fxRand(-40, 40).toFixed(0)}px;left:${fxRand(8, 88).toFixed(1)}%;width:${fxRand(30, 44).toFixed(0)}px;opacity:.4;text-shadow:none;animation-duration:${fxRand(70, 100).toFixed(0)}s;animation-delay:${(-fxRand(0, 90)).toFixed(0)}s">${SCN.rpjelly(jc[i])}</i>`;
      return h;
    },
    banner() {
      let b = `<span class="bgrd" style="background:#f2d48a;height:8px;border-top:2px solid #3b2a14"></span>`;
      b += SBX("bbob", SCN.rpsun, "left:46%;top:-6px;--w:44;animation-duration:9s;opacity:.85");
      const kc = ["#3fb27a", "#2f9a6a", "#58c98c"];
      for (let i = 0; i < 10; i++) b += SBX("bsway", SCN.kelp(pick(kc, i)), `left:${(1 + i * 10.6).toFixed(0)}%;bottom:7px;--w:${(14 + (i % 3) * 4)};animation-delay:${(-i * .7).toFixed(1)}s`);
      b += SBX("", SCN.teapothouse, "left:14%;bottom:7px;--w:50") + SBX("", SCN.bootcafe, "left:56%;bottom:7px;--w:44") + SBX("", SCN.shellhut, "left:80%;bottom:7px;--w:40");
      b += SBX("", SCN.sign, "left:36%;bottom:7px;--w:22");
      b += SBX("bsway", SCN.anemone("#ff5c9a"), "left:30%;bottom:7px;--w:22") + SBX("bsway", SCN.anemone("#7a5cff"), "left:70%;bottom:7px;--w:20;animation-delay:-1s") + SBX("", SCN.rpstar, "left:6%;bottom:6px;--w:18");
      b += SBX("bbob", SCN.rpjelly("#ff9ad5"), "left:24%;top:2px;--w:20;animation-duration:7s") + SBX("bbob", SCN.rpjelly("#b69cff"), "left:68%;top:4px;--w:22;animation-duration:8.5s;animation-delay:-2s");
      for (let i = 0; i < 9; i++) b += `<i class="bubble" style="left:${fxRand(3, 96).toFixed(0)}%;animation-duration:${fxRand(4, 8).toFixed(1)}s;animation-delay:${(-fxRand(0, 8)).toFixed(1)}s;border:2px solid #3b2a14;background:rgba(255,255,255,.35)"></i>`;
      return b;
    },
  },
});

/* Flash Sale: a generic bargain-marketplace look (discount tags, parcels, cart, countdown). No brand marks. */
Object.assign(SCN, {
  tag: (t, c) => `<svg viewBox="0 0 56 30" aria-hidden="true"><path d="M2,15 L12,3 H52 a2,2 0 0 1 2,2 V25 a2,2 0 0 1 -2,2 H12Z" fill="${c}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="15" r="2.4" fill="#fff"/><text x="33" y="20.5" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="13" fill="#fff">${t}</text></svg>`,
  parcel: `<svg viewBox="0 0 40 34" aria-hidden="true"><path d="M2,10 L20,2 L38,10 V28 L20,32 L2,28Z" fill="#d9a05b" stroke="#7a5424" stroke-width="1.6" stroke-linejoin="round"/><path d="M2,10 L20,16 L38,10 M20,16 V32" fill="none" stroke="#7a5424" stroke-width="1.4"/><path d="M12,6 L28,12 V17 L12,11Z" fill="#f5e6c8" stroke="#7a5424" stroke-width="1"/></svg>`,
  cart: `<svg viewBox="0 0 48 38" aria-hidden="true"><path d="M2,3 H9 L14,26 H38 L43,9 H11" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M12,12 H41 L37,24 H15Z" fill="rgba(255,255,255,.22)"/><circle cx="18" cy="33" r="3.6" fill="#fff"/><circle cx="35" cy="33" r="3.6" fill="#fff"/></svg>`,
  bolt2: `<svg viewBox="0 0 24 34" aria-hidden="true"><path d="M14,1 L3,19 H11 L8,33 L21,13 H13Z" fill="#ffe14d" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
  gift: (c) => `<svg viewBox="0 0 34 34" aria-hidden="true"><rect x="3" y="12" width="28" height="20" rx="2" fill="${c}" stroke="#fff" stroke-width="1.4"/><rect x="1" y="8" width="32" height="7" rx="2" fill="${c}" stroke="#fff" stroke-width="1.4"/><path d="M17,8 V32" stroke="#fff" stroke-width="3"/><path d="M17,8 C10,0 5,6 17,8 C29,6 24,0 17,8Z" fill="#ffe14d" stroke="#fff" stroke-width="1.2"/></svg>`,
  timer: `<svg viewBox="0 0 88 28" aria-hidden="true"><g font-family="Courier New,monospace" font-weight="700" font-size="17" text-anchor="middle"><rect x="1" y="2" width="24" height="24" rx="4" fill="#1a1a1a"/><rect x="32" y="2" width="24" height="24" rx="4" fill="#1a1a1a"/><rect x="63" y="2" width="24" height="24" rx="4" fill="#1a1a1a"/><text x="13" y="20" fill="#fff">02</text><text x="44" y="20" fill="#fff">59</text><text x="75" y="20" fill="#ffe14d">59</text><text x="28.5" y="19" fill="#1a1a1a" font-size="15">:</text><text x="59.5" y="19" fill="#1a1a1a" font-size="15">:</text></g></svg>`,
  conf: (c) => `<svg viewBox="0 0 10 14" aria-hidden="true"><rect x="1" y="1" width="8" height="12" rx="1.5" fill="${c}"/></svg>`,
});
Object.assign(THEME_SCENES, {
  flashsale: {
    layer() {
      const cols = ["#ffd23f", "#ff5a5f", "#ffffff", "#3ddc97", "#ff9a3c"]; let h = "";
      for (let i = 0; i < 22; i++) h += `<i class="fall" style="left:${fxRand(0, 98).toFixed(1)}%;width:${fxRand(6, 11).toFixed(0)}px;opacity:.7;animation-duration:${fxRand(14, 26).toFixed(1)}s,${fxRand(3, 5).toFixed(1)}s;animation-delay:${(-fxRand(0, 26)).toFixed(1)}s,${(-fxRand(0, 5)).toFixed(1)}s;--sway:${fxRand(20, 60).toFixed(0)}px">${SCN.conf(pick(cols, i))}</i>`;
      for (let i = 0; i < 3; i++) h += `<span class="xing" style="top:${(18 + i * 28)}%;animation-duration:${(60 + i * 20)}s;animation-delay:${(-i * 22)}s;--w:${44 + i * 6};opacity:.25">${SCN.parcel}</span>`;
      return h;
    },
    banner() {
      let b = `<span class="bgrd" style="background:rgba(255,255,255,.18);height:6px"></span>`;
      b += SBX("bbob", SCN.cart, "left:3%;top:12px;--w:46;animation-duration:5s");
      b += SBX("btw", SCN.tag("-70%", "#e8262d"), "left:14%;top:6px;--w:62;transform:rotate(-6deg)") + SBX("btw", SCN.tag("SALE", "#ff9a00"), "left:44%;top:30px;--w:58;transform:rotate(5deg)") + SBX("btw", SCN.tag("-50%", "#e8262d"), "left:72%;top:6px;--w:56;transform:rotate(-4deg)");
      b += SBX("bbob", SCN.timer, "left:28%;top:12px;--w:100;animation-duration:6s");
      b += SBX("bbob", SCN.gift("#ff4d6d"), "left:57%;top:12px;--w:30;animation-duration:4.5s") + SBX("bbob", SCN.gift("#7b5cff"), "left:90%;top:14px;--w:28;animation-duration:5.5s;animation-delay:-1s");
      b += SBX("btw", SCN.bolt2, "left:41%;top:4px;--w:16") + SBX("btw", SCN.bolt2, "left:69%;top:30px;--w:14;animation-delay:-1.5s");
      for (let i = 0; i < 3; i++) b += SBX("bcross", SCN.parcel, `left:0;top:${28 + (i % 2) * 6}px;--w:${28 + i * 3};--still:${(10 + i * 30)}%;animation-duration:${(16 + i * 4)}s;animation-delay:${(-i * 5)}s`);
      return b;
    },
  },
});

/* Wizard Academy: a generic magic-school look (candlelit castle, floating candles, potions, spellbooks). Original artwork. */
Object.assign(SCN, {
  candle: `<svg viewBox="0 0 16 44" aria-hidden="true"><path d="M8,2 C3,9 4,13 8,15 C12,13 13,9 8,2Z" fill="#ffd36e"><animate attributeName="opacity" values="1;.7;1;.85;1" dur="1.6s" repeatCount="indefinite"/></path><path d="M8,6 C6,10 7,12 8,13 C9,12 10,10 8,6Z" fill="#fff4c2"/><rect x="4" y="15" width="8" height="28" rx="1.5" fill="#f3ead2" stroke="#c9b98c" stroke-width="1"/><path d="M4,22 q2,4 4,0 q2,5 4,0" fill="#fffaf0" stroke="#c9b98c" stroke-width=".6"/></svg>`,
  hat: `<svg viewBox="0 0 44 40" aria-hidden="true"><path d="M2,36 Q22,28 42,36 Q22,40 2,36Z" fill="#3a2a66" stroke="#1d1438" stroke-width="1.4"/><path d="M12,32 Q18,14 24,2 Q26,14 32,32 Q22,34 12,32Z" fill="#4a3688" stroke="#1d1438" stroke-width="1.4"/><path d="M13,29 Q22,32 31,29" fill="none" stroke="#d4a64a" stroke-width="3"/><rect x="19.5" y="26" width="5" height="6" rx="1" fill="none" stroke="#d4a64a" stroke-width="1.4"/></svg>`,
  potion: (c) => `<svg viewBox="0 0 26 36" aria-hidden="true"><path d="M10,2 H16 V10 L23,26 Q25,34 13,34 Q1,34 3,26 L10,10Z" fill="rgba(200,220,255,.18)" stroke="#bcb4e0" stroke-width="1.4" stroke-linejoin="round"/><path d="M5,24 L21,24 Q24,33 13,33 Q2,33 5,24Z" fill="${c}"/><rect x="9" y="0" width="8" height="4" rx="1" fill="#8a5a2c"/><circle cx="11" cy="20" r="1.6" fill="${c}" opacity=".7"/><circle cx="16" cy="16" r="1.2" fill="${c}" opacity=".7"/></svg>`,
  tome: (c) => `<svg viewBox="0 0 38 30" aria-hidden="true"><rect x="2" y="3" width="34" height="24" rx="2" fill="${c}" stroke="#1d1438" stroke-width="1.4"/><rect x="2" y="23" width="34" height="4" fill="#f3ead2"/><path d="M8,3 V23" stroke="#d4a64a" stroke-width="2"/><circle cx="23" cy="13" r="5" fill="none" stroke="#d4a64a" stroke-width="1.4"/><path d="M23,8.4 V17.6 M18.4,13 H27.6" stroke="#d4a64a" stroke-width="1"/></svg>`,
  bigcastle: (() => {
    let t = "", w = "";
    const tw = [[20,70,26,150],[70,40,22,180],[118,90,30,120],[190,30,34,200],[262,70,24,150],[318,50,30,170],[380,100,26,110],[430,60,28,160],[490,36,24,190],[540,80,26,130],[590,56,22,170]];
    tw.forEach(([x, y, wd, h], i) => {
      t += `<rect x="${x}" y="${y}" width="${wd}" height="${h}"/><path d="M${x - 4},${y} L${x + wd / 2},${y - 38 - (i % 3) * 8} L${x + wd + 4},${y}Z"/>`;
      for (let k = 0; k < Math.floor(h / 34); k++) if ((i + k) % 3 !== 0) w += `<rect x="${x + wd / 2 - 2}" y="${y + 12 + k * 30}" width="4" height="9" rx="2"><animate attributeName="opacity" values="1;.6;1" dur="${(3 + ((i + k) % 4)).toFixed(1)}s" repeatCount="indefinite"/></rect>`;
    });
    return `<svg viewBox="0 0 640 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="bcg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1f5c"/><stop offset="1" stop-color="#0d0920"/></linearGradient></defs><rect x="0" y="170" width="640" height="90" fill="url(#bcg)"/><g fill="url(#bcg)" stroke="#3a2d6e" stroke-width="1.2">${t}</g><path d="M0,240 Q160,200 320,238 T640,230 V260 H0Z" fill="#0b0818"/><g fill="#ffd36e">${w}</g><path d="M236,260 V196 a30,30 0 0 1 60,0 V260Z" fill="#0b0818" stroke="#3a2d6e" stroke-width="1.2"/></svg>`;
  })(),
  keep: `<svg viewBox="0 0 150 60" aria-hidden="true"><g fill="#120d26" stroke="#2c2056" stroke-width="1"><rect x="4" y="30" width="26" height="30"/><path d="M2,30 L17,6 L32,30Z"/><rect x="44" y="18" width="20" height="42"/><path d="M42,18 L54,0 L66,18Z"/><rect x="62" y="34" width="46" height="26"/><rect x="62" y="30" width="6" height="6"/><rect x="72" y="30" width="6" height="6"/><rect x="82" y="30" width="6" height="6"/><rect x="92" y="30" width="6" height="6"/><rect x="102" y="30" width="6" height="6"/><rect x="112" y="22" width="22" height="38"/><path d="M110,22 L123,2 L136,22Z"/><rect x="136" y="38" width="12" height="22"/></g><g fill="#ffd36e"><rect x="15" y="38" width="4" height="7"/><rect x="51" y="28" width="4" height="8"/><rect x="51" y="42" width="4" height="8"/><rect x="72" y="42" width="4" height="7"/><rect x="88" y="42" width="4" height="7"/><rect x="120" y="30" width="4" height="8"/><rect x="120" y="44" width="4" height="8"/><rect x="141" y="46" width="3" height="6"/></g></svg>`,
  wand: `<svg viewBox="0 0 44 12" aria-hidden="true"><path d="M2,10 L36,4" stroke="#5a3a1c" stroke-width="3" stroke-linecap="round"/><path d="M2,10 L9,8.6" stroke="#2a1a0c" stroke-width="3.4" stroke-linecap="round"/><path d="M40,2 L41,5 L44,6 L41,7 L40,10 L39,7 L36,6 L39,5Z" fill="#ffe9a0"/></svg>`,
});
Object.assign(THEME_SCENES, {
  wizard: {
    layer() {
      let h = "";
      for (let i = 0; i < 30; i++) h += `<i class="twk" style="left:${fxRand(1, 98).toFixed(1)}%;top:${fxRand(2, 96).toFixed(1)}%;font-size:${fxRand(5, 13).toFixed(0)}px;color:${pick(["#ffe9a0", "#ffffff", "#cdb8ff"], i)};animation-duration:${fxRand(3, 7).toFixed(1)}s;animation-delay:${(-fxRand(0, 7)).toFixed(1)}s">${i % 5 === 4 ? "&#10022;" : "&#8226;"}</i>`;
      for (let i = 0; i < 7; i++) h += `<i class="rise" style="--dx:${fxRand(-25, 25).toFixed(0)}px;left:${fxRand(3, 95).toFixed(1)}%;width:${fxRand(14, 20).toFixed(0)}px;opacity:.55;text-shadow:none;animation-duration:${fxRand(60, 100).toFixed(0)}s;animation-delay:${(-fxRand(0, 90)).toFixed(0)}s;filter:drop-shadow(0 0 6px rgba(255,211,110,.8))">${SCN.candle}</i>`;
      h += `<i class="shoot" style="top:10%;left:30%;animation-delay:-3s"></i>`;
      h = `<span style="position:absolute;left:0;right:0;bottom:0;height:36vh;min-height:200px;opacity:.3;line-height:0;pointer-events:none">${SCN.bigcastle.replace("<svg ", '<svg style="width:100%;height:100%;display:block" ')}</span>` + h;
      return h;
    },
    banner() {
      let b = `<span class="bgrd" style="background:#0b0818;height:7px"></span>`;
      for (let i = 0; i < 10; i++) b += `<i class="twk" style="position:absolute;left:${fxRand(1, 98).toFixed(0)}%;top:${fxRand(3, 40).toFixed(0)}px;font-size:7px;color:#fff;animation-duration:${fxRand(3, 6).toFixed(1)}s;animation-delay:${(-fxRand(0, 6)).toFixed(1)}s">&#8226;</i>`;
      b += SBX("", SCN.keep, "left:30%;bottom:6px;--w:240");
      b += SBX("btw", `<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="11" fill="#fff6c8"/><circle cx="11" cy="12" r="2" fill="#e8dca0"/><circle cx="19" cy="18" r="2.4" fill="#e8dca0"/></svg>`, "left:80%;top:2px;--w:26");
      const cd = [4, 14, 24, 62, 72, 86];
      cd.forEach((p, i) => b += SBX("bbob", SCN.candle, `left:${p}%;top:${2 + (i % 3) * 6}px;--w:${12 + (i % 2) * 2};animation-duration:${(4 + i * .7).toFixed(1)}s;animation-delay:${(-i * .9).toFixed(1)}s;filter:drop-shadow(0 0 5px rgba(255,211,110,.8))`));
      b += SBX("bbob", SCN.hat, "left:17%;top:10px;--w:38;animation-duration:7s");
      b += SBX("bbob", SCN.potion("#8a5cff"), "left:26%;top:22px;--w:20;animation-duration:5s") + SBX("bbob", SCN.potion("#3ddc97"), "left:56%;top:24px;--w:18;animation-duration:6s;animation-delay:-2s");
      b += SBX("bbob", SCN.tome("#6b1f3a"), "left:48%;top:10px;--w:32;animation-duration:6.5s") + SBX("bbob", SCN.tome("#1f4a6b"), "left:92%;top:24px;--w:28;animation-duration:7s;animation-delay:-1s");
      b += SBX("bbob", SCN.wand, "left:68%;top:24px;--w:44;animation-duration:4s;transform:rotate(-14deg)");
      return b;
    },
  },
});

/* Hospital Pharmacy: clean green/teal dispensary look (shelves, medicine boxes, capsules, mortar, pharmacy cross, blister packs). */
Object.assign(SCN, {
  gcross: `<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M10,2 H20 V10 H28 V20 H20 V28 H10 V20 H2 V10 H10Z" fill="#1fa06b" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
  phcapsule: (a, b) => `<svg viewBox="0 0 30 12" aria-hidden="true"><rect x="1" y="1" width="28" height="10" rx="5" fill="${b}"/><path d="M15,1 H6 a5,5 0 0 0 0,10 H15Z" fill="${a}"/><rect x="4" y="3" width="10" height="2" rx="1" fill="rgba(255,255,255,.5)"/></svg>`,
  tablet: (c) => `<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="${c}" stroke="rgba(0,0,0,.18)" stroke-width="1"/><path d="M3,8 H13" stroke="rgba(0,0,0,.25)" stroke-width="1.2"/></svg>`,
  medbox: (c) => `<svg viewBox="0 0 34 24" aria-hidden="true"><rect x="1" y="1" width="32" height="22" rx="2" fill="${c}" stroke="rgba(0,0,0,.25)" stroke-width="1"/><rect x="1" y="1" width="9" height="22" fill="rgba(255,255,255,.35)"/><rect x="13" y="6" width="16" height="3" rx="1" fill="rgba(255,255,255,.85)"/><rect x="13" y="12" width="10" height="2" rx="1" fill="rgba(255,255,255,.6)"/><path d="M4,9 h3 M5.5,7.5 v3" stroke="#fff" stroke-width="1.4"/></svg>`,
  bottle: (c) => `<svg viewBox="0 0 20 34" aria-hidden="true"><rect x="3" y="1" width="14" height="6" rx="1.5" fill="#fff" stroke="rgba(0,0,0,.25)" stroke-width="1"/><rect x="2" y="7" width="16" height="26" rx="3" fill="${c}" stroke="rgba(0,0,0,.25)" stroke-width="1"/><rect x="4" y="14" width="12" height="12" rx="1" fill="#fff"/><path d="M10,16 v8 M6,20 h8" stroke="${c}" stroke-width="2"/></svg>`,
  blister: `<svg viewBox="0 0 44 30" aria-hidden="true"><rect x="1" y="1" width="42" height="28" rx="3" fill="#dfe7ee" stroke="#9aa9b8" stroke-width="1.2"/><g fill="#fff" stroke="#9aa9b8" stroke-width="1"><rect x="5" y="5" width="8" height="9" rx="4"/><rect x="15" y="5" width="8" height="9" rx="4"/><rect x="25" y="5" width="8" height="9" rx="4"/><rect x="35" y="5" width="6" height="9" rx="3"/><rect x="5" y="16" width="8" height="9" rx="4"/><rect x="15" y="16" width="8" height="9" rx="4"/><rect x="25" y="16" width="8" height="9" rx="4"/></g><g fill="#ff7a59"><rect x="7" y="7" width="4" height="5" rx="2"/><rect x="17" y="7" width="4" height="5" rx="2"/><rect x="27" y="7" width="4" height="5" rx="2"/><rect x="7" y="18" width="4" height="5" rx="2"/><rect x="17" y="18" width="4" height="5" rx="2"/></g></svg>`,
  mortar: `<svg viewBox="0 0 44 40" aria-hidden="true"><path d="M4,18 H40 Q40,36 22,36 Q4,36 4,18Z" fill="#e9eef2" stroke="#8fa0b0" stroke-width="1.6"/><rect x="14" y="36" width="16" height="3" rx="1" fill="#8fa0b0"/><path d="M26,16 L38,2" stroke="#8fa0b0" stroke-width="5" stroke-linecap="round"/><path d="M26,16 L38,2" stroke="#e9eef2" stroke-width="2.6" stroke-linecap="round"/></svg>`,
  rxpad: `<svg viewBox="0 0 30 40" aria-hidden="true"><rect x="2" y="4" width="26" height="34" rx="2" fill="#fff" stroke="#9aa9b8" stroke-width="1.4"/><rect x="9" y="1" width="12" height="6" rx="2" fill="#1fa06b"/><text x="7" y="22" font-family="Georgia,serif" font-weight="700" font-size="14" fill="#1fa06b">R</text><text x="14" y="26" font-family="Georgia,serif" font-weight="700" font-size="10" fill="#1fa06b">x</text><path d="M7,30 H23 M7,34 H17" stroke="#9aa9b8" stroke-width="1.4"/></svg>`,
  phshelf: () => {
    const cs = ["#1fa06b", "#2b8bd6", "#f29a2e", "#8a63d2", "#e0524d", "#12a8c4"];
    let h = "";
    for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) h += `<rect x="${4 + i * 19}" y="${6 + r * 28}" width="16" height="20" rx="1.5" fill="${cs[(i + r * 2) % cs.length]}"/><rect x="${4 + i * 19}" y="${6 + r * 28}" width="5" height="20" fill="rgba(255,255,255,.35)"/><rect x="${11 + i * 19}" y="${12 + r * 28}" width="7" height="2" fill="rgba(255,255,255,.8)"/>`;
    return `<svg viewBox="0 0 236 60" aria-hidden="true">${h}<rect x="0" y="26" width="236" height="3" fill="#b8c4cf"/><rect x="0" y="54" width="236" height="4" fill="#b8c4cf"/></svg>`;
  },
});
Object.assign(THEME_SCENES, {
  hospharm: {
    layer() {
      let h = "";
      const cols = [["#1fa06b", "#fff"], ["#2b8bd6", "#fff"], ["#f29a2e", "#fff"], ["#e0524d", "#fff"], ["#8a63d2", "#fff"]];
      for (let i = 0; i < 14; i++) { const c = cols[i % 5]; h += `<i class="fall" style="left:${fxRand(0, 98).toFixed(1)}%;width:${fxRand(18, 28).toFixed(0)}px;opacity:.55;animation-duration:${fxRand(20, 36).toFixed(1)}s,${fxRand(4, 6).toFixed(1)}s;animation-delay:${(-fxRand(0, 36)).toFixed(1)}s,${(-fxRand(0, 6)).toFixed(1)}s;--sway:${fxRand(20, 50).toFixed(0)}px">${i % 3 === 0 ? SCN.tablet(pick(["#fff", "#ffe08a", "#ffb3a7"], i)) : SCN.phcapsule(c[0], c[1])}</i>`; }
      for (let i = 0; i < 4; i++) h += `<i class="rise" style="--dx:${fxRand(-20, 20).toFixed(0)}px;left:${fxRand(4, 92).toFixed(1)}%;width:${fxRand(16, 22).toFixed(0)}px;opacity:.18;text-shadow:none;animation-duration:${fxRand(70, 100).toFixed(0)}s;animation-delay:${(-fxRand(0, 90)).toFixed(0)}s">${SCN.gcross}</i>`;
      return h;
    },
    banner() {
      let b = `<span class="bgrd" style="background:#c9d4de;height:6px"></span>`;
      b += SBX("", SCN.phshelf(), "left:2%;bottom:6px;--w:230") + SBX("", SCN.phshelf(), "left:60%;bottom:6px;--w:230");
      b += SBX("bbob", SCN.gcross, "left:44%;top:6px;--w:34;animation-duration:5s");
      b += SBX("bbob", SCN.rxpad, "left:33%;top:8px;--w:26;animation-duration:6s") + SBX("bbob", SCN.mortar, "left:51%;top:10px;--w:36;animation-duration:7s;animation-delay:-1s");
      b += SBX("bbob", SCN.blister, "left:27%;top:12px;--w:34;animation-duration:5.5s;animation-delay:-2s") + SBX("bbob", SCN.bottle("#ffb347"), "left:93%;top:6px;--w:16;animation-duration:6s");
      for (let i = 0; i < 3; i++) b += SBX("bcross", SCN.phcapsule(pick(["#1fa06b", "#2b8bd6", "#e0524d"], i), "#fff"), `left:0;top:${14 + i * 12}px;--w:26;--still:${(34 + i * 6)}%;animation-duration:${(22 + i * 5)}s;animation-delay:${(-i * 7)}s`);
      return b;
    },
  },
});

/* Clinical Informatics: a dark data/health-IT look (record screens, database stacks, network nodes, queries). Generic artwork. */
Object.assign(SCN, {
  screen: `<svg viewBox="0 0 58 44" aria-hidden="true"><rect x="2" y="2" width="54" height="34" rx="3" fill="#0b1626" stroke="#3aa6ff" stroke-width="1.6"/><path d="M22,40 H36 M29,36 V40" stroke="#3aa6ff" stroke-width="2.4"/><rect x="6" y="6" width="22" height="3" fill="#35d6b0"/><rect x="6" y="12" width="16" height="2" fill="#3aa6ff" opacity=".8"/><rect x="6" y="17" width="20" height="2" fill="#3aa6ff" opacity=".8"/><path d="M32,28 L38,20 L43,25 L51,12" fill="none" stroke="#35d6b0" stroke-width="2" stroke-linejoin="round"/><rect x="32" y="30" width="3" height="3" fill="#3aa6ff"/><rect x="38" y="28" width="3" height="5" fill="#3aa6ff"/><rect x="44" y="26" width="3" height="7" fill="#3aa6ff"/></svg>`,
  dbase: `<svg viewBox="0 0 34 40" aria-hidden="true"><g fill="#102a48" stroke="#3aa6ff" stroke-width="1.5"><path d="M3,8 V30 C3,36 31,36 31,30 V8"/><ellipse cx="17" cy="8" rx="14" ry="5"/><path d="M3,15 C3,21 31,21 31,15 M3,22 C3,28 31,28 31,22" fill="none"/></g><circle cx="26" cy="19" r="1.4" fill="#35d6b0"/><circle cx="26" cy="27" r="1.4" fill="#35d6b0"/></svg>`,
  rack: `<svg viewBox="0 0 30 46" aria-hidden="true"><rect x="2" y="2" width="26" height="42" rx="2" fill="#0d1d33" stroke="#3aa6ff" stroke-width="1.4"/><g fill="#16355a" stroke="#3aa6ff" stroke-width=".8"><rect x="5" y="6" width="20" height="7"/><rect x="5" y="16" width="20" height="7"/><rect x="5" y="26" width="20" height="7"/><rect x="5" y="36" width="20" height="5"/></g><circle cx="22" cy="9.5" r="1.3" fill="#35d6b0"/><circle cx="22" cy="19.5" r="1.3" fill="#ffb020"/><circle cx="22" cy="29.5" r="1.3" fill="#35d6b0"/><path d="M8,9.5 H16 M8,19.5 H16 M8,29.5 H16" stroke="#3aa6ff" stroke-width="1"/></svg>`,
  netgraph: `<svg viewBox="0 0 80 46" aria-hidden="true"><g stroke="#3aa6ff" stroke-width="1.2" opacity=".8" fill="none"><path d="M8,30 L26,10 L48,24 L70,8 M26,10 L38,38 L48,24 M38,38 L66,36 L70,8 M8,30 L38,38"/></g><g fill="#0b1626" stroke="#35d6b0" stroke-width="1.6"><circle cx="8" cy="30" r="4"/><circle cx="26" cy="10" r="4"/><circle cx="48" cy="24" r="5"/><circle cx="70" cy="8" r="4"/><circle cx="38" cy="38" r="4"/><circle cx="66" cy="36" r="4"/></g><circle cx="48" cy="24" r="2" fill="#35d6b0"><animate attributeName="opacity" values="1;.2;1" dur="2s" repeatCount="indefinite"/></circle></svg>`,
  barcode: `<svg viewBox="0 0 54 30" aria-hidden="true"><rect x="1" y="1" width="52" height="28" rx="3" fill="#e9f2fb"/><g fill="#0b1626"><rect x="6" y="5" width="2" height="16"/><rect x="10" y="5" width="1" height="16"/><rect x="13" y="5" width="3" height="16"/><rect x="18" y="5" width="1" height="16"/><rect x="21" y="5" width="2" height="16"/><rect x="25" y="5" width="3" height="16"/><rect x="30" y="5" width="1" height="16"/><rect x="33" y="5" width="2" height="16"/><rect x="37" y="5" width="1" height="16"/><rect x="40" y="5" width="3" height="16"/><rect x="45" y="5" width="2" height="16"/></g><rect x="3" y="12" width="48" height="1.6" fill="#e0524d"><animate attributeName="y" values="5;20;5" dur="2.4s" repeatCount="indefinite"/></rect><text x="27" y="27" text-anchor="middle" font-family="Courier New,monospace" font-size="5" fill="#0b1626">0 5012 3456 78</text></svg>`,
  flow: `<svg viewBox="0 0 80 40" aria-hidden="true"><g fill="#0b1626" stroke="#3aa6ff" stroke-width="1.5"><rect x="2" y="14" width="18" height="12" rx="2"/><path d="M34,20 L44,8 L54,20 L44,32Z"/><rect x="60" y="14" width="18" height="12" rx="2" stroke="#35d6b0"/></g><path d="M20,20 H34 M54,20 H60" stroke="#3aa6ff" stroke-width="1.4"/><path d="M58,18 l3,2 l-3,2" fill="#3aa6ff"/><path d="M32,18 l3,2 l-3,2" fill="#3aa6ff"/></svg>`,
  query: (t) => `<svg viewBox="0 0 120 16" aria-hidden="true"><text x="2" y="12" font-family="Courier New,monospace" font-weight="700" font-size="11" fill="#35d6b0">${t}</text></svg>`,
});
Object.assign(THEME_SCENES, {
  clinfo: {
    layer() {
      let h = "";
      const q = ["SELECT * FROM patients", "GET /fhir/Medication", "{ \"status\": \"active\" }", "HL7 ADT^A01", "WHERE dose > 0", "JOIN orders ON id", "0110 1001 1100", "COMMIT;", "ICD-10 | SNOMED CT", "POST /api/orders"];
      for (let i = 0; i < 10; i++) h += `<i class="rise" style="--dx:0px;left:${fxRand(2, 82).toFixed(1)}%;font:600 12px 'Courier New',monospace;color:${i % 3 === 0 ? "#3aa6ff" : "#35d6b0"};opacity:.3;text-shadow:none;white-space:nowrap;animation-duration:${fxRand(50, 90).toFixed(0)}s;animation-delay:${(-fxRand(0, 85)).toFixed(0)}s">${q[i]}</i>`;
      for (let i = 0; i < 14; i++) h += `<i class="twk" style="left:${fxRand(1, 98).toFixed(1)}%;top:${fxRand(2, 96).toFixed(1)}%;font-size:6px;color:#3aa6ff;animation-duration:${fxRand(3, 6).toFixed(1)}s;animation-delay:${(-fxRand(0, 6)).toFixed(1)}s">&#9632;</i>`;
      return h;
    },
    banner() {
      let b = `<span class="bgrid" style="opacity:.55;background-image:linear-gradient(rgba(58,166,255,.5) 1px,transparent 1px),linear-gradient(90deg,rgba(58,166,255,.5) 1px,transparent 1px);background-color:rgba(8,20,40,.55)"></span>`;
      b += SBX("bbob", SCN.screen, "left:3%;top:8px;--w:56;animation-duration:7s") + SBX("bbob", SCN.dbase, "left:14%;top:12px;--w:32;animation-duration:6s;animation-delay:-1s");
      b += SBX("bbob", SCN.rack, "left:22%;top:8px;--w:32;animation-duration:8s;animation-delay:-2s") + SBX("bbob", SCN.netgraph, "left:32%;top:8px;--w:86;animation-duration:9s");
      b += SBX("btw", SCN.query("SELECT dose"), "left:50%;top:6px;--w:100") + SBX("btw", SCN.query("FROM orders;"), "left:50%;top:22px;--w:96;animation-delay:-1.5s");
      b += SBX("bbob", SCN.flow, "left:62%;top:14px;--w:82;animation-duration:7s") + SBX("bbob", SCN.barcode, "left:78%;top:12px;--w:56;animation-duration:6s");
      b += SBX("bbob", SCN.screen, "left:90%;top:8px;--w:50;animation-duration:7.5s;animation-delay:-3s");
      for (let i = 0; i < 3; i++) b += SBX("bcross", SCN.tablet ? `<svg viewBox="0 0 10 10"><rect x="1" y="1" width="8" height="8" fill="#35d6b0"/></svg>` : "", `left:0;top:${40 + (i % 2) * 6}px;--w:6;--still:${(40 + i * 8)}%;animation-duration:${(12 + i * 3)}s;animation-delay:${(-i * 4)}s`);
      return b;
    },
  },
});

/* The Bee List: honey-and-hive theme built around the supplied bee illustration (bee.png). The wings are a clipped copy that flaps. */
Object.assign(SCN, {
  beeimg: `<span class="beeimg"><img src="bee.png" alt="" draggable="false"><img class="bw" src="bee.png" alt="" draggable="false"></span>`,
  beehex: (c) => `<svg viewBox="0 0 28 32" aria-hidden="true"><path d="M14,1 L26,8 V24 L14,31 L2,24 V8Z" fill="${c}" stroke="#b97d00" stroke-width="1.6" stroke-linejoin="round"/><path d="M14,8 L20,11.5 V19 L14,22.5 L8,19 V11.5Z" fill="rgba(255,255,255,.35)"/></svg>`,
  skep: `<svg viewBox="0 0 48 50" aria-hidden="true"><path d="M6,48 Q2,10 24,3 Q46,10 42,48Z" fill="#e9a824" stroke="#7a4a05" stroke-width="2"/><path d="M5,38 Q24,43 43,38 M7,27 Q24,32 41,27 M12,16 Q24,20 36,16" fill="none" stroke="#7a4a05" stroke-width="1.8"/><ellipse cx="24" cy="40" rx="7" ry="8" fill="#3a2403"/></svg>`,
  honeypot: `<svg viewBox="0 0 36 38" aria-hidden="true"><path d="M8,6 H28 V10 Q36,14 34,28 Q32,36 18,36 Q4,36 2,28 Q0,14 8,10Z" fill="#c98a1b" stroke="#7a4a05" stroke-width="1.8"/><rect x="7" y="3" width="22" height="6" rx="2" fill="#8a5a12" stroke="#7a4a05" stroke-width="1.6"/><rect x="8" y="16" width="20" height="12" rx="2" fill="#fff3c4"/><text x="18" y="25" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="7" fill="#7a4a05">HONEY</text><path d="M6,10 Q10,16 7,22" fill="none" stroke="#ffd84d" stroke-width="2" opacity=".7"/></svg>`,
  beedrop: `<svg viewBox="0 0 12 18" aria-hidden="true"><path d="M6,1 C2,8 1,11 1,13 a5,5 0 0 0 10,0 C11,11 10,8 6,1Z" fill="#f2a900" stroke="#b97d00" stroke-width="1"/><ellipse cx="4.6" cy="12" rx="1.1" ry="1.8" fill="rgba(255,255,255,.6)"/></svg>`,
});
Object.assign(THEME_SCENES, {
  beelist: {
    layer() {
      let h = "";
      for (let i = 0; i < 8; i++) h += `<i class="rise" style="--dx:${fxRand(-25, 25).toFixed(0)}px;left:${fxRand(3, 95).toFixed(1)}%;width:${fxRand(20, 34).toFixed(0)}px;opacity:.22;text-shadow:none;animation-duration:${fxRand(60, 100).toFixed(0)}s;animation-delay:${(-fxRand(0, 90)).toFixed(0)}s">${SCN.beehex(pick(["#ffd84d", "#f2b705", "#ffe58a"], i))}</i>`;
      h += `<span class="bbob" style="position:absolute;right:2%;bottom:2%;width:150px;line-height:0;animation-duration:5s;opacity:.95">${SCN.beeimg}</span>`;
      return h;
    },
    banner() {
      let b = `<span class="bgrd" style="background:#7a4a05;height:6px"></span>`;
      b += SBX("bbob", SCN.beeimg, "left:2%;top:0;--w:82;animation-duration:4s");
      b += SBX("", SCN.skep, "left:22%;bottom:6px;--w:38") + SBX("", SCN.honeypot, "left:70%;bottom:6px;--w:30");
      const fl = [["#ff6b9a", "#fff3a0"], ["#fff", "#f2b705"], ["#b57aff", "#fff3a0"], ["#ff9a3c", "#fff3a0"]];
      for (let i = 0; i < 6; i++) { const f = fl[i % 4]; b += SBX("bsway", SCN.flower(f[0], f[1]), `left:${(31 + i * 6.4).toFixed(0)}%;bottom:5px;--w:${22 + (i % 2) * 6};animation-delay:${(-i * .6).toFixed(1)}s`); }
      for (let i = 0; i < 5; i++) b += SBX("btw", SCN.beehex(pick(["#ffd84d", "#f2b705", "#ffe58a"], i)), `left:${(14 + i * 17).toFixed(0)}%;top:${4 + (i % 2) * 12}px;--w:${14 + (i % 3) * 3};animation-delay:${(-i * .8).toFixed(1)}s`);
      b += SBX("bbob", SCN.beeimg, "left:88%;top:6px;--w:58;transform:scaleX(-1);animation-duration:5s;animation-delay:-1.5s");
      return b;
    },
  },
});

/* NHS Blue: NHS-style blue palette with generic healthcare imagery. No NHS logo, lozenge or wordmark is drawn. */
Object.assign(SCN, {
  hospital: `<svg viewBox="0 0 130 56" aria-hidden="true"><g stroke="#003087" stroke-width="1.4"><rect x="4" y="22" width="34" height="34" fill="#e8f1fb"/><rect x="38" y="8" width="54" height="48" fill="#fff"/><rect x="92" y="26" width="34" height="30" fill="#e8f1fb"/></g><g fill="#005eb8"><rect x="9" y="28" width="6" height="6"/><rect x="21" y="28" width="6" height="6"/><rect x="9" y="40" width="6" height="6"/><rect x="21" y="40" width="6" height="6"/><rect x="44" y="14" width="6" height="6"/><rect x="56" y="14" width="6" height="6"/><rect x="68" y="14" width="6" height="6"/><rect x="80" y="14" width="6" height="6"/><rect x="44" y="26" width="6" height="6"/><rect x="56" y="26" width="6" height="6"/><rect x="68" y="26" width="6" height="6"/><rect x="80" y="26" width="6" height="6"/><rect x="97" y="32" width="6" height="6"/><rect x="109" y="32" width="6" height="6"/><rect x="97" y="44" width="6" height="6"/><rect x="109" y="44" width="6" height="6"/></g><path d="M57,56 V44 a8,8 0 0 1 16,0 V56Z" fill="#003087"/><rect x="60" y="1" width="10" height="3" fill="#e8f1fb"/><path d="M62,3 h6 v8 h-6Z M60,6 h10" fill="#da291c" stroke="#da291c" stroke-width=".5"/></svg>`,
  nhsrainbow: `<svg viewBox="0 0 70 38" aria-hidden="true" fill="none" stroke-width="4"><path d="M4,36 A31,31 0 0 1 66,36" stroke="#e5342b"/><path d="M9,36 A26,26 0 0 1 61,36" stroke="#f7941d"/><path d="M14,36 A21,21 0 0 1 56,36" stroke="#ffd200"/><path d="M19,36 A16,16 0 0 1 51,36" stroke="#3fae49"/><path d="M24,36 A11,11 0 0 1 46,36" stroke="#2b7bdc"/><path d="M29,36 A6,6 0 0 1 41,36" stroke="#7b4fc4"/></svg>`,
  heartpulse: `<svg viewBox="0 0 48 44" aria-hidden="true"><path d="M24,41 C4,28 2,14 10,8 C16,4 22,7 24,13 C26,7 32,4 38,8 C46,14 44,28 24,41Z" fill="#da291c" stroke="#fff" stroke-width="1.6"/><path d="M6,22 H16 L19,14 L24,30 L28,18 L31,22 H42" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round" stroke-dasharray="60" ><animate attributeName="stroke-dashoffset" values="60;0;0;-60" dur="2.8s" repeatCount="indefinite"/></path></svg>`,
  steth: `<svg viewBox="0 0 40 46" aria-hidden="true" fill="none" stroke="#003087" stroke-width="2.6" stroke-linecap="round"><path d="M8,3 V16 a9,9 0 0 0 18,0 V3"/><path d="M17,25 V30 a8,8 0 0 0 16,0 V25"/><circle cx="33" cy="21" r="4.2" fill="#fff"/><path d="M4,3 H12 M22,3 H30"/></svg>`,
  ward: `<svg viewBox="0 0 64 36" aria-hidden="true"><rect x="2" y="12" width="4" height="22" fill="#003087"/><rect x="58" y="22" width="4" height="12" fill="#003087"/><rect x="6" y="22" width="52" height="8" rx="2" fill="#fff" stroke="#003087" stroke-width="1.6"/><path d="M8,22 q4,-10 18,-8 V22Z" fill="#cfe2f7" stroke="#003087" stroke-width="1.4"/><rect x="6" y="30" width="52" height="3" fill="#005eb8"/><circle cx="10" cy="35" r="1.6" fill="#003087"/><circle cx="54" cy="35" r="1.6" fill="#003087"/></svg>`,
  clip: `<svg viewBox="0 0 30 40" aria-hidden="true"><rect x="2" y="5" width="26" height="33" rx="2" fill="#fff" stroke="#003087" stroke-width="1.6"/><rect x="9" y="1" width="12" height="7" rx="2" fill="#005eb8"/><path d="M7,16 l3,3 l6,-6 M7,26 l3,3 l6,-6" fill="none" stroke="#2e9e5b" stroke-width="2"/><path d="M19,18 H25 M19,28 H25" stroke="#9fb6d1" stroke-width="2"/></svg>`,
  bheart: (c) => `<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12,21 C1,13 0,6 5,3 C9,1 11,4 12,7 C13,4 15,1 19,3 C24,6 23,13 12,21Z" fill="${c}"/></svg>`,
});
Object.assign(THEME_SCENES, {
  nhsblue: {
    layer() {
      let h = "";
      for (let i = 0; i < 14; i++) h += `<i class="rise" style="--dx:${fxRand(-25, 25).toFixed(0)}px;left:${fxRand(2, 96).toFixed(1)}%;width:${fxRand(12, 24).toFixed(0)}px;opacity:.28;text-shadow:none;animation-duration:${fxRand(40, 80).toFixed(0)}s;animation-delay:${(-fxRand(0, 80)).toFixed(0)}s">${SCN.bheart(pick(["#005eb8", "#da291c", "#41b6e6", "#ffb81c"], i))}</i>`;
      for (let i = 0; i < 3; i++) h += `<span class="xing" style="top:${(20 + i * 28)}%;animation-duration:${(90 + i * 20)}s;animation-delay:${(-i * 30)}s;--w:${50 + i * 8};opacity:.14">${SCN.nhsrainbow}</span>`;
      return h;
    },
    banner() {
      let b = `<span class="bgrd" style="background:#003087;height:6px"></span>`;
      b += SBX("", SCN.hospital, "left:3%;bottom:6px;--w:150");
      b += SBX("bbob", SCN.nhsrainbow, "left:22%;top:10px;--w:72;animation-duration:8s");
      b += SBX("bbob", SCN.heartpulse, "left:34%;top:8px;--w:44;animation-duration:5s");
      b += SBX("bbob", SCN.steth, "left:44%;top:6px;--w:34;animation-duration:6s;animation-delay:-1s");
      b += SBX("", SCN.ward, "left:54%;bottom:6px;--w:78") + SBX("bbob", SCN.clip, "left:68%;top:8px;--w:28;animation-duration:7s;animation-delay:-2s");
      b += SBX("", SCN.hospital, "left:76%;bottom:6px;--w:120;transform:scaleX(-1)");
      for (let i = 0; i < 8; i++) b += SBX("btw", SCN.bheart(pick(["#fff", "#ffd2d0", "#bfe0ff"], i)), `left:${(8 + i * 12).toFixed(0)}%;top:${4 + (i % 3) * 10}px;--w:${9 + (i % 3) * 3};animation-delay:${(-i * .7).toFixed(1)}s`);
      return b;
    },
  },
});

/* Camo: woodland camouflage with generic field-kit sprites (pines, tent, compass, binoculars, dog tags). */
Object.assign(SCN, {
  cpine: (c) => `<svg viewBox="0 0 30 46" aria-hidden="true"><path d="M15,1 L24,15 H19 L27,28 H20 L29,42 H1 L10,28 H3 L11,15 H6Z" fill="${c}" stroke="#1d2512" stroke-width="1.4" stroke-linejoin="round"/><rect x="13" y="41" width="4" height="5" fill="#4a3516"/></svg>`,
  tent: `<svg viewBox="0 0 56 38" aria-hidden="true"><path d="M2,36 L28,4 L54,36Z" fill="#6b7a3a" stroke="#1d2512" stroke-width="1.8" stroke-linejoin="round"/><path d="M28,4 L20,36 H36Z" fill="#3a4524" stroke="#1d2512" stroke-width="1.4"/><path d="M28,4 V36" stroke="#1d2512" stroke-width="1"/><path d="M0,36 H56" stroke="#1d2512" stroke-width="2"/></svg>`,
  compass: `<svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="15" fill="#2a331a" stroke="#c9b45a" stroke-width="2"/><circle cx="17" cy="17" r="11" fill="#e8e2c4"/><path d="M17,5 L21,17 L17,29 L13,17Z" fill="#fff" stroke="#2a331a" stroke-width=".8"/><path d="M17,5 L21,17 H13Z" fill="#c4372c"/><circle cx="17" cy="17" r="1.8" fill="#2a331a"/><text x="17" y="4.6" text-anchor="middle" font-family="Arial" font-weight="700" font-size="4.2" fill="#2a331a">N</text></svg>`,
  binocs: `<svg viewBox="0 0 44 34" aria-hidden="true"><rect x="3" y="6" width="14" height="26" rx="5" fill="#2f3a1e" stroke="#11160a" stroke-width="1.6"/><rect x="27" y="6" width="14" height="26" rx="5" fill="#2f3a1e" stroke="#11160a" stroke-width="1.6"/><rect x="15" y="14" width="14" height="8" fill="#4b5320" stroke="#11160a" stroke-width="1.4"/><rect x="5" y="1" width="10" height="8" rx="2" fill="#4b5320" stroke="#11160a" stroke-width="1.4"/><rect x="29" y="1" width="10" height="8" rx="2" fill="#4b5320" stroke="#11160a" stroke-width="1.4"/><circle cx="10" cy="29" r="3" fill="#9fc4cf" opacity=".7"/><circle cx="34" cy="29" r="3" fill="#9fc4cf" opacity=".7"/></svg>`,
  dogtag: `<svg viewBox="0 0 34 40" aria-hidden="true"><path d="M10,2 Q17,10 24,2" fill="none" stroke="#b9bcc2" stroke-width="1.6"/><rect x="5" y="9" width="24" height="29" rx="9" fill="#c4c8ce" stroke="#6e737a" stroke-width="1.4"/><rect x="9" y="13" width="16" height="3" rx="1" fill="#8a8f96"/><rect x="9" y="19" width="12" height="2" rx="1" fill="#8a8f96"/><rect x="9" y="24" width="14" height="2" rx="1" fill="#8a8f96"/><rect x="9" y="29" width="8" height="2" rx="1" fill="#8a8f96"/></svg>`,
  cleaf: (c) => `<svg viewBox="0 0 20 28" aria-hidden="true"><path d="M10,1 C20,8 20,20 10,27 C0,20 0,8 10,1Z" fill="${c}" stroke="rgba(0,0,0,.25)" stroke-width="1"/><path d="M10,4 V26" stroke="rgba(0,0,0,.3)" stroke-width="1.2"/></svg>`,
  stencil: (t) => `<svg viewBox="0 0 110 18" aria-hidden="true"><text x="2" y="14" font-family="Impact,Arial Black,sans-serif" font-weight="900" font-size="14" letter-spacing="3" fill="#d8d2a8" opacity=".9">${t}</text></svg>`,
});
Object.assign(THEME_SCENES, {
  camo: {
    layer() {
      let h = `<span style="position:absolute;inset:0;background:url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22240%22 height=%22160%22 viewBox=%220 0 240 160%22%3E%3Crect width=%22240%22 height=%22160%22 fill=%22%2355612f%22/%3E%3Cg fill=%22%233a4524%22%3E%3Cpath d=%22M0%2C20 Q30%2C0 62%2C22 T120%2C30 Q100%2C60 60%2C54 T0%2C50Z%22/%3E%3Cpath d=%22M150%2C100 Q190%2C80 240%2C104 V160 H170 Q150%2C140 150%2C100Z%22/%3E%3Cpath d=%22M96%2C120 Q130%2C104 150%2C128 T126%2C160 H80 Q70%2C134 96%2C120Z%22/%3E%3C/g%3E%3Cg fill=%22%237d8b45%22%3E%3Cpath d=%22M130%2C6 Q170%2C-6 200%2C16 T226%2C44 Q190%2C58 150%2C40 T130%2C6Z%22/%3E%3Cpath d=%22M20%2C84 Q50%2C66 84%2C84 T96%2C110 Q60%2C124 30%2C110 T20%2C84Z%22/%3E%3Cpath d=%22M200%2C130 Q226%2C120 240%2C136 V160 H214 Q196%2C148 200%2C130Z%22/%3E%3C/g%3E%3Cg fill=%22%232a331a%22%3E%3Cpath d=%22M60%2C70 Q84%2C60 100%2C76 T90%2C98 Q70%2C98 60%2C70Z%22/%3E%3Cpath d=%22M180%2C60 Q204%2C54 214%2C70 T196%2C84 Q178%2C80 180%2C60Z%22/%3E%3C/g%3E%3Cg fill=%22%238a7a4a%22 opacity=%22.85%22%3E%3Cpath d=%22M10%2C120 Q36%2C108 52%2C124 T40%2C148 Q16%2C148 10%2C120Z%22/%3E%3Cpath d=%22M104%2C20 Q124%2C12 134%2C26 T120%2C40 Q104%2C38 104%2C20Z%22/%3E%3Cpath d=%22M206%2C6 Q224%2C0 232%2C12 T218%2C26 Q204%2C22 206%2C6Z%22/%3E%3C/g%3E%3C/svg%3E');background-size:340px auto;opacity:.07;pointer-events:none"></span>`;
      const lc = ["#7d8b45", "#8a7a4a", "#55612f", "#a08a4a"];
      for (let i = 0; i < 16; i++) h += `<i class="fall" style="left:${fxRand(0, 98).toFixed(1)}%;width:${fxRand(10, 17).toFixed(0)}px;opacity:.7;animation-duration:${fxRand(16, 30).toFixed(1)}s,${fxRand(4, 6).toFixed(1)}s;animation-delay:${(-fxRand(0, 30)).toFixed(1)}s,${(-fxRand(0, 6)).toFixed(1)}s;--sway:${fxRand(20, 60).toFixed(0)}px">${SCN.cleaf(pick(lc, i))}</i>`;
      return h;
    },
    banner() {
      let b = `<span class="bgrd" style="background:#2a331a;height:7px"></span>`;
      const gc = ["#3d5a2a", "#4b6a30", "#34502a"];
      for (let i = 0; i < 12; i++) b += SBX("bsway", SCN.cpine(pick(gc, i)), `left:${(1 + i * 8.6).toFixed(0)}%;bottom:6px;--w:${(18 + (i % 3) * 5)};animation-delay:${(-i * .6).toFixed(1)}s`);
      b += SBX("", SCN.tent, "left:20%;bottom:6px;--w:56") + SBX("bbob", SCN.compass, "left:36%;top:8px;--w:32;animation-duration:7s") + SBX("btw", SCN.stencil("RECON"), "left:44%;top:12px;--w:108");
      b += SBX("bbob", SCN.binocs, "left:62%;top:10px;--w:44;animation-duration:6s") + SBX("bbob", SCN.dogtag, "left:76%;top:6px;--w:28;animation-duration:5s;animation-delay:-1.5s");
      b += SBX("btw", SCN.stencil("FIELD OPS"), "left:84%;top:30px;--w:96");
      return b;
    },
  },
});

/* UFO: night-field theme with original flying saucers, tractor beams, a cow, a barn and little aliens. */
Object.assign(SCN, {
  saucer: (c) => `<svg viewBox="0 0 64 30" aria-hidden="true"><path d="M20,12 Q20,1 32,1 Q44,1 44,12Z" fill="rgba(160,255,220,.55)" stroke="#bfffe6" stroke-width="1.2"/><ellipse cx="32" cy="15" rx="30" ry="8" fill="${c}" stroke="#e8fff6" stroke-width="1.4"/><ellipse cx="32" cy="13" rx="24" ry="4" fill="rgba(255,255,255,.18)"/><g><circle cx="12" cy="17" r="2.2" fill="#ffe14d"><animate attributeName="opacity" values="1;.2;1" dur="1.2s" repeatCount="indefinite"/></circle><circle cx="22" cy="19.5" r="2.2" fill="#ff7ad9"><animate attributeName="opacity" values=".2;1;.2" dur="1.2s" repeatCount="indefinite"/></circle><circle cx="32" cy="20.5" r="2.2" fill="#7affc1"><animate attributeName="opacity" values="1;.2;1" dur="1.2s" begin=".3s" repeatCount="indefinite"/></circle><circle cx="42" cy="19.5" r="2.2" fill="#ffe14d"><animate attributeName="opacity" values=".2;1;.2" dur="1.2s" repeatCount="indefinite"/></circle><circle cx="52" cy="17" r="2.2" fill="#ff7ad9"><animate attributeName="opacity" values="1;.2;1" dur="1.2s" begin=".3s" repeatCount="indefinite"/></circle></g><path d="M26,23 L38,23 L36,28 H28Z" fill="#6b7a99" stroke="#e8fff6" stroke-width="1"/></svg>`,
  beam: `<svg viewBox="0 0 60 70" aria-hidden="true"><defs><linearGradient id="ufob" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8ffd8" stop-opacity=".75"/><stop offset="1" stop-color="#b8ffd8" stop-opacity=".05"/></linearGradient></defs><path d="M20,0 H40 L58,70 H2Z" fill="url(#ufob)"/></svg>`,
  cow: `<svg viewBox="0 0 48 32" aria-hidden="true"><rect x="8" y="8" width="30" height="14" rx="6" fill="#fff" stroke="#222" stroke-width="1.4"/><path d="M14,9 q4,-2 6,3 q-2,5 -6,3Z M26,14 q5,-3 8,2 q-3,5 -8,2Z" fill="#222"/><rect x="11" y="20" width="4" height="10" fill="#fff" stroke="#222" stroke-width="1.2"/><rect x="31" y="20" width="4" height="10" fill="#fff" stroke="#222" stroke-width="1.2"/><path d="M36,10 L44,6 L47,14 L40,16Z" fill="#fff" stroke="#222" stroke-width="1.4" stroke-linejoin="round"/><circle cx="43" cy="9" r="1" fill="#222"/><path d="M38,6 l1,-4 M43,5 l2,-3" stroke="#222" stroke-width="1.4"/><path d="M8,12 q-5,2 -4,10" fill="none" stroke="#222" stroke-width="1.6"/></svg>`,
  alien: `<svg viewBox="0 0 24 36" aria-hidden="true"><ellipse cx="12" cy="11" rx="9" ry="10" fill="#8fd16a" stroke="#2c5a1a" stroke-width="1.4"/><path d="M4,10 Q7,16 11,13 Q8,8 4,10Z M20,10 Q17,16 13,13 Q16,8 20,10Z" fill="#0b1a0b"/><path d="M9,18 H15 L14,32 H10Z" fill="#8fd16a" stroke="#2c5a1a" stroke-width="1.2"/><path d="M9,22 L3,28 M15,22 L21,28" stroke="#8fd16a" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  barn: `<svg viewBox="0 0 54 44" aria-hidden="true"><path d="M2,42 V18 L12,6 H42 L52,18 V42Z" fill="#7a2a22" stroke="#2a0e0a" stroke-width="1.6" stroke-linejoin="round"/><path d="M2,18 H52" stroke="#2a0e0a" stroke-width="1.2"/><rect x="18" y="22" width="18" height="20" fill="#4d1812" stroke="#e8d9c0" stroke-width="1.6"/><path d="M18,22 L36,42 M36,22 L18,42" stroke="#e8d9c0" stroke-width="1.4"/><rect x="22" y="10" width="10" height="5" fill="#e8d9c0" opacity=".7"/></svg>`,
  crop: `<svg viewBox="0 0 60 18" aria-hidden="true"><ellipse cx="30" cy="9" rx="28" ry="7" fill="none" stroke="#c9b45a" stroke-width="1.2" opacity=".7"/><ellipse cx="30" cy="9" rx="18" ry="4.4" fill="none" stroke="#c9b45a" stroke-width="1.2" opacity=".7"/><ellipse cx="30" cy="9" rx="8" ry="2" fill="#c9b45a" opacity=".6"/></svg>`,
});
Object.assign(THEME_SCENES, {
  ufo: {
    layer() {
      let h = "";
      for (let i = 0; i < 30; i++) h += `<i class="twk" style="left:${fxRand(1, 98).toFixed(1)}%;top:${fxRand(2, 96).toFixed(1)}%;font-size:${fxRand(5, 12).toFixed(0)}px;color:${pick(["#ffffff", "#b8ffd8", "#e0c8ff"], i)};animation-duration:${fxRand(3, 7).toFixed(1)}s;animation-delay:${(-fxRand(0, 7)).toFixed(1)}s">${i % 6 === 5 ? "&#10022;" : "&#8226;"}</i>`;
      h += `<i class="shoot" style="top:14%;left:18%;animation-delay:-5s"></i>`;
      h += `<span class="xing" style="top:16%;animation-duration:70s;animation-delay:-20s;--w:70;opacity:.6">${SCN.saucer("#46526e")}</span>`;
      h += `<span class="xing" style="top:46%;animation-duration:110s;animation-delay:-70s;--w:42;opacity:.35">${SCN.saucer("#46526e")}</span>`;
      return h;
    },
    banner() {
      let b = `<span class="bglow" style="left:40%;top:-10px;width:26%;height:70px;background:radial-gradient(ellipse,rgba(120,255,190,.3),transparent 70%)"></span>`;
      for (let i = 0; i < 12; i++) b += `<i class="twk" style="position:absolute;left:${fxRand(1, 98).toFixed(0)}%;top:${fxRand(3, 30).toFixed(0)}px;font-size:7px;color:#fff;animation-duration:${fxRand(3, 6).toFixed(1)}s;animation-delay:${(-fxRand(0, 6)).toFixed(1)}s">&#8226;</i>`;
      b += `<span class="bgrd" style="background:#0f2a1a;height:12px;border-top:2px solid #1f5a36"></span>`;
      b += SBX("", SCN.barn, "left:5%;bottom:8px;--w:50") + SBX("", SCN.crop, "left:20%;bottom:2px;--w:60");
      b += SBX("bbob", `<span style="position:relative;display:block;width:64px;height:30px">${SCN.beam.replace("<svg ", '<svg style="position:absolute;left:2px;top:24px;width:60px;height:70px;z-index:0" ')}${SCN.cow.replace("<svg ", '<svg style="position:absolute;left:19px;top:30px;width:26px;z-index:1" ')}${SCN.saucer("#4a5a7a").replace("<svg ", '<svg style="position:relative;width:64px;z-index:2" ')}</span>`, "left:30%;top:2px;--w:64;animation-duration:4s");
      b += SBX("", SCN.alien, "left:56%;bottom:6px;--w:20") + SBX("", SCN.alien, "left:60%;bottom:6px;--w:16;transform:scaleX(-1)");
      b += SBX("bbob", SCN.saucer("#5a4a7a"), "left:74%;top:4px;--w:46;animation-duration:5s;animation-delay:-1s") + SBX("bbob", SCN.saucer("#46526e"), "left:88%;top:10px;--w:36;animation-duration:6s;animation-delay:-2s");
      b += SBX("btw", `<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="11" fill="#e9f3ff"/><circle cx="11" cy="12" r="2" fill="#c8d6ea"/><circle cx="19" cy="18" r="2.4" fill="#c8d6ea"/></svg>`, "left:93%;top:2px;--w:20");
      return b;
    },
  },
});

/* Women's Health: plum and berry theme with a ribbon, oestrogen molecule, blossom, venus symbol, heart and capsule (original artwork). */
Object.assign(SCN, {
  wh_ribbon: `<svg viewBox="0 0 34 46"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21C7 11 8 3 17 3c9 0 10 8 0 18zM17 21C14 28 10 36 6 43M17 21c3 7 7 15 11 22" stroke="#f08ab4" stroke-width="5"/><path d="M17 21C7 11 8 3 17 3c9 0 10 8 0 18zM17 21C14 28 10 36 6 43M17 21c3 7 7 15 11 22" stroke="#fff" stroke-width="1.3" opacity=".55"/></g></svg>`,
  wh_venus: `<svg viewBox="0 0 36 46"><circle cx="18" cy="14" r="10" fill="none" stroke="#fff" stroke-width="3.6"/><path d="M18 24v18M10 34h16" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/><circle cx="18" cy="14" r="4" fill="#f08ab4" opacity=".7"/></svg>`,
  wh_blossom: `<svg viewBox="0 0 44 44"><g fill="#f8b4d0" stroke="#fff0f6" stroke-width="1.2"><ellipse cx="22" cy="10" rx="7" ry="9"/><ellipse cx="22" cy="10" rx="7" ry="9" transform="rotate(72 22 22)"/><ellipse cx="22" cy="10" rx="7" ry="9" transform="rotate(144 22 22)"/><ellipse cx="22" cy="10" rx="7" ry="9" transform="rotate(216 22 22)"/><ellipse cx="22" cy="10" rx="7" ry="9" transform="rotate(288 22 22)"/></g><circle cx="22" cy="22" r="5" fill="#f4a261" stroke="#fff0f6" stroke-width="1.2"/></svg>`,
  wh_pulse: `<svg viewBox="0 0 46 42"><path d="M23 38S3 26 3 14C3 8 7.5 4 13 4c4 0 7 2 10 6 3-4 6-6 10-6 5.500 0 10 4 10 10 0 12-20 24-20 24z" fill="#b57be0" stroke="#ecd9fb" stroke-width="1.6" stroke-linejoin="round"/><path d="M7 20h9l3-7 5 14 3-7h12" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  wh_capsule: `<svg viewBox="0 0 52 22"><rect x="1" y="1" width="50" height="20" rx="10" fill="#fff" stroke="#f6d6e6" stroke-width="1.2"/><path d="M26 1h15a10 10 0 0 1 0 20H26z" fill="#b57be0"/><ellipse cx="14" cy="7" rx="7" ry="2" fill="#fbd5e6" opacity=".9"/></svg>`,
  wh_estrogen: `<svg viewBox="0 0 84 60"><g transform="translate(10 6)" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 22l8.66 5v10L14 42l-8.66-5V27z"/><circle cx="14" cy="32" r="5" stroke-width="1.6" opacity=".8"/><path d="M22.66 27h8.66l8.66 5v10"/><path d="M22.66 37l8.66 5 8.66-5"/><path d="M31.34 22l8.66-5 8.66 5v10l-8.66 5"/><path d="M48.66 12l7.34-3 7 7.5-5 8.5-9.34-2"/><path d="M5.34 37L-1 46M56 9l4-8"/></g><g fill="#f08ab4" font-family="system-ui,sans-serif" font-weight="700" font-size="9"><text x="0" y="59">HO</text><text x="64" y="7">OH</text></g></svg>`,
});
Object.assign(THEME_SCENES, {
  womenshealth: {
    layer() {
      const ks = ["wh_ribbon", "wh_blossom", "wh_venus", "wh_pulse", "wh_estrogen", "wh_capsule"];
      let h = "";
      for (let i = 0; i < 8; i++) h += `<span class="xing" style="top:${(8 + i * 11) % 92}%;animation-duration:${(90 + i * 17)}s;animation-delay:${(-i * 23)}s;--w:${ks[i % 6] === "wh_estrogen" ? 80 : 38};opacity:.14">${SCN[ks[i % 6]]}</span>`;
      return h;
    },
    banner() {
      const order = ["wh_ribbon", "wh_estrogen", "wh_blossom", "wh_venus", "wh_pulse", "wh_capsule", "wh_estrogen", "wh_ribbon", "wh_blossom"];
      let b = "";
      order.forEach((k, i) => {
        const w = k === "wh_estrogen" ? 72 : k === "wh_capsule" ? 38 : 34;
        b += SBX("bcross", SCN[k], `top:${k === "wh_estrogen" ? 3 : 4 + (i * 7) % 20}px;--still:${6 + i * 10}%;--w:${w};animation-duration:${34 + (i % 4) * 6}s;animation-delay:${-i * 5.2}s`);
      });
      return b;
    },
  },
});

/* Ancient Egypt / Rome / Greece: three light historical themes with original drawn scenery (no birds). */
Object.assign(SCN, {
  /* Egypt */
  pyramid: (c) => `<svg viewBox="0 0 60 38" aria-hidden="true"><path d="M2,36 L30,2 L58,36Z" fill="${c}" stroke="#7a5a1a" stroke-width="1.6" stroke-linejoin="round"/><path d="M30,2 L58,36 H36Z" fill="rgba(0,0,0,.14)"/><path d="M12,24 H48 M20,14 H40 M6,30 H54" stroke="rgba(120,80,20,.35)" stroke-width="1"/></svg>`,
  obelisk: `<svg viewBox="0 0 20 54" aria-hidden="true"><path d="M7,52 L8,8 L10,2 L12,8 L13,52Z" fill="#d9b25a" stroke="#7a5a1a" stroke-width="1.4" stroke-linejoin="round"/><path d="M10,2 L12,8 H8Z" fill="#ffe28a"/><rect x="3" y="50" width="14" height="4" fill="#b8913a" stroke="#7a5a1a" stroke-width="1.2"/><path d="M9,16 h2 M9,22 h2 M9,28 h2 M9,34 h2" stroke="#7a5a1a" stroke-width="1.2"/></svg>`,
  rasun: `<svg viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="22" fill="rgba(255,214,90,.25)"/><circle cx="25" cy="25" r="14" fill="#ffd45a" stroke="#c9901a" stroke-width="2"/><circle cx="25" cy="25" r="8" fill="#ffb02e"/></svg>`,
  epalm: `<svg viewBox="0 0 40 56" aria-hidden="true"><path d="M20,54 Q18,34 21,20" stroke="#7a5a2a" stroke-width="4" fill="none" stroke-linecap="round"/><g fill="#3f8a4a" stroke="#1f5a2a" stroke-width="1"><path d="M21,20 Q8,10 2,18 Q12,12 21,20Z"/><path d="M21,20 Q10,2 4,6 Q14,6 21,20Z"/><path d="M21,20 Q22,2 28,0 Q26,10 21,20Z"/><path d="M21,20 Q34,8 40,14 Q30,10 21,20Z"/><path d="M21,20 Q36,22 38,30 Q30,22 21,20Z"/></g></svg>`,
  ankh: `<svg viewBox="0 0 24 40" aria-hidden="true"><path d="M12,16 C2,12 4,2 12,2 C20,2 22,12 12,16 V38 M4,22 H20" fill="none" stroke="#c9901a" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  horus: `<svg viewBox="0 0 44 26" aria-hidden="true"><path d="M2,12 Q22,-2 42,12 Q22,22 2,12Z" fill="#fff" stroke="#1f3a6b" stroke-width="2"/><circle cx="22" cy="11" r="5" fill="#1f3a6b"/><circle cx="22" cy="11" r="2" fill="#ffd45a"/><path d="M22,18 V25 M22,25 Q14,25 12,20 M2,12 L-1,18" fill="none" stroke="#1f3a6b" stroke-width="2"/></svg>`,
  sphinx: `<svg viewBox="0 0 70 38" aria-hidden="true"><path d="M2,36 V28 Q2,22 12,22 H40 Q56,22 62,28 Q68,32 68,36Z" fill="#e0b862" stroke="#7a5a1a" stroke-width="1.6" stroke-linejoin="round"/><path d="M8,22 V8 Q8,2 16,2 Q24,2 24,8 V22Z" fill="#e0b862" stroke="#7a5a1a" stroke-width="1.6" stroke-linejoin="round"/><path d="M8,8 H24 M6,12 L8,22 M26,12 L24,22" stroke="#2f5ba8" stroke-width="2.6"/><circle cx="19" cy="12" r="1.2" fill="#3a2a0a"/><path d="M2,30 H18" stroke="#7a5a1a" stroke-width="1.4"/></svg>`,
  reeds: `<svg viewBox="0 0 24 44" aria-hidden="true" fill="none" stroke-linecap="round"><path d="M6,44 Q4,24 8,4 M12,44 Q12,22 12,2 M18,44 Q20,24 16,6" stroke="#4a9a52" stroke-width="2.4"/><circle cx="8" cy="4" r="2.4" fill="#6b4a1a"/><circle cx="12" cy="2" r="2.4" fill="#6b4a1a"/><circle cx="16" cy="6" r="2.4" fill="#6b4a1a"/></svg>`,
  /* Rome */
  colosseum: `<svg viewBox="0 0 90 46" aria-hidden="true"><path d="M2,44 V14 Q2,6 14,4 H76 Q88,6 88,14 V44Z" fill="#e6d3b0" stroke="#8a6a3a" stroke-width="1.6"/><g fill="#8a6a3a">${[0,1,2].map(r=>[...Array(9)].map((_,i)=>`<path d="M${9+i*8.6},${14+r*10} a3,4 0 0 1 6,0 v8 h-6Z"/>`).join("")).join("")}</g><path d="M2,14 H88 M2,24 H88 M2,34 H88" stroke="#8a6a3a" stroke-width="1.2"/></svg>`,
  rcolumn: `<svg viewBox="0 0 22 56" aria-hidden="true"><rect x="2" y="2" width="18" height="5" fill="#f1e8d6" stroke="#8a7a5a" stroke-width="1.2"/><path d="M2,7 q9,6 18,0" fill="#f1e8d6" stroke="#8a7a5a" stroke-width="1.2"/><rect x="5" y="9" width="12" height="38" fill="#f1e8d6" stroke="#8a7a5a" stroke-width="1.2"/><path d="M8,9 V47 M11,9 V47 M14,9 V47" stroke="#cfc3a6" stroke-width="1"/><rect x="2" y="47" width="18" height="5" fill="#f1e8d6" stroke="#8a7a5a" stroke-width="1.2"/></svg>`,
  wreath: `<svg viewBox="0 0 44 40" aria-hidden="true"><g fill="#3f8a4a" stroke="#1f5a2a" stroke-width=".8">${[0,1,2,3,4,5].map(i=>`<ellipse cx="${7+i*1.2}" cy="${30-i*4.6}" rx="2.2" ry="4.2" transform="rotate(${-30+i*10} ${7+i*1.2} ${30-i*4.6})"/><ellipse cx="${37-i*1.2}" cy="${30-i*4.6}" rx="2.2" ry="4.2" transform="rotate(${30-i*10} ${37-i*1.2} ${30-i*4.6})"/>`).join("")}</g><circle cx="22" cy="37" r="2.6" fill="#c4372c"/></svg>`,
  rshield: `<svg viewBox="0 0 32 46" aria-hidden="true"><rect x="2" y="2" width="28" height="42" rx="6" fill="#b3261e" stroke="#5a0f0a" stroke-width="2"/><rect x="13" y="6" width="6" height="34" fill="#e0b84a" stroke="#5a0f0a" stroke-width="1"/><circle cx="16" cy="23" r="5" fill="#e0b84a" stroke="#5a0f0a" stroke-width="1.2"/></svg>`,
  helmet: `<svg viewBox="0 0 40 36" aria-hidden="true"><path d="M4,26 Q4,6 20,6 Q36,6 36,26 V30 H4Z" fill="#b8892f" stroke="#5a3f0a" stroke-width="1.6"/><path d="M20,6 Q10,-4 20,-4 Q30,-4 20,6" fill="#c4372c" stroke="#5a0f0a" stroke-width="1"/><rect x="2" y="24" width="36" height="5" fill="#d4a63c" stroke="#5a3f0a" stroke-width="1.2"/><path d="M14,30 V35 M26,30 V35" stroke="#5a3f0a" stroke-width="3"/></svg>`,
  aqueduct: `<svg viewBox="0 0 100 34" aria-hidden="true"><rect x="0" y="2" width="100" height="6" fill="#d8c299" stroke="#8a6a3a" stroke-width="1.2"/><g fill="#d8c299" stroke="#8a6a3a" stroke-width="1.2">${[0,1,2,3,4].map(i=>`<path d="M${i*20},34 V20 a10,10 0 0 1 20,0 V34Z M${i*20},8 H${i*20+20} V16 H${i*20}Z"/>`).join("")}</g></svg>`,
  cypress: `<svg viewBox="0 0 16 48" aria-hidden="true"><path d="M8,1 Q16,16 14,36 Q12,44 8,44 Q4,44 2,36 Q0,16 8,1Z" fill="#2f6a3a" stroke="#1a3d20" stroke-width="1.2"/><rect x="7" y="43" width="2" height="5" fill="#5a3a1a"/></svg>`,
  /* Greece */
  temple: `<svg viewBox="0 0 90 50" aria-hidden="true"><path d="M2,16 L45,2 L88,16Z" fill="#f6f1e6" stroke="#8c93a3" stroke-width="1.6" stroke-linejoin="round"/><rect x="6" y="16" width="78" height="5" fill="#f6f1e6" stroke="#8c93a3" stroke-width="1.4"/><g fill="#f6f1e6" stroke="#8c93a3" stroke-width="1.2">${[...Array(7)].map((_,i)=>`<rect x="${10+i*11.6}" y="21" width="6" height="22"/>`).join("")}</g><rect x="2" y="43" width="86" height="3" fill="#f6f1e6" stroke="#8c93a3" stroke-width="1.4"/><rect x="0" y="46" width="90" height="3" fill="#e4ddcd" stroke="#8c93a3" stroke-width="1.2"/></svg>`,
  gcolumn: `<svg viewBox="0 0 20 54" aria-hidden="true"><path d="M2,3 q4,-2 4,2 M18,3 q-4,-2 -4,2" fill="none" stroke="#8c93a3" stroke-width="1.4"/><rect x="2" y="3" width="16" height="4" fill="#f6f1e6" stroke="#8c93a3" stroke-width="1.2"/><rect x="5" y="7" width="10" height="40" fill="#f6f1e6" stroke="#8c93a3" stroke-width="1.2"/><path d="M8,7 V47 M12,7 V47" stroke="#dcd6c6" stroke-width="1"/><rect x="2" y="47" width="16" height="5" fill="#f6f1e6" stroke="#8c93a3" stroke-width="1.2"/></svg>`,
  amphora: `<svg viewBox="0 0 28 44" aria-hidden="true"><path d="M9,2 H19 V8 Q26,12 25,24 Q24,38 17,42 H11 Q4,38 3,24 Q2,12 9,8Z" fill="#d9792e" stroke="#5a2a0a" stroke-width="1.6"/><path d="M9,5 Q2,6 3,16 M19,5 Q26,6 25,16" fill="none" stroke="#5a2a0a" stroke-width="1.8"/><path d="M5,18 H23 M5,32 H23" stroke="#1a0c04" stroke-width="2"/><path d="M8,22 l3,3 l3,-3 l3,3 l3,-3" fill="none" stroke="#1a0c04" stroke-width="1.4"/></svg>`,
  olive: `<svg viewBox="0 0 24 36" aria-hidden="true"><path d="M12,35 Q10,20 12,2" stroke="#5a6a3a" stroke-width="1.6" fill="none"/><g fill="#7a9a4a" stroke="#4a6a2a" stroke-width=".8"><ellipse cx="8" cy="8" rx="2" ry="5" transform="rotate(-30 8 8)"/><ellipse cx="16" cy="12" rx="2" ry="5" transform="rotate(30 16 12)"/><ellipse cx="8" cy="18" rx="2" ry="5" transform="rotate(-30 8 18)"/><ellipse cx="16" cy="22" rx="2" ry="5" transform="rotate(30 16 22)"/><ellipse cx="8" cy="28" rx="2" ry="5" transform="rotate(-30 8 28)"/></g><circle cx="15" cy="30" r="2.6" fill="#3a2a4a"/></svg>`,
  lyre: `<svg viewBox="0 0 34 40" aria-hidden="true"><path d="M6,4 Q2,22 10,32 H24 Q32,22 28,4" fill="none" stroke="#b8892f" stroke-width="3" stroke-linecap="round"/><path d="M4,4 H30" stroke="#b8892f" stroke-width="3.2" stroke-linecap="round"/><path d="M11,4 V32 M17,4 V32 M23,4 V32" stroke="#e6d8a0" stroke-width="1.2"/><rect x="8" y="32" width="18" height="5" rx="2" fill="#8a5a1a"/></svg>`,
  trireme: `<svg viewBox="0 0 70 40" aria-hidden="true"><path d="M2,26 Q20,34 38,32 Q56,30 68,16 Q60,22 54,22 H12Z" fill="#8a4a1a" stroke="#3a1a08" stroke-width="1.6" stroke-linejoin="round"/><path d="M36,6 V24" stroke="#3a1a08" stroke-width="2"/><path d="M36,6 Q54,10 54,20 H36Z" fill="#f6f1e6" stroke="#8c93a3" stroke-width="1.4"/><path d="M36,8 Q22,12 22,20 H36Z" fill="#f6f1e6" stroke="#8c93a3" stroke-width="1.4"/><path d="M14,26 L8,34 M26,29 L20,37 M38,30 L32,38" stroke="#3a1a08" stroke-width="1.6" stroke-linecap="round"/></svg>`,
});
const ancientLayer = (spec) => {
  let h = "";
  for (let i = 0; i < 14; i++) h += `<i class="fall" style="left:${fxRand(0, 98).toFixed(1)}%;width:${fxRand(9, 16).toFixed(0)}px;opacity:.6;animation-duration:${fxRand(16, 30).toFixed(1)}s,${fxRand(4, 6).toFixed(1)}s;animation-delay:${(-fxRand(0, 30)).toFixed(1)}s,${(-fxRand(0, 6)).toFixed(1)}s;--sway:${fxRand(20, 60).toFixed(0)}px">${spec.drift(i)}</i>`;
  return h;
};
Object.assign(THEME_SCENES, {
  egypt: {
    layer() {
      let h = ancientLayer({ drift: (i) => `<svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="3.4" fill="${pick(["#d9a441", "#e6c27a", "#b8812c"], i)}"/></svg>` });
      for (let i = 0; i < 3; i++) h += `<span class="xing" style="top:${(20 + i * 26)}%;animation-duration:${(120 + i * 30)}s;animation-delay:${(-i * 40)}s;--w:${60 + i * 10};opacity:.13">${SCN.horus}</span>`;
      return h;
    },
    banner() {
      let b = `<span class="bgrd" style="background:#d9a441;height:8px;border-top:2px solid #7a5a1a"></span>`;
      b += SBX("bbob", SCN.rasun, "left:46%;top:-6px;--w:44;animation-duration:9s");
      b += SBX("", SCN.pyramid("#e8c375"), "left:4%;bottom:8px;--w:70") + SBX("", SCN.pyramid("#d9a95a"), "left:14%;bottom:8px;--w:46") + SBX("", SCN.sphinx, "left:26%;bottom:8px;--w:62");
      b += SBX("", SCN.obelisk, "left:40%;bottom:8px;--w:16") + SBX("bsway", SCN.epalm, "left:36%;bottom:8px;--w:34");
      b += SBX("btw", SCN.ankh, "left:58%;top:8px;--w:16") + SBX("btw", SCN.horus, "left:63%;top:14px;--w:40;animation-delay:-1s") + SBX("btw", SCN.ankh, "left:74%;top:8px;--w:16;animation-delay:-2s");
      b += SBX("bsway", SCN.reeds, "left:80%;bottom:8px;--w:20") + SBX("bsway", SCN.reeds, "left:84%;bottom:8px;--w:16;animation-delay:-1s") + SBX("", SCN.pyramid("#e8c375"), "left:90%;bottom:8px;--w:56");
      return b;
    },
  },
  rome: {
    layer() {
      let h = ancientLayer({ drift: (i) => `<svg viewBox="0 0 12 20"><ellipse cx="6" cy="10" rx="3.2" ry="8" fill="${pick(["#3f8a4a", "#5aa05a", "#c9a227"], i)}"/></svg>` });
      for (let i = 0; i < 3; i++) h += `<span class="xing" style="top:${(20 + i * 26)}%;animation-duration:${(120 + i * 30)}s;animation-delay:${(-i * 40)}s;--w:${44 + i * 8};opacity:.12">${SCN.wreath}</span>`;
      return h;
    },
    banner() {
      let b = `<span class="bgrd" style="background:#b3261e;height:8px;border-top:2px solid #e0b84a"></span>`;
      b += SBX("", SCN.colosseum, "left:3%;bottom:8px;--w:100") + SBX("", SCN.aqueduct, "left:26%;bottom:8px;--w:100");
      b += SBX("bsway", SCN.cypress, "left:52%;bottom:8px;--w:12") + SBX("", SCN.rcolumn, "left:56%;bottom:8px;--w:16") + SBX("", SCN.rcolumn, "left:61%;bottom:8px;--w:16");
      b += SBX("bbob", SCN.wreath, "left:68%;top:6px;--w:36;animation-duration:7s") + SBX("bbob", SCN.rshield, "left:78%;top:6px;--w:24;animation-duration:6s;animation-delay:-1s") + SBX("bbob", SCN.helmet, "left:85%;top:10px;--w:34;animation-duration:5.5s;animation-delay:-2s");
      b += SBX("bsway", SCN.cypress, "left:94%;bottom:8px;--w:12");
      return b;
    },
  },
  greece: {
    layer() {
      let h = ancientLayer({ drift: (i) => `<svg viewBox="0 0 12 20"><ellipse cx="6" cy="10" rx="3" ry="8" fill="${pick(["#7a9a4a", "#9ab86a", "#6a8a3a"], i)}"/></svg>` });
      for (let i = 0; i < 3; i++) h += `<span class="xing" style="top:${(18 + i * 28)}%;animation-duration:${(120 + i * 30)}s;animation-delay:${(-i * 40)}s;--w:${50 + i * 8};opacity:.16">${SCN.trireme}</span>`;
      return h;
    },
    banner() {
      let b = scnWaves("#2f8fd0", .5, "bg-wave", 3, 20) + `<span class="bgrd" style="background:#f0e8d4;height:8px;border-top:2px solid #b8a97e"></span>`;
      b += SBX("", SCN.temple, "left:4%;bottom:8px;--w:100") + SBX("", SCN.gcolumn, "left:24%;bottom:8px;--w:14") + SBX("", SCN.gcolumn, "left:28%;bottom:8px;--w:14");
      b += SBX("bsway", SCN.olive, "left:35%;bottom:8px;--w:22") + SBX("", SCN.amphora, "left:42%;bottom:8px;--w:22");
      b += SBX("bbob", SCN.lyre, "left:52%;top:8px;--w:30;animation-duration:6s") + SBX("bbob", SCN.trireme, "left:64%;bottom:8px;--w:70;animation-duration:5s");
      b += SBX("bbob", SCN.olive, "left:84%;top:8px;--w:22;animation-duration:7s") + SBX("", SCN.amphora, "left:92%;bottom:8px;--w:20");
      return b;
    },
  },
});

/* April Fools: loud clashing colours, pranks and party gear. Original artwork. */
Object.assign(SCN, {
  jester: `<svg viewBox="0 0 50 40" aria-hidden="true"><path d="M4,34 Q2,10 12,4 Q14,12 18,18 Q20,6 25,2 Q30,6 32,18 Q36,12 38,4 Q48,10 46,34Z" fill="#8a3fd1" stroke="#3a1260" stroke-width="1.6" stroke-linejoin="round"/><path d="M25,18 L30,34 H20Z" fill="#ffd23f"/><path d="M4,34 H46" stroke="#3a1260" stroke-width="2.4"/><circle cx="12" cy="4" r="3.4" fill="#ff4d8d" stroke="#3a1260" stroke-width="1.2"/><circle cx="25" cy="2" r="3.4" fill="#2fd1a0" stroke="#3a1260" stroke-width="1.2"/><circle cx="38" cy="4" r="3.4" fill="#ff4d8d" stroke="#3a1260" stroke-width="1.2"/></svg>`,
  banana: `<svg viewBox="0 0 44 30" aria-hidden="true"><path d="M2,22 Q10,2 30,6 Q38,8 42,4 Q40,22 24,26 Q10,30 2,22Z" fill="#ffd93b" stroke="#a37a00" stroke-width="1.6" stroke-linejoin="round"/><path d="M6,22 Q16,24 26,20" fill="none" stroke="#f0b800" stroke-width="2"/><path d="M42,4 l2,-3" stroke="#6b4a00" stroke-width="2.6" stroke-linecap="round"/></svg>`,
  whoopee: `<svg viewBox="0 0 46 28" aria-hidden="true"><path d="M4,22 Q2,6 20,5 Q42,4 44,14 Q44,24 24,25 Q10,26 4,22Z" fill="#ff7ab0" stroke="#a02060" stroke-width="1.6"/><rect x="40" y="10" width="6" height="7" rx="2" fill="#a02060"/><path d="M10,12 Q18,8 26,10" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  duck: `<svg viewBox="0 0 40 36" aria-hidden="true"><path d="M4,26 Q2,16 14,16 Q14,4 24,4 Q34,4 32,14 L38,16 L32,18 Q34,26 26,32 Q10,36 4,26Z" fill="#ffdf2e" stroke="#a37a00" stroke-width="1.6" stroke-linejoin="round"/><path d="M32,14 L39,16 L32,18Z" fill="#ff8a1f" stroke="#a37a00" stroke-width="1"/><circle cx="26" cy="10" r="1.6" fill="#222"/><path d="M10,24 Q16,28 22,24" fill="none" stroke="#e8b800" stroke-width="2"/></svg>`,
  snakecan: `<svg viewBox="0 0 34 46" aria-hidden="true"><rect x="4" y="18" width="26" height="26" rx="3" fill="#ff4d4d" stroke="#8a1a1a" stroke-width="1.6"/><rect x="4" y="26" width="26" height="8" fill="#ffe14d"/><text x="17" y="33" text-anchor="middle" font-family="Arial Black,sans-serif" font-size="6" fill="#8a1a1a">NUTS</text><path d="M10,18 C6,10 14,4 12,-0 M17,18 C16,8 24,6 22,-1 M24,18 C28,10 20,8 26,2" fill="none" stroke="#2fd16a" stroke-width="3.2" stroke-linecap="round"/></svg>`,
  spider: `<svg viewBox="0 0 30 40" aria-hidden="true"><path d="M15,0 V16" stroke="#555" stroke-width="1"/><ellipse cx="15" cy="24" rx="6" ry="7" fill="#222"/><circle cx="15" cy="17" r="3.6" fill="#222"/><g stroke="#222" stroke-width="1.6" fill="none" stroke-linecap="round"><path d="M10,22 L2,18 L1,26 M10,26 L3,30 L2,37 M20,22 L28,18 L29,26 M20,26 L27,30 L28,37"/></g><circle cx="13.6" cy="16.6" r="1" fill="#ff3b3b"/><circle cx="16.4" cy="16.6" r="1" fill="#ff3b3b"/></svg>`,
  afballoon: (c) => `<svg viewBox="0 0 26 44" aria-hidden="true"><ellipse cx="13" cy="14" rx="11" ry="13" fill="${c}" stroke="rgba(0,0,0,.2)" stroke-width="1"/><path d="M13,27 l-2,4 h4Z" fill="${c}"/><path d="M13,31 Q8,36 13,40 Q18,43 13,44" fill="none" stroke="#555" stroke-width="1"/><ellipse cx="8" cy="9" rx="2.4" ry="4" fill="rgba(255,255,255,.5)"/></svg>`,
  gotcha: `<svg viewBox="0 0 76 32" aria-hidden="true"><path d="M4,4 H72 Q74,4 74,6 V20 Q74,22 72,22 H30 L22,30 L22,22 H6 Q4,22 4,20 V6 Q4,4 6,4Z" fill="#fff" stroke="#222" stroke-width="2"/><text x="39" y="17" text-anchor="middle" font-family="Comic Sans MS,Chalkboard SE,Arial,sans-serif" font-weight="900" font-size="12" fill="#e0245e">GOTCHA!</text></svg>`,
  kickme: `<svg viewBox="0 0 50 24" aria-hidden="true"><rect x="2" y="2" width="46" height="20" rx="2" fill="#fff4b8" stroke="#a37a00" stroke-width="1.6"/><text x="25" y="16.5" text-anchor="middle" font-family="Comic Sans MS,Chalkboard SE,Arial,sans-serif" font-weight="900" font-size="10" fill="#d1242f">KICK ME</text></svg>`,
  pie: `<svg viewBox="0 0 40 26" aria-hidden="true"><path d="M2,20 Q4,22 20,22 Q36,22 38,20 L36,26 H4Z" fill="#c98a3a" stroke="#7a4a10" stroke-width="1.4"/><path d="M4,20 Q2,8 12,8 Q14,2 22,5 Q32,2 34,10 Q40,14 36,20Z" fill="#fff" stroke="#c9c9c9" stroke-width="1.4"/><circle cx="26" cy="9" r="3" fill="#ff4d6d"/></svg>`,
  conf2: (c) => `<svg viewBox="0 0 10 14" aria-hidden="true"><rect x="1" y="1" width="8" height="12" rx="1.5" fill="${c}"/></svg>`,
});
Object.assign(THEME_SCENES, {
  aprilfools: {
    layer() {
      const cols = ["#ff4d8d", "#ffd23f", "#2fd1a0", "#8a3fd1", "#3aa6ff", "#ff8a1f"]; let h = "";
      for (let i = 0; i < 26; i++) h += `<i class="fall" style="left:${fxRand(0, 98).toFixed(1)}%;width:${fxRand(6, 12).toFixed(0)}px;opacity:.8;animation-duration:${fxRand(10, 20).toFixed(1)}s,${fxRand(3, 5).toFixed(1)}s;animation-delay:${(-fxRand(0, 20)).toFixed(1)}s,${(-fxRand(0, 5)).toFixed(1)}s;--sway:${fxRand(20, 70).toFixed(0)}px">${SCN.conf2(pick(cols, i))}</i>`;
      for (let i = 0; i < 5; i++) h += `<i class="rise" style="--dx:${fxRand(-40, 40).toFixed(0)}px;left:${fxRand(3, 94).toFixed(1)}%;width:${fxRand(22, 34).toFixed(0)}px;opacity:.5;text-shadow:none;animation-duration:${fxRand(30, 55).toFixed(0)}s;animation-delay:${(-fxRand(0, 55)).toFixed(0)}s">${SCN.afballoon(pick(cols, i + 1))}</i>`;
      return h;
    },
    banner() {
      let b = `<span class="bgrd" style="background:#8a3fd1;height:6px"></span>`;
      b += SBX("bhang", SCN.spider, "left:3%;top:0;--w:22") + SBX("bbob", SCN.jester, "left:9%;top:8px;--w:44;animation-duration:3s");
      b += SBX("btw", SCN.gotcha, "left:20%;top:6px;--w:80") + SBX("", SCN.banana, "left:32%;bottom:6px;--w:38;transform:rotate(-8deg)") + SBX("", SCN.whoopee, "left:42%;bottom:6px;--w:44");
      b += SBX("bbob", SCN.duck, "left:53%;top:10px;--w:34;animation-duration:2.6s") + SBX("", SCN.snakecan, "left:62%;bottom:6px;--w:32") + SBX("", SCN.pie, "left:70%;bottom:6px;--w:38");
      b += SBX("btw", SCN.kickme, "left:79%;top:8px;--w:52;transform:rotate(5deg)") + SBX("bbob", SCN.afballoon("#ff4d8d"), "left:90%;top:0;--w:24;animation-duration:4s") + SBX("bbob", SCN.afballoon("#3aa6ff"), "left:94%;top:4px;--w:20;animation-duration:5s;animation-delay:-1s");
      b += SBX("bhang", SCN.spider, "left:75%;top:0;--w:18;animation-delay:-1s");
      return b;
    },
  },
});

/* Winter (redo): a snowy cabin village under a soft aurora, with layered snowfall. */
Object.assign(SCN, {
  wpine: (h) => `<svg viewBox="0 0 40 64" aria-hidden="true"><rect x="17" y="54" width="6" height="10" fill="#5a3a1f"/><path d="M20,2 L33,22 H26 L36,38 H28 L39,56 H1 L12,38 H4 L14,22 H7Z" fill="#2a6b4a" stroke="#194632" stroke-width="1.2" stroke-linejoin="round"/><path d="M20,2 L26,12 Q20,15 14,12Z M14,22 L12,25 Q20,29 28,25 L26,22 Q20,25 14,22Z M12,38 L9,42 Q20,47 31,42 L28,38 Q20,42 12,38Z" fill="#fff"/><path d="M4,56 Q20,52 36,56 L39,56 H1Z" fill="#fff"/></svg>`,
  cabin: `<svg viewBox="0 0 72 56" aria-hidden="true"><rect x="52" y="6" width="9" height="16" fill="#8a4a3a" stroke="#4a2218" stroke-width="1.2"/><rect x="50" y="4" width="13" height="4" fill="#fff"/><rect x="8" y="26" width="56" height="28" fill="#a8683a" stroke="#4a2a10" stroke-width="1.6"/><path d="M8,34 H64 M8,42 H64 M8,50 H64" stroke="#7a4a22" stroke-width="1.2"/><path d="M2,28 L36,6 L70,28Z" fill="#4a6a8a" stroke="#22364a" stroke-width="1.6" stroke-linejoin="round"/><path d="M2,28 L36,6 L70,28 L66,29 Q36,16 6,29Z" fill="#fff"/><rect x="14" y="32" width="12" height="12" rx="1" fill="#ffd36e" stroke="#4a2a10" stroke-width="1.4"><animate attributeName="opacity" values="1;.78;1;.9;1" dur="3.4s" repeatCount="indefinite"/></rect><path d="M20,32 V44 M14,38 H26" stroke="#4a2a10" stroke-width="1"/><rect x="42" y="34" width="14" height="20" fill="#5a3418" stroke="#4a2a10" stroke-width="1.4"/><circle cx="53" cy="45" r="1.2" fill="#ffd36e"/></svg>`,
  lamp: `<svg viewBox="0 0 20 52" aria-hidden="true"><rect x="9" y="12" width="3" height="38" fill="#33404d"/><rect x="5" y="48" width="11" height="4" fill="#33404d"/><path d="M5,12 L7,3 H14 L16,12Z" fill="#ffe9a0" stroke="#33404d" stroke-width="1.4"><animate attributeName="opacity" values="1;.8;1" dur="2.6s" repeatCount="indefinite"/></path><path d="M4,3 H17" stroke="#33404d" stroke-width="2"/><path d="M5,3 Q10.5,-2 16,3" fill="#fff"/></svg>`,
  wsnowman: `<svg viewBox="0 0 40 58" aria-hidden="true"><circle cx="20" cy="46" r="11" fill="#fff" stroke="#bcd3ea"/><circle cx="20" cy="28" r="8.5" fill="#fff" stroke="#bcd3ea"/><circle cx="20" cy="14" r="6.5" fill="#fff" stroke="#bcd3ea"/><path d="M13,4 H27 V8 H13Z" fill="#c4372c"/><path d="M15,0 H25 V5 H15Z" fill="#c4372c"/><polygon points="20,14 29,16 20,17" fill="#ff8a1f"/><circle cx="17.5" cy="12" r="1" fill="#222"/><circle cx="22.5" cy="12" r="1" fill="#222"/><path d="M13,20 Q20,25 27,20 L27,24 Q20,29 13,24Z" fill="#2f8f5b"/><path d="M24,23 L26,34 L22,33Z" fill="#2f8f5b"/><circle cx="20" cy="31" r="1.2" fill="#555"/><circle cx="20" cy="37" r="1.2" fill="#555"/><path d="M12,32 L2,26 M28,32 L38,26" stroke="#6b4423" stroke-width="2" stroke-linecap="round"/></svg>`,
  crystal: `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><path d="M12,2 V22 M3.3,7 L20.7,17 M3.3,17 L20.7,7"/><path d="M9,4 L12,6.5 L15,4 M9,20 L12,17.5 L15,20 M2,10 L5.5,9.5 L4.5,6 M22,14 L18.5,14.5 L19.5,18 M2,14 L5.5,14.5 L4.5,18 M22,10 L18.5,9.5 L19.5,6"/></svg>`,
  smoke: `<svg viewBox="0 0 14 14" aria-hidden="true"><circle cx="7" cy="7" r="6" fill="rgba(255,255,255,.7)"/></svg>`,
});
Object.assign(THEME_SCENES, {
  winter: {
    layer() {
      let h = "";
      for (let i = 0; i < 46; i++) { const big = i % 5 === 0; h += `<i class="fall snowW" style="left:${fxRand(0, 99).toFixed(1)}%;font-size:${(big ? fxRand(16, 24) : fxRand(7, 13)).toFixed(0)}px;opacity:${big ? .95 : .7};animation-duration:${(big ? fxRand(11, 17) : fxRand(15, 26)).toFixed(1)}s,${fxRand(3, 5).toFixed(1)}s;animation-delay:${(-fxRand(0, 26)).toFixed(1)}s,${(-fxRand(0, 5)).toFixed(1)}s;--sway:${fxRand(14, 46).toFixed(0)}px">${i % 3 ? "&#10052;" : "&#10053;"}</i>`; }
      for (let i = 0; i < 12; i++) h += `<i class="twk" style="left:${fxRand(1, 98).toFixed(1)}%;top:${fxRand(2, 90).toFixed(1)}%;font-size:${fxRand(6, 11).toFixed(0)}px;color:#fff;animation-duration:${fxRand(3, 6).toFixed(1)}s;animation-delay:${(-fxRand(0, 6)).toFixed(1)}s">&#10022;</i>`;
      return h;
    },
    banner() {
      let b = `<span class="bglow" style="left:8%;top:-6px;width:30%;height:40px;background:radial-gradient(ellipse,rgba(120,255,200,.5),transparent 70%)"></span><span class="bglow" style="left:48%;top:-8px;width:34%;height:44px;background:radial-gradient(ellipse,rgba(170,140,255,.45),transparent 70%);animation-delay:-2s"></span>`;
      for (let i = 0; i < 10; i++) b += `<i class="twk" style="position:absolute;left:${fxRand(1, 98).toFixed(0)}%;top:${fxRand(3, 30).toFixed(0)}px;font-size:7px;color:#fff;animation-duration:${fxRand(3, 6).toFixed(1)}s;animation-delay:${(-fxRand(0, 6)).toFixed(1)}s">&#8226;</i>`;
      b += SBX("btw", `<svg viewBox="0 0 30 30"><circle cx="15" cy="15" r="11" fill="#fff8d6"/><circle cx="11" cy="12" r="2" fill="#e8dca0"/><circle cx="19" cy="18" r="2.4" fill="#e8dca0"/></svg>`, "left:90%;top:4px;--w:24");
      let ic = "M0,0 "; for (let x = 0; x < 1200; x += 24) { const hgt = 5 + ((x / 24) * 7 % 9); ic += `L${x},0 L${x + 12},${hgt} L${x + 24},0 `; }
      b += `<svg class="scn" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path d="${ic}Z" fill="#fff" opacity=".9"/><path d="M0,60 L0,50 Q200,40 420,50 T820,48 T1200,50 L1200,60Z" fill="#fff"/></svg>`;
      [[1, 30], [9, 40], [17, 28], [60, 36], [68, 30], [95, 38]].forEach(([p, w], i) => b += SBX("", SCN.wpine(), `left:${p}%;bottom:4px;--w:${w}`));
      b += SBX("", SCN.cabin, "left:26%;bottom:4px;--w:72");
      for (let i = 0; i < 4; i++) b += `<i class="rise" style="position:absolute;left:calc(26% + 56px);bottom:48px;width:10px;opacity:.7;--dx:${fxRand(6, 22).toFixed(0)}px;animation-duration:${(5 + i * 1.2).toFixed(1)}s;animation-delay:${(-i * 1.4).toFixed(1)}s;text-shadow:none">${SCN.smoke}</i>`;
      b += SBX("", SCN.lamp, "left:46%;bottom:4px;--w:16") + `<span class="bglow" style="left:calc(46% - 14px);bottom:10px;top:auto;width:44px;height:30px;background:radial-gradient(circle,rgba(255,224,140,.55),transparent 70%)"></span>`;
      b += SBX("bsway", SCN.wsnowman, "left:78%;bottom:4px;--w:36;animation-duration:5s");
      b += SBX("btw", SCN.crystal, "left:54%;top:8px;--w:16") + SBX("btw", SCN.crystal, "left:84%;top:18px;--w:12;animation-delay:-1.5s") + SBX("btw", SCN.crystal, "left:14%;top:14px;--w:12;animation-delay:-2.5s");
      for (let i = 0; i < 14; i++) b += `<i class="bsnow" style="left:${fxRand(1, 98).toFixed(0)}%;font-size:${fxRand(6, 11).toFixed(0)}px;--dx:${fxRand(-30, 30).toFixed(0)}px;animation-duration:${fxRand(4, 8).toFixed(1)}s;animation-delay:${(-fxRand(0, 8)).toFixed(1)}s">&#10052;</i>`;
      return b;
    },
  },
});

/* Word Processor: a 1990s-style word-processor look with clip art, WordArt-style text and an original pencil helper ("Penny"). */
Object.assign(SCN, {
  cbulb: `<svg viewBox="0 0 30 40" aria-hidden="true"><path d="M15,2 C5,2 2,12 8,19 C11,23 11,25 11,28 H19 C19,25 19,23 22,19 C28,12 25,2 15,2Z" fill="#ffe14d" stroke="#111" stroke-width="1.6"/><rect x="11" y="28" width="8" height="3" fill="#bbb" stroke="#111" stroke-width="1.2"/><rect x="12" y="31" width="6" height="3" fill="#999" stroke="#111" stroke-width="1.2"/><path d="M12,8 Q9,12 11,16" fill="none" stroke="#fff" stroke-width="2"/><path d="M15,-1 V-5 M4,4 L1,1 M26,4 L29,1" stroke="#111" stroke-width="1.6"/></svg>`,
  cglobe: `<svg viewBox="0 0 36 40" aria-hidden="true"><circle cx="18" cy="17" r="14" fill="#3a8fe0" stroke="#111" stroke-width="1.6"/><path d="M9,10 Q14,6 18,10 Q16,16 20,18 Q16,24 12,22 Q10,16 9,10Z M24,12 Q30,14 29,20 Q26,22 24,18Z" fill="#4fbf5a" stroke="#111" stroke-width="1"/><path d="M18,3 V31 M4,17 H32" stroke="rgba(255,255,255,.55)" stroke-width="1"/><path d="M8,34 H28 M18,31 V36" stroke="#111" stroke-width="2.4"/></svg>`,
  ctrophy: `<svg viewBox="0 0 34 40" aria-hidden="true"><path d="M8,4 H26 V14 Q26,24 17,24 Q8,24 8,14Z" fill="#ffd23f" stroke="#111" stroke-width="1.6"/><path d="M8,7 Q1,7 2,13 Q3,18 9,18 M26,7 Q33,7 32,13 Q31,18 25,18" fill="none" stroke="#111" stroke-width="1.6"/><rect x="15" y="24" width="4" height="7" fill="#e0a800" stroke="#111" stroke-width="1.2"/><rect x="9" y="31" width="16" height="6" rx="1" fill="#8a5a1a" stroke="#111" stroke-width="1.4"/><path d="M12,8 Q12,16 15,19" fill="none" stroke="#fff" stroke-width="2"/></svg>`,
  cenv: `<svg viewBox="0 0 42 30" aria-hidden="true"><rect x="2" y="3" width="38" height="24" fill="#fff" stroke="#111" stroke-width="1.6"/><path d="M2,3 L21,18 L40,3" fill="#e8eef8" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/><path d="M2,27 L15,14 M40,27 L27,14" fill="none" stroke="#111" stroke-width="1.2"/><circle cx="34" cy="8" r="0" fill="none"/></svg>`,
  csmile: `<svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="14" fill="#ffe14d" stroke="#111" stroke-width="1.8"/><ellipse cx="12" cy="13" rx="2" ry="3" fill="#111"/><ellipse cx="22" cy="13" rx="2" ry="3" fill="#111"/><path d="M8,20 Q17,31 26,20" fill="none" stroke="#111" stroke-width="2" stroke-linecap="round"/></svg>`,
  cbrief: `<svg viewBox="0 0 40 32" aria-hidden="true"><path d="M14,8 V4 Q14,2 16,2 H24 Q26,2 26,4 V8" fill="none" stroke="#111" stroke-width="2"/><rect x="2" y="8" width="36" height="22" rx="3" fill="#b8742a" stroke="#111" stroke-width="1.6"/><path d="M2,17 H38" stroke="#111" stroke-width="1.4"/><rect x="17" y="14" width="6" height="7" rx="1" fill="#ffd23f" stroke="#111" stroke-width="1.2"/></svg>`,
  ccalc: `<svg viewBox="0 0 30 40" aria-hidden="true"><rect x="2" y="2" width="26" height="36" rx="3" fill="#cfd6df" stroke="#111" stroke-width="1.6"/><rect x="6" y="6" width="18" height="8" fill="#b8f0c8" stroke="#111" stroke-width="1.2"/><g fill="#555" stroke="#111" stroke-width=".8">${[0,1,2].map(r=>[0,1,2].map(c=>`<rect x="${6+c*6.4}" y="${18+r*6.4}" width="5" height="5"/>`).join("")).join("")}</g><rect x="6" y="31" width="18" height="4" fill="#e0524d" stroke="#111" stroke-width=".8"/></svg>`,
  cburst: (t) => `<svg viewBox="0 0 54 44" aria-hidden="true"><path d="M27,1 L32,10 L42,5 L41,16 L52,18 L45,26 L52,34 L41,35 L43,43 L33,39 L27,43 L21,39 L11,43 L13,35 L2,34 L9,26 L2,18 L13,16 L12,5 L22,10Z" fill="#ffe14d" stroke="#111" stroke-width="1.6" stroke-linejoin="round"/><text x="27" y="26" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="10" fill="#d1242f">${t}</text></svg>`,
  wordart: (t) => `<svg viewBox="0 0 250 36" aria-hidden="true"><defs><linearGradient id="wag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe97a"/><stop offset=".5" stop-color="#ff7a3c"/><stop offset="1" stop-color="#c01f5a"/></linearGradient></defs><g transform="skewX(-8) translate(8 0)" font-family="Impact,Arial Black,sans-serif" font-weight="900" font-size="25" letter-spacing="1"><text x="4" y="29" fill="#1a1a40">${t}</text><text x="2" y="27" fill="url(#wag)" stroke="#1a1a40" stroke-width="1">${t}</text></g></svg>`,
  penny: `<svg viewBox="0 0 54 100" aria-hidden="true"><g class="pn-sway"><path d="M27,96 L16,82 H38Z" fill="#f3d3a8" stroke="#333" stroke-width="1.6" stroke-linejoin="round"/><path d="M27,96 L23,89 H31Z" fill="#333"/><path d="M16,82 V26 H38 V82Z" fill="#ffd23f" stroke="#333" stroke-width="1.8"/><path d="M24,26 V82 M30,26 V82" stroke="#e0a800" stroke-width="1.6"/><rect x="14" y="16" width="26" height="12" fill="#c8ccd2" stroke="#333" stroke-width="1.6"/><path d="M14,20 H40 M14,24 H40" stroke="#8a8f98" stroke-width="1"/><path d="M14,16 V10 Q14,2 27,2 Q40,2 40,10 V16Z" fill="#ff8fb0" stroke="#333" stroke-width="1.8"/><g><ellipse cx="22" cy="44" rx="4" ry="5.4" fill="#fff" stroke="#333" stroke-width="1.4"/><ellipse cx="32" cy="44" rx="4" ry="5.4" fill="#fff" stroke="#333" stroke-width="1.4"/><circle cx="23" cy="45" r="2" fill="#222"><animate attributeName="cy" values="45;45;46;45" dur="5s" repeatCount="indefinite"/></circle><circle cx="33" cy="45" r="2" fill="#222"/><rect x="17" y="38" width="10" height="0" fill="#ffd23f"><animate attributeName="height" values="0;0;12;0;0" keyTimes="0;.9;.93;.96;1" dur="4.5s" repeatCount="indefinite"/></rect><rect x="27" y="38" width="10" height="0" fill="#ffd23f"><animate attributeName="height" values="0;0;12;0;0" keyTimes="0;.9;.93;.96;1" dur="4.5s" repeatCount="indefinite"/></rect></g><path d="M21,56 Q27,62 33,56" fill="none" stroke="#333" stroke-width="1.8" stroke-linecap="round"/><circle cx="19" cy="55" r="2.4" fill="#ff9ab4" opacity=".7"/><circle cx="35" cy="55" r="2.4" fill="#ff9ab4" opacity=".7"/><g class="pn-wave"><path d="M38,66 Q48,60 50,50" fill="none" stroke="#333" stroke-width="2.4" stroke-linecap="round"/><circle cx="50" cy="48" r="3" fill="#fff" stroke="#333" stroke-width="1.4"/></g><path d="M16,66 Q8,70 6,78" fill="none" stroke="#333" stroke-width="2.4" stroke-linecap="round"/><circle cx="6" cy="79" r="3" fill="#fff" stroke="#333" stroke-width="1.4"/></g></svg>`,
});
Object.assign(THEME_SCENES, {
  wordproc: {
    layer() {
      const page = (location.pathname.split("/").pop() || "portal.html").replace(".html", "");
      const byPage = {
        portal: ["Welcome back! Pick a tile to get started.", "Leave Manager is where you request annual leave, TOIL and study leave.", "The Huddle Board holds pinned notices and a searchable history."],
        index: ["Click a day on the calendar to start a leave request.", "Coloured tiles show who is off and what kind of leave it is.", "Use the filters to see just your site or your team."],
        calendar: ["Click a day on the calendar to start a leave request.", "Coloured tiles show who is off and what kind of leave it is.", "Approvers: hold Ctrl and click days to approve several in one go."],
        approvals: ["Check the capacity message before you approve a request.", "Approvers can add an optional note; only other approvers can see it.", "A tile with an asterisk (*) has an approver note attached."],
        "my-leave": ["Your requests and their status are all listed here.", "Pending requests can be changed or withdrawn before they are approved.", "Book early: popular dates fill up fast!"],
        huddle: ["Pinned notices stay at the top of the Huddle Board.", "Older notices live in the searchable history.", "PDF attachments open straight from the notice."],
        links: ["Quick Links gives one-click shortcuts to the systems you use every day.", "Can't find a link? Ask an admin to add it.", "Add the portal to your browser bookmarks for even quicker access."],
        oncall: ["Need to swap an on-call shift? Send a swap request from here.", "Check the rota before you book leave so you don't clash.", "Overnight and onsite cover are shown for each site."],
        admin: ["Admins can change themes for everyone, or for a single month.", "Double-check roles before saving: they control what people can see.", "Backups can be sent on a schedule or with Send now."],
      };
      const general = ["Change how this looks with the theme picker in the top bar.", "Press Animations: Off and I will sit still.", "Remember to take your breaks and stay hydrated!", "Your colleagues can see approved leave on the calendar.", "Sign out when you leave a shared computer.", "Got a good idea for the portal? Tell the team!", "Dark mode is just a drop-down away in the top bar.", "Check your leave balance before you book a holiday.", "A quick huddle each shift keeps everyone in the loop.", "Handover notes now save time later!"];
      const tips = (byPage[page] || []).slice(0, 3);
      const pool = general.slice().sort(() => Math.random() - .5);
      while (tips.length < 6) tips.push(pool.pop());
      tips.sort(() => Math.random() - .5);
      let h = `<span class="pn-wrap">`;
      tips.forEach((t, i) => h += `<span class="pn-tip" style="animation-delay:${-(i * 6)}s">${t}</span>`);
      h += `<span class="pn-char" style="line-height:0">${SCN.penny}</span></span>`;
      return h;
    },
    banner() {
      let b = `<span class="bgrd" style="background:#cfd6e2;height:5px"></span>`;
      b += SBX("bbob", SCN.wordart("Pharmacy Portal"), "left:1%;top:10px;--w:240;animation-duration:6s");
      b += SBX("bbob", SCN.cbulb, "left:28%;top:12px;--w:26;animation-duration:5s") + SBX("bbob", SCN.cglobe, "left:33.5%;top:8px;--w:32;animation-duration:6s;animation-delay:-1s");
      b += SBX("btw", SCN.cburst("NEW!"), "left:40%;top:6px;--w:44") + SBX("bbob", SCN.ctrophy, "left:48%;top:8px;--w:30;animation-duration:7s;animation-delay:-2s");
      b += SBX("bbob", SCN.cenv, "left:56%;top:14px;--w:36;animation-duration:5.5s") + SBX("bbob", SCN.csmile, "left:64%;top:10px;--w:32;animation-duration:4.5s;animation-delay:-1.5s");
      b += SBX("bbob", SCN.cbrief, "left:72%;top:12px;--w:34;animation-duration:6s;animation-delay:-3s") + SBX("bbob", SCN.ccalc, "left:80%;top:8px;--w:26;animation-duration:5s;animation-delay:-2s");
      b += SBX("btw", SCN.cburst("HOT!"), "left:87%;top:8px;--w:40") + SBX("bbob", SCN.cbulb, "left:95%;top:12px;--w:22;animation-duration:5s;animation-delay:-1s");
      return b;
    },
  },
});

/* Calm Forest: soft, slow, low-contrast misty woodland (sprite names are prefixed "cf" to avoid clashing with older themes). */
Object.assign(SCN, {
  cftree: (c, c2) => `<svg viewBox="0 0 40 80" aria-hidden="true"><rect x="18" y="64" width="5" height="16" fill="#6b5a45"/><path d="M20,2 L31,26 H25 L35,46 H27 L38,68 H2 L13,46 H5 L15,26 H9Z" fill="${c}"/><path d="M20,2 L31,26 H25 L35,46 H27 L38,68 H20Z" fill="${c2}" opacity=".5"/></svg>`,
  cfoak: (c) => `<svg viewBox="0 0 56 72" aria-hidden="true"><path d="M24,70 L26,40 Q20,34 16,26 M32,70 L30,42 Q36,34 40,28" fill="none" stroke="#6b5a45" stroke-width="5" stroke-linecap="round"/><rect x="24" y="36" width="8" height="34" fill="#6b5a45"/><circle cx="28" cy="22" r="18" fill="${c}"/><circle cx="14" cy="30" r="12" fill="${c}"/><circle cx="42" cy="30" r="12" fill="${c}"/><circle cx="22" cy="16" r="8" fill="rgba(255,255,255,.18)"/></svg>`,
  cfdeer: `<svg viewBox="0 0 64 50" aria-hidden="true"><g class="cfleg cfl-b" style="transform-origin:15px 27px"><rect x="14" y="26" width="2.2" height="21" rx="1" fill="#8d7350"/><rect x="13.6" y="45" width="3" height="3" rx="1" fill="#3a2e20"/></g><g class="cfleg cfl-a" style="transform-origin:38px 27px"><rect x="37" y="26" width="2.2" height="21" rx="1" fill="#8d7350"/><rect x="36.6" y="45" width="3" height="3" rx="1" fill="#3a2e20"/></g><path d="M9,22 L5,18 L8,25Z" fill="#c9b894" stroke="#8d7350" stroke-width=".8"/><path d="M10,23 Q10,18 20,18 H38 Q45,18 45,23 Q45,27.5 40,27.5 H17 Q10,27.5 10,23Z" fill="#b39970" stroke="#7a6444" stroke-width="1" stroke-linejoin="round"/><path d="M12,26 Q26,29 42,26 Q40,28.5 26,28.5 Q14,28.5 12,26Z" fill="#e9dfc8" opacity=".85"/><g class="cfleg cfl-a" style="transform-origin:19px 27px"><rect x="18" y="26" width="2.2" height="21" rx="1" fill="#a98f6a"/><rect x="17.6" y="45" width="3" height="3" rx="1" fill="#3a2e20"/></g><g class="cfleg cfl-b" style="transform-origin:42px 27px"><rect x="41" y="26" width="2.2" height="21" rx="1" fill="#a98f6a"/><rect x="40.6" y="45" width="3" height="3" rx="1" fill="#3a2e20"/></g><circle cx="22" cy="21" r="1" fill="#fff" opacity=".8"/><circle cx="29" cy="20.5" r="1" fill="#fff" opacity=".8"/><circle cx="34" cy="22" r="1" fill="#fff" opacity=".8"/><g class="cfhead" style="transform-origin:42px 21px"><path d="M40,20 L48,5 L51,6.5 L44,24Z" fill="#b39970" stroke="#7a6444" stroke-width="1" stroke-linejoin="round"/><path d="M47,4 Q50,1.5 55,4 L61,9 Q62,11 60,11.5 L54,10.5 Q49,10 47,8Z" fill="#b39970" stroke="#7a6444" stroke-width="1" stroke-linejoin="round"/><ellipse cx="60.5" cy="9.8" rx="1.2" ry="1" fill="#2a2018"/><circle cx="52.5" cy="6" r="1" fill="#2a2018"/><path d="M47.5,4 Q44.5,2 43.5,5 Q45.5,7 48,6.5Z" fill="#9b8160" stroke="#7a6444" stroke-width=".8"/><path d="M50,3 L48.5,-1 M49.3,1 L46.5,-1.5 M49.5,0 L52,-2" stroke="#6b5a45" stroke-width="1.3" stroke-linecap="round" fill="none"/></g></svg>`,
  cfbunny: `<svg viewBox="0 0 38 32" aria-hidden="true"><ellipse cx="4.5" cy="21" rx="3.2" ry="3" fill="#fff6ea" stroke="#d9c9b0" stroke-width=".8"/><ellipse cx="17" cy="21" rx="12" ry="8.5" fill="#8b5e3c" stroke="#5e3d24" stroke-width="1"/><ellipse cx="11" cy="22" rx="7" ry="6.5" fill="#7a5032" stroke="#5e3d24" stroke-width=".8"/><path d="M10,28 Q18,31 26,28 L26,30 Q18,32 10,30Z" fill="#7a5032"/><ellipse cx="25.5" cy="27.5" rx="4" ry="2" fill="#7a5032" stroke="#5e3d24" stroke-width=".8"/><circle cx="29" cy="15" r="6.2" fill="#946642" stroke="#5e3d24" stroke-width="1"/><ellipse cx="27" cy="5" rx="2.2" ry="6.5" transform="rotate(-10 27 5)" fill="#8b5e3c" stroke="#5e3d24" stroke-width="1"/><ellipse cx="27" cy="5.5" rx="1" ry="4.5" transform="rotate(-10 27 5)" fill="#d9a58a"/><ellipse cx="32" cy="5.5" rx="2.2" ry="6.2" transform="rotate(14 32 5.5)" fill="#7a5032" stroke="#5e3d24" stroke-width="1"/><circle cx="31" cy="14" r="1.1" fill="#1f140c"/><circle cx="31.4" cy="13.6" r=".35" fill="#fff"/><ellipse cx="34.8" cy="16.5" rx="1.1" ry=".8" fill="#e29a8a"/><path d="M13,15 Q16,13 20,15" stroke="#a37548" stroke-width="1" fill="none" opacity=".6"/></svg>`,  cfmush: (c) => `<svg viewBox="0 0 28 26" aria-hidden="true"><path d="M12,24 Q11,16 12,12 H16 Q17,16 16,24Z" fill="#efe6d2" stroke="#b8a888" stroke-width="1"/><path d="M2,13 Q2,2 14,2 Q26,2 26,13Z" fill="${c}" stroke="rgba(0,0,0,.18)" stroke-width="1"/><circle cx="9" cy="8" r="1.8" fill="rgba(255,255,255,.8)"/><circle cx="16" cy="6" r="1.4" fill="rgba(255,255,255,.8)"/><circle cx="20" cy="10" r="1.6" fill="rgba(255,255,255,.8)"/></svg>`,
  cffern: (c) => `<svg viewBox="0 0 36 40" aria-hidden="true" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round"><path d="M18,40 Q16,24 18,2"/><path d="M18,34 Q8,30 4,22 M18,28 Q8,24 6,14 M18,22 Q10,18 10,8 M18,34 Q28,30 32,22 M18,28 Q28,24 30,14 M18,22 Q26,18 26,8"/></svg>`,
  cfrock: `<svg viewBox="0 0 40 22" aria-hidden="true"><path d="M2,21 Q2,8 14,6 Q22,2 30,8 Q40,10 38,21Z" fill="#a8b0a8" stroke="#7f887f" stroke-width="1.2"/><path d="M8,17 Q14,12 22,14" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="2"/><path d="M4,20 Q8,14 12,20 M26,20 Q30,15 36,20" fill="#6a9a6a" stroke="#4a7a4a" stroke-width="1"/></svg>`,
  cfleaf: (c) => `<svg viewBox="0 0 20 26" aria-hidden="true"><path d="M10,1 C19,8 19,19 10,25 C1,19 1,8 10,1Z" fill="${c}"/><path d="M10,4 V24" stroke="rgba(0,0,0,.2)" stroke-width="1"/></svg>`,
  cfmist: `<svg viewBox="0 0 200 40" aria-hidden="true"><defs><radialGradient id="cfmg"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><ellipse cx="100" cy="20" rx="98" ry="18" fill="url(#cfmg)"/></svg>`,
  cfbeam: `<svg viewBox="0 0 40 100" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="cfbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c8" stop-opacity=".65"/><stop offset="1" stop-color="#fff6c8" stop-opacity="0"/></linearGradient></defs><path d="M10,0 H26 L40,100 H0Z" fill="url(#cfbg)"/></svg>`,
});
Object.assign(THEME_SCENES, {
  calmforest: {
    layer() {
      let h = "";
      const lc = ["#9fbf8a", "#c9b27a", "#b7cfa2", "#d8c79a"];
      for (let i = 0; i < 9; i++) h += `<i class="fall" style="left:${fxRand(0, 98).toFixed(1)}%;width:${fxRand(9, 14).toFixed(0)}px;opacity:.55;animation-duration:${fxRand(28, 46).toFixed(1)}s,${fxRand(6, 9).toFixed(1)}s;animation-delay:${(-fxRand(0, 46)).toFixed(1)}s,${(-fxRand(0, 9)).toFixed(1)}s;--sway:${fxRand(20, 50).toFixed(0)}px">${SCN.cfleaf(pick(lc, i))}</i>`;
      for (let i = 0; i < 3; i++) h += `<span class="xing" style="top:${(52 + i * 16)}%;animation-duration:${(150 + i * 40)}s;animation-delay:${(-i * 60)}s;--w:${360 + i * 60};opacity:.5">${SCN.cfmist}</span>`;
      for (let i = 0; i < 10; i++) h += `<i class="twk" style="left:${fxRand(2, 97).toFixed(1)}%;top:${fxRand(20, 95).toFixed(1)}%;font-size:6px;color:#f6ecb0;animation-duration:${fxRand(5, 9).toFixed(1)}s;animation-delay:${(-fxRand(0, 9)).toFixed(1)}s">&#8226;</i>`;
      return h;
    },
    banner() {
      let b = `<span class="bgrd" style="background:#7a9a6a;height:7px"></span>`;
      b += SBX("btw", SCN.cfbeam, "left:18%;top:0;--w:60;opacity:.8;animation-duration:7s") + SBX("btw", SCN.cfbeam, "left:56%;top:0;--w:50;opacity:.7;animation-duration:9s;animation-delay:-3s");
      const far = ["#9bb89a", "#a7c1a2", "#94b093"], near = ["#5f8a6a", "#6b9674", "#557f60"];
      for (let i = 0; i < 12; i++) b += SBX("", SCN.cftree(pick(far, i), "#8aa88a"), `left:${(2 + i * 8.2).toFixed(0)}%;bottom:6px;--w:${(18 + (i % 3) * 5)};opacity:.7`);
      [[5, 30], [26, 26], [46, 32], [74, 28], [92, 30]].forEach(([p, w], i) => b += SBX("bsway", SCN.cftree(pick(near, i), "#7aa886"), `left:${p}%;bottom:6px;--w:${w};animation-duration:9s;animation-delay:${(-i * 1.3).toFixed(1)}s`));
      b += SBX("bsway", SCN.cfoak("#7fa56f"), "left:36%;bottom:6px;--w:44;animation-duration:10s");
      b += SBX("cfdeerwalk", SCN.cfdeer, "left:0;bottom:6px;--w:50") + SBX("", SCN.cfrock, "left:14%;bottom:6px;--w:26");
      b += SBX("cfbunwalk", `<span class="cfhop">${SCN.cfbunny}</span>`, "left:0;bottom:6px;--w:24");
      b += SBX("bsway", SCN.cffern("#4f8a5a"), "left:20%;bottom:6px;--w:22;animation-duration:7s") + SBX("bsway", SCN.cffern("#5f9a6a"), "left:68%;bottom:6px;--w:18;animation-duration:8s;animation-delay:-2s") + SBX("bsway", SCN.cffern("#4f8a5a"), "left:84%;bottom:6px;--w:22;animation-duration:7.5s;animation-delay:-1s");
      b += SBX("", SCN.cfmush("#c8706a"), "left:30%;bottom:6px;--w:14") + SBX("", SCN.cfmush("#d9a860"), "left:33%;bottom:6px;--w:10") + SBX("", SCN.cfmush("#c8706a"), "left:80%;bottom:6px;--w:12");
      b += SBX("xing", SCN.cfmist, "left:0;top:26px;--w:240;opacity:.55;animation-duration:140s") + SBX("xing", SCN.cfmist, "left:0;top:34px;--w:300;opacity:.45;animation-duration:190s;animation-delay:-80s");
      return b;
    },
  },
});

/* Storm Austen: windy, rainy storm (sprite names prefixed "sa"). Wind blows right-to-left. */
Object.assign(SCN, {
  sacloud: (c) => `<svg viewBox="0 0 120 40" aria-hidden="true"><path d="M8,34 Q0,34 2,26 Q4,18 14,19 Q16,8 30,9 Q38,0 52,6 Q62,0 74,8 Q90,4 94,16 Q108,14 112,24 Q118,34 106,34Z" fill="${c}"/></svg>`,
  sabolt: `<svg viewBox="0 0 24 60" aria-hidden="true"><path d="M15,0 L4,26 H11 L6,60 L21,22 H13 L19,0Z" fill="#fff6c2" stroke="#ffe066" stroke-width="1.2" stroke-linejoin="round"/></svg>`,
  saumb: (c) => `<svg viewBox="0 0 40 34" aria-hidden="true"><path d="M4,22 Q6,8 20,6 Q34,8 36,22 L30,17 L25,23 L20,17 L15,23 L10,17Z" fill="${c}" stroke="#101820" stroke-width="1" stroke-linejoin="round"/><path d="M20,6 V30 Q20,34 15,33" fill="none" stroke="#c8d2dc" stroke-width="1.8" stroke-linecap="round"/><path d="M4,22 L12,8 M36,22 L28,8 M20,6 L7,24 M20,6 L33,24" stroke="#101820" stroke-width=".8" fill="none" opacity=".7"/></svg>`,
  sasock: `<svg viewBox="0 0 70 50" aria-hidden="true"><rect x="64" y="4" width="3" height="46" rx="1" fill="#6b7a88"/><circle cx="65.5" cy="4" r="3" fill="#8b9aa8"/><g class="saflap"><path d="M63,10 L10,6 L10,22 L63,20Z" fill="#e8553b"/><path d="M50,9 L50,21 L38,20.5 L38,8Z" fill="#f4f4f4"/><path d="M26,7.5 L26,21.5 L14,21 L14,6.5Z" fill="#f4f4f4"/><ellipse cx="10" cy="14" rx="2" ry="8" fill="#2a3440"/></g></svg>`,
  salamp: `<svg viewBox="0 0 24 70" aria-hidden="true"><rect x="10.5" y="14" width="3" height="56" fill="#4a5866"/><rect x="6" y="64" width="12" height="6" rx="1" fill="#3c4854"/><path d="M12,14 Q12,6 20,6" fill="none" stroke="#4a5866" stroke-width="3" stroke-linecap="round"/><path d="M16,6 H24 L22,12 H18Z" fill="#2f3a46"/><path d="M17,12 H23 L28,40 H12Z" fill="#ffe9a0" opacity=".16"/><circle cx="20" cy="12" r="2" fill="#ffe9a0"/></svg>`,
  sapud: `<svg viewBox="0 0 50 10" aria-hidden="true"><ellipse cx="25" cy="5" rx="23" ry="3.6" fill="#6f8ba6" opacity=".7"/><ellipse class="saring" cx="25" cy="5" rx="8" ry="2" fill="none" stroke="#cfe3f5" stroke-width="1"/></svg>`,
  safence: `<svg viewBox="0 0 80 28" aria-hidden="true"><g stroke="#3d2f25" stroke-width="3"><path d="M6,4 V28 M26,4 V28 M46,4 V28 M66,4 V28"/></g><g stroke="#4d3b2e" stroke-width="3"><path d="M0,10 H80 M0,20 H80"/></g></svg>`,
  satree: (c) => `<svg viewBox="0 0 40 80" aria-hidden="true"><rect x="18" y="52" width="5" height="28" fill="#3a2c22"/><path d="M20,4 Q34,16 33,34 Q32,50 20,56 Q8,50 7,34 Q6,16 20,4Z" fill="${c}"/><path d="M14,24 Q20,18 26,28" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="2"/></svg>`,
});
Object.assign(THEME_SCENES, {
  stormaustin: {
    layer() {
      let h = `<i class="saflash"></i>`;
      for (let i = 0; i < 70; i++) h += `<i class="sarain" style="left:${fxRand(0, 130).toFixed(1)}%;height:${fxRand(40, 90).toFixed(0)}px;opacity:${fxRand(.25, .6).toFixed(2)};animation-duration:${fxRand(.55, 1.1).toFixed(2)}s;animation-delay:${(-fxRand(0, 1.1)).toFixed(2)}s"></i>`;
      for (let i = 0; i < 7; i++) h += `<i class="sawind" style="top:${fxRand(6, 92).toFixed(0)}%;width:${fxRand(140, 320).toFixed(0)}px;animation-duration:${fxRand(2.2, 4.5).toFixed(1)}s;animation-delay:${(-fxRand(0, 4.5)).toFixed(1)}s"></i>`;
      const lc = ["#8a6b3a", "#6e7f4a", "#a07a3c", "#5d6e3d"];
      for (let i = 0; i < 8; i++) h += `<span class="xing" style="top:${fxRand(10, 90).toFixed(0)}%;animation-duration:${fxRand(5, 10).toFixed(1)}s;animation-delay:${(-fxRand(0, 10)).toFixed(1)}s;animation-direction:reverse;--w:${fxRand(14, 22).toFixed(0)};opacity:.8"><span class="saspin" style="animation-duration:${fxRand(.7, 1.5).toFixed(2)}s">${SCN.cfleaf(pick(lc, i))}</span></span>`;
      return h;
    },
    banner() {
      let b = `<span class="bgrd" style="background:#1d2630;height:9px;border-top:2px solid #3a4a5a"></span>`;
      b += SBX("xing", SCN.sacloud("#3a4757"), "left:0;top:-6px;--w:240;opacity:.9;animation-duration:55s;animation-direction:reverse") + SBX("xing", SCN.sacloud("#2c3846"), "left:0;top:4px;--w:300;opacity:.85;animation-duration:80s;animation-direction:reverse;animation-delay:-30s") + SBX("xing", SCN.sacloud("#465566"), "left:0;top:-10px;--w:200;opacity:.8;animation-duration:42s;animation-direction:reverse;animation-delay:-12s");
      b += SBX("sabolt", SCN.sabolt, "left:62%;top:0;--w:12");
      b += SBX("", SCN.safence, "left:70%;bottom:8px;--w:78;opacity:.85");
      [[8, 30, "#2f5a44"], [30, 26, "#3a6a50"], [54, 28, "#2b5340"], [88, 26, "#356048"]].forEach(([p, w, c], i) => b += SBX("sabend", SCN.satree(c), `left:${p}%;bottom:8px;--w:${w};animation-duration:${(2 + i * .4).toFixed(1)}s;animation-delay:${(-i * .6).toFixed(1)}s`));
      b += SBX("", SCN.salamp, "left:19%;bottom:8px;--w:16") + SBX("sasockbx", SCN.sasock, "left:78%;bottom:8px;--w:44");
      b += SBX("", SCN.sapud, "left:25%;bottom:1px;--w:46") + SBX("", SCN.sapud, "left:47%;bottom:0;--w:38") + SBX("", SCN.sapud, "left:82%;bottom:1px;--w:44");
      b += SBX("bcross sarolling", `<span class="saspin" style="animation-duration:1.6s">${SCN.saumb("#c0392b")}</span>`, "bottom:6px;--w:24;animation-duration:16s;animation-direction:reverse;animation-delay:-5s");
      for (let i = 0; i < 26; i++) b += `<i class="sarainb" style="left:${fxRand(0, 110).toFixed(0)}%;animation-duration:${fxRand(.5, .9).toFixed(2)}s;animation-delay:${(-fxRand(0, .9)).toFixed(2)}s"></i>`;
      return b;
    },
  },
});

Object.assign(SCN, {
  aupine: (c) => `<svg viewBox="0 0 20 40" aria-hidden="true"><path d="M10,0 L16,13 H13 L18,24 H14 L20,36 H11 V40 H9 V36 H0 L6,24 H2 L7,13 H4Z" fill="${c}"/></svg>`,
  rpbottle: (c, h) => `<svg viewBox="0 0 20 ${h || 40}" aria-hidden="true"><rect x="7.5" y="0" width="5" height="4" rx="1" fill="#e9d9b5"/><path d="M7,4 H13 V9 Q19,12 19,18 V${(h || 40) - 2} Q19,${h || 40} 17,${h || 40} H3 Q1,${h || 40} 1,${(h || 40) - 2} V18 Q1,12 7,9Z" fill="${c}"/><path d="M4,16 V${(h || 40) - 5}" stroke="rgba(255,235,190,.45)" stroke-width="1.6" stroke-linecap="round"/><rect x="4" y="${(h || 40) * .5}" width="12" height="${(h || 40) * .3}" rx="1" fill="#f1e6c8"/><path d="M6,${(h || 40) * .6} H14 M6,${(h || 40) * .7} H12" stroke="#7a5a30" stroke-width="1"/></svg>`,
  rpjar: (c) => `<svg viewBox="0 0 26 30" aria-hidden="true"><rect x="3" y="0" width="20" height="5" rx="1.5" fill="#d8c293"/><path d="M4,5 H22 Q25,7 25,11 V26 Q25,30 21,30 H5 Q1,30 1,26 V11 Q1,7 4,5Z" fill="${c}"/><path d="M5,9 V25" stroke="rgba(255,235,190,.4)" stroke-width="1.8" stroke-linecap="round"/><rect x="6" y="12" width="14" height="10" rx="1" fill="#f1e6c8"/><path d="M8,16 H18 M8,19 H15" stroke="#7a5a30" stroke-width="1"/></svg>`,
  rpmortar: `<svg viewBox="0 0 48 34" aria-hidden="true"><path d="M4,12 H44 L40,28 Q39,32 34,32 H14 Q9,32 8,28Z" fill="#cdb98f"/><path d="M4,12 H44 V15 H4Z" fill="#b69f72"/><path d="M12,32 H36 V34 H12Z" fill="#a38c5f"/><path d="M12,16 L14,27" stroke="rgba(255,255,255,.4)" stroke-width="2" stroke-linecap="round"/></svg>`,
  rppestle: `<svg viewBox="0 0 12 34" aria-hidden="true"><path d="M3,0 Q6,-2 9,0 Q10,6 8,26 Q8,32 6,34 Q4,32 4,26 Q2,6 3,0Z" fill="#bda57a"/><path d="M5,3 Q4.6,14 5.4,26" stroke="rgba(255,255,255,.4)" stroke-width="1.4" stroke-linecap="round" fill="none"/></svg>`,
  rpscales: `<svg viewBox="0 0 44 34" aria-hidden="true"><g stroke="#6b4a24" stroke-width="2" stroke-linecap="round" fill="none"><path d="M22,32 V6 M12,32 H32 M4,8 H40"/><path d="M4,8 L1,20 H11Z M40,8 L37,20 H47Z" stroke-width="1.4"/></g><circle cx="22" cy="5" r="2.5" fill="#c9962e"/></svg>`,
});

Object.assign(THEME_SCENES, {
  aurora: {
    layer() {
      let h = "";
      const cols = [["#2fe6b0", "#31c3d8"], ["#6dffa8", "#2fe6b0"], ["#3fd0e6", "#8a6dff"], ["#7dffc2", "#3fd0e6"]];
      cols.forEach(([a, b], i) => h += `<i class="auribbon" style="left:${(-10 + i * 24)}%;background:linear-gradient(180deg,rgba(0,0,0,0),${a} 38%,${b} 62%,rgba(0,0,0,0));animation-duration:${(15 + i * 5)}s;animation-delay:${(-i * 4.3).toFixed(1)}s"></i>`);
      for (let i = 0; i < 38; i++) h += `<i class="austar" style="left:${fxRand(0, 100).toFixed(1)}%;top:${fxRand(0, 70).toFixed(1)}%;width:${fxRand(1, 2.4).toFixed(1)}px;height:${fxRand(1, 2.4).toFixed(1)}px;animation-duration:${fxRand(2.5, 6).toFixed(1)}s;animation-delay:${(-fxRand(0, 6)).toFixed(1)}s"></i>`;
      return h;
    },
    banner() {
      let b = `<span class="aubglow"></span>`;
      for (let i = 0; i < 3; i++) b += `<i class="aubrib" style="left:${-10 + i * 36}%;animation-duration:${14 + i * 5}s;animation-delay:${-i * 4}s"></i>`;
      for (let i = 0; i < 16; i++) b += `<i class="austar" style="left:${fxRand(0, 100).toFixed(1)}%;top:${fxRand(2, 55).toFixed(0)}%;width:1.6px;height:1.6px;animation-duration:${fxRand(2.5, 6).toFixed(1)}s;animation-delay:${(-fxRand(0, 6)).toFixed(1)}s"></i>`;
      b += `<span class="aumt"><svg viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true"><path d="M0,24 V16 L30,6 L52,14 L86,2 L120,15 L150,8 L190,18 L228,4 L262,14 L300,6 L340,16 L372,8 L400,14 V24Z" fill="#0a1c27"/><path d="M0,24 V20 L40,13 L70,19 L110,11 L160,20 L210,12 L260,20 L310,12 L360,20 L400,15 V24Z" fill="#06121a"/></svg></span>`;
      [[4, 14, 20], [9, 12, 16], [27, 15, 22], [47, 12, 17], [66, 15, 21], [72, 11, 15], [91, 14, 19]].forEach(([p, w, hh]) => b += SBX("", SCN.aupine("#04100f"), `left:${p}%;bottom:0;--w:${w}`));
      return b;
    },
  },
  retropharm: {
    layer() {
      let h = "";
      for (let i = 0; i < 26; i++) h += `<i class="rpdust" style="left:${fxRand(0, 100).toFixed(1)}%;width:${fxRand(2, 4.5).toFixed(1)}px;height:${fxRand(2, 4.5).toFixed(1)}px;animation-duration:${fxRand(14, 28).toFixed(0)}s;animation-delay:${(-fxRand(0, 28)).toFixed(0)}s"></i>`;
      return h;
    },
    banner() {
      let b = `<span class="rpwall"></span><span class="bgrd" style="height:9px;background:linear-gradient(#8a6034,#5a3a1d);border-top:2px solid #b98d54"></span>`;
      const amber = "#8a4f16", brown = "#6a3a12", dark = "#4a2a0e", green = "#4d5a28";
      const items = [
        [3, SCN.rpbottle(amber, 40), 14], [8, SCN.rpbottle(brown, 30), 13], [13, SCN.rpjar(amber), 18], [20, SCN.rpbottle(dark, 44), 14],
        [58, SCN.rpbottle(amber, 36), 13], [63, SCN.rpjar(brown), 17], [69, SCN.rpbottle(green, 40), 14], [75, SCN.rpbottle(brown, 46), 15],
        [82, SCN.rpscales, 30], [90, SCN.rpbottle(amber, 32), 13], [95, SCN.rpbottle(dark, 40), 14]
      ];
      items.forEach(([p, svg, w]) => b += SBX("", svg, `left:${p}%;bottom:9px;--w:${w}`));
      b += SBX("rpmortarbx", SCN.rpmortar, "left:36%;bottom:9px;--w:46") + SBX("rppestlebx", SCN.rppestle, "left:calc(36% + 17px);bottom:30px;--w:11");
      return b;
    },
  },
});

/* Barbie-style banner car: a pink convertible whose blonde hair waves in the wind as it drives.
   The car and the hair are two images (barbie-car-base.webp, barbie-car-hair.webp); the hair is drawn as a small
   wavy mesh on a canvas. The loop only runs while the banner canvas exists and the tab is visible; with animations
   off (or reduced motion) the hair is drawn once, still. */
const BCAR = { base: null, hair: null, loaded: 0, running: false };
function barbieCarStart() {
  if (!document.querySelector(".theme-banner .bcarc")) return;
  if (!BCAR.base) {
    BCAR.base = new Image(); BCAR.hair = new Image();
    BCAR.base.onload = BCAR.hair.onload = () => { BCAR.loaded++; };
    BCAR.base.src = "barbie-car-base.webp"; BCAR.hair.src = "barbie-car-hair.webp";
  }
  if (BCAR.running) return;
  BCAR.running = true;
  const HKX = 153.6, HKY = 44.4, HKW = 84, HKH = 104, NX = 14, NY = 16;
  function draw(cv, t) {
    const c = cv.getContext("2d"), W = cv.width, H = cv.height, K = W / 710, A = 2.1;
    c.clearRect(0, 0, W, H);
    c.drawImage(BCAR.base, 0, 0, W, H);
    const cw = HKW / NX, ch = HKH / NY, ph = t * 10;
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const u = 1 - (i * cw + cw / 2) / HKW, v = (j * ch + ch / 2) / HKH, w = Math.pow(Math.max(0, u), 1.25) * Math.min(1, .55 + v * .7);
      const dy = (w * (3.4 * Math.sin(ph - u * 5.5 + v * 1.3) + 1.5 * Math.sin(ph * 1.7 - u * 9 + v * 2)) - w * 2.2) * A;
      const dx = (-w * (1.8 + 1.1 * Math.sin(ph * 1.3 - u * 4 + v)) - w * 2.5) * A;
      c.drawImage(BCAR.hair, i * cw, j * ch, cw + 1, ch + 1, (HKX + i * cw) * K + dx, (HKY + j * ch) * K + dy, cw * K + .8, ch * K + .8);
    }
  }
  function frame(ts) {
    const list = document.querySelectorAll(".theme-banner .bcarc");
    if (!list.length) { BCAR.running = false; return; }
    const still = document.documentElement.getAttribute("data-anim") === "off" || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (BCAR.loaded >= 2 && !document.hidden) list.forEach(cv => draw(cv, still ? .6 : ts / 1000));
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function buildThemeFx() {
  const theme = document.documentElement.getAttribute("data-theme");
  const SCENE = THEME_SCENES[theme];
  const kind = (["halloween", "christmas", "easter", "antimicrobial", "swiftie"].includes(theme) || SCENE) ? theme : null;
  const tgl = document.getElementById("animToggle");
  if (tgl) tgl.classList.toggle("show", !!kind);

  // ---- full-page layer (falling snow, drifting ghosts) ----
  let layer = document.getElementById("themeFx");
  if (!kind || kind === "easter") { if (layer) layer.remove(); layer = null; }
  else if (document.body) {
    if (!layer) {
      layer = document.createElement("div");
      layer.id = "themeFx"; layer.className = "theme-fx"; layer.setAttribute("aria-hidden", "true");
      document.body.appendChild(layer);
    }
    if (layer.dataset.kind !== kind) {
      layer.dataset.kind = kind;
      let h = "";
      if (kind === "christmas") {
        for (let i = 0; i < 42; i++) {
          const size = fxRand(9, 20).toFixed(1), left = fxRand(0, 100).toFixed(1);
          const dur = fxRand(9, 18).toFixed(1), delay = (-fxRand(0, 18)).toFixed(1), sway = fxRand(14, 46).toFixed(0);
          h += `<i class="flake" style="left:${left}%;font-size:${size}px;animation-duration:${dur}s,${(dur / 3).toFixed(1)}s;animation-delay:${delay}s,${delay}s;--sway:${sway}px;opacity:${fxRand(.55, .95).toFixed(2)}">${i % 3 ? "&#10052;" : "&#10053;"}</i>`;
        }
      } else if (SCENE) {
        h = SCENE.layer();
      } else if (kind === "swiftie") {
        const cols = ["#ffffff", "#ffd1ea", "#d9c2ff", "#bfe3ff", "#ffe9a8"];
        for (let i = 0; i < 26; i++) {
          const c = cols[i % cols.length];
          h += `<i class="sp" style="left:${fxRand(1, 97).toFixed(1)}%;top:${fxRand(3, 95).toFixed(1)}%;font-size:${fxRand(10, 22).toFixed(0)}px;color:${c};animation-duration:${fxRand(2.5, 6).toFixed(1)}s;animation-delay:${(-fxRand(0, 6)).toFixed(1)}s">${i % 4 === 3 ? "&#10023;" : "&#10022;"}</i>`;
        }
        const glyphs = ["&#9825;", "&#9834;", "&#9835;", "&#9825;", "&#10022;"], gc = ["#ff9ac9", "#b79cff", "#7fc3f0", "#f5c451", "#ff7eb6"];
        for (let i = 0; i < 12; i++) {
          h += `<i class="rise" style="--dx:${fxRand(-90, 90).toFixed(0)}px;left:${fxRand(2, 96).toFixed(1)}%;font-size:${fxRand(14, 26).toFixed(0)}px;color:${gc[i % gc.length]};animation-duration:${fxRand(30, 60).toFixed(0)}s;animation-delay:${(-fxRand(0, 60)).toFixed(0)}s">${glyphs[i % glyphs.length]}</i>`;
        }
      } else if (kind === "antimicrobial") {
        const types = ["bacillus", "virus", "cocci", "phage", "spirillum", "virus", "bacillus"];
        for (let i = 0; i < 20; i++) {
          const t = types[i % types.length];
          h += `<span class="germ" style="--s:${fxRand(.6, 1.5).toFixed(2)};--dx:${fxRand(-140, 140).toFixed(0)}px;left:${fxRand(0, 96).toFixed(1)}%;animation-duration:${fxRand(45, 90).toFixed(0)}s;animation-delay:${(-fxRand(0, 90)).toFixed(0)}s"><span class="g" style="--r:${fxRand(20, 70).toFixed(0)}deg;animation-duration:${fxRand(6, 12).toFixed(1)}s">${FX_SVG[t]}</span></span>`;
        }
      } else {
        for (let i = 0; i < 4; i++) {
          h += `<span class="drift" style="top:${fxRand(15, 75).toFixed(0)}%;animation-duration:${fxRand(26, 44).toFixed(0)}s;animation-delay:${(-fxRand(0, 40)).toFixed(0)}s;transform:scale(${fxRand(.7, 1.15).toFixed(2)})"><span class="bob">${FX_SVG.ghost}</span></span>`;
        }
      }
      layer.innerHTML = h;
    }
  }

  // ---- banner strip under the top bar ----
  const banner = document.getElementById("themeBanner");
  if (!banner) return;
  if (!kind) { banner.innerHTML = ""; banner.dataset.kind = ""; stopBunnyCycle(); return; }
  if (banner.dataset.kind === kind) return;
  banner.dataset.kind = kind;
  let b = "";
  if (kind === "christmas") {
    for (let i = 0; i < 6; i++) b += `<span class="sprite tree" style="left:${(6 + i * 17).toFixed(0)}%">${FX_SVG.tree}</span>`;
    for (let i = 0; i < 2; i++) b += `<span class="runner" style="animation-duration:${14 + i * 3}s;animation-delay:${-i * 7}s"><span class="rd">${FX_SVG.reindeer}</span></span>`;
  } else if (SCENE) {
    b = SCENE.banner();
  } else if (kind === "swiftie") {
    b += `<span class="disco" style="left:7%">${FX_SVG.disco}</span><span class="disco" style="left:78%;zoom:.8;animation-delay:-2s">${FX_SVG.disco}</span>`;
    const sets = [["#ff9ac9", "#fff", "#b79cff", "#7fc3f0", "#ffe08a", "#ff9ac9", "#fff", "#b79cff"], ["#7fc3f0", "#ffe08a", "#ff9ac9", "#fff", "#b79cff", "#7fc3f0", "#ffe08a", "#ff9ac9"], ["#fff", "#b79cff", "#ffe08a", "#ff9ac9", "#7fc3f0", "#fff", "#b79cff", "#ffe08a"]];
    sets.forEach((c, i) => { b += `<span class="bracelet" style="left:${(22 + i * 19).toFixed(0)}%;bottom:${(8 + (i % 2) * 14)}px;animation-delay:${(-i * 1.4).toFixed(1)}s">${FX_SVG.bracelet(c)}</span>`; });
    const cols = ["#fff", "#ffd1ea", "#fff3b0", "#d9c2ff"];
    for (let i = 0; i < 18; i++) b += `<i class="bsp" style="left:${fxRand(2, 97).toFixed(0)}%;top:${fxRand(4, 70).toFixed(0)}%;font-size:${fxRand(9, 17).toFixed(0)}px;color:${cols[i % 4]};animation-duration:${fxRand(1.8, 4).toFixed(1)}s;animation-delay:${(-fxRand(0, 4)).toFixed(1)}s">${i % 5 === 4 ? "&#9834;" : "&#10022;"}</i>`;
  } else if (kind === "antimicrobial") {
    const types = ["bacillus", "virus", "cocci", "phage", "spirillum", "virus", "bacillus", "cocci"];
    for (let i = 0; i < 8; i++) {
      b += `<span class="germb" style="--s:${fxRand(.55, .95).toFixed(2)};--y0:${fxRand(2, 18).toFixed(0)}px;--y1:${fxRand(10, 28).toFixed(0)}px;--still:${(6 + i * 12).toFixed(0)}%;animation-duration:${fxRand(24, 40).toFixed(0)}s;animation-delay:${(-fxRand(0, 40)).toFixed(0)}s"><span class="g" style="--r:${fxRand(15, 45).toFixed(0)}deg">${FX_SVG[types[i]]}</span></span>`;
    }
    for (let i = 0; i < 3; i++) b += `<span class="capsule" style="left:${(18 + i * 30).toFixed(0)}%;animation-delay:${(-i * 1.3).toFixed(1)}s">${FX_SVG.capsule}</span>`;
    for (let i = 0; i < 9; i++) b += `<span class="bubble" style="left:${fxRand(2, 96).toFixed(0)}%;animation-duration:${fxRand(3, 6).toFixed(1)}s;animation-delay:${(-fxRand(0, 6)).toFixed(1)}s"></span>`;
  } else if (kind === "halloween") {
    for (let i = 0; i < 7; i++) b += `<span class="sprite pumpkin" style="left:${(4 + i * 15).toFixed(0)}%;animation-delay:${(-fxRand(0, 3)).toFixed(1)}s">${FX_SVG.pumpkin}</span>`;
    for (let i = 0; i < 3; i++) b += `<span class="floater" style="left:${(14 + i * 33).toFixed(0)}%;animation-delay:${(-i * 2.2).toFixed(1)}s">${FX_SVG.ghost}</span>`;
  } else {
    const eggs = [["#ffb3c7", "#fff"], ["#b8e6d8", "#fff7a8"], ["#c9b8f0", "#fff"], ["#ffe08a", "#ff9ab8"]];
    for (let i = 0; i < 4; i++) b += `<span class="sprite egg" style="left:${(10 + i * 24).toFixed(0)}%">${FX_SVG.egg(...eggs[i])}</span>`;
    for (let i = 0; i < 3; i++) b += `<span class="chick" style="left:${(18 + i * 30).toFixed(0)}%;animation-delay:${(-i * 0.5).toFixed(1)}s">${FX_SVG.chick}</span>`;
    b += `<span class="bunny-actor" style="display:none"><span class="b-hop"><span class="b-side">${FX_SVG.bunnySide}</span><span class="b-front" style="display:none">${FX_SVG.bunny}</span></span></span>`;
  }
  banner.innerHTML = b;
  barbieCarStart();
  startBunnyCycle();
}
document.addEventListener("DOMContentLoaded", buildThemeFx);

const MONTH_NAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const WEEKDAY_ABBR = ["Sun","Mon","Tue","Wed","Thur","Fri","Sat"];
function weekdayAbbr(y, mIdx, d) { return WEEKDAY_ABBR[new Date(y, mIdx, d).getDay()]; }

/* =====================================================================
   UI dialogs — replaces window.confirm/alert/prompt everywhere in the
   app with a styled modal matching the rest of the UI, since browser-
   native dialogs look and behave inconsistently across platforms. The
   markup is injected into every page on first use rather than needing
   to be added to each HTML file individually.
   ===================================================================== */
function ensureDialogRoot() {
  if (document.getElementById("uiDialogOverlay")) return;
  const wrap = document.createElement("div");
  wrap.innerHTML = `
    <div class="overlay" id="uiDialogOverlay" style="display:none;">
      <div class="modal">
        <h3 id="uiDialogTitle">Notice</h3>
        <p class="small" id="uiDialogMessage" style="white-space:pre-line;"></p>
        <div id="uiDialogBody"></div>
        <div id="uiDialogMsg"></div>
        <div class="modal-actions" id="uiDialogActions"></div>
      </div>
    </div>`;
  document.body.appendChild(wrap.firstElementChild);
}

/** Styled replacement for window.alert(). Resolves once dismissed. */
function uiAlert(message, title) {
  return new Promise((resolve) => {
    ensureDialogRoot();
    document.getElementById("uiDialogTitle").textContent = title || "Notice";
    document.getElementById("uiDialogMessage").textContent = message;
    document.getElementById("uiDialogBody").innerHTML = "";
    document.getElementById("uiDialogMsg").innerHTML = "";
    document.getElementById("uiDialogActions").innerHTML =
      `<button class="primary" id="uiDialogOk">OK</button>`;
    document.getElementById("uiDialogOverlay").style.display = "flex";
    document.getElementById("uiDialogOk").onclick = () => {
      document.getElementById("uiDialogOverlay").style.display = "none";
      resolve();
    };
  });
}

/** Styled replacement for window.confirm(). Resolves true/false. */
function uiConfirm(message, title) {
  return new Promise((resolve) => {
    ensureDialogRoot();
    document.getElementById("uiDialogTitle").textContent = title || "Please confirm";
    document.getElementById("uiDialogMessage").textContent = message;
    document.getElementById("uiDialogBody").innerHTML = "";
    document.getElementById("uiDialogMsg").innerHTML = "";
    document.getElementById("uiDialogActions").innerHTML = `
      <button class="secondary" id="uiDialogCancel">Cancel</button>
      <button class="danger" id="uiDialogConfirm">Confirm</button>`;
    document.getElementById("uiDialogOverlay").style.display = "flex";
    const close = (result) => {
      document.getElementById("uiDialogOverlay").style.display = "none";
      resolve(result);
    };
    document.getElementById("uiDialogCancel").onclick = () => close(false);
    document.getElementById("uiDialogConfirm").onclick = () => close(true);
  });
}

/** Styled replacement for window.prompt(). Resolves the entered string,
 *  or null if cancelled. opts: {type, required, title, okLabel}. */
function uiPrompt(message, defaultValue, opts) {
  opts = opts || {};
  return new Promise((resolve) => {
    ensureDialogRoot();
    document.getElementById("uiDialogTitle").textContent = opts.title || "Input required";
    document.getElementById("uiDialogMessage").textContent = message;
    document.getElementById("uiDialogMsg").innerHTML = "";
    const inputType = opts.type || "text";
    const val = defaultValue == null ? "" : defaultValue;
    document.getElementById("uiDialogBody").innerHTML = inputType === "textarea"
      ? `<textarea id="uiDialogInput" rows="3">${escapeHtml(val)}</textarea>`
      : `<input type="${inputType}" id="uiDialogInput" value="${escapeHtml(val)}">`;
    document.getElementById("uiDialogActions").innerHTML = `
      <button class="secondary" id="uiDialogCancel">Cancel</button>
      <button class="primary" id="uiDialogConfirm">${opts.okLabel || "OK"}</button>`;
    document.getElementById("uiDialogOverlay").style.display = "flex";
    const input = document.getElementById("uiDialogInput");
    setTimeout(() => input.focus(), 30);
    const close = (result) => {
      document.getElementById("uiDialogOverlay").style.display = "none";
      resolve(result);
    };
    document.getElementById("uiDialogCancel").onclick = () => close(null);
    const submit = () => {
      const v = input.value;
      if (opts.required && !v.trim()) {
        showMsg(document.getElementById("uiDialogMsg"), "This field is required.", "error");
        return;
      }
      close(v);
    };
    document.getElementById("uiDialogConfirm").onclick = submit;
    if (inputType !== "textarea") {
      input.addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); });
    }
  });
}

/* =====================================================================
   Reusable TOIL multi-time-range picker — a clock dial (07:00–19:00,
   5-minute increments): click once for a start time, click again for
   the end, and it becomes a highlighted range; repeat for as many
   separate ranges as needed in the same request (e.g. 08:00–10:00 AND
   16:00–18:00). Every range is also editable afterwards via a
   start/end dropdown pair in the list underneath, with its own Remove
   button, plus Undo-last-range and Clear-all. This is a factory
   function (not globals) specifically so more than one instance can
   exist on a page — e.g. the request modal and an "amend times" modal
   — without their state colliding.
   ===================================================================== */
function createTimeRangePicker(container, initialRanges) {
  const START = 420, END = 1140, STEP = 5; // 07:00–19:00
  let pending = null;
  const timeStrToMin = (s) => { const [h, m] = s.split(":").map(Number); return h * 60 + m; };
  let ranges = (initialRanges || []).map(r => ({ start: timeStrToMin(r.start), end: timeStrToMin(r.end) }));

  function fmt(m) { return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); }
  function inRange(m) { return ranges.some(q => m >= q.start && m < q.end); }
  function sortMerge() {
    ranges.sort((a, b) => a.start - b.start);
    const out = [];
    for (const q of ranges) {
      if (out.length && q.start <= out[out.length - 1].end) {
        out[out.length - 1].end = Math.max(out[out.length - 1].end, q.end);
      } else out.push({ ...q });
    }
    ranges = out;
  }

  container.innerHTML = `
    <div class="trp-layout" style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start;">
      <div class="trp-dial-col" style="flex:0 0 auto;margin:0 auto;">
        <svg class="trp-svg" viewBox="0 0 310 310" style="width:100%;max-width:230px;touch-action:manipulation;"></svg>
      </div>
      <div class="trp-info-col" style="flex:1 1 220px;min-width:220px;">
        <div style="display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap;padding:8px 10px;background:var(--surface-subtle);border:1px solid var(--border);border-radius:8px;margin-bottom:8px;">
          <div>
            <div class="trp-instruction" style="font-weight:700;font-size:13px;"></div>
            <div class="small">Click once for start, then click again for end.</div>
          </div>
          <div class="trp-current" style="font-size:16px;font-weight:700;font-variant-numeric:tabular-nums;"></div>
        </div>
        <div class="trp-ranges" style="max-height:150px;overflow-y:auto;"></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
          <button type="button" class="secondary trp-undo">Undo last range</button>
          <button type="button" class="secondary trp-clear">Clear all</button>
        </div>
      </div>
    </div>`;

  const svg = container.querySelector(".trp-svg");
  const instructionEl = container.querySelector(".trp-instruction");
  const currentEl = container.querySelector(".trp-current");
  const rangeListEl = container.querySelector(".trp-ranges");

  const NS = "http://www.w3.org/2000/svg";
  const cx = 155, cy = 155, r = 128;
  function E(n, attrs) {
    const el = document.createElementNS(NS, n);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }
  function point(m, rad) {
    rad = rad == null ? r : rad;
    const f = (m - START) / (END - START);
    const a = -Math.PI / 2 + f * Math.PI * 2;
    return { x: cx + Math.cos(a) * rad, y: cy + Math.sin(a) * rad };
  }

  svg.appendChild(E("circle", { cx, cy, r, fill: "#fbfcfe", stroke: "#d0d7e2", "stroke-width": 2 }));
  const arcLayer = E("g"); svg.appendChild(arcLayer);
  for (let h = 7; h <= 18; h++) {
    const p = point(h * 60, r - 26);
    const t = E("text", { x: p.x, y: p.y, "text-anchor": "middle", "dominant-baseline": "middle", fill: "#172033", "font-size": 11, "font-weight": 700 });
    t.textContent = String(h).padStart(2, "0");
    svg.appendChild(t);
  }
  const epText = E("text", { x: cx, y: 16, "text-anchor": "middle", fill: "#667085", "font-size": 9 });
  epText.textContent = "07:00 / 19:00";
  svg.appendChild(epText);

  // A single wide, invisible ring sits under the dots and is the REAL
  // click target for most of the dial — clicking anywhere in this
  // band computes the angle from the centre and picks the nearest
  // 5-minute time, rather than requiring a precise hit on one of the
  // 144 individual dots (which, packed this tightly, would just cause
  // mis-clicks if each dot's own hit-area were simply made bigger —
  // adjacent dots are only a few pixels apart). A click landing
  // exactly on a dot still uses that dot's own handler underneath, so
  // both paths agree.
  const hitRing = E("circle", { cx, cy, r, fill: "none", stroke: "transparent", "stroke-width": 26, "pointer-events": "stroke" });
  hitRing.style.cursor = "pointer";
  hitRing.addEventListener("click", (evt) => {
    const rect = svg.getBoundingClientRect();
    const vb = svg.viewBox.baseVal;
    const scaleX = vb.width / rect.width;
    const scaleY = vb.height / rect.height;
    const clickX = (evt.clientX - rect.left) * scaleX + vb.x;
    const clickY = (evt.clientY - rect.top) * scaleY + vb.y;
    let a = Math.atan2(clickY - cy, clickX - cx) + Math.PI / 2; // 0 = 07:00 position (top)
    if (a < 0) a += 2 * Math.PI;
    const f = a / (2 * Math.PI);
    let m = START + f * (END - START);
    m = Math.round(m / STEP) * STEP;
    m = Math.max(START, Math.min(END, m));
    choose(m);
  });
  svg.appendChild(hitRing);

  const dots = [];
  for (let m = START; m < END; m += STEP) {
    const p = point(m);
    const d = E("circle", { cx: p.x, cy: p.y, r: m % 60 === 0 ? 4 : 2.2, fill: "#94a3b8", tabindex: 0, role: "button", "aria-label": "Select " + fmt(m) });
    d.style.cursor = "pointer";
    d.dataset.m = m;
    d.addEventListener("click", () => choose(m));
    d.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(m); } });
    svg.appendChild(d);
    dots.push(d);
  }
  const p19 = point(END, r - 13);
  const endDot = E("circle", { cx: p19.x, cy: p19.y, r: 4.5, fill: "#475569", tabindex: 0, role: "button", "aria-label": "Select 19:00" });
  endDot.style.cursor = "pointer";
  endDot.addEventListener("click", () => choose(END));
  svg.appendChild(endDot);

  function redrawArcs() {
    arcLayer.innerHTML = "";
    ranges.forEach((q) => {
      const samples = [];
      for (let m = q.start; m <= q.end; m += 5) samples.push(point(m, r - 16));
      if (samples.length > 1) {
        let d = "M " + samples[0].x + " " + samples[0].y;
        for (let i = 1; i < samples.length; i++) d += " L " + samples[i].x + " " + samples[i].y;
        arcLayer.appendChild(E("path", { d, fill: "none", stroke: "#dbeafe", "stroke-width": 22, "stroke-linecap": "round" }));
      }
    });
  }

  function renderRangeList() {
    rangeListEl.innerHTML = "";
    if (!ranges.length) {
      rangeListEl.innerHTML = '<div class="small">No time ranges selected yet.</div>';
      return;
    }
    ranges.forEach((q, i) => {
      const row = document.createElement("div");
      row.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 8px;margin:4px 0;border:1px solid var(--border);border-radius:6px;background:var(--surface-subtle);flex-wrap:wrap;";

      function makeSelect(value, min, max) {
        const sel = document.createElement("select");
        sel.style.cssText = "width:auto;min-width:80px;";
        for (let m = min; m <= max; m += STEP) {
          const opt = document.createElement("option");
          opt.value = m; opt.textContent = fmt(m);
          if (m === value) opt.selected = true;
          sel.appendChild(opt);
        }
        return sel;
      }

      const startSel = makeSelect(q.start, START, END - STEP);
      const endSel = makeSelect(q.end, START + STEP, END);
      const dash = document.createElement("span");
      dash.textContent = "–";
      dash.style.fontWeight = "700";

      function applyEdit() {
        let newStart = Number(startSel.value);
        let newEnd = Number(endSel.value);
        if (newEnd <= newStart) {
          newEnd = Math.min(END, newStart + STEP);
          endSel.value = String(newEnd);
        }
        ranges[i] = { start: newStart, end: newEnd };
        sortMerge();
        rerender();
      }
      startSel.addEventListener("change", applyEdit);
      endSel.addEventListener("change", applyEdit);

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "danger";
      removeBtn.textContent = "Remove";
      removeBtn.addEventListener("click", () => { ranges.splice(i, 1); rerender(); });

      const editWrap = document.createElement("div");
      editWrap.style.cssText = "display:flex;align-items:center;gap:6px;";
      editWrap.append(startSel, dash, endSel);
      row.append(editWrap, removeBtn);
      rangeListEl.appendChild(row);
    });
  }

  function rerender() {
    redrawArcs();
    dots.forEach((d) => {
      const m = +d.dataset.m;
      const selected = inRange(m);
      const isPending = pending === m;
      d.setAttribute("fill", isPending ? "#172033" : selected ? "#2563eb" : "#94a3b8");
      d.setAttribute("r", isPending ? 7 : selected ? 5 : (m % 60 === 0 ? 4 : 2.2));
    });
    const endSelected = ranges.some((q) => q.end === END);
    endDot.setAttribute("fill", pending === END ? "#172033" : endSelected ? "#2563eb" : "#475569");
    instructionEl.textContent = pending === null ? "Select a start time" : "Now select the end time";
    currentEl.textContent = pending === null ? "—" : fmt(pending) + " →";
    renderRangeList();
  }

  function choose(m) {
    if (pending === null) { pending = m; rerender(); return; }
    if (m === pending) { pending = null; rerender(); return; }
    const a = Math.min(pending, m), b = Math.max(pending, m);
    ranges.push({ start: a, end: b });
    pending = null;
    sortMerge();
    rerender();
  }

  container.querySelector(".trp-undo").addEventListener("click", () => {
    if (pending !== null) pending = null; else ranges.pop();
    rerender();
  });
  container.querySelector(".trp-clear").addEventListener("click", () => {
    ranges = []; pending = null; rerender();
  });

  rerender();

  return {
    getRanges() { return ranges.map((q) => ({ start: fmt(q.start), end: fmt(q.end) })); },
  };
}

/* ---------------- session / auth ---------------- */
async function getSession() {
  const { data } = await sb.auth.getSession();
  return data.session ?? null;
}

/* =====================================================================
   Outage handling — shown when the portal's backend (Supabase) can't be
   reached. Instead of a broken page, or being signed out because the
   profile couldn't be loaded, people get a clear message and the page
   retries by itself and reloads as soon as the service is back.
   (If GitHub itself is down the page never loads at all.)
   ===================================================================== */
const OUTAGE_CONTACT = "";   // optional, e.g. "Contact Ish Yasin on ext. 1234" — shown on the message
let _outageShown = false, _outageTimer = null, _profileOutage = false;

function isOutageError(e) {
  if (!e) return false;
  const st = e.status, msg = String(e.message || e);
  return st === 0 || (st >= 500 && st < 600) ||
    /failed to fetch|networkerror|network request failed|load failed|fetch failed|timed? ?out|gateway/i.test(msg);
}

async function backendReachable() {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 8000);
  try {
    const r = await fetch(`${SUPABASE_URL}/auth/v1/health`, { headers: { apikey: SUPABASE_ANON_KEY }, cache: "no-store", signal: ctl.signal });
    return r.status < 500;
  } catch (e) { return false; }
  finally { clearTimeout(t); }
}

function showOutage() {
  if (_outageShown) return;
  _outageShown = true;
  const el = document.createElement("div");
  el.id = "outageOverlay";
  el.setAttribute("role", "alertdialog");
  el.setAttribute("aria-live", "assertive");
  el.setAttribute("aria-label", "Pharmacy Portal is temporarily unavailable");
  el.style.cssText = "position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:20px;background:#eef1f5;font-family:Inter,system-ui,-apple-system,Segoe UI,Arial,sans-serif;color:#1a2744;overflow:auto;";
  const offline = typeof navigator !== "undefined" && navigator.onLine === false;
  el.innerHTML = `
    <div style="max-width:480px;width:100%;background:#fff;border:1px solid #d9dee7;border-top:4px solid #12a0ad;border-radius:14px;padding:30px 28px;box-shadow:0 20px 50px rgba(26,39,68,.14);text-align:center;">
      <div style="font-size:22px;font-weight:800;">Pharmacy Portal</div>
      <div style="font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#667085;margin:3px 0 18px;">by ED&amp;G&trade;</div>
      <h1 style="font-size:19px;margin:0 0 10px;">${offline ? "You appear to be offline" : "The portal is temporarily unavailable"}</h1>
      <p style="margin:0 0 10px;font-size:14px;line-height:1.5;color:#3b4560;">${offline
        ? "Your device has lost its internet connection. Check your network and the page will carry on by itself."
        : "The portal can&rsquo;t reach its server right now. This is usually short-lived and nothing has been lost &mdash; anything saved before this appeared is safe."}</p>
      <p style="margin:0 0 18px;font-size:13px;color:#667085;" id="outageStatus">Checking again automatically&hellip;</p>
      <button type="button" id="outageRetry" style="background:#0f7b84;color:#fff;border:0;border-radius:8px;padding:11px 22px;font-size:14px;font-weight:600;cursor:pointer;">Try again now</button>
      ${OUTAGE_CONTACT ? `<p style="margin:18px 0 0;font-size:13px;color:#3b4560;">${escapeHtml(OUTAGE_CONTACT)}</p>` : ""}
    </div>`;
  document.body.appendChild(el);

  const status = el.querySelector("#outageStatus");
  const check = async () => {
    status.textContent = "Checking…";
    if (await backendReachable()) { status.textContent = "Back online — reloading…"; window.location.reload(); return true; }
    status.textContent = "Still unavailable. Trying again in 15 seconds…";
    return false;
  };
  el.querySelector("#outageRetry").addEventListener("click", check);
  _outageTimer = setInterval(check, 15000);
  window.addEventListener("online", check);
}

// A failed network call that nobody caught (e.g. a page's own data load) also means an outage.
window.addEventListener("unhandledrejection", (ev) => {
  if (ev.reason instanceof TypeError || isOutageError(ev.reason)) {
    backendReachable().then(ok => { if (!ok) showOutage(); });
  }
});

async function getCurrentProfile() {
  const session = await getSession();
  if (!session) return null;
  const { data, error } = await sb.from("profiles").select("*").eq("id", session.user.id).single();
  _profileOutage = !!error && isOutageError(error);
  if (error) return null;
  return data;
}

async function signOut() {
  try { await echoPushDisable(); } catch (e) {}   // this browser stops getting Echo notifications for the account
  try { localStorage.removeItem("lm_dash_seen"); } catch (e) {}
  try {
    // 'local' scope only clears THIS browser's session — it doesn't
    // need to revoke every other session tied to the account, which
    // is less work and less likely to hit a snag than the default
    // 'global' scope. Combined with the try/catch below, this makes
    // sign-out work even if the remote call has any trouble at all.
    try { localStorage.removeItem(THEME_STORAGE_KEY); } catch (e) {}   // the theme belongs to the signed-in session only
    await sb.auth.signOut({ scope: "local" });
  } catch (e) {
    // Even if the remote sign-out call fails (an already-expired or
    // already-rotated token, a network blip), we still want to clear
    // the local session and get back to the login page — a failed
    // network call here should never leave someone stuck unable to log out.
  }
  // Belt-and-braces: sb.auth.signOut() above can itself bail out
  // *without* clearing the stored session — it first calls
  // getSession(), which can try to silently refresh an expired/invalid
  // token, and if THAT fails, the client returns an error instead of
  // throwing and skips clearing localStorage entirely. When that
  // happened, this function still redirected to login.html believing
  // sign-out had worked, but login.html's own getSession() check found
  // the still-present session and bounced straight back into the app —
  // "signed out" in appearance only, with no way to actually log out.
  // Wiping every sb-*-auth-token key directly guarantees the session is
  // gone regardless of what the SDK call above did or didn't manage.
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith("sb-") && k.endsWith("-auth-token"))
      .forEach((k) => localStorage.removeItem(k));
  } catch (e) {
    // localStorage can throw in rare cases (private browsing, storage
    // disabled) — never let that stop the redirect below.
  }
  // replace(), not href — so the browser's back button can't land on
  // a cached, still-"logged-in"-looking page after signing out.
  window.location.replace("login.html");
}

// Topbar theme picker. Locked people see it greyed out with the reason;
// otherwise it lists every theme open to everyone, plus their current
// theme (so it always displays correctly), or everything for a Developer.
function themePickerHtml(profile) {
  const dev = profile.role === "developer";
  const locked = !!profile.theme_locked && !dev;
  const keys = Object.keys(THEMES).filter(k => dev || k === profile.theme || !THEME_RESTRICTED.has(k));
  if (!locked && keys.length <= 1) return "";
  const opts = keys.map(k => `<option value="${k}"${profile.theme === k ? " selected" : ""}>${THEMES[k]}</option>`).join("");
  return `<select id="themeSelectOwn" class="mode-select" data-current="${profile.theme}" aria-label="Theme"${locked ? ' disabled title="Your theme has been locked by an administrator"' : ' title="Choose your theme"'}>${opts}</select>`;
}

/** Call at the top of every protected page. Redirects if not logged in,
 *  not active, needs a password reset, or lacks an allowed role. */
async function requireAuth(allowedRoles) {
  const session = await getSession();
  if (!session) { window.location.href = "login.html"; return null; }

  const profile = await getCurrentProfile();
  if (!profile && _profileOutage) {
    // Backend unreachable — don't sign anyone out for that.
    showOutage();
    return null;
  }
  if (!profile || !profile.active) {
    await sb.auth.signOut();
    window.location.href = "login.html?err=inactive";
    return null;
  }
  await loadThemeSchedule();
  await loadThemeRestrictions();
  applyTheme(effectiveTheme(profile));
  applyColorMode(profile.color_mode);
  if (profile.must_reset_password && !window.location.pathname.endsWith("reset-password.html")) {
    window.location.href = "reset-password.html";
    return null;
  }
  if (allowedRoles && !allowedRoles.includes(profile.role)) {
    window.location.href = "portal.html";
    return null;
  }
  // A viewer may only open the Huddle Board and Quick Links (and the portal home).
  if (isTechnicianRole(profile) && !VIEWER_PAGES.includes(window.location.pathname.split("/").pop())) {
    window.location.href = "portal.html";
    return null;
  }
  renderTopbar(profile);
  if (isPharmacyAdmin(profile)) applyPharmacyAdminMode();
  checkPrivacyNotice();
  checkFeedbackRequest();
  checkBackupOffBanner(profile);
  return profile;
}

function isLeadPlus(profile) { return ["lead_pharmacist", "superuser", "developer"].includes(profile.role); }
function isSuperuserPlus(profile) { return ["superuser", "developer"].includes(profile.role); }
function isDeveloper(profile) { return profile.role === "developer"; }
// Two limited roles. "technician" sees ONLY the Huddle Board and Quick Links;
// "senior_technician" can also post on the Huddle Board and view the on-call
// rota (read-only). Neither sees the leave calendar. Neither takes leave or sits in the on-call pool.
function isTechnicianRole(profile) { return profile.role === "technician"; }
function isReadOnlyRole(profile) { return profile.role === "technician" || profile.role === "senior_technician" || profile.role === "pharmacy_admin"; }
// Pharmacy Admin: can VIEW everything (all leave, approvals, admin, audit, on-call) but can never
// request, amend, approve or delete anything. Enforced in the database; the UI also hides write controls.
function isPharmacyAdmin(profile) { return !!profile && profile.role === "pharmacy_admin"; }
function canPostHuddle(profile) { return ["lead_pharmacist", "superuser", "developer", "senior_technician"].includes(profile.role); }
const VIEWER_PAGES = ["portal.html", "huddle.html", "links.html", "tasks.html", "chat.html", "reset-password.html", "login.html", "index.html", "feedback.html", ""];
// In the on-call pool for at least one site — governs whether "My
// On-Call Dates" and "Swaps" are shown on oncall.html.
function isOncallPoolMember(profile) { return !!(profile.oncall_worthing || profile.oncall_st_richards); }

// Mirrors the database's can_process_leave_for() rule — used purely to
// show/hide Approve/Reject buttons in the UI; the real enforcement
// happens server-side in approve_leave()/reject_leave() regardless.
//  - Developer: anyone, including themselves.
//  - Clinical Team Lead (superuser): Pharmacist/Lead Pharmacist targets,
//    or their own leave — never another Clinical Team Lead's.
//  - Lead Pharmacist: Pharmacist targets only — never their own, never
//    another Lead Pharmacist's, never a Clinical Team Lead's.
function canProcessLeaveForRole(actorProfile, targetProfile) {
  if (!actorProfile || !targetProfile) return false;
  if (actorProfile.role === "developer") return true;
  if (actorProfile.role === "superuser") {
    if (targetProfile.id === actorProfile.id) return true;
    return targetProfile.role === "pharmacist" || targetProfile.role === "lead_pharmacist";
  }
  if (actorProfile.role === "lead_pharmacist") {
    return targetProfile.role === "pharmacist";
  }
  return false;
}

/* ---------------- topbar ---------------- */
/* ---------------- privacy notice (Developer publishes; everyone must agree) ---------------- */
// Turns the notice text into safe HTML: "## " heading, "- " bullet, blank line = new paragraph.
function renderNoticeHtml(text) {
  const out = []; let list = [], para = [];
  const flushList = () => { if (list.length) { out.push("<ul>" + list.map(t => "<li>" + t + "</li>").join("") + "</ul>"); list = []; } };
  const flushPara = () => { if (para.length) { out.push("<p>" + para.join("<br>") + "</p>"); para = []; } };
  String(text || "").replace(/\r/g, "").split("\n").forEach(raw => {
    const line = raw.trim();
    if (!line) { flushList(); flushPara(); return; }
    if (line.startsWith("## ")) { flushList(); flushPara(); out.push("<h4>" + escapeHtml(line.slice(3)) + "</h4>"); return; }
    if (line.startsWith("- ")) { flushPara(); list.push(escapeHtml(line.slice(2))); return; }
    flushList(); para.push(escapeHtml(line));
  });
  flushList(); flushPara();
  return out.join("");
}
/** Full-screen notice. opts.required -> must click "I agree" (no way to dismiss);
 *  opts.preview / otherwise -> a Close button. Resolves when dismissed/agreed. */
function showPrivacyNoticeModal(notice, opts) {
  opts = opts || {};
  return new Promise((resolve) => {
    const old = document.getElementById("pnOverlay"); if (old) old.remove();
    const ov = document.createElement("div");
    ov.id = "pnOverlay"; ov.className = "overlay"; ov.style.display = "flex"; ov.style.zIndex = "99980";
    ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-labelledby", "pnTitleH");
    ov.innerHTML = `<div class="modal modal-wide" style="max-width:720px;max-height:92vh;display:flex;flex-direction:column;">
      <h3 id="pnTitleH" style="margin-bottom:4px;">${escapeHtml(notice.title || "Privacy notice")}</h3>
      ${opts.required ? '<p class="small" style="margin:0 0 8px;">Please read this notice and click <strong>I agree</strong> to continue.</p>' : (opts.preview ? '<p class="small" style="margin:0 0 8px;"><strong>Preview.</strong> This is how people will see it.</p>' : "")}
      <div id="pnBodyBox" style="overflow-y:auto;flex:1;min-height:120px;border:1px solid var(--border,#ccc);border-radius:8px;padding:4px 14px;">${renderNoticeHtml(notice.body)}</div>
      <div id="pnErr"></div>
      <div class="modal-actions">
        ${opts.required ? '<button class="secondary" id="pnSignOut">Sign out</button><button class="primary" id="pnAgree">I agree</button>' : '<button class="primary" id="pnClose">Close</button>'}
      </div></div>`;
    document.body.appendChild(ov);
    const done = () => { ov.remove(); resolve(); };
    if (opts.required) {
      document.getElementById("pnSignOut").onclick = () => signOut();
      document.getElementById("pnAgree").onclick = async () => {
        const btn = document.getElementById("pnAgree"); btn.disabled = true; btn.textContent = "Saving…";
        try {
          const { error } = await sb.rpc("privacy_notice_accept", { p_version: notice.version });
          if (error) throw error;
          done();
        } catch (e) {
          btn.disabled = false; btn.textContent = "I agree";
          document.getElementById("pnErr").innerHTML = `<div class="msg error">${escapeHtml(e.message || "Could not save. Please try again.")}</div>`;
        }
      };
      document.getElementById("pnAgree").focus();
    } else {
      document.getElementById("pnClose").onclick = done;
      document.getElementById("pnClose").focus();
    }
  });
}
// Called once per page load after sign-in. Never blocks the page loading and
// never traps anyone if the notice can't be fetched (e.g. schema not yet updated).
// Clinical Team Leads / Developers / Pharmacy Admins: warn when automatic backup is switched off.
async function checkBackupOffBanner(profile) {
  try {
    if (!profile || !["superuser", "developer", "pharmacy_admin"].includes(profile.role)) return;
    const { data, error } = await sb.rpc("get_backup_auto_status");
    if (error || !data || data.auto_enabled !== false) return;
    if (document.getElementById("backupOffBanner")) return;
    const bar = document.createElement("div");
    bar.id = "backupOffBanner"; bar.setAttribute("role", "alert");
    bar.style.cssText = "background:#fdecea;color:#7f1d1d;border-bottom:2px solid #c62828;padding:8px 16px;font-size:14px;text-align:center;";
    const canDownload = profile.role !== "pharmacy_admin";
    bar.innerHTML = "<strong>Automatic backup is switched off.</strong> Backups are no longer emailed" + (canDownload ? ", so a backup must be downloaded manually. <a href=\"admin.html#backup\" style=\"color:inherit;font-weight:700;\">Download backup</a>" : ". Ask a Clinical Team Lead to download one manually.");
    const top = document.getElementById("topbar");
    if (top && top.parentNode) top.parentNode.insertBefore(bar, top.nextSibling); else document.body.prepend(bar);
  } catch (e) { /* ignore */ }
}
async function checkPrivacyNotice() {
  try {
    if (window.__pnChecking) return; window.__pnChecking = true;
    const { data, error } = await sb.rpc("privacy_notice_status");
    if (error || !data || !data.has_notice || !data.needs_ack) return;
    await showPrivacyNoticeModal(data, { required: true });
  } catch (e) { /* ignore */ } finally { window.__pnChecking = false; }
}
/* ---------------- Feedback request (sent by the Developer to a chosen group) ----------------
   A small card, not a blocking dialog: it shows on every page until the person has submitted the form
   (feedback.html). There is no dismiss button: it stays until they submit. */
async function checkFeedbackRequest() {
  try {
    if (window.__frChecking || document.getElementById("frCard")) return; window.__frChecking = true;
    if (/feedback\.html$/.test(window.location.pathname)) return;
    const { data, error } = await sb.rpc("my_pending_feedback_request");
    if (error || !data || !data.id) return;
    const card = document.createElement("div");
    card.id = "frCard"; card.setAttribute("role", "region"); card.setAttribute("aria-label", "Feedback requested");
    card.style.cssText = "position:fixed;right:18px;bottom:18px;z-index:9000;width:min(340px,calc(100vw - 36px));background:var(--surface,#fff);color:inherit;border:1px solid var(--border,#ccc);border-radius:14px;box-shadow:0 14px 34px -10px rgba(26,39,68,.55);overflow:hidden;";
    card.innerHTML = `<div style="background:linear-gradient(135deg,#1a2744,#25365c);color:#fff;padding:10px 16px 9px;"><div style="font-size:17px;font-weight:800;line-height:1;">ED<span style="color:#12a0ad;">&amp;</span>G<sup style="font-size:9px;">&trade;</sup></div><div style="display:flex;height:3px;border-radius:2px;overflow:hidden;width:70px;margin-top:7px;"><span style="flex:1;background:#fff;"></span><span style="flex:1;background:#12a0ad;"></span><span style="flex:1;background:#4caf50;"></span></div></div>
      <div style="padding:12px 16px 14px;"><div style="font-weight:800;margin-bottom:4px;">${escapeHtml(data.title || "Your feedback is requested")}</div>
      <div class="small" style="margin-bottom:12px;">${escapeHtml((data.intro || "Please review the functions and tell us what is useful.").slice(0, 140))}</div>
      <div style="display:flex;justify-content:flex-end;"><button type="button" class="primary" id="frOpen" style="width:auto;margin:0;">Review and submit</button></div></div>`;
    document.body.appendChild(card);
    document.getElementById("frOpen").onclick = () => { window.location.href = "feedback.html"; };
  } catch (e) { /* ignore: never traps anyone if the schema is not yet updated */ } finally { window.__frChecking = false; }
}
async function viewPrivacyNotice() {
  try {
    const { data, error } = await sb.rpc("privacy_notice_status");
    if (error) throw error;
    if (!data || !data.has_notice) return uiAlert("No privacy notice has been published yet.", "Privacy notice");
    await showPrivacyNoticeModal(data, {});
  } catch (e) { uiAlert("Could not load the privacy notice.", "Privacy notice"); }
}

/* ---------------- dashboard (large dialog; see dashboard.js) ---------------- */
const DASH_AUTO_KEY = "lm_dash_auto", DASH_SEEN_KEY = "lm_dash_seen";
function dashAutoOn(profile) {
  if (profile && typeof profile.show_dashboard === "boolean") return profile.show_dashboard;
  try { const v = localStorage.getItem(DASH_AUTO_KEY); if (v !== null) return v !== "0"; } catch (e) {}
  return true;
}
async function setDashAuto(on) {
  try { localStorage.setItem(DASH_AUTO_KEY, on ? "1" : "0"); } catch (e) {}
  if (window.__lmProfile) window.__lmProfile.show_dashboard = !!on;
  const t = document.getElementById("dashAutoToggle");
  if (t) { t.textContent = on ? "Dashboard at sign-in: On" : "Dashboard at sign-in: Off"; t.setAttribute("aria-pressed", on ? "true" : "false"); }
  const c = document.getElementById("dashAuto"); if (c) c.checked = !!on;
  try { await sb.rpc("set_own_show_dashboard", { p_on: !!on }); } catch (e) { /* kept locally if the database function isn't installed yet */ }
}
function openDashboard(profile) {
  profile = profile || window.__lmProfile; if (!profile) return;
  if (window.__openDashboard) { window.__openDashboard(profile); return; }
  const s = document.createElement("script"); s.src = "dashboard.js"; s.onload = () => window.__openDashboard && window.__openDashboard(profile);
  document.head.appendChild(s);
}
// Opens once after each sign-in (the sign-in page clears the flag), on the home page,
// and waits for any required notice (e.g. the privacy notice) to be dealt with first.
function autoOpenDashboard(profile) {
  try { if (localStorage.getItem(DASH_SEEN_KEY) === "1") return; } catch (e) {}
  let tries = 0;
  const go = () => {
    const busy = window.__pnChecking || [...document.querySelectorAll(".overlay")].some(o => o.style.display !== "none" && o.offsetParent !== null);
    if (busy) { if (++tries < 40) setTimeout(go, 300); return; }
    try { localStorage.setItem(DASH_SEEN_KEY, "1"); } catch (e) {}
    openDashboard(profile);
  };
  setTimeout(go, 600);
}

// ---- ED&G Echo browser notifications (Web Push) ----
// Public VAPID key (safe to publish). The matching private key lives only in the echo-push edge function's secrets.
const ECHO_VAPID_PUBLIC = "BJ014MuhGEZaZqPCqS-9wDtc_m_jhxkHsVsUlqjQtv_P_qmyj8wzrCzaRRKxKzEtG4MTDYOqhXZQaJkIdbzI4EQ";
function echoPushSupported() { return !!ECHO_VAPID_PUBLIC && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window; }
function echoKey(b64) { const p = "=".repeat((4 - (b64.length % 4)) % 4), r = atob((b64 + p).replace(/-/g, "+").replace(/_/g, "/")); return Uint8Array.from(r, (c) => c.charCodeAt(0)); }
async function echoPushReg() { try { return await navigator.serviceWorker.register("sw.js"); } catch (e) { return null; } }
async function echoPushState() {   // "unsupported" | "blocked" | "off" | "on"
  if (!echoPushSupported()) return "unsupported";
  if (Notification.permission === "denied") return "blocked";
  if (Notification.permission !== "granted") return "off";
  try { const reg = await navigator.serviceWorker.getRegistration(); const s = reg && await reg.pushManager.getSubscription(); return s ? "on" : "off"; } catch (e) { return "off"; }
}
async function echoPushSync() {   // make sure this browser is subscribed and the server knows about it
  if (!echoPushSupported() || Notification.permission !== "granted") return false;
  try {
    await echoPushReg(); const reg = await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) || (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: echoKey(ECHO_VAPID_PUBLIC) }));
    const j = sub.toJSON();
    const { error } = await sb.rpc("echo_push_subscribe", { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth });
    return !error;
  } catch (e) { return false; }
}
async function echoPushEnable() {   // must be called from a click
  if (!echoPushSupported()) return "unsupported";
  const perm = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
  if (perm !== "granted") return perm === "denied" ? "blocked" : "off";
  return (await echoPushSync()) ? "on" : "off";
}
async function echoPushDisable() {
  try {
    const reg = await navigator.serviceWorker.getRegistration(); const s = reg && await reg.pushManager.getSubscription();
    if (s) { try { await sb.rpc("echo_push_unsubscribe", { p_endpoint: s.endpoint }); } catch (e) {} await s.unsubscribe(); }
  } catch (e) {}
}
if ("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", (e) => {   // a notification was clicked while the portal was open
  if (!e.data || e.data.type !== "echo-open" || !e.data.conv) return;
  if (typeof openConv === "function" && window.location.pathname.split("/").pop() === "chat.html") openConv(e.data.conv);
  else if (window.__chatDock) window.__chatDock.pop(e.data.conv);
});

// ---- Messages: unread counts (side-nav link, Home tile, chat button), live toast and the pop-up chat window ----
let CHAT_ME = null;
function setChatUnread(n) {
  window.__chatUnread = n;
  const t = n > 99 ? "99+" : String(n);
  ["navChatBadge", "dockBadge", "tileChatBadge"].forEach((id) => { const b = document.getElementById(id); if (b) { b.textContent = t; b.hidden = n < 1; } });
  const fab = document.getElementById("cdFab"); if (fab) fab.setAttribute("aria-label", n ? `ED&G Echo, ${n} unread` : "ED&G Echo");
}
async function refreshChatBadge() {
  const open = document.getElementById("cdPanel");
  if (open && !open.hidden && window.__chatUnread !== undefined) return true;   // the open chat window reports its own count
  try {
    const { data, error } = await sb.rpc("chat_unread_total");
    if (error) return false;
    if (window.location.pathname.split("/").pop() !== "chat.html") setChatUnread(Number(data) || 0);
    return true;
  } catch (e) { return false; }
}
function chatLive(profile) {
  if (window.__chatLive || window.self !== window.top) return;
  window.__chatLive = true; CHAT_ME = profile;
  let t = null;
  try {
    sb.channel("chatlive-" + profile.id).on("postgres_changes", { event: "INSERT", schema: "public", table: "chat_messages" }, (p) => {
      const m = p.new; if (!m || m.kind !== "text" || m.sender_id === profile.id) return;
      if (window.__chatDock) window.__chatDock.pop(m.conversation_id);   // pop the chat window open on the new message, straight away
      const panel = document.getElementById("cdPanel");
      if (!panel || panel.hidden) setChatUnread((window.__chatUnread || 0) + 1);   // count it now; the server count corrects it a moment later
      clearTimeout(t); t = setTimeout(refreshChatBadge, 400);
    }).subscribe((status) => {
      if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") setTimeout(() => { window.__chatLive = false; chatLive(profile); }, 3000);
    });
  } catch (e) {}
  // Safety net if the live connection is down: check every 5 seconds and pop the window for anything new.
  if (!window.__chatFast) window.__chatFast = setInterval(async () => {
    if (document.visibilityState !== "visible") return;
    const panel = document.getElementById("cdPanel"); if (panel && !panel.hidden) return;
    try {
      const { data, error } = await sb.rpc("chat_list"); if (error || !Array.isArray(data)) return;
      const un = data.filter((c) => Number(c.unread) > 0);
      if (un.length > (window.__chatUnread || 0) && window.__chatDock) window.__chatDock.pop(un[0].id);
      if (window.location.pathname.split("/").pop() !== "chat.html") setChatUnread(un.length);
    } catch (e) {}
  }, 5000);
}
function initChatDock() {
  if (document.getElementById("chatDock") || window.self !== window.top || window.innerWidth < 900) return;
  if (window.location.pathname.split("/").pop() === "chat.html") return;
  const dock = document.createElement("div");
  dock.id = "chatDock"; dock.className = "chat-dock";
  dock.innerHTML = `<section class="cd-panel" id="cdPanel" hidden aria-label="ED&G Echo">
      <header><b>ED&G Echo™</b>
        <a href="chat.html" class="cd-ic" title="Open ED&G Echo as a full page" aria-label="Open ED&G Echo as a full page"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg></a>
        <button type="button" class="cd-ic" id="cdBell" hidden></button>
        <button type="button" class="cd-ic" id="cdMin" title="Minimise" aria-label="Minimise ED&G Echo"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 12h14"/></svg></button>
      </header>
    </section>
    <button type="button" class="cd-fab" id="cdFab" aria-label="ED&G Echo" aria-expanded="false" aria-controls="cdPanel"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.5-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h7M8.5 14.5h4"/></svg><b class="cd-badge" id="dockBadge" hidden></b></button>`;
  document.body.appendChild(dock);
  const panel = document.getElementById("cdPanel"), fab = document.getElementById("cdFab");
  const setOpen = (v) => {
    panel.hidden = !v; fab.setAttribute("aria-expanded", String(v));
    try { localStorage.setItem("chat_dock_open", v ? "1" : "0"); } catch (e) {}
    if (v && !panel.querySelector("iframe")) mkFrame("chat.html?embed=1");
    tellFrame(v);
  };
  // The chat window is loaded in the background so it is ready the instant a message arrives.
  const mkFrame = (src) => {
    const f = document.createElement("iframe"); f.title = "ED&G Echo"; f.id = "cdFrame"; f.src = src;
    f.addEventListener("load", () => tellFrame(!panel.hidden)); panel.appendChild(f); return f;
  };
  const tellFrame = (v) => { const f = panel.querySelector("iframe"); if (f && f.contentWindow) f.contentWindow.postMessage({ type: "lm-chat-shown", v }, window.location.origin); };
  setTimeout(() => { if (!panel.querySelector("iframe")) mkFrame("chat.html?embed=1"); }, 1200);
  fab.addEventListener("click", () => setOpen(panel.hidden));
  const bell = document.getElementById("cdBell");
  const drawBell = async () => {
    const st = await echoPushState(); if (st === "unsupported") { bell.hidden = true; return; }
    bell.hidden = false; bell.dataset.st = st;
    const on = st === "on";
    bell.title = bell.ariaLabel = on ? "Browser notifications are on. Click to turn off" : st === "blocked" ? "Notifications are blocked in your browser settings" : "Get notified when the portal is closed";
    bell.innerHTML = `<svg viewBox="0 0 24 24" width="16" height="16" fill="${on ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>${st === "blocked" ? '<path d="M3 3l18 18"/>' : ""}</svg>`;
  };
  bell.addEventListener("click", async () => {
    const st = bell.dataset.st;
    if (st === "on") await echoPushDisable(); else if (st !== "blocked") await echoPushEnable();
    drawBell();
  });
  drawBell();
  document.getElementById("cdMin").addEventListener("click", () => { setOpen(false); fab.focus(); });
  // A new message pops the window open on that chat (unless it is already open, so it never changes what you are reading).
  window.__chatDock = {
    pop(conv) {
      if (!panel.hidden) return;
      try { localStorage.setItem("ch_last", conv); } catch (e) {}
      panel.hidden = false; fab.setAttribute("aria-expanded", "true");
      try { localStorage.setItem("chat_dock_open", "1"); } catch (e) {}
      let f = panel.querySelector("iframe");
      if (!f) mkFrame("chat.html?embed=1&open=" + encodeURIComponent(conv));
      else if (f.contentWindow) { tellFrame(true); f.contentWindow.postMessage({ type: "lm-chat-open", conv }, window.location.origin); }
    },
  };
  // The chat window tells the page how many messages are unread.
  window.addEventListener("message", (e) => {
    if (e.origin !== window.location.origin || !e.data || e.data.type !== "lm-chat-unread") return;
    setChatUnread(Number(e.data.n) || 0);
  });
  try { if (localStorage.getItem("chat_dock_open") === "1") setOpen(true); } catch (e) {}
}
async function startChat(profile) {
  const ok = await refreshChatBadge();
  if (!ok && window.location.pathname.split("/").pop() !== "chat.html") return;   // Messages not set up yet: stay quiet
  initChatDock(); chatLive(profile); setChatUnread(window.__chatUnread || 0);
  echoPushSync();   // keep this browser's notification subscription current (only if already allowed)
  if (!window.__chatBadgeTimer) window.__chatBadgeTimer = setInterval(refreshChatBadge, 60000);
}
function renderTopbar(profile) {
  const el = document.getElementById("topbar");
  if (!el) return;
  const page = window.location.pathname.split("/").pop();
  // Pharmacy Portal: one app-level nav across every page. Leave Manager
  // is itself a group of pages (Calendar / My Leave / Approvals), shown
  // as a second row of links whenever one of them is open. Admin and
  // Audit Trail are portal-wide, so they sit in the main nav.
  const LEAVE_PAGES = ["calendar.html", "my-leave.html", "approvals.html"];
  const inLeave = LEAVE_PAGES.includes(page);
  const links = [
    ["portal.html", "Home", page === "portal.html"],
    ["calendar.html", "Leave Manager", inLeave],
    ["huddle.html", "Huddle Board", page === "huddle.html"],
    ["links.html", "Quick Links", page === "links.html"],
    ["oncall.html", "On-Call Rota", page === "oncall.html"],
    ["tasks.html", "Task Manager", page === "tasks.html"],
    ["chat.html", "ED&G Echo™", page === "chat.html"],
  ];
  if (isTechnicianRole(profile)) {
    // Technician: only Home, Huddle Board and Quick Links.
    for (let i = links.length - 1; i >= 0; i--) if (["calendar.html", "oncall.html"].includes(links[i][0])) links.splice(i, 1);
  } else if (profile.role === "senior_technician") {
    // Huddle Board, Quick Links and the on-call rota — no leave calendar.
    for (let i = links.length - 1; i >= 0; i--) if (links[i][0] === "calendar.html") links.splice(i, 1);
  }
  if (isSuperuserPlus(profile) || isPharmacyAdmin(profile)) {
    links.push(["admin.html", "Admin", page === "admin.html"]);
    links.push(["audit.html", "Audit Trail", page === "audit.html"]);
  }
  const subLinks = [["calendar.html", "Calendar"]];
  if (!isReadOnlyRole(profile)) subLinks.push(["my-leave.html", "My Leave"]);
  if (isLeadPlus(profile) || isPharmacyAdmin(profile)) subLinks.push(["approvals.html", "Approvals"]);

  const modeOptions = Object.entries(COLOR_MODES)
    .map(([val, label]) => `<option value="${val}"${profile.color_mode === val ? " selected" : ""}>${label}</option>`)
    .join("");

  // One bar, one title: the page you are on is the headline and a menu
  // lists the rest. Theme, display mode, animations, Privacy and Sign out
  // sit under the Menu button.
  const current = links.find(l => l[2]);
  const pageTitle = current ? current[1] : "Pharmacy Portal";
  const themeHtml = themePickerHtml(profile);
  el.innerHTML = `
    <button type="button" id="navToggle" class="nav-toggle" aria-label="Open navigation" aria-expanded="false" aria-controls="sideNav"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
    <a href="portal.html" class="home-btn" aria-label="Home" title="Home"${page === "portal.html" ? ' aria-current="page"' : ""}><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-8 9 8M5 10v10h14V10"/></svg></a>
    <button type="button" id="dashBtn" class="dash-btn" aria-label="Open dashboard" title="Dashboard"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg><span>Dashboard</span></button>
    <div class="brand">
      Pharmacy Portal<small><a href="https://home.edandg.com/" target="_blank" rel="noopener noreferrer" class="brand-edg" title="ED&amp;G — home.edandg.com">by ED&amp;G&trade;</a></small>
    </div>
    <div class="page-title">${escapeHtml(pageTitle)}</div>
    <div class="userbox">
      <button type="button" id="notifBell" class="notif-bell" aria-label="Notifications" title="Notifications" aria-haspopup="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg><span id="notifBadge" class="notif-badge" style="display:none"></span></button>
      <span class="who">${escapeHtml(profile.full_name)} (${escapeHtml(profile.initials)})<small>${ROLE_LABEL[profile.role]}</small></span>
      <button type="button" id="menuBtn" aria-haspopup="true" aria-expanded="false" aria-controls="userMenu">Menu</button>
      <div id="userMenu" class="user-menu" role="menu" hidden>
        ${themeHtml ? `<div class="um-row"><label for="themeSelectOwn">Theme</label>${themeHtml}</div>` : ""}
        <div class="um-row"><label for="colorModeSelect">Display</label><select id="colorModeSelect" class="mode-select" aria-label="Display mode">${modeOptions}</select></div>
        <button type="button" id="animToggle" class="anim-toggle" title="Stop or start the seasonal animations"></button>
        <button type="button" id="dashAutoToggle" class="um-btn" title="Show the dashboard automatically after you sign in"></button>
        <hr>
        <button type="button" id="privacyBtn" class="um-btn" title="Privacy notice">Privacy notice</button>
        <button type="button" class="um-btn" onclick="signOut()">Sign out</button>
      </div>
    </div>`;
  // Account menu: click outside or Escape closes it, Escape returns focus to the button.
  (() => {
    const btn = document.getElementById("menuBtn"), menu = document.getElementById("userMenu");
    const close = (focus) => { menu.hidden = true; btn.setAttribute("aria-expanded", "false"); if (focus) btn.focus(); };
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = menu.hidden;
      menu.hidden = !open; btn.setAttribute("aria-expanded", String(open));
    });
    menu.addEventListener("click", (e) => e.stopPropagation());
    document.addEventListener("click", () => close(false));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) close(true); });
  })();
  buildSideNav(links, subLinks, page);
  startChat(profile);
  document.getElementById("privacyBtn").addEventListener("click", viewPrivacyNotice);
  document.getElementById("colorModeSelect").addEventListener("change", (e) => setOwnColorMode(e.target.value));
  const ownThemeSel = document.getElementById("themeSelectOwn");
  if (ownThemeSel) ownThemeSel.addEventListener("change", (e) => setOwnTheme(e.target.value));
  document.getElementById("animToggle").addEventListener("click", toggleAnimations);
  window.__lmProfile = profile;
  (() => {
    const t = document.getElementById("dashAutoToggle"), on = dashAutoOn(profile);
    t.textContent = on ? "Dashboard at sign-in: On" : "Dashboard at sign-in: Off"; t.setAttribute("aria-pressed", on ? "true" : "false");
    t.addEventListener("click", () => setDashAuto(!dashAutoOn(window.__lmProfile)));
    document.getElementById("dashBtn").addEventListener("click", () => openDashboard(window.__lmProfile));
    if (page === "portal.html" && on) autoOpenDashboard(profile);
  })();
  applyAnimPref();
  initNotifications();

  // A thin decorative strip right under the topbar — cartoon pumpkins/
  // spiders for the Halloween theme, a tree/reindeer/snow for
  // Christmas, nothing for every other theme (see .theme-banner in
  // shared.css, which does the actual showing/hiding/artwork). Created
  // once per page as a sibling of #topbar, since every protected page
  // calls renderTopbar() exactly once.
  if (inLeave && !document.getElementById("subnav")) {
    const sub = document.createElement("div");
    sub.id = "subnav";
    sub.className = "subnav";
    sub.innerHTML = subLinks.map(([href,label]) =>
      `<a href="${href}" class="${page===href?'active':''}">${label}</a>`).join("");
    el.insertAdjacentElement("afterend", sub);
  }
  if (!document.getElementById("themeBanner")) {
    const banner = document.createElement("div");
    banner.id = "themeBanner";
    banner.className = "theme-banner";
    banner.setAttribute("aria-hidden", "true");
    (document.getElementById("subnav") || el).insertAdjacentElement("afterend", banner);
  }
  placeThemeBanner();
  buildThemeFx();
}

/* ---------------- slide-out navigation (navy column) ----------------
   Hidden at the left edge of the screen; move the mouse to the edge (or press the menu button, or
   tab into it) and it slides out over the page. It never pushes the page content around. */
const NAV_ICONS = {
  "portal.html": '<path d="M3 11l9-8 9 8M5 10v10h14V10"/>',
  "calendar.html": '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  "huddle.html": '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  "links.html": '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  "oncall.html": '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  "tasks.html": '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 9l2 2 4-4M8 16h8"/>',
  "chat.html": '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.5-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h7M8.5 14.5h4"/>',
  "admin.html": '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  "audit.html": '<path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/>'
};
function buildSideNav(links, subLinks, page) {
  ["sideNav", "sideEdge", "sideHandle"].forEach(id => { const o = document.getElementById(id); if (o) o.remove(); });
  const icon = (href) => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NAV_ICONS[href] || ""}</svg>`;
  const items = links.map(([href, label, active]) => {
    const sep = href === "admin.html" ? '<hr>' : "";
    let html = `${sep}<a href="${href}"${active ? ' aria-current="page"' : ""}>${icon(href)}<span>${label}</span>${href === "chat.html" ? '<b class="sn-badge" id="navChatBadge" hidden></b>' : ""}</a>`;
    if (href === "calendar.html") {
      html += subLinks.map(([h, l]) => `<a class="sn-sub" href="${h}"${page === h ? ' aria-current="page"' : ""}><span>${l}</span></a>`).join("");
    }
    return html;
  }).join("");
  const nav = document.createElement("nav");
  nav.id = "sideNav"; nav.className = "side-nav"; nav.setAttribute("aria-label", "Main navigation");
  nav.innerHTML = `<div class="sn-brand">Pharmacy Portal<small>by ED&amp;G&trade;</small></div>${items}`;
  const edge = document.createElement("div"); edge.id = "sideEdge"; edge.className = "side-edge"; edge.setAttribute("aria-hidden", "true");
  const handle = document.createElement("button"); handle.id = "sideHandle"; handle.type = "button"; handle.className = "side-handle"; handle.tabIndex = -1;
  handle.setAttribute("aria-hidden", "true");
  handle.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
  document.body.append(edge, handle, nav);
  const tog = document.getElementById("navToggle");
  let openT = null, closeT = null, pinned = false;
  const setOpen = (v) => { nav.classList.toggle("open", v); handle.classList.toggle("gone", v); tog.setAttribute("aria-expanded", String(v)); };
  // Hot zone: the left 40px of the window (tracked on the document, so page content underneath stays clickable).
  document.addEventListener("mousemove", (e) => {
    if (e.clientX <= 40 && !nav.classList.contains("open")) {
      if (!openT) { clearTimeout(closeT); closeT = null; openT = setTimeout(() => { openT = null; setOpen(true); }, 35); }
    } else if (openT) { clearTimeout(openT); openT = null; }
  });
  // Close shortly after the pointer leaves the column (tracked on the document so it works even when
  // the pointer never "entered" the column because it was already resting on the edge).
  document.addEventListener("mousemove", (e) => {
    if (pinned || !nav.classList.contains("open")) return;
    if (e.clientX <= nav.offsetWidth + 8) { clearTimeout(closeT); closeT = null; }
    else if (!closeT) closeT = setTimeout(() => { closeT = null; setOpen(false); }, 350);
  });
  const toggle = (e) => { e.stopPropagation(); pinned = !nav.classList.contains("open"); setOpen(pinned); };
  tog.addEventListener("click", toggle); handle.addEventListener("click", toggle);
  document.addEventListener("click", (e) => { if (pinned && !nav.contains(e.target)) { pinned = false; setOpen(false); } });
  nav.addEventListener("focusin", () => setOpen(true));
  nav.addEventListener("focusout", (e) => { if (!pinned && !nav.contains(e.relatedTarget)) setOpen(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && nav.classList.contains("open")) { pinned = false; setOpen(false); tog.focus(); } });
}

/* ---------------- utils ---------------- */
function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str).replace(/[&<>"']/g, s => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[s]));
}

function pad2(n) { return String(n).padStart(2, "0"); }
function isoDate(y, mIdx, d) { return `${y}-${pad2(mIdx + 1)}-${pad2(d)}`; }
function daysInMonth(y, mIdx) { return new Date(y, mIdx + 1, 0).getDate(); }
function isWeekend(y, mIdx, d) {
  const dow = new Date(y, mIdx, d).getDay();
  return dow === 0 || dow === 6;
}
// Same check, from a 'YYYY-MM-DD' string — for validating a date-input
// value directly rather than a (year, month-index, day) triple.
function isWeekendDate(isoStr) {
  if (!isoStr) return false;
  const [y, m, d] = isoStr.split("-").map(Number);
  return isWeekend(y, m - 1, d);
}
function isToday(y, mIdx, d) {
  const t = new Date();
  return y === t.getFullYear() && mIdx === t.getMonth() && d === t.getDate();
}
function fmtDateTime(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
function fmtDate(iso) {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}
function fmtTime(t) {
  if (!t) return "";
  return t.slice(0, 5); // "08:30:00" -> "08:30"
}
// e.g. [{"start":"08:00","end":"10:00"},{"start":"16:00","end":"18:00"}]
// -> "08:00–10:00, 16:00–18:00"

/* =====================================================================
   Change a leave request's type from a drop-down (and pick part-day times).
   mode "full"     -> Clinical Team Lead+ : may also change the date (edit_leave)
   mode "approver" -> any approver of a PENDING request: type + times only (change_leave_type)
   ===================================================================== */
const LEAVE_TYPE_CHOICES = [
  ["full_day", "Annual Leave (Full Day)"], ["annual_part_day", "Annual Leave (Part Day)"],
  ["toil_full_day", "TOIL (Full Day)"], ["toil_part_day", "TOIL (Part Day)"],
  ["study_full", "Study Leave (Full Day)"], ["study_part", "Study Leave (Part Day)"],
];
function leaveTypeChoiceOf(r) {
  if (r.leave_type === "study_leave") return (r.study_ranges && r.study_ranges.length) ? "study_part" : "study_full";
  return r.leave_type;
}
let _ltPicker = null, _ltReq = null, _ltOpts = null;
function openLeaveTypeModal(r, opts) {
  opts = opts || {}; _ltReq = r; _ltOpts = opts;
  let ov = document.getElementById("ltOverlay");
  if (!ov) {
    ov = document.createElement("div"); ov.className = "overlay"; ov.id = "ltOverlay"; ov.style.display = "none";
    ov.innerHTML = `<div class="modal modal-wide" style="max-height:92vh;overflow-y:auto;">
      <h3 id="ltTitle">Change leave type</h3><p class="small" id="ltSub"></p><div id="ltMsg"></div>
      <label for="ltDate" id="ltDateLbl">Date</label><input type="date" id="ltDate">
      <label for="ltType">Leave type</label><select id="ltType"></select>
      <div id="ltRangesWrap" style="display:none;margin-top:10px;"><label>Times (part day)</label><div id="ltPicker"></div></div>
      <label for="ltNote" style="margin-top:10px;">Note for the audit trail (optional)</label><input type="text" id="ltNote" maxlength="300">
      <div class="modal-actions"><button type="button" class="secondary" id="ltCancel">Cancel</button><button type="button" class="primary" id="ltSave">Save</button></div></div>`;
    document.body.appendChild(ov);
    document.getElementById("ltCancel").addEventListener("click", () => { ov.style.display = "none"; });
    document.getElementById("ltType").addEventListener("change", ltTypeChanged);
    document.getElementById("ltSave").addEventListener("click", ltSave);
  }
  document.getElementById("ltMsg").innerHTML = "";
  document.getElementById("ltTitle").textContent = opts.mode === "full" ? "Edit leave" : "Change leave type";
  document.getElementById("ltSub").textContent = `${opts.who || ""}${opts.who ? " — " : ""}${fmtDate(r.leave_date)}. Choose the correct type; for a part day, mark the times on the clock.`;
  const dateEl = document.getElementById("ltDate");
  dateEl.value = r.leave_date;
  const full = opts.mode === "full";
  dateEl.style.display = full ? "" : "none"; document.getElementById("ltDateLbl").style.display = full ? "" : "none";
  document.getElementById("ltNote").value = "";
  const sel = document.getElementById("ltType");
  sel.innerHTML = LEAVE_TYPE_CHOICES.map(([v, l]) => `<option value="${v}">${l}</option>`).join("");
  sel.value = leaveTypeChoiceOf(r);
  if (sel.value !== leaveTypeChoiceOf(r)) sel.selectedIndex = 0;
  _ltPicker = null; document.getElementById("ltPicker").innerHTML = "";
  ltTypeChanged();
  ov.style.display = "flex";
}
function _ltInitialRanges() {
  const r = _ltReq; return r.toil_ranges || r.annual_leave_ranges || r.study_ranges || [];
}
function ltTypeChanged() {
  const v = document.getElementById("ltType").value, part = ["annual_part_day", "toil_part_day", "study_part"].includes(v);
  document.getElementById("ltRangesWrap").style.display = part ? "" : "none";
  if (part && !_ltPicker) _ltPicker = createTimeRangePicker(document.getElementById("ltPicker"), _ltInitialRanges());
}
async function ltSave() {
  const msg = document.getElementById("ltMsg"), btn = document.getElementById("ltSave"), v = document.getElementById("ltType").value;
  const part = ["annual_part_day", "toil_part_day", "study_part"].includes(v);
  const ranges = part && _ltPicker ? _ltPicker.getRanges() : [];
  if (part && !ranges.length) { showMsg(msg, "Please mark at least one time range on the clock for a part day.", "error"); return; }
  const type = v === "study_full" || v === "study_part" ? "study_leave" : v;
  const args = {
    p_leave_id: _ltReq.id, p_new_type: type, p_note: document.getElementById("ltNote").value.trim() || null,
    p_new_toil_ranges: type === "toil_part_day" ? ranges : null,
    p_new_study_ranges: v === "study_part" ? ranges : null,
    p_new_annual_ranges: type === "annual_part_day" ? ranges : null,
  };
  let fn = "change_leave_type";
  if (_ltOpts.mode === "full") { fn = "edit_leave"; args.p_new_date = document.getElementById("ltDate").value; if (!args.p_new_date) { showMsg(msg, "Please choose a date.", "error"); return; } }
  btn.disabled = true; btn.textContent = "Saving…";
  try {
    const { error } = await sb.rpc(fn, args);
    if (error) throw error;
    document.getElementById("ltOverlay").style.display = "none";
    if (_ltOpts.onDone) await _ltOpts.onDone();
  } catch (err) { showMsg(msg, err.message, "error"); }
  finally { btn.disabled = false; btn.textContent = "Save"; }
}

function formatToilRanges(ranges) {
  if (!ranges || !ranges.length) return "";
  return ranges.map(r => `${r.start}\u2013${r.end}`).join(", ");
}
// Which ranges column applies for a given part-day leave_type.
function rangesFieldForType(leaveType) {
  if (leaveType === "toil_part_day") return "toil_ranges";
  if (leaveType === "annual_part_day") return "annual_leave_ranges";
  if (leaveType === "study_leave") return "study_ranges";
  return null;
}
// A note showing what was ORIGINALLY requested, when an approver has
// since amended the times to something different — "" if there's
// nothing to show (never amended, or not a part-day type at all).
// original_ranges is set once at creation and never touched again by
// amend_leave_ranges(), so any difference from the current ranges
// means it was amended after the fact.
function rangesAmendmentNote(r) {
  const field = rangesFieldForType(r.leave_type);
  if (!field || !r.original_ranges) return "";
  const current = r[field];
  if (!current || !current.length) return "";
  if (JSON.stringify(r.original_ranges) === JSON.stringify(current)) return "";
  return `Originally requested: ${formatToilRanges(r.original_ranges)}`;
}
// Reverse of the above, for the plain-text fallback entry points (the
// admin Import/Edit flows use a comma-separated prompt rather than the
// full dial picker). Returns null if any segment can't be parsed.
function parseToilRangesText(text) {
  if (!text || !text.trim()) return null;
  const timeRe = /^([01][0-9]|2[0-3]):[0-5][0-9]$/;
  const parts = text.split(",").map(s => s.trim()).filter(Boolean);
  if (!parts.length) return null;
  const ranges = [];
  for (const part of parts) {
    const m = part.match(/^(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})$/);
    if (!m) return null;
    const start = m[1].padStart(5, "0");
    const end = m[2].padStart(5, "0");
    if (!timeRe.test(start) || !timeRe.test(end) || start >= end) return null;
    ranges.push({ start, end });
  }
  return ranges;
}

function showMsg(container, text, type) {
  container.innerHTML = `<div class="msg ${type}">${escapeHtml(text)}</div>`;
}

/* ---------------- edge function calls ---------------- */
async function callEdgeFunction(name, payload) {
  let session = await getSession();
  if (!session) {
    // Token missing/expired: try to refresh it once before giving up.
    try { const r = await sb.auth.refreshSession(); session = r && r.data ? r.data.session : null; } catch (e) { session = null; }
  }
  if (!session) throw new Error("Your sign-in has expired. Please sign in again (refresh the page), then retry.");
  const res = await fetch(`${EDGE_FUNCTIONS_URL}/${name}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session.access_token}`,
      apikey: SUPABASE_ANON_KEY,
    },
    body: JSON.stringify(payload),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || "request failed");
  return json;
}

/* April Fools prank: home tiles dodge the mouse until Animations is switched off. */
(function () {
  const root = document.documentElement;
  const RANGE = 110, PUSH = 150;
  function active() { return root.getAttribute("data-theme") === "aprilfools" && root.getAttribute("data-anim") !== "off"; }
  function reset() { document.querySelectorAll(".portal-tile").forEach((t) => { t.style.removeProperty("--dx"); t.style.removeProperty("--dy"); }); }
  document.addEventListener("pointermove", (e) => {
    if (e.pointerType && e.pointerType !== "mouse") return;
    if (!active()) { if (root.__aprilDodged) { reset(); root.__aprilDodged = false; } return; }
    root.__aprilDodged = true;
    document.querySelectorAll(".portal-tile").forEach((t) => {
      const dx0 = parseFloat(t.style.getPropertyValue("--dx")) || 0, dy0 = parseFloat(t.style.getPropertyValue("--dy")) || 0;
      const r = t.getBoundingClientRect();
      const bx = r.left - dx0, by = r.top - dy0;
      const cx = bx + r.width / 2, cy = by + r.height / 2;
      const nx = Math.max(bx, Math.min(e.clientX, bx + r.width)), ny = Math.max(by, Math.min(e.clientY, by + r.height));
      const dist = Math.hypot(e.clientX - nx, e.clientY - ny);
      let dx = 0, dy = 0;
      if (dist < RANGE) {
        let vx = cx - e.clientX, vy = cy - e.clientY; const len = Math.hypot(vx, vy) || 1;
        const k = (1 - dist / RANGE) * PUSH + 40;
        dx = (vx / len) * k; dy = (vy / len) * k;
        const maxX = window.innerWidth - r.width - bx - 8, minX = 8 - bx, maxY = window.innerHeight - r.height - by - 8, minY = 8 - by;
        dx = Math.max(minX, Math.min(maxX, dx)); dy = Math.max(minY, Math.min(maxY, dy));
      }
      t.style.setProperty("--dx", dx.toFixed(0) + "px"); t.style.setProperty("--dy", dy.toFixed(0) + "px");
    });
  }, { passive: true });
  new MutationObserver(() => { if (!active()) reset(); }).observe(root, { attributes: true, attributeFilter: ["data-anim", "data-theme"] });
})();


/* ---------------- notifications (bell in the top bar) ---------------- */
let NOTIFS = [], _notifTimer = null;
function timeAgo(iso) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return Math.floor(s / 60) + " min ago";
  if (s < 86400) return Math.floor(s / 3600) + " h ago";
  if (s < 172800) return "yesterday";
  return fmtDate(String(iso).slice(0, 10));
}
async function loadNotifications() {
  try {
    const { data, error } = await sb.from("notifications").select("*").order("created_at", { ascending: false }).limit(30);
    if (error) return;
    NOTIFS = data || [];
    paintNotifications();
  } catch (e) { /* notifications are best-effort */ }
}
function paintNotifications() {
  const unread = NOTIFS.filter(n => !n.read_at).length;
  const b = document.getElementById("notifBadge");
  if (b) { b.textContent = unread > 9 ? "9+" : String(unread); b.style.display = unread ? "" : "none"; }
  const bell = document.getElementById("notifBell");
  if (bell) bell.setAttribute("aria-label", unread ? `Notifications (${unread} unread)` : "Notifications");
  const panel = document.getElementById("notifPanel");
  if (panel && panel.style.display !== "none") renderNotifPanel();
}
function notifIcon(kind) {
  const k = String(kind || "");
  const [ch, col] = /task/.test(k) ? ["T", "#0f7d8a"] : /leave|approv|reject/.test(k) ? ["L", "#15803d"] : /swap|oncall|on_call/.test(k) ? ["O", "#b45309"] : /huddle/.test(k) ? ["H", "#2563eb"] : ["i", "#64748b"];
  return `<span class="notif-ico" style="background:${col}" aria-hidden="true">${ch}</span>`;
}
function renderNotifPanel() {
  const panel = document.getElementById("notifPanel");
  const todayKey = new Date().toLocaleDateString("en-CA", { timeZone: "Europe/London" });
  const item = (n) => `<button type="button" class="notif-item${n.read_at ? "" : " unread"}" data-id="${n.id}" data-link="${escapeHtml(n.link || "")}">
      ${notifIcon(n.kind)}<span class="notif-text"><strong>${escapeHtml(n.title)}</strong><span>${escapeHtml(n.body || "")}</span><em>${escapeHtml(timeAgo(n.created_at))}</em></span>${n.read_at ? "" : '<span class="notif-dot" aria-label="Unread"></span>'}</button>`;
  const isToday = (n) => new Date(n.created_at).toLocaleDateString("en-CA", { timeZone: "Europe/London" }) === todayKey;
  const td = NOTIFS.filter(isToday), ea = NOTIFS.filter(n => !isToday(n));
  const rows = (td.length ? `<div class="notif-group">Today</div>` + td.map(item).join("") : "") + (ea.length ? `<div class="notif-group">Earlier</div>` + ea.map(item).join("") : "");
  panel.innerHTML = `<div class="notif-head"><strong>Notifications</strong>
      <span><button type="button" class="notif-link" data-act="readall">Mark all read</button><button type="button" class="notif-link" data-act="clear">Clear all</button></span></div>
    <div class="notif-list">${rows || '<div class="notif-empty">You\'re all caught up.</div>'}</div>`;
}
function closeNotifPanel() { const p = document.getElementById("notifPanel"); if (p) p.style.display = "none"; }
function initNotifications() {
  const bell = document.getElementById("notifBell");
  if (!bell) return;
  let panel = document.getElementById("notifPanel");
  if (!panel) { panel = document.createElement("div"); panel.id = "notifPanel"; panel.className = "notif-panel"; panel.style.display = "none"; document.body.appendChild(panel); }
  bell.addEventListener("click", (e) => {
    e.stopPropagation();
    if (panel.style.display !== "none") { closeNotifPanel(); return; }
    renderNotifPanel(); panel.style.display = "";
    const r = bell.getBoundingClientRect();
    const w = panel.offsetWidth || 380;
    panel.style.top = Math.round(r.bottom + 8) + "px";
    panel.style.right = "auto";
    panel.style.left = Math.max(8, Math.min(Math.round(r.left), window.innerWidth - w - 8)) + "px";
  });
  panel.addEventListener("click", async (e) => {
    e.stopPropagation();
    const act = e.target.closest("[data-act]");
    if (act) {
      if (act.dataset.act === "readall") { await sb.rpc("mark_notifications_read", { p_ids: null }); NOTIFS.forEach(n => { n.read_at = n.read_at || new Date().toISOString(); }); }
      else { await sb.rpc("clear_notifications"); NOTIFS = []; }
      paintNotifications(); return;
    }
    const it = e.target.closest(".notif-item");
    if (!it) return;
    /* Clicking a notification clears it (no need to "Clear all"). It is removed from the list straight away. */
    const id = it.dataset.id;
    NOTIFS = NOTIFS.filter(x => x.id !== id);
    sb.rpc("dismiss_notification", { p_id: id }).then(() => {}, () => {});
    paintNotifications();
    const link = it.dataset.link; closeNotifPanel();
    if (!link) return;
    const [pg, hash] = link.split("#");
    if (pg === window.location.pathname.split("/").pop()) { if (hash) { window.location.hash = hash; if (typeof showTab === "function" && hash === "set") showTab("set"); } }
    else window.location.href = link;
  });
  document.addEventListener("click", closeNotifPanel);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeNotifPanel(); });
  loadNotifications();
  if (_notifTimer) clearInterval(_notifTimer);
  _notifTimer = setInterval(() => { if (!document.hidden) loadNotifications(); }, 60000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) loadNotifications(); });
}

/* ---------------- Pharmacy Portal VI: background music ----------------
   Plays portalvi-music.mp3 (loops) only while the theme is Pharmacy Portal VI. A round button (bottom-left)
   switches it off/on; the choice is remembered. Browsers block sound until the first click or key press, so it
   starts then. If the file is missing the button is not shown. Playback position carries between pages. */
(function () {
  const SRC = "portalvi-music.mp3", VOL = 0.35;
  let audio = null, btn = null, failed = false;
  const isVI = () => document.documentElement.getAttribute("data-theme") === "portalvi";
  const want = () => { try { return localStorage.getItem("pp_music") !== "off"; } catch (e) { return true; } };
  const save = v => { try { localStorage.setItem("pp_music", v ? "on" : "off"); } catch (e) {} };
  function icon(on) {
    return on
      ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/></svg>'
      : '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/><path d="M3 3l18 18"/></svg>';
  }
  function paint() {
    if (!btn) return;
    const on = want();
    btn.innerHTML = icon(on);
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.setAttribute("aria-label", on ? "Music on. Press to switch off" : "Music off. Press to switch on");
    btn.title = on ? "Music: on (click to switch off)" : "Music: off (click to switch on)";
  }
  function play() {
    if (!audio || failed || !want() || !isVI()) return;
    const p = audio.play();
    if (p && p.then) p.then(() => { if (btn) btn.style.animation = ""; }).catch(() => { if (btn && want()) btn.style.animation = "ppMusicPulse 1.6s ease-in-out infinite"; });
  }
  function stop() { if (audio) audio.pause(); }
  function remember() { try { if (audio) sessionStorage.setItem("pp_music_t", String(audio.currentTime)); } catch (e) {} }
  function build() {
    if (audio) return;
    audio = new Audio(SRC); audio.loop = true; audio.volume = VOL; audio.preload = "auto";
    audio.addEventListener("error", () => { failed = true; if (btn) btn.hidden = true; });
    audio.addEventListener("loadedmetadata", () => { try { const t = parseFloat(sessionStorage.getItem("pp_music_t")); if (t > 0 && t < audio.duration) audio.currentTime = t; } catch (e) {} });
    btn = document.createElement("button");
    btn.type = "button"; btn.id = "ppMusicBtn";
    btn.style.cssText = "position:fixed;left:max(14px,env(safe-area-inset-left,0px));bottom:max(14px,env(safe-area-inset-bottom,0px));z-index:90;width:44px;height:44px;border-radius:50%;border:1px solid #ff3fb4;background:#1a0b2e;color:#ff7fd0;display:grid;place-items:center;cursor:pointer;box-shadow:0 0 16px rgba(255,63,180,.55);padding:0;";
    btn.addEventListener("click", () => { const on = !want(); save(on); paint(); on ? play() : stop(); });
    const st = document.createElement("style");
    st.textContent = "@keyframes ppMusicPulse{0%,100%{box-shadow:0 0 12px rgba(255,63,180,.5)}50%{box-shadow:0 0 0 7px rgba(255,63,180,.25),0 0 26px rgba(25,227,255,.8)}}@media (prefers-reduced-motion:reduce){#ppMusicBtn{animation:none !important}}";
    document.head.appendChild(st);
    document.body.appendChild(btn); paint();
    const kick = () => { play(); };
    ["pointerdown", "keydown", "touchstart", "click"].forEach(ev => document.addEventListener(ev, kick, { once: true, passive: true }));
    window.addEventListener("pagehide", remember);
    setInterval(remember, 2000);
    play();
  }
  function sync() {
    if (isVI()) { if (document.body) build(); if (btn && !failed) btn.hidden = false; play(); }
    else { if (btn) btn.hidden = true; stop(); }
  }
  window.ppMusicSync = sync;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", sync); else sync();
})();
