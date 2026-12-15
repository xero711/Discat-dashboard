"use strict";

/*
 * Discat BOT monitor (admin only).
 * Reads GET /host/monitor from the Discat One API with the dashboard's login token.
 * The API returns 403 for everyone except the host-control admins, so this static
 * page shows nothing useful to anyone else.
 */

const PUBLIC_API_BASE_URL = "https://api.xero-x.me";
const LOCAL_API_BASE_URL = "http://127.0.0.1:8000";
const ONE_API_BASE_STORAGE_KEY = "discat_one_api_base";
const AUTH_TOKEN_STORAGE_KEY = "discat_one_session_token";
const AUTH_TOKEN_COOKIE_NAME = "discat_one_session_token";
const DASHBOARD_URL = "../?product=one";
const REFRESH_INTERVAL_MS = 10000;
const REQUEST_TIMEOUT_MS = 20000;
const PAGE_SIZE = 50;
const DISCORD_CDN_PREFIX = "https://cdn.discordapp.com/";
const TIME_ZONE = "Asia/Tokyo";

const TABS = [
  { id: "overview", label: "概要", icon: "◎" },
  { id: "commands", label: "コマンド履歴", icon: "⌘" },
  { id: "history", label: "長期推移", icon: "↗" },
  { id: "voice", label: "VC", icon: "♪" },
  { id: "guilds", label: "サーバー", icon: "▦" },
  { id: "guard", label: "Guardイベント", icon: "⛨" },
  { id: "bots", label: "BOT詳細", icon: "⚙" },
];

const BOT_META = {
  one: { label: "Discat One", short: "One", mascot: "../assets/discat-mascot.png", className: "bot--one" },
  guard: { label: "Discat Guard", short: "Guard", mascot: "../assets/discatGuard-mascot.png", className: "bot--guard" },
};

const KIND_LABELS = {
  slash: "スラッシュ",
  user: "ユーザーメニュー",
  message: "メッセージメニュー",
  button: "ボタン",
  select: "セレクト",
  modal: "フォーム",
};

const STATUS_LABELS = {
  ok: ["成功", "ok"],
  error: ["エラー", "error"],
  running: ["実行中", "running"],
  unknown: ["応答なし", "warn"],
  interaction: ["操作", "muted"],
};

const FEATURE_LABELS = { tts: "読み上げ", music: "音楽", lofi: "Lo-fi BGM", recording: "録音" };
const COMMAND_KINDS = ["slash", "user", "message"];

// custom_id prefix -> feature name, for buttons / selects / forms
const COMPONENT_FEATURES = [
  ["discat_one:fortune", "おみくじ"],
  ["discat_one:bump_rank", "BUMPランキング"],
  ["lofi_bgm", "Lo-fi BGM"],
  ["music", "音楽"],
  ["playlist", "プレイリスト"],
  ["temporary_voice", "一時VC"],
  ["ticket", "チケット"],
  ["tts", "読み上げ"],
  ["bot_check", "BOTチェック"],
  ["guard:verify_review", "認証レビュー"],
];

const GUARD_EVENT_LABELS = {
  member_joined: "メンバー参加",
  member_removed: "メンバー退出",
  member_banned: "BAN",
  member_unbanned: "BAN解除",
  member_updated: "メンバー更新",
  member_roles_added: "ロール付与",
  member_roles_removed: "ロール解除",
  member_timeout: "タイムアウト",
  member_risk_assessed: "危険度判定",
  channel_created: "チャンネル作成",
  channel_updated: "チャンネル更新",
  channel_deleted: "チャンネル削除",
  role_created: "ロール作成",
  role_updated: "ロール更新",
  role_deleted: "ロール削除",
  guild_updated: "サーバー設定更新",
  message_deleted: "メッセージ削除",
  message_deleted_uncached: "メッセージ削除(未キャッシュ)",
  message_edited: "メッセージ編集",
  voice_joined: "VC参加",
  voice_left: "VC退出",
  voice_moved: "VC移動",
  voice_self_mute_changed: "マイクミュート切替",
  voice_self_deaf_changed: "スピーカーミュート切替",
  voice_screen_share_changed: "画面共有",
  voice_video_changed: "カメラ",
  invite_created: "招待作成",
  invite_deleted: "招待削除",
  invitation_blocked: "招待リンク無効化",
  verification_completed: "認証完了",
  verification_failed: "認証失敗",
  verification_device_suspected: "重複端末の疑い",
  moderation_detected: "荒らし検知",
  webhooks_updated: "Webhook更新",
  logging_log_failed: "ログ送信失敗",
  audit_log_lookup_failed: "監査ログ取得失敗",
  bot_ready: "Guard起動",
  commands_synced: "コマンド同期",
  bot_check_admin_notification_sent: "BOT承認通知",
  bot_check_admin_dm_failed: "BOT承認DM失敗",
  bot_check_isolation_failed: "BOT隔離失敗",
};

const VOICE_EVENT_LABELS = { voice_join: "接続", voice_move: "移動", voice_leave: "切断" };

const state = {
  data: null,
  error: null,
  errorKind: null,
  loading: false,
  lastLoadedAt: null,
  tab: initialTab(),
  autoRefresh: true,
  refreshTimer: null,
  commandFilters: { query: "", bot: "all", kind: "commands", status: "all", guild: "all", page: 1 },
  guildFilters: { query: "", sort: "members" },
  guardFilters: { query: "", type: "all", guild: "all" },
  voiceHistoryFilter: "all",
  historyMetric: "all",
};

// ---------------------------------------------------------------- utilities

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function safeImageUrl(url) {
  const text = String(url ?? "");
  return text.startsWith(DISCORD_CDN_PREFIX) ? text : "";
}

function formatNumber(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return "—";
  return Number(value).toLocaleString("ja-JP");
}

function parseDate(value) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDateTime(value, { seconds = false } = {}) {
  const date = parseDate(value);
  if (!date) return "—";
  return date.toLocaleString("ja-JP", {
    timeZone: TIME_ZONE,
    month: "numeric",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    ...(seconds ? { second: "2-digit" } : {}),
  });
}

function formatTime(value) {
  const date = parseDate(value);
  if (!date) return "—";
  return date.toLocaleTimeString("ja-JP", { timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function formatRelative(value) {
  const date = parseDate(value);
  if (!date) return "—";
  const seconds = Math.round((Date.now() - date.getTime()) / 1000);
  if (seconds < 0) return "たった今";
  if (seconds < 60) return `${seconds}秒前`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}分前`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}時間前`;
  return `${Math.floor(seconds / 86400)}日前`;
}

function formatDuration(totalSeconds) {
  if (totalSeconds === null || totalSeconds === undefined || Number.isNaN(Number(totalSeconds))) return "—";
  let seconds = Math.max(0, Math.floor(Number(totalSeconds)));
  const days = Math.floor(seconds / 86400);
  seconds -= days * 86400;
  const hours = Math.floor(seconds / 3600);
  seconds -= hours * 3600;
  const minutes = Math.floor(seconds / 60);
  seconds -= minutes * 60;
  if (days) return `${days}日${hours}時間`;
  if (hours) return `${hours}時間${minutes}分`;
  if (minutes) return `${minutes}分${seconds}秒`;
  return `${seconds}秒`;
}

function sinceSeconds(value) {
  const date = parseDate(value);
  return date ? Math.max(0, (Date.now() - date.getTime()) / 1000) : null;
}

function formatMs(value) {
  if (value === null || value === undefined) return "—";
  return value >= 1000 ? `${(value / 1000).toFixed(1)}秒` : `${value}ms`;
}

function initialTab() {
  const hash = window.location.hash.replace(/^#/, "");
  return TABS.some((tab) => tab.id === hash) ? hash : "overview";
}

// ---------------------------------------------------------------- auth + API

function isLocalOrigin() {
  return ["127.0.0.1", "localhost", "::1", "[::1]"].includes(window.location.hostname);
}

function apiBaseUrl() {
  if (!isLocalOrigin()) return PUBLIC_API_BASE_URL;
  try {
    const stored = (localStorage.getItem(ONE_API_BASE_STORAGE_KEY) || "").trim().replace(/\/+$/, "");
    if (stored) {
      const url = new URL(stored);
      if (["127.0.0.1", "localhost", "::1", "[::1]"].includes(url.hostname) && !url.username && !url.password) {
        return stored;
      }
    }
  } catch {
    // fall through to the default
  }
  return LOCAL_API_BASE_URL;
}

function readCookie(name) {
  try {
    const prefix = `${name}=`;
    const part = document.cookie.split(";").map((item) => item.trim()).find((item) => item.startsWith(prefix));
    return part ? decodeURIComponent(part.slice(prefix.length)) : null;
  } catch {
    return null;
  }
}

function authToken() {
  try {
    const stored = localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
    if (stored) return stored;
  } catch {
    // restricted storage
  }
  return readCookie(AUTH_TOKEN_COOKIE_NAME);
}

class MonitorError extends Error {
  constructor(kind, message) {
    super(message);
    this.kind = kind;
  }
}

async function fetchMonitor() {
  const token = authToken();
  if (!token) throw new MonitorError("login", "ログインしていません。");
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let response;
  try {
    response = await fetch(`${apiBaseUrl()}/host/monitor`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      credentials: "omit",
      cache: "no-store",
      signal: controller.signal,
    });
  } catch {
    throw new MonitorError("network", "APIに接続できませんでした。BOTのPCやネットワークを確認してください。");
  } finally {
    window.clearTimeout(timer);
  }
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  if (response.status === 401) throw new MonitorError("login", "ログインの有効期限が切れました。");
  if (response.status === 403) throw new MonitorError("forbidden", payload?.detail || "このページは管理者専用です。");
  if (!response.ok) {
    throw new MonitorError("server", payload?.detail || `APIエラー (${response.status})`);
  }
  return payload;
}

async function refresh({ quiet = false } = {}) {
  if (state.loading) return;
  state.loading = true;
  if (!quiet) render();
  else updateRefreshIndicator();
  try {
    state.data = await fetchMonitor();
    state.error = null;
    state.errorKind = null;
    state.lastLoadedAt = new Date();
  } catch (error) {
    state.error = error instanceof MonitorError ? error.message : "データを取得できませんでした。";
    state.errorKind = error instanceof MonitorError ? error.kind : "server";
    if (state.errorKind === "login" || state.errorKind === "forbidden") {
      state.data = null;
    }
  } finally {
    state.loading = false;
    render();
    scheduleRefresh();
  }
}

function scheduleRefresh() {
  window.clearTimeout(state.refreshTimer);
  if (!state.autoRefresh || document.hidden) return;
  if (state.errorKind === "login" || state.errorKind === "forbidden") return;
  state.refreshTimer = window.setTimeout(() => refresh({ quiet: true }), REFRESH_INTERVAL_MS);
}

// ---------------------------------------------------------------- rendering

const root = () => document.getElementById("monitor-root");

function render() {
  const container = root();
  if (!container) return;
  const focusedId = document.activeElement?.id;
  const selection = document.activeElement && "selectionStart" in document.activeElement
    ? [document.activeElement.selectionStart, document.activeElement.selectionEnd]
    : null;

  if (!state.data) {
    container.innerHTML = renderGate();
    return;
  }
  container.innerHTML = `
    ${renderHeader()}
    ${state.error ? `<div class="banner banner--warn" role="status">⚠ ${escapeHtml(state.error)}（前回取得したデータを表示中）</div>` : ""}
    ${renderAlerts()}
    ${renderTabs()}
    <main class="monitor__main" id="monitor-main">${renderActiveTab()}</main>
    <footer class="monitor__footer">
      Discat BOTモニター · 管理者専用 · データ生成 ${escapeHtml(formatDateTime(state.data.generated_at, { seconds: true }))}
    </footer>
  `;
  if (focusedId) {
    const element = document.getElementById(focusedId);
    if (element) {
      element.focus({ preventScroll: true });
      if (selection && "setSelectionRange" in element) {
        try {
          element.setSelectionRange(selection[0], selection[1]);
        } catch {
          // not a text input
        }
      }
    }
  }
}

function renderGate() {
  if (state.loading && !state.error) {
    return `<div class="gate"><div class="gate__card"><div class="spinner" aria-hidden="true"></div><p>BOTの状態を取得しています…</p></div></div>`;
  }
  const kind = state.errorKind;
  let title = "BOTモニター";
  let body = escapeHtml(state.error || "");
  let actions = `<button class="button button--primary" type="button" data-action="refresh">再読み込み</button>`;
  if (kind === "login") {
    title = "ログインが必要です";
    body = "ダッシュボードでDiscordログインしてから、管理者用ページの「BOTモニター」を開いてください。";
    actions = `<a class="button button--primary" href="${DASHBOARD_URL}">ダッシュボードでログイン</a>`;
  } else if (kind === "forbidden") {
    title = "管理者専用ページです";
    body = "このアカウントにはBOTモニターを見る権限がありません。";
    actions = `<a class="button" href="${DASHBOARD_URL}">ダッシュボードへ戻る</a>`;
  }
  return `
    <div class="gate">
      <div class="gate__card">
        <img class="gate__mascot" src="../assets/discat-mascot.png" alt="" width="88" height="88" />
        <h1>${escapeHtml(title)}</h1>
        <p>${body}</p>
        <div class="gate__actions">${actions}</div>
      </div>
    </div>
  `;
}

function renderHeader() {
  const bots = state.data.bots || [];
  const allOnline = bots.length && bots.every((bot) => bot.online);
  return `
    <header class="monitor__header">
      <div class="brand">
        <img class="brand__mascot" src="../assets/discat-mascot.png" alt="" width="48" height="48" />
        <div>
          <p class="brand__eyebrow">Discat Dashboard · 管理者専用</p>
          <h1 class="brand__title">BOTモニター</h1>
        </div>
      </div>
      <div class="header__status">
        ${bots.map((bot) => `
          <span class="health-pill ${bot.online ? "health-pill--ok" : "health-pill--down"}" title="${escapeHtml(bot.name)}">
            <span class="dot"></span>${escapeHtml(BOT_META[bot.id]?.short || bot.name)}
            <small>${bot.online ? escapeHtml(bot.latency_ms != null ? `${bot.latency_ms}ms` : "稼働中") : bot.stale ? "応答なし" : "停止"}</small>
          </span>`).join("")}
        <span class="health-pill ${allOnline ? "health-pill--ok" : "health-pill--warn"}"><span class="dot"></span>API<small>稼働中</small></span>
      </div>
      <div class="header__actions">
        <span class="refresh-indicator" id="refresh-indicator">${refreshIndicatorText()}</span>
        <label class="toggle" title="10秒ごとに自動更新">
          <input type="checkbox" id="auto-refresh" data-action="toggle-auto" ${state.autoRefresh ? "checked" : ""} />
          <span>自動更新</span>
        </label>
        <button class="button button--primary" type="button" data-action="refresh" ${state.loading ? "disabled" : ""}>↻ 更新</button>
        <a class="button" href="${DASHBOARD_URL}">ダッシュボード</a>
      </div>
    </header>
  `;
}

const ALERT_ICONS = { critical: "⛔", warning: "⚠", info: "ⓘ" };

function renderAlerts() {
  const alerts = state.data.alerts || [];
  if (!alerts.length) return "";
  return `
    <section class="alerts" aria-label="注意が必要な項目">
      ${alerts.map((alert) => `
        <div class="alert alert--${escapeHtml(alert.level)}" role="${alert.level === "critical" ? "alert" : "status"}">
          <span class="alert__icon" aria-hidden="true">${ALERT_ICONS[alert.level] || "ⓘ"}</span>
          <div class="alert__body">
            <strong>${escapeHtml(alert.title)}</strong>
            ${alert.detail || alert.since
              ? `<span>${escapeHtml(alert.detail || "")}${alert.since ? ` 最終更新: ${escapeHtml(formatRelative(alert.since))}` : ""}</span>`
              : ""}
          </div>
        </div>`).join("")}
    </section>
  `;
}

function refreshIndicatorText() {
  if (state.loading) return "更新中…";
  if (!state.lastLoadedAt) return "";
  return `最終更新 ${escapeHtml(formatTime(state.lastLoadedAt.toISOString()))}`;
}

function updateRefreshIndicator() {
  const indicator = document.getElementById("refresh-indicator");
  if (indicator) indicator.textContent = state.loading ? "更新中…" : indicator.textContent;
}

function renderTabs() {
  const counts = tabCounts();
  return `
    <nav class="tabs" role="tablist" aria-label="モニター表示">
      ${TABS.map((tab) => `
        <button class="tab ${state.tab === tab.id ? "tab--active" : ""}" type="button" role="tab"
          aria-selected="${state.tab === tab.id}" data-tab="${tab.id}">
          <span class="tab__icon" aria-hidden="true">${tab.icon}</span>${escapeHtml(tab.label)}
          ${counts[tab.id] !== undefined ? `<span class="tab__count">${escapeHtml(counts[tab.id])}</span>` : ""}
        </button>`).join("")}
    </nav>
  `;
}

function tabCounts() {
  const data = state.data;
  return {
    commands: formatNumber(data.commands?.stats?.commands_24h ?? 0),
    voice: formatNumber((data.voice?.connections || []).length),
    guilds: formatNumber((data.guilds || []).length),
    guard: formatNumber(data.guard_events?.total_24h ?? 0),
  };
}

function renderActiveTab() {
  switch (state.tab) {
    case "commands":
      return renderCommandsTab();
    case "history":
      return renderHistoryTab();
    case "voice":
      return renderVoiceTab();
    case "guilds":
      return renderGuildsTab();
    case "guard":
      return renderGuardTab();
    case "bots":
      return renderBotsTab();
    default:
      return renderOverviewTab();
  }
}

// ---------------------------------------------------------------- overview

function renderOverviewTab() {
  const data = state.data;
  const stats = data.commands?.stats || {};
  const voice = data.voice || {};
  const activePeople = (voice.activity || []).reduce((total, channel) => total + (channel.member_count || 0), 0);
  return `
    ${renderTrackingNotice()}
    <section class="bot-cards">${(data.bots || []).map(renderBotCard).join("")}</section>
    <section class="kpis">
      ${kpi("コマンド (24時間)", formatNumber(stats.commands_24h), `7日間 ${formatNumber(stats.commands_7d)}件`, "pink")}
      ${kpi("エラー (24時間)", formatNumber(stats.errors_24h), stats.avg_duration_ms_24h != null ? `平均応答 ${formatMs(stats.avg_duration_ms_24h)}` : "平均応答 —", stats.errors_24h ? "danger" : "success")}
      ${kpi("利用ユーザー (24時間)", formatNumber(stats.unique_users_24h), `ボタン等の操作 ${formatNumber(stats.interactions_24h)}件`, "purple")}
      ${kpi("利用サーバー (24時間)", formatNumber(stats.unique_guilds_24h), `導入 ${formatNumber((data.guilds || []).length)}サーバー`, "cyan")}
      ${kpi("One VC接続", formatNumber((voice.connections || []).length), `VCにいる人 ${formatNumber(activePeople)}人`, "amber")}
      ${kpi("Guardイベント (24時間)", formatNumber(data.guard_events?.total_24h), topGuardTypeLabel(), "cyan")}
    </section>
    <section class="grid grid--2">
      <article class="card">
        <header class="card__header"><h2>時間別コマンド数 <small>直近24時間</small></h2>${legend()}</header>
        ${renderStackedBars(data.commands?.hourly || [], (item) => hourLabel(item.start), 4)}
      </article>
      <article class="card">
        <header class="card__header"><h2>日別コマンド数 <small>直近7日</small></h2>${legend()}</header>
        ${renderStackedBars(data.commands?.daily || [], (item) => dayLabel(item.date), 1)}
      </article>
    </section>
    <section class="grid grid--2">
      <article class="card">
        <header class="card__header"><h2>よく使われたコマンド <small>7日間</small></h2>
          <button class="link-button" type="button" data-tab="commands">履歴を見る →</button></header>
        ${renderTopCommands((data.commands?.by_command || []).filter((row) => ["slash", "user", "message"].includes(row.kind)).slice(0, 8))}
      </article>
      <article class="card">
        <header class="card__header"><h2>最近のコマンド</h2>
          <button class="link-button" type="button" data-tab="commands">すべて →</button></header>
        ${renderCompactCommandList((data.commands?.recent || []).filter((entry) => entry.status !== "interaction").slice(0, 8))}
      </article>
    </section>
    <section class="grid grid--2">
      <article class="card">
        <header class="card__header"><h2>現在のVC接続 <small>Discat One</small></h2>
          <button class="link-button" type="button" data-tab="voice">VCを見る →</button></header>
        ${(voice.connections || []).length
          ? `<div class="voice-mini">${voice.connections.map(renderVoiceMini).join("")}</div>`
          : `<p class="empty">現在接続中のVCはありません。</p>`}
      </article>
      <article class="card">
        <header class="card__header"><h2>Guardの最近のイベント</h2>
          <button class="link-button" type="button" data-tab="guard">すべて →</button></header>
        ${renderGuardEventList((data.guard_events?.recent || []).slice(0, 8), true)}
      </article>
    </section>
  `;
}

function renderTrackingNotice() {
  const started = state.data.tracking_started_at;
  const text = started
    ? `コマンド・VCの履歴は ${formatDateTime(started)} から記録されています（最大8日分を表示）。`
    : "コマンド・VCの履歴はBOT更新後の利用分から記録されます。まだ記録がありません。";
  return `<p class="notice">ⓘ ${escapeHtml(text)}</p>`;
}

function kpi(label, value, sub, tone) {
  return `
    <div class="kpi kpi--${tone}">
      <span class="kpi__label">${escapeHtml(label)}</span>
      <strong class="kpi__value">${escapeHtml(value)}</strong>
      <span class="kpi__sub">${escapeHtml(sub)}</span>
    </div>
  `;
}

function topGuardTypeLabel() {
  const top = state.data.guard_events?.by_type_24h?.[0];
  return top ? `最多: ${guardEventLabel(top.type)} ${formatNumber(top.count)}件` : "イベントなし";
}

function renderBotCard(bot) {
  const meta = BOT_META[bot.id] || { label: bot.name, mascot: "../assets/discat-mascot.png", className: "" };
  const statusText = !bot.available ? "状態ファイルなし" : bot.online ? "稼働中" : bot.stale ? "応答なし" : "停止中";
  const statusClass = bot.online ? "ok" : "down";
  const facts = [
    ["Ping", bot.latency_ms != null ? `${bot.latency_ms}ms` : "—"],
    ["稼働時間", formatDuration(bot.uptime_seconds)],
    ["サーバー", formatNumber(bot.guild_count)],
    ["ユーザー", formatNumber(bot.user_count)],
    ["コマンド数", formatNumber(bot.slash_command_count)],
    bot.id === "one" ? ["VC接続", formatNumber(bot.voice_connection_count)] : ["API", bot.api_online === true ? "稼働中" : bot.api_online === false ? "停止" : "不明"],
  ];
  const stats = state.data.commands?.stats?.by_bot_24h || {};
  return `
    <article class="bot-card ${meta.className}">
      <div class="bot-card__head">
        <img class="bot-card__mascot" src="${meta.mascot}" alt="" width="52" height="52" />
        <div class="bot-card__title">
          <h2>${escapeHtml(meta.label)}</h2>
          <p>${escapeHtml(bot.username || "")}</p>
        </div>
        <span class="status status--${statusClass}"><span class="dot"></span>${escapeHtml(statusText)}</span>
      </div>
      <dl class="facts">
        ${facts.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join("")}
      </dl>
      <p class="bot-card__foot">24時間のコマンド ${formatNumber(stats[bot.id] || 0)}件 · 状態更新 ${escapeHtml(formatRelative(bot.status_updated_at))}</p>
    </article>
  `;
}

function legend() {
  return `<span class="legend"><span class="legend__item legend__item--one">One</span><span class="legend__item legend__item--guard">Guard</span></span>`;
}

function hourLabel(value) {
  const date = parseDate(value);
  return date ? date.toLocaleTimeString("ja-JP", { timeZone: TIME_ZONE, hour: "numeric" }) : "";
}

function dayLabel(value) {
  const date = parseDate(`${value}T00:00:00Z`);
  return date ? date.toLocaleDateString("ja-JP", { timeZone: "UTC", month: "numeric", day: "numeric", weekday: "short" }) : value;
}

function renderStackedBars(items, labelFor, labelEvery) {
  if (!items.length) return `<p class="empty">データがありません。</p>`;
  const max = Math.max(1, ...items.map((item) => (item.one || 0) + (item.guard || 0) + (item.count || 0)));
  const width = 640;
  const height = 180;
  const padBottom = 22;
  const padTop = 14;
  const gap = items.length > 60 ? 1.5 : items.length > 12 ? 4 : 10;
  const barWidth = (width - gap * (items.length - 1)) / items.length;
  const usable = height - padBottom - padTop;
  const bars = items.map((item, index) => {
    const x = index * (barWidth + gap);
    const one = item.one || 0;
    const guard = item.guard || 0;
    const single = item.count || 0;
    const total = one + guard + single;
    const oneHeight = (one / max) * usable;
    const guardHeight = (guard / max) * usable;
    const singleHeight = (single / max) * usable;
    const baseY = height - padBottom;
    const title = `${labelFor(item)}: ${single ? `${single}件` : `One ${one} / Guard ${guard}`}`;
    // Edge labels are anchored inward so thin bars (90-day view) don't clip them.
    const isFirst = index === 0;
    const isLast = index === items.length - 1;
    const anchor = items.length > 12 && isFirst ? "start" : items.length > 12 && isLast ? "end" : "middle";
    const labelX = anchor === "start" ? x : anchor === "end" ? x + barWidth : x + barWidth / 2;
    const label = index % labelEvery === 0 || isLast
      ? `<text x="${labelX}" y="${height - 6}" text-anchor="${anchor}">${escapeHtml(labelFor(item))}</text>`
      : "";
    return `
      <g><title>${escapeHtml(title)}</title>
        <rect class="bar-bg" x="${x}" y="${padTop}" width="${barWidth}" height="${usable}" rx="4"></rect>
        ${single ? `<rect class="bar bar--single" x="${x}" y="${baseY - singleHeight}" width="${barWidth}" height="${singleHeight}" rx="3"></rect>` : ""}
        ${one ? `<rect class="bar bar--one" x="${x}" y="${baseY - oneHeight}" width="${barWidth}" height="${oneHeight}" rx="3"></rect>` : ""}
        ${guard ? `<rect class="bar bar--guard" x="${x}" y="${baseY - oneHeight - guardHeight}" width="${barWidth}" height="${guardHeight}" rx="3"></rect>` : ""}
        ${total && barWidth > 18 ? `<text class="bar-value" x="${x + barWidth / 2}" y="${baseY - oneHeight - guardHeight - singleHeight - 4}" text-anchor="middle">${total}</text>` : ""}
        ${label}
      </g>`;
  }).join("");
  return `<svg class="chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="件数グラフ" preserveAspectRatio="xMidYMid meet">${bars}</svg>`;
}

function componentFeature(name) {
  const text = String(name || "");
  const match = COMPONENT_FEATURES.find(([prefix]) => text === prefix || text.startsWith(`${prefix}:`));
  return match ? { label: match[1], rest: text.slice(match[0].length).replace(/^:/, "") } : null;
}

function isAutoComponentId(name) {
  // discord.py gives components without a custom_id a random 32-hex id; the API shows it as "*".
  return name === "*" || /^[0-9a-f]{32}$/.test(String(name || ""));
}

function commandDisplayName(entry) {
  const name = entry.name || "(不明)";
  if (COMMAND_KINDS.includes(entry.kind)) return entry.kind === "slash" ? `/${name}` : name;
  const label = entry.label ? `「${entry.label}」` : "";
  const feature = componentFeature(name);
  if (feature) return label ? `${feature.label}${label}` : `${feature.label}${feature.rest ? ` · ${feature.rest}` : ""}`;
  if (isAutoComponentId(name)) {
    const source = entry.source_command ? `/${entry.source_command} の` : "";
    return `${source}${KIND_LABELS[entry.kind] || "操作"}${label || "（名前なし）"}`;
  }
  return label ? `${name}${label}` : name;
}

function renderTopCommands(rows) {
  if (!rows.length) return `<p class="empty">まだコマンドの記録がありません。</p>`;
  const max = Math.max(1, ...rows.map((row) => row.count_7d));
  return `
    <ol class="rank">
      ${rows.map((row) => `
        <li>
          <span class="badge badge--${escapeHtml(row.bot)}">${escapeHtml(BOT_META[row.bot]?.short || row.bot)}</span>
          <span class="rank__name">${escapeHtml(commandDisplayName(row))}</span>
          <span class="rank__bar"><span style="width:${(row.count_7d / max) * 100}%"></span></span>
          <span class="rank__count">${formatNumber(row.count_7d)}</span>
        </li>`).join("")}
    </ol>
  `;
}

function statusChip(status, title = "") {
  const [label, tone] = STATUS_LABELS[status] || [status || "—", "muted"];
  return `<span class="chip chip--${tone}" ${title ? `title="${escapeHtml(title)}"` : ""}>${escapeHtml(label)}</span>`;
}

function renderCompactCommandList(entries) {
  if (!entries.length) return `<p class="empty">まだコマンドの記録がありません。</p>`;
  return `
    <ul class="feed">
      ${entries.map((entry) => `
        <li class="feed__item">
          <span class="badge badge--${escapeHtml(entry.bot)}">${escapeHtml(BOT_META[entry.bot]?.short || entry.bot)}</span>
          <div class="feed__body">
            <strong>${escapeHtml(commandDisplayName(entry))}</strong>
            <span class="feed__meta">${escapeHtml(entry.user_display || entry.user_name || "—")} · ${escapeHtml(entry.guild_name || "DM")}</span>
          </div>
          ${statusChip(entry.status, entry.error || "")}
          <time title="${escapeHtml(formatDateTime(entry.ts, { seconds: true }))}">${escapeHtml(formatRelative(entry.ts))}</time>
        </li>`).join("")}
    </ul>
  `;
}

// ---------------------------------------------------------------- commands tab

function filteredCommands() {
  const filters = state.commandFilters;
  const query = filters.query.trim().toLowerCase();
  return (state.data.commands?.recent || []).filter((entry) => {
    if (filters.bot !== "all" && entry.bot !== filters.bot) return false;
    if (filters.kind === "commands" && entry.status === "interaction") return false;
    if (filters.kind === "interactions" && entry.status !== "interaction") return false;
    if (filters.status !== "all" && entry.status !== filters.status) return false;
    if (filters.guild !== "all" && entry.guild_id !== filters.guild) return false;
    if (!query) return true;
    const haystack = [
      entry.name,
      entry.label,
      commandDisplayName(entry),
      ...(entry.values || []),
      entry.guild_name,
      entry.channel_name,
      entry.user_display,
      entry.user_name,
      entry.user_id,
      entry.error,
      ...(entry.options || []).map((option) => `${option.name} ${option.value}`),
    ].join(" ").toLowerCase();
    return haystack.includes(query);
  });
}

function guildOptions(selected, source) {
  const guilds = new Map();
  for (const item of source) {
    if (item.guild_id && !guilds.has(item.guild_id)) guilds.set(item.guild_id, item.guild_name || item.guild_id);
  }
  for (const guild of state.data.guilds || []) {
    if (!guilds.has(guild.id)) guilds.set(guild.id, guild.name || guild.id);
  }
  return [`<option value="all">すべてのサーバー</option>`]
    .concat([...guilds.entries()].sort((a, b) => String(a[1]).localeCompare(String(b[1]), "ja")).map(([id, name]) =>
      `<option value="${escapeHtml(id)}" ${selected === id ? "selected" : ""}>${escapeHtml(name)}</option>`))
    .join("");
}

function selectOptions(options, selected) {
  return options.map(([value, label]) => `<option value="${escapeHtml(value)}" ${selected === value ? "selected" : ""}>${escapeHtml(label)}</option>`).join("");
}

function renderCommandsTab() {
  const filters = state.commandFilters;
  const recent = state.data.commands?.recent || [];
  const rows = filteredCommands();
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  filters.page = Math.min(Math.max(1, filters.page), pages);
  const pageRows = rows.slice((filters.page - 1) * PAGE_SIZE, filters.page * PAGE_SIZE);
  return `
    ${renderTrackingNotice()}
    <section class="card">
      <header class="card__header"><h2>コマンド使用履歴 <small>${formatNumber(rows.length)}件 / 直近${formatNumber(recent.length)}件中</small></h2>
        <button class="button button--small" type="button" data-action="export-commands">CSVで保存</button></header>
      <div class="filters">
        <input class="input" id="command-query" type="search" placeholder="コマンド・ユーザー・サーバー・オプションで検索" value="${escapeHtml(filters.query)}" data-filter="command-query" />
        <select class="input" id="command-bot" data-filter="command-bot">${selectOptions([["all", "すべてのBOT"], ["one", "Discat One"], ["guard", "Discat Guard"]], filters.bot)}</select>
        <select class="input" id="command-kind" data-filter="command-kind">${selectOptions([["commands", "コマンドのみ"], ["interactions", "ボタン・フォーム操作"], ["all", "すべての操作"]], filters.kind)}</select>
        <select class="input" id="command-status" data-filter="command-status">${selectOptions([["all", "すべての結果"], ["ok", "成功"], ["error", "エラー"], ["running", "実行中"], ["unknown", "応答なし"]], filters.status)}</select>
        <select class="input" id="command-guild" data-filter="command-guild">${guildOptions(filters.guild, recent)}</select>
      </div>
      ${pageRows.length ? `
        <div class="table-wrap">
          <table class="table">
            <thead><tr><th>日時</th><th>BOT</th><th>コマンド</th><th>ユーザー</th><th>サーバー / チャンネル</th><th>結果</th><th>応答</th></tr></thead>
            <tbody>${pageRows.map(renderCommandRow).join("")}</tbody>
          </table>
        </div>
        ${renderPager(filters.page, pages, "command-page")}
      ` : `<p class="empty">条件に合う履歴はありません。</p>`}
    </section>
    <section class="grid grid--3">
      <article class="card">
        <header class="card__header"><h2>コマンド別 <small>7日間</small></h2></header>
        ${renderCommandStatsTable((state.data.commands?.by_command || []).filter((row) => filters.kind === "interactions" ? !["slash", "user", "message"].includes(row.kind) : filters.kind === "commands" ? ["slash", "user", "message"].includes(row.kind) : true))}
      </article>
      <article class="card">
        <header class="card__header"><h2>サーバー別 <small>7日間</small></h2></header>
        ${renderRankTable(state.data.commands?.by_guild || [], "サーバー")}
      </article>
      <article class="card">
        <header class="card__header"><h2>ユーザー別 <small>7日間</small></h2></header>
        ${renderRankTable(state.data.commands?.by_user || [], "ユーザー")}
      </article>
    </section>
  `;
}

function renderCommandRow(entry) {
  const options = (entry.options || []).map((option) =>
    `<span class="option"><span>${escapeHtml(option.name)}</span>${escapeHtml(option.value)}</span>`)
    .concat((entry.values || []).length ? [`<span class="option"><span>選択</span>${escapeHtml(entry.values.join("、"))}</span>`] : [])
    .join("");
  const kind = entry.kind && entry.kind !== "slash" ? `<span class="chip chip--muted">${escapeHtml(KIND_LABELS[entry.kind] || entry.kind)}</span>` : "";
  const source = entry.source_command ? `<span class="cell-sub">/${escapeHtml(entry.source_command)} から</span>` : "";
  return `
    <tr>
      <td class="nowrap" title="${escapeHtml(formatDateTime(entry.ts, { seconds: true }))}">${escapeHtml(formatDateTime(entry.ts, { seconds: true }))}<span class="cell-sub">${escapeHtml(formatRelative(entry.ts))}</span></td>
      <td><span class="badge badge--${escapeHtml(entry.bot)}">${escapeHtml(BOT_META[entry.bot]?.short || entry.bot)}</span></td>
      <td class="cell-command"><strong>${escapeHtml(commandDisplayName(entry))}</strong> ${kind}${source}${options ? `<div class="options">${options}</div>` : ""}</td>
      <td>${escapeHtml(entry.user_display || entry.user_name || "—")}<span class="cell-sub mono">${escapeHtml(entry.user_id || "")}</span></td>
      <td>${escapeHtml(entry.guild_name || "DM")}<span class="cell-sub">#${escapeHtml(entry.channel_name || entry.channel_id || "—")}</span></td>
      <td>${statusChip(entry.status, entry.error || "")}${entry.error ? `<span class="cell-sub cell-error">${escapeHtml(entry.error_type || "")}: ${escapeHtml(entry.error)}</span>` : ""}</td>
      <td class="nowrap">${escapeHtml(formatMs(entry.duration_ms))}</td>
    </tr>
  `;
}

function renderPager(page, pages, action) {
  if (pages <= 1) return "";
  return `
    <div class="pager">
      <button class="button button--small" type="button" data-action="${action}" data-page="${page - 1}" ${page <= 1 ? "disabled" : ""}>← 前へ</button>
      <span>${page} / ${pages}</span>
      <button class="button button--small" type="button" data-action="${action}" data-page="${page + 1}" ${page >= pages ? "disabled" : ""}>次へ →</button>
    </div>
  `;
}

function renderCommandStatsTable(rows) {
  if (!rows.length) return `<p class="empty">記録がありません。</p>`;
  return `
    <div class="table-wrap table-wrap--short">
      <table class="table table--compact">
        <thead><tr><th>コマンド</th><th class="num">24h</th><th class="num">7日</th><th class="num">人数</th><th class="num">エラー</th><th>最終</th></tr></thead>
        <tbody>
          ${rows.map((row) => `
            <tr>
              <td><span class="badge badge--${escapeHtml(row.bot)}">${escapeHtml(BOT_META[row.bot]?.short || row.bot)}</span> ${escapeHtml(commandDisplayName(row))}</td>
              <td class="num">${formatNumber(row.count_24h)}</td>
              <td class="num">${formatNumber(row.count_7d)}</td>
              <td class="num">${formatNumber(row.user_count)}</td>
              <td class="num ${row.errors_7d ? "text-danger" : ""}">${formatNumber(row.errors_7d)}</td>
              <td class="nowrap">${escapeHtml(formatRelative(row.last_used_at))}</td>
            </tr>`).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function renderRankTable(rows, label) {
  if (!rows.length) return `<p class="empty">記録がありません。</p>`;
  return `
    <div class="table-wrap table-wrap--short">
      <table class="table table--compact">
        <thead><tr><th>${escapeHtml(label)}</th><th class="num">24h</th><th class="num">7日</th><th>最終</th></tr></thead>
        <tbody>
          ${rows.map((row) => `
            <tr>
              <td>${escapeHtml(row.name || row.id)}</td>
              <td class="num">${formatNumber(row.count_24h)}</td>
              <td class="num">${formatNumber(row.count_7d)}</td>
              <td class="nowrap">${escapeHtml(formatRelative(row.last_used_at))}</td>
            </tr>`).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function exportCommandsCsv() {
  const header = ["日時", "BOT", "種類", "コマンド", "ID", "オプション", "ユーザー", "ユーザーID", "サーバー", "サーバーID", "チャンネル", "結果", "エラー", "応答ms"];
  const lines = [header].concat(filteredCommands().map((entry) => [
    formatDateTime(entry.ts, { seconds: true }),
    BOT_META[entry.bot]?.label || entry.bot,
    KIND_LABELS[entry.kind] || entry.kind || "",
    commandDisplayName(entry),
    entry.name || "",
    (entry.options || []).map((option) => `${option.name}=${option.value}`)
      .concat((entry.values || []).length ? [`選択=${entry.values.join("/")}`] : [])
      .join(" "),
    entry.user_display || entry.user_name || "",
    entry.user_id || "",
    entry.guild_name || "",
    entry.guild_id || "",
    entry.channel_name || "",
    (STATUS_LABELS[entry.status] || [entry.status])[0],
    entry.error || "",
    entry.duration_ms ?? "",
  ]));
  const csv = lines.map((line) => line.map((cell) => {
    let text = String(cell ?? "");
    if (/^[=+\-@]/.test(text)) text = `'${text}`; // keep spreadsheets from evaluating it
    return `"${text.replaceAll('"', '""')}"`;
  }).join(",")).join("\r\n");
  const blob = new Blob([`﻿${csv}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `discat-command-history-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---------------------------------------------------------------- long-term history tab

function sumBy(rows, key) {
  return rows.reduce((total, row) => total + (Number(row[key]) || 0), 0);
}

function monthLabel(value) {
  const [year, month] = String(value || "").split("-");
  return year && month ? `${year}年${Number(month)}月` : value;
}

function shortDayLabel(value) {
  const [, month, day] = String(value || "").split("-");
  return month && day ? `${Number(month)}/${Number(day)}` : value;
}

function renderHistoryTab() {
  const history = state.data.history || {};
  const days = history.days || [];
  const months = history.months || [];
  const metric = state.historyMetric || "all";
  const valueFor = (row, bot) =>
    (Number(row[`${bot}_commands`]) || 0) + (metric === "all" ? Number(row[`${bot}_interactions`]) || 0 : 0);
  const chartItems = days.map((row) => ({ date: row.date, one: valueFor(row, "one"), guard: valueFor(row, "guard") }));
  const last30 = days.slice(-30);
  const commands90 = sumBy(days, "one_commands") + sumBy(days, "guard_commands");
  const interactions90 = sumBy(days, "one_interactions") + sumBy(days, "guard_interactions");
  const errors90 = sumBy(days, "one_errors") + sumBy(days, "guard_errors");
  const activeDays = days.filter((row) => valueFor(row, "one") + valueFor(row, "guard") > 0).length;
  const since = history.tracking_since
    ? `長期の集計は ${history.tracking_since} から記録しています（日別は約400日保存）。`
    : "長期の集計はまだありません。BOTが使われると日ごとに記録されます。";
  return `
    <p class="notice">ⓘ ${escapeHtml(since)} 日付は日本時間です。</p>
    <section class="kpis">
      ${kpi("コマンド (90日)", formatNumber(commands90), `直近30日 ${formatNumber(sumBy(last30, "one_commands") + sumBy(last30, "guard_commands"))}件`, "pink")}
      ${kpi("ボタン等の操作 (90日)", formatNumber(interactions90), `直近30日 ${formatNumber(sumBy(last30, "one_interactions") + sumBy(last30, "guard_interactions"))}件`, "purple")}
      ${kpi("エラー (90日)", formatNumber(errors90), `直近30日 ${formatNumber(sumBy(last30, "one_errors") + sumBy(last30, "guard_errors"))}件`, errors90 ? "danger" : "success")}
      ${kpi("使われた日 (90日)", formatNumber(activeDays), `1日平均 ${formatNumber(activeDays ? Math.round((metric === "all" ? commands90 + interactions90 : commands90) / activeDays) : 0)}件`, "cyan")}
      ${kpi("One VC接続 (90日)", formatDuration(sumBy(days, "one_voice_seconds")), `接続 ${formatNumber(sumBy(days, "one_voice_joins"))}回`, "amber")}
    </section>
    <section class="card">
      <header class="card__header"><h2>日別の利用 <small>直近90日</small></h2>
        <div class="card__tools">
          <select class="input input--small" id="history-metric" data-filter="history-metric">
            ${selectOptions([["all", "コマンド + 操作"], ["commands", "コマンドのみ"]], metric)}
          </select>
          ${legend()}
        </div>
      </header>
      ${renderStackedBars(chartItems, (item) => shortDayLabel(item.date), 15)}
    </section>
    <section class="card">
      <header class="card__header"><h2>月別の集計</h2></header>
      ${months.length ? `
        <div class="table-wrap">
          <table class="table table--compact">
            <thead><tr><th>月</th><th class="num">One コマンド</th><th class="num">One 操作</th><th class="num">Guard コマンド</th><th class="num">Guard 操作</th><th class="num">エラー</th><th class="num">VC接続時間</th><th>よく使われたもの</th></tr></thead>
            <tbody>
              ${months.map((month) => `
                <tr>
                  <td class="nowrap"><strong>${escapeHtml(monthLabel(month.month))}</strong></td>
                  <td class="num">${formatNumber(month.one_commands)}</td>
                  <td class="num">${formatNumber(month.one_interactions)}</td>
                  <td class="num">${formatNumber(month.guard_commands)}</td>
                  <td class="num">${formatNumber(month.guard_interactions)}</td>
                  <td class="num ${(month.one_errors || 0) + (month.guard_errors || 0) ? "text-danger" : ""}">${formatNumber((month.one_errors || 0) + (month.guard_errors || 0))}</td>
                  <td class="num nowrap">${escapeHtml(formatDuration(month.one_voice_seconds))}</td>
                  <td>${(month.top || []).slice(0, 3).map((row) => `
                    <span class="option"><span class="badge badge--${escapeHtml(row.bot)}">${escapeHtml(BOT_META[row.bot]?.short || row.bot)}</span>${escapeHtml(commandDisplayName(row))} ${formatNumber(row.count)}</span>`).join("") || "—"}</td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>` : `<p class="empty">まだ月ごとの記録がありません。</p>`}
    </section>
    ${months[0]?.top?.length ? `
      <section class="card">
        <header class="card__header"><h2>${escapeHtml(monthLabel(months[0].month))}によく使われたもの <small>上位${formatNumber(months[0].top.length)}件</small></h2></header>
        ${renderMonthTop(months[0].top)}
      </section>` : ""}
  `;
}

function renderMonthTop(rows) {
  const max = Math.max(1, ...rows.map((row) => row.count));
  return `
    <ol class="rank">
      ${rows.map((row) => `
        <li>
          <span class="badge badge--${escapeHtml(row.bot)}">${escapeHtml(BOT_META[row.bot]?.short || row.bot)}</span>
          <span class="rank__name">${escapeHtml(commandDisplayName(row))} <small class="muted">${escapeHtml(KIND_LABELS[row.kind] || row.kind || "")}</small></span>
          <span class="rank__bar"><span style="width:${(row.count / max) * 100}%"></span></span>
          <span class="rank__count">${formatNumber(row.count)}</span>
        </li>`).join("")}
    </ol>
  `;
}

// ---------------------------------------------------------------- voice tab

function renderVoiceTab() {
  const voice = state.data.voice || {};
  const connections = voice.connections || [];
  const activity = voice.activity || [];
  const history = (voice.history || []).filter((event) => state.voiceHistoryFilter === "all" || event.event === state.voiceHistoryFilter);
  const totalPeople = activity.reduce((total, channel) => total + (channel.member_count || 0), 0);
  return `
    ${voice.tracking_available ? "" : `<p class="notice notice--warn">ⓘ VCの詳細はOneの再起動後に表示されます。</p>`}
    <section class="kpis kpis--3">
      ${kpi("One VC接続中", formatNumber(connections.length), `再生中 ${formatNumber(connections.filter((item) => item.is_playing).length)}`, "pink")}
      ${kpi("人がいるVC", formatNumber(activity.filter((channel) => channel.member_count).length), `全${formatNumber((state.data.guilds || []).length)}サーバー中`, "cyan")}
      ${kpi("VCにいる人", formatNumber(totalPeople), `画面共有 ${formatNumber(activity.reduce((total, channel) => total + (channel.streaming_count || 0), 0))}人`, "amber")}
    </section>
    <section class="card">
      <header class="card__header"><h2>Discat One の接続中VC</h2></header>
      ${connections.length ? `<div class="voice-grid">${connections.map(renderVoiceCard).join("")}</div>` : `<p class="empty">現在接続中のVCはありません。</p>`}
    </section>
    <section class="grid grid--2">
      <article class="card">
        <header class="card__header"><h2>全サーバーのVC利用状況 <small>人がいるVC</small></h2></header>
        ${activity.length ? `
          <div class="table-wrap table-wrap--short">
            <table class="table table--compact">
              <thead><tr><th>サーバー</th><th>チャンネル</th><th class="num">人数</th><th class="num">配信</th><th>One</th></tr></thead>
              <tbody>${activity.map((channel) => `
                <tr>
                  <td>${escapeHtml(channel.guild_name)}</td>
                  <td>🔊 ${escapeHtml(channel.channel_name)}</td>
                  <td class="num">${formatNumber(channel.member_count)}</td>
                  <td class="num">${formatNumber(channel.streaming_count)}</td>
                  <td>${channel.one_connected ? `<span class="chip chip--ok">接続中</span>` : ""}</td>
                </tr>`).join("")}
              </tbody>
            </table>
          </div>` : `<p class="empty">いまVCにいる人はいません。</p>`}
      </article>
      <article class="card">
        <header class="card__header"><h2>One のVC接続履歴</h2>
          <select class="input input--small" id="voice-history-filter" data-filter="voice-history">
            ${selectOptions([["all", "すべて"], ["voice_join", "接続"], ["voice_move", "移動"], ["voice_leave", "切断"]], state.voiceHistoryFilter)}
          </select></header>
        ${history.length ? `
          <ul class="timeline">
            ${history.map((event) => `
              <li class="timeline__item timeline__item--${escapeHtml(event.event)}">
                <span class="timeline__dot"></span>
                <div>
                  <strong>${escapeHtml(VOICE_EVENT_LABELS[event.event] || event.event)}</strong>
                  ${escapeHtml(event.guild_name || "")} · 🔊 ${event.event === "voice_move" ? `${escapeHtml(event.from_channel_name || "")} → ` : ""}${escapeHtml(event.channel_name || "")}
                  ${event.duration_seconds != null ? `<span class="chip chip--muted">接続 ${escapeHtml(formatDuration(event.duration_seconds))}</span>` : ""}
                  <span class="cell-sub">${escapeHtml(formatDateTime(event.ts, { seconds: true }))} · ${escapeHtml(formatRelative(event.ts))}</span>
                </div>
              </li>`).join("")}
          </ul>` : `<p class="empty">VC接続の記録はまだありません。</p>`}
      </article>
    </section>
  `;
}

function guildIcon(url, name, size = 36) {
  const safe = safeImageUrl(url);
  if (safe) return `<img class="guild-icon" src="${escapeHtml(safe)}" alt="" width="${size}" height="${size}" loading="lazy" referrerpolicy="no-referrer" />`;
  const initial = String(name || "?").trim().charAt(0) || "?";
  return `<span class="guild-icon guild-icon--fallback" style="width:${size}px;height:${size}px">${escapeHtml(initial)}</span>`;
}

function featureChips(features) {
  if (!features?.length) return `<span class="chip chip--muted">待機中</span>`;
  return features.map((feature) => `<span class="chip chip--feature chip--${escapeHtml(feature)}">${escapeHtml(FEATURE_LABELS[feature] || feature)}</span>`).join("");
}

function renderVoiceMini(connection) {
  return `
    <div class="voice-mini__item">
      ${guildIcon(connection.guild_icon_url, connection.guild_name, 32)}
      <div>
        <strong>${escapeHtml(connection.guild_name)}</strong>
        <span class="cell-sub">🔊 ${escapeHtml(connection.channel_name || "—")} · ${formatNumber(connection.member_count)}人 · ${escapeHtml(formatDuration(sinceSeconds(connection.connected_at)))}</span>
      </div>
      <div class="voice-mini__chips">${featureChips(connection.features)}</div>
    </div>
  `;
}

function renderVoiceCard(connection) {
  const details = connection.details || {};
  const rows = [];
  if (details.tts) {
    rows.push(["読み上げ", `#${details.tts.text_channel_name || details.tts.text_channel_id || "—"} · 実行 ${details.tts.executor_name || "—"}${details.tts.enabled ? "" : "（OFF）"} · 待ち ${details.tts.queue_size}件`]);
  }
  if (details.music) {
    rows.push(["再生中", `${details.music.title || "—"}${details.music.requester_name ? `（${details.music.requester_name}）` : ""}`]);
    rows.push(["キュー", `${details.music.queue_size}曲${details.music.loop ? " · ループ" : ""}`]);
  }
  if (details.lofi) {
    rows.push(["Lo-fi", `${details.lofi.bgm || "—"}${details.lofi.requester_name ? `（${details.lofi.requester_name}）` : ""}`]);
  }
  const playback = connection.is_paused ? "一時停止" : connection.is_playing ? "再生中" : "待機中";
  return `
    <article class="voice-card">
      <header class="voice-card__head">
        ${guildIcon(connection.guild_icon_url, connection.guild_name, 40)}
        <div>
          <h3>${escapeHtml(connection.guild_name)}</h3>
          <p>🔊 ${escapeHtml(connection.channel_name || "—")}</p>
        </div>
        <span class="status ${connection.is_playing ? "status--ok" : "status--idle"}"><span class="dot"></span>${escapeHtml(playback)}</span>
      </header>
      <div class="voice-card__chips">${featureChips(connection.features)}</div>
      <dl class="facts facts--3">
        <div><dt>接続時間</dt><dd>${escapeHtml(formatDuration(sinceSeconds(connection.connected_at)))}</dd></div>
        <div><dt>参加人数</dt><dd>${formatNumber(connection.member_count)}人</dd></div>
        <div><dt>音声Ping</dt><dd>${connection.latency_ms != null ? `${connection.latency_ms}ms` : "—"}</dd></div>
      </dl>
      ${rows.length ? `<dl class="detail-list">${rows.map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join("")}</dl>` : ""}
      ${(connection.members || []).length ? `<p class="members">👥 ${connection.members.map((name) => escapeHtml(name)).join("、")}${connection.member_count > connection.members.length ? ` ほか${connection.member_count - connection.members.length}人` : ""}</p>` : ""}
    </article>
  `;
}

// ---------------------------------------------------------------- guilds tab

function renderGuildsTab() {
  const filters = state.guildFilters;
  const query = filters.query.trim().toLowerCase();
  const sorters = {
    members: (a, b) => (b.member_count || 0) - (a.member_count || 0),
    commands: (a, b) => (b.commands_7d || 0) - (a.commands_7d || 0) || (b.commands_24h || 0) - (a.commands_24h || 0),
    recent: (a, b) => String(b.last_command_at || "").localeCompare(String(a.last_command_at || "")),
    voice: (a, b) => (b.voice_members || 0) - (a.voice_members || 0),
    guard: (a, b) => (b.guard_events_24h || 0) - (a.guard_events_24h || 0),
    name: (a, b) => String(a.name || "").localeCompare(String(b.name || ""), "ja"),
  };
  const guilds = (state.data.guilds || [])
    .filter((guild) => !query || `${guild.name} ${guild.id}`.toLowerCase().includes(query))
    .sort(sorters[filters.sort] || sorters.members);
  const both = (state.data.guilds || []).filter((guild) => guild.one && guild.guard).length;
  return `
    <section class="kpis kpis--3">
      ${kpi("導入サーバー", formatNumber((state.data.guilds || []).length), `One・Guard両方 ${formatNumber(both)}`, "purple")}
      ${kpi("Discat One", formatNumber((state.data.guilds || []).filter((guild) => guild.one).length), "サーバー", "pink")}
      ${kpi("Discat Guard", formatNumber((state.data.guilds || []).filter((guild) => guild.guard).length), "サーバー", "cyan")}
    </section>
    <section class="card">
      <header class="card__header"><h2>サーバー一覧 <small>${formatNumber(guilds.length)}件</small></h2></header>
      <div class="filters">
        <input class="input" id="guild-query" type="search" placeholder="サーバー名・IDで検索" value="${escapeHtml(filters.query)}" data-filter="guild-query" />
        <select class="input" id="guild-sort" data-filter="guild-sort">
          ${selectOptions([["members", "メンバー数順"], ["commands", "コマンド利用順"], ["recent", "最近使われた順"], ["voice", "VC利用者順"], ["guard", "Guardイベント順"], ["name", "名前順"]], filters.sort)}
        </select>
      </div>
      <div class="table-wrap">
        <table class="table">
          <thead><tr><th>サーバー</th><th class="num">メンバー</th><th>BOT</th><th class="num">コマンド 24h / 7日</th><th>最後の利用</th><th>VC</th><th class="num">Guard 24h</th></tr></thead>
          <tbody>${guilds.map((guild) => `
            <tr>
              <td><div class="guild-cell">${guildIcon(guild.icon_url, guild.name, 32)}<div><strong>${escapeHtml(guild.name || guild.id)}</strong><span class="cell-sub mono">${escapeHtml(guild.id)}</span></div></div></td>
              <td class="num">${formatNumber(guild.member_count)}</td>
              <td class="nowrap">${guild.one ? `<span class="badge badge--one" title="One参加 ${escapeHtml(formatDateTime(guild.one_joined_at))}">One</span>` : ""} ${guild.guard ? `<span class="badge badge--guard" title="Guard参加 ${escapeHtml(formatDateTime(guild.guard_joined_at))}">Guard</span>` : ""}</td>
              <td class="num">${formatNumber(guild.commands_24h)} / ${formatNumber(guild.commands_7d)}</td>
              <td class="nowrap">${escapeHtml(formatRelative(guild.last_command_at))}</td>
              <td>${guild.voice_channel ? `<span class="chip chip--ok">One: ${escapeHtml(guild.voice_channel)}</span>` : ""}${guild.voice_members ? `<span class="cell-sub">${formatNumber(guild.voice_members)}人 / ${formatNumber(guild.voice_active_channels)}ch</span>` : guild.voice_channel ? "" : `<span class="cell-sub">—</span>`}</td>
              <td class="num">${formatNumber(guild.guard_events_24h)}</td>
            </tr>`).join("")}
          </tbody>
        </table>
      </div>
    </section>
  `;
}

// ---------------------------------------------------------------- Guard tab

function guardEventLabel(type) {
  if (GUARD_EVENT_LABELS[type]) return GUARD_EVENT_LABELS[type];
  if (String(type).startsWith("bot_check_")) return `BOT承認: ${type.slice(10)}`;
  if (String(type).startsWith("abuse_registry_")) return `荒らし登録: ${type.slice(15)}`;
  return type || "不明";
}

function guardEventTone(type) {
  const text = String(type || "");
  if (text.endsWith("_failed") || text.includes("isolation_failed")) return "danger";
  if (["member_banned", "moderation_detected", "verification_device_suspected", "invitation_blocked", "member_risk_assessed", "member_timeout"].includes(text)) return "warn";
  if (text.startsWith("bot_check_") || text.startsWith("verification_")) return "info";
  return "muted";
}

function renderGuardEventList(events, compact = false) {
  if (!events.length) return `<p class="empty">イベントはありません。</p>`;
  return `
    <ul class="feed">
      ${events.map((event) => {
        const parts = [event.target, event.channel ? `#${event.channel}` : null, event.actor ? `実行: ${event.actor}` : null, event.action, event.reason].filter(Boolean);
        return `
          <li class="feed__item">
            <span class="chip chip--${guardEventTone(event.type)}">${escapeHtml(guardEventLabel(event.type))}</span>
            <div class="feed__body">
              <strong>${escapeHtml(event.guild_name || "—")}</strong>
              ${parts.length ? `<span class="feed__meta">${escapeHtml(parts.join(" · "))}</span>` : ""}
            </div>
            <time title="${escapeHtml(formatDateTime(event.ts, { seconds: true }))}">${escapeHtml(compact ? formatRelative(event.ts) : formatDateTime(event.ts, { seconds: true }))}</time>
          </li>`;
      }).join("")}
    </ul>
  `;
}

function renderGuardTab() {
  const guard = state.data.guard_events || {};
  const filters = state.guardFilters;
  const query = filters.query.trim().toLowerCase();
  const recent = (guard.recent || []).filter((event) => {
    if (filters.type !== "all" && event.type !== filters.type) return false;
    if (filters.guild !== "all" && event.guild_id !== filters.guild) return false;
    if (!query) return true;
    return [event.guild_name, event.target, event.actor, event.channel, event.reason, guardEventLabel(event.type)].join(" ").toLowerCase().includes(query);
  });
  const types = guard.by_type_24h || [];
  const maxType = Math.max(1, ...types.map((item) => item.count));
  const typeOptions = [["all", "すべての種類"]].concat(
    [...new Set((guard.recent || []).map((event) => event.type))].map((type) => [type, guardEventLabel(type)]),
  );
  return `
    <section class="grid grid--2">
      <article class="card">
        <header class="card__header"><h2>Guardイベント数 <small>直近24時間 · 合計 ${formatNumber(guard.total_24h)}件</small></h2></header>
        ${renderStackedBars(guard.hourly || [], (item) => hourLabel(item.start), 4)}
      </article>
      <article class="card">
        <header class="card__header"><h2>種類別 <small>24時間</small></h2></header>
        ${types.length ? `
          <ol class="rank rank--scroll">
            ${types.map((item) => `
              <li>
                <span class="chip chip--${guardEventTone(item.type)}">${escapeHtml(guardEventLabel(item.type))}</span>
                <span class="rank__bar"><span style="width:${(item.count / maxType) * 100}%"></span></span>
                <span class="rank__count">${formatNumber(item.count)}</span>
              </li>`).join("")}
          </ol>` : `<p class="empty">イベントはありません。</p>`}
      </article>
    </section>
    <section class="grid grid--side">
      <article class="card">
        <header class="card__header"><h2>最近のイベント <small>${formatNumber(recent.length)}件</small></h2></header>
        <div class="filters">
          <input class="input" id="guard-query" type="search" placeholder="サーバー・ユーザー・チャンネルで検索" value="${escapeHtml(filters.query)}" data-filter="guard-query" />
          <select class="input" id="guard-type" data-filter="guard-type">${selectOptions(typeOptions, filters.type)}</select>
          <select class="input" id="guard-guild" data-filter="guard-guild">${guildOptions(filters.guild, guard.recent || [])}</select>
        </div>
        <div class="scroll-area">${renderGuardEventList(recent)}</div>
      </article>
      <article class="card">
        <header class="card__header"><h2>サーバー別 <small>24時間</small></h2></header>
        ${(guard.by_guild_24h || []).length ? `
          <ol class="rank">
            ${guard.by_guild_24h.map((item) => `
              <li><span class="rank__name">${escapeHtml(item.name || item.id)}</span><span class="rank__count">${formatNumber(item.count)}</span></li>`).join("")}
          </ol>` : `<p class="empty">イベントはありません。</p>`}
      </article>
    </section>
  `;
}

// ---------------------------------------------------------------- bots tab

function renderBotsTab() {
  const api = state.data.api || {};
  return `
    <section class="grid grid--2">
      ${(state.data.bots || []).map((bot) => `
        <article class="card">
          <header class="card__header"><h2>${escapeHtml(BOT_META[bot.id]?.label || bot.name)}</h2>
            <span class="status status--${bot.online ? "ok" : "down"}"><span class="dot"></span>${bot.online ? "稼働中" : bot.stale ? "応答なし" : "停止中"}</span></header>
          <dl class="detail-list">
            ${[
              ["BOTアカウント", bot.username || "—"],
              ["BOT ID", bot.user_id || "—"],
              ["プロセスID", bot.process_id ?? "—"],
              ["起動", formatDateTime(bot.started_at, { seconds: true })],
              ["最終Ready", formatDateTime(bot.last_ready_at, { seconds: true })],
              ["状態更新", `${formatDateTime(bot.status_updated_at, { seconds: true })}（${formatRelative(bot.status_updated_at)}）`],
              ["稼働時間", formatDuration(bot.uptime_seconds)],
              ["Discord Ping", bot.latency_ms != null ? `${bot.latency_ms}ms` : "—"],
              ["サーバー / ユーザー", `${formatNumber(bot.guild_count)} / ${formatNumber(bot.user_count)}`],
              ["スラッシュコマンド", formatNumber(bot.slash_command_count)],
              ["コマンド同期", bot.command_sync_completed === false ? "未完了" : bot.command_sync_completed ? "完了" : "—"],
              bot.id === "guard" ? ["Guard API", bot.api_online === true ? "稼働中" : bot.api_online === false ? "応答なし" : "不明"] : ["VC接続", formatNumber(bot.voice_connection_count)],
              ["再起動要求", bot.restart_requested ? "あり" : "なし"],
            ].map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join("")}
          </dl>
          <h3 class="subhead">読み込み済みの機能 <small>${formatNumber((bot.loaded_extensions || []).length)}</small></h3>
          <div class="tags">${(bot.loaded_extensions || []).map((name) => `<span class="tag">${escapeHtml(String(name).replace(/^cogs\./, ""))}</span>`).join("") || `<span class="empty">—</span>`}</div>
        </article>`).join("")}
    </section>
    <section class="card">
      <header class="card__header"><h2>Discat One API</h2><span class="status status--ok"><span class="dot"></span>稼働中</span></header>
      <dl class="detail-list detail-list--cols">
        ${[
          ["ホスト名", api.hostname || "—"],
          ["Python", api.python_version || "—"],
          ["プロセスID", api.process_id ?? "—"],
          ["起動", formatDateTime(api.started_at, { seconds: true })],
          ["稼働時間", formatDuration(api.uptime_seconds)],
        ].map(([label, value]) => `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`).join("")}
      </dl>
    </section>
  `;
}

// ---------------------------------------------------------------- events

function setTab(tab) {
  if (!TABS.some((item) => item.id === tab)) return;
  state.tab = tab;
  history.replaceState(null, "", `#${tab}`);
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.addEventListener("click", (event) => {
  const tabButton = event.target.closest("[data-tab]");
  if (tabButton) {
    setTab(tabButton.dataset.tab);
    return;
  }
  const actionButton = event.target.closest("[data-action]");
  if (!actionButton || actionButton.disabled) return;
  const action = actionButton.dataset.action;
  if (action === "refresh") refresh();
  if (action === "export-commands") exportCommandsCsv();
  if (action === "command-page") {
    state.commandFilters.page = Number(actionButton.dataset.page) || 1;
    render();
    document.getElementById("monitor-main")?.scrollIntoView({ behavior: "smooth" });
  }
});

let inputTimer = null;
document.addEventListener("input", (event) => {
  const filter = event.target.dataset?.filter;
  if (!filter || event.target.tagName !== "INPUT") return;
  window.clearTimeout(inputTimer);
  inputTimer = window.setTimeout(() => applyFilter(filter, event.target.value), 180);
});

document.addEventListener("change", (event) => {
  const target = event.target;
  if (target.dataset?.action === "toggle-auto") {
    state.autoRefresh = target.checked;
    scheduleRefresh();
    return;
  }
  const filter = target.dataset?.filter;
  if (filter && target.tagName === "SELECT") applyFilter(filter, target.value);
});

function applyFilter(filter, value) {
  switch (filter) {
    case "command-query": state.commandFilters.query = value; state.commandFilters.page = 1; break;
    case "command-bot": state.commandFilters.bot = value; state.commandFilters.page = 1; break;
    case "command-kind": state.commandFilters.kind = value; state.commandFilters.page = 1; break;
    case "command-status": state.commandFilters.status = value; state.commandFilters.page = 1; break;
    case "command-guild": state.commandFilters.guild = value; state.commandFilters.page = 1; break;
    case "guild-query": state.guildFilters.query = value; break;
    case "guild-sort": state.guildFilters.sort = value; break;
    case "guard-query": state.guardFilters.query = value; break;
    case "guard-type": state.guardFilters.type = value; break;
    case "guard-guild": state.guardFilters.guild = value; break;
    case "voice-history": state.voiceHistoryFilter = value; break;
    case "history-metric": state.historyMetric = value; break;
    default: return;
  }
  render();
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    window.clearTimeout(state.refreshTimer);
  } else if (state.autoRefresh && state.data) {
    refresh({ quiet: true });
  }
});

window.addEventListener("storage", (event) => {
  if (event.key === AUTH_TOKEN_STORAGE_KEY) refresh();
});

window.addEventListener("hashchange", () => {
  const tab = initialTab();
  if (tab !== state.tab) {
    state.tab = tab;
    render();
  }
});

refresh();
