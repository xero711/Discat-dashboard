"use strict";

const PUBLIC_API_BASE_URL = "https://api.xero-x.me";
const LOCAL_ONE_API_BASE_URL = "http://127.0.0.1:8000";
const PUBLIC_DASHBOARD_URL = "https://xero-x.me/Discat-dashboard/";
const API_BASE_URL = configuredOneApiBase();
const PRODUCT_STORAGE_KEY = "discat_dashboard_product";
const THEME_STORAGE_KEY = "discat_dashboard_theme";
const ONE_API_BASE_STORAGE_KEY = "discat_one_api_base";
const GUARD_API_BASE_STORAGE_KEY = "discat_guard_api_base";
const GUARD_DEFAULT_API_BASE_URL = "http://127.0.0.1:8788";
const GUARD_PUBLIC_API_BASE_URL = "https://guard-api.xero-x.me";
const GUARD_DISCORD_CLIENT_ID = "1503177107910561954";
const GUARD_BOT_PERMISSIONS = "4785635568372983";
const AUTH_TOKEN_STORAGE_KEY = "discat_one_session_token";
const AUTH_TOKEN_COOKIE_NAME = "discat_one_session_token";
const AUTH_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
const PLAYLIST_IMPORT_STORAGE_KEY = "discat_one_playlist_import_v1";
const REQUEST_TIMEOUT_MS = 60000;
const SERVICE_STATUS_TIMEOUT_MS = 10000;
const SERVICE_STATUS_REFRESH_INTERVAL_MS = 30000;
const GUARD_STATUS_REFRESH_INTERVAL_MS = 10000;
const GUARD_STATUS_FAILURE_THRESHOLD = 3;
const API_READ_RETRY_DELAYS_MS = [0, 450, 1200];
const GUARD_RECONNECT_DELAYS_MS = [1200, 3000, 7000];
const GUARD_OPERATION_POLL_INITIAL_MS = 180;
const GUARD_OPERATION_POLL_MAX_MS = 1000;
const GUARD_OPERATION_TIMEOUT_MS = 55000;
const GUARD_MUTATION_TIMEOUT_MS = 25000;
const ONE_GUILD_CACHE_TTL_MS = 45000;
const GUARD_PANEL_SUCCESS_STATUSES = new Set(["published", "disabled", "unchanged"]);
const GUILD_OPTIONS_REFRESH_INTERVAL_MS = 60000;
// サーバー一覧の再確認: BOT招待ページを開いてからこの時間内に画面へ戻ったときだけ自動で再確認する。
const GUILD_LIST_INVITE_RECHECK_WINDOW_MS = 30 * 60 * 1000;
const GUILD_LIST_INVITE_RETURN_GRACE_MS = 1500;
const GUILD_LIST_AUTO_RECHECK_MIN_INTERVAL_MS = 5000;
const HOST_REFRESH_INTERVAL_MS = 5000;
const TRANSIENT_LOADING_DELAY_MS = 280;
const CONNECTION_LOADING_EXIT_MS = 180;
const TURNSTILE_CONFIG_CACHE_MS = 5 * 60 * 1000;
const PLAYLIST_PREVIEW_DURATION_SECONDS = 15;
// The API's preview media tokens expire after 5 minutes; refresh them a little earlier.
const PLAYLIST_PREVIEW_TOKEN_MAX_AGE_MS = 4 * 60 * 1000;
const PLAYLIST_MAX_TRACKS = 100;
const PLAYLIST_MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
const PLAYLIST_AUDIO_FILE_EXTENSIONS = new Set([".aac", ".flac", ".m4a", ".mp3", ".ogg", ".opus", ".wav"]);
const PLAYLIST_AUDIO_FILE_ACCEPT = ".mp3,.wav,.ogg,.m4a,.flac,.aac,.opus";
const TURNSTILE_SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const TURNSTILE_PROOF_STORAGE_KEY = "discat_one_turnstile_proof";
const TURNSTILE_PROOF_SCOPE_STORAGE_KEY = "discat_one_turnstile_proof_scope";
const MASCOT_URL = "./assets/discat-mascot.png";
const GUARD_MASCOT_URL = "./assets/discatGuard-mascot.png";
const ONE_SITE_ICON_URL = "./assets/apple-touch-icon.png";
const GUARD_SITE_ICON_URL = "./assets/guard-site-icon.png";
const DASHBOARD_OG_IMAGE_URL = "https://xero-x.me/Discat-dashboard/assets/og-image.png";
const ONE_OG_IMAGE_URL = DASHBOARD_OG_IMAGE_URL;
const GUARD_OG_IMAGE_URL = DASHBOARD_OG_IMAGE_URL;
const SUPPORT_SERVER_URL = "https://discord.gg/6ZzGvfnhRn";
const TTS_TEXT_LENGTH_DEFAULT = 20;
const TTS_TEXT_LENGTH_MIN = 1;
const TTS_TEXT_LENGTH_MAX = 100;
const TTS_ENGINE_FIXED = "voicevox";
const HOST_CONTROL_ADMIN_DISCORD_USER_ID = "907254481371144243";
const SUPPORT_MESSAGE_MAX_LENGTH = 1900;
const VC_NOTIFICATION_REACTION_EMOJI = "🔔";
const AUDIT_LOG_LIMIT = 100;
const DASHBOARD_ACCESS_SESSION_PREFIX = "discat_dashboard_access_logged";
const AUDIT_ACTION_LABELS = {
  "dashboard.access": "ダッシュボードへのアクセス",
  "dashboard_access": "ダッシュボードへのアクセス",
  "guild_settings.update": "読み上げ設定の保存",
  "guild_features.update": "サーバー機能設定の保存",
  "guard.verification.update": "認証設定の保存",
  "guard.invitation.update": "招待リンク設定の保存",
  "guard.operator_notices.update": "運営からのお知らせ設定の保存",
  "guard.moderation.update": "荒らし対策設定の保存",
  "guard.abuse_registry.submit": "荒らし登録申請",
  "guard.abuse_registry.direct_register": "荒らしユーザー直接登録",
  "guard.abuse_registry.approve": "荒らし登録承認",
  "guard.abuse_registry.reject": "荒らし登録却下",
  "guard.abuse_registry.revoke": "荒らし登録取消",
  "guard.abuse_registry.add_alt": "別アカウント追加",
  "guard.abuse_registry.remove_alt": "別アカウント削除",
  "guard.logging.update": "ログ機能設定の保存",
  "guard.risk.update": "危険度判断設定の保存",
  "guard.bot_check.update": "新規BOT承認設定の保存",
  "guard.security.update": "総合セキュリティ設定の保存",
};
const AUDIT_FIELD_LABELS = {
  external_apps_blocked: "全チャンネルの外部アプリ禁止",
  alert_channel_id: "セキュリティ通知チャンネル",
  preset: "セキュリティプリセット",
  dry_run_until: "お試しモード終了日時",
  anti_nuke: "サーバー破壊対策 (Anti-Nuke)",
  raid_mode: "自動レイド防御",
  phishing: "詐欺URL・危険ファイル防御",
  escalation: "段階的ストライク処罰",
  trust: "常連メンバー自動緩和",
  backup: "構成バックアップ",
  required_approvals: "必要な管理者の同意人数",
  value: "値",
  guild_id: "サーバーID",
  enabled: "有効状態",
  channel_id: "チャンネル",
  button_channel_lock_enabled: "認証ボタンのチャンネル制限",
  button_channel_id: "認証ボタン配置チャンネル",
  log_channel_id: "ログチャンネル",
  log_channel_ids: "ログチャンネル",
  role_id: "ロール",
  duplicate_action: "同じブラウザーでの認証を検知した時の処置",
  restricted_guild_check_enabled: "荒らしサーバー参加チェック",
  dm_warning_enabled: "オーナーDM通知",
  features: "機能",
  events: "イベント",
  action: "処置",
  low_action: "低危険度の処置",
  medium_action: "中危険度の処置",
  high_action: "高危険度の処置",
  critical_action: "重大危険度の処置",
  notify_admins_enabled: "管理者への通知",
  notify_threshold: "通知する危険度",
  excluded_channel_ids: "検知対象外チャンネル",
  target_channel_ids: "対象チャンネル",
  ng_words: "NGワード",
  interval_seconds: "検知間隔",
  threshold: "しきい値",
  tts_enabled: "読み上げ",
  tts_engine: "読み上げエンジン",
  tts_speaker: "声",
  tts_volume: "音量",
  tts_speed: "速度",
  tts_pitch: "ピッチ",
  tts_intonation: "抑揚",
  tts_max_text_length: "読み上げ文字数",
  tts_read_sender: "送信者名読み上げ",
  tts_keep_panel_bottom: "接続パネル下固定",
  voice_join_announce_enabled: "入室読み上げ",
  voice_move_announce_enabled: "移動読み上げ",
  user_dictionary: "ユーザー辞書",
  auto_join_rules: "自動読み上げルール",
  welcome_message: "歓迎メッセージ",
  leave_message: "退出メッセージ",
  message: "メッセージ",
  global_chat_channel_id: "グローバルチャット",
  fortune_channel_id: "おみくじチャンネル",
  lofi_bgm: "Lo-Fi BGM設定",
  sticky_messages: "固定メッセージ",
  vc_notification: "VC通知",
  bump_rank: "Bump/Upランク",
  temporary_voice: "一時VC",
  ticket: "チケット",
  server_rank: "サーバーランク",
};
const AUDIT_VALUE_LABELS = {
  none: "何もしない",
  notify: "通知のみ",
  log: "ログに記録",
  warn: "警告",
  delete: "削除",
  timeout: "タイムアウト",
  kick: "キック",
  ban: "BAN",
};
const AUDIT_IGNORED_FIELDS = new Set(["updated_at", "updated_by", "created_at"]);

const SUPPORT_PRODUCTS = [
  { id: "one", label: "Discat One" },
  { id: "guard", label: "Discat Guard" },
];

const SUPPORT_REQUIREMENTS = [
  { id: "bug", label: "不具合・エラー" },
  { id: "settings", label: "設定の相談" },
  { id: "permissions", label: "権限・導入" },
  { id: "feature_request", label: "機能要望" },
  { id: "report", label: "通報・緊急相談" },
  { id: "other", label: "その他" },
];

const USER_PAGE = {
  id: "user",
  label: "マイページ",
  eyebrow: "マイページ",
  description: "プロフィールとプレイリスト",
  icon: "user",
  view: "user",
};
const USER_PANEL_TABS = [
  { id: "playlist", label: "プレイリスト", icon: "music" },
  { id: "activity", label: "アクティビティ", icon: "activity" },
  { id: "recordings", label: "録音", icon: "radio" },
];
// The API's recording download links expire after 10 minutes; refresh them earlier.
const RECORDING_LINK_MAX_AGE_MS = 8 * 60 * 1000;
const GUARD_ADMIN_TABS = [
  { id: "bot", label: "BOT詳細", icon: "activity" },
  { id: "registry", label: "荒らし登録管理", icon: "alert" },
];
const HOST_ADMIN_TABS = [
  { id: "bot", label: "BOT詳細", icon: "activity" },
  { id: "playlists", label: "ユーザープレイリスト", icon: "music" },
  { id: "logs", label: "操作ログ", icon: "history" },
  { id: "database", label: "データベース", icon: "folder" },
];
const HOST_DATABASE_CATEGORIES = [
  { id: "all", label: "すべて", icon: "folder" },
  { id: "api", label: "API", icon: "server" },
  { id: "settings", label: "設定", icon: "settings" },
  { id: "playlist", label: "プレイリスト", icon: "music" },
  { id: "runtime", label: "ランタイム", icon: "activity" },
  { id: "logs", label: "ログ", icon: "history" },
  { id: "tts", label: "TTS", icon: "volume" },
  { id: "other", label: "その他", icon: "folder" },
];
const SERVER_DEFAULT_PAGE = "welcome-message";
const ACTIVITY_PERIODS = [
  { id: "daily", label: "日", summary: "今日" },
  { id: "weekly", label: "週", summary: "直近7日間" },
  { id: "monthly", label: "月", summary: "直近1か月" },
];
const ACTIVITY_POINT_LIMITS = {
  daily: 1,
  weekly: 7,
  monthly: 32,
};
const RANKING_PERIODS = [
  { id: "daily", label: "日", summary: "今日" },
  { id: "weekly", label: "週", summary: "今週" },
  { id: "monthly", label: "月", summary: "今月" },
  { id: "yearly", label: "年", summary: "今年" },
];
const ACTIVE_RANKING_SOURCES = [
  { id: "text", label: "テキスト", metric: "文字数" },
  { id: "message", label: "メッセージ", metric: "送信数" },
  { id: "vc", label: "VC", metric: "接続時間" },
  { id: "bump", label: "BUMP/UP", metric: "回数とpt" },
];
const DEFAULT_ACTIVE_RANKING_SOURCES = ["message", "text", "vc", "bump"];
const BUMP_RANK_RESET_INTERVALS = [
  { id: "none", label: "リセットしない" },
  { id: "daily", label: "毎日" },
  { id: "weekly", label: "毎週" },
  { id: "monthly", label: "毎月" },
];
const WELCOME_MESSAGE_TOKEN_GROUPS = [
  {
    title: "メンバー",
    tokens: [
      { value: "[user]", description: "参加したメンバーにメンションする" },
      { value: "[userName]", description: "参加したメンバーのユーザー名を表示する（メンションはしません）" },
      { value: "[displayName]", description: "参加したメンバーのサーバー表示名を表示する（メンションはしません）" },
      { value: "[userId]", description: "参加したメンバーのDiscord IDを表示する" },
    ],
  },
  {
    title: "サーバー",
    tokens: [
      { value: "[memberCount]", description: "現在のサーバーメンバー数を表示する" },
      { value: "[server]", description: "このサーバーの名前を表示する" },
      { value: "[serverId]", description: "このサーバーのIDを表示する" },
    ],
  },
  {
    title: "招待",
    tokens: [
      { value: "[inviter]", description: "招待者にメンションする" },
      { value: "[inviterName]", description: "招待者の名前を表示する（メンションはしません）" },
      { value: "[invites]", description: "招待した回数を表示する" },
    ],
  },
];
const WELCOME_MESSAGE_TOKENS = WELCOME_MESSAGE_TOKEN_GROUPS.flatMap((group) => group.tokens);
const TICKET_PANEL_DEFAULT_TITLE = "お問い合わせ・サポート";
const TICKET_PANEL_DEFAULT_DESCRIPTION = "困ったことがある場合は、下のボタンからチケットを作成してください。\nスタッフが順番に対応します。";
const TICKET_CALL_COOLDOWN_MINUTES_DEFAULT = 30;
const ROLE_PANEL_DEFAULT_THEME = "ロールを選択";
const ROLE_PANEL_MAX_OPTIONS = 20;

const SETTINGS_PAGES = [
  {
    id: "welcome-message",
    label: "歓迎メッセージ",
    eyebrow: "参加",
    description: "新規メンバーへの案内",
    help: "メンバー参加時に、指定チャンネルへ歓迎メッセージを送信します。",
    icon: "message",
    view: "features",
  },
  {
    id: "leave-message",
    label: "退出メッセージ",
    eyebrow: "退出",
    description: "退出時のメッセージ",
    help: "メンバー退出時に、指定チャンネルへメッセージを送信します。",
    icon: "message",
    view: "features",
  },
  {
    id: "tts",
    label: "読み上げ設定",
    eyebrow: "読み上げ",
    description: "声と自動読み上げ",
    help: "話者、音量、速度、読み上げ対象チャンネル、ユーザー辞書を設定します。",
    icon: "volume",
    view: "tts",
  },
  {
    id: "global-chat",
    label: "グローバルチャット",
    eyebrow: "チャット",
    description: "共通チャット連携",
    help: "指定チャンネルの投稿を、グローバルチャットを有効にした他サーバーへ中継します。",
    icon: "message",
    view: "features",
  },
  {
    id: "sticky-message",
    label: "固定メッセージ",
    eyebrow: "チャット",
    description: "チャンネルごとの固定文",
    help: "指定チャンネルに案内文を再掲し、重要なメッセージを下部で見つけやすくします。",
    icon: "pin",
    view: "features",
  },
  {
    id: "vc-notification",
    label: "VC通知",
    eyebrow: "通知",
    description: "参加通知とロール",
    help: "案内メッセージにリアクションしたユーザーへ、VC参加時の通知ロールで知らせます。",
    icon: "bell",
    view: "features",
  },
  {
    id: "ticket",
    label: "チケット",
    eyebrow: "サポート",
    description: "問い合わせチャンネルとスタッフ対応",
    help: "カテゴリ、スタッフロール、ログチャンネル、パネル送信先を設定し、ダッシュボードからチケットパネルを送信できます。",
    icon: "ticket",
    view: "features",
  },
  {
    id: "role-panel",
    label: "ロールパネル",
    eyebrow: "ロール",
    description: "リアクションでロールを切り替え",
    help: "絵文字とロールを組み合わせ、パネルのリアクションで付与・解除できるようにします。操作結果はチャンネルに10秒間だけ表示されます。",
    icon: "shield",
    view: "features",
  },
  {
    id: "temporary-vc",
    label: "一時VC",
    eyebrow: "VC",
    description: "登録VCから自動作成",
    help: "登録VCに参加したユーザーを、指定カテゴリに作成した一時VCへ移動します。一時VC内のパネルから名前、人数制限、ロック、削除を操作できます。",
    icon: "radio",
    view: "features",
  },
  {
    id: "server-rank",
    label: "サーバーランク",
    eyebrow: "ランキング",
    description: "アクティブポイントと表示",
    help: "テキスト、メッセージ、VC、BUMP/UPの加算項目、リセット周期、ランキング送信先を設定し、期間別ランキングを確認します。",
    icon: "activity",
    view: "features",
  },
  {
    id: "bump-rank",
    label: "Bump/Upランク",
    eyebrow: "掲示板",
    description: "掲示板通知とランキング",
    help: "DISBOARDの/bumpとディス速の/up成功を検知し、2時間後の再実行通知とBump/Upポイントを管理します。",
    icon: "activity",
    view: "features",
  },
  {
    id: "fortune",
    label: "おみくじ",
    eyebrow: "交流",
    description: "/fortune の利用チャンネル",
    help: "チャンネルを指定すると、/fortune（おみくじ）はそのチャンネルでのみ使えます。未設定ならどのチャンネルでも使えます。",
    icon: "sparkle",
    view: "features",
  },
  {
    id: "lofi-bgm",
    label: "Lo-Fi BGM",
    eyebrow: "通話BGM",
    description: "既定音量・タイマー・プリセット",
    help: "/lofi_bgm の既定音量、スリープタイマー、ポモドーロタイマー、カスタムプリセットを管理します。",
    icon: "music",
    view: "features",
  },
  {
    id: "operator-notices",
    label: "運営からのお知らせ",
    description: "Discatからの更新・メンテナンスのお知らせの受信と通知先を設定します。",
    help: "受信をOFFにすると運営からのお知らせを送信しません。通知先はサーバーのテキストチャンネルから選べます。",
    icon: "bell",
    eyebrow: "NOTICE",
    view: "features",
  },
  {
    id: "audit-log",
    label: "変更ログ",
    eyebrow: "履歴",
    description: "アクセスと設定変更の履歴",
    help: "このサーバーのダッシュボードアクセスと、設定を保存したユーザー・変更内容を確認します。",
    icon: "history",
    view: "audit",
  },
  {
    id: "admin",
    label: "管理者用",
    eyebrow: "BOT管理",
    description: "稼働状況・VC音声・PC操作",
    help: "BOTやAPIの稼働状況、操作ログを確認できます。BOTが接続中のVCの音声も試聴できます。",
    icon: "activity",
    view: "host",
  },
];

const AUTH_ERROR_MESSAGES = {
  discord_denied: "Discordログインがキャンセルされました。",
  missing_code: "Discordログインの応答が不足しています。もう一度ログインしてください。",
  invalid_state: "ログイン確認の有効期限が切れました。もう一度ログインしてください。",
  oauth_failed: "Discordログインに失敗しました。時間をおいて再試行してください。",
  security_failed: "セキュリティ検証の有効期限が切れました。もう一度検証してください。",
};

const PRODUCT_META = {
  one: {
    id: "one",
    label: "Discat One",
    shortLabel: "One",
    subtitle: "管理ダッシュボード",
    iconUrl: MASCOT_URL,
  },
  guard: {
    id: "guard",
    label: "Discat Guard",
    shortLabel: "Guard",
    subtitle: "セキュリティダッシュボード",
    iconUrl: GUARD_MASCOT_URL,
  },
};

const GUARD_FEATURES = [
  {
    id: "verification",
    label: "認証",
    description: "認証ボタン、付与ロール、ブラウザーの重複検知時の処置などを設定します。",
    help: "サーバーごとに認証ボタン、ログチャンネル、付与ロール、ブラウザーの重複検知時の処置、荒らしサーバー参加チェックを設定します。",
    icon: "lock",
  },
  {
    id: "security",
    label: "総合セキュリティ",
    description: "Anti-Nuke、詐欺URL・危険ファイル防御、自動レイド防御、常連保護を一括管理します。",
    help: "プリセット1クリックでおすすめ設定を反映できます。24時間お試しモードを使えば、日常への影響を確認してから本番運用できます。",
    icon: "shield",
  },
  {
    id: "bot-check",
    label: "BOT承認",
    description: "新しいBOTを隔離し、強い権限で退出させたBOTには承認後に再導入リンクを送ります。",
    help: "参加したBOTをGuardが専用ロールで隔離します。管理者DMに承認ボタンが届き、DM失敗時は管理者限定チャンネルにも通知します。強い権限で一時退出させたBOTは同意後の「BOTを再導入」ボタンから再導入できます。",
    icon: "bot",
  },
  {
    id: "invitation",
    label: "招待リンク",
    description: "新しく作成された招待リンクをすぐに無効化し、成功時にサーバーオーナーへ通知します。",
    help: "招待リンクの自動無効化と、無効化成功時のサーバーオーナーへのDM通知を設定します。",
    icon: "link",
  },
  {
    id: "moderation",
    label: "荒らし対策",
    description: "連投、投票、画像・ファイル、外部アプリ、メンション、暴言、NGワードなどの検知と処置を設定します。",
    help: "検知条件の実数値、処置、除外チャンネル、信頼するユーザー・ロール・Bot・Webhook・外部アプリをサーバーごとに設定します。",
    icon: "shield",
  },
  {
    id: "abuse-registry",
    label: "荒らし登録",
    description: "悪質な利用者を報告し、Guard全体で共有する審査状況を確認します。",
    help: "サーバー管理者は報告と異議申し立てができます。Guardオーナーの承認前に全体拒否へ反映されることはありません。",
    icon: "alert",
  },
  {
    id: "risk",
    label: "危険度判断",
    description: "参加メンバーのアカウント年齢・招待元・観測済みの問題行為から危険度を判定します。",
    help: "Guardが観測した情報だけを使い、参加者ごとに0〜100%の危険度を算出します。高危険度の管理者DMと段階的な処置を設定できます。",
    icon: "alert",
  },
  {
    id: "logging",
    label: "ログ機能",
    description: "参加、BAN、招待、ロール、チャンネル、VC状態、メッセージなどのログ送信先を設定します。",
    help: "イベントごとに有効化とログを送るチャンネルを設定します。",
    icon: "activity",
  },
  {
    id: "operator-notices",
    label: "運営からのお知らせ",
    description: "Discatからの更新・メンテナンスのお知らせの受信と通知先を設定します。",
    help: "受信をOFFにすると運営からのお知らせを送信しません。通知先はサーバーのテキストチャンネルから選べます。",
    icon: "bell",
  },
  {
    id: "audit-log",
    label: "変更ログ",
    description: "ダッシュボードへのアクセスとGuard設定の変更履歴を確認します。",
    help: "このサーバーのダッシュボードアクセスと、設定を保存したユーザー・変更内容を確認します。",
    icon: "history",
  },
  {
    id: "admin",
    label: "管理者用",
    description: "Guard BOTの稼働状況と参加サーバーを確認します。",
    help: "Guard BOTが参加しているサーバー一覧を確認し、管理者用の招待リンクを作成します。",
    icon: "bot",
    adminOnly: true,
  },
];

const GUARD_FEATURE_ROWS = [
  ["連投監視", "リンク、招待リンク、連続投稿、絵文字、メンションのペースに応じて処置します。"],
  ["危険度判断", "参加時のアカウント年齢・招待元・観測済みの問題行為から危険度を判定します。"],
  ["NGワード検知", "管理者が追加した語句を含む投稿を検知して処置します。"],
  ["内容保護", "ログに保存する内容は本文を除外し、必要なメタデータだけを扱います。"],
  ["低権限運用", "スラッシュコマンドや通常コマンドを使わない監視専用BOTとして動作します。"],
];

const GUARD_SAMPLE_EVENTS = [
  { event_type: "bot_ready", guild: { name: "System" }, actor: { name: "Discat Guard" }, level: "info" },
  { event_type: "guild_joined", guild: { name: "Sample Guild" }, actor: { name: "Discord" }, level: "success" },
  { event_type: "moderation_detected", guild: { name: "Sample Guild" }, actor: { name: "sample-user" }, level: "warning" },
];

const GUARD_DUPLICATE_ACTIONS = [
  { id: "notify", label: "通知のみ" },
  { id: "review", label: "保留（管理者承認待ち・おすすめ）" },
  { id: "kick", label: "キック" },
  { id: "ban", label: "BAN" },
];

const GUARD_MODERATION_FEATURES = [
  {
    id: "invite_spam",
    label: "招待リンク検知",
    description: "Discordサーバー招待リンクを一定ペース以上で送ったユーザーを検知します。",
  },
  {
    id: "other_links",
    label: "連投リンク検知",
    description: "Discord招待リンク以外のURLを一定ペース以上で送ったユーザーを検知します。",
  },
  {
    id: "spam",
    label: "連続投稿検知",
    description: "短時間に連続投稿したユーザーを検知します。",
  },
  {
    id: "emoji_spam",
    label: "絵文字スパム検知",
    description: "短時間に絵文字を大量投稿したユーザーを検知します。",
  },
  {
    id: "mention_spam",
    label: "連続メンション検知",
    description: "短時間にメンションを連続投稿したユーザーを検知します。",
  },
  {
    id: "poll_spam",
    label: "投票スパム検知",
    description: "短時間に投票を繰り返し作成する荒らしを検知します。",
  },
  {
    id: "automation_spam",
    label: "外部アプリ・Webhook検知",
    description: "許可していないBot、Webhook、外部アプリによる大量投稿や同文連投を検知します。",
  },
  {
    id: "attachment_spam",
    label: "画像・ファイル連投検知",
    description: "短時間に画像やファイルを大量投稿する荒らしを検知します。",
  },
  {
    id: "profanity",
    label: "暴言検知",
    description: "攻撃的な言葉や暴言を検知します。検知しないチャンネルを追加できます。",
  },
  {
    id: "sexual_language",
    label: "下ネタ検知",
    description: "性的な表現や下ネタを検知します。検知しないチャンネルを追加できます。",
  },
  {
    id: "ng_words",
    label: "NGワード検知",
    description: "追加したNGワードを含むメッセージを検知します。",
  },
];

const GUARD_MODERATION_LEVELS = [
  { id: "low", label: "ゆるめ" },
  { id: "medium", label: "標準" },
  { id: "high", label: "厳しめ" },
];

const GUARD_MODERATION_PACE_FEATURE_IDS = new Set(["invite_spam", "other_links", "spam", "emoji_spam", "mention_spam", "poll_spam", "automation_spam", "attachment_spam"]);
const GUARD_MODERATION_TEXT_FILTER_FEATURE_IDS = new Set(["profanity", "sexual_language"]);
const GUARD_MODERATION_NG_WORD_FEATURE_IDS = new Set(["ng_words"]);

const GUARD_MODERATION_ACTIONS = [
  { id: "log", label: "ログのみ" },
  { id: "delete", label: "メッセージ削除" },
  { id: "kick", label: "キック" },
  { id: "ban", label: "BAN" },
];

const GUARD_RISK_ACTIONS = [
  { id: "none", label: "何もしない" },
  { id: "log", label: "ログのみ" },
  { id: "kick", label: "キック" },
  { id: "ban", label: "BAN" },
];

const GUARD_SECURITY_PRESETS = [
  {
    id: "light",
    label: "ライト（日常最優先）",
    description: "誤爆ゼロ重視。破壊対策・詐欺防御・自動レイドを有効化し、常連緩和を広めにします。",
  },
  {
    id: "balanced",
    label: "バランス推奨（おすすめ）",
    description: "ほとんどのサーバー向け。主要防御・段階ストライク・常連自動緩和をバランスよく有効化します。",
  },
  {
    id: "strict",
    label: "厳格（大規模向け）",
    description: "公開・大規模サーバー向け。しきい値を厳しくし、レイド中の新規参加タイムアウトも有効にします。",
  },
];

const GUARD_SECURITY_ANTI_NUKE_ACTIONS = [
  { id: "strip_roles", label: "危険権限ロール剥奪（推奨）" },
  { id: "log", label: "警告ログのみ" },
  { id: "kick", label: "キック" },
  { id: "ban", label: "BAN" },
];

const GUARD_MODERATION_RECOMMENDED_FEATURE_IDS = [
  "invite_spam",
  "other_links",
  "spam",
  "emoji_spam",
  "mention_spam",
  "poll_spam",
  "automation_spam",
  "attachment_spam",
];

const GUARD_MODERATION_DEFAULTS = {
  invite_spam: { enabled: false, level: "medium", action: "delete" },
  other_links: { enabled: false, level: "medium", action: "delete" },
  spam: { enabled: false, level: "medium", action: "delete" },
  emoji_spam: { enabled: false, level: "medium", action: "delete" },
  mention_spam: { enabled: false, level: "medium", action: "delete" },
  poll_spam: { enabled: false, level: "medium", action: "delete" },
  automation_spam: { enabled: false, level: "medium", action: "delete" },
  attachment_spam: { enabled: false, level: "medium", action: "delete" },
  profanity: { enabled: false, level: "medium", action: "delete" },
  sexual_language: { enabled: false, level: "medium", action: "delete" },
  ng_words: { enabled: false, level: "medium", action: "delete", ng_words: [] },
};

const GUARD_MODERATION_TRUST_FIELDS = [
  { id: "trusted_user_ids", label: "信頼するユーザーID", singular: "ユーザー" },
  { id: "trusted_role_ids", label: "信頼するロールID", singular: "ロール" },
  { id: "trusted_bot_ids", label: "信頼するBot ID", singular: "Bot" },
  { id: "trusted_webhook_ids", label: "信頼するWebhook ID", singular: "Webhook" },
  { id: "trusted_application_ids", label: "信頼する外部アプリID", singular: "外部アプリ" },
];

const GUARD_MODERATION_RULE_PREFIXES = {
  invite_spam: ["invite_"],
  other_links: ["link_"],
  spam: ["spam_"],
  emoji_spam: ["emoji_"],
  mention_spam: ["mention_"],
  poll_spam: ["poll_"],
  automation_spam: ["automation_"],
  attachment_spam: ["attachment_"],
};

const GUARD_LOGGING_EVENTS = [
  {
    id: "member_joined",
    label: "メンバー参加",
    description: "サーバーにメンバーが参加した時に送信します。",
    icon: "user",
  },
  {
    id: "member_removed",
    label: "メンバー脱退",
    description: "サーバーからメンバーが脱退した時に送信します。",
    icon: "logout",
  },
  {
    id: "member_banned",
    label: "メンバーBAN",
    description: "メンバーがBANされた時に、対象ユーザー・実行者・理由を送信します。",
    icon: "alert",
  },
  {
    id: "member_unbanned",
    label: "BAN解除",
    description: "メンバーのBANが解除された時に、対象ユーザー・実行者・理由を送信します。",
    icon: "success",
  },
  {
    id: "invite_created",
    label: "招待リンク作成",
    description: "誰かがサーバー招待リンクを作成した時に、作成者・対象チャンネル・期限・使用上限などを送信します。",
    icon: "link",
  },
  {
    id: "invite_deleted",
    label: "招待リンク削除",
    description: "招待リンクが削除された時に、コード・対象チャンネル・実行者候補を送信します。",
    icon: "trash",
  },
  {
    id: "role_added",
    label: "ロール付与",
    description: "メンバーにロールが付与された時に、ユーザー情報・付与ロール・現在のロール数を送信します。",
    icon: "shield",
  },
  {
    id: "role_created",
    label: "ロール作成",
    description: "ロールが作成された時に、ロールID・権限・表示設定を送信します。",
    icon: "shield",
  },
  {
    id: "role_deleted",
    label: "ロール削除",
    description: "ロールが削除された時に、削除前のロール情報と実行者候補を送信します。",
    icon: "trash",
  },
  {
    id: "role_updated",
    label: "ロール更新",
    description: "ロール名、権限、色、表示設定などの変更前後を送信します。",
    icon: "settings",
  },
  {
    id: "channel_created",
    label: "チャンネル作成",
    description: "チャンネルが作成された時に、種類・カテゴリ・位置などを送信します。",
    icon: "folder",
  },
  {
    id: "channel_deleted",
    label: "チャンネル削除",
    description: "チャンネルが削除された時に、削除前の名前・種類・カテゴリなどを送信します。",
    icon: "trash",
  },
  {
    id: "channel_updated",
    label: "チャンネル更新",
    description: "チャンネル名、トピック、低速モードなどの変更前後を送信します。",
    icon: "settings",
  },
  {
    id: "guild_updated",
    label: "サーバー更新",
    description: "サーバー名、所有者、認証レベルなどの変更前後を送信します。",
    icon: "server",
  },
  {
    id: "webhooks_updated",
    label: "Webhook更新",
    description: "チャンネル内のWebhookが作成、削除、更新された可能性がある時に送信します。",
    icon: "link",
  },
  {
    id: "voice_joined",
    label: "VC入室",
    description: "メンバーがボイスチャンネルへ入室した時に送信します。",
    icon: "radio",
  },
  {
    id: "voice_left",
    label: "VC退室",
    description: "メンバーがボイスチャンネルから退室した時に送信します。",
    icon: "radio",
  },
  {
    id: "voice_moved",
    label: "VC移動",
    description: "メンバーが別のボイスチャンネルへ移動した時に送信します。",
    icon: "radio",
  },
  {
    id: "voice_screen_share_changed",
    label: "VC画面共有",
    description: "メンバーが画面共有を開始または終了した時に送信します。",
    icon: "monitor",
  },
  {
    id: "voice_self_mute_changed",
    label: "VCセルフミュート",
    description: "メンバーが自分のマイクミュートを切り替えた時に送信します。",
    icon: "volume",
  },
  {
    id: "voice_server_mute_changed",
    label: "VCサーバーミュート",
    description: "メンバーのサーバーミュートが切り替わった時に送信します。",
    icon: "alert",
  },
  {
    id: "voice_self_deaf_changed",
    label: "VCセルフスピーカーミュート",
    description: "メンバーが自分のスピーカーミュートを切り替えた時に送信します。",
    icon: "volume",
  },
  {
    id: "voice_server_deaf_changed",
    label: "VCサーバースピーカーミュート",
    description: "メンバーのサーバースピーカーミュートが切り替わった時に送信します。",
    icon: "alert",
  },
  {
    id: "voice_video_changed",
    label: "VCカメラ",
    description: "メンバーがカメラを開始または終了した時に送信します。",
    icon: "monitor",
  },
  {
    id: "voice_suppressed_changed",
    label: "VC発言抑制",
    description: "ステージチャンネルで発言抑制が切り替わった時に送信します。",
    icon: "lock",
  },
  {
    id: "voice_request_to_speak_changed",
    label: "VCスピーカー申請",
    description: "ステージチャンネルでスピーカー申請が切り替わった時に送信します。",
    icon: "user",
  },
  {
    id: "message_deleted",
    label: "メッセージ取り消し",
    description: "メッセージが削除された時に送信します。",
    icon: "trash",
  },
  {
    id: "message_edited",
    label: "メッセージ編集",
    description: "メッセージが編集された時に送信します。",
    icon: "message",
  },
];

const GUARD_LOGGING_DEFAULTS = Object.fromEntries(
  GUARD_LOGGING_EVENTS.map((event) => [event.id, { enabled: true, channel_id: "" }]),
);

class ApiError extends Error {
  constructor(status, message, requestId, code = "", payload = undefined) {
    const resolvedCode = String(code || (status ? `HTTP_${status}` : "NETWORK_ERROR"));
    const metadata = [
      `エラーコード: ${resolvedCode}`,
      requestId ? `Request ID: ${requestId}` : "",
    ].filter(Boolean);
    super(metadata.length ? `${message}（${metadata.join(" / ")}）` : message);
    this.status = status;
    this.requestId = requestId;
    this.code = resolvedCode;
    this.userMessage = message;
    this.payload = payload;
  }
}

function createDefaultSupportState() {
  return {
    open: false,
    product: "",
    guildId: "",
    requirement: "",
    requirementOther: "",
    message: "",
    sending: false,
    error: null,
    success: null,
  };
}

function createGuildListState() {
  return {
    loading: false,
    loadingProduct: null,
    error: null,
    partial: false,
    checkedAt: null,
    heldGuildId: null,
    heldGuildName: "",
    heldProduct: null,
    heldReason: null,
    pendingInvite: null,
    notice: null,
    lastAutoCheckAt: 0,
  };
}

function createAuditLogState(requestId = 0) {
  return {
    guildId: "",
    logs: [],
    loading: false,
    error: null,
    loadedAt: null,
    requestId,
  };
}

const state = {
  browserOnline: navigator.onLine,
  activeProduct: readInitialProduct(),
  theme: readInitialTheme(),
  productTransition: null,
  user: null,
  guilds: [],
  guildList: createGuildListState(),
  selectedGuildId: null,
  guildDataGuildId: null,
  guildDataRequestGuildId: null,
  guildListCollapsed: true,
  functionPickerOpen: false,
  settings: null,
  savedSettings: null,
  featureSettings: null,
  savedFeatureSettings: null,
  ttsOptions: null,
  hostStatus: null,
  hostLogs: [],
  hostError: null,
  hostMessage: null,
  hostVoiceNotice: "",
  hostLoading: false,
  hostInFlight: false,
  hostActionRunning: null,
  hostInviteRunning: null,
  hostInviteLinks: {},
  hostLastUpdatedAt: null,
  activeHostAdminTab: "bot",
  activeGuardAdminTab: "bot",
  activeHostDatabaseCategory: "all",
  adminPlaylists: [],
  adminPlaylistsLoading: false,
  adminPlaylistsError: null,
  serviceStatus: {
    loading: true,
    apiOnline: false,
    botOnline: false,
    maintenance: true,
    botStale: true,
    botStatusUpdatedAt: null,
    checkedAt: null,
    error: null,
  },
  serviceStatusInFlight: false,
  playlist: null,
  playlistLoading: false,
  playlistSaving: false,
  playlistError: null,
  playlistMessage: null,
  playlistUrl: "",
  playlistSearchLoading: false,
  playlistSearchResults: [],
  playlistSearchQuery: "",
  playlistDragActive: false,
  playlistImportProgress: null,
  playlistImportId: readStoredPlaylistImportId(),
  userActivity: null,
  userActivityLoading: false,
  userActivityError: null,
  recordings: null,
  recordingsLoading: false,
  recordingsError: null,
  recordingsReceivedAt: 0,
  recordingDeletingId: null,
  activeActivityPeriod: "daily",
  guildRankings: null,
  guildRankingsLoading: false,
  guildRankingsError: null,
  activeRankingPeriod: "daily",
  activeUserPanelTab: "playlist",
  nextSteps: { open: false, showAll: false },
  support: createDefaultSupportState(),
  auditLogs: {
    one: createAuditLogState(),
    guard: createAuditLogState(),
  },
  security: {
    loading: true,
    enabled: false,
    siteKey: "",
    proofToken: readTurnstileProofToken(),
    verified: Boolean(readTurnstileProofToken()),
    verifying: false,
    requestId: 0,
    error: null,
    message: null,
    widgetId: null,
  },
  activePage: "user",
  authChecking: Boolean(getAuthToken()),
  loading: false,
  saving: false,
  ticketPanelPublishing: false,
  rolePanelPublishing: false,
  message: null,
  operationNotice: null,
  guildDataError: null,
  dirtyViews: {
    tts: false,
    features: false,
    guardVerification: false,
    guardInvitation: false,
    guardOperatorNotices: false,
    guardModeration: false,
    guardLogging: false,
    guardRisk: false,
    guardBotCheck: false,
    guardSecurity: false,
  },
  pendingPageId: null,
  pendingOneGuildId: null,
  pendingProductId: null,
  pendingProductPageId: null,
  guard: {
    apiBase: configuredGuardApiBase(),
    apiError: null,
    health: null,
    events: GUARD_SAMPLE_EVENTS,
    loading: true,
    inFlight: false,
    statusInFlight: false,
    statusRequestId: 0,
    statusFailureCount: 0,
    statusLastSuccessAt: null,
    reconnectAttempt: 0,
    reconnectAt: null,
    publicStatus: {
      loading: true,
      online: null,
      checkedAt: null,
      error: null,
    },
    mutationGeneration: 0,
    hasLoadedApiSettings: false,
    nextStepsSettingsComplete: false,
    loadedAt: null,
    activeFeature: "verification",
    auditGuildId: "",
    source: "sample",
    status: normalizeGuardStatus(null),
    verificationSettings: [],
    botCheckSettings: [],
    securitySettings: [],
    settingsReady: {},
    settingsGuildIds: new Set(),
    securityUnsupported: false,
    setupGuildId: "",
    invitationSettings: [],
    operatorNoticesSettings: [],
    moderationSettings: [],
    moderationCatalog: {
      features: [],
      levels: GUARD_MODERATION_LEVELS,
      actions: GUARD_MODERATION_ACTIONS,
      rules: {},
      member_actions_enabled: false,
    },
    loggingSettings: [],
    loggingHealth: [],
    riskSettings: [],
    riskActions: GUARD_RISK_ACTIONS.filter((action) => ["none", "log"].includes(action.id)),
    riskMemberActionsEnabled: false,
    verificationOptions: null,
    verificationOptionsError: null,
    verificationRecords: [],
    verificationSaving: false,
    invitationSaving: false,
    operatorNoticesSaving: false,
    moderationSaving: false,
    loggingSaving: false,
    riskSaving: false,
    botCheckSaving: false,
    securitySaving: false,
    verificationMessage: null,
    invitationMessage: null,
    operatorNoticesMessage: null,
    verificationError: null,
    invitationError: null,
    operatorNoticesError: null,
    moderationMessage: null,
    moderationError: null,
    abuseRegistry: {
      loaded: false,
      loading: false,
      saving: false,
      cases: [],
      appeals: [],
      stats: {},
      is_owner: false,
      actor_user_id: "",
      reason_codes: [],
      auto_link_verified_devices_enabled: false,
      error: null,
      message: null,
    },
    loggingMessage: null,
    loggingError: null,
    riskMessage: null,
    riskError: null,
    botCheckMessage: null,
    botCheckError: null,
    securityMessage: null,
    securityError: null,
    adminMessage: null,
    adminError: null,
    adminInviteRunning: null,
    adminInviteLinks: {},
    savedVerificationForm: null,
    savedInvitationForm: null,
    savedOperatorNoticesForm: null,
    savedModerationForm: null,
    savedLoggingForm: null,
    savedRiskForm: null,
    savedBotCheckForm: null,
    savedSecurityForm: null,
    pendingFeatureId: null,
    pendingFeatureGuildId: null,
    pendingGuildId: null,
    verificationForm: {
      guild_id: "",
      enabled: true,
      button_channel_lock_enabled: true,
      button_channel_id: "",
      log_channel_id: "",
      role_id: "",
      duplicate_action: "notify",
      restricted_guild_check_enabled: true,
    },
    botCheckForm: { guild_id: "", enabled: false, required_approvals: 1 },
    securityForm: defaultGuardSecurityForm(""),
    operatorNoticesForm: { guild_id: "", enabled: true, channel_id: null },
    invitationForm: {
      guild_id: "",
      enabled: false,
      dm_warning_enabled: true,
    },
    moderationForm: {
      guild_id: "",
      external_apps_blocked: false,
      features: {},
      trusted_user_ids: [],
      trusted_role_ids: [],
      trusted_bot_ids: [],
      trusted_webhook_ids: [],
      trusted_application_ids: [],
    },
    loggingForm: {
      guild_id: "",
      events: {},
    },
    riskForm: {
      guild_id: "",
      enabled: false,
      low_action: "none",
      medium_action: "log",
      high_action: "log",
      critical_action: "log",
      notify_admins_enabled: true,
      notify_threshold: 80,
    },
  },
  requestIds: {
    account: 0,
    guildData: 0,
    save: 0,
    host: 0,
    adminPlaylists: 0,
    serviceStatus: 0,
    playlist: 0,
    playlistImport: 0,
    activity: 0,
    recordings: 0,
    rankings: 0,
    guard: 0,
    guardSession: 0,
    guardPublicStatus: 0,
    guildOptions: 0,
    guildList: 0,
    ticketPanel: 0,
    rolePanel: 0,
  },
};

let playlistImportAbortController = null;
let playlistImportRecoveryTimerId = null;

const root = document.getElementById("root");
const turnstileCompactMediaQuery = window.matchMedia("(max-width: 380px)");
let hostRefreshTimerId = null;
let hostVoiceSession = null;
let serviceStatusRefreshTimerId = null;
let guardStatusRefreshTimerId = null;
let guildOptionsRefreshTimerId = null;
let guildOptionsRefreshInFlight = false;
let guildOptionsRenderPending = false;
let guardDataLoadPromise = null;
let guardDataRetryTimerId = null;
let productTransitionTimerId = null;
const STATUS_TOAST_AUTO_DISMISS_MS = 4500;
let statusToastAutoDismissTimerId = null;
let lastAutoDismissToastSignature = "";
let renderedToastSignatures = new Set();
let renderedUnsavedBarVisible = false;
let lastDocumentMetaKey = "";
const oneGuildDataCache = new Map();
const oneGuildMutationSeq = new Map();
let oneGuildSessionEpoch = 0;
const dashboardAccessRequests = new Map();
const dashboardAccessLoggedInMemory = new Set();
let turnstileScriptPromise = null;
let turnstileConfigPromise = null;
let turnstileConfigLoadedAt = 0;
let playlistAnimationFrameId = null;
let lastPlaylistPointerToggleTrackId = "";
let lastPlaylistPointerToggleAt = 0;
let renderDeferredForActiveControl = false;
let renderDeferredForActiveControlImmediate = false;
let deferredRenderFlushTimerId = null;
let renderDeferredForAudio = false;
let deferredAudioRenderFlushTimerId = null;
const delayedLoadingUi = new Map();
const connectionLoadingUi = {
  key: null,
  product: "one",
  reason: "status",
  phase: "hidden",
  delayTimerId: null,
  exitTimerId: null,
};
root.addEventListener("pointerdown", handlePointerDown);
root.addEventListener("pointerdown", handleDeferredRenderPointerDown, true);
root.addEventListener("pointerenter", handlePlaylistWarmPointer, true);
root.addEventListener("click", handleClick);
root.addEventListener("auxclick", handleAuxClick);
root.addEventListener("change", handleChange);
root.addEventListener("input", handleInput);
root.addEventListener("focusin", handleFocusIn);
root.addEventListener("submit", handleSubmit);
root.addEventListener("dragover", handleDragOver);
root.addEventListener("dragleave", handleDragLeave);
root.addEventListener("drop", handleDrop);
root.addEventListener("focusout", handleDeferredRenderFocusOut);
["play", "playing", "pause", "ended", "timeupdate", "seeking", "seeked", "loadedmetadata", "durationchange", "canplay"].forEach((eventName) => {
  root.addEventListener(eventName, handlePlaylistAudioEvent, true);
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    cancelGuardReconnect();
    return;
  }
  maybeRecheckGuildListAfterInvite();
  if (state.activeProduct === "guard") {
    if (state.user && getAuthToken()) {
      void ensureGuardDashboardReady({ reason: "visibility" });
    } else {
      void loadGuardPublicStatus({ silent: true });
    }
    return;
  }
  void loadServiceStatus({ silent: true });
  void refreshSelectedGuildOptions({ silent: true });
  if (shouldAutoRefreshHost()) {
    void loadHostData({ silent: true, keepMessage: true });
  }
});
window.addEventListener("storage", handleAuthTokenStorageChange);
window.addEventListener("focus", maybeRecheckGuildListAfterInvite);
window.addEventListener("online", handleBrowserOnline);
window.addEventListener("offline", handleBrowserOffline);
window.addEventListener("beforeunload", handleBeforeUnload);
window.addEventListener("pagehide", () => {
  if (hostVoiceSession) stopHostVoice("ページを離れたため、VCの音声を停止しました。");
});
document.addEventListener("keydown", handleKeydown);
document.addEventListener("pointerdown", handleDocumentPointerDown, true);
turnstileCompactMediaQuery.addEventListener("change", handleTurnstileViewportChange);
window.addEventListener("resize", handleComboBoxViewportChange, { passive: true });
window.addEventListener("scroll", handleComboBoxViewportChange, { capture: true, passive: true });
window.visualViewport?.addEventListener("resize", handleComboBoxViewportChange, { passive: true });
window.visualViewport?.addEventListener("scroll", handleComboBoxViewportChange, { passive: true });

async function boot() {
  const params = new URLSearchParams(window.location.search);
  const fragmentParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const authError = params.get("auth_error");
  const sessionToken = fragmentParams.get("session_token") ?? params.get("session_token");
  const product = normalizeProductId(params.get("product"));
  const dashboardVersion = params.get("dashboardVersion");

  if (sessionToken) {
    const authTokenStored = setAuthToken(sessionToken);
    state.authChecking = authTokenStored;
    if (!authTokenStored) {
      state.message =
        "認証情報をブラウザに保存できませんでした。Cookieまたはサイトデータの保存を許可して、もう一度ログインしてください。";
    }
    params.delete("session_token");
    fragmentParams.delete("session_token");
  }
  if (authError) {
    state.authChecking = false;
    state.message = AUTH_ERROR_MESSAGES[authError] ?? "Discordログインに失敗しました。";
    if (authError === "security_failed") {
      clearTurnstileProofToken();
      state.security.proofToken = "";
      state.security.verified = false;
    }
    params.delete("auth_error");
  }
  if (product) {
    state.activeProduct = product;
    writeProductPreference(product);
    params.delete("product");
  }
  if (dashboardVersion) {
    params.delete("dashboardVersion");
  }
  if (authError || sessionToken || product || dashboardVersion) {
    const query = params.toString();
    const fragment = fragmentParams.toString();
    window.history.replaceState(
      {},
      "",
      `${window.location.pathname}${query ? `?${query}` : ""}${fragment ? `#${fragment}` : ""}`,
    );
  }
  if (!authError) {
    state.authChecking = Boolean(getAuthToken());
  }

  render();
  updateDocumentForProduct();
  if (state.activeProduct === "guard") {
    await loadGuardDashboardData();
    return;
  }
  await loadOneDashboardData();
  if (state.user && state.playlistImportId) {
    void restoreStoredPlaylistImport();
  }
}

function normalizeProductId(value) {
  const id = String(value ?? "").trim().toLowerCase();
  return PRODUCT_META[id] ? id : null;
}

function readInitialProduct() {
  const params = new URLSearchParams(window.location.search);
  let storedProduct = null;
  try {
    storedProduct = localStorage.getItem(PRODUCT_STORAGE_KEY);
  } catch {
    storedProduct = null;
  }
  return normalizeProductId(params.get("product")) ?? normalizeProductId(storedProduct) ?? "one";
}

function configuredOneApiBase() {
  const params = new URLSearchParams(window.location.search);
  const paramApiBase = cleanGuardApiBase(params.get("oneApiBase"));
  if (paramApiBase && isAllowedOneApiBase(paramApiBase)) {
    return paramApiBase;
  }

  let storedApiBase = null;
  try {
    storedApiBase = localStorage.getItem(ONE_API_BASE_STORAGE_KEY);
  } catch {
    storedApiBase = null;
  }

  const cleanStoredApiBase = cleanGuardApiBase(storedApiBase);
  if (cleanStoredApiBase && isAllowedOneApiBase(cleanStoredApiBase)) {
    return cleanStoredApiBase;
  }
  if (cleanStoredApiBase) {
    try {
      localStorage.removeItem(ONE_API_BASE_STORAGE_KEY);
    } catch {
      // Ignore storage errors in restricted browser contexts.
    }
  }
  return defaultOneApiBase();
}

function isLocalDashboardOrigin() {
  return ["127.0.0.1", "localhost", "::1"].includes(window.location.hostname);
}

function defaultOneApiBase() {
  return isLocalDashboardOrigin() ? LOCAL_ONE_API_BASE_URL : PUBLIC_API_BASE_URL;
}

function isWrongPublicOneApiBase(value) {
  return !isAllowedOneApiBase(value);
}

function configuredGuardApiBase() {
  const params = new URLSearchParams(window.location.search);
  let storedApiBase = null;
  try {
    storedApiBase = localStorage.getItem(GUARD_API_BASE_STORAGE_KEY);
  } catch {
    storedApiBase = null;
  }
  const configuredApiBase =
    cleanGuardApiBase(params.get("guardApiBase")) ??
    cleanGuardApiBase(params.get("apiBase")) ??
    cleanGuardApiBase(storedApiBase);
  if (configuredApiBase && isAllowedGuardApiBase(configuredApiBase)) {
    return configuredApiBase;
  }
  return defaultGuardApiBase();
}

function defaultGuardApiBase() {
  return isLocalDashboardOrigin() ? GUARD_DEFAULT_API_BASE_URL : GUARD_PUBLIC_API_BASE_URL;
}

function isWrongPublicGuardApiBase(value) {
  return !isAllowedGuardApiBase(value);
}

function isAllowedOneApiBase(value) {
  return isAllowedApiBase(value, PUBLIC_API_BASE_URL);
}

function isAllowedGuardApiBase(value) {
  return isAllowedApiBase(value, GUARD_PUBLIC_API_BASE_URL);
}

function isAllowedApiBase(value, publicBase) {
  const cleaned = cleanGuardApiBase(value);
  if (!cleaned) {
    return false;
  }
  try {
    const url = new URL(cleaned);
    if (url.username || url.password) {
      return false;
    }
    if (isLocalDashboardOrigin()) {
      return isLoopbackHostname(url.hostname);
    }
    return cleaned === cleanGuardApiBase(publicBase);
  } catch {
    return false;
  }
}

function isLoopbackHostname(hostname) {
  return ["127.0.0.1", "localhost", "::1", "[::1]"].includes(String(hostname ?? "").toLowerCase());
}

function cleanGuardApiBase(value) {
  const raw = String(value ?? "").trim();
  if (!raw) {
    return null;
  }
  try {
    const url = new URL(raw);
    if (!["http:", "https:"].includes(url.protocol)) {
      return null;
    }
    url.pathname = url.pathname.replace(/\/+$/, "");
    url.search = "";
    url.hash = "";
    return url.toString().replace(/\/$/, "");
  } catch {
    return null;
  }
}

function validateGuardApiBase(value) {
  const raw = String(value ?? "").trim();
  if (!raw) {
    return "";
  }
  let url;
  try {
    url = new URL(raw);
  } catch {
    return "Guard API URLは http:// または https:// から始まるURLを入力してください。";
  }
  if (!["http:", "https:"].includes(url.protocol)) {
    return "Guard API URLは http:// または https:// から始まるURLを入力してください。";
  }
  if (window.location.protocol === "https:" && url.protocol !== "https:" && !isLocalDashboardOrigin()) {
    return "GitHub PagesなどHTTPSのダッシュボードでは、https:// から始まるGuard API URLを指定してください。";
  }
  if (!isAllowedGuardApiBase(url.toString())) {
    return isLocalDashboardOrigin()
      ? "ローカルダッシュボードではlocalhostまたはループバックのGuard APIだけを指定できます。"
      : "公開ダッシュボードでは公式のGuard API URLだけを使用できます。";
  }
  return "";
}

function writeProductPreference(productId) {
  try {
    localStorage.setItem(PRODUCT_STORAGE_KEY, productId);
  } catch {
    // Ignore storage errors in restricted browser contexts.
  }
}

async function activateProductPage(productId, options = {}) {
  const nextProduct = normalizeProductId(productId);
  if (!nextProduct) {
    return;
  }
  const nextPageId = nextProduct === "one" ? normalizeOnePageId(options.pageId) : null;
  if (state.activeProduct === nextProduct) {
    if (nextPageId && nextPageId !== state.activePage) {
      requestPageChange(nextPageId);
      return;
    }
    clearPendingNavigation();
    render();
    return;
  }
  if (hasUnsavedChanges()) {
    clearPendingNavigation();
    state.pendingProductId = nextProduct;
    state.pendingProductPageId = nextPageId;
    render();
    return;
  }
  const previousProduct = state.activeProduct;
  state.activeProduct = nextProduct;
  if (typeof clearTransientNotices === "function") {
    clearTransientNotices({ preserveOperationNotice: Boolean(options.preserveNotice) });
  }
  // 別製品向けに走っていた一覧の再確認結果や保留表示は持ち越さない。
  cancelGuildListRefresh();
  clearGuildListProductState();
  if (nextPageId) {
    state.activePage = nextPageId;
  }
  writeProductPreference(nextProduct);
  if (!state.user) {
    state.security.requestId += 1;
    clearTurnstileProofToken();
    state.security.proofToken = "";
    state.security.verified = false;
    state.security.verifying = false;
    state.security.message = null;
    state.security.widgetId = null;
  }
  stopOneAutoRefresh();
  stopGuardAutoRefresh();
  if (previousProduct === "guard") {
    cancelGuardReconnect({ resetAttempts: true });
  }
  if (nextProduct === "guard") {
    state.security.loading = true;
    state.security.error = null;
  }
  renderProductTransition(previousProduct, nextProduct);

  if (nextProduct === "guard") {
    await loadGuardDashboardData();
    return;
  }

  await loadOneDashboardData();
}

function normalizeOnePageId(pageId) {
  if (!pageId) {
    return null;
  }
  if (pageId === USER_PAGE.id) {
    return USER_PAGE.id;
  }
  const pages = visibleSettingsPages();
  return pages.find((page) => page.id === pageId)?.id ?? defaultServerPageId();
}

function renderProductTransition(fromProduct, toProduct) {
  if (productTransitionTimerId) {
    window.clearTimeout(productTransitionTimerId);
    productTransitionTimerId = null;
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gpuSceneActive = document.documentElement.dataset.starfield === "active";
  if (!prefersReducedMotion && !gpuSceneActive && typeof document.startViewTransition === "function") {
    state.productTransition = { from: fromProduct, to: toProduct, rendered: true };
    const transition = document.startViewTransition(() => render());
    transition.finished
      .catch(() => undefined)
      .finally(() => {
        if (state.productTransition?.from === fromProduct && state.productTransition?.to === toProduct) {
          state.productTransition = null;
        }
      });
    return;
  }

  state.productTransition = { from: fromProduct, to: toProduct, rendered: false };
  render();
  productTransitionTimerId = window.setTimeout(() => {
    productTransitionTimerId = null;
    if (state.productTransition?.from === fromProduct && state.productTransition?.to === toProduct) {
      state.productTransition = null;
    }
  }, 520);
}

async function loadOneDashboardData() {
  const token = getAuthToken();
  if (token) {
    state.security.loading = false;
    if (!state.user) {
      await Promise.all([
        loadServiceStatus({ silent: true, hydrate: false }),
        loadAccount(),
      ]);
      if (!state.user || !getAuthToken()) {
        await loadTurnstileConfig({ silent: true, renderAfter: false });
        render();
        return;
      }
    } else {
      // Already authenticated (e.g. Guard -> One switch): refresh status concurrently
      // instead of blocking guild/playlist/audit loads behind /host/public-status.
      void loadServiceStatus({ silent: true, hydrate: false });
    }
    if (state.selectedGuildId) {
      void ensureDashboardAccessLogged("one", state.selectedGuildId);
    }
    if (state.selectedGuildId && activeSettingsView() === "audit") {
      await loadAuditLogs("one", state.selectedGuildId);
    } else if (
      state.selectedGuildId &&
      ["tts", "features"].includes(activeSettingsView()) &&
      (guildDataForActiveViewMissing() || guildRankingsForActiveViewMissing())
    ) {
      await loadGuildData(state.selectedGuildId);
    } else if (state.user && activeSettingsView() === "user") {
      // Back on My Page (for example from Guard): refresh activity, and refresh
      // playlist only when preview tokens are absent or getting stale.
      const playlistAgeMs = state.playlist?.received_at ? Date.now() - state.playlist.received_at : Infinity;
      if (!state.playlist || playlistAgeMs > PLAYLIST_PREVIEW_TOKEN_MAX_AGE_MS * 0.65) {
        void loadPlaylist({ silent: true });
      }
      void loadUserActivity({ silent: true });
      if (state.activeUserPanelTab === "recordings") {
        void loadRecordings({ silent: true });
      }
    }
    render();
    return;
  }

  await Promise.all([
    loadServiceStatus({ silent: true, hydrate: false }),
    loadTurnstileConfig({ silent: true, renderAfter: false }),
  ]);
  render();
}

async function loadGuardDashboardData() {
  const token = getAuthToken();
  if (!token) {
    resetGuardAuthenticatedState();
    await Promise.all([
      loadTurnstileConfig({ silent: true, renderAfter: false }),
      loadGuardPublicStatus({ silent: true, renderAfter: false }),
    ]);
    render();
    return;
  }

  state.security.loading = false;
  if (!state.user) {
    await loadGuardAccountContext({ silent: true, renderAfter: false });
  }
  if (!state.user || !getAuthToken()) {
    await loadTurnstileConfig({ silent: true, renderAfter: false });
    render();
    return;
  }

  if (state.guard.loadedAt && state.guard.source === "api" && state.guard.hasLoadedApiSettings) {
    syncGuardAuditGuildId();
    const guildId = selectedAuditGuildId("guard");
    if (guildId) {
      void ensureDashboardAccessLogged("guard", guildId);
    }
    if (["abuse-registry", "admin"].includes(activeGuardFeature().id)) {
      await loadGuardAbuseRegistry();
    } else if (activeGuardFeature().id === "audit-log" && guildId) {
      await loadAuditLogs("guard", guildId);
    } else {
      render();
    }
    void loadGuardStatus({ silent: true });
    return;
  }

  render();
  await ensureGuardDashboardReady({ reason: "initial", silent: true, renderAfter: false });
  syncGuardAuditGuildId();
  const guildId = selectedAuditGuildId("guard");
  if (guildId) {
    void ensureDashboardAccessLogged("guard", guildId);
  }
  if (["abuse-registry", "admin"].includes(activeGuardFeature().id)) {
    await loadGuardAbuseRegistry();
  } else if (activeGuardFeature().id === "audit-log" && guildId) {
    await loadAuditLogs("guard", guildId);
  } else {
    render();
  }
}

function stopOneAutoRefresh() {
  if (serviceStatusRefreshTimerId) {
    window.clearInterval(serviceStatusRefreshTimerId);
    serviceStatusRefreshTimerId = null;
  }
  if (hostRefreshTimerId) {
    window.clearInterval(hostRefreshTimerId);
    hostRefreshTimerId = null;
  }
  if (guildOptionsRefreshTimerId) {
    window.clearInterval(guildOptionsRefreshTimerId);
    guildOptionsRefreshTimerId = null;
  }
}

function stopGuardAutoRefresh() {
  if (guardStatusRefreshTimerId) {
    window.clearInterval(guardStatusRefreshTimerId);
    guardStatusRefreshTimerId = null;
  }
}

function dashboardAuthPresentationState() {
  const hasToken = Boolean(getAuthToken());
  if (state.user && hasToken) {
    return "authenticated";
  }
  if (hasToken && authCheckingActive()) {
    return "pending";
  }
  return "guest";
}

function syncDocumentAuthPresentation(authState = dashboardAuthPresentationState()) {
  document.documentElement.dataset.dashboardAuth = authState;
  document.body.classList.toggle("body--guest", authState === "guest");
}

function updateDocumentForProduct(authState = dashboardAuthPresentationState()) {
  const product = PRODUCT_META[state.activeProduct] ?? PRODUCT_META.one;
  const isGuard = product.id === "guard";
  const isLight = state.theme === "light";
  const metaKey = `${product.id}:${isLight ? "light" : "dark"}`;
  if (metaKey !== lastDocumentMetaKey) {
    lastDocumentMetaKey = metaKey;
    const description = isGuard
      ? "認証、監査ログ、ブラウザーの重複検知を管理するDiscat Guardセキュリティダッシュボード"
      : "Discat Botの導入、設定、読み上げを管理するDiscat Oneダッシュボード";
    const ogImage = isGuard ? GUARD_OG_IMAGE_URL : ONE_OG_IMAGE_URL;
    const shareUrl = isGuard ? `${PUBLIC_DASHBOARD_URL}guard/` : `${PUBLIC_DASHBOARD_URL}one/`;
    document.title = `${product.label} Dashboard`;
    setMetaContent("description", description);
    setMetaContent(
      "theme-color",
      isLight ? (isGuard ? "#eef6ff" : "#f8f3ff") : (isGuard ? "#0d1a35" : "#191640"),
    );
    setMetaContent("color-scheme", isLight ? "light" : "dark");
    setMetaContent("og:site_name", product.label, "property");
    setMetaContent("og:title", `${product.label} Dashboard`, "property");
    setMetaContent("og:description", description, "property");
    setMetaContent("og:url", shareUrl, "property");
    setMetaContent("og:image", ogImage, "property");
    setMetaContent("og:image:url", ogImage, "property");
    setMetaContent("og:image:secure_url", ogImage, "property");
    setMetaContent("og:image:alt", `${product.label} Dashboard`, "property");
    setMetaContent("twitter:title", `${product.label} Dashboard`);
    setMetaContent("twitter:description", description);
    setMetaContent("twitter:image", ogImage);
    setMetaContent("twitter:image:src", ogImage);
    setSiteIcon(isGuard ? GUARD_SITE_ICON_URL : ONE_SITE_ICON_URL);
    if (document.documentElement.dataset.dashboardProduct !== product.id) {
      document.documentElement.dataset.dashboardProduct = product.id;
    }
    const nextTheme = isLight ? "light" : "dark";
    if (document.documentElement.dataset.dashboardTheme !== nextTheme) {
      document.documentElement.dataset.dashboardTheme = nextTheme;
    }
    document.body.classList.toggle("body--guard", isGuard);
    document.body.classList.toggle("body--light", isLight);
  }
  syncDocumentAuthPresentation(authState);
}

function setMetaContent(name, content, attr = "name") {
  const selector = `meta[${attr}="${name}"]`;
  const node = document.querySelector(selector);
  if (node) {
    node.setAttribute("content", content);
  }
}

function setSiteIcon(href) {
  document.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"]').forEach((link) => {
    link.setAttribute("href", href);
  });
}

function readStoredPlaylistImportId() {
  try {
    const value = String(window.localStorage.getItem(PLAYLIST_IMPORT_STORAGE_KEY) ?? "").trim();
    return /^[0-9a-f]{32}$/.test(value) ? value : null;
  } catch {
    return null;
  }
}

function rememberPlaylistImportId(value) {
  const importId = String(value ?? "").trim();
  if (!/^[0-9a-f]{32}$/.test(importId)) {
    return null;
  }
  state.playlistImportId = importId;
  try {
    window.localStorage.setItem(PLAYLIST_IMPORT_STORAGE_KEY, importId);
  } catch {}
  return importId;
}

function clearPlaylistImportId(expectedId = "") {
  const storedId = readStoredPlaylistImportId();
  if (expectedId && storedId && storedId !== expectedId) {
    return;
  }
  state.playlistImportId = null;
  try {
    window.localStorage.removeItem(PLAYLIST_IMPORT_STORAGE_KEY);
  } catch {}
}

function getAuthToken() {
  const storedToken = readLocalStorageToken();
  if (storedToken) {
    return storedToken;
  }
  const cookieToken = readCookie(AUTH_TOKEN_COOKIE_NAME);
  if (cookieToken && writeLocalStorageToken(cookieToken)) {
    deleteCookie(AUTH_TOKEN_COOKIE_NAME);
  }
  return cookieToken;
}

function setAuthToken(token) {
  const normalizedToken = String(token ?? "").trim();
  if (!normalizedToken) {
    return false;
  }
  if (writeLocalStorageToken(normalizedToken)) {
    deleteCookie(AUTH_TOKEN_COOKIE_NAME);
    return true;
  }
  return writeCookie(AUTH_TOKEN_COOKIE_NAME, normalizedToken, AUTH_COOKIE_MAX_AGE_SECONDS);
}

function clearAuthToken() {
  removeLocalStorageToken();
  deleteCookie(AUTH_TOKEN_COOKIE_NAME);
}

function handleAuthTokenStorageChange(event) {
  if (event.key !== AUTH_TOKEN_STORAGE_KEY && event.key !== null) {
    return;
  }
  clearTurnstileProofToken();
  resetSessionState();
  if (getAuthToken()) {
    state.authChecking = true;
    render();
    void loadActiveProductDashboardData();
  }
}

function loadActiveProductDashboardData() {
  return state.activeProduct === "guard" ? loadGuardDashboardData() : loadOneDashboardData();
}

function handleBrowserOnline() {
  state.browserOnline = true;
  if (state.activeProduct === "guard") {
    if (state.user && getAuthToken()) {
      void retryGuardConnection({ manual: false });
    } else {
      void loadGuardPublicStatus();
    }
  } else {
    void loadServiceStatus({ silent: false });
  }
  render();
}

function handleBrowserOffline() {
  state.browserOnline = false;
  if (hostVoiceSession) stopHostVoice("ネットワークが切断されたため、VCの音声を停止しました。");
  cancelGuardReconnect();
  render();
}

function handleBeforeUnload(event) {
  if (!hasUnsavedChanges()) {
    return;
  }
  event.preventDefault();
  event.returnValue = "";
}

function readLocalStorageToken() {
  try {
    return window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeLocalStorageToken(token) {
  try {
    window.localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
    return window.localStorage.getItem(AUTH_TOKEN_STORAGE_KEY) === token;
  } catch {
    return false;
  }
}

function removeLocalStorageToken() {
  try {
    window.localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage failures; the cookie cleanup still runs.
  }
}

function readTurnstileProofToken() {
  try {
    const token = window.sessionStorage.getItem(TURNSTILE_PROOF_STORAGE_KEY) ?? "";
    const scope = window.sessionStorage.getItem(TURNSTILE_PROOF_SCOPE_STORAGE_KEY) ?? "";
    const expectedScope = dashboardRedirectUrlForProduct(readInitialProduct()).href;
    if (!token || scope !== expectedScope) {
      window.sessionStorage.removeItem(TURNSTILE_PROOF_STORAGE_KEY);
      window.sessionStorage.removeItem(TURNSTILE_PROOF_SCOPE_STORAGE_KEY);
      return "";
    }
    return token;
  } catch {
    return "";
  }
}

function writeTurnstileProofToken(token, scope = dashboardRedirectUrl().href) {
  try {
    window.sessionStorage.setItem(TURNSTILE_PROOF_STORAGE_KEY, token);
    window.sessionStorage.setItem(TURNSTILE_PROOF_SCOPE_STORAGE_KEY, scope);
  } catch {
    // The proof token only improves continuity across reloads.
  }
}

function clearTurnstileProofToken() {
  try {
    window.sessionStorage.removeItem(TURNSTILE_PROOF_STORAGE_KEY);
    window.sessionStorage.removeItem(TURNSTILE_PROOF_SCOPE_STORAGE_KEY);
  } catch {
    // Ignore storage failures.
  }
}

function readCookie(name) {
  const prefix = `${encodeURIComponent(name)}=`;
  return (
    document.cookie
      .split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith(prefix))
      ?.slice(prefix.length) ?? null
  );
}

function writeCookie(name, value, maxAgeSeconds) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  try {
    document.cookie = `${encodeURIComponent(name)}=${value}; Max-Age=${maxAgeSeconds}; Path=${cookiePath()}; SameSite=Lax${secure}`;
    return readCookie(name) === value;
  } catch {
    return false;
  }
}

function deleteCookie(name) {
  const encodedName = encodeURIComponent(name);
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  try {
    for (const path of new Set([cookiePath(), "/"])) {
      document.cookie = `${encodedName}=; Max-Age=0; Path=${path}; SameSite=Lax${secure}`;
    }
  } catch {
    // Ignore cleanup failures in restricted browser contexts.
  }
}

function cookiePath() {
  const path = window.location.pathname || "/";
  if (path.endsWith("/")) {
    return path;
  }
  const slashIndex = path.lastIndexOf("/");
  return slashIndex >= 0 ? path.slice(0, slashIndex + 1) || "/" : "/";
}

function waitForRetry(delayMs, signal) {
  if (signal?.aborted) return Promise.reject(new DOMException("Aborted", "AbortError"));
  if (delayMs <= 0) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    const timer = window.setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, delayMs);
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

function requestMethod(init = {}) {
  return String(init.method ?? "GET").toUpperCase();
}

async function fetchWithResilience(url, init = {}, options = {}) {
  const readOnly = ["GET", "HEAD"].includes(requestMethod(init));
  const retryDelays = readOnly && options.readRetries !== false ? API_READ_RETRY_DELAYS_MS : [0];
  const timeoutMs = options.timeoutMs ?? REQUEST_TIMEOUT_MS;
  let lastError = null;
  let serverDelayMs = 0;

  for (let attempt = 0; attempt < retryDelays.length; attempt += 1) {
    try {
      await waitForRetry(Math.max(retryDelays[attempt], serverDelayMs), init.signal);
    } catch {
      throw new ApiError(0, "リクエストを中止しました。", undefined, "REQUEST_ABORTED");
    }
    if (!navigator.onLine) {
      throw new ApiError(
        0,
        "インターネット接続がオフラインです。接続が戻ると自動で再確認します。",
        undefined,
        "BROWSER_OFFLINE",
      );
    }
    const controller = new AbortController();
    const externalSignal = init.signal;
    const handleExternalAbort = () => controller.abort();
    if (externalSignal?.aborted) {
      controller.abort();
    } else {
      externalSignal?.addEventListener("abort", handleExternalAbort, { once: true });
    }
    const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, {
        ...init,
        signal: controller.signal,
      });
      const retryAfter = response.headers.get("retry-after");
      const seconds = retryAfter === null ? 0 : Number(retryAfter);
      const retryMs = Number.isFinite(seconds) ? seconds * 1000 : Date.parse(retryAfter) - Date.now();
      serverDelayMs = Number.isFinite(retryMs) ? Math.max(0, retryMs) : 0;
      if (readOnly && [429, 502, 503, 504].includes(response.status)
          && serverDelayMs <= timeoutMs && attempt < retryDelays.length - 1) {
        await response.body?.cancel();
        continue;
      }
      return await bufferApiResponse(response, controller.signal);
    } catch (error) {
      if (externalSignal?.aborted) {
        throw new ApiError(0, "リクエストを中止しました。", undefined, "REQUEST_ABORTED");
      }
      if (error instanceof ApiError) throw error;
      lastError = error;
      const timedOut = error instanceof DOMException && error.name === "AbortError";
      if (!timedOut && attempt < retryDelays.length - 1) {
        continue;
      }
      break;
    } finally {
      window.clearTimeout(timeoutId);
      externalSignal?.removeEventListener("abort", handleExternalAbort);
    }
  }

  const timedOut = lastError instanceof DOMException && lastError.name === "AbortError";
  throw new ApiError(
    0,
    timedOut
      ? "APIの応答がタイムアウトしました。接続状態とサービスの起動状態を確認してください。"
      : "APIに接続できませんでした。接続が戻ると自動で再確認します。",
    undefined,
    timedOut ? "REQUEST_TIMEOUT" : "NETWORK_UNREACHABLE",
  );
}

async function bufferApiResponse(response, signal) {
  if (!response.body) return response;
  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;
  let onAbort;
  const aborted = new Promise((_, reject) => {
    onAbort = () => reject(new DOMException("Aborted", "AbortError"));
    signal.addEventListener("abort", onAbort, { once: true });
    if (signal.aborted) onAbort();
  });
  try {
    while (true) {
      const { done, value } = await Promise.race([reader.read(), aborted]);
      if (done) break;
      size += value.byteLength;
      if (size > 16 * 1024 * 1024) {
        throw new ApiError(502, "APIの応答サイズが上限を超えました。", undefined, "INVALID_RESPONSE");
      }
      chunks.push(value);
    }
    return new Response(new Blob(chunks), {
      status: response.status, statusText: response.statusText, headers: response.headers,
    });
  } finally {
    signal.removeEventListener("abort", onAbort);
    void reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

async function readApiJson(response) {
  const contentType = response.headers.get("content-type") ?? "";
  const payload = contentType.includes("application/json") ? await response.json().catch(() => null) : null;
  if (response.ok && payload === null && response.status !== 204) {
    throw new ApiError(502, "APIから正しい応答を受信できませんでした。", response.headers.get("x-request-id") ?? undefined, "INVALID_RESPONSE");
  }
  return payload;
}

async function request(path, init = {}, options = {}) {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const token = getAuthToken();
  const trustedApiBase = isAllowedOneApiBase(API_BASE_URL);
  if (!trustedApiBase) {
    headers.delete("Authorization");
  } else if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  const sentCurrentAuthToken = Boolean(
    trustedApiBase && token && headers.get("Authorization") === `Bearer ${token}`,
  );

  const timeoutMs = options.timeoutMs ?? REQUEST_TIMEOUT_MS;
  let response;
  try {
    response = await fetchWithResilience(`${API_BASE_URL}${path}`, {
      ...init,
      headers,
      credentials: "omit",
    }, { ...options, timeoutMs });
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError(0, "APIに接続できませんでした。", undefined, "NETWORK_UNREACHABLE");
  }

  if (response.status === 204) {
    return undefined;
  }

  const payload = await readApiJson(response);
  const requestId = response.headers.get("x-request-id") ?? undefined;

  if (!response.ok) {
    if (response.status === 401 && sentCurrentAuthToken && token === getAuthToken()) {
      clearAuthToken();
      resetSessionState();
    }
    throw new ApiError(
      response.status,
      apiErrorMessage(response.status, payload),
      requestId,
      apiErrorCode(response.status, payload),
      payload,
    );
  }

  return payload;
}

async function requestPlaylistImportStream(url, onEvent) {
  const headers = new Headers({
    Accept: "text/event-stream",
    "Content-Type": "application/json",
  });
  const token = getAuthToken();
  const trustedApiBase = isAllowedOneApiBase(API_BASE_URL);
  if (trustedApiBase && token) {
    headers.set("Authorization", "Bearer " + token);
  }
  const sentCurrentAuthToken = Boolean(
    trustedApiBase && token && headers.get("Authorization") === "Bearer " + token,
  );
  const controller = new AbortController();
  playlistImportAbortController?.abort();
  playlistImportAbortController = controller;
  let streamTimedOut = false;
  let importId = "";
  let idleTimer;
  const resetIdleTimer = () => {
    window.clearTimeout(idleTimer);
    idleTimer = window.setTimeout(() => {
      streamTimedOut = true;
      controller.abort();
    }, 180000);
  };
  resetIdleTimer();

  try {
    const response = await fetch(API_BASE_URL + "/playlist/tracks/import/stream", {
      method: "POST",
      headers,
      body: JSON.stringify({ url }),
      credentials: "omit",
      signal: controller.signal,
    });
    const contentType = response.headers.get("content-type") ?? "";
    const requestId = response.headers.get("x-request-id") ?? undefined;
    importId = rememberPlaylistImportId(response.headers.get("x-playlist-import-id")) ?? "";
    if (importId) {
      onEvent?.("started", { import_id: importId });
    }
    if (!response.ok) {
      const payload = contentType.includes("application/json") ? await response.json().catch(() => null) : null;
      if (response.status === 401 && sentCurrentAuthToken && token === getAuthToken()) {
        clearAuthToken();
        resetSessionState();
      }
      throw new ApiError(
        response.status,
        apiErrorMessage(response.status, payload),
        requestId,
        apiErrorCode(response.status, payload),
        payload,
      );
    }
    if (!response.body) {
      throw new ApiError(502, "取込の進捗を受信できませんでした。", requestId, "INVALID_RESPONSE");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let result = null;
    const consumeEvent = (frame) => {
      const event = parseDashboardStreamEvent(frame, "取込の進捗データを読み取れませんでした。");
      if (!event) {
        return;
      }
      if (!importId && isObject(event.payload)) {
        importId = rememberPlaylistImportId(event.payload.import_id) ?? "";
        if (importId) {
          onEvent?.("started", { import_id: importId });
        }
      }
      if (event.type === "error") {
        const detail = isObject(event.payload) && typeof event.payload.detail === "string"
          ? event.payload.detail
          : "プレイリストの取込に失敗しました。";
        const statusCode = isObject(event.payload) && Number.isInteger(event.payload.status_code)
          ? event.payload.status_code
          : 500;
        throw new ApiError(statusCode, detail, requestId, "PLAYLIST_IMPORT_FAILED", event.payload);
      }
      onEvent?.(event.type, event.payload);
      if (event.type === "complete") {
        result = event.payload;
      }
    };

    while (true) {
      const { done, value } = await reader.read();
      resetIdleTimer();
      if (value) {
        buffer += decoder.decode(value, { stream: !done });
        const frames = buffer.split(/\r?\n\r?\n/);
        buffer = frames.pop() ?? "";
        if (buffer.length > 1024 * 1024) {
          throw new ApiError(502, "取込の進捗データが大きすぎます。", requestId, "INVALID_RESPONSE");
        }
        frames.forEach(consumeEvent);
      }
      if (done) {
        break;
      }
    }
    buffer += decoder.decode();
    if (buffer.trim()) {
      consumeEvent(buffer);
    }
    if (!result) {
      throw new ApiError(502, "取込完了の応答を受信できませんでした。", requestId, "INVALID_RESPONSE");
    }
    return result;
  } catch (error) {
    const recovered = importId ? await recoverPlaylistImportStatus(importId) : null;
    if (recovered?.status === "completed" || recovered?.status === "partial") {
      try {
        const playlist = await request("/playlist/me");
        return { ...recovered, playlist };
      } catch {}
    }
    if (recovered && ["failed", "interrupted"].includes(recovered.status)) {
      const details = {
        message: recovered.error || "プレイリストの取り込みが中断されました。",
        imported_count: recovered.imported_count,
        skipped_count: recovered.skipped_count,
        total_count: recovered.total,
        current: recovered.current,
        skipped_reasons: recovered.skipped_reasons,
        retryable: true,
      };
      throw new ApiError(
        503,
        details.message,
        undefined,
        "PLAYLIST_IMPORT_FAILED",
        { detail: details },
      );
    }
    if (streamTimedOut) {
      throw new ApiError(0, "プレイリスト取込の応答がタイムアウトしました。", undefined, "REQUEST_TIMEOUT");
    }
    if (error instanceof ApiError) {
      throw error;
    }
    const aborted = error instanceof DOMException && error.name === "AbortError";
    throw new ApiError(
      0,
      aborted
        ? "プレイリスト取込を中止しました。"
        : "プレイリスト取込中に通信エラーが発生しました。",
      undefined,
      aborted ? "REQUEST_ABORTED" : "NETWORK_UNREACHABLE",
    );
  } finally {
    window.clearTimeout(idleTimer);
    controller.abort();
    if (playlistImportAbortController === controller) {
      playlistImportAbortController = null;
    }
  }
}

async function recoverPlaylistImportStatus(importId) {
  let latest = null;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      latest = await request(`/playlist/imports/${encodeURIComponent(importId)}`);
    } catch {
      return null;
    }
    if (!isObject(latest) || latest.status !== "running") {
      return latest;
    }
    if (attempt < 3) {
      await new Promise((resolve) => window.setTimeout(resolve, 350));
    }
  }
  return latest;
}

function parseDashboardStreamEvent(frame, invalidMessage) {
  let type = "message";
  const dataLines = [];
  for (const line of String(frame ?? "").split(/\r?\n/)) {
    if (line.startsWith("event:")) {
      type = line.slice("event:".length).trim() || "message";
    } else if (line.startsWith("data:")) {
      dataLines.push(line.slice("data:".length).trimStart());
    }
  }
  const rawPayload = dataLines.join("\n").trim();
  if (!rawPayload) {
    return null;
  }
  try {
    return { type, payload: JSON.parse(rawPayload) };
  } catch {
    throw new ApiError(502, invalidMessage, undefined, "INVALID_RESPONSE");
  }
}

function apiErrorMessage(status, payload) {
  const detail = isObject(payload) ? payload.detail : undefined;
  if (isObject(detail) && typeof detail.message === "string" && detail.message.trim()) {
    return detail.message.trim();
  }
  if (typeof detail === "string" && detail.trim()) {
    return detail;
  }
  if (Array.isArray(detail) && detail.length > 0) {
    const messages = detail
      .map((item) => (isObject(item) && typeof item.msg === "string" ? item.msg : null))
      .filter(Boolean);
    if (messages.length > 0) {
      return messages.join(" / ");
    }
  }
  if (status === 401) {
    return "ログインの有効期限が切れました。もう一度ログインしてください。";
  }
  if (status === 403) {
    return "この操作を実行する権限がありません。";
  }
  if (status === 502) {
    return "Discord APIまたはBotから応答を取得できませんでした。";
  }
  if (status >= 500) {
    return "APIサーバーでエラーが発生しました。時間をおいて再試行してください。";
  }
  return "APIリクエストに失敗しました。";
}

const api = {
  loginUrl(turnstileToken = "") {
    const redirectUrl = dashboardRedirectUrl();
    const params = new URLSearchParams({ dashboard_redirect_url: redirectUrl.href });
    if (turnstileToken) {
      params.set("turnstile_token", turnstileToken);
    }
    return `${API_BASE_URL}/auth/discord/login?${params.toString()}`;
  },
  turnstileConfig: () => request("/auth/turnstile/config"),
  verifyTurnstile: (token, dashboardRedirectUrlValue = dashboardRedirectUrl().href) =>
    request("/auth/turnstile/verify", {
      method: "POST",
      body: JSON.stringify({
        token,
        dashboard_redirect_url: dashboardRedirectUrlValue,
      }),
    }),
  publicStatus: () => request("/host/public-status", {}, { timeoutMs: SERVICE_STATUS_TIMEOUT_MS }),
  me: () => request("/me"),
  userActivity: () => request("/me/activity"),
  recordings: () => request("/recordings"),
  deleteRecording: (recordingId) =>
    request(`/recordings/${encodeURIComponent(recordingId)}`, { method: "DELETE" }),
  guilds: () => request("/guilds"),
  settings: (guildId) => request(`/guilds/${encodeURIComponent(guildId)}/settings`),
  featureSettings: (guildId) => request(`/guilds/${encodeURIComponent(guildId)}/feature-settings`),
  guildRankings: (guildId, period) =>
    request(`/guilds/${encodeURIComponent(guildId)}/rankings?period=${encodeURIComponent(period)}`),
  auditLogs: (guildId, limit = AUDIT_LOG_LIMIT) =>
    request(`/audit-logs?guild_id=${encodeURIComponent(guildId)}&limit=${encodeURIComponent(limit)}`),
  recordDashboardAccess: (guildId) =>
    request(`/guilds/${encodeURIComponent(guildId)}/dashboard-access`, {
      method: "POST",
    }),
  ttsOptions: (guildId) => request(`/guilds/${encodeURIComponent(guildId)}/tts-options`),
  playlist: () => request("/playlist/me"),
  searchPlaylistTracks: (query) =>
    request(
      `/playlist/tracks/search?q=${encodeURIComponent(query)}`,
      {},
      { timeoutMs: 90000 },
    ),
  importPlaylistUrlStream: (url, onEvent) => requestPlaylistImportStream(url, onEvent),
  playlistImportStatus: (importId) =>
    request(`/playlist/imports/${encodeURIComponent(importId)}`),
  uploadPlaylistAudio: (filename, file) =>
    request(
      `/playlist/tracks/upload-stream?filename=${encodeURIComponent(filename)}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/octet-stream",
          "X-Upload-Size": String(file.size),
        },
        body: file,
      },
      { timeoutMs: 120000 },
    ),
  deletePlaylistTrack: (trackId) =>
    request(`/playlist/tracks/${encodeURIComponent(trackId)}`, {
      method: "DELETE",
    }),
  adminPlaylists: () => request("/playlist/admin/users"),
  hostStatus: () => request("/host/status"),
  hostLogs: (limit = 20) => request(`/host/actions?limit=${encodeURIComponent(limit)}`),
  hostAction: (action) =>
    request("/host/actions", {
      method: "POST",
      body: JSON.stringify({ action }),
    }),
  createHostGuildInvite: (guildId) =>
    request(`/host/guilds/${encodeURIComponent(guildId)}/invite`, {
      method: "POST",
    }),
  sendSupportInquiry: (payload) =>
    request("/support/inquiries", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateSettings: (guildId, patch) =>
    request(`/guilds/${encodeURIComponent(guildId)}/settings`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),
  updateFeatureSettings: (guildId, patch) =>
    request(`/guilds/${encodeURIComponent(guildId)}/feature-settings`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),
  publishTicketPanel: (guildId, channelId, idempotencyKey) =>
    request(`/guilds/${encodeURIComponent(guildId)}/ticket-panel`, {
      method: "POST",
      headers: { "Idempotency-Key": idempotencyKey },
      body: JSON.stringify({ channel_id: normalizeNullableString(channelId) }),
    }),
  publishRolePanel: (guildId, channelId, idempotencyKey) =>
    request(`/guilds/${encodeURIComponent(guildId)}/role-panel`, {
      method: "POST",
      headers: { "Idempotency-Key": idempotencyKey },
      body: JSON.stringify({ channel_id: normalizeNullableString(channelId) }),
    }),
  logout: () => request("/auth/logout", { method: "POST" }),
};

boot();

function dashboardRedirectUrl() {
  return dashboardRedirectUrlForProduct(state.activeProduct);
}

function dashboardRedirectUrlForProduct(productId) {
  if (!["http:", "https:"].includes(window.location.protocol)) {
    const publicUrl = new URL(PUBLIC_DASHBOARD_URL);
    if (normalizeProductId(productId) === "guard") {
      publicUrl.searchParams.set("product", "guard");
    }
    return publicUrl;
  }
  const redirectUrl = new URL(window.location.href);
  redirectUrl.search = "";
  redirectUrl.hash = "";
  if (redirectUrl.pathname.endsWith("/index.html")) {
    redirectUrl.pathname = redirectUrl.pathname.slice(0, -"index.html".length);
  }
  if (normalizeProductId(productId) === "guard") {
    redirectUrl.searchParams.set("product", "guard");
  }
  return redirectUrl;
}

async function loadAccount() {
  const requestId = state.requestIds.account + 1;
  state.requestIds.account = requestId;
  cancelGuildListRefresh();
  state.authChecking = true;
  state.loading = true;
  state.message = null;
  state.guildDataError = null;
  render();

  try {
    // サーバー一覧の取得失敗はログイン失敗とは分け、一覧側で状態表示と再確認を出す。
    const [meResult, guildsResult] = await Promise.allSettled([api.me(), api.guilds()]);
    if (requestId !== state.requestIds.account) {
      return;
    }
    if (meResult.status === "rejected") {
      throw meResult.reason;
    }
    state.user = meResult.value;
    if (state.activeProduct === "one" && state.playlistImportId) {
      void restoreStoredPlaylistImport();
    }
    state.authChecking = false;
    applyInitialUserGuilds(guildsResult);
    state.userActivity = normalizeUserActivity(null);
    const currentGuild = state.guilds.find((guild) => guild.id === state.selectedGuildId);
    state.selectedGuildId = oneGuildConfigurable(currentGuild)
      ? state.selectedGuildId
      : (state.guilds.find(oneGuildConfigurable)?.id ?? null);
    syncSupportGuildSelection();
    if (state.selectedGuildId) {
      void ensureDashboardAccessLogged("one", state.selectedGuildId);
    }
    if (!state.serviceStatus.loading) {
      render();
    }
    if (state.selectedGuildId && activeSettingsView() === "audit") {
      await loadAuditLogs("one", state.selectedGuildId);
    } else if (state.selectedGuildId && ["tts", "features"].includes(activeSettingsView())) {
      await loadGuildData(state.selectedGuildId);
    }
    if (activeSettingsView() === "host") {
      await loadHostAdminData({ silent: true });
    }
    if (activeSettingsView() === "user") {
      void loadUserActivity({ silent: true });
    }
  } catch (error) {
    if (requestId !== state.requestIds.account) {
      return;
    }
    if (error instanceof ApiError && error.status === 401) {
      resetSessionState();
      return;
    }
    state.authChecking = false;
    state.message = error instanceof Error ? error.message : "APIに接続できませんでした。";
  } finally {
    if (requestId === state.requestIds.account) {
      state.authChecking = false;
      state.loading = false;
      render();
    }
  }
}

async function loadGuardAccountContext(options = {}) {
  if (!getAuthToken()) {
    return;
  }

  const requestId = state.requestIds.account + 1;
  state.requestIds.account = requestId;
  cancelGuildListRefresh();
  state.authChecking = true;
  if (!options.silent) {
    state.loading = true;
    render();
  }

  try {
    // サーバー一覧の取得失敗はログイン失敗とは分け、一覧側で状態表示と再確認を出す。
    const [meResult, guildsResult] = await Promise.allSettled([api.me(), api.guilds()]);
    if (requestId !== state.requestIds.account) {
      return;
    }
    if (meResult.status === "rejected") {
      throw meResult.reason;
    }
    state.user = meResult.value;
    state.authChecking = false;
    applyInitialUserGuilds(guildsResult);
    const currentGuild = state.guilds.find((guild) => guild.id === state.selectedGuildId);
    state.selectedGuildId = oneGuildConfigurable(currentGuild)
      ? state.selectedGuildId
      : (state.guilds.find(oneGuildConfigurable)?.id ?? null);
    syncSupportGuildSelection();
    hydrateGuardVerificationForm();
    hydrateGuardBotCheckForm();
    hydrateGuardSecurityForm();
    hydrateGuardModerationForm();
  } catch (error) {
    if (requestId !== state.requestIds.account) {
      return;
    }
    if (error instanceof ApiError && error.status === 401) {
      resetSessionState();
      return;
    }
    state.authChecking = false;
    state.message = error instanceof Error ? error.message : "サーバー一覧を取得できませんでした。";
  } finally {
    if (requestId === state.requestIds.account) {
      state.authChecking = false;
      if (!options.silent) {
        state.loading = false;
      }
      if (options.renderAfter !== false) {
        render();
      }
    }
  }
}

async function loadGuildData(guildId, options = {}) {
  const view = activeSettingsView();
  if (!["tts", "features"].includes(view)) {
    return;
  }
  const requestId = state.requestIds.guildData + 1;
  state.requestIds.guildData = requestId;
  const force = Boolean(options.force);
  const sameGuild = state.guildDataGuildId === guildId;
  const cachedEntry = !force && !sameGuild ? readOneGuildCache(guildId) : null;
  const cacheNow = Date.now();
  const optionsFresh = Boolean(
    cachedEntry?.ttsOptions &&
    cacheNow - (cachedEntry.ttsOptionsFetchedAt || 0) < ONE_GUILD_CACHE_TTL_MS,
  );
  const settingsFresh = Boolean(
    cachedEntry?.settings &&
    cacheNow - (cachedEntry.settingsFetchedAt || 0) < ONE_GUILD_CACHE_TTL_MS,
  );
  const featuresFresh = Boolean(
    cachedEntry?.featureSettings &&
    cacheNow - (cachedEntry.featureSettingsFetchedAt || 0) < ONE_GUILD_CACHE_TTL_MS,
  );
  const viewDataFresh = view === "tts" ? settingsFresh : featuresFresh;
  const cacheHitForView = Boolean(
    cachedEntry &&
    cachedEntry.ttsOptions &&
    (view === "tts" ? cachedEntry.settings : cachedEntry.featureSettings),
  );
  const cacheFresh = Boolean(cacheHitForView && optionsFresh && viewDataFresh);

  state.guildDataRequestGuildId = guildId;
  state.loading = !cacheHitForView;
  state.message = null;
  state.guildDataError = null;
  if (!sameGuild) {
    if (cachedEntry) {
      state.guildDataGuildId = guildId;
      state.ttsOptions = cachedEntry.ttsOptions ?? null;
      if (cachedEntry.settings && (view === "tts" || settingsFresh)) {
        rememberSavedSettings(cachedEntry.settings);
      } else {
        state.settings = null;
        state.savedSettings = null;
      }
      if (cachedEntry.featureSettings && (view === "features" || featuresFresh)) {
        rememberSavedFeatureSettings(cachedEntry.featureSettings);
      } else {
        state.featureSettings = null;
        state.savedFeatureSettings = null;
      }
      state.guildRankings = null;
      state.guildRankingsLoading = false;
      state.guildRankingsError = null;
    } else {
      state.guildDataGuildId = null;
      state.settings = null;
      state.ttsOptions = null;
      state.featureSettings = null;
      state.guildRankings = null;
      state.guildRankingsLoading = false;
      state.guildRankingsError = null;
      state.savedSettings = null;
      state.savedFeatureSettings = null;
    }
  }
  resetDirtyViews();
  const pageId = activeSettingsPage().id;
  const rankingsRequested = view === "features" && ["server-rank", "bump-rank"].includes(pageId);
  if (rankingsRequested) {
    state.guildRankingsLoading = true;
    state.guildRankingsError = null;
  }
  if (cacheFresh && !rankingsRequested) {
    state.guildDataRequestGuildId = null;
    state.loading = false;
    render();
    return;
  }
  render();

  try {
    const settingsSeqAtStart = getOneGuildMutationSeq(guildId, "settings");
    const featuresSeqAtStart = getOneGuildMutationSeq(guildId, "features");
    const tasks = [];
    if (force || (!sameGuild && !optionsFresh) || !state.ttsOptions) {
      tasks.push(["options", api.ttsOptions(guildId)]);
    }
    if (view === "tts" && (force || (!sameGuild && !viewDataFresh) || !state.settings)) {
      tasks.push(["settings", api.settings(guildId)]);
    }
    if (view === "features" && (force || (!sameGuild && !viewDataFresh) || !state.featureSettings)) {
      tasks.push(["features", api.featureSettings(guildId)]);
    }
    if (rankingsRequested && (force || !sameGuild || !state.guildRankings)) {
      tasks.push(["rankings", api.guildRankings(guildId, normalizedRankingPeriod())]);
    }
    if (!tasks.length) {
      return;
    }
    const results = await Promise.allSettled(tasks.map(([, promise]) => promise));
    if (requestId !== state.requestIds.guildData) {
      return;
    }
    let coreError = null;
    results.forEach((result, index) => {
      const key = tasks[index][0];
      if (result.status === "rejected") {
        const message = result.reason instanceof Error ? result.reason.message : "サーバー設定を取得できませんでした。";
        if (key === "rankings") {
          state.guildRankingsError = message;
        } else if (!coreError) {
          coreError = message;
        }
        return;
      }
      const value = result.value;
      if (key === "settings") {
        if (getOneGuildMutationSeq(guildId, "settings") === settingsSeqAtStart) {
          if (!isViewDirty("tts")) {
            rememberSavedSettings(value);
          }
          writeOneGuildCache(guildId, { settings: value });
        }
      } else if (key === "options") {
        state.ttsOptions = value;
        guildOptionsRenderPending = false;
        writeOneGuildCache(guildId, { ttsOptions: value });
      } else if (key === "features") {
        if (getOneGuildMutationSeq(guildId, "features") === featuresSeqAtStart) {
          if (!isViewDirty("features")) {
            rememberSavedFeatureSettings(value);
          }
          writeOneGuildCache(guildId, { featureSettings: value });
        }
      } else if (key === "rankings") {
        state.guildRankings = normalizeGuildRankings(value);
      }
    });
    state.guildDataGuildId = guildId;
    if (coreError && !cacheHitForView) {
      state.guildDataError = coreError;
      state.message = coreError;
    }
  } catch (error) {
    if (requestId !== state.requestIds.guildData) {
      return;
    }
    if (!cacheHitForView) {
      state.guildDataError = error instanceof Error ? error.message : "サーバー設定を取得できませんでした。";
      state.message = state.guildDataError;
    }
  } finally {
    if (requestId === state.requestIds.guildData) {
      state.guildDataRequestGuildId = null;
      state.loading = false;
      state.guildRankingsLoading = false;
      render();
    }
  }
}

async function refreshSelectedGuildOptions(options = {}) {
  const guildId = state.selectedGuildId;
  const view = activeSettingsView();
  if (
    !guildId ||
      state.activeProduct !== "one" ||
      !state.user ||
      state.loading ||
      state.saving ||
      (view !== "tts" && view !== "features")
  ) {
    return;
  }
  if (guildOptionsRefreshInFlight) {
    return;
  }

  guildOptionsRefreshInFlight = true;
  const requestId = state.requestIds.guildOptions + 1;
  state.requestIds.guildOptions = requestId;
  try {
    const nextOptions = await api.ttsOptions(guildId);
    if (
      requestId !== state.requestIds.guildOptions ||
        guildId !== state.selectedGuildId ||
        state.activeProduct !== "one"
    ) {
      return;
    }
    if (guildOptionsChanged(state.ttsOptions, nextOptions)) {
      guildOptionsRenderPending = true;
    }
    state.ttsOptions = nextOptions;
    if (typeof writeOneGuildCache === "function") {
      writeOneGuildCache(guildId, { ttsOptions: nextOptions });
    }
    if (
      guildOptionsRenderPending &&
        options.renderAfter !== false &&
        !shouldDeferGuildOptionsRender()
    ) {
      guildOptionsRenderPending = false;
      render({ background: true });
    }
  } catch {
    // Keep the current options; regular status refresh handles visible errors.
  } finally {
    guildOptionsRefreshInFlight = false;
  }
}

function guildOptionsChanged(currentOptions, nextOptions) {
  return guildOptionsSignature(currentOptions) !== guildOptionsSignature(nextOptions);
}

function guildOptionsSignature(options) {
  try {
    return JSON.stringify(options ?? null);
  } catch {
    return "";
  }
}

function shouldDeferGuildOptionsRender() {
  const active = document.activeElement;
  return (
    active instanceof HTMLInputElement ||
      active instanceof HTMLSelectElement ||
      active instanceof HTMLTextAreaElement
  );
}

async function loadServiceStatus(options = {}) {
  if (state.serviceStatusInFlight) {
    return;
  }
  state.serviceStatusInFlight = true;
  const requestId = state.requestIds.serviceStatus + 1;
  state.requestIds.serviceStatus = requestId;
  const wasBlocked = serviceBlockedActive() || state.serviceStatus.loading;
  const previousSignature = serviceStatusRenderSignature(state.serviceStatus);
  state.serviceStatus = {
    ...state.serviceStatus,
    loading: !state.serviceStatus.checkedAt || !options.silent,
    error: null,
  };
  if (!options.silent) {
    render();
  }

  try {
    const status = await api.publicStatus();
    if (requestId !== state.requestIds.serviceStatus) {
      return;
    }
    state.serviceStatus = normalizeServiceStatus(status);
  } catch (error) {
    if (requestId !== state.requestIds.serviceStatus) {
      return;
    }
    state.serviceStatus = normalizeServiceStatus({
      api_online: false,
      bot_online: false,
      maintenance: false,
      bot_stale: true,
      checked_at: new Date().toISOString(),
    });
    state.serviceStatus.error = error instanceof Error ? error.message : "APIの起動状態を確認できませんでした。";
  } finally {
    state.serviceStatusInFlight = false;
    if (requestId === state.requestIds.serviceStatus) {
      const statusChanged = previousSignature !== serviceStatusRenderSignature(state.serviceStatus);
      if (!options.silent || wasBlocked || statusChanged) {
        render({ background: Boolean(options.silent && !wasBlocked && !serviceBlockedActive()) });
      }
      if (wasBlocked && !serviceBlockedActive() && options.hydrate !== false) {
        void ensureInteractiveWhenServiceOnline();
      }
    }
  }
}

async function refreshServiceStatus() {
  await loadServiceStatus({ hydrate: false });
  if (!serviceBlockedActive()) {
    await ensureInteractiveWhenServiceOnline();
  }
}

async function ensureInteractiveWhenServiceOnline() {
  if (state.serviceStatus.loading || serviceBlockedActive()) {
    return;
  }
  if (!state.user && state.security.loading) {
    await loadTurnstileConfig();
  }
  if (getAuthToken() && !state.user && !state.loading) {
    await loadAccount();
    if (state.user && activeSettingsView() === "user" && !state.playlist) {
      void loadPlaylist({ silent: true });
    }
  }
}

async function loadHostData(options = {}) {
  if (state.hostInFlight) {
    return;
  }
  state.hostInFlight = true;
  const requestId = state.requestIds.host + 1;
  state.requestIds.host = requestId;
  state.hostLoading = !options.silent;
  state.hostError = null;
  if (!options.keepMessage) {
    state.hostMessage = null;
  }
  if (!options.silent) {
    render();
  }

  try {
    const [status, logs] = await Promise.all([api.hostStatus(), api.hostLogs(12)]);
    if (requestId !== state.requestIds.host) {
      return;
    }
    state.hostStatus = normalizeHostStatus(status);
    state.hostLogs = Array.isArray(logs) ? logs : [];
    state.hostLastUpdatedAt = new Date().toISOString();
  } catch (error) {
    if (requestId !== state.requestIds.host) {
      return;
    }
    state.hostError = error instanceof Error ? error.message : "管理者用情報を取得できませんでした。";
  } finally {
    state.hostInFlight = false;
    if (requestId === state.requestIds.host) {
      state.hostLoading = false;
      render({ background: Boolean(options.silent) });
    }
  }
}

async function loadHostAdminData(options = {}) {
  await Promise.all([
    loadHostData(options),
    loadAdminPlaylists(options),
  ]);
}

async function loadAdminPlaylists(options = {}) {
  if (!state.user || !canViewHostAdmin()) {
    return;
  }
  const requestId = state.requestIds.adminPlaylists + 1;
  state.requestIds.adminPlaylists = requestId;
  state.adminPlaylistsLoading = !options.silent;
  state.adminPlaylistsError = null;
  if (!options.silent) {
    render();
  }

  try {
    const playlists = await api.adminPlaylists();
    if (requestId !== state.requestIds.adminPlaylists) {
      return;
    }
    state.adminPlaylists = normalizeAdminPlaylists(playlists);
  } catch (error) {
    if (requestId !== state.requestIds.adminPlaylists) {
      return;
    }
    state.adminPlaylistsError = error instanceof Error ? error.message : "ユーザー別プレイリストを取得できませんでした。";
  } finally {
    if (requestId === state.requestIds.adminPlaylists) {
      state.adminPlaylistsLoading = false;
      render({ background: Boolean(options.silent) });
    }
  }
}

async function loadPlaylist(options = {}) {
  if (!state.user) {
    return;
  }
  const requestId = state.requestIds.playlist + 1;
  state.requestIds.playlist = requestId;
  state.playlistLoading = !options.silent;
  state.playlistError = null;
  if (!options.keepMessage) {
    state.playlistMessage = null;
  }
  if (!options.silent) {
    render();
  }

  try {
    const playlist = await api.playlist();
    if (requestId !== state.requestIds.playlist) {
      return;
    }
    state.playlist = normalizePlaylist(playlist);
  } catch (error) {
    if (requestId !== state.requestIds.playlist) {
      return;
    }
    state.playlistError = error instanceof Error ? error.message : "プレイリストを取得できませんでした。";
  } finally {
    if (requestId === state.requestIds.playlist) {
      state.playlistLoading = false;
      render({ background: Boolean(options.silent) });
    }
  }
}

async function loadRecordings(options = {}) {
  if (!state.user) {
    return;
  }
  const requestId = state.requestIds.recordings + 1;
  state.requestIds.recordings = requestId;
  state.recordingsLoading = !options.silent;
  state.recordingsError = null;
  if (!options.silent) {
    render();
  }

  try {
    const items = await api.recordings();
    if (requestId !== state.requestIds.recordings) {
      return;
    }
    state.recordings = normalizeRecordings(items);
    state.recordingsReceivedAt = Date.now();
  } catch (error) {
    if (requestId !== state.requestIds.recordings) {
      return;
    }
    state.recordingsError = error instanceof Error ? error.message : "録音一覧を取得できませんでした。";
  } finally {
    if (requestId === state.requestIds.recordings) {
      state.recordingsLoading = false;
      render({ background: Boolean(options.silent) });
    }
  }
}

function normalizeRecordings(items) {
  if (!Array.isArray(items)) {
    return [];
  }
  return items
    .filter((item) => isObject(item) && /^[0-9a-f]{32}$/.test(String(item.id ?? "")))
    .map((item) => ({
      id: String(item.id),
      guild_name: String(item.guild_name ?? ""),
      channel_name: String(item.channel_name ?? ""),
      status: ["recording", "ready", "interrupted"].includes(item.status) ? item.status : "ready",
      started_at: item.started_at ?? null,
      ended_at: item.ended_at ?? null,
      expires_at: item.expires_at ?? null,
      duration_seconds: Number.isFinite(Number(item.duration_seconds)) && item.duration_seconds !== null
        ? Number(item.duration_seconds)
        : null,
      size_bytes: Number.isFinite(Number(item.size_bytes)) && item.size_bytes !== null ? Number(item.size_bytes) : null,
      end_reason: String(item.end_reason ?? ""),
      filename: String(item.filename ?? "recording.mp3"),
      download_url: typeof item.download_url === "string" && item.download_url.startsWith("/recordings/")
        ? `${API_BASE_URL}${item.download_url}`
        : null,
    }));
}

function recordingLinksStale() {
  return !state.recordingsReceivedAt || Date.now() - state.recordingsReceivedAt > RECORDING_LINK_MAX_AGE_MS;
}

async function downloadRecording(recordingId) {
  if (recordingLinksStale()) {
    await loadRecordings({ silent: true });
  }
  const recording = (state.recordings ?? []).find((item) => item.id === recordingId);
  if (!recording?.download_url) {
    state.recordingsError = "録音が見つからないか、保存期間が過ぎました。";
    render();
    return;
  }
  const link = document.createElement("a");
  link.href = recording.download_url;
  link.rel = "noopener";
  link.download = recording.filename;
  document.body.append(link);
  link.click();
  link.remove();
}

async function deleteRecording(recordingId) {
  const recording = (state.recordings ?? []).find((item) => item.id === recordingId);
  if (!recording || state.recordingDeletingId) {
    return;
  }
  const label = `${recording.channel_name || "VC"}（${formatDateTime(recording.started_at)}）`;
  if (!window.confirm(`${label} の録音を削除します。元に戻せません。よろしいですか？`)) {
    return;
  }
  state.recordingDeletingId = recordingId;
  render();
  try {
    await api.deleteRecording(recordingId);
    state.recordings = (state.recordings ?? []).filter((item) => item.id !== recordingId);
  } catch (error) {
    state.recordingsError = error instanceof Error ? error.message : "録音を削除できませんでした。";
  } finally {
    state.recordingDeletingId = null;
    render();
  }
}

async function loadUserActivity(options = {}) {
  if (!state.user) {
    return;
  }
  const requestId = state.requestIds.activity + 1;
  state.requestIds.activity = requestId;
  state.userActivityLoading = !options.silent;
  state.userActivityError = null;
  if (!options.silent) {
    render();
  }

  try {
    const activity = await api.userActivity();
    if (requestId !== state.requestIds.activity) {
      return;
    }
    state.userActivity = normalizeUserActivity(activity);
  } catch (error) {
    if (requestId !== state.requestIds.activity) {
      return;
    }
    state.userActivityError = error instanceof Error ? error.message : "アクティビティを取得できませんでした。";
  } finally {
    if (requestId === state.requestIds.activity) {
      state.userActivityLoading = false;
      render({ background: Boolean(options.silent) });
    }
  }
}

async function loadGuildRankings(guildId = state.selectedGuildId, options = {}) {
  if (!guildId) {
    return;
  }
  const requestId = state.requestIds.rankings + 1;
  state.requestIds.rankings = requestId;
  state.guildRankingsLoading = !options.silent;
  state.guildRankingsError = null;
  if (!options.silent) {
    render();
  }

  try {
    const rankings = await api.guildRankings(guildId, normalizedRankingPeriod());
    if (requestId !== state.requestIds.rankings) {
      return;
    }
    state.guildRankings = normalizeGuildRankings(rankings);
  } catch (error) {
    if (requestId !== state.requestIds.rankings) {
      return;
    }
    state.guildRankingsError = error instanceof Error ? error.message : "ランキングを取得できませんでした。";
  } finally {
    if (requestId === state.requestIds.rankings) {
      state.guildRankingsLoading = false;
      render();
    }
  }
}

async function sendSupportInquiry() {
  if (state.support.sending) return;
  const draft = state.support;
  const product = normalizeSupportProduct(state.support.product);
  const requirement = normalizeSupportRequirement(state.support.requirement);
  syncSupportGuildSelection();
  const guild = supportSelectedGuild();
  const message = state.support.message.trim();
  const requirementOther = state.support.requirementOther.trim();

  if (!product) {
    state.support.error = "Discat Guard か Discat One のどちらへの問い合わせかを選択してください。";
    state.support.success = null;
    render();
    return;
  }
  if (!guild) {
    state.support.error = supportEligibleGuilds(product).length
      ? "問い合わせ対象のサーバーを選択してください。"
      : `${supportProductLabel(product)} BOTの導入とサーバーの管理権限を確認してください。`;
    state.support.success = null;
    render();
    return;
  }
  if (!requirement) {
    state.support.error = "要件を選択してください。";
    state.support.success = null;
    render();
    return;
  }
  if (requirement === "other" && !requirementOther) {
    state.support.error = "その他の要件を入力してください。";
    state.support.success = null;
    render();
    return;
  }
  if (!message) {
    state.support.error = "メッセージを入力してください。";
    state.support.success = null;
    render();
    return;
  }

  state.support.sending = true;
  state.support.error = null;
  state.support.success = null;
  render();
  try {
    const result = await api.sendSupportInquiry({
      product,
      guild_id: guild.id,
      requirement,
      requirement_other: requirement === "other" ? requirementOther : null,
      message,
    });
    if (state.support !== draft) return;
    state.support = {
      ...createDefaultSupportState(),
      open: draft.open,
      product,
      guildId: guild.id,
      success: result?.message ?? "問い合わせを送信しました。",
    };
  } catch (error) {
    if (state.support !== draft) return;
    state.support.error = error instanceof Error ? error.message : "問い合わせの送信に失敗しました。";
  } finally {
    draft.sending = false;
    render();
  }
}

async function submitPlaylistInput() {
  const input = state.playlistUrl.trim();
  if (!input) {
    state.playlistError = "曲名または音楽サービスのURLを入力してください。";
    state.playlistMessage = null;
    render();
    return;
  }

  if (isHttpUrl(input)) {
    await addPlaylistUrl(input, { clearInput: true, clearSearch: true });
    return;
  }

  await searchPlaylistTracks(input);
}

async function searchPlaylistTracks(query = state.playlistUrl.trim()) {
  const cleanedQuery = query.trim();
  if (!cleanedQuery) {
    state.playlistError = "検索する曲名を入力してください。";
    state.playlistMessage = null;
    render();
    return;
  }
  state.playlistSearchLoading = true;
  state.playlistError = null;
  state.playlistMessage = null;
  state.playlistSearchQuery = cleanedQuery;
  state.playlistSearchResults = [];
  render();
  try {
    const results = await api.searchPlaylistTracks(cleanedQuery);
    state.playlistSearchResults = normalizePlaylistSearchResults(results);
    if (!state.playlistSearchResults.length) {
      state.playlistError = "該当する曲が見つかりませんでした。曲名やアーティスト名を変えて検索してください。";
    }
  } catch (error) {
    state.playlistError = error instanceof Error ? error.message : "曲名検索に失敗しました。";
  } finally {
    state.playlistSearchLoading = false;
    render();
  }
}

async function addPlaylistUrl(url = state.playlistUrl.trim(), options = {}) {
  if (state.playlistSaving) {
    return;
  }
  const cleanedUrl = url.trim();
  if (!cleanedUrl) {
    state.playlistError = "追加するURLを指定してください。";
    state.playlistMessage = null;
    render();
    return;
  }
  const requestId = state.requestIds.playlistImport + 1;
  state.requestIds.playlistImport = requestId;
  state.playlistSaving = true;
  state.playlistError = null;
  state.playlistMessage = null;
  state.playlistImportProgress = normalizePlaylistImportProgress({
    source: "url",
    phase: "resolving",
    total: null,
    processed: 0,
    importedCount: 0,
    skippedCount: 0,
    provider: "プレイリスト",
  });
  render({ force: true });
  try {
    const result = await api.importPlaylistUrlStream(cleanedUrl, (event, payload) => {
      if (requestId !== state.requestIds.playlistImport || event !== "progress") {
        return;
      }
      state.playlistImportProgress = normalizePlaylistImportProgress({
        ...payload,
        source: "url",
      });
      render({ force: true });
    });
    if (requestId !== state.requestIds.playlistImport) {
      return;
    }
    const playlist = result?.playlist ?? result;
    state.playlist = normalizePlaylist(playlist);
    const importedCount = Number(result?.imported_count ?? 0);
    const skippedCount = Number(result?.skipped_count ?? 0);
    const provider = String(result?.provider ?? "プレイリスト");
    const reportedTotal = Number(result?.total_count ?? result?.totalCount ?? state.playlistImportProgress?.total);
    const completedTotal = Number.isFinite(reportedTotal) && reportedTotal > 0
      ? Math.floor(reportedTotal)
      : state.playlistImportProgress?.total ?? null;
    state.playlistImportProgress = normalizePlaylistImportProgress({
      ...state.playlistImportProgress,
      source: "url",
      phase: result?.status === "partial" ? "partial" : "complete",
      total: completedTotal,
      processed: completedTotal ?? state.playlistImportProgress?.processed ?? 0,
      importedCount,
      skippedCount,
      provider,
    });
    if (importedCount > 0) {
      state.playlistMessage = provider + "から" + importedCount + "曲をプレイリストに取り込みました。"
        + (skippedCount > 0 ? " " + skippedCount + "曲は追加できませんでした。" : "");
    } else {
      state.playlistError = "取り込める新しい曲が見つかりませんでした。";
    }
    if (options.clearInput) {
      state.playlistUrl = "";
    }
    if (options.clearSearch) {
      state.playlistSearchResults = [];
      state.playlistSearchQuery = "";
    }
  } catch (error) {
    if (requestId === state.requestIds.playlistImport) {
      state.playlistError = error instanceof Error ? error.message : "URLの登録に失敗しました。";
      const rawFailurePayload = error instanceof ApiError && isObject(error.payload) ? error.payload : null;
      const failurePayload = isObject(rawFailurePayload?.detail) ? rawFailurePayload.detail : rawFailurePayload;
      const partiallyImported = Number(failurePayload?.imported_count ?? 0);
      if (Number.isFinite(partiallyImported) && partiallyImported > 0) {
        const skippedCount = Number(failurePayload?.skipped_count ?? 0);
        const total = Number(failurePayload?.total_count ?? failurePayload?.current ?? 0);
        state.playlistMessage = `${Math.floor(partiallyImported)}曲は保存済みです。取り込みを完了できなかったため、同じURLを再試行できます。`;
        state.playlistImportProgress = normalizePlaylistImportProgress({
          ...state.playlistImportProgress,
          source: "url",
          phase: "failed",
          total,
          processed: Number(failurePayload?.current ?? total),
          imported_count: partiallyImported,
          skipped_count: Number.isFinite(skippedCount) ? skippedCount : 0,
        });
        try {
          const latestPlaylist = await api.playlist();
          if (requestId === state.requestIds.playlistImport) {
            state.playlist = normalizePlaylist(latestPlaylist);
          }
        } catch {}
      }
      state.playlistImportProgress = normalizePlaylistImportProgress({
        ...state.playlistImportProgress,
        source: "url",
        phase: "failed",
      });
    }
  } finally {
    if (requestId === state.requestIds.playlistImport) {
      state.playlistSaving = false;
      render({ force: true });
    }
  }
}

async function restoreStoredPlaylistImport(attempt = 0) {
  const importId = state.playlistImportId || readStoredPlaylistImportId();
  if (!importId || !getAuthToken()) {
    return;
  }
  try {
    const result = await api.playlistImportStatus(importId);
    if (state.playlistImportId && state.playlistImportId !== importId) {
      return;
    }
    const running = result.status === "running";
    const completed = result.status === "completed" || result.status === "partial";
    state.playlistImportProgress = normalizePlaylistImportProgress({
      source: "url",
      phase: completed ? (result.status === "partial" ? "partial" : "complete")
        : running ? result.phase : "failed",
      total: result.total,
      processed: result.current,
      imported_count: result.imported_count,
      skipped_count: result.skipped_count,
      provider: result.provider,
    });
    if (completed) {
      state.playlistError = null;
      state.playlistMessage = `${result.provider}から${result.imported_count}曲を取り込みました。`
        + (result.skipped_count > 0 ? ` ${result.skipped_count}曲は追加できませんでした。` : "");
      try {
        state.playlist = normalizePlaylist(await api.playlist());
      } catch {}
    } else if (!running) {
      state.playlistError = result.error || "プレイリストの取り込みが中断されました。";
      if (result.imported_count > 0) {
        state.playlistMessage = `${result.imported_count}曲は保存済みです。プレイリストを再読み込みしました。`;
        try {
          state.playlist = normalizePlaylist(await api.playlist());
        } catch {}
      }
    }
    render({ force: true });
    if (running && attempt < 30) {
      window.clearTimeout(playlistImportRecoveryTimerId);
      playlistImportRecoveryTimerId = window.setTimeout(
        () => void restoreStoredPlaylistImport(attempt + 1),
        1000,
      );
    }
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      clearPlaylistImportId(importId);
    }
  }
}

function normalizePlaylistImportProgress(progress) {
  const rawTotal = Number(progress?.total);
  const total = Number.isFinite(rawTotal) && rawTotal > 0 ? Math.floor(rawTotal) : null;
  const rawProcessed = Number(progress?.processed ?? progress?.current ?? 0);
  const processed = Math.max(0, Math.min(total ?? Number.MAX_SAFE_INTEGER, Number.isFinite(rawProcessed) ? Math.floor(rawProcessed) : 0));
  const rawImported = Number(progress?.importedCount ?? progress?.imported_count ?? 0);
  const rawSkipped = Number(progress?.skippedCount ?? progress?.skipped_count ?? progress?.failedCount ?? 0);
  return {
    source: progress?.source === "upload" ? "upload" : "url",
    phase: String(progress?.phase ?? "resolving"),
    total,
    processed,
    importedCount: Math.max(0, Number.isFinite(rawImported) ? Math.floor(rawImported) : 0),
    skippedCount: Math.max(0, Number.isFinite(rawSkipped) ? Math.floor(rawSkipped) : 0),
    currentTitle: String(progress?.currentTitle ?? progress?.current_title ?? progress?.filename ?? "").trim(),
    provider: String(progress?.provider ?? "プレイリスト").trim() || "プレイリスト",
  };
}

async function addPlaylistSearchResult(url) {
  await addPlaylistUrl(url, { clearInput: true, clearSearch: true });
}

async function uploadPlaylistFiles(files) {
  if (state.playlistSaving) {
    return;
  }
  const selectedFiles = Array.from(files ?? []).filter((file) => file && typeof file.name === "string");
  if (!selectedFiles.length) {
    return;
  }

  const unsupportedFiles = selectedFiles.filter((file) => !playlistAudioFileExtension(file));
  if (unsupportedFiles.length) {
    state.playlistError = `対応していない形式のファイルがあります: ${unsupportedFiles.map((file) => file.name).join("、")}`;
    state.playlistMessage = null;
    render();
    return;
  }

  const oversizedFiles = selectedFiles.filter((file) => Number(file.size ?? 0) > PLAYLIST_MAX_UPLOAD_BYTES);
  if (oversizedFiles.length) {
    state.playlistError = `1ファイル25MBまでです: ${oversizedFiles.map((file) => file.name).join("、")}`;
    state.playlistMessage = null;
    render();
    return;
  }

  const currentTrackCount = state.playlist?.tracks?.length ?? 0;
  const availableSlots = Math.max(0, PLAYLIST_MAX_TRACKS - currentTrackCount);
  if (!availableSlots) {
    state.playlistError = `プレイリストは${PLAYLIST_MAX_TRACKS}曲までです。追加するには曲を削除してください。`;
    state.playlistMessage = null;
    render();
    return;
  }
  if (selectedFiles.length > availableSlots) {
    state.playlistError = `追加できるのは残り${availableSlots}曲です。選択するファイル数を減らしてください。`;
    state.playlistMessage = null;
    render();
    return;
  }

  state.playlistSaving = true;
  state.playlistError = null;
  state.playlistMessage = null;
  let uploadedCount = 0;
  const failures = [];
  state.playlistImportProgress = normalizePlaylistImportProgress({
    source: "upload",
    phase: "uploading",
    total: selectedFiles.length,
    processed: 0,
    importedCount: 0,
    skippedCount: 0,
    provider: "音声ファイル",
  });
  const uploadSessionEpoch = oneGuildSessionEpoch;
  try {
    let processedCount = 0;
    const updateUploadProgress = (filename) => {
      if (uploadSessionEpoch !== oneGuildSessionEpoch) {
        return;
      }
      state.playlistImportProgress = normalizePlaylistImportProgress({
        source: "upload",
        phase: "uploading",
        total: selectedFiles.length,
        processed: processedCount,
        importedCount: uploadedCount,
        skippedCount: failures.length,
        filename,
        provider: "音声ファイル",
      });
      render();
    };
    updateUploadProgress(selectedFiles[0]?.name ?? "");
    for (let index = 0; index < selectedFiles.length; index += 1) {
      if (uploadSessionEpoch !== oneGuildSessionEpoch) {
        return;
      }
      const file = selectedFiles[index];
      try {
        const playlist = await api.uploadPlaylistAudio(file.name, file);
        if (uploadSessionEpoch !== oneGuildSessionEpoch) {
          return;
        }
        state.requestIds.playlist += 1;
        state.playlist = normalizePlaylist(playlist);
        uploadedCount += 1;
      } catch (error) {
        if (uploadSessionEpoch !== oneGuildSessionEpoch) {
          return;
        }
        failures.push(error instanceof Error ? error.message : `${file.name}を登録できませんでした。`);
      } finally {
        processedCount += 1;
        if (uploadSessionEpoch === oneGuildSessionEpoch && index + 1 < selectedFiles.length) {
          updateUploadProgress(selectedFiles[index + 1].name);
        }
      }
    }

    if (uploadSessionEpoch !== oneGuildSessionEpoch) {
      return;
    }
    if (uploadedCount) {
      state.playlistImportProgress = normalizePlaylistImportProgress({
        ...state.playlistImportProgress,
        source: "upload",
        phase: "complete",
        total: selectedFiles.length,
        processed: selectedFiles.length,
        importedCount: uploadedCount,
        skippedCount: failures.length,
        provider: "音声ファイル",
      });
      state.playlistMessage =
        failures.length
          ? `${uploadedCount}件の音声ファイルを取り込みました。${failures.length}件は追加できませんでした。`
          : `${uploadedCount}件の音声ファイルをプレイリストに取り込みました。`;
    } else {
      state.playlistError = failures[0] ?? "音声ファイルの登録に失敗しました。";
      state.playlistImportProgress = normalizePlaylistImportProgress({
        ...state.playlistImportProgress,
        source: "upload",
        phase: "failed",
      });
    }
  } finally {
    if (uploadSessionEpoch === oneGuildSessionEpoch) {
      state.playlistSaving = false;
      state.playlistDragActive = false;
      render({ force: true });
    }
  }
}

function playlistAudioFileExtension(file) {
  const filename = String(file?.name ?? "").trim().toLowerCase();
  const dotIndex = filename.lastIndexOf(".");
  const extension = dotIndex >= 0 ? filename.slice(dotIndex) : "";
  return PLAYLIST_AUDIO_FILE_EXTENSIONS.has(extension) ? extension : "";
}

async function deletePlaylistTrack(trackId) {
  state.playlistSaving = true;
  state.playlistError = null;
  state.playlistMessage = null;
  render();
  try {
    const playlist = await api.deletePlaylistTrack(trackId);
    state.playlist = normalizePlaylist(playlist);
  } catch (error) {
    state.playlistError = error instanceof Error ? error.message : "削除に失敗しました。";
  } finally {
    state.playlistSaving = false;
    render();
  }
}

function isHttpUrl(value) {
  return /^https?:\/\//i.test(String(value ?? "").trim());
}

function normalizeHostStatus(status) {
  const dataStats = {
    guild_settings_count: 0,
    tts_settings_count: 0,
    tts_voice_cache_count: 0,
    audit_log_bytes: 0,
    session_store_bytes: 0,
    host_control_log_bytes: 0,
    ...(status?.data_stats ?? {}),
  };
  return {
    ...status,
    api_latency_ms: Number(status?.api_latency_ms ?? 0),
    root_dir: status?.root_dir ?? "",
    data_dir_total_bytes: Number(status?.data_dir_total_bytes ?? 0),
    data_dir_used_bytes: Number(status?.data_dir_used_bytes ?? 0),
    data_stats: dataStats,
    database_files: normalizeHostDatabaseFiles(status?.database_files ?? status?.data_files, dataStats),
    configuration: {
      api_host: "",
      dashboard_allowed_origins: [],
      host_control_enabled: false,
      host_control_allowed_user_count: 0,
      jwt_access_token_minutes: 0,
      session_ttl_seconds: 0,
      upnp_lease_seconds: 0,
      ...(status?.configuration ?? {}),
    },
    bot_status: status?.bot_status
      ? {
          ...status.bot_status,
          guilds: normalizeBotGuilds(status.bot_status.guilds),
        }
      : null,
  };
}

function normalizeHostDatabaseFiles(files, dataStats = {}) {
  const source = Array.isArray(files)
    ? files
    : files && typeof files === "object"
      ? Object.entries(files).map(([path, value]) => (
          value && typeof value === "object"
            ? { path, ...value }
            : { path, size_bytes: value }
        ))
      : [];
  const normalized = source
    .map(normalizeHostDatabaseFile)
    .filter((file) => file.path && Number.isFinite(file.size_bytes));
  return sortHostDatabaseFiles(normalized.length ? normalized : fallbackHostDatabaseFiles(dataStats));
}

function normalizeHostDatabaseFile(file, index = 0) {
  const rawPath = String(file?.relative_path ?? file?.path ?? file?.name ?? "").trim();
  const path = rawPath || `database-file-${index + 1}`;
  const name = String(file?.name ?? path.split(/[\\/]/).pop() ?? path).trim() || path;
  const size = Number(file?.size_bytes ?? file?.bytes ?? file?.size ?? 0);
  return {
    path,
    name,
    category: normalizeHostDatabaseCategory(file?.category ?? file?.type ?? "", path),
    size_bytes: Number.isFinite(size) && size >= 0 ? size : 0,
    modified_at: file?.modified_at ?? file?.updated_at ?? file?.mtime ?? null,
    fallback: Boolean(file?.fallback),
  };
}

function fallbackHostDatabaseFiles(dataStats = {}) {
  return [
    {
      path: "api/audit_logs.jsonl",
      name: "audit_logs.jsonl",
      category: "logs",
      size_bytes: Number(dataStats.audit_log_bytes ?? 0),
      modified_at: null,
      fallback: true,
    },
    {
      path: "api/sessions.json",
      name: "sessions.json",
      category: "api",
      size_bytes: Number(dataStats.session_store_bytes ?? 0),
      modified_at: null,
      fallback: true,
    },
    {
      path: "api/host_control_logs.jsonl",
      name: "host_control_logs.jsonl",
      category: "logs",
      size_bytes: Number(dataStats.host_control_log_bytes ?? 0),
      modified_at: null,
      fallback: true,
    },
  ].filter((file) => Number.isFinite(file.size_bytes));
}

function normalizeHostDatabaseCategory(value, path = "") {
  const category = String(value ?? "").toLowerCase().trim();
  if (HOST_DATABASE_CATEGORIES.some((item) => item.id === category && item.id !== "all")) {
    return category;
  }
  const normalizedPath = String(path ?? "").replace(/\\/g, "/").toLowerCase();
  if (normalizedPath.includes("/guild_settings/") || normalizedPath.includes("settings")) {
    return "settings";
  }
  if (normalizedPath.includes("/playlists/") || normalizedPath.includes("playlist")) {
    return "playlist";
  }
  if (normalizedPath.includes("/runtime/") || normalizedPath.includes("bot_status")) {
    return "runtime";
  }
  if (normalizedPath.includes("/tts_data/") || normalizedPath.includes("tts")) {
    return "tts";
  }
  if (normalizedPath.includes("log")) {
    return "logs";
  }
  if (normalizedPath.startsWith("api/") || normalizedPath.includes("/api/")) {
    return "api";
  }
  return "other";
}

function sortHostDatabaseFiles(files) {
  return [...files].sort((left, right) => (
    right.size_bytes - left.size_bytes
    || left.category.localeCompare(right.category)
    || left.path.localeCompare(right.path)
  ));
}

function normalizeBotGuilds(guilds) {
  if (!Array.isArray(guilds)) {
    return [];
  }
  return guilds
    .map((guild) => ({
      id: String(guild?.id ?? ""),
      name: String(guild?.name ?? guild?.id ?? "Unknown Server"),
      icon_url: normalizeNullableString(guild?.icon_url),
      member_count: guild?.member_count == null ? null : Number(guild.member_count),
      owner_id: normalizeNullableString(guild?.owner_id),
      created_at: guild?.created_at ?? null,
      joined_at: guild?.joined_at ?? null,
      shard_id: guild?.shard_id == null ? null : Number(guild.shard_id),
    }))
    .filter((guild) => guild.id);
}

function normalizeServiceStatus(status) {
  const apiOnline = Boolean(status?.api_online);
  const botOnline = Boolean(status?.bot_online);
  const maintenance = apiOnline && Boolean(status?.maintenance ?? !botOnline);
  return {
    loading: false,
    apiOnline,
    botOnline,
    maintenance,
    botStale: Boolean(status?.bot_stale ?? !botOnline),
    botStatusUpdatedAt: status?.bot_status_updated_at ?? null,
    checkedAt: status?.checked_at ?? new Date().toISOString(),
    error: null,
  };
}

function serviceStatusRenderSignature(status) {
  return JSON.stringify({
    apiOnline: Boolean(status?.apiOnline),
    botOnline: Boolean(status?.botOnline),
    maintenance: Boolean(status?.maintenance),
    botStale: Boolean(status?.botStale),
    error: status?.error ?? null,
  });
}

function serviceMaintenanceActive() {
  return !state.serviceStatus.loading && state.serviceStatus.apiOnline && state.serviceStatus.maintenance;
}

function serviceUnavailableActive() {
  return !state.serviceStatus.loading && !state.serviceStatus.apiOnline;
}

function serviceBlockedActive() {
  return serviceUnavailableActive() || serviceMaintenanceActive();
}

function serviceCheckingActive() {
  return state.serviceStatus.loading && !state.user;
}

function authCheckingActive() {
  return Boolean(state.authChecking && getAuthToken() && !state.user);
}

function guardMaintenanceActive() {
  return (
    state.guard.source === "api-error" ||
    (Boolean(state.guard.loadedAt) && (!state.guard.status.online || state.guard.status.stale))
  );
}

function guardCheckingActive() {
  return state.guard.loading && !state.guard.loadedAt;
}

function guardStatusOnlyActive() {
  return guardCheckingActive() || guardMaintenanceActive();
}

function blockingLoadingContext() {
  if (state.activeProduct === "guard") {
    if (authCheckingActive()) {
      return { key: "guard", product: "guard", reason: "session" };
    }
    if (state.user && getAuthToken() && guardCheckingActive()) {
      return { key: "guard", product: "guard", reason: "guard" };
    }
    return null;
  }

  if ((state.serviceStatus.loading && !state.serviceStatus.checkedAt) || serviceCheckingActive()) {
    return { key: "one", product: "one", reason: "status" };
  }
  if (authCheckingActive()) {
    return { key: "one", product: "one", reason: "session" };
  }
  return null;
}

function syncConnectionLoadingUi(context, immediateExit = false) {
  if (context) {
    if (connectionLoadingUi.exitTimerId) {
      window.clearTimeout(connectionLoadingUi.exitTimerId);
      connectionLoadingUi.exitTimerId = null;
    }
    const starting = connectionLoadingUi.key !== context.key || ["hidden", "exiting"].includes(connectionLoadingUi.phase);
    connectionLoadingUi.key = context.key;
    connectionLoadingUi.product = context.product;
    connectionLoadingUi.reason = context.reason;
    if (starting) {
      if (connectionLoadingUi.delayTimerId) {
        window.clearTimeout(connectionLoadingUi.delayTimerId);
      }
      connectionLoadingUi.phase = "pending";
      connectionLoadingUi.delayTimerId = window.setTimeout(() => {
        connectionLoadingUi.delayTimerId = null;
        const current = blockingLoadingContext();
        if (!current || current.key !== connectionLoadingUi.key) {
          return;
        }
        connectionLoadingUi.product = current.product;
        connectionLoadingUi.reason = current.reason;
        connectionLoadingUi.phase = "visible";
        render({ force: true });
      }, TRANSIENT_LOADING_DELAY_MS);
    }
    return;
  }

  if (connectionLoadingUi.delayTimerId) {
    window.clearTimeout(connectionLoadingUi.delayTimerId);
    connectionLoadingUi.delayTimerId = null;
  }
  connectionLoadingUi.key = null;
  if (immediateExit || connectionLoadingUi.phase === "pending") {
    if (connectionLoadingUi.exitTimerId) {
      window.clearTimeout(connectionLoadingUi.exitTimerId);
      connectionLoadingUi.exitTimerId = null;
    }
    connectionLoadingUi.phase = "hidden";
    return;
  }
  if (connectionLoadingUi.phase !== "visible") {
    return;
  }
  connectionLoadingUi.phase = "exiting";
  connectionLoadingUi.exitTimerId = window.setTimeout(() => {
    connectionLoadingUi.exitTimerId = null;
    connectionLoadingUi.phase = "hidden";
    render({ force: true });
  }, CONNECTION_LOADING_EXIT_MS);
}

function syncDelayedLoadingUi(key, active) {
  let entry = delayedLoadingUi.get(key);
  if (!entry) {
    entry = { active: false, visible: false, timerId: null };
    delayedLoadingUi.set(key, entry);
  }
  entry.active = active;
  if (!active) {
    if (entry.timerId) {
      window.clearTimeout(entry.timerId);
      entry.timerId = null;
    }
    entry.visible = false;
    return false;
  }
  if (!entry.visible && !entry.timerId) {
    entry.timerId = window.setTimeout(() => {
      entry.timerId = null;
      if (!entry.active) {
        return;
      }
      entry.visible = true;
      render({ force: true });
    }, TRANSIENT_LOADING_DELAY_MS);
  }
  return entry.visible;
}

function delayedLoadingVisible(key) {
  return Boolean(delayedLoadingUi.get(key)?.visible);
}

function shouldAutoRefreshServiceStatus() {
  return !document.hidden;
}

function syncServiceStatusRefresh() {
  if (shouldAutoRefreshServiceStatus()) {
    if (!serviceStatusRefreshTimerId) {
      serviceStatusRefreshTimerId = window.setInterval(() => {
        if (!state.serviceStatus.loading && shouldAutoRefreshServiceStatus()) {
          void loadServiceStatus({ silent: true });
        }
      }, SERVICE_STATUS_REFRESH_INTERVAL_MS);
    }
    return;
  }
  if (serviceStatusRefreshTimerId) {
    window.clearInterval(serviceStatusRefreshTimerId);
    serviceStatusRefreshTimerId = null;
  }
}

function shouldAutoRefreshGuildOptions() {
  const view = activeSettingsView();
  return Boolean(
    state.activeProduct === "one" &&
      state.user &&
      state.selectedGuildId &&
      !state.loading &&
      !state.saving &&
      !document.hidden &&
      (view === "tts" || view === "features"),
  );
}

function syncGuildOptionsAutoRefresh() {
  if (shouldAutoRefreshGuildOptions()) {
    if (!guildOptionsRefreshTimerId) {
      guildOptionsRefreshTimerId = window.setInterval(() => {
        if (shouldAutoRefreshGuildOptions()) {
          void refreshSelectedGuildOptions({ silent: true });
        }
      }, GUILD_OPTIONS_REFRESH_INTERVAL_MS);
    }
    return;
  }
  if (guildOptionsRefreshTimerId) {
    window.clearInterval(guildOptionsRefreshTimerId);
    guildOptionsRefreshTimerId = null;
  }
}

function shouldAutoRefreshGuardStatus() {
  return Boolean(
    state.activeProduct === "guard" &&
      guardNetworkAvailable() &&
      !document.hidden,
  );
}

function guardNetworkAvailable() {
  return state.browserOnline && navigator.onLine !== false;
}

function apiErrorCode(status, payload) {
  if (isObject(payload)) {
    const detail = isObject(payload.detail) ? payload.detail : undefined;
    const candidate = payload.error_code ?? detail?.error_code ?? payload.code ?? payload.error;
    if (typeof candidate === "string" && candidate.trim()) {
      return candidate.trim().toUpperCase().replace(/[^A-Z0-9_.-]+/g, "_").slice(0, 80);
    }
  }
  return `HTTP_${status}`;
}

function syncGuardStatusRefresh() {
  if (shouldAutoRefreshGuardStatus()) {
    if (!guardStatusRefreshTimerId) {
      guardStatusRefreshTimerId = window.setInterval(() => {
        if (state.guard.loading || !shouldAutoRefreshGuardStatus()) {
          return;
        }
        if (state.user && getAuthToken()) {
          void ensureGuardDashboardReady({ reason: "interval", silent: true });
        } else if (!state.guard.publicStatus.loading) {
          void loadGuardPublicStatus({ silent: true });
        }
      }, GUARD_STATUS_REFRESH_INTERVAL_MS);
    }
    return;
  }
  if (guardStatusRefreshTimerId) {
    window.clearInterval(guardStatusRefreshTimerId);
    guardStatusRefreshTimerId = null;
  }
}

function shouldAutoRefreshHost() {
  return Boolean(
    state.user &&
      activeSettingsView() === "host" &&
      normalizedHostAdminTab() !== "playlists" &&
      !document.hidden,
  );
}

function syncHostAutoRefresh() {
  if (shouldAutoRefreshHost()) {
    if (!hostRefreshTimerId) {
      hostRefreshTimerId = window.setInterval(() => {
        if (!state.hostLoading && !state.hostActionRunning && shouldAutoRefreshHost()) {
          void loadHostData({ silent: true, keepMessage: true });
        }
      }, HOST_REFRESH_INTERVAL_MS);
    }
    return;
  }
  if (hostRefreshTimerId) {
    window.clearInterval(hostRefreshTimerId);
    hostRefreshTimerId = null;
  }
}

async function runHostAction(action) {
  state.hostActionRunning = action;
  state.hostError = null;
  state.hostMessage = null;
  render();

  try {
    const result = await api.hostAction(action);
    state.hostMessage = result?.message ?? "操作を実行しました。";
    await loadHostData({ silent: true, keepMessage: true });
  } catch (error) {
    state.hostError = error instanceof Error ? error.message : "管理者用操作に失敗しました。";
  } finally {
    state.hostActionRunning = null;
    render();
  }
}

async function createHostGuildInvite(guildId) {
  const resolvedGuildId = String(guildId ?? "");
  if (!resolvedGuildId) {
    return;
  }
  state.hostInviteRunning = resolvedGuildId;
  state.hostError = null;
  state.hostMessage = null;
  const pendingInviteWindow = openPendingInviteWindow();
  render();

  try {
    const invite = normalizeAdminGuildInvite(await api.createHostGuildInvite(resolvedGuildId));
    state.hostInviteLinks = { ...state.hostInviteLinks, [resolvedGuildId]: invite };
    state.hostMessage = `${invite.guild_name || "サーバー"} の招待リンクを作成しました。`;
    openInviteUrl(invite.invite_url, pendingInviteWindow);
  } catch (error) {
    closePendingInviteWindow(pendingInviteWindow);
    state.hostError = error instanceof Error ? error.message : "招待リンクを作成できませんでした。";
  } finally {
    state.hostInviteRunning = null;
    render();
  }
}

async function createGuardGuildInvite(guildId) {
  const resolvedGuildId = String(guildId ?? "");
  if (!resolvedGuildId) {
    return;
  }
  const guardSession = captureGuardSessionIdentity();
  if (!guardSession) {
    state.guard.adminError = "管理者ログインが必要です。";
    render();
    return;
  }
  state.guard.adminInviteRunning = resolvedGuildId;
  state.guard.adminError = null;
  state.guard.adminMessage = null;
  const pendingInviteWindow = openPendingInviteWindow();
  render();

  try {
    const invite = normalizeAdminGuildInvite(await guardCreateAdminGuildInvite(resolvedGuildId));
    if (!guardSessionIsCurrent(guardSession)) {
      closePendingInviteWindow(pendingInviteWindow);
      return;
    }
    state.guard.adminInviteLinks = { ...state.guard.adminInviteLinks, [resolvedGuildId]: invite };
    state.guard.adminMessage = `${invite.guild_name || "サーバー"} の招待リンクを作成しました。`;
    openInviteUrl(invite.invite_url, pendingInviteWindow);
  } catch (error) {
    closePendingInviteWindow(pendingInviteWindow);
    if (guardSessionIsCurrent(guardSession)) {
      state.guard.adminError = error instanceof Error ? error.message : "招待リンクを作成できませんでした。";
    }
  } finally {
    if (guardSessionIsCurrent(guardSession)) {
      state.guard.adminInviteRunning = null;
      render();
    }
  }
}

function captureGuardSessionIdentity() {
  const token = getAuthToken();
  const userId = String(state.user?.discord_user_id ?? state.user?.id ?? "");
  if (!token || !userId) {
    return null;
  }
  return {
    token,
    userId,
    generation: state.requestIds.guardSession,
  };
}

function guardSessionIsCurrent(session) {
  const userId = String(state.user?.discord_user_id ?? state.user?.id ?? "");
  return Boolean(
    session &&
      session.generation === state.requestIds.guardSession &&
      session.token === getAuthToken() &&
      session.userId === userId,
  );
}

function normalizeAdminGuildInvite(invite) {
  return {
    guild_id: String(invite?.guild_id ?? ""),
    guild_name: normalizeNullableString(invite?.guild_name),
    channel_id: String(invite?.channel_id ?? ""),
    channel_name: normalizeNullableString(invite?.channel_name),
    code: String(invite?.code ?? ""),
    invite_url: String(invite?.invite_url ?? ""),
    max_age: Number(invite?.max_age ?? 0),
    max_uses: Number(invite?.max_uses ?? 0),
    temporary: Boolean(invite?.temporary),
  };
}

function openPendingInviteWindow() {
  try {
    const inviteWindow = window.open("about:blank", "_blank");
    if (inviteWindow) {
      inviteWindow.opener = null;
    }
    return inviteWindow;
  } catch {
    return null;
  }
}

function closePendingInviteWindow(inviteWindow) {
  try {
    inviteWindow?.close();
  } catch {
    // Ignore browser popup policy errors.
  }
}

function openInviteUrl(url, inviteWindow = null) {
  const inviteUrl = String(url ?? "").trim();
  if (!inviteUrl) {
    closePendingInviteWindow(inviteWindow);
    return;
  }
  if (inviteWindow) {
    inviteWindow.location.href = inviteUrl;
    return;
  }
  window.open(inviteUrl, "_blank", "noopener");
}

function normalizeDashboardSettings(settings) {
  return {
    ...settings,
    tts_enabled: Boolean(settings.tts_enabled),
    tts_engine: TTS_ENGINE_FIXED,
    tts_pitch: clampNumber(settings.tts_pitch ?? 0, -1, 1),
    tts_intonation: clampNumber(settings.tts_intonation ?? 1, 0, 2),
    tts_max_text_length: clampInteger(
      settings.tts_max_text_length ?? TTS_TEXT_LENGTH_DEFAULT,
      TTS_TEXT_LENGTH_MIN,
      TTS_TEXT_LENGTH_MAX,
    ),
    tts_read_sender: settings.tts_read_sender !== false,
    tts_keep_panel_bottom: Boolean(settings.tts_keep_panel_bottom),
    user_dictionary: Array.isArray(settings.user_dictionary) ? settings.user_dictionary : [],
    auto_join_rules: Array.isArray(settings.auto_join_rules)
      ? settings.auto_join_rules.map(normalizeAutoJoinRule)
      : [],
  };
}

function normalizeAutoJoinRule(rule) {
  return {
    voice_channel_id: rule?.voice_channel_id ?? "",
    text_channel_id: rule?.text_channel_id ?? "",
    read_voice_channel_chat: Boolean(rule?.read_voice_channel_chat),
  };
}

function normalizeFeatureSettings(featureSettings) {
  return {
    ...featureSettings,
    operator_notices: normalizeOperatorNoticeSettings(featureSettings?.operator_notices),
    welcome_message: normalizeWelcomeMessageSettings(featureSettings?.welcome_message),
    leave_message: normalizeWelcomeMessageSettings(featureSettings?.leave_message),
    global_chat_channel_id: normalizeNullableString(featureSettings?.global_chat_channel_id) ?? "",
    fortune_channel_id: normalizeNullableString(featureSettings?.fortune_channel_id) ?? "",
    sticky_messages: Array.isArray(featureSettings?.sticky_messages)
      ? featureSettings.sticky_messages
      : [],
    vc_notification: normalizeVcNotificationSettings(featureSettings?.vc_notification),
    bump_rank: normalizeBumpRankSettings(featureSettings?.bump_rank),
    temporary_voice: normalizeTemporaryVoiceSettings(featureSettings?.temporary_voice),
    ticket: normalizeTicketSettings(featureSettings?.ticket),
    role_panel: normalizeRolePanelSettings(featureSettings?.role_panel),
    lofi_bgm: typeof window !== "undefined" && window.DiscatUpgrades
      ? window.DiscatUpgrades.normalizeLofiBgmSettings(featureSettings?.lofi_bgm)
      : (featureSettings?.lofi_bgm ?? null),
  };
}

function normalizePlaylist(playlist) {
  const tracks = Array.isArray(playlist?.tracks) ? playlist.tracks.map(normalizePlaylistTrack) : [];
  const activePlaylistId = String(playlist?.active_playlist_id ?? "default").trim() || "default";
  const playlists = Array.isArray(playlist?.playlists) && playlist.playlists.length > 0
    ? playlist.playlists.map((item) => ({
        id: String(item?.id ?? "default"),
        name: String(item?.name ?? "マイプレイリスト"),
        shared_guild_ids: Array.isArray(item?.shared_guild_ids) ? item.shared_guild_ids.map((gid) => String(gid)) : [],
        track_count: Number.isFinite(Number(item?.track_count))
          ? Number(item.track_count)
          : (Array.isArray(item?.tracks) ? item.tracks.length : 0),
        tracks: Array.isArray(item?.tracks) ? item.tracks.map(normalizePlaylistTrack) : [],
        created_at: item?.created_at ?? null,
        updated_at: item?.updated_at ?? null,
      }))
    : [{
        id: activePlaylistId,
        name: "マイプレイリスト",
        shared_guild_ids: [],
        track_count: tracks.length,
        tracks,
        created_at: null,
        updated_at: playlist?.updated_at ?? null,
      }];
  return {
    user_id: String(playlist?.user_id ?? state.user?.discord_user_id ?? ""),
    active_playlist_id: activePlaylistId,
    playlists,
    tracks,
    updated_at: playlist?.updated_at ?? null,
    // Every playlist response carries freshly issued preview media tokens.
    received_at: playlist ? Date.now() : 0,
  };
}

function normalizePlaylistSearchResults(results) {
  return Array.isArray(results)
    ? results
        .map((result) => ({
          title: String(result?.title ?? "Untitled"),
          webpage_url: normalizeNullableString(result?.webpage_url),
          duration: Number.isFinite(Number(result?.duration)) ? Number(result.duration) : null,
          thumbnail: normalizeNullableString(result?.thumbnail),
          source_label: normalizeNullableString(result?.source_label) || "YouTube",
        }))
        .filter((result) => result.webpage_url)
    : [];
}

function normalizeAdminPlaylists(playlists) {
  return Array.isArray(playlists)
    ? playlists
        .map((playlist) => ({
          user_id: String(playlist?.user_id ?? ""),
          username: normalizeNullableString(playlist?.username),
          avatar_url: normalizeNullableString(playlist?.avatar_url),
          tracks: Array.isArray(playlist?.tracks) ? playlist.tracks.map(normalizePlaylistTrack) : [],
          updated_at: playlist?.updated_at ?? null,
        }))
        .filter((playlist) => playlist.user_id)
    : [];
}

function normalizeUserActivity(activity) {
  return {
    user_id: String(activity?.user_id ?? state.user?.discord_user_id ?? ""),
    generated_at: activity?.generated_at ?? null,
    daily: normalizeUserActivityPoints(activity?.daily).slice(-ACTIVITY_POINT_LIMITS.daily),
    weekly: normalizeUserActivityPoints(activity?.weekly).slice(-ACTIVITY_POINT_LIMITS.weekly),
    monthly: normalizeUserActivityPoints(activity?.monthly).slice(-ACTIVITY_POINT_LIMITS.monthly),
  };
}

function normalizeUserActivityPoints(points) {
  return Array.isArray(points)
    ? points.map(normalizeUserActivityPoint).sort(compareUserActivityPoints)
    : [];
}

function compareUserActivityPoints(left, right) {
  const leftKey = left.start_date || left.label;
  const rightKey = right.start_date || right.label;
  return leftKey.localeCompare(rightKey);
}

function normalizeUserActivityPoint(point) {
  return {
    label: String(point?.label ?? ""),
    start_date: String(point?.start_date ?? ""),
    end_date: String(point?.end_date ?? ""),
    vc_seconds: Math.max(0, Math.trunc(Number(point?.vc_seconds) || 0)),
    message_count: Math.max(0, Math.trunc(Number(point?.message_count) || 0)),
    character_count: Math.max(0, Math.trunc(Number(point?.character_count) || 0)),
  };
}

function normalizeGuildRankings(rankings) {
  const period = normalizeRankingPeriod(rankings?.period ?? state.activeRankingPeriod);
  return {
    guild_id: String(rankings?.guild_id ?? state.selectedGuildId ?? ""),
    generated_at: normalizeNullableString(rankings?.generated_at),
    period,
    start_date: String(rankings?.start_date ?? ""),
    end_date: String(rankings?.end_date ?? ""),
    active_sources: normalizeActiveRankingSources(rankings?.active_sources),
    active: normalizeGuildRankingEntries(rankings?.active),
    text: normalizeGuildRankingEntries(rankings?.text),
    message: normalizeGuildRankingEntries(rankings?.message),
    vc: normalizeGuildRankingEntries(rankings?.vc),
    bump: normalizeGuildRankingEntries(rankings?.bump),
  };
}

function normalizeGuildRankingEntries(entries) {
  return Array.isArray(entries)
    ? entries.map(normalizeGuildRankingEntry).filter((entry) => entry.user_id && entry.points > 0)
    : [];
}

function normalizeGuildRankingEntry(entry) {
  return {
    rank: Math.max(0, Math.trunc(Number(entry?.rank) || 0)),
    user_id: String(entry?.user_id ?? ""),
    display_name: normalizeNullableString(entry?.display_name),
    points: Math.max(0, Math.trunc(Number(entry?.points) || 0)),
    message_count: Math.max(0, Math.trunc(Number(entry?.message_count) || 0)),
    character_count: Math.max(0, Math.trunc(Number(entry?.character_count) || 0)),
    vc_seconds: Math.max(0, Math.trunc(Number(entry?.vc_seconds) || 0)),
    bump_count: Math.max(0, Math.trunc(Number(entry?.bump_count) || 0)),
    bump_points: Math.max(0, Math.trunc(Number(entry?.bump_points ?? entry?.bump_count) || 0)),
  };
}

function normalizeActiveRankingSources(sources) {
  if (!Array.isArray(sources)) {
    return [...DEFAULT_ACTIVE_RANKING_SOURCES];
  }
  const selected = [];
  for (const source of sources) {
    const id = String(source ?? "").trim();
    if (ACTIVE_RANKING_SOURCES.some((item) => item.id === id) && !selected.includes(id)) {
      selected.push(id);
    }
  }
  return selected;
}

function sameStringList(left, right) {
  if (left.length !== right.length) {
    return false;
  }
  return left.every((value, index) => value === right[index]);
}

function normalizeRankingPeriod(value) {
  const period = String(value ?? "daily");
  return RANKING_PERIODS.some((item) => item.id === period) ? period : "daily";
}

function normalizePlaylistTrack(track) {
  return {
    id: String(track?.id ?? ""),
    source_type: track?.source_type === "upload" ? "upload" : "url",
    title: String(track?.title ?? "Untitled"),
    webpage_url: normalizeNullableString(track?.webpage_url),
    duration: Number.isFinite(Number(track?.duration)) ? Number(track.duration) : null,
    thumbnail: normalizeNullableString(track?.thumbnail),
    preview_url: normalizeNullableString(track?.preview_url),
    original_filename: normalizeNullableString(track?.original_filename),
    created_at: track?.created_at ?? null,
  };
}

function normalizeWelcomeMessageSettings(settings) {
  const base = {
    enabled: Boolean(settings?.enabled),
    channel_id: normalizeNullableString(settings?.channel_id) ?? "",
    message: String(settings?.message ?? "").trim(),
  };
  const richKeys = [
    "use_embed",
    "embed_title",
    "embed_color",
    "embed_footer",
    "embed_thumbnail_avatar",
    "embed_image_url",
    "card_enabled",
    "card_subtitle",
    "auto_role_id",
  ];
  const hasRich = settings && typeof settings === "object" && richKeys.some((key) => key in settings);
  if (!hasRich) {
    return base;
  }
  const colorRaw = String(settings?.embed_color ?? "#5865F2").trim();
  const embedColor = /^#[0-9a-fA-F]{6}$/.test(colorRaw) ? colorRaw.toUpperCase() : "#5865F2";
  return {
    ...base,
    use_embed: Boolean(settings?.use_embed),
    embed_title: String(settings?.embed_title ?? "").trim().slice(0, 256),
    embed_color: embedColor,
    embed_footer: String(settings?.embed_footer ?? "").trim().slice(0, 200),
    embed_thumbnail_avatar: settings?.embed_thumbnail_avatar !== false,
    embed_image_url: String(settings?.embed_image_url ?? "").trim().slice(0, 500),
    card_enabled: Boolean(settings?.card_enabled),
    card_subtitle: String(settings?.card_subtitle ?? "").trim().slice(0, 120),
    auto_role_id: normalizeNullableString(settings?.auto_role_id) ?? "",
  };
}

function normalizeVcNotificationSettings(settings) {
  return {
    reaction_channel_id: normalizeNullableString(settings?.reaction_channel_id) ?? "",
    notification_channel_id: normalizeNullableString(settings?.notification_channel_id) ?? "",
    reaction_message_id: normalizeNullableString(settings?.reaction_message_id) ?? "",
    emoji: VC_NOTIFICATION_REACTION_EMOJI,
    role_id: normalizeNullableString(settings?.role_id) ?? "",
  };
}

function normalizeBumpRankSettings(settings) {
  return {
    channel_id: normalizeNullableString(settings?.channel_id) ?? "",
    role_id: normalizeNullableString(settings?.role_id) ?? "",
    reset_interval: normalizeBumpRankResetInterval(settings?.reset_interval),
    ranking_channel_id: normalizeNullableString(settings?.ranking_channel_id) ?? "",
    active_ranking_sources: normalizeActiveRankingSources(settings?.active_ranking_sources),
    total_bumps: Math.max(0, Math.trunc(Number(settings?.total_bumps) || 0)),
    next_bump_at: normalizeNullableString(settings?.next_bump_at),
    last_bump_at: normalizeNullableString(settings?.last_bump_at),
    next_reset_at: normalizeNullableString(settings?.next_reset_at),
    last_reset_at: normalizeNullableString(settings?.last_reset_at),
  };
}

function normalizeTemporaryVoiceSettings(settings) {
  const bitrate = Number(settings?.bitrate);
  return {
    trigger_channel_id: normalizeNullableString(settings?.trigger_channel_id) ?? "",
    category_id: normalizeNullableString(settings?.category_id) ?? "",
    default_name_template: String(settings?.default_name_template ?? "{user}のVC").trim() || "{user}のVC",
    user_limit: clampInteger(settings?.user_limit ?? 0, 0, 99),
    bitrate: Number.isFinite(bitrate) && bitrate > 0 ? clampInteger(bitrate, 8000, 384000) : null,
    auto_tts: settings?.auto_tts === true,
  };
}

function normalizeTicketSettings(settings) {
  const cooldownSeconds = Number(settings?.staff_call_cooldown_seconds);
  return {
    category_id: normalizeNullableString(settings?.category_id) ?? "",
    staff_role_id: normalizeNullableString(settings?.staff_role_id) ?? "",
    log_channel_id: normalizeNullableString(settings?.log_channel_id) ?? "",
    panel_channel_id: normalizeNullableString(settings?.panel_channel_id) ?? "",
    panel_message_id: normalizeNullableString(settings?.panel_message_id) ?? "",
    panel_title: String(settings?.panel_title ?? TICKET_PANEL_DEFAULT_TITLE).trim() || TICKET_PANEL_DEFAULT_TITLE,
    panel_description:
      String(settings?.panel_description ?? TICKET_PANEL_DEFAULT_DESCRIPTION).trim()
      || TICKET_PANEL_DEFAULT_DESCRIPTION,
    creator_can_close: settings?.creator_can_close !== false,
    staff_call_cooldown_seconds: Number.isFinite(cooldownSeconds)
      ? clampInteger(cooldownSeconds, 60, 86400)
      : TICKET_CALL_COOLDOWN_MINUTES_DEFAULT * 60,
    next_number: Math.max(1, Math.trunc(Number(settings?.next_number) || 1)),
  };
}

function normalizeRolePanelOption(option) {
  return {
    emoji: String(option?.emoji ?? "").trim(),
    role_id: normalizeNullableString(option?.role_id) ?? "",
    label: String(option?.label ?? "").trim().slice(0, 80),
  };
}

function normalizeRolePanelSettings(settings) {
  const styleRaw = String(settings?.panel_style ?? "reaction").trim().toLowerCase();
  const modeRaw = String(settings?.selection_mode ?? "multi").trim().toLowerCase();
  const maxRaw = settings?.max_roles;
  const maxNum = maxRaw === "" || maxRaw === null || maxRaw === undefined ? null : Math.trunc(Number(maxRaw));
  return {
    channel_id: normalizeNullableString(settings?.channel_id) ?? "",
    message_id: normalizeNullableString(settings?.message_id) ?? "",
    theme: String(settings?.theme ?? ROLE_PANEL_DEFAULT_THEME).trim() || ROLE_PANEL_DEFAULT_THEME,
    panel_style: ["reaction", "button", "select"].includes(styleRaw) ? styleRaw : "reaction",
    selection_mode: ["multi", "single"].includes(modeRaw) ? modeRaw : "multi",
    max_roles: Number.isFinite(maxNum) && maxNum >= 1 && maxNum <= 25 ? maxNum : null,
    description: String(settings?.description ?? "").trim().slice(0, 500),
    options: Array.isArray(settings?.options)
      ? settings.options.slice(0, ROLE_PANEL_MAX_OPTIONS).map(normalizeRolePanelOption)
      : [],
  };
}

function normalizeBumpRankResetInterval(value) {
  const interval = String(value ?? "none");
  return BUMP_RANK_RESET_INTERVALS.some((item) => item.id === interval) ? interval : "none";
}

function cloneState(value) {
  return value == null ? value : JSON.parse(JSON.stringify(value));
}

function rememberSavedSettings(settings) {
  state.settings = normalizeDashboardSettings(settings);
  state.savedSettings = cloneState(state.settings);
  state.dirtyViews.tts = false;
}

function rememberSavedFeatureSettings(featureSettings) {
  state.featureSettings = normalizeFeatureSettings(featureSettings);
  state.savedFeatureSettings = cloneState(state.featureSettings);
  state.dirtyViews.features = false;
}

function resetDirtyViews() {
  state.dirtyViews = {
    tts: false,
    features: false,
    guardVerification: false,
    guardInvitation: false,
    guardOperatorNotices: false,
    guardModeration: false,
    guardLogging: false,
    guardRisk: false,
  };
  clearPendingNavigation();
}

function comparableSettings(settings) {
  if (!settings) {
    return null;
  }
  return {
    tts_enabled: Boolean(settings.tts_enabled),
    tts_engine: TTS_ENGINE_FIXED,
    tts_speaker: settings.tts_speaker,
    tts_volume: settings.tts_volume,
    tts_speed: settings.tts_speed,
    tts_pitch: clampNumber(settings.tts_pitch, -1, 1),
    tts_intonation: clampNumber(settings.tts_intonation, 0, 2),
    tts_max_text_length: clampInteger(
      settings.tts_max_text_length,
      TTS_TEXT_LENGTH_MIN,
      TTS_TEXT_LENGTH_MAX,
    ),
    tts_read_sender: settings.tts_read_sender !== false,
    tts_keep_panel_bottom: Boolean(settings.tts_keep_panel_bottom),
    voice_join_announce_enabled: settings.voice_join_announce_enabled,
    voice_move_announce_enabled: settings.voice_move_announce_enabled,
    user_dictionary: (settings.user_dictionary ?? []).map((entry) => ({
      word: entry.word,
      reading: entry.reading,
    })),
    auto_join_rules: (settings.auto_join_rules ?? []).map((rule) => ({
      voice_channel_id: rule.voice_channel_id,
      text_channel_id: rule.text_channel_id ?? "",
      read_voice_channel_chat: Boolean(rule.read_voice_channel_chat),
    })),
  };
}

function comparableFeatureSettings(featureSettings) {
  if (!featureSettings) {
    return null;
  }
  const vcNotification = comparableVcNotificationSettings(featureSettings.vc_notification);
  const bumpRank = comparableBumpRankSettings(featureSettings.bump_rank);
  const temporaryVoice = comparableTemporaryVoiceSettings(featureSettings.temporary_voice);
  const ticket = comparableTicketSettings(featureSettings.ticket);
  const rolePanel = comparableRolePanelSettings(featureSettings.role_panel);
  return {
    operator_notices: normalizeOperatorNoticeSettings(featureSettings.operator_notices),
    welcome_message: comparableWelcomeMessageSettings(featureSettings.welcome_message),
    leave_message: comparableWelcomeMessageSettings(featureSettings.leave_message),
    global_chat_channel_id: normalizeNullableString(featureSettings.global_chat_channel_id),
    fortune_channel_id: normalizeNullableString(featureSettings.fortune_channel_id),
    sticky_messages: (featureSettings.sticky_messages ?? []).map((rule) => ({
      channel_id: rule.channel_id,
      content: rule.content,
    })),
    vc_notification: vcNotification,
    bump_rank: bumpRank,
    temporary_voice: temporaryVoice,
    ticket,
    role_panel: rolePanel,
    lofi_bgm: typeof window !== "undefined" && window.DiscatUpgrades
      ? window.DiscatUpgrades.buildLofiBgmPatch(featureSettings.lofi_bgm)
      : null,
  };
}

function comparableWelcomeMessageSettings(settings) {
  const normalized = normalizeWelcomeMessageSettings(settings);
  const hasRich = "use_embed" in normalized;
  const hasAny = Boolean(
    normalized.enabled
      || normalized.channel_id
      || normalized.message
      || (hasRich && (normalized.use_embed || normalized.embed_title || normalized.embed_footer || normalized.embed_image_url || normalized.card_enabled || normalized.card_subtitle || normalized.auto_role_id)),
  );
  if (!hasAny) {
    return null;
  }
  return {
    enabled: normalized.enabled,
    channel_id: normalizeNullableString(normalized.channel_id),
    message: normalized.message,
    ...(hasRich
      ? {
          use_embed: Boolean(normalized.use_embed),
          embed_title: normalized.embed_title || "",
          embed_color: normalized.embed_color || "#5865F2",
          embed_footer: normalized.embed_footer || "",
          embed_thumbnail_avatar: normalized.embed_thumbnail_avatar !== false,
          embed_image_url: normalized.embed_image_url || "",
          card_enabled: Boolean(normalized.card_enabled),
          card_subtitle: normalized.card_subtitle || "",
          auto_role_id: normalizeNullableString(normalized.auto_role_id),
        }
      : {}),
  };
}

function comparableVcNotificationSettings(settings) {
  const normalized = normalizeVcNotificationSettings(settings);
  const hasAnyValue = Boolean(
    normalized.reaction_channel_id
      || normalized.notification_channel_id
      || normalized.reaction_message_id
      || normalized.role_id,
  );
  if (!hasAnyValue) {
    return null;
  }
  return {
    reaction_channel_id: normalizeNullableString(normalized.reaction_channel_id),
    notification_channel_id: normalizeNullableString(normalized.notification_channel_id),
    reaction_message_id: normalizeNullableString(normalized.reaction_message_id),
    emoji: normalized.emoji,
    role_id: normalizeNullableString(normalized.role_id),
  };
}

function comparableTemporaryVoiceSettings(settings) {
  const normalized = normalizeTemporaryVoiceSettings(settings);
  const hasAnyValue = Boolean(
    normalized.trigger_channel_id
      || normalized.category_id
      || normalized.default_name_template !== "{user}のVC"
      || normalized.user_limit
      || normalized.bitrate
      || normalized.auto_tts,
  );
  if (!hasAnyValue) {
    return null;
  }
  return {
    trigger_channel_id: normalizeNullableString(normalized.trigger_channel_id),
    category_id: normalizeNullableString(normalized.category_id),
    default_name_template: normalized.default_name_template,
    user_limit: normalized.user_limit,
    bitrate: normalized.bitrate,
    auto_tts: normalized.auto_tts,
  };
}

function comparableTicketSettings(settings) {
  const normalized = normalizeTicketSettings(settings);
  const hasAnyValue = Boolean(
    normalized.category_id
      || normalized.staff_role_id
      || normalized.log_channel_id
      || normalized.panel_channel_id
      || normalized.panel_message_id
      || normalized.panel_title !== TICKET_PANEL_DEFAULT_TITLE
      || normalized.panel_description !== TICKET_PANEL_DEFAULT_DESCRIPTION
      || normalized.creator_can_close !== true
      || normalized.staff_call_cooldown_seconds !== TICKET_CALL_COOLDOWN_MINUTES_DEFAULT * 60
      || normalized.next_number !== 1,
  );
  if (!hasAnyValue) {
    return null;
  }
  return {
    category_id: normalizeNullableString(normalized.category_id),
    staff_role_id: normalizeNullableString(normalized.staff_role_id),
    log_channel_id: normalizeNullableString(normalized.log_channel_id),
    panel_channel_id: normalizeNullableString(normalized.panel_channel_id),
    panel_message_id: normalizeNullableString(normalized.panel_message_id),
    panel_title: normalized.panel_title,
    panel_description: normalized.panel_description,
    creator_can_close: normalized.creator_can_close,
    staff_call_cooldown_seconds: normalized.staff_call_cooldown_seconds,
    next_number: normalized.next_number,
  };
}

function comparableRolePanelSettings(settings) {
  const normalized = normalizeRolePanelSettings(settings);
  const options = normalized.options
    .filter((option) => option.emoji && option.role_id)
    .map((option) => ({
      emoji: option.emoji,
      role_id: option.role_id,
      ...(option.label ? { label: option.label } : {}),
    }));
  const hasAnyValue = Boolean(
    normalized.channel_id
      || normalized.message_id
      || options.length
      || normalized.theme !== ROLE_PANEL_DEFAULT_THEME
      || normalized.panel_style !== "reaction"
      || normalized.selection_mode !== "multi"
      || normalized.max_roles !== null
      || normalized.description,
  );
  if (!hasAnyValue) {
    return null;
  }
  return {
    channel_id: normalizeNullableString(normalized.channel_id),
    message_id: normalizeNullableString(normalized.message_id),
    theme: normalized.theme,
    panel_style: normalized.panel_style,
    selection_mode: normalized.selection_mode,
    max_roles: normalized.max_roles,
    description: normalized.description,
    options,
  };
}

function normalizeGuardVerificationForm(form) {
  return {
    guild_id: String(form?.guild_id ?? ""),
    enabled: form?.enabled !== false,
    button_channel_lock_enabled: form?.button_channel_lock_enabled !== false,
    button_channel_id: String(form?.button_channel_id ?? ""),
    log_channel_id: String(form?.log_channel_id ?? ""),
    role_id: String(form?.role_id ?? ""),
    duplicate_action: normalizeGuardDuplicateAction(form?.duplicate_action),
    restricted_guild_check_enabled: form?.restricted_guild_check_enabled !== false,
  };
}

function guardVerificationFormFromSettings(guildId) {
  const resolvedGuildId = String(guildId ?? "");
  const settings = state.guard.verificationSettings.find((item) => item.guild_id === resolvedGuildId);
  return normalizeGuardVerificationForm({
    guild_id: resolvedGuildId,
    enabled: settings?.enabled ?? true,
    button_channel_lock_enabled: settings?.button_channel_lock_enabled ?? true,
    button_channel_id: settings?.button_channel_id ?? "",
    log_channel_id: settings?.log_channel_id ?? "",
    role_id: settings?.role_id ?? "",
    duplicate_action: settings?.duplicate_action ?? "notify",
    restricted_guild_check_enabled: settings?.restricted_guild_check_enabled ?? true,
  });
}

function guardInvitationFormFromSettings(guildId) {
  const resolvedGuildId = String(guildId ?? "");
  const settings = state.guard.invitationSettings.find((item) => item.guild_id === resolvedGuildId);
  return normalizeGuardInvitationForm({
    guild_id: resolvedGuildId,
    enabled: settings?.enabled ?? false,
    dm_warning_enabled: settings?.dm_warning_enabled ?? true,
  });
}

function guardBotCheckFormFromSettings(guildId) {
  const resolvedGuildId = String(guildId ?? "");
  const settings = state.guard.botCheckSettings.find((item) => item.guild_id === resolvedGuildId);
  return normalizeGuardBotCheckForm({
    guild_id: resolvedGuildId,
    enabled: settings?.enabled ?? false,
    required_approvals: settings?.required_approvals ?? 1,
  });
}

function guardSecurityFormFromSettings(guildId) {
  const resolvedGuildId = String(guildId ?? "");
  const settings = Array.isArray(state.guard.securitySettings)
    ? state.guard.securitySettings.find((item) => item.guild_id === resolvedGuildId)
    : null;
  return normalizeGuardSecurityForm({
    ...(settings ?? defaultGuardSecurityForm(resolvedGuildId)),
    guild_id: resolvedGuildId,
  });
}

function guardOperatorNoticesFormFromSettings(guildId) {
  const resolvedGuildId = String(guildId ?? "");
  const settings = state.guard.operatorNoticesSettings.find((item) => item.guild_id === resolvedGuildId);
  return normalizeGuardOperatorNoticesForm({
    guild_id: resolvedGuildId,
    enabled: settings?.enabled ?? true,
    channel_id: settings?.channel_id ?? null,
  });
}

function guardModerationFormFromSettings(guildId) {
  const resolvedGuildId = String(guildId ?? "");
  const settings = state.guard.moderationSettings.find((item) => item.guild_id === resolvedGuildId);
  return normalizeGuardModerationForm({
    guild_id: resolvedGuildId,
    external_apps_blocked: settings?.external_apps_blocked ?? false,
    features: settings?.features ?? {},
    ...Object.fromEntries(
      GUARD_MODERATION_TRUST_FIELDS.map((field) => [field.id, settings?.[field.id] ?? []]),
    ),
  });
}

function guardLoggingFormFromSettings(guildId) {
  const resolvedGuildId = String(guildId ?? "");
  const settings = state.guard.loggingSettings.find((item) => item.guild_id === resolvedGuildId);
  return normalizeGuardLoggingForm({
    guild_id: resolvedGuildId,
    events: settings?.events ?? {},
  });
}

function rememberSavedGuardVerificationForm(form) {
  const normalized = normalizeGuardVerificationForm(form);
  state.guard.verificationForm = cloneState(normalized);
  state.guard.savedVerificationForm = cloneState(normalized);
  state.dirtyViews.guardVerification = false;
}

function rememberSavedGuardModerationForm(form) {
  const normalized = normalizeGuardModerationForm(form);
  state.guard.moderationForm = cloneState(normalized);
  state.guard.savedModerationForm = cloneState(normalized);
  state.dirtyViews.guardModeration = false;
}

function rememberSavedGuardLoggingForm(form) {
  const normalized = normalizeGuardLoggingForm(form);
  state.guard.loggingForm = cloneState(normalized);
  state.guard.savedLoggingForm = cloneState(normalized);
  state.dirtyViews.guardLogging = false;
}

function rememberSavedGuardInvitationForm(form) {
  const normalized = normalizeGuardInvitationForm(form);
  state.guard.invitationForm = cloneState(normalized);
  state.guard.savedInvitationForm = cloneState(normalized);
  state.dirtyViews.guardInvitation = false;
}

function rememberSavedGuardBotCheckForm(form) {
  const normalized = normalizeGuardBotCheckForm(form);
  state.guard.botCheckForm = cloneState(normalized);
  state.guard.savedBotCheckForm = cloneState(normalized);
  state.dirtyViews.guardBotCheck = false;
}

function rememberSavedGuardSecurityForm(form) {
  const normalized = normalizeGuardSecurityForm(form);
  state.guard.securityForm = cloneState(normalized);
  state.guard.savedSecurityForm = cloneState(normalized);
  state.dirtyViews.guardSecurity = false;
}

function rememberSavedGuardOperatorNoticesForm(form) {
  const normalized = normalizeGuardOperatorNoticesForm(form);
  state.guard.operatorNoticesForm = cloneState(normalized);
  state.guard.savedOperatorNoticesForm = cloneState(normalized);
  state.dirtyViews.guardOperatorNotices = false;
}

function rememberSavedGuardRiskForm(form) {
  const normalized = normalizeGuardRiskForm(form);
  state.guard.riskForm = cloneState(normalized);
  state.guard.savedRiskForm = cloneState(normalized);
  state.dirtyViews.guardRisk = false;
}

function comparableGuardVerificationForm(form) {
  if (!form) {
    return null;
  }
  return normalizeGuardVerificationForm(form);
}

function comparableGuardModerationForm(form) {
  if (!form) {
    return null;
  }
  return normalizeGuardModerationForm(form);
}

function comparableGuardLoggingForm(form) {
  if (!form) {
    return null;
  }
  return normalizeGuardLoggingForm(form);
}

function comparableGuardInvitationForm(form) {
  if (!form) {
    return null;
  }
  return normalizeGuardInvitationForm(form);
}

function comparableGuardBotCheckForm(form) {
  return form ? normalizeGuardBotCheckForm(form) : null;
}

function comparableGuardSecurityForm(form) {
  return form ? normalizeGuardSecurityForm(form) : null;
}

function comparableGuardOperatorNoticesForm(form) {
  if (!form) {
    return null;
  }
  return normalizeGuardOperatorNoticesForm(form);
}

function comparableGuardRiskForm(form) {
  if (!form) {
    return null;
  }
  return normalizeGuardRiskForm(form);
}

function updateDirtyState(view) {
  if (view === "guardVerification") {
    state.dirtyViews.guardVerification =
      JSON.stringify(comparableGuardVerificationForm(state.guard.verificationForm)) !==
      JSON.stringify(comparableGuardVerificationForm(state.guard.savedVerificationForm));
  } else if (view === "guardInvitation") {
    state.dirtyViews.guardInvitation =
      JSON.stringify(comparableGuardInvitationForm(state.guard.invitationForm)) !==
      JSON.stringify(comparableGuardInvitationForm(state.guard.savedInvitationForm));
  } else if (view === "guardBotCheck") {
    state.dirtyViews.guardBotCheck =
      JSON.stringify(comparableGuardBotCheckForm(state.guard.botCheckForm)) !==
      JSON.stringify(comparableGuardBotCheckForm(state.guard.savedBotCheckForm));
  } else if (view === "guardSecurity") {
    state.dirtyViews.guardSecurity =
      JSON.stringify(comparableGuardSecurityForm(state.guard.securityForm)) !==
      JSON.stringify(comparableGuardSecurityForm(state.guard.savedSecurityForm));
  } else if (view === "guardOperatorNotices") {
    state.dirtyViews.guardOperatorNotices =
      JSON.stringify(comparableGuardOperatorNoticesForm(state.guard.operatorNoticesForm)) !==
      JSON.stringify(comparableGuardOperatorNoticesForm(state.guard.savedOperatorNoticesForm));
  } else if (view === "guardModeration") {
    state.dirtyViews.guardModeration =
      JSON.stringify(comparableGuardModerationForm(state.guard.moderationForm)) !==
      JSON.stringify(comparableGuardModerationForm(state.guard.savedModerationForm));
  } else if (view === "guardLogging") {
    state.dirtyViews.guardLogging =
      JSON.stringify(comparableGuardLoggingForm(state.guard.loggingForm)) !==
      JSON.stringify(comparableGuardLoggingForm(state.guard.savedLoggingForm));
  } else if (view === "guardRisk") {
    state.dirtyViews.guardRisk =
      JSON.stringify(comparableGuardRiskForm(state.guard.riskForm)) !==
      JSON.stringify(comparableGuardRiskForm(state.guard.savedRiskForm));
  } else if (view === "features") {
    state.dirtyViews.features =
      JSON.stringify(comparableFeatureSettings(state.featureSettings)) !==
      JSON.stringify(comparableFeatureSettings(state.savedFeatureSettings));
  } else {
    state.dirtyViews.tts =
      JSON.stringify(comparableSettings(state.settings)) !==
      JSON.stringify(comparableSettings(state.savedSettings));
  }
  if (typeof handleDirtyStateUpdated === "function") {
    handleDirtyStateUpdated(view);
  }
  syncDirtyControls();
}

function isViewDirty(view) {
  return Boolean(state.dirtyViews[view]);
}

function hasUnsavedChanges() {
  if (state.activeProduct === "guard") {
    return isViewDirty(activeGuardDirtyView());
  }
  const view = activeSettingsView();
  return (view === "tts" || view === "features") && isViewDirty(view);
}

function activeGuardDirtyView() {
  const featureId = activeGuardFeature().id;
  if (featureId === "admin" || featureId === "audit-log" || featureId === "abuse-registry") {
    return "guardAdmin";
  }
  if (featureId === "moderation") {
    return "guardModeration";
  }
  if (featureId === "invitation") {
    return "guardInvitation";
  }
  if (featureId === "bot-check") {
    return "guardBotCheck";
  }
  if (featureId === "security") {
    return "guardSecurity";
  }
  if (featureId === "operator-notices") {
    return "guardOperatorNotices";
  }
  if (featureId === "logging") {
    return "guardLogging";
  }
  if (featureId === "risk") {
    return "guardRisk";
  }
  return "guardVerification";
}

function syncDirtyControls() {
  root.querySelectorAll("[data-save-view]").forEach((button) => {
    const view = button instanceof HTMLElement ? button.dataset.saveView : "";
    button.classList.toggle("save-button--dirty", isViewDirty(view));
  });
  syncNextStepsEditingState();
}

async function savePatch(patch, applyUpdatedSettings = rememberSavedSettings) {
  if (!state.selectedGuildId || state.saving) {
    return false;
  }
  const guildId = state.selectedGuildId;
  const requestId = state.requestIds.save + 1;
  state.requestIds.save = requestId;
  state.saving = true;
  state.message = null;
  state.operationNotice = null;
  if (typeof syncFloatingBottomDockDom === "function") {
    syncFloatingBottomDockDom();
  }
  render();

  let saved = false;
  const sessionEpoch = oneGuildSessionEpoch;
  try {
    const updated = await api.updateSettings(guildId, patch);
    if (sessionEpoch === oneGuildSessionEpoch) {
      if (typeof bumpOneGuildMutationSeq === "function") {
        bumpOneGuildMutationSeq(guildId, "settings");
      }
      if (typeof writeOneGuildCache === "function") {
        writeOneGuildCache(guildId, { settings: updated });
      }
    }
    if (requestId === state.requestIds.save && state.selectedGuildId === guildId) {
      applyUpdatedSettings(updated);
      invalidateAuditLogs("one", guildId);
      clearPendingNavigation();
      state.operationNotice = { tone: "success", title: "✅ 保存しました", message: "設定がBotへ反映されました。" };
      saved = true;
    }
  } catch (error) {
    const detail = error?.payload?.detail;
    if (
      sessionEpoch === oneGuildSessionEpoch
      && detail?.error_code === "SETTINGS_UPDATE_INCOMPLETE"
      && detail.persistence_status === "committed"
      && isObject(detail.settings)
    ) {
      if (typeof bumpOneGuildMutationSeq === "function") {
        bumpOneGuildMutationSeq(guildId, "settings");
      }
      if (typeof writeOneGuildCache === "function") {
        writeOneGuildCache(guildId, { settings: detail.settings });
      }
    }
    if (
      requestId === state.requestIds.save
      && state.selectedGuildId === guildId
      && detail?.error_code === "SETTINGS_UPDATE_INCOMPLETE"
      && detail.persistence_status === "committed"
      && isObject(detail.settings)
    ) {
      state.settings = normalizeDashboardSettings(detail.settings);
      state.savedSettings = cloneState(state.settings);
      state.dirtyViews.tts = true;
      state.operationNotice = {
        tone: "warning",
        title: "設定は保存済みですが一部処理に失敗しました",
        message: `${detail.message || "再読み込み後に保存を再試行してください。"}${detail.diagnostic_id ? `（診断ID: ${detail.diagnostic_id}）` : ""}`,
      };
      state.message = null;
    } else if (requestId === state.requestIds.save && state.selectedGuildId === guildId) {
      state.message = error instanceof Error ? error.message : "保存に失敗しました。";
    }
  } finally {
    if (requestId === state.requestIds.save) {
      state.saving = false;
      if (typeof syncFloatingBottomDockDom === "function") {
        syncFloatingBottomDockDom();
      }
      render();
    }
  }
  return saved;
}

async function saveSettings() {
  if (!state.settings) {
    return false;
  }
  return savePatch(
    {
      tts_enabled: Boolean(state.settings.tts_enabled),
      tts_engine: TTS_ENGINE_FIXED,
      tts_speaker: state.settings.tts_speaker,
      tts_volume: state.settings.tts_volume,
      tts_speed: state.settings.tts_speed,
      tts_pitch: clampNumber(state.settings.tts_pitch, -1, 1),
      tts_intonation: clampNumber(state.settings.tts_intonation, 0, 2),
      tts_max_text_length: clampInteger(
        state.settings.tts_max_text_length,
        TTS_TEXT_LENGTH_MIN,
        TTS_TEXT_LENGTH_MAX,
      ),
      tts_read_sender: state.settings.tts_read_sender !== false,
      tts_keep_panel_bottom: Boolean(state.settings.tts_keep_panel_bottom),
      voice_join_announce_enabled: state.settings.voice_join_announce_enabled,
      voice_move_announce_enabled: state.settings.voice_move_announce_enabled,
      user_dictionary: state.settings.user_dictionary.filter((entry) => entry.word.trim() && entry.reading.trim()),
      auto_join_rules: state.settings.auto_join_rules
        .map(normalizeAutoJoinRule)
        .filter((rule) => rule.voice_channel_id && (rule.text_channel_id || rule.read_voice_channel_chat))
        .map((rule) => ({
          voice_channel_id: rule.voice_channel_id,
          text_channel_id: rule.text_channel_id || null,
          read_voice_channel_chat: rule.read_voice_channel_chat,
        })),
    },
  );
}

async function saveFeatureSettings() {
  if (!state.selectedGuildId || !state.featureSettings) {
    return false;
  }
  if (activeSettingsPage().id === "role-panel" && !validateRolePanelDraft(state.featureSettings.role_panel)) {
    render();
    return false;
  }
  if (state.saving) {
    return false;
  }
  const requestId = state.requestIds.save + 1;
  state.requestIds.save = requestId;
  const guildId = state.selectedGuildId;
  state.saving = true;
  state.message = null;
  state.operationNotice = null;
  if (typeof syncFloatingBottomDockDom === "function") {
    syncFloatingBottomDockDom();
  }
  render();

  let saved = false;
  const sessionEpoch = oneGuildSessionEpoch;
  const seqAtStart =
    typeof getOneGuildMutationSeq === "function" ? getOneGuildMutationSeq(guildId, "features") : 0;
  try {
    const updated = await api.updateFeatureSettings(guildId, buildFeatureSettingsPatch());
    if (sessionEpoch === oneGuildSessionEpoch) {
      const unchangedSinceStart =
        typeof getOneGuildMutationSeq !== "function" || getOneGuildMutationSeq(guildId, "features") === seqAtStart;
      if (unchangedSinceStart) {
        if (typeof bumpOneGuildMutationSeq === "function") {
          bumpOneGuildMutationSeq(guildId, "features");
        }
        if (typeof writeOneGuildCache === "function") {
          writeOneGuildCache(guildId, { featureSettings: updated });
        }
      } else if (typeof invalidateOneGuildFeatureCache === "function") {
        invalidateOneGuildFeatureCache(guildId);
      }
    }
    if (requestId === state.requestIds.save && state.selectedGuildId === guildId) {
      rememberSavedFeatureSettings(updated);
      invalidateAuditLogs("one", guildId);
      clearPendingNavigation();
      state.operationNotice = { tone: "success", title: "✅ 保存しました", message: "サーバー機能の設定を反映しました。" };
      saved = true;
      if (state.selectedGuildId && ["bump-rank", "server-rank"].includes(activeSettingsPage().id)) {
        void loadGuildRankings(guildId, { silent: true });
      }
    }
  } catch (error) {
    const detail = error?.payload?.detail;
    if (sessionEpoch === oneGuildSessionEpoch && detail?.error_code === "SETTINGS_UPDATE_INCOMPLETE" && isObject(detail.settings)) {
      if (typeof bumpOneGuildMutationSeq === "function") {
        bumpOneGuildMutationSeq(guildId, "features");
      }
      if (typeof writeOneGuildCache === "function") {
        writeOneGuildCache(guildId, { featureSettings: detail.settings });
      }
    }
    if (requestId === state.requestIds.save && state.selectedGuildId === guildId
        && detail?.error_code === "SETTINGS_UPDATE_INCOMPLETE") {
      if (isObject(detail.settings)) {
        state.savedFeatureSettings = normalizeFeatureSettings(detail.settings);
      }
      state.dirtyViews.features = true;
      state.operationNotice = {
        tone: "warning",
        title: "保存状態の確認が必要です",
        message: `${detail.message || "設定を再読み込みしてから保存を再試行してください。"}${detail.diagnostic_id ? `（診断ID: ${detail.diagnostic_id}）` : ""}`,
      };
      state.message = null;
    } else if (requestId === state.requestIds.save && state.selectedGuildId === guildId) {
      state.message = error instanceof Error ? error.message : "保存に失敗しました。";
    }
  } finally {
    if (requestId === state.requestIds.save) {
      state.saving = false;
      if (typeof syncFloatingBottomDockDom === "function") {
        syncFloatingBottomDockDom();
      }
      render();
    }
  }
  return saved;
}

function getPanelPublishIdempotencyKey(panelKind, guildId, config) {
  const storageKey = `discat-panel-publish:${panelKind}:${guildId}`;
  const fingerprint = JSON.stringify(config);
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(storageKey) ?? "null");
    if (saved?.fingerprint === fingerprint && typeof saved.key === "string" && saved.key) {
      return saved.key;
    }
  } catch {
    // Storage can be unavailable in restricted browser contexts; this request
    // still gets a unique key and Discord enforces it for transport retries.
  }
  const key = (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`)
    .replaceAll("-", "");
  try {
    window.sessionStorage.setItem(storageKey, JSON.stringify({ fingerprint, key }));
  } catch {
    // The key remains valid for this request even when it cannot be persisted.
  }
  return key;
}

function clearPanelPublishIdempotencyKey(panelKind, guildId, key) {
  const storageKey = `discat-panel-publish:${panelKind}:${guildId}`;
  try {
    const saved = JSON.parse(window.sessionStorage.getItem(storageKey) ?? "null");
    if (saved?.key === key) {
      window.sessionStorage.removeItem(storageKey);
    }
  } catch {
    // Nothing else to clean up when session storage is unavailable.
  }
}

async function publishTicketPanel() {
  if (!state.selectedGuildId || !state.featureSettings) {
    return false;
  }

  if (isViewDirty("features")) {
    const saved = await saveFeatureSettings();
    if (!saved) {
      return false;
    }
  }

  const ticketSettings = normalizeTicketSettings(state.featureSettings.ticket);
  if (!ticketSettings.category_id || !ticketSettings.staff_role_id || !ticketSettings.panel_channel_id) {
    state.message = "カテゴリ、スタッフロール、パネル送信先チャンネルを設定してください。";
    render();
    return false;
  }

  const requestId = state.requestIds.ticketPanel + 1;
  state.requestIds.ticketPanel = requestId;
  const guildId = state.selectedGuildId;
  const idempotencyKey = getPanelPublishIdempotencyKey("ticket", guildId, {
    channel_id: ticketSettings.panel_channel_id,
    category_id: ticketSettings.category_id,
    staff_role_id: ticketSettings.staff_role_id,
    log_channel_id: ticketSettings.log_channel_id,
    panel_title: ticketSettings.panel_title,
    panel_description: ticketSettings.panel_description,
    creator_can_close: ticketSettings.creator_can_close,
    staff_call_cooldown_seconds: ticketSettings.staff_call_cooldown_seconds,
  });
  state.ticketPanelPublishing = true;
  state.message = null;
  state.operationNotice = null;
  render();

  const sessionEpoch = oneGuildSessionEpoch;
  try {
    const result = await api.publishTicketPanel(
      guildId,
      ticketSettings.panel_channel_id,
      idempotencyKey,
    );
    const seqAfterPublish =
      sessionEpoch === oneGuildSessionEpoch && typeof bumpOneGuildMutationSeq === "function"
        ? bumpOneGuildMutationSeq(guildId, "features")
        : -1;
    if (sessionEpoch === oneGuildSessionEpoch && typeof invalidateOneGuildFeatureCache === "function") {
      invalidateOneGuildFeatureCache(guildId);
    }
    if (requestId !== state.requestIds.ticketPanel || state.selectedGuildId !== guildId) {
      return false;
    }
    const refreshed = await api.featureSettings(guildId);
    const stillLatestFeatureSeq =
      sessionEpoch === oneGuildSessionEpoch
      && (typeof getOneGuildMutationSeq !== "function" || getOneGuildMutationSeq(guildId, "features") === seqAfterPublish);
    if (stillLatestFeatureSeq && typeof writeOneGuildCache === "function") {
      writeOneGuildCache(guildId, { featureSettings: refreshed });
    }
    if (requestId !== state.requestIds.ticketPanel || state.selectedGuildId !== guildId) {
      return false;
    }
    if (stillLatestFeatureSeq && !isViewDirty("features")) {
      rememberSavedFeatureSettings(refreshed);
    }
    clearPanelPublishIdempotencyKey("ticket", guildId, idempotencyKey);
    invalidateAuditLogs("one", guildId);
    state.operationNotice = {
      tone: "success",
      title: "📨 送信しました",
      message: result?.panel_url
        ? `チケットパネルを送信しました: ${result.panel_url}`
        : "チケットパネルを送信しました。",
    };
    return true;
  } catch (error) {
    if (requestId === state.requestIds.ticketPanel && state.selectedGuildId === guildId) {
      state.message = error instanceof Error ? error.message : "チケットパネルの送信に失敗しました。";
    }
    return false;
  } finally {
    if (requestId === state.requestIds.ticketPanel) {
      state.ticketPanelPublishing = false;
      render();
    }
  }
}

async function publishRolePanel() {
  if (!state.selectedGuildId || !state.featureSettings) {
    return false;
  }
  if (!validateRolePanelDraft(state.featureSettings.role_panel)) {
    render();
    return false;
  }

  if (isViewDirty("features")) {
    const saved = await saveFeatureSettings();
    if (!saved) {
      return false;
    }
  }

  const rolePanel = normalizeRolePanelSettings(state.featureSettings.role_panel);
  const optionCount = rolePanel.options.filter((option) => option.emoji && option.role_id).length;
  if (!rolePanel.channel_id || optionCount === 0) {
    state.message = "送信先チャンネルと少なくとも1組の絵文字・ロールを設定してください。";
    render();
    return false;
  }

  const requestId = state.requestIds.rolePanel + 1;
  state.requestIds.rolePanel = requestId;
  const guildId = state.selectedGuildId;
  const idempotencyKey = getPanelPublishIdempotencyKey("role", guildId, {
    channel_id: rolePanel.channel_id,
    theme: rolePanel.theme,
    options: rolePanel.options.map((option) => ({
      emoji: option.emoji,
      role_id: option.role_id,
    })),
  });
  state.rolePanelPublishing = true;
  state.message = null;
  state.operationNotice = null;
  render();

  const sessionEpoch = oneGuildSessionEpoch;
  try {
    const result = await api.publishRolePanel(
      guildId,
      rolePanel.channel_id,
      idempotencyKey,
    );
    const seqAfterPublish =
      sessionEpoch === oneGuildSessionEpoch && typeof bumpOneGuildMutationSeq === "function"
        ? bumpOneGuildMutationSeq(guildId, "features")
        : -1;
    if (sessionEpoch === oneGuildSessionEpoch && typeof invalidateOneGuildFeatureCache === "function") {
      invalidateOneGuildFeatureCache(guildId);
    }
    if (requestId !== state.requestIds.rolePanel || state.selectedGuildId !== guildId) {
      return false;
    }
    const refreshed = await api.featureSettings(guildId);
    const stillLatestFeatureSeq =
      sessionEpoch === oneGuildSessionEpoch
      && (typeof getOneGuildMutationSeq !== "function" || getOneGuildMutationSeq(guildId, "features") === seqAfterPublish);
    if (stillLatestFeatureSeq && typeof writeOneGuildCache === "function") {
      writeOneGuildCache(guildId, { featureSettings: refreshed });
    }
    if (requestId !== state.requestIds.rolePanel || state.selectedGuildId !== guildId) {
      return false;
    }
    if (stillLatestFeatureSeq && !isViewDirty("features")) {
      rememberSavedFeatureSettings(refreshed);
    }
    clearPanelPublishIdempotencyKey("role", guildId, idempotencyKey);
    invalidateAuditLogs("one", guildId);
    state.operationNotice = {
      tone: "success",
      title: "✅ ロールパネルを送信しました",
      message: result?.panel_url
        ? `ロールパネルを送信しました: ${result.panel_url}`
        : "ロールパネルを送信しました。",
    };
    return true;
  } catch (error) {
    if (requestId === state.requestIds.rolePanel && state.selectedGuildId === guildId) {
      state.message = error instanceof Error ? error.message : "ロールパネルの送信に失敗しました。";
    }
    return false;
  } finally {
    if (requestId === state.requestIds.rolePanel) {
      state.rolePanelPublishing = false;
      render();
    }
  }
}

function buildFeatureSettingsPatch() {
  const pageId = activeSettingsPage().id;
  if (pageId === "operator-notices") {
    return { operator_notices: normalizeOperatorNoticeSettings(state.featureSettings.operator_notices) };
  }
  if (pageId === "welcome-message") {
    return {
      welcome_message: buildWelcomeMessagePatch(state.featureSettings.welcome_message),
    };
  }
  if (pageId === "leave-message") {
    return { leave_message: buildWelcomeMessagePatch(state.featureSettings.leave_message) };
  }
  if (pageId === "global-chat") {
    return {
      global_chat_channel_id: normalizeNullableString(state.featureSettings.global_chat_channel_id),
    };
  }
  if (pageId === "fortune") {
    return {
      fortune_channel_id: normalizeNullableString(state.featureSettings.fortune_channel_id),
    };
  }
  if (pageId === "lofi-bgm") {
    return {
      lofi_bgm: typeof window !== "undefined" && window.DiscatUpgrades
        ? window.DiscatUpgrades.buildLofiBgmPatch(state.featureSettings.lofi_bgm)
        : state.featureSettings.lofi_bgm,
    };
  }
  if (pageId === "sticky-message") {
    return {
      sticky_messages: state.featureSettings.sticky_messages
        .map((rule) => ({
          channel_id: rule.channel_id,
          content: rule.content.trim(),
        }))
        .filter((rule) => rule.channel_id && rule.content),
    };
  }
  if (pageId === "vc-notification") {
    return {
      vc_notification: buildVcNotificationPatch(state.featureSettings.vc_notification),
    };
  }
  if (pageId === "temporary-vc") {
    return {
      temporary_voice: buildTemporaryVoicePatch(state.featureSettings.temporary_voice),
    };
  }
  if (pageId === "ticket") {
    return {
      ticket: buildTicketPatch(state.featureSettings.ticket),
    };
  }
  if (pageId === "role-panel") {
    return {
      role_panel: buildRolePanelPatch(state.featureSettings.role_panel),
    };
  }
  if (["bump-rank", "server-rank"].includes(pageId)) {
    return {
      bump_rank: buildBumpRankPatch(state.featureSettings.bump_rank),
    };
  }
  return {};
}

function buildWelcomeMessagePatch(settings) {
  const normalized = normalizeWelcomeMessageSettings(settings);
  const hasRich = "use_embed" in normalized;
  const hasRichValue = Boolean(
    hasRich && (
      normalized.use_embed
      || normalized.embed_title
      || normalized.embed_footer
      || normalized.embed_image_url
      || normalized.card_enabled
      || normalized.card_subtitle
      || normalized.auto_role_id
    ),
  );
  if (!normalized.enabled && !normalized.channel_id && !normalized.message && !hasRichValue) {
    return null;
  }
  const hasBody = Boolean(normalized.message || (hasRich && ((normalized.use_embed && normalized.embed_title) || normalized.card_enabled)));
  const canEnable = Boolean(normalized.channel_id && hasBody);
  const patch = {
    enabled: Boolean(normalized.enabled && canEnable),
    channel_id: normalized.channel_id || null,
    message: normalized.message,
  };
  if (hasRich) {
    patch.use_embed = Boolean(normalized.use_embed);
    patch.embed_title = normalized.embed_title || "";
    patch.embed_color = normalized.embed_color || "#5865F2";
    patch.embed_footer = normalized.embed_footer || "";
    patch.embed_thumbnail_avatar = normalized.embed_thumbnail_avatar !== false;
    patch.embed_image_url = normalized.embed_image_url || "";
    patch.card_enabled = Boolean(normalized.card_enabled);
    patch.card_subtitle = normalized.card_subtitle || "";
    patch.auto_role_id = normalized.auto_role_id || null;
  }
  return patch;
}

function buildVcNotificationPatch(settings) {
  const normalized = normalizeVcNotificationSettings(settings);
  if (!normalized.notification_channel_id) {
    return null;
  }
  const hasAnyValue = Boolean(
    normalized.reaction_channel_id
      || normalized.notification_channel_id
      || normalized.reaction_message_id
      || normalized.role_id,
  );
  if (!hasAnyValue) {
    return null;
  }
  return {
    reaction_channel_id: normalized.reaction_channel_id || null,
    notification_channel_id: normalized.notification_channel_id || null,
    reaction_message_id: normalized.reaction_message_id || null,
    emoji: normalized.emoji,
    role_id: normalized.role_id || null,
  };
}

function buildTemporaryVoicePatch(settings) {
  const normalized = normalizeTemporaryVoiceSettings(settings);
  const hasAnyValue = Boolean(
    normalized.trigger_channel_id
      || normalized.category_id
      || normalized.default_name_template !== "{user}のVC"
      || normalized.user_limit
      || normalized.bitrate
      || normalized.auto_tts,
  );
  if (!hasAnyValue) {
    return null;
  }
  return {
    trigger_channel_id: normalized.trigger_channel_id || null,
    category_id: normalized.category_id || null,
    default_name_template: normalized.default_name_template || "{user}のVC",
    user_limit: normalized.user_limit,
    bitrate: normalized.bitrate,
    auto_tts: normalized.auto_tts,
  };
}

function buildTicketPatch(settings) {
  const normalized = normalizeTicketSettings(settings);
  const hasAnyValue = Boolean(
    normalized.category_id
      || normalized.staff_role_id
      || normalized.log_channel_id
      || normalized.panel_channel_id
      || normalized.panel_message_id
      || normalized.panel_title !== TICKET_PANEL_DEFAULT_TITLE
      || normalized.panel_description !== TICKET_PANEL_DEFAULT_DESCRIPTION
      || normalized.creator_can_close !== true
      || normalized.staff_call_cooldown_seconds !== TICKET_CALL_COOLDOWN_MINUTES_DEFAULT * 60
      || normalized.next_number !== 1,
  );
  if (!hasAnyValue) {
    return null;
  }
  return {
    category_id: normalized.category_id || null,
    staff_role_id: normalized.staff_role_id || null,
    log_channel_id: normalized.log_channel_id || null,
    panel_channel_id: normalized.panel_channel_id || null,
    panel_message_id: normalized.panel_message_id || null,
    panel_title: normalized.panel_title,
    panel_description: normalized.panel_description,
    creator_can_close: normalized.creator_can_close,
    staff_call_cooldown_seconds: normalized.staff_call_cooldown_seconds,
    next_number: normalized.next_number,
  };
}

function buildRolePanelPatch(settings) {
  const normalized = normalizeRolePanelSettings(settings);
  const options = normalized.options
    .filter((option) => option.emoji && option.role_id)
    .map((option) => ({
      emoji: option.emoji,
      role_id: option.role_id,
      ...(option.label ? { label: option.label } : {}),
    }));
  const hasAnyValue = Boolean(
    normalized.channel_id
      || normalized.message_id
      || options.length
      || normalized.theme !== ROLE_PANEL_DEFAULT_THEME
      || normalized.panel_style !== "reaction"
      || normalized.selection_mode !== "multi"
      || normalized.max_roles !== null
      || normalized.description,
  );
  if (!hasAnyValue) {
    return null;
  }
  return {
    channel_id: normalized.channel_id || null,
    message_id: normalized.message_id || null,
    theme: normalized.theme,
    panel_style: normalized.panel_style,
    selection_mode: normalized.selection_mode,
    max_roles: normalized.selection_mode === "single" ? null : normalized.max_roles,
    description: normalized.description,
    options,
  };
}

function validateRolePanelDraft(settings) {
  const normalized = normalizeRolePanelSettings(settings);
  const incomplete = normalized.options.some((option) => Boolean(option.emoji) !== Boolean(option.role_id));
  if (incomplete) {
    state.message = "各ロール設定は絵文字とロールをセットで入力してください。";
    return false;
  }
  const seen = new Set();
  for (const option of normalized.options) {
    if (!option.emoji || !option.role_id) {
      continue;
    }
    const key = rolePanelEmojiKey(option.emoji);
    if (seen.has(key)) {
      state.message = "同じ絵文字は1つのロールにだけ設定してください。";
      return false;
    }
    seen.add(key);
  }
  return true;
}

function rolePanelEmojiKey(emoji) {
  const value = String(emoji ?? "").trim();
  const compact = value.replace(/^<|>$/g, "");
  const parts = compact.split(":");
  return (parts.length === 2 || parts.length === 3) && /^\d+$/.test(parts.at(-1))
    ? `custom:${parts.at(-1)}`
    : `unicode:${value}`;
}

function buildBumpRankPatch(settings) {
  const normalized = normalizeBumpRankSettings(settings);
  const sourcesChanged = !sameStringList(normalized.active_ranking_sources, DEFAULT_ACTIVE_RANKING_SOURCES);
  const hasAnyValue = Boolean(
    normalized.channel_id
      || normalized.role_id
      || normalized.ranking_channel_id
      || normalized.reset_interval !== "none"
      || sourcesChanged,
  );
  if (!hasAnyValue) {
    return null;
  }
  return {
    channel_id: normalized.channel_id || null,
    role_id: normalized.role_id || null,
    reset_interval: normalized.reset_interval,
    ranking_channel_id: normalized.ranking_channel_id || null,
    active_ranking_sources: normalized.active_ranking_sources,
  };
}

async function logout() {
  const logoutRequest = api.logout().catch(() => undefined);
  clearAuthToken();
  clearTurnstileProofToken();
  oneGuildDataCache.clear();
  resetSessionState();
  await logoutRequest;
}

async function loadTurnstileConfig(options = {}) {
  const cacheFresh = turnstileConfigLoadedAt && Date.now() - turnstileConfigLoadedAt < TURNSTILE_CONFIG_CACHE_MS;
  if (cacheFresh && !options.force) {
    state.security.loading = false;
    if (options.renderAfter !== false) {
      render();
    }
    return;
  }

  state.security.loading = true;
  state.security.error = null;
  if (!options.silent) {
    render();
  }

  if (turnstileConfigPromise) {
    await turnstileConfigPromise;
    if (options.renderAfter !== false) {
      render();
    }
    return;
  }

  turnstileConfigPromise = (async () => {
    try {
      const config = await api.turnstileConfig();
      state.security.enabled = Boolean(config?.enabled);
      state.security.siteKey = String(config?.site_key ?? "");
      if (!state.security.enabled) {
        clearTurnstileProofToken();
        state.security.proofToken = "";
        state.security.verified = false;
        state.security.message = null;
      } else if (!state.security.proofToken) {
        state.security.verified = false;
      }
      turnstileConfigLoadedAt = Date.now();
    } catch (error) {
      state.security.enabled = false;
      state.security.siteKey = "";
      state.security.proofToken = "";
      state.security.verified = false;
      state.security.error = error instanceof Error
        ? error.message
        : "セキュリティ検証の設定を取得できませんでした。";
      turnstileConfigLoadedAt = 0;
    } finally {
      state.security.loading = false;
    }
  })();

  try {
    await turnstileConfigPromise;
  } finally {
    turnstileConfigPromise = null;
  }
  if (options.renderAfter !== false) {
    render();
  }
}

async function handleTurnstileToken(token) {
  if (!token) {
    state.security.error = "セキュリティ検証トークンを取得できませんでした。";
    render();
    return;
  }
  const verificationScope = dashboardRedirectUrl().href;
  const requestId = state.security.requestId + 1;
  state.security.requestId = requestId;
  state.security.verifying = true;
  state.security.error = null;
  state.security.message = "検証中です。";
  render();
  try {
    const result = await api.verifyTurnstile(token, verificationScope);
    if (requestId !== state.security.requestId || verificationScope !== dashboardRedirectUrl().href) {
      return;
    }
    if (!result?.verified) {
      throw new Error("セキュリティ検証に失敗しました。もう一度お試しください。");
    }
    const proofToken = String(result.turnstile_token ?? "");
    state.security.proofToken = proofToken;
    state.security.verified = true;
    state.security.message = "検証が完了しました。Discordでログインできます。";
    state.security.error = null;
    if (proofToken) {
      writeTurnstileProofToken(proofToken, verificationScope);
    }
  } catch (error) {
    if (requestId !== state.security.requestId || verificationScope !== dashboardRedirectUrl().href) {
      return;
    }
    clearTurnstileProofToken();
    state.security.proofToken = "";
    state.security.verified = false;
    state.security.error =
      error instanceof Error ? error.message : "セキュリティ検証に失敗しました。もう一度お試しください。";
    state.security.message = null;
  } finally {
    if (requestId === state.security.requestId && verificationScope === dashboardRedirectUrl().href) {
      state.security.verifying = false;
      render();
    }
  }
}

function loadTurnstileScript() {
  if (window.turnstile?.render) {
    return Promise.resolve(window.turnstile);
  }
  if (!turnstileScriptPromise) {
    turnstileScriptPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${TURNSTILE_SCRIPT_URL}"]`);
      const script = existing instanceof HTMLScriptElement ? existing : document.createElement("script");
      script.src = TURNSTILE_SCRIPT_URL;
      script.async = true;
      script.defer = true;
      script.addEventListener("load", () => resolve(window.turnstile), { once: true });
      script.addEventListener("error", () => reject(new Error("Turnstileを読み込めませんでした。")), { once: true });
      if (!existing) {
        document.head.append(script);
      }
    });
  }
  return turnstileScriptPromise;
}

function syncTurnstileWidget() {
  const container = root.querySelector("[data-turnstile-widget]");
  if (
    !(container instanceof HTMLElement) ||
    !state.security.enabled ||
    state.security.loading ||
    state.security.verified ||
    state.security.verifying ||
    !state.security.siteKey ||
    container.dataset.rendered === "true"
  ) {
    return;
  }

  void loadTurnstileScript()
    .then((turnstile) => {
      if (!window.document.body.contains(container) || container.dataset.rendered === "true") {
        return;
      }
      if (!turnstile?.render) {
        throw new Error("Turnstileを初期化できませんでした。");
      }
      container.dataset.rendered = "true";
      state.security.widgetId = turnstile.render(container, {
        sitekey: state.security.siteKey,
        theme: "dark",
        size: turnstileCompactMediaQuery.matches ? "compact" : "flexible",
        action: "login",
        callback: (token) => {
          void handleTurnstileToken(token);
        },
        "expired-callback": () => {
          clearTurnstileProofToken();
          state.security.proofToken = "";
          state.security.verified = false;
          state.security.message = null;
          state.security.error = "検証の有効期限が切れました。もう一度お試しください。";
          render();
        },
        "error-callback": () => {
          clearTurnstileProofToken();
          state.security.proofToken = "";
          state.security.verified = false;
          state.security.message = null;
          state.security.error = "検証中にエラーが発生しました。ページを更新して再試行してください。";
          render();
        },
      });
    })
    .catch((error) => {
      state.security.error =
        error instanceof Error ? error.message : "Turnstileを読み込めませんでした。";
      render();
    });
}

function handleTurnstileViewportChange() {
  const container = root.querySelector("[data-turnstile-widget]");
  if (
    !(container instanceof HTMLElement) ||
    !state.security.enabled ||
    state.security.loading ||
    state.security.verified ||
    state.security.verifying
  ) {
    return;
  }
  if (state.security.widgetId !== null && window.turnstile?.remove) {
    try {
      window.turnstile.remove(state.security.widgetId);
    } catch {
      // Re-rendering the login panel below also discards a stale widget container.
    }
  }
  state.security.widgetId = null;
  render({ force: true });
}

function resetGuardAuthenticatedState() {
  state.requestIds.guard += 1;
  state.requestIds.guardSession += 1;
  state.requestIds.guardPublicStatus += 1;
  stopGuardAutoRefresh();
  cancelGuardReconnect();
  guardDataLoadPromise = null;
  state.guard.apiError = null;
  state.guard.health = null;
  state.guard.events = [];
  state.guard.loading = false;
  state.guard.inFlight = false;
  state.guard.statusInFlight = false;
  state.guard.statusRequestId += 1;
  state.guard.statusFailureCount = 0;
  state.guard.statusLastSuccessAt = null;
  state.guard.reconnectAttempt = 0;
  state.guard.reconnectAt = null;
  state.guard.publicStatus = {
    loading: true,
    online: null,
    checkedAt: null,
    error: null,
  };
  state.guard.mutationGeneration = 0;
  state.guard.hasLoadedApiSettings = false;
  state.guard.nextStepsSettingsComplete = false;
  state.guard.loadedAt = null;
  state.guard.auditGuildId = "";
  state.guard.source = "auth-required";
  state.guard.status = normalizeGuardStatus(null);
  state.guard.verificationSettings = [];
  state.guard.botCheckSettings = [];
  state.guard.securitySettings = [];
  state.guard.settingsReady = {};
  state.guard.settingsGuildIds = new Set();
  state.guard.securityUnsupported = false;
  state.guard.setupGuildId = "";
  state.upgrades = null;
  state.guard.moderationSettings = [];
  state.guard.moderationCatalog = normalizeGuardModerationCatalog(null);
  state.guard.loggingSettings = [];
  state.guard.loggingHealth = [];
  state.guard.invitationSettings = [];
  state.guard.operatorNoticesSettings = [];
  state.guard.riskSettings = [];
  state.guard.riskActions = GUARD_RISK_ACTIONS.filter((action) => ["none", "log"].includes(action.id));
  state.guard.riskMemberActionsEnabled = false;
  state.guard.verificationOptions = null;
  state.guard.verificationOptionsError = null;
  state.guard.verificationRecords = [];
  state.guard.verificationSaving = false;
  state.guard.invitationSaving = false;
  state.guard.operatorNoticesSaving = false;
  state.guard.moderationSaving = false;
  state.guard.loggingSaving = false;
  state.guard.riskSaving = false;
  state.guard.botCheckSaving = false;
  state.guard.securitySaving = false;
  state.guard.verificationMessage = null;
  state.guard.invitationMessage = null;
  state.guard.operatorNoticesMessage = null;
  state.guard.verificationError = null;
  state.guard.invitationError = null;
  state.guard.operatorNoticesError = null;
  state.guard.moderationMessage = null;
  state.guard.moderationError = null;
  state.guard.abuseRegistry = {
    loaded: false,
    loading: false,
    saving: false,
    cases: [],
    appeals: [],
    stats: {},
    is_owner: false,
    actor_user_id: "",
    reason_codes: [],
    auto_link_verified_devices_enabled: false,
    error: null,
    message: null,
  };
  state.guard.loggingMessage = null;
  state.guard.loggingError = null;
  state.guard.riskMessage = null;
  state.guard.riskError = null;
  state.guard.botCheckMessage = null;
  state.guard.botCheckError = null;
  state.guard.securityMessage = null;
  state.guard.securityError = null;
  state.guard.adminMessage = null;
  state.guard.adminError = null;
  state.guard.adminInviteRunning = null;
  state.guard.adminInviteLinks = {};
  state.guard.savedVerificationForm = null;
  state.guard.savedInvitationForm = null;
  state.guard.savedOperatorNoticesForm = null;
  state.guard.savedModerationForm = null;
  state.guard.savedLoggingForm = null;
  state.guard.savedRiskForm = null;
  state.guard.savedBotCheckForm = null;
  state.guard.savedSecurityForm = null;
  state.guard.pendingFeatureId = null;
  state.guard.pendingFeatureGuildId = null;
  state.guard.pendingGuildId = null;
  state.guard.verificationForm = {
    guild_id: "",
    enabled: true,
    button_channel_lock_enabled: true,
    button_channel_id: "",
    log_channel_id: "",
    role_id: "",
    duplicate_action: "notify",
    restricted_guild_check_enabled: true,
  };
  state.guard.botCheckForm = { guild_id: "", enabled: false, required_approvals: 1 };
  state.guard.securityForm = defaultGuardSecurityForm("");
  state.guard.invitationForm = { guild_id: "", enabled: false, dm_warning_enabled: true };
  state.guard.operatorNoticesForm = { guild_id: "", enabled: true, channel_id: null };
  state.guard.moderationForm = { guild_id: "", features: {} };
  state.guard.loggingForm = { guild_id: "", events: {} };
  state.guard.riskForm = {
    guild_id: "",
    enabled: false,
    low_action: "none",
    medium_action: "log",
    high_action: "log",
    critical_action: "log",
    notify_admins_enabled: true,
    notify_threshold: 80,
  };
  state.dirtyViews.guardVerification = false;
  state.dirtyViews.guardInvitation = false;
  state.dirtyViews.guardOperatorNotices = false;
  state.dirtyViews.guardModeration = false;
  state.dirtyViews.guardLogging = false;
  state.dirtyViews.guardRisk = false;
  state.dirtyViews.guardBotCheck = false;
  state.dirtyViews.guardSecurity = false;
  resetAuditLogs("guard");
}

function resetSessionState() {
  stopHostVoice();
  playlistImportAbortController?.abort();
  playlistImportAbortController = null;
  state.requestIds.account += 1;
  state.requestIds.guildData += 1;
  state.requestIds.save += 1;
  state.requestIds.host += 1;
  state.requestIds.adminPlaylists += 1;
  state.requestIds.playlist += 1;
  state.requestIds.playlistImport += 1;
  state.requestIds.activity += 1;
  state.requestIds.rankings += 1;
  state.requestIds.guildOptions += 1;
  state.requestIds.guildList += 1;
  state.requestIds.ticketPanel += 1;
  state.requestIds.rolePanel += 1;
  state.security.requestId += 1;
  state.security.loading = true;
  state.security.verifying = false;
  clearTurnstileProofToken();
  state.security.proofToken = "";
  state.security.verified = false;
  state.security.message = null;
  state.security.widgetId = null;
  state.authChecking = false;
  state.loading = false;
  state.saving = false;
  state.user = null;
  state.guilds = [];
  state.guildList = createGuildListState();
  state.selectedGuildId = null;
  state.guildDataGuildId = null;
  state.guildDataRequestGuildId = null;
  state.settings = null;
  state.savedSettings = null;
  state.featureSettings = null;
  state.savedFeatureSettings = null;
  state.ttsOptions = null;
  state.guildDataError = null;
  state.ticketPanelPublishing = false;
  state.rolePanelPublishing = false;
  state.operationNotice = null;
  state.hostStatus = null;
  state.hostLogs = [];
  state.hostError = null;
  state.hostMessage = null;
  state.hostLoading = false;
  state.hostInFlight = false;
  state.hostActionRunning = null;
  state.hostInviteRunning = null;
  state.hostInviteLinks = {};
  state.hostLastUpdatedAt = null;
  state.activeHostAdminTab = "bot";
  state.activeGuardAdminTab = "bot";
  state.activeHostDatabaseCategory = "all";
  state.adminPlaylists = [];
  state.adminPlaylistsLoading = false;
  state.adminPlaylistsError = null;
  state.playlist = null;
  state.playlistLoading = false;
  state.playlistSaving = false;
  state.playlistError = null;
  state.playlistMessage = null;
  state.playlistUrl = "";
  state.playlistSearchLoading = false;
  state.playlistSearchResults = [];
  state.playlistSearchQuery = "";
  state.playlistDragActive = false;
  state.playlistImportProgress = null;
  state.userActivity = null;
  state.userActivityLoading = false;
  state.userActivityError = null;
  state.activeActivityPeriod = "daily";
  state.guildRankings = null;
  state.guildRankingsLoading = false;
  state.guildRankingsError = null;
  state.activeRankingPeriod = "daily";
  state.activeUserPanelTab = "playlist";
  state.recordings = null;
  state.recordingsLoading = false;
  state.recordingsError = null;
  state.recordingsReceivedAt = 0;
  state.recordingDeletingId = null;
  state.support = createDefaultSupportState();
  oneGuildSessionEpoch += 1;
  oneGuildDataCache.clear();
  oneGuildMutationSeq.clear();
  resetAuditLogs("one");
  resetGuardAuthenticatedState();
  resetDirtyViews();
  render();
  void loadTurnstileConfig({ silent: true });
}

function selectedGuild() {
  return state.guilds.find((guild) => guild.id === state.selectedGuildId) ?? null;
}

function selectedGuildCanConfigure() {
  return oneGuildConfigurable(selectedGuild());
}

function normalizeSupportProduct(value) {
  const product = String(value ?? "").toLowerCase();
  return SUPPORT_PRODUCTS.some((item) => item.id === product) ? product : "";
}

function normalizeSupportRequirement(value) {
  const requirement = String(value ?? "").toLowerCase();
  return SUPPORT_REQUIREMENTS.some((item) => item.id === requirement) ? requirement : "";
}

function supportProductLabel(product) {
  return SUPPORT_PRODUCTS.find((item) => item.id === product)?.label ?? "BOT";
}

function supportEligibleGuilds(product = state.support.product) {
  const normalizedProduct = normalizeSupportProduct(product);
  if (normalizedProduct === "guard") {
    return guardConfigurableGuilds();
  }
  if (normalizedProduct === "one") {
    return state.guilds.filter(oneGuildConfigurable);
  }
  return [];
}

function supportSelectedGuild() {
  const id = state.support.guildId;
  if (!/^[1-9]\d{14,19}$/.test(id)) return null;
  return supportEligibleGuilds().find((guild) => guild.id === id) ?? null;
}

function supportRequiresOther() {
  return normalizeSupportRequirement(state.support.requirement) === "other";
}

function syncSupportGuildSelection() {
  const product = normalizeSupportProduct(state.support.product);
  if (!product) {
    state.support.guildId = "";
    return;
  }
  const guilds = supportEligibleGuilds(product);
  if (!guilds.some((guild) => guild.id === state.support.guildId)) {
    state.support.guildId = "";
  }
}

function openSupportInquiry() {
  if (!state.user) {
    state.message = "問い合わせにはDiscordログインが必要です。";
    render();
    return;
  }
  state.support.open = true;
  state.support.error = null;
  state.support.success = null;
  syncSupportGuildSelection();
  if (state.support.product === "guard" && state.guard.source !== "api") {
    void loadGuardData();
  }
  render();
}

function closeSupportInquiry() {
  state.support.open = false;
  state.support.error = null;
  state.support.success = null;
  render();
}

function resetSupportInquiryForm() {
  state.support = {
    ...createDefaultSupportState(),
    open: true,
  };
  render();
}

function canViewHostAdmin() {
  return String(state.user?.discord_user_id ?? "") === HOST_CONTROL_ADMIN_DISCORD_USER_ID;
}

function visibleSettingsPages() {
  return SETTINGS_PAGES.filter((page) => page.view !== "host" || canViewHostAdmin());
}

function visibleGuardFeatures() {
  return GUARD_FEATURES.filter((feature) => !feature.adminOnly || canViewHostAdmin());
}

function defaultServerPageId() {
  return visibleSettingsPages()[0]?.id ?? SERVER_DEFAULT_PAGE;
}

function render(options = {}) {
  if (hostVoiceSession && !hostVoicePanelActive()) stopHostVoice();
  if (!options.force) {
    if (shouldDeferRenderForActiveControl()) {
      renderDeferredForActiveControl = true;
      if (!options.background) {
        renderDeferredForActiveControlImmediate = true;
      }
      return;
    }
    if (options.background && hasPlayingPlaylistAudio()) {
      renderDeferredForAudio = true;
      return;
    }
  }
  clearDeferredRenderFlushTimer();
  clearDeferredAudioRenderFlushTimer();
  renderDeferredForActiveControl = false;
  renderDeferredForActiveControlImmediate = false;
  renderDeferredForAudio = false;
  stopPlaylistProgressLoop();
  const existingConnectionLayer = root.querySelector(".connection-loading-layer");
  const existingConnectionOpacity = existingConnectionLayer
    ? Number.parseFloat(window.getComputedStyle(existingConnectionLayer).opacity)
    : null;
  const loadingContext = blockingLoadingContext();
  const authPresentation = dashboardAuthPresentationState();
  syncDocumentAuthPresentation(authPresentation);
  const loadingFailed = !loadingContext && (
    (state.activeProduct === "one" && serviceBlockedActive()) ||
    (state.activeProduct === "guard" && guardMaintenanceActive())
  );
  syncConnectionLoadingUi(loadingContext, loadingFailed);
  syncDelayedLoadingUi(
    "security",
    !loadingContext && !state.user && !getAuthToken() && state.security.loading,
  );
  syncDelayedLoadingUi(
    "guild-data",
    Boolean(
      state.activeProduct === "one" &&
      state.user &&
      state.selectedGuildId &&
      state.loading &&
      guildDataForActiveViewMissing()
    ),
  );
  const mainContent = renderMainContent(loadingContext);
  const serviceOnly = state.activeProduct === "one" && Boolean(loadingContext || serviceBlockedActive());
  const guardOnly = state.activeProduct === "guard" && Boolean(loadingContext || mainContent.includes("data-service-status"));
  const statusOnly = serviceOnly || guardOnly;
  const shellClasses = ["app-shell"];
  if (authPresentation === "guest") {
    shellClasses.push("app-shell--guest");
  }
  if (state.activeProduct === "guard") {
    shellClasses.push("app-shell--guard");
  }
  if (state.productTransition) {
    const transitionShouldAnimate = !state.productTransition.rendered;
    shellClasses.push(
      `app-shell--product-from-${state.productTransition.from}`,
      `app-shell--product-to-${state.productTransition.to}`,
    );
    if (transitionShouldAnimate) {
      shellClasses.push("app-shell--product-transition");
    }
  }
  const unsavedBarVisible = !statusOnly && hasPendingNavigation() && hasUnsavedChanges();
  if (unsavedBarVisible) {
    shellClasses.push("app-shell--with-unsaved-bar");
  }
  const activeToasts = statusOnly ? [] : collectStatusToasts();
  const openFoldKeys = new Set(
    [...root.querySelectorAll("details[data-fold-key][open]")].map((el) => el.dataset.foldKey),
  );
  const oldSupport = root.querySelector("[data-support-backdrop]");
  const oldControl = oldSupport?.contains(document.activeElement) ? document.activeElement : null;
  root.innerHTML = `
    <div class="${shellClasses.join(" ")}">
      ${renderTopbar()}
      <main class="dashboard" aria-busy="${Boolean(loadingContext)}">
        ${mainContent}
        ${renderConnectionLoadingLayer(existingConnectionOpacity)}
      </main>
      ${statusOnly ? "" : renderSupportInquiryDialog()}
      ${statusOnly ? "" : renderFloatingBottomDock(activeToasts, unsavedBarVisible)}
      ${renderMobileTabbar()}
    </div>
  `;
  if (openFoldKeys.size) {
    root.querySelectorAll("details[data-fold-key]").forEach((el) => {
      if (openFoldKeys.has(el.dataset.foldKey)) {
        el.setAttribute("open", "");
      }
    });
  }
  updateDocumentForProduct(authPresentation);
  enhanceSelectControls();
  const supportModal = root.querySelector("[data-support-backdrop]");
  if (supportModal) {
    for (const sibling of supportModal.parentElement.children) {
      if (sibling !== supportModal) sibling.inert = true;
    }
    const focus = Array.from(supportModal.querySelectorAll("[data-support-field]:not(:disabled)"))
      .find((el) => oldControl?.id ? el.id === oldControl.id : el.dataset.supportField === oldControl?.dataset.supportField);
    (focus || supportModal.querySelector('[data-action="close-support-inquiry"]'))?.focus({ preventScroll: true });
  } else if (oldSupport) {
    root.querySelector('[data-action="open-support-inquiry"]')?.focus({ preventScroll: true });
  }
  if (state.productTransition && !state.productTransition.rendered) {
    state.productTransition = { ...state.productTransition, rendered: true };
  }
  document.body.classList.toggle("body--status-only", statusOnly);
  if (state.activeProduct === "one") {
    syncServiceStatusRefresh();
    syncGuildOptionsAutoRefresh();
    syncHostAutoRefresh();
    syncTurnstileWidget();
    syncPlaylistPlayers();
  } else if (state.activeProduct === "guard") {
    syncGuardStatusRefresh();
    if (!state.user) {
      syncTurnstileWidget();
    }
  }
  if (typeof syncStatusToastLifecycle === "function") {
    syncStatusToastLifecycle(activeToasts, unsavedBarVisible);
  }
}

function shouldDeferRenderForActiveControl() {
  if (root.querySelector("[data-combobox].combobox--open")) {
    return true;
  }
  const active = document.activeElement;
  if (active instanceof HTMLElement && root.contains(active)) {
    const activeCombo = active.closest("[data-combobox]");
    if (activeCombo?.classList.contains("combobox--open")) {
      return true;
    }
  }
  if (
    !(
      active instanceof HTMLInputElement ||
      active instanceof HTMLSelectElement ||
      active instanceof HTMLTextAreaElement
    ) ||
    !root.contains(active) ||
    active.disabled ||
    active.readOnly
  ) {
    return false;
  }
  if (active instanceof HTMLInputElement) {
    return !["button", "submit", "reset", "checkbox", "radio", "file", "hidden"].includes(active.type);
  }
  return true;
}

function handleDeferredRenderFocusOut() {
  scheduleDeferredRenderFlush();
}

function handleDeferredRenderPointerDown(event) {
  if (!renderDeferredForActiveControl) {
    return;
  }
  const active = document.activeElement;
  const target = event.target instanceof Node ? event.target : null;
  if (active instanceof Node && target && (active === target || active.contains(target))) {
    return;
  }
  scheduleDeferredRenderFlush();
}

function scheduleDeferredRenderFlush(delayMs = 100) {
  if (!renderDeferredForActiveControl) {
    return;
  }
  clearDeferredRenderFlushTimer();
  deferredRenderFlushTimerId = window.setTimeout(() => {
    deferredRenderFlushTimerId = null;
    flushDeferredRender();
  }, delayMs);
}

function clearDeferredRenderFlushTimer() {
  if (deferredRenderFlushTimerId == null) {
    return;
  }
  window.clearTimeout(deferredRenderFlushTimerId);
  deferredRenderFlushTimerId = null;
}

function flushDeferredRender() {
  if (!renderDeferredForActiveControl || shouldDeferRenderForActiveControl()) {
    return;
  }
  if (!renderDeferredForActiveControlImmediate && hasPlayingPlaylistAudio()) {
    renderDeferredForActiveControl = false;
    renderDeferredForAudio = true;
    return;
  }
  render({ force: true });
}

function enhanceSelectControls() {
  root.querySelectorAll("select").forEach((select, index) => {
    if (!(select instanceof HTMLSelectElement) || select.hasAttribute("data-native-select") || select.dataset.comboboxEnhanced === "true") {
      return;
    }
    select.dataset.comboboxEnhanced = "true";
    select.classList.add("combobox-source");
    select.setAttribute("aria-hidden", "true");
    select.tabIndex = -1;

    const combo = document.createElement("div");
    combo.className = "combobox";
    combo.dataset.combobox = "";
    combo.dataset.comboboxIndex = String(index);
    if (select.multiple) {
      combo.dataset.comboboxMultiple = "true";
    }
    if (select.disabled) {
      combo.classList.add("combobox--disabled");
    }
    combo.innerHTML = renderComboBoxShell(select);
    const input = combo.querySelector("[data-combobox-input]");
    const labelledBy = select.getAttribute("aria-labelledby");
    const label = select.getAttribute("aria-label") || select.labels?.[0]?.querySelector("span")?.textContent.trim() ||
      select.title || select.name || "項目を選択";
    if (labelledBy) input.setAttribute("aria-labelledby", labelledBy);
    else input.setAttribute("aria-label", label);
    select.insertAdjacentElement("afterend", combo);
    syncComboBoxFromSelect(combo);
  });
}

function guardRiskFormFromSettings(guildId) {
  const resolvedGuildId = String(guildId ?? "");
  const settings = state.guard.riskSettings.find((item) => item.guild_id === resolvedGuildId);
  return normalizeGuardRiskForm({
    guild_id: resolvedGuildId,
    enabled: settings?.enabled ?? false,
    low_action: settings?.low_action ?? "none",
    medium_action: settings?.medium_action ?? "log",
    high_action: settings?.high_action ?? "log",
    critical_action: settings?.critical_action ?? "log",
    notify_admins_enabled: settings?.notify_admins_enabled ?? true,
    notify_threshold: settings?.notify_threshold ?? 80,
  });
}

function renderComboBoxShell(select) {
  const listId = `combobox-list-${Math.random().toString(36).slice(2)}`;
  return `
    <div class="combobox__control" data-combobox-control>
      <input class="combobox__input" type="text" role="combobox" aria-expanded="false" aria-controls="${listId}" aria-autocomplete="list" autocomplete="off" data-combobox-input ${select.disabled ? "disabled" : ""} />
      <button class="combobox__toggle" type="button" data-combobox-toggle tabindex="-1" aria-label="候補を開く" ${select.disabled ? "disabled" : ""}>
        ${icon("chevronDown")}
      </button>
    </div>
    <div class="combobox__menu" id="${listId}" popover="manual" role="listbox" data-combobox-menu data-combobox-populated="false">
      <div class="combobox__empty" data-combobox-empty hidden>一致する候補がありません</div>
    </div>
  `;
}

function renderComboBoxOptions(select) {
  const parts = [];
  Array.from(select.children).forEach((child) => {
    if (child instanceof HTMLOptGroupElement) {
      parts.push(`<div class="combobox__group" data-combobox-group>${escapeHtml(child.label)}</div>`);
      Array.from(child.children).forEach((option) => {
        if (option instanceof HTMLOptionElement) {
          parts.push(renderComboBoxOption(option, select.multiple));
        }
      });
      return;
    }
    if (child instanceof HTMLOptionElement) {
      parts.push(renderComboBoxOption(child, select.multiple));
    }
  });
  return parts.join("");
}

function renderComboBoxOption(option, multiple) {
  const selected = option.selected;
  return `
    <button class="combobox__option ${selected ? "combobox__option--selected" : ""}" type="button" role="option" aria-selected="${selected ? "true" : "false"}" data-combobox-option data-value="${escapeAttribute(option.value)}" data-label="${escapeAttribute(option.textContent ?? "")}" ${option.disabled ? "disabled" : ""}>
      ${multiple ? `<span class="combobox__check">${selected ? "✓" : ""}</span>` : ""}
      <span>${escapeHtml(option.textContent ?? "")}</span>
    </button>
  `;
}

function comboBoxSource(combo) {
  const previous = combo.previousElementSibling;
  return previous instanceof HTMLSelectElement ? previous : null;
}

function syncComboBoxFromSelect(combo) {
  const select = comboBoxSource(combo);
  const input = combo.querySelector("[data-combobox-input]");
  if (!(select instanceof HTMLSelectElement) || !(input instanceof HTMLInputElement)) {
    return;
  }
  input.value = comboBoxSelectedLabel(select);
  const menu = combo.querySelector("[data-combobox-menu]");
  if (menu instanceof HTMLElement && menu.dataset.comboboxPopulated === "false") {
    return;
  }
  const selectedValues = new Set(Array.from(select.selectedOptions, (option) => option.value));
  combo.querySelectorAll("[data-combobox-option]").forEach((optionButton) => {
    if (!(optionButton instanceof HTMLButtonElement)) {
      return;
    }
    const selected = selectedValues.has(optionButton.dataset.value);
    optionButton.classList.toggle("combobox__option--selected", selected);
    optionButton.setAttribute("aria-selected", selected ? "true" : "false");
    const check = optionButton.querySelector(".combobox__check");
    if (check) {
      check.textContent = selected ? "✓" : "";
    }
  });
}

function comboBoxSelectedLabel(select) {
  const selectedOptions = Array.from(select.selectedOptions);
  if (select.multiple) {
    if (selectedOptions.length === 0) {
      return "未選択";
    }
    if (selectedOptions.length <= 2) {
      return selectedOptions.map((option) => option.textContent?.trim() || option.value).join(", ");
    }
    return `${selectedOptions.length}項目選択中`;
  }
  const selected = selectedOptions[0] ?? select.options[select.selectedIndex] ?? null;
  return selected?.textContent?.trim() || "未選択";
}

function openComboBox(combo) {
  const select = comboBoxSource(combo);
  if (!(select instanceof HTMLSelectElement) || select.disabled) {
    return;
  }
  closeAllComboBoxes(combo);
  combo.classList.add("combobox--open");
  const menu = combo.querySelector("[data-combobox-menu]");
  if (menu instanceof HTMLElement) {
    if (menu.dataset.comboboxPopulated === "false") {
      menu.innerHTML = `${renderComboBoxOptions(select)}<div class="combobox__empty" data-combobox-empty hidden>一致する候補がありません</div>`;
      menu.dataset.comboboxPopulated = "true";
    }
    if (typeof menu.showPopover === "function" && !menu.matches(":popover-open")) {
      menu.showPopover();
    }
  }
  const input = combo.querySelector("[data-combobox-input]");
  if (input instanceof HTMLInputElement) {
    input.setAttribute("aria-expanded", "true");
  }
  filterComboBoxOptions(combo, "");
  updateComboBoxMenuPosition(combo);
}

function closeComboBox(combo) {
  if (!combo.classList.contains("combobox--open")) {
    return;
  }
  const menu = combo.querySelector("[data-combobox-menu]");
  if (menu instanceof HTMLElement) {
    if (typeof menu.hidePopover === "function" && menu.matches(":popover-open")) {
      menu.hidePopover();
    }
    menu.style.removeProperty("top");
    menu.style.removeProperty("left");
    menu.style.removeProperty("width");
    menu.style.removeProperty("max-height");
    menu.removeAttribute("data-placement");
  }
  combo.classList.remove("combobox--open");
  const input = combo.querySelector("[data-combobox-input]");
  if (input instanceof HTMLInputElement) {
    input.setAttribute("aria-expanded", "false");
  }
  syncComboBoxFromSelect(combo);
  filterComboBoxOptions(combo, "");
  scheduleDeferredRenderFlush(120);
}

function closeAllComboBoxes(except = null) {
  root.querySelectorAll("[data-combobox].combobox--open").forEach((combo) => {
    if (combo !== except) {
      closeComboBox(combo);
    }
  });
}

function handleComboBoxViewportChange() {
  root.querySelectorAll("[data-combobox].combobox--open").forEach(updateComboBoxMenuPosition);
}

function updateComboBoxMenuPosition(combo) {
  const control = combo.querySelector("[data-combobox-control]");
  const menu = combo.querySelector("[data-combobox-menu]");
  if (!(control instanceof HTMLElement) || !(menu instanceof HTMLElement) || !combo.classList.contains("combobox--open")) {
    return;
  }

  const controlRect = control.getBoundingClientRect();
  const visualViewport = window.visualViewport;
  const viewportLeft = visualViewport?.offsetLeft ?? 0;
  const viewportTop = visualViewport?.offsetTop ?? 0;
  const viewportWidth = visualViewport?.width ?? window.innerWidth;
  const viewportHeight = visualViewport?.height ?? window.innerHeight;
  const viewportRight = viewportLeft + viewportWidth;
  const viewportBottom = viewportTop + viewportHeight;
  const edge = 8;
  const gap = 6;
  const belowSpace = Math.max(0, viewportBottom - edge - controlRect.bottom - gap);
  const aboveSpace = Math.max(0, controlRect.top - gap - viewportTop - edge);
  const desiredHeight = Math.min(menu.scrollHeight, 280);
  const placeAbove = belowSpace < desiredHeight && aboveSpace > belowSpace;
  const availableHeight = placeAbove ? aboveSpace : belowSpace;
  const maxHeight = Math.max(40, Math.min(280, availableHeight));
  const renderedHeight = Math.min(desiredHeight, maxHeight);

  menu.dataset.placement = placeAbove ? "top" : "bottom";
  menu.style.maxHeight = `${maxHeight}px`;
  if (!menu.matches(":popover-open")) {
    return;
  }

  const menuWidth = Math.min(controlRect.width, Math.max(0, viewportWidth - edge * 2));
  const left = Math.min(Math.max(controlRect.left, viewportLeft + edge), viewportRight - edge - menuWidth);
  const idealTop = placeAbove
    ? controlRect.top - gap - renderedHeight
    : controlRect.bottom + gap;
  const top = Math.min(Math.max(idealTop, viewportTop + edge), viewportBottom - edge - renderedHeight);
  menu.style.left = `${left}px`;
  menu.style.top = `${top}px`;
  menu.style.width = `${menuWidth}px`;
}

function handleComboBoxClick(target) {
  const option = target.closest("[data-combobox-option]");
  if (option instanceof HTMLButtonElement) {
    selectComboBoxOption(option);
    return true;
  }
  const combo = target.closest("[data-combobox]");
  if (!combo) {
    closeAllComboBoxes();
    return false;
  }
  if (target.closest("[data-combobox-control]")) {
    openComboBox(combo);
    const input = combo.querySelector("[data-combobox-input]");
    if (input instanceof HTMLInputElement) {
      input.focus();
      input.select();
    }
  }
  return true;
}

function handleComboBoxInput(target) {
  if (!("comboboxInput" in target.dataset)) {
    return false;
  }
  const combo = target.closest("[data-combobox]");
  if (!combo) {
    return false;
  }
  openComboBox(combo);
  filterComboBoxOptions(combo, target.value);
  return true;
}

function handleComboBoxFocusIn(target) {
  if (!("comboboxInput" in target.dataset)) {
    return false;
  }
  const combo = target.closest("[data-combobox]");
  if (combo) {
    openComboBox(combo);
  }
  return true;
}

function handleComboBoxKeydown(event) {
  const target = event.target instanceof Element ? event.target : null;
  const combo = target?.closest("[data-combobox]");
  if (!combo) {
    return false;
  }
  if (event.key === "Escape") {
    event.preventDefault();
    closeComboBox(combo);
    const input = combo.querySelector("[data-combobox-input]");
    if (input instanceof HTMLInputElement) {
      input.focus();
    }
    return true;
  }
  if (event.key === "ArrowDown") {
    event.preventDefault();
    openComboBox(combo);
    focusComboBoxOption(combo, 1);
    return true;
  }
  if (event.key === "ArrowUp") {
    event.preventDefault();
    openComboBox(combo);
    focusComboBoxOption(combo, -1);
    return true;
  }
  if ((event.key === "Enter" || event.key === " ") && target?.matches("[data-combobox-option]")) {
    event.preventDefault();
    selectComboBoxOption(target);
    return true;
  }
  return false;
}

function focusComboBoxOption(combo, direction) {
  const visibleOptions = visibleComboBoxOptions(combo);
  if (!visibleOptions.length) {
    return;
  }
  const activeIndex = visibleOptions.findIndex((option) => option === document.activeElement);
  const nextIndex = activeIndex < 0
    ? (direction > 0 ? 0 : visibleOptions.length - 1)
    : (activeIndex + direction + visibleOptions.length) % visibleOptions.length;
  visibleOptions[nextIndex].focus();
}

function visibleComboBoxOptions(combo) {
  return Array.from(combo.querySelectorAll("[data-combobox-option]")).filter(
    (option) => option instanceof HTMLButtonElement && !option.hidden && !option.disabled,
  );
}

function filterComboBoxOptions(combo, query) {
  const normalizedQuery = normalizeComboBoxSearch(query);
  let visibleCount = 0;
  combo.querySelectorAll("[data-combobox-option]").forEach((option) => {
    if (!(option instanceof HTMLButtonElement)) {
      return;
    }
    const label = normalizeComboBoxSearch(option.dataset.label ?? option.textContent ?? "");
    const visible = !normalizedQuery || label.includes(normalizedQuery);
    option.hidden = !visible;
    if (visible) {
      visibleCount += 1;
    }
  });
  combo.querySelectorAll("[data-combobox-group]").forEach((group) => {
    if (!(group instanceof HTMLElement)) {
      return;
    }
    let sibling = group.nextElementSibling;
    let hasVisibleOption = false;
    while (sibling && !sibling.matches("[data-combobox-group]")) {
      if (sibling.matches("[data-combobox-option]") && !sibling.hidden) {
        hasVisibleOption = true;
        break;
      }
      sibling = sibling.nextElementSibling;
    }
    group.hidden = !hasVisibleOption;
  });
  const empty = combo.querySelector("[data-combobox-empty]");
  if (empty instanceof HTMLElement) {
    empty.hidden = visibleCount > 0;
  }
}

function normalizeComboBoxSearch(value) {
  return String(value ?? "").trim().toLowerCase();
}

function selectComboBoxOption(optionButton) {
  const combo = optionButton.closest("[data-combobox]");
  const select = combo ? comboBoxSource(combo) : null;
  if (!(combo instanceof HTMLElement) || !(select instanceof HTMLSelectElement) || optionButton.disabled) {
    return;
  }
  const value = optionButton.dataset.value ?? "";
  if (select.multiple) {
    const option = Array.from(select.options).find((item) => item.value === value);
    if (option) {
      option.selected = !option.selected;
    }
    syncComboBoxFromSelect(combo);
  } else {
    select.value = value;
    closeComboBox(combo);
  }
  select.dispatchEvent(new Event("change", { bubbles: true }));
}

function renderMainContent(loadingContext = null) {
  if (loadingContext) {
    return `<section class="connection-loading-stage" aria-hidden="true"></section>`;
  }
  if (state.activeProduct === "guard") {
    if (!state.user || !getAuthToken()) {
      return renderLoginPanel();
    }
    if (guardMaintenanceActive()) {
      return renderServiceStatusPanel("maintenance");
    }
    return renderGuardDashboard();
  }
  if (!state.user || !getAuthToken()) {
    return renderLoginPanel();
  }
  if (serviceUnavailableActive()) {
    return renderServiceStatusPanel("unavailable");
  }
  if (serviceMaintenanceActive()) {
    return renderServiceStatusPanel("maintenance");
  }
  return renderDashboard();
}

function serviceStatusOnlyActive() {
  return Boolean(blockingLoadingContext() || serviceBlockedActive());
}

function renderTopbar() {
  const loginState = loginButtonState();
  const product = PRODUCT_META[state.activeProduct] ?? PRODUCT_META.one;
  const guardProduct = state.activeProduct === "guard";
  const authenticated = Boolean(state.user && getAuthToken());
  return `
    <header class="topbar">
      <div class="brand">
        <img class="brand__mascot" src="${escapeAttribute(product.iconUrl)}" alt="" />
        <div>
          <h1>${escapeHtml(product.label)}</h1>
          <p>${escapeHtml(product.subtitle)}</p>
        </div>
      </div>
      ${renderProductSwitcher()}
      <nav class="topbar__actions" aria-label="ヘルプとアカウント">
        <button class="icon-button icon-button--ghost theme-toggle-button" type="button" data-action="toggle-theme" aria-label="${state.theme === "light" ? "夜空モードへ切り替え" : "ふわふわパステルモードへ切り替え"}" title="${state.theme === "light" ? "夜空モードへ切り替え" : "ふわふわパステルモードへ切り替え"}">
          ${icon(state.theme === "light" ? "moon" : "sun")}<span>${state.theme === "light" ? "夜空" : "パステル"}</span>
        </button>
        ${
          authenticated
            ? `
              <button class="icon-button icon-button--ghost support-launch-button" type="button" data-action="open-support-inquiry">
                ${icon("message")}<span>お問い合わせ</span>
              </button>
              ${renderAccountMenu()}
            `
            : guardProduct
            ? `
              <a class="icon-button icon-button--ghost" href="${SUPPORT_SERVER_URL}" target="_blank" rel="noreferrer">
                ${icon("external")}<span>サポートサーバー</span>
              </a>
              <button class="icon-button icon-button--primary" type="button" data-action="login" ${guardLoginBlocked() ? "disabled" : ""}>
                ${icon(guardLoginButtonState().icon)}<span>${guardLoginButtonState().label}</span>
              </button>
            `
            : `
              <a class="icon-button icon-button--ghost" href="${SUPPORT_SERVER_URL}" target="_blank" rel="noreferrer">
                ${icon("external")}<span>サポートサーバー</span>
              </a>
              <button class="icon-button icon-button--primary" type="button" data-action="login" ${loginBlocked() ? "disabled" : ""}>
                ${icon(loginState.icon)}<span>${loginState.label}</span>
              </button>
            `
        }
      </nav>
    </header>
  `;
}

function renderProductSwitcher() {
  const userActive = isUserPageTopNavActive();
  const authenticated = Boolean(state.user && getAuthToken());
  if (!authenticated) {
    return "";
  }
  return `
    <div class="product-switcher" role="tablist" aria-label="表示するページ">
      <button class="product-switcher__item ${userActive ? "product-switcher__item--active" : ""}" type="button" role="tab" aria-selected="${userActive}" data-action="switch-user-page">
        ${renderProductSwitcherBadge(null)}<span>マイページ</span>
      </button>
      ${Object.values(PRODUCT_META).map((product) => `
        <button class="product-switcher__item ${isProductTopNavActive(product.id) ? "product-switcher__item--active" : ""}" type="button" role="tab" aria-selected="${isProductTopNavActive(product.id)}" data-action="switch-product" data-product="${product.id}">
          ${renderProductSwitcherBadge(product)}<span>${escapeHtml(product.shortLabel)}</span>
        </button>
      `).join("")}
    </div>
  `;
}

function renderProductSwitcherBadge(product) {
  if (product) {
    return `<span class="product-switcher__badge" aria-hidden="true"><img src="${escapeAttribute(product.iconUrl)}" alt="" /></span>`;
  }
  const avatarUrl = state.user?.avatar_url;
  return `<span class="product-switcher__badge" aria-hidden="true">${avatarUrl ? `<img src="${escapeAttribute(avatarUrl)}" alt="" />` : icon("user")}</span>`;
}

// スマホ用の下部タブ。上部の切り替えと同じ data-action を使い、親指で押せる位置に置く。
function renderMobileTabbar() {
  if (!state.user || !getAuthToken()) {
    return "";
  }
  const userActive = isUserPageTopNavActive();
  return `
    <nav class="mobile-tabbar" aria-label="表示するページ">
      <button class="mobile-tabbar__item ${userActive ? "mobile-tabbar__item--active" : ""}" type="button" data-action="switch-user-page" ${userActive ? 'aria-current="page"' : ""}>
        ${renderProductSwitcherBadge(null)}<span>マイページ</span>
      </button>
      ${Object.values(PRODUCT_META).map((product) => {
        const active = isProductTopNavActive(product.id);
        return `
          <button class="mobile-tabbar__item ${active ? "mobile-tabbar__item--active" : ""}" type="button" data-action="switch-product" data-product="${product.id}" ${active ? 'aria-current="page"' : ""}>
            ${renderProductSwitcherBadge(product)}<span>${escapeHtml(product.shortLabel)}</span>
          </button>
        `;
      }).join("")}
    </nav>
  `;
}

function renderAccountMenu() {
  const user = state.user ?? {};
  const avatar = user.avatar_url
    ? `<img src="${escapeAttribute(user.avatar_url)}" alt="" />`
    : icon("user");
  return `
    <details class="account-menu" data-account-menu data-fold-key="account-menu">
      <summary aria-label="${escapeAttribute(`${user.username ?? "アカウント"}のメニュー`)}">
        <span class="account-menu__avatar" aria-hidden="true">${avatar}</span>
        <span class="account-menu__name">${escapeHtml(user.username ?? "")}</span>
        ${icon("chevronDown")}
      </summary>
      <div class="account-menu__panel">
        <div class="account-menu__who">
          <small>ログイン中</small>
          <strong>${escapeHtml(user.username ?? "")}</strong>
        </div>
        <a class="account-menu__item" href="${SUPPORT_SERVER_URL}" target="_blank" rel="noreferrer">
          ${icon("external")}<span>サポートサーバーを開く</span>
        </a>
        <button class="account-menu__item account-menu__item--danger" type="button" data-action="logout">
          ${icon("logout")}<span>ログアウト</span>
        </button>
      </div>
    </details>
  `;
}

function closeAccountMenus(except = null) {
  root.querySelectorAll("details[data-account-menu][open]").forEach((menu) => {
    if (menu !== except) {
      menu.removeAttribute("open");
    }
  });
}

function isUserPageTopNavActive() {
  return Boolean(state.user) && state.activeProduct === "one" && activeSettingsView() === "user";
}

function isProductTopNavActive(productId) {
  return state.activeProduct === productId && !isUserPageTopNavActive();
}

function loginButtonState() {
  const connectionVisible = connectionLoadingUi.phase === "visible";
  if (authCheckingActive() && connectionVisible) {
    return { icon: "radio", label: "接続中" };
  }
  if (serviceUnavailableActive()) {
    return { icon: "alert", label: "API接続エラー" };
  }
  if (serviceMaintenanceActive()) {
    return { icon: "radio", label: "BOT状態未更新" };
  }
  if (state.serviceStatus.loading && connectionVisible) {
    return { icon: "radio", label: "接続中" };
  }
  if (state.security.loading) {
    return delayedLoadingVisible("security")
      ? { icon: "radio", label: "確認中" }
      : { icon: "login", label: "Discordでログイン" };
  }
  if (authCheckingActive() || state.serviceStatus.loading) {
    return { icon: "login", label: "Discordでログイン" };
  }
  if (loginBlocked()) {
    return { icon: "shield", label: "検証待ち" };
  }
  return { icon: "login", label: "Discordでログイン" };
}

function guardLoginButtonState() {
  if (authCheckingActive() && connectionLoadingUi.phase === "visible") {
    return { icon: "radio", label: "接続中" };
  }
  if (state.security.loading) {
    return delayedLoadingVisible("security")
      ? { icon: "radio", label: "確認中" }
      : { icon: "login", label: "Discordでログイン" };
  }
  if (authCheckingActive()) {
    return { icon: "login", label: "Discordでログイン" };
  }
  if (guardLoginBlocked()) {
    return { icon: "shield", label: "検証待ち" };
  }
  return { icon: "login", label: "Discordでログイン" };
}

function renderLoginPanel() {
  const guardProduct = state.activeProduct === "guard";
  const securityEnabled = state.security.enabled || state.security.loading || state.security.error;
  const title = state.security.enabled && !state.security.verified
    ? "安全を確認して、管理を始めましょう"
    : "2つのDiscatを、ひとつの場所で。";
  const copy = state.security.enabled
    ? "Cloudflare Turnstileでアクセス元を確認してから、Discordログインへ進みます。"
    : guardProduct
      ? "Guardで認証・監査・荒らし対策を確認できます。管理権限を持つDiscordアカウントでログインしてください。"
      : "Oneで読み上げ・音楽・サーバー機能をまとめて設定できます。Discordアカウントでログインしてください。";
  const loginState = guardProduct ? guardLoginButtonState() : loginButtonState();
  return `
    <section class="login-panel guest-portal" data-login-product="${guardProduct ? "guard" : "one"}" aria-labelledby="guest-portal-title">
      <div class="login-panel__copy">
        <h2 id="guest-portal-title">${escapeHtml(title)}</h2>
        <p id="guest-portal-description">${escapeHtml(copy)}</p>
        <div class="guest-product-chooser" role="group" aria-label="ログイン先を選択">
          <button class="guest-product-card ${guardProduct ? "" : "guest-product-card--active"}" type="button" aria-pressed="${guardProduct ? "false" : "true"}" data-action="switch-product" data-product="one">
            <img src="${escapeAttribute(MASCOT_URL)}" alt="" />
            <span><strong>Discat One</strong><small>🎙️ 読み上げ・音楽・サーバー管理</small></span>
            ${icon(guardProduct ? "chevronRight" : "success")}
          </button>
          <button class="guest-product-card ${guardProduct ? "guest-product-card--active" : ""}" type="button" aria-pressed="${guardProduct ? "true" : "false"}" data-action="switch-product" data-product="guard">
            <img src="${escapeAttribute(GUARD_MASCOT_URL)}" alt="" />
            <span><strong>Discat Guard</strong><small>🛡️ 認証・監査・荒らし対策</small></span>
            ${icon(guardProduct ? "success" : "chevronRight")}
          </button>
        </div>
        ${renderGuestConnectionBadge()}
        ${securityEnabled ? renderSecurityVerification() : ""}
        <div class="login-panel__actions">
          <button class="icon-button icon-button--primary" type="button" data-action="login" ${currentLoginBlocked() ? "disabled" : ""}>
            ${icon(loginState.icon)}<span>${loginState.label}</span><small>${guardProduct ? "Guardを管理" : "Oneを管理"}</small>
          </button>
          <a class="icon-button icon-button--ghost" href="${SUPPORT_SERVER_URL}" target="_blank" rel="noreferrer">
            ${icon("external")}<span>困ったときはサポートへ</span>
          </a>
        </div>
      </div>
      <div class="login-panel__mascot login-panel__mascot--duo" aria-label="Discat OneとDiscat Guardのマスコット">
        <figure class="guest-mascot guest-mascot--one ${guardProduct ? "" : "guest-mascot--active"}">
          <img src="${escapeAttribute(MASCOT_URL)}" alt="Discat One マスコット" />
        </figure>
        <figure class="guest-mascot guest-mascot--guard ${guardProduct ? "guest-mascot--active" : ""}">
          <img src="${escapeAttribute(GUARD_MASCOT_URL)}" alt="Discat Guard マスコット" />
        </figure>
      </div>
    </section>
  `;
}

function renderGuestConnectionBadge() {
  if (!state.browserOnline) {
    return `
      <div class="guest-connection guest-connection--error" role="status">
        <span class="guest-connection__signal" aria-hidden="true">●</span>
        <span><strong>オフラインです</strong><small>接続が戻ると自動で再確認します</small></span>
      </div>
    `;
  }
  if (state.activeProduct === "guard") {
    const status = state.guard.publicStatus;
    const tone = status.loading ? "checking" : status.online ? "online" : "error";
    const title = status.loading ? "Guardの接続を確認中" : status.online ? "Guardは稼働中です" : "Guardへ接続できません";
    const detail = status.loading
      ? "少しだけお待ちください"
      : status.online
        ? `最終確認 ${formatTimeOnly(status.checkedAt)}`
        : status.error || "再確認をお試しください";
    return `
      <div class="guest-connection guest-connection--${tone}" role="status">
        <span class="guest-connection__signal" aria-hidden="true">●</span>
        <span><strong>${escapeHtml(title)}</strong><small data-guard-public-detail>${escapeHtml(detail)}</small></span>
        ${status.loading ? "" : `<button type="button" data-action="refresh-guard-status">${icon("refresh")}<span>再確認</span></button>`}
      </div>
    `;
  }
  const status = state.serviceStatus;
  const online = status.apiOnline && status.botOnline && !status.botStale && !status.maintenance;
  const tone = status.loading ? "checking" : online ? "online" : "error";
  const title = status.loading ? "Oneの接続を確認中" : online ? "Oneは稼働中です" : "Oneは現在準備中です";
  const detail = status.loading
    ? "APIとBotを確認しています"
    : online
      ? `最終確認 ${formatTimeOnly(status.checkedAt)}`
      : status.error || "状態を再確認してください";
  return `
    <div class="guest-connection guest-connection--${tone}" role="status">
      <span class="guest-connection__signal" aria-hidden="true">●</span>
      <span><strong>${escapeHtml(title)}</strong><small>${escapeHtml(detail)}</small></span>
      ${status.loading ? "" : `<button type="button" data-action="refresh-service-status">${icon("refresh")}<span>再確認</span></button>`}
    </div>
  `;
}

function renderConnectionLoadingLayer(startOpacity = null) {
  if (!["visible", "exiting"].includes(connectionLoadingUi.phase)) {
    return "";
  }
  const guardProduct = connectionLoadingUi.product === "guard";
  const checkingSession = connectionLoadingUi.reason === "session";
  const productLabel = guardProduct ? "Discat Guard" : "Discat One";
  const title = guardProduct
    ? checkingSession
      ? "ログイン情報を確かめています"
      : "Guardとお話ししています"
    : checkingSession
      ? "ログイン情報を確かめています"
      : "安全な接続を準備しています";
  const message = guardProduct
    ? checkingSession
      ? "Discordのログイン状態を安全に確認しています。"
      : "サーバーとGuardの設定を安全に読み込んでいます。"
    : checkingSession
      ? "Discordのログイン状態を安全に確認しています。"
      : "APIとBOTの状態を確認しています。";
  const liveAttributes = connectionLoadingUi.phase === "visible"
    ? 'role="status" aria-live="polite" aria-atomic="true"'
    : 'aria-hidden="true"';
  const opacityStyle = Number.isFinite(startOpacity)
    ? ` style="--connection-layer-start-opacity: ${Math.min(1, Math.max(0, startOpacity))}"`
    : "";
  return `
    <div class="connection-loading-layer connection-loading-layer--${connectionLoadingUi.phase}" ${liveAttributes}${opacityStyle}>
      <section class="connection-loader-card">
        <span class="connection-loader-card__eyebrow">${productLabel}</span>
        <div class="connection-loader-scene" aria-hidden="true">
          <span class="connection-loader-orbit connection-loader-orbit--one"></span>
          <span class="connection-loader-orbit connection-loader-orbit--two"></span>
          <span class="connection-loader-star connection-loader-star--one"></span>
          <span class="connection-loader-star connection-loader-star--two"></span>
          <span class="connection-loader-star connection-loader-star--three"></span>
          <span class="connection-loader-pod">
            <img src="${escapeAttribute(guardProduct ? GUARD_MASCOT_URL : MASCOT_URL)}" alt="" />
          </span>
          <span class="connection-loader-signal" aria-hidden="true"><i></i><i></i><i></i></span>
        </div>
        <h2>${escapeHtml(title)}</h2>
        <p>${escapeHtml(message)}</p>
      </section>
    </div>
  `;
}

function renderServiceStatusPanel(mode) {
  const checking = mode === "checking";
  const unavailable = mode === "unavailable";
  const guardProduct = state.activeProduct === "guard";
  const retrying = guardProduct && state.guard.loading;
  const reconnectPending = guardProduct && Boolean(state.guard.reconnectAt);
  const title = guardProduct
    ? checking
      ? "Guardへの接続を確認中"
      : "Guardへ接続できません"
    : checking
      ? "接続確認中"
      : unavailable
        ? "API接続エラー"
        : "BOT状態未更新";
  const message = guardProduct
    ? reconnectPending
      ? `一時的な通信エラーを検知しました。自動再接続を実行します（${state.guard.reconnectAttempt}/${GUARD_RECONNECT_DELAYS_MS.length}）。`
      : "通信状態、Guard API、Botの順に確認してください。再チェックすると設定を最初から安全に読み直します。"
    : checking
      ? "APIとBOTの状態を確認しています。"
      : unavailable
        ? "BOTが起動中でも、APIが落ちているとダッシュボードは使えません。APIを起動して再チェックしてください。"
        : "BOTのステータス更新が止まっています。BOTを再起動するか、APIと同じデータフォルダを見ているか確認してください。";
  return `
    <section class="service-status-panel service-status-panel--${checking ? "checking" : unavailable ? "unavailable" : "maintenance"}" data-service-status>
      <div class="service-status-panel__copy">
        <div class="service-status-panel__eyebrow">${icon(unavailable || guardProduct ? "alert" : "radio")}<span>${checking ? "確認中" : guardProduct ? "再接続待ち" : unavailable ? "API停止" : "BOT確認待ち"}</span></div>
        <h2>${title}</h2>
        <p>${escapeHtml(message)}</p>
        ${guardProduct && state.guard.apiError ? `<div class="service-status-panel__notice">${icon("info")}<span>${escapeHtml(state.guard.apiError)}</span></div>` : ""}
        ${
          checking
            ? ""
            : `<button class="icon-button icon-button--primary" type="button" data-action="${guardProduct ? "refresh-guard-status" : "refresh-service-status"}" ${retrying ? "disabled" : ""}>${icon("refresh")}<span>${retrying ? "再接続中" : "今すぐ再チェック"}</span></button>`
        }
      </div>
    </section>
  `;
}

function renderServiceStatusFact(label, value, online) {
  return `
    <div class="service-status-fact ${online ? "service-status-fact--online" : ""}">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
    </div>
  `;
}

function renderSecurityVerification() {
  if (state.security.loading) {
    if (!delayedLoadingVisible("security")) {
      return "";
    }
    return `
      <div class="security-verification">
        <div class="security-verification__status">
          <span class="security-verification__spinner" aria-hidden="true"></span>
          <span>セキュリティ検証の設定を確認中です。</span>
        </div>
      </div>
    `;
  }
  if (state.security.error && !state.security.siteKey) {
    return `
      <div class="security-verification security-verification--error">
        ${icon("shield")}<span>${escapeHtml(state.security.error)}</span>
        <button class="icon-button icon-button--ghost" type="button" data-action="retry-security-config">
          ${icon("refresh")}<span>再試行</span>
        </button>
      </div>
    `;
  }
  if (!state.security.enabled) {
    return "";
  }
  return `
    <div class="security-verification ${state.security.verified ? "security-verification--verified" : ""}">
      <div class="security-verification__header">
        ${icon(state.security.verified ? "success" : "shield")}
        <span>${state.security.verified ? "検証済み" : "Bot対策の確認"}</span>
      </div>
      ${
        state.security.verified
          ? `<p>このブラウザは検証済みです。続けてDiscordでログインできます。</p>`
          : `
            <p>検証が完了するとログインボタンが有効になります。</p>
            <div class="security-verification__widget" data-turnstile-widget></div>
          `
      }
    </div>
  `;
}

function loginBlocked() {
  return (
    authCheckingActive() ||
    state.serviceStatus.loading ||
    serviceBlockedActive() ||
    state.security.loading ||
    Boolean(state.security.error && !state.security.verified) ||
    (state.security.enabled && !state.security.verified)
  );
}

function guardLoginBlocked() {
  return (
    authCheckingActive() ||
    state.security.loading ||
    Boolean(state.security.error && !state.security.verified) ||
    (state.security.enabled && !state.security.verified)
  );
}

function currentLoginBlocked() {
  return state.activeProduct === "guard" ? guardLoginBlocked() : loginBlocked();
}

function renderWorkspaceTitle(eyebrow, title, description, steps = [], eyebrowIcon = "", mascotBubbleHtml = "") {
  return `
    <div class="workspace__title">
      <div class="workspace__title-copy">
        <span class="workspace__eyebrow">${eyebrowIcon ? icon(eyebrowIcon) : ""}${escapeHtml(eyebrow)}</span>
        <h2>${escapeHtml(title)}</h2>
        ${description ? `<p>${escapeHtml(description)}</p>` : ""}
      </div>
      ${mascotBubbleHtml || ""}
      ${steps.length ? `
        <ol class="workspace-guide" aria-label="設定の進め方">
          ${steps.map((step, index) => `
            <li>
              <b>${index + 1}</b>
              <span>${escapeHtml(step)}</span>
            </li>
          `).join("")}
        </ol>
      ` : ""}
    </div>
  `;
}

function oneWorkspaceSteps(page, view) {
  if (view === "user") {
    return ["タブを選ぶ", "内容を確認・管理"];
  }
  if (view === "host") {
    return ["項目を選ぶ", "稼働状況を確認"];
  }
  if (view === "audit") {
    return ["サーバーを選ぶ", "変更履歴を確認"];
  }
  return ["サーバーを選ぶ", `${page.label}を設定`, "変更を保存"];
}

function guardWorkspaceSteps(feature) {
  if (feature.id === "admin") {
    return ["項目を選ぶ", "稼働状況を確認"];
  }
  if (feature.id === "abuse-registry") {
    return ["対象を確認", "内容を入力", "審査へ送信"];
  }
  if (feature.id === "audit-log") {
    return ["サーバーを選ぶ", "変更履歴を確認"];
  }
  if (feature.id === "moderation") {
    return ["サーバーを選ぶ", "検知条件を選ぶ", "変更を保存"];
  }
  if (feature.id === "security") {
    return ["サーバーを選ぶ", "プリセットまたは各項目を設定", "変更を保存"];
  }
  return ["サーバーを選ぶ", `${feature.label}を設定`, "変更を保存"];
}

function renderDashboard() {
  const guild = selectedGuild();
  const canConfigure = selectedGuildCanConfigure();
  const page = activeSettingsPage();
  const view = activeSettingsView();
  const pageTitle =
    view === "user"
      ? state.user?.username ?? "ユーザー"
      : view === "host"
        ? "管理者用"
        : canConfigure
          ? guild?.name ?? ""
          : "サーバーを選択";
  if (view === "user") {
    return `
      <div class="dashboard-grid dashboard-grid--user">
        <div class="workspace workspace--user">
          <div class="workspace-main workspace-main--user">
            ${renderWorkspaceTitle(page.eyebrow, pageTitle, page.help, oneWorkspaceSteps(page, view), "user")}
            ${renderWorkspaceContent()}
          </div>
        </div>
      </div>
    `;
  }
  const serverLabel = view === "host" ? page.eyebrow : canConfigure ? guild?.name ?? "" : "サーバー未選択";
  return `
    <div class="dashboard-grid">
      ${renderFunctionSidebar()}
      <div class="workspace">
        <div class="workspace-layout">
          <div class="workspace-main">
            ${renderWorkspaceTitle(serverLabel, page.label, page.help, oneWorkspaceSteps(page, view), view === "host" ? "settings" : "server", renderWorkspaceMascotBubble("one", page.id))}
            ${renderNextStepsPanel("one")}
            ${renderWorkspaceContent()}
          </div>
        </div>
      </div>
      ${renderGuildList()}
    </div>
  `;
}

// 「次にできること」: APIから取得済みの保存状態だけを使い、選択中サーバーで次に設定できる項目を理由付きで示す。
// 未接続・読み込み中・エラー・未取得・対象サーバー不一致では結論を出さず、その状態を表示する。
function renderNextStepsPanel(product) {
  const model = product === "guard" ? guardNextStepsModel() : oneNextStepsModel();
  if (!model) {
    return "";
  }
  const open = state.nextSteps.open !== false;
  const ready = model.status === "ready";
  const actionable = ready ? sortNextStepItems(model.items.filter(nextStepIsActionable), model.currentId) : [];
  const done = ready ? model.items.filter((item) => item.status === "done") : [];
  const unknown = ready ? model.items.filter((item) => item.status === "unknown") : [];
  const classes = ["next-steps", `next-steps--${product}`];
  if (!open) {
    classes.push("next-steps--collapsed");
  }
  if (ready && hasUnsavedChanges()) {
    classes.push("next-steps--editing");
  }
  const countClass = !ready
    ? "next-steps__count--pending"
    : actionable.length === 0
      ? "next-steps__count--clear"
      : "";
  const totalCount = ready ? actionable.length + done.length : 0;
  const nextPick = !open && ready && actionable[0] ? actionable[0] : null;
  const countLabel = !ready
    ? model.statusLabel
    : actionable.length === 0
      ? `ぜんぶ設定ずみ！`
      : totalCount > 0
        ? `設定ずみ ${done.length}/${totalCount}`
        : `あと ${actionable.length}件`;
  return `
    <section class="${classes.join(" ")}" aria-labelledby="next-steps-title" data-next-steps>
      <div class="next-steps__header">
        <div class="next-steps__heading">
          ${icon("sparkle")}
          <h2 id="next-steps-title">次にできること</h2>
          <span class="next-steps__count ${countClass}">${escapeHtml(countLabel)}</span>
          ${nextPick ? `<span class="next-steps__peek">おすすめ: <strong>${escapeHtml(nextPick.label)}</strong></span>` : ""}
        </div>
        <div class="next-steps__header-actions">
          ${nextPick && nextPick.id !== model.currentId ? renderNextStepOpenButton(model, nextPick, `${nextPick.label}へ`) : ""}
          <button class="icon-button icon-button--ghost next-steps__toggle" type="button" data-action="toggle-next-steps" aria-expanded="${open}" ${open ? 'aria-controls="next-steps-body"' : ""}>
            <span>${open ? "閉じる" : "一覧を見る"}</span>${icon(open ? "chevronUp" : "chevronDown")}
          </button>
        </div>
      </div>
      ${open ? `
        <div class="next-steps__body" id="next-steps-body">
          ${ready ? renderNextStepsReady(model, actionable, done, unknown) : renderNextStepsState(model)}
        </div>
      ` : ""}
    </section>
  `;
}

function renderNextStepsState(model) {
  const iconName = model.status === "error" ? "alert" : model.status === "loading" ? "refresh" : "info";
  return `
    <p class="next-steps__state next-steps__state--${escapeAttribute(model.status)}">
      ${icon(iconName)}<span>${escapeHtml(model.message)}</span>
    </p>
  `;
}

function renderNextStepsReady(model, actionable, done, unknown) {
  const limit = 3;
  const showAll = Boolean(state.nextSteps.showAll);
  const visible = showAll ? actionable : actionable.slice(0, limit);
  const hiddenCount = actionable.length - visible.length;
  const firstSetup = done.length === 0 && actionable.length > 1;
  const emptyMessage = unknown.length
    ? "取得済みの項目は、案内している設定がそろっています。未取得の項目は下から確認できます。"
    : "案内している項目は、保存済みの設定でそろっています。運用に合わせて各ページで見直せます。";
  return `
    <p class="next-steps__note">
      ${escapeHtml(model.guildName ? `「${model.guildName}」の保存済みの設定をもとに表示しています。` : "保存済みの設定をもとに表示しています。")}
      最後に取得した設定値の案内です。Discord側の状態や権限、他の管理者による変更は確認していません。
      ${firstSetup ? "はじめて設定する場合は、上から順に進めるのがおすすめです。" : ""}
      <span class="next-steps__editing-note">このページの未保存の変更は、保存するまで反映されません。</span>
    </p>
    ${visible.length
      ? `<ol class="next-steps__list">${visible.map((item, index) => renderNextStepItem(model, item, index)).join("")}</ol>`
      : `<p class="next-steps__empty">${icon("success")}<span>${escapeHtml(emptyMessage)}</span></p>`}
    ${actionable.length > limit ? `
      <button class="next-steps__more" type="button" data-action="toggle-next-steps-all" aria-expanded="${showAll}">
        ${showAll ? "表示を減らす" : `ほか${hiddenCount}件を表示`}
      </button>
    ` : ""}
    ${done.length ? renderNextStepsDone(model, done) : ""}
    ${unknown.length ? renderNextStepsUnknown(model, unknown) : ""}
  `;
}

function renderNextStepItem(model, item, index) {
  const current = item.id === model.currentId;
  return `
    <li class="next-steps__item ${current ? "next-steps__item--current" : ""}">
      <span class="next-steps__index">${index + 1}</span>
      <div class="next-steps__copy">
        <div class="next-steps__title">
          ${icon(item.icon)}
          <strong>${escapeHtml(item.label)}</strong>
          <span class="next-steps__chip next-steps__chip--${escapeAttribute(item.status)} ${current ? "next-steps__saved-only" : ""}">${escapeHtml(nextStepChipLabel(item.status))}</span>
          ${current ? `<span class="next-steps__chip next-steps__chip--editing next-steps__editing-only">編集中</span>` : ""}
        </div>
        <p class="next-steps__reason ${current ? "next-steps__saved-only" : ""}">${escapeHtml(item.reason)}</p>
        ${current ? `<p class="next-steps__reason next-steps__editing-only">未保存の変更があります。保存すると、ここに反映されます。</p>` : ""}
      </div>
      ${current ? `<span class="next-steps__here">このページ</span>` : renderNextStepOpenButton(model, item)}
    </li>
  `;
}

function renderNextStepOpenButton(model, item, label = "開く") {
  // One は既存のページ切替（data-tab → requestPageChange）、Guard は既存の機能・サーバー切替を経由し、未保存変更の保護を通す。
  const target = model.product === "guard"
    ? `data-action="open-guard-next-step" data-next-step-feature="${escapeAttribute(item.id)}" data-next-step-guild="${escapeAttribute(model.guildId)}"`
    : `data-tab="${escapeAttribute(item.id)}"`;
  return `
    <button class="icon-button icon-button--ghost next-steps__open" type="button" ${target} aria-label="${escapeAttribute(`${item.label}を開く`)}">
      <span>${escapeHtml(label)}</span>${icon("chevronRight")}
    </button>
  `;
}

function renderNextStepsDone(model, done) {
  return `
    <div class="next-steps__summary">
      <span class="next-steps__summary-label">保存済み</span>
      <span class="next-steps__summary-items">
        ${done.map((item) => `
          <span class="next-steps__tag">
            ${escapeHtml(item.label)}${item.id === model.currentId ? `<span class="next-steps__editing-only">（編集中）</span>` : ""}
          </span>
        `).join("")}
      </span>
    </div>
  `;
}

function renderNextStepsUnknown(model, unknown) {
  const first = unknown.find((item) => item.id !== model.currentId) ?? null;
  const labels = unknown.slice(0, 3).map((item) => item.label).join("、");
  const rest = unknown.length > 3 ? ` ほか${unknown.length - 3}件` : "";
  return `
    <div class="next-steps__summary next-steps__summary--unknown">
      <span class="next-steps__summary-label">未取得</span>
      <span>${escapeHtml(`${labels}${rest}`)}：開くと保存状態を確認できます。</span>
      ${first ? renderNextStepOpenButton(model, first, `${first.label}を開く`) : ""}
    </div>
  `;
}

function nextStepIsActionable(item) {
  return ["todo", "partial", "optional"].includes(item.status);
}

function nextStepChipLabel(status) {
  return { todo: "未設定", partial: "あと一歩", optional: "任意" }[status] ?? "";
}

function sortNextStepItems(items, currentId) {
  const rank = { partial: 0, todo: 1, optional: 2 };
  return items
    .map((item, index) => ({ item, index }))
    .sort((left, right) => {
      const currentDiff = (left.item.id === currentId ? 0 : 1) - (right.item.id === currentId ? 0 : 1);
      const statusDiff = (rank[left.item.status] ?? 3) - (rank[right.item.status] ?? 3);
      return currentDiff || statusDiff || left.index - right.index;
    })
    .map(({ item }) => item);
}

function syncNextStepsEditingState() {
  // 入力中は render が保留されるため、編集中の表示だけはここで即時に切り替える。
  const panel = root.querySelector("[data-next-steps]");
  if (panel) {
    panel.classList.toggle("next-steps--editing", hasUnsavedChanges());
  }
}

function oneNextStepsModel() {
  const view = activeSettingsView();
  if (view !== "tts" && view !== "features") {
    return null;
  }
  const guild = selectedGuild();
  const base = {
    product: "one",
    guildId: state.selectedGuildId ?? "",
    guildName: guild?.name ?? "",
    currentId: activeSettingsPage().id,
    items: [],
  };
  if (!state.selectedGuildId || !selectedGuildCanConfigure()) {
    const installHint = state.guilds.some(oneGuildInstallable)
      ? "BOTが入っていないサーバーは、サーバー一覧の「BOT未導入」から導入できます。導入後は「一覧を再確認」で反映できます。"
      : "";
    return { ...base, status: "unselected", statusLabel: "サーバー未選択", message: `設定するサーバーを選ぶと、そのサーバーで次にできることを表示します。${installHint}` };
  }
  if (!state.browserOnline) {
    return { ...base, status: "offline", statusLabel: "未接続", message: "ネットワークに接続されていないため、表示を控えています。接続が戻ると保存状態から表示します。" };
  }
  if (state.loading || state.guildDataRequestGuildId) {
    return { ...base, status: "loading", statusLabel: "読み込み中", message: "このサーバーの保存状態を読み込み中です。" };
  }
  if (state.guildDataError) {
    return { ...base, status: "error", statusLabel: "取得エラー", message: "保存状態を取得できなかったため、次にできることは表示していません。" };
  }
  if (state.guildDataGuildId !== state.selectedGuildId) {
    return { ...base, status: "mismatch", statusLabel: "未取得", message: "選択中のサーバーの保存状態をまだ取得していないため、表示を控えています。" };
  }
  const features = state.savedFeatureSettings ? normalizeFeatureSettings(state.savedFeatureSettings) : null;
  const tts = state.savedSettings ? normalizeDashboardSettings(state.savedSettings) : null;
  const visiblePageIds = new Set(visibleSettingsPages().map((page) => page.id));
  const items = oneNextStepDefinitions()
    .filter((definition) => visiblePageIds.has(definition.id))
    .map((definition) => {
      const page = SETTINGS_PAGES.find((item) => item.id === definition.id);
      const source = definition.source === "tts" ? tts : features;
      const result = source ? definition.evaluate(source) : { status: "unknown", reason: "" };
      return { id: definition.id, label: page?.label ?? definition.id, icon: page?.icon ?? "settings", reason: "", ...result };
    });
  if (items.every((item) => item.status === "unknown")) {
    return { ...base, status: "unknown", statusLabel: "未取得", message: "このサーバーの保存状態はまだ取得していません。" };
  }
  return { ...base, status: "ready", items };
}

function oneNextStepDefinitions() {
  // 並び順は初回導入で進めやすい順。サーバーの運用によって不要な項目もあるため「必須」とは表示しない。
  return [
    { id: "welcome-message", source: "features", evaluate: (features) => evaluateMemberMessageStep(features.welcome_message, false) },
    { id: "tts", source: "tts", evaluate: evaluateTtsStep },
    { id: "ticket", source: "features", evaluate: (features) => evaluateTicketStep(features.ticket) },
    { id: "role-panel", source: "features", evaluate: (features) => evaluateRolePanelStep(features.role_panel) },
    { id: "vc-notification", source: "features", evaluate: (features) => evaluateVcNotificationStep(features.vc_notification) },
    { id: "temporary-vc", source: "features", evaluate: (features) => evaluateTemporaryVoiceStep(features.temporary_voice) },
    { id: "bump-rank", source: "features", evaluate: (features) => evaluateBumpRankStep(features.bump_rank) },
    { id: "leave-message", source: "features", evaluate: (features) => evaluateMemberMessageStep(features.leave_message, true) },
    { id: "server-rank", source: "features", evaluate: (features) => evaluateServerRankStep(features.bump_rank) },
    { id: "global-chat", source: "features", evaluate: (features) => evaluateGlobalChatStep(features.global_chat_channel_id) },
    { id: "sticky-message", source: "features", evaluate: (features) => evaluateStickyMessageStep(features.sticky_messages) },
  ];
}

function evaluateMemberMessageStep(value, isLeave) {
  const settings = normalizeWelcomeMessageSettings(value);
  const pendingStatus = isLeave ? "optional" : "todo";
  if (settings.enabled && settings.channel_id && settings.message) {
    return { status: "done" };
  }
  if (settings.enabled) {
    return { status: "partial", reason: "送信はONで保存されていますが、送信先チャンネルか本文が保存されていません。" };
  }
  if (settings.channel_id || settings.message) {
    return { status: pendingStatus, reason: "送信先や本文は保存されていますが、送信はOFFです。" };
  }
  return {
    status: pendingStatus,
    reason: isLeave
      ? "メンバーが退出したとき、指定チャンネルへメッセージを送れます。"
      : "新しく参加したメンバーへ、指定チャンネルで歓迎メッセージを送れます。送信先と本文を決めて保存します。",
  };
}

function evaluateTtsStep(settings) {
  if (!settings.tts_enabled) {
    return { status: "todo", reason: "読み上げはOFFで保存されています。ONにして、声や速度、ユーザー辞書を整えられます。" };
  }
  if (!(settings.auto_join_rules ?? []).length) {
    return { status: "optional", reason: "読み上げはONです。VCとテキストチャンネルを組み合わせた自動読み上げ設定は、まだ保存されていません。" };
  }
  return { status: "done" };
}

function evaluateTicketStep(value) {
  const settings = normalizeTicketSettings(value);
  const ready = Boolean(settings.category_id && settings.staff_role_id && settings.panel_channel_id);
  if (ready && settings.panel_message_id) {
    return { status: "done" };
  }
  if (ready) {
    return { status: "partial", reason: "カテゴリ、スタッフロール、パネル送信先は保存済みです。送信済みパネルの記録がないため、「パネルを送信」で設置できます。" };
  }
  if (settings.category_id || settings.staff_role_id || settings.panel_channel_id) {
    return { status: "partial", reason: "一部の項目だけが保存されています。カテゴリ、スタッフロール、パネル送信先がそろうとパネルを送信できます。" };
  }
  return { status: "todo", reason: "メンバーが問い合わせ用のチケットを作れるようにできます。カテゴリ、スタッフロール、パネル送信先を保存してからパネルを送信します。" };
}

function evaluateRolePanelStep(value) {
  const settings = normalizeRolePanelSettings(value);
  const optionCount = settings.options.filter((option) => option.emoji && option.role_id).length;
  const ready = Boolean(settings.channel_id && optionCount > 0);
  if (ready && settings.message_id) {
    return { status: "done" };
  }
  if (ready) {
    return { status: "partial", reason: "送信先と、絵文字とロールの組み合わせは保存済みです。送信済みパネルの記録がないため、「パネルを送信」で設置できます。" };
  }
  if (settings.channel_id || optionCount > 0) {
    return { status: "partial", reason: "送信先チャンネルと、絵文字とロールの組み合わせ（1件以上）がそろうとパネルを送信できます。" };
  }
  return { status: "todo", reason: "メンバーがリアクション・ボタン・セレクトメニューでロールを付け外しできるパネルを作れます。" };
}

function evaluateVcNotificationStep(value) {
  const settings = normalizeVcNotificationSettings(value);
  if (settings.notification_channel_id && (!settings.role_id || settings.reaction_channel_id)) {
    return { status: "done" };
  }
  if (settings.role_id && !settings.reaction_channel_id) {
    return { status: "partial", reason: "通知ロールを使う場合は、リアクション案内チャンネルも選択してください。" };
  }
  if (settings.reaction_channel_id || settings.notification_channel_id || settings.role_id) {
    return { status: "partial", reason: "VC参加通知チャンネルを選択してください。ロールは任意で、未選択ならメンションなしで通知します。" };
  }
  return { status: "todo", reason: "VC参加をチャンネルへ通知できます。通知ロールは任意で、未選択ならメンションなしで送信します。" };
}

function evaluateTemporaryVoiceStep(value) {
  const settings = normalizeTemporaryVoiceSettings(value);
  if (settings.trigger_channel_id && settings.category_id) {
    return { status: "done" };
  }
  if (settings.trigger_channel_id || settings.category_id) {
    return { status: "partial", reason: "登録VCと作成先カテゴリの一方だけが保存されています。" };
  }
  return { status: "todo", reason: "登録VCに参加したメンバー用に、一時VCを自動で作成できます。" };
}

function evaluateBumpRankStep(value) {
  const settings = normalizeBumpRankSettings(value);
  if (settings.channel_id && settings.role_id) {
    return { status: "done" };
  }
  if (settings.channel_id || settings.role_id) {
    return { status: "partial", reason: "再通知チャンネルとメンションロールの一方だけが保存されています。" };
  }
  return { status: "todo", reason: "DISBOARDの/bumpやディス速の/upの成功を検知し、2時間後に再実行を通知できます。" };
}

function evaluateServerRankStep(value) {
  const settings = normalizeBumpRankSettings(value);
  if (!settings.active_ranking_sources.length) {
    return { status: "optional", reason: "アクティブランクに加算する項目が保存されていません。加算する項目を選べます。" };
  }
  if (settings.reset_interval === "none") {
    return { status: "optional", reason: "アクティブランクの定期リセットと、リセット時のランキング送信を設定できます。" };
  }
  if (!settings.ranking_channel_id) {
    return { status: "optional", reason: "リセット周期は保存されていますが、リセット時にランキングを送るチャンネルは保存されていません。" };
  }
  return { status: "done" };
}

function evaluateGlobalChatStep(channelId) {
  if (normalizeNullableString(channelId)) {
    return { status: "done" };
  }
  return { status: "optional", reason: "指定したチャンネルの投稿を、グローバルチャットを有効にした他サーバーと中継できます。" };
}

function evaluateStickyMessageStep(rules) {
  if (Array.isArray(rules) && rules.length > 0) {
    return { status: "done" };
  }
  return { status: "optional", reason: "重要な案内を、チャンネルの下部に再掲できます。" };
}

function guardNextStepsModel() {
  const feature = activeGuardFeature();
  if (!["verification", "security", "invitation", "moderation", "risk", "logging", "operator-notices"].includes(feature.id)) {
    return null;
  }
  const guild = activeGuardSelectedGuild();
  const base = {
    product: "guard",
    guildId: guild?.id ?? "",
    guildName: guild?.name ?? "",
    currentId: feature.id,
    items: [],
  };
  if (!guardNetworkAvailable()) {
    return { ...base, status: "offline", statusLabel: "未接続", message: "ネットワークに接続されていないため、表示を控えています。接続が戻ると保存状態から表示します。" };
  }
  if (state.guard.source === "api-error") {
    return { ...base, status: "error", statusLabel: "接続エラー", message: "Guard APIに接続できないため、次にできることは表示していません。" };
  }
  if (state.guard.loading || !state.guard.loadedAt) {
    return { ...base, status: "loading", statusLabel: "読み込み中", message: "Guardの保存状態を読み込み中です。" };
  }
  if (state.guard.source !== "api" || !state.guard.hasLoadedApiSettings) {
    return { ...base, status: "unknown", statusLabel: "未取得", message: "Guard APIから保存状態をまだ取得していないため、表示を控えています。" };
  }
  if (!state.guard.nextStepsSettingsComplete) {
    return { ...base, status: "error", statusLabel: "一部未取得", message: "設定の一部を取得できなかったため、案内を表示していません。該当する画面で設定を再取得してください。" };
  }
  if (!guild) {
    const installHint = guardInstallableGuilds().length
      ? "Guard BOTが入っていないサーバーは、サーバー一覧の「BOT未導入」から導入できます。導入後は「一覧を再確認」で反映できます。"
      : guardUnconfirmedGuilds().length
        ? "参加状態を確認できないサーバーは、サーバー一覧の「一覧を再確認」から確認し直せます。"
        : "";
    return { ...base, status: "unselected", statusLabel: "サーバー未選択", message: `設定するサーバーを選ぶと、そのサーバーで次にできることを表示します。${installHint}` };
  }
  const items = guardNextStepDefinitions().map((definition) => {
    const featureMeta = GUARD_FEATURES.find((item) => item.id === definition.id);
    return {
      id: definition.id,
      label: featureMeta?.label ?? definition.id,
      icon: featureMeta?.icon ?? "shield",
      reason: "",
      ...definition.evaluate(guild.id),
    };
  });
  const liveOps = state.upgrades?.guardOpsByGuild?.[guild.id];
  const liveReport = liveOps?.report;
  if (liveReport && typeof liveReport === "object") {
    const criticals = Array.isArray(liveReport.criticals) ? liveReport.criticals : [];
    const warnings = Array.isArray(liveReport.warnings) ? liveReport.warnings : [];
    if (criticals.length > 0) {
      items.unshift({
        id: "security",
        label: "実権限診断（要対応）",
        icon: "alert",
        status: "partial",
        reason: `実状態ヘルスチェック（${liveReport.score ?? "-"}/100）: ${criticals[0]}`,
      });
    } else if (warnings.length > 0) {
      items.push({
        id: "security",
        label: "実権限診断",
        icon: "shield",
        status: "optional",
        reason: `実状態ヘルスチェック（${liveReport.score ?? "-"}/100）: ${warnings[0]}`,
      });
    }
  }
  return { ...base, status: "ready", items };
}

function guardNextStepDefinitions() {
  const savedRow = (rows, guildId) => (Array.isArray(rows) ? rows.find((row) => row.guild_id === guildId) : null) ?? null;
  return [
    {
      id: "verification",
      evaluate: (guildId) => {
        const row = savedRow(state.guard.verificationSettings, guildId);
        if (!row) {
          return { status: "todo", reason: "認証ボタンの配置先、付与ロール、ログの送信先を設定できます。保存後にパネルと権限を確認してください。" };
        }
        if (!row.enabled) {
          return { status: "todo", reason: "認証設定は保存されていますが、認証機能はOFFです。" };
        }
        if (!row.button_channel_id || !row.log_channel_id || !row.role_id) {
          return { status: "partial", reason: "認証はONですが、認証ボタンの配置チャンネル、ログチャンネル、付与ロールがそろっていません。" };
        }
        return { status: "done" };
      },
    },
    {
      id: "logging",
      evaluate: (guildId) => {
        const row = savedRow(state.guard.loggingSettings, guildId);
        const activeCount = row
          ? Object.values(row.events ?? {}).filter((event) => event?.enabled && event?.channel_id).length
          : 0;
        if (activeCount > 0) {
          return { status: "done" };
        }
        if (row && Object.values(row.events ?? {}).some((event) => event?.channel_id)) {
          return { status: "partial", reason: "送信先があるログはOFFです。有効にするイベントと送信先を確認してください。" };
        }
        return { status: "todo", reason: "ログの送信先チャンネルが保存されていません。参加・BAN・ロール変更などを、イベントごとに記録先へ送れます。" };
      },
    },
    {
      id: "moderation",
      evaluate: (guildId) => {
        const row = savedRow(state.guard.moderationSettings, guildId);
        const features = Object.values(row?.features ?? {});
        if (!features.some((item) => item?.enabled)) {
          return { status: "todo", reason: "保存済みの設定では、有効な検知がありません。連投・招待リンク・メンションなどから必要な検知を選べます。はじめは「ゆるめ」から試せます。" };
        }
        const ngWords = row?.features?.ng_words;
        if (ngWords?.enabled && !(ngWords.ng_words ?? []).length) {
          return { status: "partial", reason: "NGワード検知はONですが、NGワードが保存されていません。" };
        }
        return { status: "done" };
      },
    },
    {
      id: "risk",
      evaluate: (guildId) => {
        const row = savedRow(state.guard.riskSettings, guildId);
        if (row?.enabled) {
          return { status: "done" };
        }
        return {
          status: "todo",
          reason: `${row ? "危険度判断はOFFで保存されています。" : "危険度判断の保存済み設定がありません。"}有効にすると、Guardが観測した情報から参加者の危険度を算出し、管理者DMやログで確認できます。`,
        };
      },
    },
    {
      id: "invitation",
      evaluate: (guildId) => {
        const row = savedRow(state.guard.invitationSettings, guildId);
        if (row?.enabled) {
          return { status: "done" };
        }
        return { status: "optional", reason: "新しく作成された招待リンクを、作成直後に無効化できます。既存のリンクは変更しません。必要なときだけONにしてください。" };
      },
    },
  ];
}

function requestGuardNextStep(featureId, guildId) {
  if (state.activeProduct !== "guard" || !featureId) {
    return;
  }
  const targetGuildId = String(guildId ?? "");
  const targetGuildAvailable = guardConfigurableGuilds().some((guild) => guild.id === targetGuildId);
  // 既存の機能切替を使う。未保存の変更があれば保存/破棄バーが出て、ここでは遷移しない。
  requestGuardFeatureChange(featureId);
  if (!targetGuildAvailable) {
    return;
  }
  if (state.guard.pendingFeatureId === featureId) {
    // 保存/破棄の完了後に、案内を出したサーバーへ合わせる。
    state.guard.pendingFeatureGuildId = targetGuildId;
    return;
  }
  if (
    state.guard.activeFeature === featureId &&
    !hasPendingNavigation() &&
    activeGuardSelectedGuild()?.id !== targetGuildId
  ) {
    // 既存のサーバー切替を使う（未保存の変更があれば保存/破棄バーで止まる）。
    requestGuardGuildChange(targetGuildId);
  }
}

function alignGuardFeatureGuild(guildId) {
  const targetGuildId = String(guildId ?? "");
  if (
    !targetGuildId ||
    activeGuardSelectedGuild()?.id === targetGuildId ||
    hasUnsavedChanges() ||
    !guardConfigurableGuilds().some((guild) => guild.id === targetGuildId)
  ) {
    return;
  }
  applyGuardSettingsForGuild(targetGuildId, { preserveNotice: true });
  void ensureDashboardAccessLogged("guard", targetGuildId);
}

async function ensureGuardDashboardReady(options = {}) {
  if (!state.user || !getAuthToken()) {
    return loadGuardPublicStatus(options);
  }
  if (state.guard.source === "api" && state.guard.hasLoadedApiSettings) {
    const statusUpdated = await loadGuardStatus({
      silent: options.silent,
      renderAfter: options.renderAfter,
    });
    if (state.guard.source === "api" && state.guard.hasLoadedApiSettings) {
      return statusUpdated;
    }
  }
  return loadGuardData(options);
}

async function loadGuardData(options = {}) {
  if (!state.user || !getAuthToken()) {
    resetGuardAuthenticatedState();
    if (options.renderAfter !== false) {
      render();
    }
    return;
  }
  if (state.guard.setupGuildId && !options.afterSetup) return false;
  if (guardDataLoadPromise) {
    return guardDataLoadPromise;
  }

  const loadPromise = performGuardDataLoad(options);
  guardDataLoadPromise = loadPromise;
  try {
    const result = await loadPromise;
    if (state.guard.source === "api" && state.guard.hasLoadedApiSettings) {
      cancelGuardReconnect({ resetAttempts: true });
    } else if (state.guard.source === "api-error") {
      scheduleGuardReconnect();
    }
    return result;
  } finally {
    if (guardDataLoadPromise === loadPromise) {
      guardDataLoadPromise = null;
      state.guard.inFlight = false;
    }
  }
}

// A successful, validated list may legitimately be empty. A failed or malformed list
// must never turn into a writable default form, even if /status is healthy.
function guardSettingsResponseValid(section, result) {
  const rows = result.status === "fulfilled" ? result.value?.settings : null;
  if (!Array.isArray(rows)) return false;
  const seen = new Set();
  return rows.every((row) => {
    const id = row?.guild_id;
    if (!isObject(row) || typeof id !== "string" || !/^\d{1,20}$/.test(id) || seen.has(id)) return false;
    seen.add(id);
    if (section === "security") {
      return ["anti_nuke", "phishing", "raid_mode", "escalation", "trust"].every(
        (key) => isObject(row[key]) && typeof row[key].enabled === "boolean",
      ) && typeof row.backup?.auto_snapshot_enabled === "boolean" &&
        (row.dry_run_until == null || (typeof row.dry_run_until === "string" && Number.isFinite(Date.parse(row.dry_run_until))));
    }
    if (section === "moderation") {
      const spam = row.features?.spam;
      return typeof spam?.enabled === "boolean" && ["log", "delete", "kick", "ban"].includes(spam.action);
    }
    if (section === "logging") {
      return isObject(row.events) && !Array.isArray(row.events) && Object.keys(row.events).length > 0 &&
        Object.values(row.events).every((event) => typeof event?.enabled === "boolean");
    }
    return typeof row.enabled === "boolean";
  });
}

function requireGuardSavedRow(section, guildId, payload) {
  const response = { status: "fulfilled", value: { settings: [payload?.settings] } };
  if (payload?.ok === true && payload.settings?.guild_id === guildId && guardSettingsResponseValid(section, response)) return;
  state.guard.settingsReady[section] = false;
  state.guard.nextStepsSettingsComplete = false;
  throw new Error("保存結果を確認できません。再実行せず、設定を再取得してください。");
}

function guardSettingsReadable(section, guildId) {
  return Boolean(
    state.guard.source === "api" && state.guard.hasLoadedApiSettings &&
    state.guard.settingsReady[section] && state.guard.settingsGuildIds.has(guildId) &&
    !(state.guard.setupGuildId && ["security", "moderation", "logging"].includes(section)),
  );
}

function guardSettingsCanSave(section) {
  const guildId = state.guard[section + "Form"]?.guild_id;
  return Boolean(
    !state.guard[section + "Saving"] && guardSettingsReadable(section, guildId) &&
    guardConfigurableGuilds().some((guild) => guild.id === guildId),
  );
}

function guardSettingsSection(feature) {
  if (feature === "bot-check") return "botCheck";
  if (feature === "operator-notices") return "operatorNotices";
  return feature;
}


async function performGuardDataLoad(options = {}) {
  state.guard.inFlight = true;
  const hadLoadedApiSettings = state.guard.hasLoadedApiSettings;
  const requestId = state.requestIds.guard + 1;
  state.requestIds.guard = requestId;
  const mutationGeneration = state.guard.mutationGeneration;
  state.guard.apiError = null;
  if (!state.guard.loadedAt) {
    state.guard.health = null;
  }
  state.guard.loading = !state.guard.loadedAt || !options.silent;
  if (!options.silent) {
    render();
  }

  if (state.guard.apiBase) {
    try {
      const [healthResult, statusResult, settingsResult, botCheckResult, invitationResult, operatorNoticesResult, moderationResult, loggingResult, riskResult, optionsResult, securityResult] = await Promise.allSettled([
        guardFetchJson(guardApiUrl("/health")),
        guardFetchJson(guardApiUrl("/status")),
        guardFetchJson(guardApiUrl("/verification/settings")),
        guardFetchJson(guardApiUrl("/bot-check/settings")),
        guardFetchJson(guardApiUrl("/invitation/settings")),
        guardFetchJson(guardApiUrl("/operator-notices/settings")),
        guardFetchJson(guardApiUrl("/moderation/settings")),
        guardFetchJson(guardApiUrl("/logging/settings")),
        guardFetchJson(guardApiUrl("/risk/settings")),
        guardFetchJson(guardApiUrl("/verification/options")),
        guardFetchJson(guardApiUrl("/security/settings")),
      ]);
      if (healthResult.status !== "fulfilled") {
        throw healthResult.reason;
      }
      if (statusResult.status !== "fulfilled") {
        throw statusResult.reason;
      }
      if (!hadLoadedApiSettings) {
        const requiredSettingsFailure = [settingsResult, botCheckResult, invitationResult, operatorNoticesResult, moderationResult, loggingResult, riskResult]
          .find((result) => result.status === "rejected");
        if (requiredSettingsFailure?.status === "rejected") {
          throw requiredSettingsFailure.reason;
        }
      }
      if (requestId !== state.requestIds.guard) {
        return;
      }
      if (mutationGeneration !== state.guard.mutationGeneration) {
        state.guard.loading = false;
        state.guard.inFlight = false;
        if (options.renderAfter !== false) {
          render();
        }
        return;
      }
      const results = {
        verification: settingsResult, botCheck: botCheckResult, invitation: invitationResult,
        operatorNotices: operatorNoticesResult, security: securityResult,
        moderation: moderationResult, logging: loggingResult, risk: riskResult,
      };
      const ready = Object.fromEntries(
        Object.entries(results).map(([key, result]) => [key, guardSettingsResponseValid(key, result)]),
      );
      state.guard.settingsReady = ready;
      state.guard.nextStepsSettingsComplete = Object.values(ready).every(Boolean);
      state.guard.health = healthResult.value;
      state.guard.status = normalizeGuardStatus(statusResult.value);
      state.guard.events = [];
      if (ready.verification) {
        state.guard.verificationSettings = normalizeGuardVerificationSettings(settingsResult.value?.settings);
      }
      if (ready.botCheck) {
        state.guard.botCheckSettings = normalizeGuardBotCheckSettings(botCheckResult.value?.settings);
      }
      state.guard.securityUnsupported = securityResult.status === "rejected" &&
        securityResult.reason instanceof ApiError && securityResult.reason.status === 404;
      if (ready.security) {
        state.guard.securitySettings = normalizeGuardSecuritySettings(securityResult.value.settings);
      }
      if (ready.invitation) {
        state.guard.invitationSettings = normalizeGuardInvitationSettings(invitationResult.value?.settings);
      }
      if (ready.operatorNotices) {
        state.guard.operatorNoticesSettings = normalizeGuardOperatorNoticesSettings(operatorNoticesResult.value?.settings);
      }
      if (ready.moderation) {
        state.guard.moderationCatalog = normalizeGuardModerationCatalog(moderationResult.value);
        state.guard.moderationSettings = normalizeGuardModerationSettings(moderationResult.value?.settings);
      }
      if (ready.logging) {
        state.guard.loggingSettings = normalizeGuardLoggingSettings(loggingResult.value?.settings);
        state.guard.loggingHealth = normalizeGuardLoggingHealth(loggingResult.value?.health);
      }
      if (ready.risk) {
        state.guard.riskSettings = normalizeGuardRiskSettings(riskResult.value?.settings);
        const riskActions = Array.isArray(riskResult.value?.actions)
          ? riskResult.value.actions.map((action) => ({
              id: String(action?.id ?? ""),
              label: String(action?.label ?? action?.id ?? ""),
            })).filter((action) => action.id)
          : [];
        state.guard.riskActions = riskActions.length
          ? riskActions
          : GUARD_RISK_ACTIONS.filter((action) => ["none", "log"].includes(action.id));
        state.guard.riskMemberActionsEnabled = riskResult.value?.member_actions_enabled === true;
      }
      state.guard.verificationRecords = [];
      if (optionsResult.status === "fulfilled" && isObject(optionsResult.value)) {
        state.guard.verificationOptions = normalizeGuardVerificationOptions(optionsResult.value);
        state.guard.verificationOptionsError = null;
      } else if (optionsResult.status === "rejected") {
        state.guard.verificationOptionsError = optionsResult.reason instanceof Error ? optionsResult.reason.message : String(optionsResult.reason);
      } else {
        // 空・不正な応答で前回の一覧を「最新」と扱わないよう、取得失敗として残す。
        state.guard.verificationOptionsError = "Guardのサーバー情報を読み取れませんでした。";
      }
      state.guard.settingsGuildIds = new Set(guardConfigurableGuilds().map((guild) => guild.id));
      hydrateGuardVerificationForm();
      hydrateGuardBotCheckForm();
      hydrateGuardSecurityForm();
      hydrateGuardInvitationForm();
      hydrateGuardOperatorNoticesForm();
      hydrateGuardModerationForm();
      hydrateGuardLoggingForm();
      hydrateGuardRiskForm();
      syncSupportGuildSelection();
      state.guard.source = "api";
      state.guard.apiError = null;
      state.guard.hasLoadedApiSettings = true;
      state.guard.statusFailureCount = 0;
      state.guard.statusLastSuccessAt = new Date().toISOString();
      state.guard.loadedAt = new Date().toISOString();
      state.guard.loading = false;
      if (options.renderAfter !== false) {
        render();
      }
      state.guard.inFlight = false;
      return;
    } catch (error) {
      if (requestId !== state.requestIds.guard) {
        return;
      }
      state.guard.settingsReady = {};
      state.guard.settingsGuildIds = new Set();
      state.guard.nextStepsSettingsComplete = false;
      state.guard.apiError = error instanceof Error ? error.message : String(error);
      state.guard.source = "api-error";
    }
  }

  if (state.guard.apiBase && state.guard.loadedAt) {
    state.guard.loading = false;
    state.guard.inFlight = false;
    if (options.renderAfter !== false) {
      render();
    }
    return;
  }

  state.guard.status = normalizeGuardStatus(null);
  if (requestId !== state.requestIds.guard) {
    return;
  }
  if (mutationGeneration !== state.guard.mutationGeneration) {
    state.guard.loading = false;
    state.guard.inFlight = false;
    if (options.renderAfter !== false) {
      render();
    }
    return;
  }
  state.guard.events = [];
  state.guard.loadedAt = new Date().toISOString();
  if (!state.guard.apiBase) {
    state.guard.source = "not-configured";
  } else {
    state.guard.statusFailureCount = Math.max(1, state.guard.statusFailureCount);
  }
  state.guard.verificationSettings = [];
  state.guard.botCheckSettings = [];
  state.guard.securitySettings = [];
  state.guard.invitationSettings = [];
  state.guard.operatorNoticesSettings = [];
  state.guard.moderationSettings = [];
  state.guard.moderationCatalog = normalizeGuardModerationCatalog(null);
  state.guard.loggingSettings = [];
  state.guard.loggingHealth = [];
  state.guard.riskSettings = [];
  state.guard.riskActions = GUARD_RISK_ACTIONS.filter((action) => ["none", "log"].includes(action.id));
  state.guard.riskMemberActionsEnabled = false;
  state.guard.verificationOptions = null;
  state.guard.verificationRecords = [];
  hydrateGuardVerificationForm();
  hydrateGuardBotCheckForm();
  hydrateGuardSecurityForm();
  hydrateGuardInvitationForm();
  hydrateGuardOperatorNoticesForm();
  hydrateGuardModerationForm();
  hydrateGuardLoggingForm();
  hydrateGuardRiskForm();
  syncSupportGuildSelection();
  state.guard.loading = false;
  if (options.renderAfter !== false) {
    render();
  }
  state.guard.inFlight = false;
}

function cancelGuardReconnect(options = {}) {
  if (guardDataRetryTimerId) {
    window.clearTimeout(guardDataRetryTimerId);
    guardDataRetryTimerId = null;
  }
  state.guard.reconnectAt = null;
  if (options.resetAttempts) {
    state.guard.reconnectAttempt = 0;
  }
}

function scheduleGuardReconnect() {
  if (
    guardDataRetryTimerId ||
    !guardReconnectEligible() ||
    state.guard.reconnectAttempt >= GUARD_RECONNECT_DELAYS_MS.length
  ) {
    return;
  }
  const delayMs = GUARD_RECONNECT_DELAYS_MS[state.guard.reconnectAttempt];
  state.guard.reconnectAttempt += 1;
  state.guard.reconnectAt = Date.now() + delayMs;
  guardDataRetryTimerId = window.setTimeout(() => {
    guardDataRetryTimerId = null;
    state.guard.reconnectAt = null;
    if (!guardReconnectEligible()) {
      return;
    }
    void loadGuardData({ silent: false, autoRetry: true });
  }, delayMs);
  if (state.activeProduct === "guard") {
    render();
  }
}

function guardReconnectEligible() {
  return Boolean(
    state.activeProduct === "guard" &&
      !document.hidden &&
      guardNetworkAvailable() &&
      state.user &&
      getAuthToken() &&
      state.guard.source === "api-error"
  );
}

async function retryGuardConnection(options = {}) {
  cancelGuardReconnect({ resetAttempts: options.manual !== false });
  if (!state.user || !getAuthToken()) {
    return loadGuardPublicStatus({ silent: false });
  }
  state.guard.loadedAt = null;
  state.guard.hasLoadedApiSettings = false;
  return loadGuardData({ silent: false, force: true });
}

async function loadGuardPublicStatus(options = {}) {
  if (state.user && getAuthToken()) {
    return false;
  }
  const requestId = state.requestIds.guardPublicStatus + 1;
  state.requestIds.guardPublicStatus = requestId;
  const previousPublicStatus = state.guard.publicStatus;
  const wasLoading = Boolean(previousPublicStatus?.loading);
  const previousPublicSignature = `${wasLoading}|${Boolean(previousPublicStatus?.online)}|${String(previousPublicStatus?.error ?? "")}`;
  state.guard.publicStatus = {
    ...previousPublicStatus,
    loading: options.silent ? wasLoading : true,
    error: options.silent ? previousPublicStatus?.error ?? null : null,
  };
  if (!options.silent && options.renderAfter !== false) {
    render();
  }

  try {
    if (!state.guard.apiBase) {
      throw new ApiError(0, "Guard APIの接続先が設定されていません。", undefined, "GUARD_API_NOT_CONFIGURED");
    }
    const [health, status] = await Promise.all([
      guardFetchJson(guardApiUrl("/health")),
      guardFetchJson(guardApiUrl("/status")),
    ]);
    if (requestId !== state.requestIds.guardPublicStatus) {
      return false;
    }
    const normalizedStatus = normalizeGuardStatus(status);
    const healthOk = String(health?.status ?? "").toLowerCase() === "ok";
    state.guard.publicStatus = {
      loading: false,
      online: healthOk && normalizedStatus.online,
      checkedAt: new Date().toISOString(),
      error: healthOk && normalizedStatus.online
        ? null
        : "Guardは起動準備中、またはステータス更新待ちです。",
    };
    return state.guard.publicStatus.online;
  } catch (error) {
    if (requestId !== state.requestIds.guardPublicStatus) {
      return false;
    }
    state.guard.publicStatus = {
      loading: false,
      online: false,
      checkedAt: new Date().toISOString(),
      error: formatError(error, "Guard APIに接続できませんでした。"),
    };
    return false;
  } finally {
    if (requestId === state.requestIds.guardPublicStatus && options.renderAfter !== false) {
      const nextStatus = state.guard.publicStatus;
      const nextSignature = `${Boolean(nextStatus?.loading)}|${Boolean(nextStatus?.online)}|${String(nextStatus?.error ?? "")}`;
      const badgeShowsChecking = Boolean(root.querySelector(".guest-connection--checking"));
      if (!options.silent || wasLoading || badgeShowsChecking || nextSignature !== previousPublicSignature) {
        render();
      } else if (nextStatus?.online) {
        const detailEl = root.querySelector("[data-guard-public-detail]");
        if (detailEl) {
          detailEl.textContent = `最終確認 ${formatTimeOnly(nextStatus.checkedAt)}`;
        }
      }
    }
  }
}

async function loadGuardStatus(options = {}) {
  if (!state.user || !getAuthToken() || state.guard.inFlight || state.guard.statusInFlight) {
    return false;
  }

  const guardSession = captureGuardSessionIdentity();
  if (!guardSession) {
    return false;
  }

  const requestId = state.requestIds.guard;
  if (!state.guard.apiBase) {
    return false;
  }
  const statusUrl = guardApiUrl("/status");
  const statusRequestId = state.guard.statusRequestId + 1;
  state.guard.statusRequestId = statusRequestId;
  state.guard.statusInFlight = true;
  try {
    const nextStatus = normalizeGuardStatus(await guardFetchJson(statusUrl));
    if (
      requestId !== state.requestIds.guard ||
      statusRequestId !== state.guard.statusRequestId ||
      !guardSessionIsCurrent(guardSession)
    ) {
      return false;
    }

    const changed = guardStatusRenderSignature(state.guard.status) !== guardStatusRenderSignature(nextStatus);
    const recovering = state.guard.source === "api-error" && Boolean(state.guard.apiBase);
    state.guard.status = nextStatus;
    state.guard.statusFailureCount = 0;
    state.guard.statusLastSuccessAt = new Date().toISOString();
    state.guard.loadedAt = new Date().toISOString();
    if (
      changed &&
      options.renderAfter !== false &&
      state.activeProduct === "guard" &&
      !document.hidden
    ) {
      render({ background: true });
    }
    if (recovering) {
      void retryGuardConnection({ manual: false });
    }
    return changed;
  } catch (error) {
    if (
      requestId !== state.requestIds.guard ||
      statusRequestId !== state.guard.statusRequestId ||
      !guardSessionIsCurrent(guardSession)
    ) {
      return false;
    }
    state.guard.statusFailureCount += 1;
    if (
      state.guard.apiBase &&
      state.guard.statusFailureCount >= GUARD_STATUS_FAILURE_THRESHOLD &&
      state.guard.source !== "api-error"
    ) {
      state.guard.apiError = error instanceof Error ? error.message : "Guard APIに接続できませんでした。";
      state.guard.source = "api-error";
      state.guard.status = {
        ...state.guard.status,
        online: false,
        stale: true,
      };
      if (options.renderAfter !== false && state.activeProduct === "guard" && !document.hidden) {
        render({ background: true });
      }
      scheduleGuardReconnect();
    }
    return false;
  } finally {
    if (statusRequestId === state.guard.statusRequestId) {
      state.guard.statusInFlight = false;
    }
  }
}

function guardApiUrl(path) {
  return `${state.guard.apiBase}${path}`;
}

function guardCreateAdminGuildInvite(guildId) {
  const token = getAuthToken();
  if (!token) {
    return Promise.reject(new Error("管理者ログインが必要です。"));
  }
  return guardFetchJson(
    guardApiUrl(`/admin/guilds/${encodeURIComponent(guildId)}/invite`),
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );
}

async function guardFetchJson(url, options = {}, behavior = {}) {
  const headers = new Headers(options.headers ?? {});
  const hasBody = options.body !== undefined && options.body !== null;
  if (hasBody && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const token = getAuthToken();
  const trustedGuardUrl = shouldAttachGuardAuth(url);
  if (!trustedGuardUrl) {
    headers.delete("Authorization");
  } else if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  const sentCurrentAuthToken = Boolean(
    trustedGuardUrl && token && headers.get("Authorization") === `Bearer ${token}`,
  );
  const httpMethod = requestMethod(options);
  const defaultTimeoutMs =
    httpMethod === "GET" || httpMethod === "HEAD"
      ? SERVICE_STATUS_TIMEOUT_MS
      : GUARD_MUTATION_TIMEOUT_MS;
  let response;
  try {
    response = await fetchWithResilience(url, {
      ...options,
      headers,
      cache: "no-store",
    }, {
      timeoutMs: behavior.timeoutMs ?? defaultTimeoutMs,
      readRetries: behavior.operationPoll ? false : undefined,
    });
  } catch (error) {
    if (behavior.operationPoll && options.signal?.aborted) {
      throw new ApiError(0, "Guardの処理確認を中止しました。", undefined, "GUARD_OPERATION_ABORTED");
    }
    if (error instanceof ApiError) {
      const code = error.code === "NETWORK_UNREACHABLE" ? "GUARD_UNREACHABLE" : error.code;
      throw new ApiError(error.status, guardConnectionErrorMessage(url, error), error.requestId, code);
    }
    throw new ApiError(0, guardConnectionErrorMessage(url, error), undefined, "GUARD_UNREACHABLE");
  }
  if (!response.ok) {
    const payload = await readApiJson(response);
    const detail = isObject(payload) ? (payload.message ?? payload.error) : "";
    const error = new ApiError(
      response.status,
      detail ? `${response.status} ${detail}` : `${response.status} ${response.statusText}`,
      response.headers.get("x-request-id") ?? undefined,
      apiErrorCode(response.status, payload),
    );
    error.payload = payload;
    if (response.status === 401 && sentCurrentAuthToken && token === getAuthToken()) {
      clearAuthToken();
      resetSessionState();
    }
    throw error;
  }
  if (response.status === 204) {
    return undefined;
  }
  const payload = await readApiJson(response);
  const authenticatedMutation = Boolean(
    !behavior.operationPoll &&
      sentCurrentAuthToken &&
      trustedGuardUrl &&
      !["GET", "HEAD"].includes(httpMethod),
  );
  if (!authenticatedMutation) {
    return payload;
  }
  return resolveGuardMutationResponse(payload, {
    httpStatus: response.status,
    authToken: token,
    signal: options.signal,
    requestUrl: url,
  });
}

function guardOperationId(payload) {
  const operationId = isObject(payload) ? payload.operation_id : "";
  return String(operationId ?? "").trim();
}

function guardOperationStatus(payload) {
  if (!isObject(payload)) {
    return "";
  }
  return String(payload.operation_status ?? payload.status ?? "").trim().toLowerCase();
}

function guardOperationError(code, message, operationId) {
  const operationLabel = operationId ? ` Operation ID: ${operationId}` : "";
  const stableCode = String(code || "GUARD_OPERATION_FAILED")
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_.-]+/g, "_")
    .slice(0, 80) || "GUARD_OPERATION_FAILED";
  return new ApiError(0, `${message}${operationLabel}`, undefined, stableCode);
}

function guardOperationPollUrl(payload, operationId) {
  const rawPollUrl = String(payload?.poll_url ?? `/operations/${encodeURIComponent(operationId)}`).trim();
  let resolved;
  try {
    resolved = new URL(rawPollUrl, `${state.guard.apiBase.replace(/\/+$/, "")}/`);
  } catch {
    throw guardOperationError(
      "GUARD_OPERATION_POLL_URL_INVALID",
      "Guardから無効な処理確認URLが返されました。",
      operationId,
    );
  }
  if (!shouldAttachGuardAuth(resolved.href)) {
    throw guardOperationError(
      "GUARD_OPERATION_POLL_URL_UNTRUSTED",
      "Guardから安全でない処理確認URLが返されたため、認証情報を送信しませんでした。",
      operationId,
    );
  }
  return resolved.href;
}

function guardOperationPollDelay(attempt) {
  return Math.min(
    GUARD_OPERATION_POLL_MAX_MS,
    GUARD_OPERATION_POLL_INITIAL_MS + Math.max(0, attempt) * 150,
  );
}

function waitForGuardOperationDelay(delayMs, deadline, signal, operationId) {
  if (signal?.aborted) {
    return Promise.reject(
      guardOperationError("GUARD_OPERATION_ABORTED", "Guardの処理確認を中止しました。", operationId),
    );
  }
  const remainingMs = deadline - Date.now();
  if (remainingMs <= 0) {
    return Promise.resolve(false);
  }
  const resolvedDelay = Math.max(0, Math.min(delayMs, remainingMs));
  return new Promise((resolve, reject) => {
    const timeoutId = window.setTimeout(() => {
      signal?.removeEventListener("abort", handleAbort);
      resolve(Date.now() < deadline);
    }, resolvedDelay);
    function handleAbort() {
      window.clearTimeout(timeoutId);
      signal?.removeEventListener("abort", handleAbort);
      reject(guardOperationError("GUARD_OPERATION_ABORTED", "Guardの処理確認を中止しました。", operationId));
    }
    signal?.addEventListener("abort", handleAbort, { once: true });
  });
}

function waitForGuardOperationVisibility(signal, operationId) {
  if (signal?.aborted) {
    return Promise.reject(
      guardOperationError("GUARD_OPERATION_ABORTED", "Guardの処理確認を中止しました。", operationId),
    );
  }
  if (!document.hidden) {
    return Promise.resolve(0);
  }
  const hiddenAt = Date.now();
  return new Promise((resolve, reject) => {
    function cleanup() {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      signal?.removeEventListener("abort", handleAbort);
    }
    function handleVisibilityChange() {
      if (document.hidden) {
        return;
      }
      cleanup();
      resolve(Math.max(0, Date.now() - hiddenAt));
    }
    function handleAbort() {
      cleanup();
      reject(guardOperationError("GUARD_OPERATION_ABORTED", "Guardの処理確認を中止しました。", operationId));
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);
    signal?.addEventListener("abort", handleAbort, { once: true });
  });
}

async function waitForGuardOperationPollWindow(delayMs, deadline, signal, operationId) {
  const hiddenDurationMs = await waitForGuardOperationVisibility(signal, operationId);
  const adjustedDeadline = deadline + hiddenDurationMs;
  return {
    canContinue: await waitForGuardOperationDelay(delayMs, adjustedDeadline, signal, operationId),
    deadline: adjustedDeadline,
  };
}

function guardMutationResponseKind(requestUrl, operation) {
  const kind = String(operation?.kind ?? "").trim().toLowerCase();
  if (kind) {
    return kind;
  }
  try {
    const pathname = new URL(requestUrl, window.location.href).pathname.replace(/\/+$/, "");
    if (pathname.endsWith("/verification/settings")) {
      return "verification_panel";
    }
    if (/\/admin\/guilds\/[^/]+\/invite$/.test(pathname)) {
      return "admin_guild_invite";
    }
  } catch {
    // A trusted request URL was already validated before polling; unknown shapes use the generic result.
  }
  return "";
}

function guardOperationFailure(payload, operationId) {
  const error = isObject(payload?.error) ? payload.error : {};
  const errorCode = String(error.error_code ?? payload?.error_code ?? "GUARD_OPERATION_FAILED");
  const reason = String(
    error.message ??
      error.error ??
      error.reason ??
      error.type ??
      payload?.message ??
      payload?.reason ??
      (typeof payload?.error === "string" ? payload.error : ""),
  ).trim();
  const message = reason ? `Guardの処理に失敗しました: ${reason}` : "Guardの処理に失敗しました。";
  return guardOperationError(errorCode, message, operationId);
}

function guardPanelFailureDetails(panel, options = {}) {
  if (!isObject(panel)) {
    return {
      reason: "verification_panel_result_invalid",
      errorCode: "G-PANEL-RESULT-INVALID",
      message: "認証パネルの処理結果がありません。",
    };
  }
  const status = String(panel.status ?? "").trim().toLowerCase();
  const successful = options.terminalResult
    ? status === "published"
    : GUARD_PANEL_SUCCESS_STATUSES.has(status);
  if (panel.ok !== false && successful) {
    return null;
  }
  const nestedError = isObject(panel.error) ? panel.error : {};
  const reason = String(
    nestedError.error ||
      nestedError.reason ||
      nestedError.type ||
      panel.reason ||
      (typeof panel.error === "string" ? panel.error : "") ||
      status ||
      "verification_panel_failed",
  ).trim();
  const rawCode = String(nestedError.error_code ?? panel.error_code ?? "").trim();
  const derivedCode = `G-PANEL-${reason.toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "FAILED"}`;
  const message = String(nestedError.message ?? panel.message ?? "").trim();
  return { reason, errorCode: rawCode || derivedCode.slice(0, 96), message };
}

function guardCommittedSettingsNotice(error) {
  const payload = error?.payload;
  if (!isObject(payload) || payload.persistence_status !== "committed") {
    return null;
  }
  const diagnostic = String(payload.diagnostic_id ?? "").trim();
  return `${payload.message || "設定は保存されましたが、後続処理を完了できませんでした。"}${diagnostic ? `（診断ID: ${diagnostic}）` : ""}`;
}

function replaceGuardGuildSettings(rows, guildId, settings) {
  return [
    ...rows.filter((item) => String(item?.guild_id ?? "") !== String(guildId)),
    settings,
  ];
}

function guardPanelSemanticError(panel, operationId, options = {}) {
  const failure = guardPanelFailureDetails(panel, options);
  if (!failure) {
    return null;
  }
  const detail = failure.message || failure.reason;
  return guardOperationError(
    failure.errorCode,
    `認証パネルの反映に失敗しました: ${detail}`,
    operationId,
  );
}

function requireGuardMutationSemanticSuccess(payload, requestUrl) {
  if (guardMutationResponseKind(requestUrl, payload) !== "verification_panel") {
    return payload;
  }
  const panel = isObject(payload?.panel) ? payload.panel : null;
  const error = guardPanelSemanticError(panel, guardOperationId(payload));
  if (error) {
    throw error;
  }
  return payload;
}

function mergeGuardOperationResult(initialPayload, operation, requestUrl, operationId) {
  const result = isObject(operation?.result) ? operation.result : {};
  const kind = guardMutationResponseKind(requestUrl, operation);
  if (kind === "verification_panel") {
    const semanticError = guardPanelSemanticError(result, operationId, { terminalResult: true });
    if (semanticError) {
      semanticError.payload = {
        ...initialPayload,
        panel: result,
        operation_id: operationId,
      };
      throw semanticError;
    }
    return {
      ...initialPayload,
      status: "updated",
      panel: {
        ...result,
        operation_id: operationId,
        operation_status: "completed",
      },
    };
  }
  if (kind === "admin_guild_invite") {
    if (result.ok === false) {
      throw guardOperationFailure(result, operationId);
    }
    if (!isObject(result.invite)) {
      throw guardOperationError(
        "GUARD_OPERATION_RESULT_INVALID",
        "Guardの招待リンク作成結果が不正です。",
        operationId,
      );
    }
    return result.invite;
  }
  return result;
}

async function resolveGuardMutationResponse(payload, context) {
  const operationId = guardOperationId(payload);
  const status = guardOperationStatus(payload);
  const operationPending = context.httpStatus === 202 || ["pending", "running"].includes(status);
  if (status === "failed") {
    throw guardOperationFailure(payload, operationId);
  }
  if (!operationPending) {
    return requireGuardMutationSemanticSuccess(payload, context.requestUrl);
  }
  if (!operationId) {
    throw guardOperationError(
      "GUARD_OPERATION_ID_MISSING",
      "Guardが処理待ちを返しましたが、追跡用IDがありません。操作結果を確定できません。",
      "",
    );
  }
  if (status && !["pending", "running"].includes(status)) {
    throw guardOperationError(
      "GUARD_OPERATION_STATUS_INVALID",
      "Guardから不明な処理状態が返されました。",
      operationId,
    );
  }

  const pollUrl = guardOperationPollUrl(payload, operationId);
  let deadline = Date.now() + GUARD_OPERATION_TIMEOUT_MS;
  let attempt = 0;
  while (Date.now() < deadline) {
    const pollWindow = await waitForGuardOperationPollWindow(
      guardOperationPollDelay(attempt),
      deadline,
      context.signal,
      operationId,
    );
    deadline = pollWindow.deadline;
    if (!pollWindow.canContinue) {
      break;
    }
    if (context.authToken !== getAuthToken()) {
      throw guardOperationError(
        "GUARD_OPERATION_SESSION_CHANGED",
        "ログイン状態が変わったため、Guardの処理確認を終了しました。",
        operationId,
      );
    }

    let operation;
    try {
      const remainingMs = Math.max(1, deadline - Date.now());
      operation = await guardFetchJson(
        pollUrl,
        { method: "GET", signal: context.signal },
        { operationPoll: true, timeoutMs: Math.min(SERVICE_STATUS_TIMEOUT_MS, remainingMs) },
      );
    } catch (error) {
      if (error instanceof ApiError && error.code === "GUARD_OPERATION_ABORTED") {
        throw guardOperationError("GUARD_OPERATION_ABORTED", "Guardの処理確認を中止しました。", operationId);
      }
      if (error instanceof ApiError && isObject(error.payload) && guardOperationStatus(error.payload) === "failed") {
        const returnedId = guardOperationId(error.payload);
        if (returnedId && returnedId !== operationId) {
          throw guardOperationError(
            "GUARD_OPERATION_ID_MISMATCH",
            "Guardから処理IDが一致しない応答が返されたため、結果を採用しませんでした。",
            operationId,
          );
        }
        throw guardOperationFailure(error.payload, operationId);
      }
      if (error instanceof ApiError && (error.status === 0 || [502, 503, 504].includes(error.status))) {
        if (Date.now() < deadline) {
          attempt += 1;
          continue;
        }
        break;
      }
      const reason = error instanceof Error ? error.message : "処理状態を取得できませんでした。";
      throw guardOperationError(
        "GUARD_OPERATION_POLL_FAILED",
        `Guardの処理状態を確認できませんでした。${reason}`,
        operationId,
      );
    }

    const returnedId = guardOperationId(operation);
    if (returnedId !== operationId) {
      throw guardOperationError(
        "GUARD_OPERATION_ID_MISMATCH",
        "Guardから処理IDが一致しない応答が返されたため、結果を採用しませんでした。",
        operationId,
      );
    }
    const nextStatus = guardOperationStatus(operation);
    if (nextStatus === "completed") {
      return mergeGuardOperationResult(payload, operation, context.requestUrl, operationId);
    }
    if (nextStatus === "failed") {
      throw guardOperationFailure(operation, operationId);
    }
    if (!["pending", "running"].includes(nextStatus)) {
      throw guardOperationError(
        "GUARD_OPERATION_STATUS_INVALID",
        "Guardから不明な処理状態が返されました。",
        operationId,
      );
    }
    attempt += 1;
  }
  throw guardOperationError(
    "GUARD_OPERATION_TIMEOUT",
    "Guard側では処理を継続していますが、ダッシュボードの待機時間を超えました。しばらく待ってから再読み込みしてください。",
    operationId,
  );
}

function normalizeAuditProduct(productId) {
  return normalizeProductId(productId) ?? "one";
}

function auditLogState(productId) {
  return state.auditLogs[normalizeAuditProduct(productId)];
}

function selectedAuditGuild(productId) {
  const product = normalizeAuditProduct(productId);
  if (product === "guard") {
    const guildId = state.guard.auditGuildId || state.guard.verificationForm.guild_id;
    return guardConfigurableGuilds().find((guild) => guild.id === guildId) ?? null;
  }
  return selectedGuild();
}

function selectedAuditGuildId(productId) {
  return selectedAuditGuild(productId)?.id ?? "";
}

function auditLogViewIsActive(productId, guildId = selectedAuditGuildId(productId)) {
  const product = normalizeAuditProduct(productId);
  if (state.activeProduct !== product || !guildId || selectedAuditGuildId(product) !== guildId) {
    return false;
  }
  return product === "guard"
    ? activeGuardFeature().id === "audit-log"
    : activeSettingsView() === "audit";
}

function dashboardAccessSessionKey(productId, guildId) {
  const product = normalizeAuditProduct(productId);
  const userId = String(state.user?.discord_user_id ?? state.user?.id ?? "unknown");
  return `${DASHBOARD_ACCESS_SESSION_PREFIX}:${product}:${userId}:${String(guildId)}`;
}

function dashboardAccessWasLogged(key) {
  if (dashboardAccessLoggedInMemory.has(key)) {
    return true;
  }
  try {
    const logged = sessionStorage.getItem(key) === "1";
    if (logged) {
      dashboardAccessLoggedInMemory.add(key);
    }
    return logged;
  } catch {
    return false;
  }
}

function rememberDashboardAccessLogged(key) {
  dashboardAccessLoggedInMemory.add(key);
  try {
    sessionStorage.setItem(key, "1");
  } catch {
    // In-memory tracking still prevents duplicate requests in restricted contexts.
  }
}

async function ensureDashboardAccessLogged(productId, guildId) {
  const product = normalizeAuditProduct(productId);
  const normalizedGuildId = String(guildId ?? "").trim();
  if (!normalizedGuildId || !state.user || !getAuthToken()) {
    return false;
  }
  if (product === "guard" && !state.guard.apiBase) {
    return false;
  }
  const key = dashboardAccessSessionKey(product, normalizedGuildId);
  if (dashboardAccessWasLogged(key)) {
    return true;
  }
  if (dashboardAccessRequests.has(key)) {
    return dashboardAccessRequests.get(key);
  }

  const accessRequest = (async () => {
    try {
      if (product === "guard") {
        await guardFetchJson(guardApiUrl("/dashboard-access"), {
          method: "POST",
          body: JSON.stringify({ guild_id: normalizedGuildId }),
        });
      } else {
        await api.recordDashboardAccess(normalizedGuildId);
      }
      rememberDashboardAccessLogged(key);
      const audit = auditLogState(product);
      if (audit.guildId === normalizedGuildId) {
        audit.loadedAt = null;
      }
      return true;
    } catch {
      return false;
    } finally {
      dashboardAccessRequests.delete(key);
    }
  })();
  dashboardAccessRequests.set(key, accessRequest);
  return accessRequest;
}

function invalidateAuditLogs(productId, guildId) {
  const product = normalizeAuditProduct(productId);
  const normalizedGuildId = String(guildId ?? "").trim();
  if (!normalizedGuildId) {
    return;
  }
  const audit = auditLogState(product);
  if (audit.guildId && audit.guildId !== normalizedGuildId) {
    return;
  }
  audit.requestId += 1;
  audit.guildId = normalizedGuildId;
  audit.logs = [];
  audit.loading = false;
  audit.error = null;
  audit.loadedAt = null;
}

function resetAuditLogs(productId) {
  const product = normalizeAuditProduct(productId);
  const nextRequestId = auditLogState(product).requestId + 1;
  state.auditLogs[product] = createAuditLogState(nextRequestId);
}

async function loadAuditLogs(productId, guildId = selectedAuditGuildId(productId), options = {}) {
  const product = normalizeAuditProduct(productId);
  const normalizedGuildId = String(guildId ?? "").trim();
  if (!normalizedGuildId || !state.user || !getAuthToken()) {
    return false;
  }
  const audit = auditLogState(product);
  const sameGuild = audit.guildId === normalizedGuildId;
  if (!options.force && sameGuild && audit.loadedAt && !audit.error) {
    return true;
  }

  const requestId = audit.requestId + 1;
  audit.requestId = requestId;
  audit.guildId = normalizedGuildId;
  audit.loading = true;
  audit.error = null;
  if (!sameGuild) {
    audit.logs = [];
    audit.loadedAt = null;
  }
  if (auditLogViewIsActive(product, normalizedGuildId)) {
    render();
  }

  await ensureDashboardAccessLogged(product, normalizedGuildId);
  if (requestId !== audit.requestId || selectedAuditGuildId(product) !== normalizedGuildId) {
    return false;
  }

  try {
    const payload = product === "guard"
      ? await guardFetchJson(
          `${guardApiUrl("/audit-logs")}?guild_id=${encodeURIComponent(normalizedGuildId)}&limit=${AUDIT_LOG_LIMIT}`,
        )
      : await api.auditLogs(normalizedGuildId, AUDIT_LOG_LIMIT);
    if (requestId !== audit.requestId || selectedAuditGuildId(product) !== normalizedGuildId) {
      return false;
    }
    audit.logs = normalizeAuditLogs(payload, normalizedGuildId);
    audit.loadedAt = new Date().toISOString();
    return true;
  } catch (error) {
    if (requestId === audit.requestId) {
      audit.error = error instanceof Error ? error.message : "変更ログを取得できませんでした。";
    }
    return false;
  } finally {
    if (requestId === audit.requestId) {
      audit.loading = false;
      if (auditLogViewIsActive(product, normalizedGuildId)) {
        render();
      }
    }
  }
}

function normalizeAuditLogs(payload, guildId) {
  const rows = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.logs)
      ? payload.logs
      : Array.isArray(payload?.items)
        ? payload.items
        : [];
  const normalizedGuildId = String(guildId ?? "");
  return rows
    .map((row, index) => normalizeAuditLog(row, index))
    .filter((row) => !normalizedGuildId || !row.guild_id || row.guild_id === normalizedGuildId)
    .sort((left, right) => auditTimestamp(right.created_at) - auditTimestamp(left.created_at));
}

function normalizeAuditLog(row, index = 0) {
  const value = isObject(row) ? row : {};
  return {
    id: String(value.id ?? `audit-${index}`),
    guild_id: String(value.guild_id ?? ""),
    action: String(value.action ?? "dashboard.event"),
    actor_discord_user_id: String(value.actor_discord_user_id ?? value.actor_id ?? value.user_id ?? ""),
    actor_username: String(value.actor_username ?? value.username ?? value.actor_name ?? "不明なユーザー"),
    actor_avatar_url: normalizeNullableString(value.actor_avatar_url ?? value.avatar_url),
    before_json: normalizeAuditJson(value.before_json),
    after_json: normalizeAuditJson(value.after_json),
    created_at: value.created_at ?? value.timestamp ?? null,
  };
}

function normalizeAuditJson(value) {
  if (value === null || value === undefined || value === "") {
    return null;
  }
  if (typeof value !== "string") {
    return value;
  }
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

function auditTimestamp(value) {
  const timestamp = new Date(value ?? "").getTime();
  return Number.isFinite(timestamp) ? timestamp : 0;
}

function shouldAttachGuardAuth(rawUrl) {
  if (!state.guard.apiBase || !isAllowedGuardApiBase(state.guard.apiBase)) {
    return false;
  }
  try {
    const url = new URL(rawUrl, window.location.href);
    const guardBase = new URL(state.guard.apiBase, window.location.href);
    if (!["http:", "https:"].includes(url.protocol) || !["http:", "https:"].includes(guardBase.protocol)) {
      return false;
    }
    if (url.origin !== guardBase.origin) {
      return false;
    }
    const basePath = guardBase.pathname.replace(/\/+$/, "");
    return !basePath || basePath === "/" || url.pathname === basePath || url.pathname.startsWith(`${basePath}/`);
  } catch {
    return false;
  }
}

function guardConnectionErrorMessage(rawUrl, cause = null) {
  if (!navigator.onLine || (cause instanceof ApiError && cause.code === "BROWSER_OFFLINE")) {
    return "インターネット接続がオフラインです。接続が戻るとGuardへ自動で再接続します。";
  }
  if (cause instanceof ApiError && cause.code === "REQUEST_TIMEOUT") {
    return "Guard APIの応答がタイムアウトしました。自動再接続を行います。";
  }
  try {
    const url = new URL(rawUrl);
    if (window.location.protocol === "https:" && url.protocol === "http:" && !isLocalDashboardOrigin()) {
      return "HTTPSのダッシュボードからHTTPのGuard APIには接続できません。HTTPSで公開したGuard API URLを指定してください。";
    }
  } catch {
    // Fall through to the generic connection message.
  }
  return "Guard APIに接続できませんでした。API URL、Guard APIの起動状態、CORS許可Originを確認してください。";
}

function normalizeGuardStatus(status) {
  const stale = Boolean(status?.stale);
  return {
    bot_name: String(status?.bot_name ?? "Discat Guard"),
    online: Boolean(status?.online) && !stale,
    stale,
    process_id: status?.process_id ?? null,
    started_at: status?.started_at ?? null,
    last_ready_at: status?.last_ready_at ?? null,
    status_updated_at: status?.status_updated_at ?? null,
    uptime_seconds: Number(status?.uptime_seconds ?? 0),
    user: isObject(status?.user) ? status.user : null,
    latency_ms: status?.latency_ms == null ? null : Number(status.latency_ms),
    guild_count: Number(status?.guild_count ?? 0),
    member_count: Number(status?.member_count ?? 0),
    commands_enabled: Boolean(status?.commands_enabled),
    security_log_enabled: status?.security_log_enabled !== false,
    security_log_path: String(status?.security_log_path ?? "database/security_events.jsonl"),
    guilds: normalizeBotGuilds(status?.guilds),
  };
}

function guardStatusRenderSignature(status) {
  return JSON.stringify({
    online: Boolean(status?.online),
    stale: Boolean(status?.stale),
    process_id: status?.process_id ?? null,
    started_at: status?.started_at ?? null,
    last_ready_at: status?.last_ready_at ?? null,
    user: status?.user ?? null,
    guild_count: Number(status?.guild_count ?? 0),
    member_count: Number(status?.member_count ?? 0),
    commands_enabled: Boolean(status?.commands_enabled),
    security_log_enabled: status?.security_log_enabled !== false,
    security_log_path: String(status?.security_log_path ?? ""),
    guilds: status?.guilds ?? [],
  });
}

function normalizeGuardEvents(events) {
  if (!Array.isArray(events)) {
    return [];
  }
  return events.map((event) => ({
    timestamp: event?.timestamp ?? null,
    event_type: String(event?.event_type ?? "event"),
    guild: isObject(event?.guild) ? event.guild : null,
    actor: isObject(event?.actor) ? event.actor : null,
    target: isObject(event?.target) ? event.target : null,
    details: isObject(event?.details) ? event.details : null,
    level: guardEventLevel(event?.event_type ?? event?.level),
  }));
}

function normalizeGuardVerificationSettings(settings) {
  if (!Array.isArray(settings)) {
    return [];
  }
  return settings.map((item) => ({
    guild_id: String(item?.guild_id ?? ""),
    enabled: item?.enabled !== false,
    button_channel_lock_enabled: item?.button_channel_lock_enabled !== false,
    button_channel_id: String(item?.button_channel_id ?? ""),
    log_channel_id: String(item?.log_channel_id ?? ""),
    role_id: String(item?.role_id ?? ""),
    duplicate_action: normalizeGuardDuplicateAction(item?.duplicate_action),
    restricted_guild_check_enabled: item?.restricted_guild_check_enabled !== false,
    updated_at: item?.updated_at ?? null,
    updated_by: item?.updated_by ?? null,
  })).filter((item) => item.guild_id);
}

function normalizeGuardVerificationRecords(records) {
  if (!Array.isArray(records)) {
    return [];
  }
  return records.map((record) => ({
    id: String(record?.id ?? ""),
    guild_id: String(record?.guild_id ?? ""),
    user_id: String(record?.user_id ?? ""),
    user_name: String(record?.user_name ?? ""),
    display_name: String(record?.display_name ?? ""),
    device_fingerprint_preview: String(record?.device_fingerprint_preview ?? ""),
    duplicate_detected: Boolean(record?.duplicate_detected),
    duplicate_user_ids: Array.isArray(record?.duplicate_user_ids) ? record.duplicate_user_ids.map(String) : [],
    created_at: record?.created_at ?? null,
    status: String(record?.status ?? "recorded"),
    action_taken: String(record?.action_taken ?? "pending"),
    action_error: record?.action_error ? String(record.action_error) : null,
    ip_address: record?.ip_address ? String(record.ip_address) : "",
  })).filter((record) => record.id || record.user_id);
}

function normalizeGuardVerificationOptions(payload) {
  const guilds = Array.isArray(payload?.guilds) ? payload.guilds : [];
  const guildIdCount = guilds.filter((guild) => String(guild?.id ?? "")).length;
  return {
    bot_connected: payload?.bot_connected !== false,
    // guilds 配列が無い・IDの無い要素がある応答は不完全とみなし、未導入の判定には使わない。
    guilds_complete: Array.isArray(payload?.guilds) && guildIdCount === guilds.length,
    guilds: guilds.map((guild) => ({
      id: String(guild?.id ?? ""),
      name: String(guild?.name ?? "Unknown Guild"),
      icon_url: normalizeNullableString(guild?.icon_url),
      member_count: Number(guild?.member_count ?? 0),
      text_channels: Array.isArray(guild?.text_channels)
        ? guild.text_channels.map((channel) => ({
            id: String(channel?.id ?? ""),
            name: String(channel?.name ?? "unknown"),
            can_send_messages: channel?.can_send_messages !== false,
          })).filter((channel) => channel.id)
        : [],
      roles: Array.isArray(guild?.roles)
        ? guild.roles.map((role) => ({
            id: String(role?.id ?? ""),
            name: String(role?.name ?? "unknown"),
            position: Number(role?.position ?? 0),
            managed: Boolean(role?.managed),
            can_assign: role?.can_assign !== false,
          })).filter((role) => role.id)
        : [],
    })).filter((guild) => guild.id),
  };
}

function normalizeGuardDuplicateAction(value) {
  const action = String(value ?? "notify").toLowerCase();
  return GUARD_DUPLICATE_ACTIONS.some((item) => item.id === action) ? action : "notify";
}

function normalizeGuardModerationLevel(value) {
  const level = String(value ?? "medium").toLowerCase();
  return GUARD_MODERATION_LEVELS.some((item) => item.id === level) ? level : "medium";
}

function normalizeGuardModerationAction(value, fallback = "delete") {
  const action = String(value ?? fallback).toLowerCase();
  return GUARD_MODERATION_ACTIONS.some((item) => item.id === action) ? action : fallback;
}

function normalizeGuardModerationChannelIds(value) {
  const rawItems = Array.isArray(value) ? value : value ? [value] : [];
  return rawItems
    .map((item) => String(item ?? "").trim())
    .filter((item, index, array) => item && /^\d+$/.test(item) && array.indexOf(item) === index);
}

function normalizeGuardModerationIds(value) {
  const rawItems = typeof value === "string"
    ? value.split(/[\s,、]+/)
    : Array.isArray(value)
      ? value
      : value
        ? [value]
        : [];
  return rawItems
    .map((item) => String(item ?? "").trim())
    .filter((item, index, array) => item && /^\d{15,22}$/.test(item) && array.indexOf(item) === index);
}

function normalizeGuardInvitationForm(form) {
  return {
    guild_id: String(form?.guild_id ?? ""),
    enabled: form?.enabled === true,
    dm_warning_enabled: form?.dm_warning_enabled !== false,
  };
}

function normalizeGuardBotCheckForm(form) {
  return {
    guild_id: String(form?.guild_id ?? ""),
    enabled: form?.enabled === true,
    required_approvals: clampInteger(Number(form?.required_approvals ?? 1), 1, 100),
  };
}

function clampFloat(value, min, max, fallback) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return fallback;
  }
  return Math.round(Math.min(max, Math.max(min, parsed)) * 10) / 10;
}

function normalizeGuardSecuritySnowflakes(value, limit = 100) {
  const rawItems = typeof value === "string"
    ? value.replace(/,/g, " ").split(/\s+/)
    : Array.isArray(value)
      ? value
      : value
        ? [value]
        : [];
  const result = [];
  const seen = new Set();
  for (const item of rawItems) {
    const cleaned = String(item ?? "").trim();
    if (/^\d+$/.test(cleaned) && !seen.has(cleaned)) {
      seen.add(cleaned);
      result.push(cleaned);
      if (result.length >= limit) {
        break;
      }
    }
  }
  return result;
}

function normalizeGuardSecurityDomains(value, limit = 200) {
  const rawItems = typeof value === "string"
    ? value.replace(/,/g, "\n").split(/\r?\n/)
    : Array.isArray(value)
      ? value
      : value
        ? [value]
        : [];
  const result = [];
  const seen = new Set();
  for (const item of rawItems) {
    let cleaned = String(item ?? "").trim().toLowerCase().replace(/^\.+/, "");
    if (cleaned.includes("://")) {
      cleaned = cleaned.split("://")[1] ?? "";
    }
    cleaned = (cleaned.split("/")[0] ?? "").split(":")[0].trim();
    if (!cleaned || cleaned.length > 120 || !cleaned.includes(".")) {
      continue;
    }
    if (!seen.has(cleaned)) {
      seen.add(cleaned);
      result.push(cleaned);
      if (result.length >= limit) {
        break;
      }
    }
  }
  return result;
}

function normalizeGuardSecurityIso(value) {
  const raw = String(value ?? "").trim();
  if (!raw) {
    return null;
  }
  const timestamp = Date.parse(raw);
  if (!Number.isFinite(timestamp)) {
    return null;
  }
  return new Date(timestamp).toISOString();
}

function defaultGuardSecurityForm(guildId = "") {
  return {
    guild_id: String(guildId ?? ""),
    alert_channel_id: "",
    preset: "",
    dry_run_until: null,
    anti_nuke: {
      enabled: false,
      action: "strip_roles",
      window_seconds: 20,
      channel_delete_limit: 3,
      role_delete_limit: 3,
      ban_limit: 5,
      kick_limit: 5,
      webhook_create_limit: 4,
      guild_update_limit: 3,
      permission_escalation_guard: true,
      webhook_abuse_guard: true,
      trusted_user_ids: [],
      trusted_bot_ids: [],
    },
    raid_mode: {
      enabled: false,
      join_threshold: 10,
      window_seconds: 15,
      duration_minutes: 15,
      use_incident_actions: true,
      auto_timeout_new_joins: false,
      impersonation_guard: true,
    },
    phishing: {
      enabled: false,
      block_suspicious_domains: true,
      block_malware_attachments: true,
      compromised_account_quarantine: true,
      quarantine_timeout_minutes: 60,
      whitelisted_domains: [],
    },
    escalation: {
      enabled: false,
      decay_hours: 24,
      strike2_timeout_minutes: 5,
      strike3_timeout_minutes: 60,
      strike4_timeout_minutes: 1440,
      notify_user_dm: true,
    },
    trust: {
      enabled: true,
      min_member_days: 7,
      exempt_boosters: true,
      exempt_verified: true,
      relax_multiplier: 1.5,
      trusted_role_ids: [],
    },
    backup: {
      auto_snapshot_enabled: false,
    },
  };
}

function normalizeGuardSecurityForm(form) {
  const data = isObject(form) ? form : {};
  const guildId = String(data.guild_id ?? "").trim();
  const rawNuke = isObject(data.anti_nuke) ? data.anti_nuke : {};
  const rawRaid = isObject(data.raid_mode) ? data.raid_mode : {};
  const rawPhish = isObject(data.phishing) ? data.phishing : {};
  const rawEsc = isObject(data.escalation) ? data.escalation : {};
  const rawTrust = isObject(data.trust) ? data.trust : {};
  const rawBackup = isObject(data.backup) ? data.backup : {};

  const alertChannelRaw = String(data.alert_channel_id ?? "").trim();
  const alertChannelId = /^\d+$/.test(alertChannelRaw) ? alertChannelRaw : "";
  const presetRaw = String(data.preset ?? "").trim().toLowerCase();
  const preset = GUARD_SECURITY_PRESETS.some((item) => item.id === presetRaw) ? presetRaw : "";
  const actionRaw = String(rawNuke.action ?? "strip_roles").trim().toLowerCase();
  const nukeAction = GUARD_SECURITY_ANTI_NUKE_ACTIONS.some((item) => item.id === actionRaw)
    ? actionRaw
    : "strip_roles";

  return {
    guild_id: guildId,
    alert_channel_id: alertChannelId,
    preset,
    dry_run_until: normalizeGuardSecurityIso(data.dry_run_until),
    anti_nuke: {
      enabled: rawNuke.enabled === true,
      action: nukeAction,
      window_seconds: clampInteger(Number(rawNuke.window_seconds ?? 20), 5, 120),
      channel_delete_limit: clampInteger(Number(rawNuke.channel_delete_limit ?? 3), 2, 20),
      role_delete_limit: clampInteger(Number(rawNuke.role_delete_limit ?? 3), 2, 20),
      ban_limit: clampInteger(Number(rawNuke.ban_limit ?? 5), 2, 30),
      kick_limit: clampInteger(Number(rawNuke.kick_limit ?? 5), 2, 30),
      webhook_create_limit: clampInteger(Number(rawNuke.webhook_create_limit ?? 4), 2, 20),
      guild_update_limit: clampInteger(Number(rawNuke.guild_update_limit ?? 3), 2, 15),
      permission_escalation_guard: rawNuke.permission_escalation_guard !== false,
      webhook_abuse_guard: rawNuke.webhook_abuse_guard !== false,
      trusted_user_ids: normalizeGuardSecuritySnowflakes(rawNuke.trusted_user_ids),
      trusted_bot_ids: normalizeGuardSecuritySnowflakes(rawNuke.trusted_bot_ids),
    },
    raid_mode: {
      enabled: rawRaid.enabled === true,
      join_threshold: clampInteger(Number(rawRaid.join_threshold ?? 10), 4, 100),
      window_seconds: clampInteger(Number(rawRaid.window_seconds ?? 15), 5, 120),
      duration_minutes: clampInteger(Number(rawRaid.duration_minutes ?? 15), 3, 120),
      use_incident_actions: rawRaid.use_incident_actions !== false,
      auto_timeout_new_joins: rawRaid.auto_timeout_new_joins === true,
      impersonation_guard: rawRaid.impersonation_guard !== false,
    },
    phishing: {
      enabled: rawPhish.enabled === true,
      block_suspicious_domains: rawPhish.block_suspicious_domains !== false,
      block_malware_attachments: rawPhish.block_malware_attachments !== false,
      compromised_account_quarantine: rawPhish.compromised_account_quarantine !== false,
      quarantine_timeout_minutes: clampInteger(Number(rawPhish.quarantine_timeout_minutes ?? 60), 5, 1440),
      whitelisted_domains: normalizeGuardSecurityDomains(rawPhish.whitelisted_domains),
    },
    escalation: {
      enabled: rawEsc.enabled === true,
      decay_hours: clampInteger(Number(rawEsc.decay_hours ?? 24), 1, 168),
      strike2_timeout_minutes: clampInteger(Number(rawEsc.strike2_timeout_minutes ?? 5), 1, 1440),
      strike3_timeout_minutes: clampInteger(Number(rawEsc.strike3_timeout_minutes ?? 60), 5, 10080),
      strike4_timeout_minutes: clampInteger(Number(rawEsc.strike4_timeout_minutes ?? 1440), 15, 40320),
      notify_user_dm: rawEsc.notify_user_dm !== false,
    },
    trust: {
      enabled: rawTrust.enabled !== false,
      min_member_days: clampInteger(Number(rawTrust.min_member_days ?? 7), 1, 365),
      exempt_boosters: rawTrust.exempt_boosters !== false,
      exempt_verified: rawTrust.exempt_verified !== false,
      relax_multiplier: clampFloat(rawTrust.relax_multiplier ?? 1.5, 1.0, 3.0, 1.5),
      trusted_role_ids: normalizeGuardSecuritySnowflakes(rawTrust.trusted_role_ids),
    },
    backup: {
      auto_snapshot_enabled: rawBackup.auto_snapshot_enabled === true,
    },
  };
}

function normalizeGuardSecuritySettings(settings) {
  if (!Array.isArray(settings)) {
    return [];
  }
  return settings
    .map((item) => ({
      ...normalizeGuardSecurityForm(item),
      updated_at: item?.updated_at ?? null,
      updated_by: item?.updated_by ?? null,
    }))
    .filter((item) => item.guild_id);
}

function isGuardSecurityDryRunActive(form) {
  const iso = normalizeGuardSecurityIso(form?.dry_run_until);
  return Boolean(iso && Date.parse(iso) > Date.now());
}

function buildGuardSecurityPresetForm(guildId, preset, existingForm = null) {
  const resolvedPreset = GUARD_SECURITY_PRESETS.some((item) => item.id === preset) ? preset : "balanced";
  const base = normalizeGuardSecurityForm({
    ...(existingForm ?? defaultGuardSecurityForm(guildId)),
    guild_id: guildId,
  });
  base.preset = resolvedPreset;

  if (resolvedPreset === "light") {
    Object.assign(base.anti_nuke, {
      enabled: true,
      action: "strip_roles",
      channel_delete_limit: 4,
      role_delete_limit: 4,
      ban_limit: 6,
      kick_limit: 6,
      permission_escalation_guard: true,
      webhook_abuse_guard: true,
    });
    Object.assign(base.raid_mode, {
      enabled: true,
      join_threshold: 15,
      window_seconds: 15,
      duration_minutes: 10,
      use_incident_actions: true,
      auto_timeout_new_joins: false,
      impersonation_guard: true,
    });
    Object.assign(base.phishing, {
      enabled: true,
      block_suspicious_domains: true,
      block_malware_attachments: true,
      compromised_account_quarantine: true,
      quarantine_timeout_minutes: 30,
    });
    Object.assign(base.escalation, { enabled: false });
    Object.assign(base.trust, { enabled: true, min_member_days: 3, relax_multiplier: 1.8 });
    Object.assign(base.backup, { auto_snapshot_enabled: true });
  } else if (resolvedPreset === "strict") {
    Object.assign(base.anti_nuke, {
      enabled: true,
      action: "strip_roles",
      channel_delete_limit: 2,
      role_delete_limit: 2,
      ban_limit: 3,
      kick_limit: 3,
      permission_escalation_guard: true,
      webhook_abuse_guard: true,
    });
    Object.assign(base.raid_mode, {
      enabled: true,
      join_threshold: 7,
      window_seconds: 15,
      duration_minutes: 20,
      use_incident_actions: true,
      auto_timeout_new_joins: true,
      impersonation_guard: true,
    });
    Object.assign(base.phishing, {
      enabled: true,
      block_suspicious_domains: true,
      block_malware_attachments: true,
      compromised_account_quarantine: true,
      quarantine_timeout_minutes: 120,
    });
    Object.assign(base.escalation, {
      enabled: true,
      decay_hours: 24,
      strike2_timeout_minutes: 10,
      strike3_timeout_minutes: 120,
      strike4_timeout_minutes: 1440,
    });
    Object.assign(base.trust, { enabled: true, min_member_days: 14, relax_multiplier: 1.3 });
    Object.assign(base.backup, { auto_snapshot_enabled: true });
  } else {
    Object.assign(base.anti_nuke, {
      enabled: true,
      action: "strip_roles",
      channel_delete_limit: 3,
      role_delete_limit: 3,
      ban_limit: 5,
      kick_limit: 5,
      permission_escalation_guard: true,
      webhook_abuse_guard: true,
    });
    Object.assign(base.raid_mode, {
      enabled: true,
      join_threshold: 10,
      window_seconds: 15,
      duration_minutes: 15,
      use_incident_actions: true,
      auto_timeout_new_joins: false,
      impersonation_guard: true,
    });
    Object.assign(base.phishing, {
      enabled: true,
      block_suspicious_domains: true,
      block_malware_attachments: true,
      compromised_account_quarantine: true,
      quarantine_timeout_minutes: 60,
    });
    Object.assign(base.escalation, {
      enabled: true,
      decay_hours: 24,
      strike2_timeout_minutes: 5,
      strike3_timeout_minutes: 60,
      strike4_timeout_minutes: 1440,
    });
    Object.assign(base.trust, { enabled: true, min_member_days: 7, relax_multiplier: 1.5 });
    Object.assign(base.backup, { auto_snapshot_enabled: true });
  }

  return normalizeGuardSecurityForm(base);
}

function normalizeGuardOperatorNoticesForm(form) {
  return { guild_id: String(form?.guild_id ?? ""), ...normalizeOperatorNoticeSettings(form) };
}

function normalizeGuardInvitationSettings(settings) {
  if (!Array.isArray(settings)) {
    return [];
  }
  return settings.map((item) => ({
    ...normalizeGuardInvitationForm(item),
    updated_at: item?.updated_at ?? null,
    updated_by: item?.updated_by ?? null,
  })).filter((item) => item.guild_id);
}

function normalizeGuardBotCheckSettings(settings) {
  if (!Array.isArray(settings)) {
    return [];
  }
  return settings.map((item) => ({
    ...normalizeGuardBotCheckForm(item),
    updated_at: item?.updated_at ?? null,
    updated_by: item?.updated_by ?? null,
  })).filter((item) => item.guild_id);
}

function normalizeGuardOperatorNoticesSettings(settings) {
  if (!Array.isArray(settings)) {
    return [];
  }
  return settings.map((item) => ({
    ...normalizeGuardOperatorNoticesForm(item),
    updated_at: item?.updated_at ?? null,
    updated_by: item?.updated_by ?? null,
  })).filter((item) => item.guild_id);
}

function normalizeGuardModerationChannelRows(value) {
  const rawItems = Array.isArray(value) ? value : value ? [value] : [];
  const seen = new Set();
  const rows = [];
  rawItems.forEach((item) => {
    const channelId = String(item ?? "").trim();
    if (!channelId) {
      rows.push("");
      return;
    }
    if (/^\d+$/.test(channelId) && !seen.has(channelId)) {
      seen.add(channelId);
      rows.push(channelId);
    }
  });
  return rows;
}

function normalizeGuardModerationWords(value) {
  const rawItems = typeof value === "string"
    ? value.split(/[\n,、]+/)
    : Array.isArray(value)
      ? value
      : value
        ? [value]
        : [];
  const seen = new Set();
  const words = [];
  rawItems.forEach((item) => {
    const word = String(item ?? "").replace(/\s+/g, " ").trim().slice(0, 80);
    const key = word.toLocaleLowerCase();
    if (word && !seen.has(key)) {
      seen.add(key);
      words.push(word);
    }
  });
  return words.slice(0, 100);
}

function normalizeGuardModerationFeatureSettings(featureId, settings) {
  const defaults = GUARD_MODERATION_DEFAULTS[featureId] ?? {
    enabled: false,
    level: "medium",
    action: "delete",
    log_channel_ids: [],
    ignored_channel_ids: [],
  };
  const rawLogChannelRows = Array.isArray(settings?.log_channel_ids)
    ? settings.log_channel_ids
    : settings?.log_channel_id
      ? [settings.log_channel_id]
      : defaults.log_channel_ids;
  const logChannelIds = normalizeGuardModerationChannelRows(rawLogChannelRows);
  const firstLogChannelId = logChannelIds.find((item) => item) ?? "";
  const ignoredChannelIds = normalizeGuardModerationChannelIds(
    settings?.ignored_channel_ids ?? settings?.target_channel_ids ?? settings?.disabled_channel_ids ?? defaults.ignored_channel_ids,
  );
  return {
    enabled: settings?.enabled === true,
    level: normalizeGuardModerationLevel(settings?.level ?? defaults.level),
    action: normalizeGuardModerationAction(settings?.action, defaults.action),
    log_channel_id: firstLogChannelId,
    log_channel_ids: logChannelIds,
    target_channel_ids: ignoredChannelIds,
    ignored_channel_ids: ignoredChannelIds,
    all_channels_enabled: true,
    ...Object.fromEntries(
      GUARD_MODERATION_TRUST_FIELDS.map((field) => [field.id, normalizeGuardModerationIds(settings?.[field.id])]),
    ),
    ng_words: GUARD_MODERATION_NG_WORD_FEATURE_IDS.has(featureId)
      ? normalizeGuardModerationWords(settings?.ng_words ?? settings?.words ?? defaults.ng_words)
      : [],
  };
}

function normalizeGuardModerationForm(form) {
  const rawFeatures = isObject(form?.features) ? form.features : {};
  return {
    guild_id: String(form?.guild_id ?? ""),
    external_apps_blocked: form?.external_apps_blocked === true,
    ...Object.fromEntries(
      GUARD_MODERATION_TRUST_FIELDS.map((field) => [field.id, normalizeGuardModerationIds(form?.[field.id])]),
    ),
    features: Object.fromEntries(
      guardModerationFeatureDefinitions().map((feature) => [
        feature.id,
        normalizeGuardModerationFeatureSettings(feature.id, rawFeatures[feature.id]),
      ]),
    ),
  };
}

function normalizeGuardModerationCatalog(payload) {
  const features = Array.isArray(payload?.features)
    ? payload.features.map((feature) => ({
        id: String(feature?.id ?? ""),
        label: String(feature?.label ?? feature?.id ?? ""),
        description: String(feature?.description ?? ""),
      })).filter((feature) => feature.id)
    : [];
  const levels = Array.isArray(payload?.levels)
    ? payload.levels.map((level) => ({
        id: String(level?.id ?? ""),
        label: String(level?.label ?? level?.id ?? ""),
        description: String(level?.description ?? ""),
      })).filter((level) => level.id)
    : [];
  const actions = Array.isArray(payload?.actions)
    ? payload.actions.map((action) => ({
        id: String(action?.id ?? ""),
        label: String(action?.label ?? action?.id ?? ""),
      })).filter((action) => action.id)
    : [];
  return {
    features,
    levels: levels.length ? levels : GUARD_MODERATION_LEVELS,
    actions: actions.length ? actions : GUARD_MODERATION_ACTIONS,
    rules: isObject(payload?.rules) ? payload.rules : {},
    member_actions_enabled: payload?.member_actions_enabled === true,
  };
}

function guardModerationActionsForFeature(featureId) {
  if (featureId === "mention_spam") {
    return GUARD_MODERATION_ACTIONS;
  }
  return state.guard.moderationCatalog.actions;
}

function guardModerationFeatureDefinitions() {
  const apiFeatures = state?.guard?.moderationCatalog?.features ?? [];
  const byId = new Map(GUARD_MODERATION_FEATURES.map((feature) => [feature.id, feature]));
  apiFeatures.forEach((feature) => {
    const fallback = byId.get(feature.id) ?? {};
    byId.set(feature.id, { ...fallback, ...feature });
  });
  return [...byId.values()];
}

function normalizeGuardModerationSettings(settings) {
  if (!Array.isArray(settings)) {
    return [];
  }
  return settings.map((item) => {
    const normalized = normalizeGuardModerationForm(item);
    return {
      ...normalized,
      updated_at: item?.updated_at ?? null,
      updated_by: item?.updated_by ?? null,
    };
  }).filter((item) => item.guild_id);
}

function normalizeGuardLoggingEventSettings(eventId, settings) {
  const defaults = GUARD_LOGGING_DEFAULTS[eventId] ?? { enabled: true, channel_id: "" };
  return {
    enabled: settings?.enabled !== false,
    channel_id: String(settings?.channel_id ?? defaults.channel_id ?? ""),
  };
}

function normalizeGuardLoggingForm(form) {
  const rawEvents = isObject(form?.events) ? form.events : {};
  return {
    guild_id: String(form?.guild_id ?? ""),
    events: Object.fromEntries(
      GUARD_LOGGING_EVENTS.map((event) => [
        event.id,
        normalizeGuardLoggingEventSettings(event.id, rawEvents[event.id]),
      ]),
    ),
  };
}

function normalizeGuardLoggingSettings(settings) {
  if (!Array.isArray(settings)) {
    return [];
  }
  return settings.map((item) => {
    const normalized = normalizeGuardLoggingForm(item);
    return {
      ...normalized,
      updated_at: item?.updated_at ?? null,
      updated_by: item?.updated_by ?? null,
    };
  }).filter((item) => item.guild_id);
}

function normalizeGuardRiskAction(value, fallback = "none") {
  const action = String(value ?? fallback).toLowerCase();
  return GUARD_RISK_ACTIONS.some((item) => item.id === action) ? action : fallback;
}

function normalizeGuardRiskForm(form) {
  return {
    guild_id: String(form?.guild_id ?? ""),
    enabled: form?.enabled === true,
    low_action: normalizeGuardRiskAction(form?.low_action, "none"),
    medium_action: normalizeGuardRiskAction(form?.medium_action, "log"),
    high_action: normalizeGuardRiskAction(form?.high_action, "log"),
    critical_action: normalizeGuardRiskAction(form?.critical_action, "log"),
    notify_admins_enabled: form?.notify_admins_enabled !== false,
    notify_threshold: clampInteger(Number(form?.notify_threshold ?? 80), 0, 100),
  };
}

function normalizeGuardRiskSettings(settings) {
  if (!Array.isArray(settings)) {
    return [];
  }
  return settings.map((item) => ({
    ...normalizeGuardRiskForm(item),
    updated_at: item?.updated_at ?? null,
    updated_by: item?.updated_by ?? null,
  })).filter((item) => item.guild_id);
}

// 未保存の変更があるフォームは、再取得で一覧からサーバーが外れても別サーバーへ切り替えない（入力を失わないため）。
function guardHydrateGuildId(view, form, candidates) {
  const formGuildId = String(form?.guild_id ?? "");
  if (formGuildId && isViewDirty(view)) {
    return formGuildId;
  }
  const guilds = guardConfigurableGuilds();
  const guildIds = new Set(guilds.map((guild) => guild.id));
  const selectedGuildId = state.guard.verificationForm?.guild_id;
  return [formGuildId, selectedGuildId, ...candidates].find((id) => id && guildIds.has(id)) ?? guilds[0]?.id ?? "";
}

function hydrateGuardVerificationForm() {
  const form = state.guard.verificationForm;
  const guildId = guardHydrateGuildId("guardVerification", form, [
    state.guard.verificationSettings[0]?.guild_id,
    state.guard.verificationOptions?.guilds?.[0]?.id,
    state.guard.status.guilds?.[0]?.id,
  ]);
  const savedForm = guardVerificationFormFromSettings(guildId);
  const preserveDirtyForm = isViewDirty("guardVerification") && form.guild_id === guildId;
  state.guard.savedVerificationForm = cloneState(savedForm);
  if (!preserveDirtyForm) {
    state.guard.verificationForm = cloneState(savedForm);
  }
  updateDirtyState("guardVerification");
}

function hydrateGuardInvitationForm() {
  const form = state.guard.invitationForm;
  const guildId = guardHydrateGuildId("guardInvitation", form, [
    state.guard.invitationSettings[0]?.guild_id,
    state.guard.verificationForm.guild_id,
    state.guard.status.guilds?.[0]?.id,
  ]);
  const savedForm = guardInvitationFormFromSettings(guildId);
  const preserveDirtyForm = isViewDirty("guardInvitation") && form.guild_id === guildId;
  state.guard.savedInvitationForm = cloneState(savedForm);
  if (!preserveDirtyForm) {
    state.guard.invitationForm = cloneState(savedForm);
  }
  updateDirtyState("guardInvitation");
}

function hydrateGuardBotCheckForm() {
  const form = state.guard.botCheckForm;
  const guildId = guardHydrateGuildId("guardBotCheck", form, [
    state.guard.botCheckSettings[0]?.guild_id,
    state.guard.verificationForm.guild_id,
    state.guard.status.guilds?.[0]?.id,
  ]);
  const savedForm = guardBotCheckFormFromSettings(guildId);
  const preserveDirtyForm = isViewDirty("guardBotCheck") && form.guild_id === guildId;
  state.guard.savedBotCheckForm = cloneState(savedForm);
  if (!preserveDirtyForm) {
    state.guard.botCheckForm = cloneState(savedForm);
  }
  updateDirtyState("guardBotCheck");
}

function hydrateGuardSecurityForm() {
  const form = state.guard.securityForm;
  const guildId = guardHydrateGuildId("guardSecurity", form, [
    state.guard.securitySettings[0]?.guild_id,
    state.guard.verificationForm.guild_id,
    state.guard.verificationOptions?.guilds?.[0]?.id,
    state.guard.status.guilds?.[0]?.id,
  ]);
  const savedForm = guardSecurityFormFromSettings(guildId);
  const preserveDirtyForm = isViewDirty("guardSecurity") && form.guild_id === guildId;
  state.guard.savedSecurityForm = cloneState(savedForm);
  if (!preserveDirtyForm) {
    state.guard.securityForm = cloneState(savedForm);
  }
  updateDirtyState("guardSecurity");
}

function hydrateGuardOperatorNoticesForm() {
  const form = state.guard.operatorNoticesForm;
  const guildId = guardHydrateGuildId("guardOperatorNotices", form, [
    state.guard.operatorNoticesSettings[0]?.guild_id,
    state.guard.verificationForm.guild_id,
    state.guard.status.guilds?.[0]?.id,
  ]);
  const savedForm = guardOperatorNoticesFormFromSettings(guildId);
  const preserveDirtyForm = isViewDirty("guardOperatorNotices") && form.guild_id === guildId;
  state.guard.savedOperatorNoticesForm = cloneState(savedForm);
  if (!preserveDirtyForm) {
    state.guard.operatorNoticesForm = cloneState(savedForm);
  }
  updateDirtyState("guardOperatorNotices");
}

function hydrateGuardModerationForm() {
  const form = state.guard.moderationForm;
  const guildId = guardHydrateGuildId("guardModeration", form, [
    state.guard.moderationSettings[0]?.guild_id,
    state.guard.verificationForm.guild_id,
    state.guard.verificationOptions?.guilds?.[0]?.id,
    state.guard.status.guilds?.[0]?.id,
  ]);
  const savedForm = guardModerationFormFromSettings(guildId);
  const preserveDirtyForm = isViewDirty("guardModeration") && form.guild_id === guildId;
  state.guard.savedModerationForm = cloneState(savedForm);
  if (!preserveDirtyForm) {
    state.guard.moderationForm = cloneState(savedForm);
  }
  updateDirtyState("guardModeration");
}

function hydrateGuardLoggingForm() {
  const form = state.guard.loggingForm;
  const guildId = guardHydrateGuildId("guardLogging", form, [
    state.guard.loggingSettings[0]?.guild_id,
    state.guard.verificationForm.guild_id,
    state.guard.verificationOptions?.guilds?.[0]?.id,
    state.guard.status.guilds?.[0]?.id,
  ]);
  const savedForm = guardLoggingFormFromSettings(guildId);
  const preserveDirtyForm = isViewDirty("guardLogging") && form.guild_id === guildId;
  state.guard.savedLoggingForm = cloneState(savedForm);
  if (!preserveDirtyForm) {
    state.guard.loggingForm = cloneState(savedForm);
  }
  updateDirtyState("guardLogging");
}

function hydrateGuardRiskForm() {
  const form = state.guard.riskForm;
  const guildId = guardHydrateGuildId("guardRisk", form, [
    state.guard.riskSettings[0]?.guild_id,
    state.guard.verificationForm.guild_id,
    state.guard.status.guilds?.[0]?.id,
  ]);
  const savedForm = guardRiskFormFromSettings(guildId);
  const preserveDirtyForm = isViewDirty("guardRisk") && form.guild_id === guildId;
  state.guard.savedRiskForm = cloneState(savedForm);
  if (!preserveDirtyForm) {
    state.guard.riskForm = cloneState(savedForm);
  }
  updateDirtyState("guardRisk");
}

function applyGuardVerificationSettingsForGuild(guildId) {
  rememberSavedGuardVerificationForm(guardVerificationFormFromSettings(guildId));
}

function applyGuardInvitationSettingsForGuild(guildId) {
  rememberSavedGuardInvitationForm(guardInvitationFormFromSettings(guildId));
}

function applyGuardOperatorNoticesSettingsForGuild(guildId) {
  rememberSavedGuardOperatorNoticesForm(guardOperatorNoticesFormFromSettings(guildId));
}

function applyGuardModerationSettingsForGuild(guildId) {
  rememberSavedGuardModerationForm(guardModerationFormFromSettings(guildId));
}

function applyGuardLoggingSettingsForGuild(guildId) {
  rememberSavedGuardLoggingForm(guardLoggingFormFromSettings(guildId));
}

function applyGuardRiskSettingsForGuild(guildId) {
  rememberSavedGuardRiskForm(guardRiskFormFromSettings(guildId));
}

function applyGuardBotCheckSettingsForGuild(guildId) {
  rememberSavedGuardBotCheckForm(guardBotCheckFormFromSettings(guildId));
}

function applyGuardSecuritySettingsForGuild(guildId) {
  rememberSavedGuardSecurityForm(guardSecurityFormFromSettings(guildId));
}

function syncGuardAuditGuildId(preferredGuildId = state.guard.auditGuildId) {
  const guilds = guardConfigurableGuilds();
  const guildIds = new Set(guilds.map((guild) => guild.id));
  state.guard.auditGuildId = [
    preferredGuildId,
    state.guard.verificationForm.guild_id,
    guilds[0]?.id,
  ].find((guildId) => guildId && guildIds.has(guildId)) ?? "";
  return state.guard.auditGuildId;
}

function applyGuardSettingsForGuild(guildId, options = {}) {
  if (typeof clearTransientNotices === "function") {
    clearTransientNotices({ preserveOperationNotice: Boolean(options.preserveNotice) });
  }
  state.guard.auditGuildId = String(guildId ?? "");
  applyGuardVerificationSettingsForGuild(guildId);
  applyGuardBotCheckSettingsForGuild(guildId);
  applyGuardSecuritySettingsForGuild(guildId);
  applyGuardInvitationSettingsForGuild(guildId);
  applyGuardOperatorNoticesSettingsForGuild(guildId);
  applyGuardModerationSettingsForGuild(guildId);
  applyGuardLoggingSettingsForGuild(guildId);
  applyGuardRiskSettingsForGuild(guildId);
}

function guardSourceText() {
  if (state.guard.source === "api") {
    return "接続済み";
  }
  if (state.guard.source === "api-error") {
    return "接続失敗";
  }
  return "サンプル表示";
}

function guardStatusClass() {
  if (state.guard.status.online) {
    return "source-chip--online";
  }
  if (state.guard.source === "sample") {
    return "source-chip--sample";
  }
  return "source-chip--offline";
}

function renderGuardDashboard() {
  if (!state.user || !getAuthToken()) {
    return renderLoginPanel();
  }
  const feature = activeGuardFeature();
  const selectedGuild = activeGuardSelectedGuild();
  const pageTitle =
    feature.id === "admin"
      ? "BOT管理"
      : feature.id === "abuse-registry"
        ? "全サーバー共通"
      : selectedGuild?.name ?? (guardConfigurableGuilds().length ? "サーバーを選択" : "設定可能なサーバーなし");
  return `
    <div class="dashboard-grid dashboard-grid--guard">
      ${renderGuardFunctionSidebar()}
      <div class="workspace workspace--guard">
        <div class="workspace-layout workspace-layout--guard">
          <div class="workspace-main">
            ${renderWorkspaceTitle(pageTitle, feature.label, feature.help, guardWorkspaceSteps(feature), feature.id === "admin" ? "settings" : feature.id === "abuse-registry" ? "shield" : "server", renderWorkspaceMascotBubble("guard", feature.id))}
            ${renderNextStepsPanel("guard")}
            ${renderGuardFeatureContent(feature)}
          </div>
        </div>
      </div>
      ${renderGuardGuildList()}
    </div>
  `;
}

function activeGuardFeature() {
  const features = visibleGuardFeatures();
  return features.find((feature) => feature.id === state.guard.activeFeature) ?? features[0] ?? GUARD_FEATURES[0];
}

function renderGuardFeatureContent(feature) {
  if (feature?.id === "audit-log") {
    return renderAuditLogPanel("guard");
  }
  if (feature?.id === "abuse-registry") {
    return renderGuardAbuseRegistry();
  }
  if (feature?.id === "admin") {
    return renderGuardHostAdminPanel();
  }
  const section = guardSettingsSection(feature?.id);
  const selectedGuild = activeGuardSelectedGuild();
  if (!guardSettingsReadable(section, selectedGuild?.id)) {
    const applying = state.guard.setupGuildId && ["security", "moderation", "logging"].includes(section);
    const message = applying ? "セットアップを適用し、関連設定を再取得しています。"
      : section === "security" && state.guard.securityUnsupported ? "接続中のGuard APIは総合セキュリティ設定に対応していません。"
      : !selectedGuild ? "管理できるサーバーを選択してください。"
      : "設定を取得できなかったため、編集と保存を停止しています。未保存の変更は保持しています。";
    return `
      <section class="settings-panel" role="status">
        <h2>${escapeHtml(feature?.label ?? "Guard")}：${escapeHtml(selectedGuild?.name ?? "未選択")}</h2>
        <p class="status-banner ${applying ? "" : "status-banner--error"}">${icon(applying ? "refresh" : "alert")}<span>${escapeHtml(message)}</span></p>
        ${applying ? "" : '<button class="icon-button icon-button--primary" type="button" data-action="reload-guard-settings">設定を再取得</button>'}
      </section>
      ${section === "security" && selectedGuild ? renderGuardOps(selectedGuild) : ""}
    `;
  }
  if (feature?.id === "verification") {
    return renderGuardVerification();
  }
  if (feature?.id === "bot-check") {
    return renderGuardBotCheck();
  }
  if (feature?.id === "security") {
    return renderGuardSecurity();
  }
  if (feature?.id === "invitation") {
    return renderGuardInvitation();
  }
  if (feature?.id === "operator-notices") {
    return renderGuardOperatorNotices();
  }
  if (feature?.id === "moderation") {
    return renderGuardModeration();
  }
  if (feature?.id === "risk") {
    return renderGuardRisk();
  }
  if (feature?.id === "logging") {
    return renderGuardLogging();
  }
  return `
    <section class="settings-panel empty-state">
      ${icon("settings")}
      <strong>この機能はまだ準備中です。</strong>
      <span>Guard機能を追加するとここに設定画面が表示されます。</span>
    </section>
  `;
}

function renderGuardFunctionSidebar() {
  const feature = activeGuardFeature();
  const open = Boolean(state.functionPickerOpen);
  return `
    <aside class="function-sidebar ${open ? "function-sidebar--open" : ""}" aria-label="Guard機能メニュー">
      ${renderFunctionPickerButton(feature, open, "guard-function-sidebar-items", `data-guard-feature="${escapeAttribute(feature.id)}"`)}
      <div class="function-sidebar__label"><span class="rail-step" aria-hidden="true">2</span>設定する機能</div>
      <div class="function-sidebar__items" id="guard-function-sidebar-items" role="tablist" aria-label="Guard機能">
        ${renderGroupedNavItems("guard", visibleGuardFeatures(), renderGuardFunctionNavItem)}
      </div>
    </aside>
  `;
}

function renderGuardInvitation() {
  const form = normalizeGuardInvitationForm(state.guard.invitationForm);
  const selectedGuild = guardInvitationSelectedGuild();
  const dirty = isViewDirty("guardInvitation");
  return `
    ${renderGuardApiNotice()}
    <section class="settings-panel guard-verification-panel" id="guard-invitation-settings">
      <div class="settings-panel__header">
        <div class="panel-heading">${icon("link")}<h2>招待リンク設定</h2></div>
        <div class="settings-panel__header-actions">
          <span class="feature-status ${state.guard.source === "api" ? "feature-status--on" : ""}">${state.guard.source === "api" ? "設定可能" : "未接続"}</span>
          <button class="icon-button icon-button--primary save-button ${dirty ? "save-button--dirty" : ""}" type="button" data-action="save-guard-invitation-settings" data-save-view="guardInvitation" ${state.guard.invitationSaving ? "disabled" : ""}>
            ${icon("save")}<span>${state.guard.invitationSaving ? "保存中" : "変更を保存"}</span>
          </button>
        </div>
      </div>
      <div class="status-banner guard-privacy-note">
        ${icon("shield")}<span>有効にすると、新しく作成されたサーバー招待リンクを検知してすぐに無効化します。既存のリンクは変更しません。</span>
      </div>
      ${selectedGuild ? `<p class="guard-inline-hint">対象サーバー: <strong>${escapeHtml(selectedGuild.name)}</strong></p>` : `<p class="guard-inline-hint">サーバー一覧から設定対象を選択してください。</p>`}
      <form class="settings-grid guard-verification-form" data-guard-invitation-form>
        <div class="field guard-selected-server">
          <span>選択中のサーバー</span>
          <strong>${escapeHtml(selectedGuild?.name ?? "未選択")}</strong>
          <small>${escapeHtml(selectedGuild?.id ?? "")}</small>
        </div>
        <label class="toggle-row guard-verification-toggle">
          <input type="checkbox" data-guard-invitation-field="enabled" ${form.enabled ? "checked" : ""} />
          <span><strong>招待リンクの自動無効化を有効にする</strong><small>新しい招待リンクを作成直後に削除します。</small></span>
        </label>
        <label class="toggle-row guard-verification-toggle">
          <input type="checkbox" data-guard-invitation-field="dm_warning_enabled" ${form.dm_warning_enabled ? "checked" : ""} ${form.enabled ? "" : "disabled"} />
          <span><strong>無効化成功時にオーナーへDMする</strong><small>作成者情報と無効化した招待リンクをサーバーオーナーへ通知します。</small></span>
        </label>
      </form>
    </section>
  `;
}

function renderGuardBotCheck() {
  const form = normalizeGuardBotCheckForm(state.guard.botCheckForm);
  const selectedGuild = activeGuardSelectedGuild();
  const dirty = isViewDirty("guardBotCheck");
  return `
    ${renderGuardApiNotice()}
    <section class="settings-panel guard-verification-panel" id="guard-bot-check-settings">
      <div class="settings-panel__header">
        <div class="panel-heading">${icon("bot")}<h2>新規BOTの承認</h2></div>
        <div class="settings-panel__header-actions">
          <span class="feature-status ${state.guard.source === "api" ? "feature-status--on" : ""}">${state.guard.source === "api" ? "設定可能" : "未接続"}</span>
          <button class="icon-button icon-button--primary save-button ${dirty ? "save-button--dirty" : ""}" type="button" data-action="save-guard-bot-check-settings" data-save-view="guardBotCheck" ${state.guard.botCheckSaving ? "disabled" : ""}>
            ${icon("save")}<span>${state.guard.botCheckSaving ? "保存中" : "変更を保存"}</span>
          </button>
        </div>
      </div>
      <div class="status-banner guard-privacy-note">
        ${icon("shield")}<span>有効にすると、新しく参加したBOTを専用ロールで隔離し、指定人数のサーバー管理者がDMの同意ボタンを押すまでチャンネルを見られないようにします。アプリコマンドの利用権限はDiscordのサーバー連携設定で別途管理されます。</span>
      </div>
      ${selectedGuild ? `<p class="guard-inline-hint">対象サーバー: <strong>${escapeHtml(selectedGuild.name)}</strong></p>` : `<p class="guard-inline-hint">サーバー一覧から設定対象を選択してください。</p>`}
      <form class="settings-grid guard-verification-form" data-guard-bot-check-form>
        <div class="field guard-selected-server">
          <span>選択中のサーバー</span>
          <strong>${escapeHtml(selectedGuild?.name ?? "未選択")}</strong>
          <small>${escapeHtml(selectedGuild?.id ?? "")}</small>
        </div>
        <label class="toggle-row guard-verification-toggle">
          <input type="checkbox" data-guard-bot-check-field="enabled" ${form.enabled ? "checked" : ""} />
          <span><strong>新しいBOTの承認を有効にする</strong><small>設定をOFFにすると、承認待ちBOTの隔離も解除します。</small></span>
        </label>
        <label class="field">
          <span>必要な管理者の同意人数</span>
          <input type="number" min="1" max="100" step="1" value="${escapeAttribute(form.required_approvals)}" data-guard-bot-check-field="required_approvals" />
          <small>サーバー所有者またはAdministrator権限を持つ人が同意できます。</small>
        </label>
      </form>
      <p class="guard-inline-hint">有効化にはGuardの「ロール管理」「チャンネル管理」「メンバーをキック」権限が必要です。Administratorやロール管理など強いサーバー権限を持つBOTは隔離できないため、同意完了後に管理者全員へ「BOTを再導入」ボタンをDMし、DM失敗時は管理者限定チャンネルにも投稿します。設定変更にはサーバー所有者またはAdministrator権限が必要です。</p>
    </section>
  `;
}

function renderGuardSecurityChannelField(selectedValue, guild) {
  const channels = guild?.text_channels ?? [];
  if (!channels.length) {
    const optionText = selectedValue ? `保存済み: ${selectedValue}` : "Guard APIに接続すると選択できます";
    return `
      <label class="field">
        <span>セキュリティ通知チャンネル</span>
        <select class="persistent-option-list" size="3" data-guard-security-field="alert_channel_id" disabled>
          <option value="${escapeAttribute(selectedValue)}">${escapeHtml(optionText)}</option>
        </select>
        <small>Anti-Nuke・詐欺URL・自動レイドの警告を送るテキストチャンネルです。</small>
      </label>
    `;
  }
  return `
    <label class="field">
      <span>セキュリティ通知チャンネル</span>
      <select ${renderPersistentOptionListAttributes(channels)} data-guard-security-field="alert_channel_id">
        <option value="">未設定（モデレーションログ等へフォールバック）</option>
        ${channels.map((channel) => `<option value="${escapeAttribute(channel.id)}" ${channel.id === selectedValue ? "selected" : ""}>#${escapeHtml(channel.name)}${channel.can_send_messages ? "" : "（送信権限なし）"}</option>`).join("")}
      </select>
      <small>Anti-Nuke・詐欺URL・自動レイドの警告と1クリック操作ボタンを送ります。</small>
    </label>
  `;
}

function renderGuardSecurityTrustedRolesField(selectedValues, guild, disabled = false) {
  const roles = (guild?.roles ?? []).filter((role) => !role.managed);
  const selectedIds = normalizeGuardSecuritySnowflakes(selectedValues);
  const selectedSet = new Set(selectedIds);
  const availableRoles = roles.filter((role) => !selectedSet.has(String(role.id)));
  const selectedRows = selectedIds.map((roleId) => {
    const role = (guild?.roles ?? []).find((item) => String(item.id) === roleId);
    return {
      id: roleId,
      label: role ? `@${role.name}` : roleId,
    };
  });
  return `
    <div class="field guard-moderation-channel-field">
      <span>常連・信頼ロール（自動緩和対象）</span>
      ${roles.length
        ? `
          <select ${renderPersistentOptionListAttributes(availableRoles)} data-guard-security-field="trust.trusted_role_ids_add" ${disabled || !availableRoles.length ? "disabled" : ""}>
            <option value="">${availableRoles.length ? "追加するロールを選択" : "追加できるロールはありません"}</option>
            ${availableRoles.map((role) => `<option value="${escapeAttribute(role.id)}">@${escapeHtml(role.name)}</option>`).join("")}
          </select>
        `
        : `
          <select class="persistent-option-list" size="3" data-guard-security-field="trust.trusted_role_ids_add" disabled>
            <option value="">${selectedIds.length ? `保存済み: ${selectedIds.join(", ")}` : "Guard APIに接続すると選択できます"}</option>
          </select>
        `}
      <div class="guard-moderation-channel-list" role="list">
        ${selectedRows.length
          ? selectedRows.map((role) => `
            <button class="guard-moderation-channel-chip" type="button" data-action="remove-guard-security-trusted-role" data-role-id="${escapeAttribute(role.id)}" title="信頼ロールから外す" ${disabled ? "disabled" : ""}>
              <span>${escapeHtml(role.label)}</span>${icon("trash")}
            </button>
          `).join("")
          : `<span class="guard-moderation-channel-empty">未設定（参加日数・ブースター・認証済みロールで自動判定されます）</span>`}
      </div>
      <small>このロールを持つメンバーは常連として扱い、スパム判定のしきい値を自動的に緩和します。</small>
    </div>
  `;
}

function renderGuardSecurity() {
  const form = normalizeGuardSecurityForm(state.guard.securityForm);
  const selectedGuild = guardSecuritySelectedGuild();
  const dirty = isViewDirty("guardSecurity");
  const dryRunActive = isGuardSecurityDryRunActive(form);
  const saving = state.guard.securitySaving;
  const apiReady = guardSettingsReadable("security", selectedGuild?.id);
  const activeCount = [
    form.anti_nuke.enabled,
    form.phishing.enabled,
    form.raid_mode.enabled,
    form.escalation.enabled,
    form.trust.enabled,
    form.backup.auto_snapshot_enabled,
  ].filter(Boolean).length;

  return `
    ${renderGuardApiNotice()}
    <section class="settings-panel guard-verification-panel guard-security-panel" id="guard-security-settings">
      <div class="settings-panel__header">
        <div class="panel-heading">${icon("shield")}<h2>総合セキュリティ</h2></div>
        <div class="settings-panel__header-actions">
          <span class="feature-status ${apiReady ? "feature-status--on" : ""}">${apiReady ? `有効 ${activeCount}/6${dirty ? "（未保存）" : ""}` : "未取得"}</span>
          <button class="icon-button icon-button--primary save-button ${dirty ? "save-button--dirty" : ""}" type="button" data-action="save-guard-security-settings" data-save-view="guardSecurity" ${saving || !apiReady ? "disabled" : ""}>
            ${icon("save")}<span>${saving ? "保存中" : "変更を保存"}</span>
          </button>
        </div>
      </div>

      <div class="status-banner guard-privacy-note">
        ${icon("shield")}<span>日常の会話に支障を出さない設計です。まずは下のプリセットを1クリックして反映し、不安な場合は「24時間お試しモード（警告のみ）」を有効にして保存してください。Discord側の <code>/setup</code> や <code>/lockdown</code> ともリアルタイムで連動します。</span>
      </div>
      <form class="guard-moderation-form guard-security-form" data-guard-security-form>
        <div class="guard-moderation-foundation-grid">
          <article class="feature-card guard-moderation-card guard-security-quick-card">
            <div class="feature-card__header">
              <div class="panel-heading">${icon("shield")}<h2>1クリック簡単セットアップ</h2></div>
              <span class="feature-status ${form.preset ? "feature-status--on" : ""}">${form.preset ? escapeHtml(GUARD_SECURITY_PRESETS.find((item) => item.id === form.preset)?.label ?? form.preset) : "カスタム"}</span>
            </div>
            <p class="guard-moderation-card__description">サーバー規模に合わせておすすめ設定を一括反映できます。既存の通知チャンネルやホワイトリストは保持されます。</p>
            <div class="guard-security-presets">
              ${GUARD_SECURITY_PRESETS.map((preset) => `
                <button
                  class="guard-security-preset-button ${form.preset === preset.id ? "guard-security-preset-button--active" : ""}"
                  type="button"
                  data-action="apply-guard-security-preset"
                  data-guard-security-preset="${escapeAttribute(preset.id)}"
                  ${saving || !selectedGuild ? "disabled" : ""}
                >
                  <strong>${escapeHtml(preset.label)}</strong>
                  <small>${escapeHtml(preset.description)}</small>
                </button>
              `).join("")}
            </div>
            <div class="guard-security-dry-run-bar ${dryRunActive ? "guard-security-dry-run-bar--active" : ""}">
              <div class="guard-security-dry-run-bar__copy">
                <strong>${dryRunActive ? "24時間お試しモード（Dry-run）有効中" : "24時間お試しモード（Dry-run）"}</strong>
                <small>${dryRunActive ? `${escapeHtml(formatDateTime(form.dry_run_until))} まで削除・タイムアウトを行わず、警告ログのみ記録します。` : "導入直後に誤爆がないか確認したい場合、24時間だけ実処置なしで警告ログのみ動作させられます。"}</small>
              </div>
              <button class="icon-button ${dryRunActive ? "icon-button--primary" : "icon-button--ghost"}" type="button" data-action="toggle-guard-security-dry-run" ${saving || !selectedGuild ? "disabled" : ""}>
                ${icon("activity")}<span>${dryRunActive ? "お試しモードを終了" : "24時間お試しON"}</span>
              </button>
            </div>
          </article>

          <article class="feature-card guard-moderation-card">
            <div class="feature-card__header">
              <div class="panel-heading">${icon("bell")}<h2>対象サーバーと通知先</h2></div>
            </div>
            <p class="guard-moderation-card__description">セキュリティ警告や1クリック復旧ボタンを送信するチャンネルを指定します。</p>
            <div class="settings-grid guard-moderation-card__fields guard-logging-card__fields">
              <div class="field guard-selected-server">
                <span>選択中のサーバー</span>
                <strong>${escapeHtml(selectedGuild?.name ?? "サーバー一覧から選択してください")}</strong>
                <small>${escapeHtml(selectedGuild?.id ?? "未選択")}</small>
              </div>
              ${renderGuardSecurityChannelField(form.alert_channel_id, selectedGuild)}
            </div>
          </article>
        </div>

        <div class="guard-moderation-grid">
          <article class="feature-card guard-moderation-card">
            <div class="feature-card__header">
              <div class="panel-heading">${icon("lock")}<h2>サーバー破壊対策（Anti-Nuke）</h2></div>
              <span class="feature-status ${form.anti_nuke.enabled ? "feature-status--on" : ""}">${form.anti_nuke.enabled ? "有効" : "無効"}</span>
            </div>
            <p class="guard-moderation-card__description">短時間での大量チャンネル削除・ロール削除・大量BAN/Kick・権限昇格・Webhook乱立を検知して即座に無力化します。サーバー所有者は常に保護対象外です。</p>
            <div class="settings-grid guard-moderation-card__fields">
              <label class="toggle-row guard-verification-toggle">
                <input type="checkbox" data-guard-security-field="anti_nuke.enabled" ${form.anti_nuke.enabled ? "checked" : ""} />
                <span><strong>Anti-Nukeを有効にする</strong><small>乗っ取りアカウントや暴走BOTによる破壊行為を自動阻止します。</small></span>
              </label>
              <label class="field">
                <span>検知時の処置</span>
                <select data-guard-security-field="anti_nuke.action" ${form.anti_nuke.enabled ? "" : "disabled"}>
                  ${GUARD_SECURITY_ANTI_NUKE_ACTIONS.map((action) => `<option value="${escapeAttribute(action.id)}" ${action.id === form.anti_nuke.action ? "selected" : ""}>${escapeHtml(action.label)}</option>`).join("")}
                </select>
                <small>標準は危険権限ロールのみ剥奪（最も安全で誤爆しても復旧しやすい処置）です。</small>
              </label>
              <details class="cute-advanced-fold" data-fold-key="guard-security-anti-nuke">
                <summary>${icon("sliders")}<span>こまかい上限値・除外IDを調整する（通常はそのままでOK）</span>${icon("chevronDown")}</summary>
                <div class="settings-grid cute-advanced-fold__body">
                  <label class="field">
                    <span>監視ウィンドウ（秒）</span>
                    <input type="number" min="5" max="120" step="1" value="${escapeAttribute(form.anti_nuke.window_seconds)}" data-guard-security-field="anti_nuke.window_seconds" ${form.anti_nuke.enabled ? "" : "disabled"} />
                    <small>この秒数内に上限回数へ達すると発動（5〜120秒）。</small>
                  </label>
                  <label class="field">
                    <span>チャンネル削除上限</span>
                    <input type="number" min="2" max="20" step="1" value="${escapeAttribute(form.anti_nuke.channel_delete_limit)}" data-guard-security-field="anti_nuke.channel_delete_limit" ${form.anti_nuke.enabled ? "" : "disabled"} />
                  </label>
                  <label class="field">
                    <span>ロール削除上限</span>
                    <input type="number" min="2" max="20" step="1" value="${escapeAttribute(form.anti_nuke.role_delete_limit)}" data-guard-security-field="anti_nuke.role_delete_limit" ${form.anti_nuke.enabled ? "" : "disabled"} />
                  </label>
                  <label class="field">
                    <span>連続BAN上限</span>
                    <input type="number" min="2" max="30" step="1" value="${escapeAttribute(form.anti_nuke.ban_limit)}" data-guard-security-field="anti_nuke.ban_limit" ${form.anti_nuke.enabled ? "" : "disabled"} />
                  </label>
                  <label class="field">
                    <span>連続Kick上限</span>
                    <input type="number" min="2" max="30" step="1" value="${escapeAttribute(form.anti_nuke.kick_limit)}" data-guard-security-field="anti_nuke.kick_limit" ${form.anti_nuke.enabled ? "" : "disabled"} />
                  </label>
                  <label class="field">
                    <span>Webhook大量作成上限</span>
                    <input type="number" min="2" max="20" step="1" value="${escapeAttribute(form.anti_nuke.webhook_create_limit)}" data-guard-security-field="anti_nuke.webhook_create_limit" ${form.anti_nuke.enabled ? "" : "disabled"} />
                  </label>
                  <label class="field">
                    <span>サーバー設定連続変更上限</span>
                    <input type="number" min="2" max="15" step="1" value="${escapeAttribute(form.anti_nuke.guild_update_limit)}" data-guard-security-field="anti_nuke.guild_update_limit" ${form.anti_nuke.enabled ? "" : "disabled"} />
                  </label>
                  <label class="toggle-row guard-verification-toggle">
                    <input type="checkbox" data-guard-security-field="anti_nuke.permission_escalation_guard" ${form.anti_nuke.permission_escalation_guard ? "checked" : ""} ${form.anti_nuke.enabled ? "" : "disabled"} />
                    <span><strong>権限昇格ガード</strong><small><code>@everyone</code> や既存ロールへの危険権限付与を検知・自動ロールバックします。</small></span>
                  </label>
                  <label class="toggle-row guard-verification-toggle">
                    <input type="checkbox" data-guard-security-field="anti_nuke.webhook_abuse_guard" ${form.anti_nuke.webhook_abuse_guard ? "checked" : ""} ${form.anti_nuke.enabled ? "" : "disabled"} />
                    <span><strong>Webhook悪用ガード</strong><small>不正Webhookからの <code>@everyone</code> 連投を検知し自動削除します。</small></span>
                  </label>
                  <label class="field guard-moderation-channel-field">
                    <span>信頼する管理者ユーザーID（カンマ・改行区切り）</span>
                    <textarea class="guard-security-textarea" rows="2" placeholder="例: 123456789012345678" data-guard-security-field="anti_nuke.trusted_user_ids" ${form.anti_nuke.enabled ? "" : "disabled"}>${escapeHtml(form.anti_nuke.trusted_user_ids.join("\n"))}</textarea>
                    <small>大量整理を行う副管理者IDを登録するとAnti-Nukeから除外できます。</small>
                  </label>
                  <label class="field guard-moderation-channel-field">
                    <span>信頼する管理BOT ID（カンマ・改行区切り）</span>
                    <textarea class="guard-security-textarea" rows="2" placeholder="例: 234567890123456789" data-guard-security-field="anti_nuke.trusted_bot_ids" ${form.anti_nuke.enabled ? "" : "disabled"}>${escapeHtml(form.anti_nuke.trusted_bot_ids.join("\n"))}</textarea>
                    <small>チケットBOTなどチャンネルを頻繁に作成・削除する信頼済みBOTのIDを登録できます。</small>
                  </label>
                </div>
              </details>
            </div>
          </article>

          <article class="feature-card guard-moderation-card">
            <div class="feature-card__header">
              <div class="panel-heading">${icon("alert")}<h2>詐欺URL・危険ファイル防御</h2></div>
              <span class="feature-status ${form.phishing.enabled ? "feature-status--on" : ""}">${form.phishing.enabled ? "有効" : "無効"}</span>
            </div>
            <p class="guard-moderation-card__description">偽Discord/Steam/Nitroのなりすましドメイン、実行ファイル・偽装拡張子、乗っ取りアカウントによるマルチチャンネル拡散を自動ブロックします。</p>
            <div class="settings-grid guard-moderation-card__fields">
              <label class="toggle-row guard-verification-toggle">
                <input type="checkbox" data-guard-security-field="phishing.enabled" ${form.phishing.enabled ? "checked" : ""} />
                <span><strong>詐欺URL・危険ファイル防御を有効にする</strong><small>悪質なリンクやウイルス疑いファイルを即時削除します。</small></span>
              </label>
              <details class="cute-advanced-fold" data-fold-key="guard-security-phishing">
                <summary>${icon("sliders")}<span>検知項目・許可ドメインを調整する${form.phishing.whitelisted_domains.length ? `（許可 ${form.phishing.whitelisted_domains.length}件）` : ""}</span>${icon("chevronDown")}</summary>
                <div class="settings-grid cute-advanced-fold__body">
                  <label class="toggle-row guard-verification-toggle">
                    <input type="checkbox" data-guard-security-field="phishing.block_suspicious_domains" ${form.phishing.block_suspicious_domains ? "checked" : ""} ${form.phishing.enabled ? "" : "disabled"} />
                    <span><strong>偽ドメイン・短縮詐欺リンクを検知</strong><small>偽装文字（IDN）やタイポスクワッティングを判定します。</small></span>
                  </label>
                  <label class="toggle-row guard-verification-toggle">
                    <input type="checkbox" data-guard-security-field="phishing.block_malware_attachments" ${form.phishing.block_malware_attachments ? "checked" : ""} ${form.phishing.enabled ? "" : "disabled"} />
                    <span><strong>危険ファイル添付をブロック</strong><small><code>.exe</code> / <code>.scr</code> / <code>.bat</code> / 二重拡張子などを削除します。</small></span>
                  </label>
                  <label class="toggle-row guard-verification-toggle">
                    <input type="checkbox" data-guard-security-field="phishing.compromised_account_quarantine" ${form.phishing.compromised_account_quarantine ? "checked" : ""} ${form.phishing.enabled ? "" : "disabled"} />
                    <span><strong>乗っ取りアカウントの自動隔離</strong><small>複数チャンネルへ同一スパムをばらまく乗っ取り被害者を短時間タイムアウトし、DMで復旧手順を案内します（BANしません）。</small></span>
                  </label>
                  <label class="field">
                    <span>乗っ取り隔離タイムアウト（分）</span>
                    <input type="number" min="5" max="1440" step="5" value="${escapeAttribute(form.phishing.quarantine_timeout_minutes)}" data-guard-security-field="phishing.quarantine_timeout_minutes" ${form.phishing.enabled && form.phishing.compromised_account_quarantine ? "" : "disabled"} />
                    <small>推奨60分（5〜1440分）。</small>
                  </label>
                  <label class="field guard-moderation-channel-field">
                    <span>許可ドメイン（ホワイトリスト／改行・カンマ区切り）</span>
                    <textarea class="guard-security-textarea" rows="3" placeholder="例: example.com&#10;my-community.jp" data-guard-security-field="phishing.whitelisted_domains" ${form.phishing.enabled ? "" : "disabled"}>${escapeHtml(form.phishing.whitelisted_domains.join("\n"))}</textarea>
                    <small>誤検知を防ぎたい自コミュニティのドメインなどを登録できます。</small>
                  </label>
                </div>
              </details>
            </div>
          </article>

          <article class="feature-card guard-moderation-card">
            <div class="feature-card__header">
              <div class="panel-heading">${icon("activity")}<h2>自動レイド防御・なりすまし検知</h2></div>
              <span class="feature-status ${form.raid_mode.enabled ? "feature-status--on" : ""}">${form.raid_mode.enabled ? "有効" : "無効"}</span>
            </div>
            <p class="guard-moderation-card__description">短時間の大量参加を検知するとDiscord公式のセキュリティアクション（招待・DM一時停止）を自動発動し、一定時間後に自動解除します。常連メンバーの会話は妨げません。</p>
            <div class="settings-grid guard-moderation-card__fields">
              <label class="toggle-row guard-verification-toggle">
                <input type="checkbox" data-guard-security-field="raid_mode.enabled" ${form.raid_mode.enabled ? "checked" : ""} />
                <span><strong>自動レイド防御を有効にする</strong><small>大量参加を検知したら自動で防衛モードへ移行します。</small></span>
              </label>
              <label class="toggle-row guard-verification-toggle">
                <input type="checkbox" data-guard-security-field="raid_mode.impersonation_guard" ${form.raid_mode.impersonation_guard ? "checked" : ""} />
                <span><strong>管理者なりすまし検知</strong><small>サーバー所有者や管理者に酷似した名前での参加・名前変更を警告通知します。</small></span>
              </label>
              <details class="cute-advanced-fold" data-fold-key="guard-security-raid">
                <summary>${icon("sliders")}<span>発動人数・持続時間を調整する（現在: ${escapeHtml(form.raid_mode.join_threshold)}人 / ${escapeHtml(form.raid_mode.window_seconds)}秒）</span>${icon("chevronDown")}</summary>
                <div class="settings-grid cute-advanced-fold__body">
                  <label class="field">
                    <span>発動参加人数（人）</span>
                    <input type="number" min="4" max="100" step="1" value="${escapeAttribute(form.raid_mode.join_threshold)}" data-guard-security-field="raid_mode.join_threshold" ${form.raid_mode.enabled ? "" : "disabled"} />
                    <small>指定秒数内にこの人数以上が参加すると発動（4〜100人）。</small>
                  </label>
                  <label class="field">
                    <span>参加計測ウィンドウ（秒）</span>
                    <input type="number" min="5" max="120" step="1" value="${escapeAttribute(form.raid_mode.window_seconds)}" data-guard-security-field="raid_mode.window_seconds" ${form.raid_mode.enabled ? "" : "disabled"} />
                    <small>標準15秒（5〜120秒）。</small>
                  </label>
                  <label class="field">
                    <span>防衛モード持続時間（分）</span>
                    <input type="number" min="3" max="120" step="1" value="${escapeAttribute(form.raid_mode.duration_minutes)}" data-guard-security-field="raid_mode.duration_minutes" ${form.raid_mode.enabled ? "" : "disabled"} />
                    <small>この時間経過後に自動で通常状態へ戻ります（3〜120分）。</small>
                  </label>
                  <label class="toggle-row guard-verification-toggle">
                    <input type="checkbox" data-guard-security-field="raid_mode.use_incident_actions" ${form.raid_mode.use_incident_actions ? "checked" : ""} ${form.raid_mode.enabled ? "" : "disabled"} />
                    <span><strong>Discord公式セキュリティアクション連動</strong><small>招待とDMの一時停止をDiscordネイティブ機能で実行します。</small></span>
                  </label>
                  <label class="toggle-row guard-verification-toggle">
                    <input type="checkbox" data-guard-security-field="raid_mode.auto_timeout_new_joins" ${form.raid_mode.auto_timeout_new_joins ? "checked" : ""} ${form.raid_mode.enabled ? "" : "disabled"} />
                    <span><strong>レイド中の新規参加者を短時間タイムアウト</strong><small>厳格運用向け。通常はOFFがおすすめです。</small></span>
                  </label>
                </div>
              </details>
            </div>
          </article>

          <article class="feature-card guard-moderation-card">
            <div class="feature-card__header">
              <div class="panel-heading">${icon("shield")}<h2>日常保護・段階処罰・構成バックアップ</h2></div>
              <span class="feature-status ${form.trust.enabled ? "feature-status--on" : ""}">${form.trust.enabled ? "常連保護ON" : "常連保護OFF"}</span>
            </div>
            <p class="guard-moderation-card__description">普段から活動している常連メンバーの誤検知を防ぎつつ、繰り返される荒らしだけを段階的に抑止します。</p>
            <div class="settings-grid guard-moderation-card__fields">
              <label class="toggle-row guard-verification-toggle">
                <input type="checkbox" data-guard-security-field="trust.enabled" ${form.trust.enabled ? "checked" : ""} />
                <span><strong>常連メンバーの誤爆防止を有効にする</strong><small>条件を満たすメンバーはモデレーション連投しきい値を自動緩和します。</small></span>
              </label>
              <label class="toggle-row guard-verification-toggle">
                <input type="checkbox" data-guard-security-field="escalation.enabled" ${form.escalation.enabled ? "checked" : ""} />
                <span><strong>段階的タイムアウトを有効にする</strong><small>1回目: 削除のみ → 2〜4回目で段階的にタイムアウトします。</small></span>
              </label>
              <label class="toggle-row guard-verification-toggle">
                <input type="checkbox" data-guard-security-field="backup.auto_snapshot_enabled" ${form.backup.auto_snapshot_enabled ? "checked" : ""} />
                <span><strong>構成スナップショットを自動保存する</strong><small>チャンネル・ロール構成を定期記録し、万一の際に Discord 側の <code>/backup restore</code> で欠損を復旧できます。</small></span>
              </label>
              <details class="cute-advanced-fold" data-fold-key="guard-security-trust">
                <summary>${icon("sliders")}<span>常連条件・段階タイムアウト分数を調整する</span>${icon("chevronDown")}</summary>
                <div class="settings-grid cute-advanced-fold__body">
                  <div class="guard-security-subsection"><strong>常連メンバー自動緩和（Trust Level）</strong></div>
                  <label class="field">
                    <span>常連とみなす最低在籍日数（日）</span>
                    <input type="number" min="1" max="365" step="1" value="${escapeAttribute(form.trust.min_member_days)}" data-guard-security-field="trust.min_member_days" ${form.trust.enabled ? "" : "disabled"} />
                    <small>推奨7日（1〜365日）。</small>
                  </label>
                  <label class="field">
                    <span>しきい値の緩和倍率</span>
                    <input type="number" min="1.0" max="3.0" step="0.1" value="${escapeAttribute(form.trust.relax_multiplier)}" data-guard-security-field="trust.relax_multiplier" ${form.trust.enabled ? "" : "disabled"} />
                    <small>例: 1.5倍にすると常連の連投許容数が1.5倍になります（1.0〜3.0）。</small>
                  </label>
                  <label class="toggle-row guard-verification-toggle">
                    <input type="checkbox" data-guard-security-field="trust.exempt_boosters" ${form.trust.exempt_boosters ? "checked" : ""} ${form.trust.enabled ? "" : "disabled"} />
                    <span><strong>サーバーブースターを常連扱い</strong><small>ブースト中のメンバーを自動的に緩和対象にします。</small></span>
                  </label>
                  <label class="toggle-row guard-verification-toggle">
                    <input type="checkbox" data-guard-security-field="trust.exempt_verified" ${form.trust.exempt_verified ? "checked" : ""} ${form.trust.enabled ? "" : "disabled"} />
                    <span><strong>Guard認証済みロール保持者を常連扱い</strong><small>認証ロールを持つメンバーを緩和対象にします。</small></span>
                  </label>
                  ${renderGuardSecurityTrustedRolesField(form.trust.trusted_role_ids, selectedGuild, !form.trust.enabled || saving)}

                  <div class="guard-security-subsection"><strong>段階的ストライク処罰（いきなりBANしない設計）</strong></div>
                  <label class="field">
                    <span>違反カウントのリセット時間（時間）</span>
                    <input type="number" min="1" max="168" step="1" value="${escapeAttribute(form.escalation.decay_hours)}" data-guard-security-field="escalation.decay_hours" ${form.escalation.enabled ? "" : "disabled"} />
                    <small>推奨24時間（1〜168時間）。</small>
                  </label>
                  <label class="field">
                    <span>2回目タイムアウト（分）</span>
                    <input type="number" min="1" max="1440" step="1" value="${escapeAttribute(form.escalation.strike2_timeout_minutes)}" data-guard-security-field="escalation.strike2_timeout_minutes" ${form.escalation.enabled ? "" : "disabled"} />
                  </label>
                  <label class="field">
                    <span>3回目タイムアウト（分）</span>
                    <input type="number" min="5" max="10080" step="5" value="${escapeAttribute(form.escalation.strike3_timeout_minutes)}" data-guard-security-field="escalation.strike3_timeout_minutes" ${form.escalation.enabled ? "" : "disabled"} />
                  </label>
                  <label class="field">
                    <span>4回目以降タイムアウト（分）</span>
                    <input type="number" min="15" max="40320" step="15" value="${escapeAttribute(form.escalation.strike4_timeout_minutes)}" data-guard-security-field="escalation.strike4_timeout_minutes" ${form.escalation.enabled ? "" : "disabled"} />
                  </label>
                  <label class="toggle-row guard-verification-toggle">
                    <input type="checkbox" data-guard-security-field="escalation.notify_user_dm" ${form.escalation.notify_user_dm ? "checked" : ""} ${form.escalation.enabled ? "" : "disabled"} />
                    <span><strong>処置時にユーザーへDM通知</strong><small>理由と解除予定を丁寧に通知します。</small></span>
                  </label>
                </div>
              </details>
            </div>
          </article>
        </div>
      </form>
      ${state.guard.verificationOptionsError ? `<p class="guard-inline-hint">チャンネルとロール候補を読み込めませんでした: ${escapeHtml(state.guard.verificationOptionsError)}</p>` : ""}
    </section>
    ${renderGuardOps(selectedGuild)}
  `;
}

function renderGuardFunctionNavItem(feature) {
  const active = activeGuardFeature().id === feature.id;
  const badge = guardNavFeatureStatus(feature.id);
  return `
    <div class="function-nav-entry">
      <button class="function-nav-item ${active ? "function-nav-item--active" : ""}" type="button" role="tab" aria-selected="${active}" data-guard-feature="${escapeAttribute(feature.id)}">
        ${icon(feature.icon)}
        <span class="function-nav-item__body">
          <strong>${escapeHtml(feature.label)}</strong>
          <span>${escapeHtml(feature.description)}</span>
        </span>
        ${renderNavStatusBadge(badge)}
      </button>
    </div>
  `;
}

function renderGuardGuildList() {
  const guilds = guardConfigurableGuilds();
  const installableGuilds = guardInstallableGuilds();
  const unconfirmedGuilds = guardUnconfirmedGuilds();
  const presence = guardPresenceAvailability();
  // 参加状態が未確定のサーバーが無ければ、「未導入 0件」は確定している。
  const installableKnown = presence.complete || unconfirmedGuilds.length === 0;
  const selectedGuild = activeGuardSelectedGuild();
  const guildListExpanded = !state.guildListCollapsed;
  const listUnavailable = guildListUnavailable();
  return `
    <aside class="guild-list ${state.guildListCollapsed ? "guild-list--collapsed" : ""}" aria-label="Guardサーバー">
      <div class="guild-list__header">
        <div class="panel-heading">
          <h2><span class="rail-step" aria-hidden="true">1</span>設定するサーバー</h2>
        </div>
      </div>
      ${renderGuildSwitcher({
        iconHtml: selectedGuild ? renderGuardGuildIcon(selectedGuild) : "",
        name: selectedGuild?.name ?? "サーバー未選択",
        meta: listUnavailable
          ? "サーバー一覧を取得できていません"
          : `設定できるサーバー ${guilds.length}件${installableKnown ? (installableGuilds.length ? `・BOT未導入 ${installableGuilds.length}件` : "") : "・BOT未導入は確認中"}${unconfirmedGuilds.length ? `・要再確認 ${unconfirmedGuilds.length}件` : ""}`,
        expanded: guildListExpanded,
        controlsId: "guard-guild-list-body",
      })}
      ${renderGuildListStatus("guard")}
      <div class="guild-list__body" id="guard-guild-list-body">
        ${listUnavailable ? renderGuildListUnavailable() : `
          ${renderGuildSection(
            "設定可能",
            guilds.length,
            guilds.length > 0
              ? guilds.map(renderGuardSelectableGuild).join("")
              : `<div class="empty-state">${escapeHtml(
                  installableGuilds.length
                    ? "Guard BOTを導入したサーバーがまだありません。「BOT未導入」から招待し、導入後に「一覧を再確認」を押してください。"
                    : unconfirmedGuilds.length
                      ? "Guard BOTの参加状態を確認できたサーバーがありません。少し待ってから「一覧を再確認」を押してください。"
                      : "Guard BOT導入済みで管理権限があるサーバーがありません。",
                )}</div>`,
          )}
          ${renderGuildSection(
            "BOT未導入",
            installableGuilds.length,
            installableGuilds.length > 0
              ? installableGuilds.map((guild) => renderInstallableGuild(guild, "guard")).join("")
              : `<div class="empty-state">${escapeHtml(
                  installableKnown
                    ? "導入待ちのサーバーはありません。"
                    : "Guard BOTの参加状態を確認できていないため、未導入とは判定していません。",
                )}</div>`,
          )}
          ${unconfirmedGuilds.length > 0
            ? renderGuildSection(
                "参加状態を確認できません",
                unconfirmedGuilds.length,
                unconfirmedGuilds.map((guild) => renderUnknownBotGuild(guild, "guard")).join(""),
                { hint: `${guardPresenceUnavailableMessage(presence.reason)}未導入とは限りません。`, tone: "warn" },
              )
            : ""}
        `}
      </div>
    </aside>
  `;
}

function renderGuardSelectableGuild(guild) {
  const active = activeGuardSelectedGuild()?.id === guild.id;
  const held = guildListHeldFor("guard", guild.id);
  return `
    <button class="guild-row ${active ? "guild-row--selected" : ""} ${held ? "guild-row--held" : ""}" type="button" data-guard-guild-id="${escapeAttribute(guild.id)}">
      ${renderGuardGuildIcon(guild)}
      <span class="guild-row__body">
        <span class="guild-row__name">${escapeHtml(guild.name)}</span>
        <span class="guild-row__meta">${escapeHtml(held ? "前回の確認結果で表示中 / 再確認が必要" : guardGuildMeta(guild))}</span>
      </span>
      ${held ? icon("alert", "最新の状態を確認できていません") : icon("shield", "Guard設定対象")}
    </button>
  `;
}

function renderGuardGuildIcon(guild) {
  if (guild.icon_url) {
    return `<img class="guild-row__icon" src="${escapeAttribute(guild.icon_url)}" alt="" />`;
  }
  return `<span class="guild-row__icon guild-row__icon--fallback">${escapeHtml((guild.name || "?").slice(0, 1))}</span>`;
}

function guardGuildMeta(guild) {
  return "BOT導入済み / 管理権限あり";
}

function renderGuardFeatureList() {
  const features = visibleGuardFeatures();
  return `
    <section class="settings-panel guard-feature-index" aria-label="Guard機能一覧">
      <div class="settings-panel__header">
        <div class="panel-heading">${icon("shield")}<h2>機能一覧</h2></div>
        <span class="feature-status feature-status--on">${features.length}件</span>
      </div>
      <div class="guard-feature-index__list">
        ${features.map((feature) => `
          <a class="guard-feature-index__item" href="#guard-${escapeAttribute(feature.id)}-settings">
            <span class="guard-feature-index__icon">${icon(feature.icon)}</span>
            <span>
              <strong>${escapeHtml(feature.label)}</strong>
              <small>${escapeHtml(feature.description)}</small>
            </span>
          </a>
        `).join("")}
      </div>
    </section>
  `;
}

function renderGuardStatusRail() {
  const status = state.guard.status;
  return `
    <aside class="guild-list guard-status-rail" aria-label="Guard status">
      <div class="guild-list__header">
        <div class="panel-heading">
          ${icon("shield")}<h2>Guard状態</h2>
        </div>
        <span class="feature-status ${status.online ? "feature-status--on" : ""}">${status.online ? "Online" : state.guard.source === "sample" ? "Sample" : "Offline"}</span>
      </div>
      <div class="guard-status-card">
        <img class="guard-status-card__icon" src="${GUARD_MASCOT_URL}" alt="" />
        <div>
          <strong>${escapeHtml(status.bot_name)}</strong>
          <span>${escapeHtml(guardSourceText())}</span>
        </div>
      </div>
      <div class="guard-rail-facts">
        ${renderHostFact("サーバー", formatCompactNumber(status.guild_count))}
        ${renderHostFact("メンバー", formatCompactNumber(status.member_count))}
        ${renderHostFact("Ping", status.latency_ms == null ? "未取得" : `${status.latency_ms}ms`)}
        ${renderHostFact("更新", formatTimeOnly(state.guard.loadedAt))}
      </div>
    </aside>
  `;
}

function renderGuardContent() {
  return renderGuardFeatureContent(activeGuardFeature());
}

function renderGuardOverview() {
  const status = state.guard.status;
  return `
    ${renderGuardApiNotice()}
    <section class="settings-panel guard-overview" aria-label="Guard概要">
      <div class="settings-panel__header">
        <div class="panel-heading">
          ${icon("shield")}<h2>${escapeHtml(status.bot_name)}</h2>
        </div>
        <span class="feature-status ${status.online ? "feature-status--on" : ""}">${status.online ? "監視中" : "待機"}</span>
      </div>
      <div class="host-metrics">
        ${renderMetricTile("参加サーバー", formatCompactNumber(status.guild_count), "監視対象", status.online)}
        ${renderMetricTile("監視メンバー", formatCompactNumber(status.member_count), "サーバー総計", status.online)}
        ${renderMetricTile("Discord Ping", status.latency_ms == null ? "未取得" : `${status.latency_ms}ms`, "Gateway", status.online)}
        ${renderMetricTile("稼働時間", formatDuration(status.uptime_seconds), formatDateTime(status.started_at), status.online)}
      </div>
      <div class="guard-panel-grid">
        <section class="feature-card">
          <div class="feature-card__header">
            <div class="panel-heading">${icon("bot")}<h2>プロセス</h2></div>
          </div>
          ${renderDetailList([
            ["ログイン", status.user?.name || "未取得"],
            ["プロセスID", status.process_id || "未取得"],
            ["最終Ready", formatDateTime(status.last_ready_at)],
            ["状態更新", formatDateTime(status.status_updated_at)],
          ])}
        </section>
        <section class="feature-card">
          <div class="feature-card__header">
            <div class="panel-heading">${icon("activity")}<h2>監査</h2></div>
          </div>
          ${renderDetailList([
            ["監査ログ", status.security_log_path],
            ["ログ機能", status.security_log_enabled ? "有効" : "無効"],
            ["通常コマンド", status.commands_enabled ? "有効" : "無効"],
            ["API Contract", state.guard.health?.api_contract_version || "未取得"],
          ])}
        </section>
      </div>
      <div class="guard-feature-list">
        ${GUARD_FEATURE_ROWS.map(([heading, text]) => `
          <article class="guard-feature-row">
            ${icon("shield")}
            <span><strong>${escapeHtml(heading)}</strong><small>${escapeHtml(text)}</small></span>
          </article>
        `).join("")}
      </div>
    </section>
  `;
}

function renderGuardApiNotice() {
  if (state.guard.source !== "api-error") {
    return "";
  }
  return `
    <section class="status-banner status-banner--error guard-api-notice">
      ${icon("alert")}<span>Guard APIに接続できませんでした: ${escapeHtml(state.guard.apiError ?? "unknown error")}</span>
    </section>
  `;
}

function renderGuardApiHint() {
  if (state.guard.source === "api") {
    return "";
  }
  const message =
    window.location.protocol === "https:" && !isLocalDashboardOrigin()
      ? "GitHub Pagesから認証設定を保存するには、HTTPSで公開されたGuard API URLを指定してください。"
      : "Guard API URLを接続すると認証設定を保存できます。";
  return `
    <div class="status-banner status-banner--info guard-api-hint">
      ${icon("info")}<span>${escapeHtml(message)}</span>
    </div>
  `;
}

function renderGuardServers() {
  const guilds = state.guard.status.guilds ?? [];
  if (!guilds.length) {
    return `
      ${renderGuardApiNotice()}
      <section class="settings-panel empty-state">
        ${icon("server")}
        <strong>参加サーバーはまだ取得されていません。</strong>
        <span>Guard APIの /status が更新されるとここに反映されます。</span>
      </section>
    `;
  }
  return `
    ${renderGuardApiNotice()}
    <section class="settings-panel">
      <div class="settings-panel__header">
        <div class="panel-heading">${icon("server")}<h2>参加サーバー</h2></div>
        <span class="feature-status feature-status--on">${guilds.length}件</span>
      </div>
      <div class="guard-server-list">
        ${guilds.map(renderGuardServerRow).join("")}
      </div>
    </section>
  `;
}

function renderGuardServerRow(guild) {
  const name = String(guild?.name ?? "Unknown Guild");
  return `
    <article class="guard-server-row">
      <span class="guild-row__icon guild-row__icon--fallback">${escapeHtml(name.slice(0, 1))}</span>
      <span>
        <strong>${escapeHtml(name)}</strong>
        <small>${formatCompactNumber(Number(guild?.member_count ?? 0))} members / joined ${formatDateTime(guild?.joined_at)}</small>
      </span>
      <code>${escapeHtml(guild?.id ?? "unknown")}</code>
    </article>
  `;
}

function renderGuardEvents() {
  const events = state.guard.events ?? [];
  if (state.guard.source === "api" && events.length === 0) {
    return `
      <section class="settings-panel empty-state">
        ${icon("activity")}
        <strong>監査ログはまだありません。</strong>
        <span>セキュリティイベントが記録されると /events から反映されます。</span>
      </section>
    `;
  }
  return `
    ${renderGuardApiNotice()}
    <section class="settings-panel">
      <div class="settings-panel__header">
        <div class="panel-heading">${icon("activity")}<h2>監査ログ</h2></div>
      </div>
      <div class="guard-event-list">
        ${events.map(renderGuardEventRow).join("")}
      </div>
    </section>
  `;
}

function renderGuardEventRow(event) {
  return `
    <article class="guard-event-row guard-event-row--${escapeAttribute(event.level ?? "info")}">
      <span class="guard-event-row__icon">${icon(event.level === "warning" ? "alert" : event.level === "success" ? "success" : "activity")}</span>
      <span>
        <strong>${escapeHtml(guardEventName(event.event_type))}</strong>
        <small>${escapeHtml(guardText(guardGuildName(event.guild)))} / ${escapeHtml(guardText(guardActorName(event.actor)))} / ${formatDateTime(event.timestamp)}</small>
      </span>
    </article>
  `;
}

function renderGuardVerification() {
  const form = state.guard.verificationForm;
  const selectedGuild = guardVerificationSelectedGuild();
  const dirty = isViewDirty("guardVerification");
  return `
    ${renderGuardApiNotice()}
    <section class="settings-panel guard-verification-panel" id="guard-verification-settings">
      <div class="settings-panel__header">
        <div class="panel-heading">${icon("lock")}<h2>認証設定</h2></div>
        <div class="settings-panel__header-actions">
          <span class="feature-status ${state.guard.source === "api" ? "feature-status--on" : ""}">${state.guard.source === "api" ? "設定可能" : "未接続"}</span>
          <button class="icon-button icon-button--primary save-button ${dirty ? "save-button--dirty" : ""}" type="button" data-action="save-guard-verification-settings" data-save-view="guardVerification" ${state.guard.verificationSaving ? "disabled" : ""}>
            ${icon("save")}<span>${state.guard.verificationSaving ? "保存中" : "変更を保存"}</span>
          </button>
        </div>
      </div>
      <div class="status-banner guard-privacy-note">
        ${icon("shield")}<span>認証ボタン、ログチャンネル、付与ロール、重複検知時の処置を設定します。同じブラウザーの保存情報を共有すると、別の人のアカウントも一致する場合があります。保存情報を消した場合や別のブラウザーでは検知できません。</span>
      </div>
      <form class="settings-grid guard-verification-form" data-guard-verification-form>
        <div class="field guard-selected-server">
          <span>選択中のサーバー</span>
          <strong>${escapeHtml(selectedGuild?.name ?? "サーバー一覧から選択してください")}</strong>
          <small>${escapeHtml(selectedGuild?.id ?? "未選択")}</small>
        </div>
        ${renderGuardVerificationChannelField("button_channel_id", "認証ボタン配置チャンネル", form.button_channel_id, selectedGuild)}
        ${renderGuardVerificationChannelField("log_channel_id", "ログチャンネル", form.log_channel_id, selectedGuild)}
        ${renderGuardVerificationRoleField(form.role_id, selectedGuild)}
        <label class="field">
          <span>同じブラウザーで複数アカウントを認証した時の処置</span>
          <select data-guard-verification-field="duplicate_action">
            ${GUARD_DUPLICATE_ACTIONS.map((action) => `<option value="${escapeAttribute(action.id)}" ${action.id === form.duplicate_action ? "selected" : ""}>${escapeHtml(action.label)}</option>`).join("")}
          </select>
        </label>
        <label class="toggle-row guard-verification-toggle">
          <input type="checkbox" data-guard-verification-field="button_channel_lock_enabled" ${form.button_channel_lock_enabled ? "checked" : ""} />
          <span>認証ボタン配置チャンネルを管理者以外送信不可にする</span>
        </label>
        <label class="toggle-row guard-verification-toggle">
          <input type="checkbox" data-guard-verification-field="restricted_guild_check_enabled" ${form.restricted_guild_check_enabled ? "checked" : ""} />
          <span>荒らしサーバー参加ユーザーを自動ではじく</span>
        </label>
        <label class="toggle-row guard-verification-toggle">
          <input type="checkbox" data-guard-verification-field="enabled" ${form.enabled ? "checked" : ""} />
          <span>認証機能を有効にする</span>
        </label>
      </form>
      ${state.guard.verificationOptionsError ? `<p class="guard-inline-hint">チャンネルとロール候補を読み込めませんでした: ${escapeHtml(state.guard.verificationOptionsError)}</p>` : ""}
    </section>
    ${window.DiscatUpgrades?.renderGuardVerificationReviewSection?.({ state, selectedGuild, icon, escapeHtml, escapeAttribute, formatDateTime }) ?? ""}
  `;
}

function renderGuardModerationEnforcement(guildId, dirty) {
  const row = state.guard.moderationSettings.find((item) => item.guild_id === guildId);
  const spam = row?.features?.spam;
  const security = state.guard.securitySettings.find((item) => item.guild_id === guildId);
  let status;
  if (!row) status = "未設定。自動削除は行いません。連続投稿検知を有効にし、処置を選んで保存してください。";
  else if (!spam?.enabled) status = "OFF。連続投稿検知による自動削除はありません。";
  else if (!guardSettingsReadable("security", guildId)) status = "処置未確認。総合セキュリティを再取得してください。";
  else if (isGuardSecurityDryRunActive(security)) status = `${formatDateTime(security.dry_run_until)} まで監視のみ（お試し中、削除なし）。`;
  else if (spam.action === "log") status = "監視のみ（ログ記録、削除なし）。";
  else status = "削除を伴う処置を設定済み。実行にはBotの権限と対象チャンネルの確認が必要です。";
  return `<div class="status-banner guard-privacy-note" role="status">${icon("shield")}<span>保存済みの連続投稿検知：${escapeHtml(status)}${dirty ? " 画面上の変更はまだ反映されていません。" : ""}</span></div>`;
}

function renderGuardModeration() {
  const form = normalizeGuardModerationForm(state.guard.moderationForm);
  const selectedGuild = guardModerationSelectedGuild();
  const dirty = isViewDirty("guardModeration");
  return `
    ${renderGuardApiNotice()}
    <section class="settings-panel guard-verification-panel guard-moderation-panel" id="guard-moderation-settings">
      <div class="settings-panel__header">
        <div class="panel-heading">${icon("shield")}<h2>荒らし対策</h2></div>
        <div class="settings-panel__header-actions">
          <span class="feature-status ${state.guard.source === "api" ? "feature-status--on" : ""}">${state.guard.source === "api" ? "設定可能" : "未接続"}</span>
          <button class="icon-button icon-button--ghost" type="button" data-action="apply-guard-moderation-recommended" ${state.guard.moderationSaving || !selectedGuild ? "disabled" : ""}>
            ${icon("shield")}<span>おすすめ保護を一括ON</span>
          </button>
          <button class="icon-button icon-button--primary save-button ${dirty ? "save-button--dirty" : ""}" type="button" data-action="save-guard-moderation-settings" data-save-view="guardModeration" ${state.guard.moderationSaving ? "disabled" : ""}>
            ${icon("save")}<span>${state.guard.moderationSaving ? "保存中" : "変更を保存"}</span>
          </button>
        </div>
      </div>
      ${renderGuardModerationEnforcement(selectedGuild?.id, dirty)}
      <div class="status-banner guard-privacy-note">
        ${icon("shield")}<span>はじめて設定する場合は、必要な検知を有効にして「ゆるめ」から試し、処罰内容を確認して保存してください。検知条件が書かれたカード自体を押すとペースを選べます。</span>
      </div>
      ${state.guard.moderationCatalog.member_actions_enabled ? "" : `<div class="status-banner guard-privacy-note">${icon("lock")}<span>安全設定により、連投メンション以外の自動キック／BANは無効です。連投メンション検知も、お試し中は警告ログのみです。</span></div>`}
      <form class="guard-moderation-form" data-guard-moderation-form>
        <div class="field guard-selected-server">
          <span>選択中のサーバー</span>
          <strong>${escapeHtml(selectedGuild?.name ?? "サーバー一覧から選択してください")}</strong>
          <small>${escapeHtml(selectedGuild?.id ?? "未選択")}</small>
        </div>
        <div class="guard-moderation-foundation-grid">
          <article class="feature-card guard-moderation-card guard-moderation-policy-card">
            <div class="feature-card__header">
              <div class="panel-heading">${icon("shield")}<h2>サーバー全体の権限制御</h2></div>
              <span class="feature-status ${form.external_apps_blocked ? "feature-status--on" : ""}">${form.external_apps_blocked ? "外部アプリ禁止中" : "外部アプリ許可"}</span>
            </div>
            <p class="guard-moderation-card__description">新しく作成されるチャンネルを含め、サーバー全体のDiscord権限をGuardが自動同期します。</p>
            <div class="settings-grid guard-moderation-card__fields">
              <label class="toggle-row guard-verification-toggle">
                <input type="checkbox" data-guard-moderation-global-field="external_apps_blocked" ${form.external_apps_blocked ? "checked" : ""} />
                <span><strong>外部アプリを禁止する</strong><small>すべてのチャンネルへ同じ権限を適用します。</small></span>
              </label>
              <div class="field">
                <span>認証済みユーザーの投票権限</span>
                <small>認証設定が有効な場合、認証済みロールを持つユーザーだけが投票を作成できます。</small>
              </div>
            </div>
          </article>
          <article class="feature-card guard-moderation-card guard-moderation-trust-card">
            <div class="feature-card__header">
              <div class="panel-heading">${icon("lock")}<h2>サーバー共通の信頼リスト</h2></div>
              <span class="feature-status ${GUARD_MODERATION_TRUST_FIELDS.reduce((sum, field) => sum + (form[field.id]?.length ?? 0), 0) > 0 ? "feature-status--on" : ""}">
                ${GUARD_MODERATION_TRUST_FIELDS.reduce((sum, field) => sum + (form[field.id]?.length ?? 0), 0)}件登録
              </span>
            </div>
            <p class="guard-moderation-card__description">ここに追加したIDは、すべての荒らし検知から除外されます。普段使う連携BotやWebhookだけを登録してください。</p>
            <details class="cute-advanced-fold" data-fold-key="guard-moderation-trust">
              <summary>${icon("sliders")}<span>除外するユーザー・ロール・Bot IDを管理する</span>${icon("chevronDown")}</summary>
              <div class="settings-grid guard-moderation-card__fields cute-advanced-fold__body">
                ${GUARD_MODERATION_TRUST_FIELDS.map((field) => renderGuardModerationIdListField("guild", field, form[field.id])).join("")}
              </div>
            </details>
          </article>
        </div>
        <div class="guard-moderation-grid">
          ${guardModerationFeatureDefinitions().map((feature) => renderGuardModerationFeatureCard(feature, form.features[feature.id], selectedGuild)).join("")}
        </div>
      </form>
      ${state.guard.verificationOptionsError ? `<p class="guard-inline-hint">チャンネル候補を読み込めませんでした: ${escapeHtml(state.guard.verificationOptionsError)}</p>` : ""}
    </section>
  `;
}

function renderGuardModerationFeatureCard(feature, settings, guild) {
  const normalized = normalizeGuardModerationFeatureSettings(feature.id, settings);
  const isPaceFeature = GUARD_MODERATION_PACE_FEATURE_IDS.has(feature.id);
  const isTextFilterFeature = GUARD_MODERATION_TEXT_FILTER_FEATURE_IDS.has(feature.id);
  const isNgWordFeature = GUARD_MODERATION_NG_WORD_FEATURE_IDS.has(feature.id);
  const statusText = !normalized.enabled
    ? "無効"
    : isTextFilterFeature
      ? normalized.target_channel_ids.length
        ? `除外 ${normalized.target_channel_ids.length}`
        : "除外なし"
      : isNgWordFeature
        ? `NG ${normalized.ng_words.length}`
      : "有効";
  const featureIcon = feature.id === "other_links"
    ? "link"
    : feature.id === "spam" || feature.id === "mention_spam"
      ? "message"
      : "shield";
  return `
    <article class="feature-card guard-moderation-card">
      <div class="feature-card__header">
        <div class="panel-heading">${icon(featureIcon)}<h2>${escapeHtml(feature.label)}</h2></div>
        <span class="feature-status ${normalized.enabled ? "feature-status--on" : ""}">${escapeHtml(statusText)}</span>
      </div>
      <p class="guard-moderation-card__description">${escapeHtml(feature.description)}</p>
      <div class="settings-grid guard-moderation-card__fields">
        <label class="toggle-row guard-verification-toggle">
          <input type="checkbox" data-guard-moderation-feature="${escapeAttribute(feature.id)}" data-guard-moderation-field="enabled" ${normalized.enabled ? "checked" : ""} />
          <span><strong>この検知を有効にする</strong><small>オフの間は検知も処罰も行いません。</small></span>
        </label>
        <div class="guard-card-details settings-grid">
          <label class="field">
            <span>処罰内容</span>
            <select data-guard-moderation-feature="${escapeAttribute(feature.id)}" data-guard-moderation-field="action">
              ${guardModerationActionsForFeature(feature.id).map((action) => `<option value="${escapeAttribute(action.id)}" ${action.id === normalized.action ? "selected" : ""}>${escapeHtml(action.label)}</option>`).join("")}
            </select>
          </label>
          ${isPaceFeature
            ? renderGuardModerationRuleSelector(feature.id, normalized.level)
            : !isNgWordFeature ? `<label class="field">
            <span>検知感度</span>
            <select data-guard-moderation-feature="${escapeAttribute(feature.id)}" data-guard-moderation-field="level">
              ${state.guard.moderationCatalog.levels.map((level) => `<option value="${escapeAttribute(level.id)}" ${level.id === normalized.level ? "selected" : ""}>${escapeHtml(level.label)}${level.description ? ` — ${escapeHtml(level.description)}` : ""}</option>`).join("")}
            </select>
            <small>誤検知が気になる場合は「ゆるめ」から始めてください。</small>
          </label>` : `<div class="field"><span>検知方式</span><small>登録した語句との一致で判定するため、感度の選択はありません。</small></div>`}
          ${renderGuardModerationTargetChannelsFieldAdditive(feature.id, normalized.ignored_channel_ids, guild)}
          <details class="guard-moderation-advanced">
            <summary>この検知だけの信頼リスト</summary>
            <p>サーバー共通リストに加え、この検知だけ除外したいIDを追加します。</p>
            ${GUARD_MODERATION_TRUST_FIELDS.map((field) => renderGuardModerationIdListField(feature.id, field, normalized[field.id])).join("")}
          </details>
          ${isNgWordFeature ? renderGuardModerationNgWordsField(feature.id, normalized.ng_words) : ""}
        </div>
      </div>
    </article>
  `;
}

function renderGuardModerationNgWordsField(featureId, words) {
  const normalizedWords = normalizeGuardModerationWords(words);
  return `
    <div class="field guard-moderation-channel-field">
      <span>NGワード</span>
      <div class="guard-moderation-add-list auto-rules">
        <div class="auto-rules__header">
          <input type="text" data-guard-moderation-ng-word-input="${escapeAttribute(featureId)}" placeholder="追加するNGワード" />
          <button class="icon-button icon-button--ghost" type="button" data-action="add-guard-moderation-ng-word" data-guard-moderation-feature="${escapeAttribute(featureId)}">
            ${icon("plus")}<span>追加</span>
          </button>
        </div>
      </div>
      <div class="guard-moderation-channel-list" role="list">
        ${normalizedWords.length
          ? normalizedWords.map((word) => `
            <button class="guard-moderation-channel-chip" type="button" data-action="remove-guard-moderation-ng-word" data-guard-moderation-feature="${escapeAttribute(featureId)}" data-ng-word="${escapeAttribute(word)}" title="NGワードから外す">
              <span>${escapeHtml(word)}</span>${icon("trash")}
            </button>
          `).join("")
          : `<span class="guard-moderation-channel-empty">まだ追加されていません</span>`}
      </div>
      <small>追加した語句を含むメッセージを検知します。複数まとめて追加する場合は改行またはカンマで区切れます。</small>
    </div>
  `;
}

function renderGuardModerationTargetChannelsField(featureId, selectedValues, guild) {
  const channels = guild?.text_channels ?? [];
  const label = "検知しないチャンネル";
  const selectedIds = new Set(normalizeGuardModerationChannelIds(selectedValues));
  if (!channels.length) {
    const optionText = selectedIds.size ? `保存済み: ${[...selectedIds].join(", ")}` : "Guard APIに接続すると選択できます";
    return `
      <label class="field guard-moderation-channel-field">
        <span>${escapeHtml(label)}</span>
        <select class="persistent-option-list" size="3" data-guard-moderation-feature="${escapeAttribute(featureId)}" data-guard-moderation-field="target_channel_ids" multiple disabled>
          <option value="">${escapeHtml(optionText)}</option>
        </select>
        <small>追加したチャンネルでは、この機能の検知を行いません。</small>
      </label>
    `;
  }
  return `
    <label class="field guard-moderation-channel-field">
      <span>${escapeHtml(label)}</span>
      <select class="persistent-option-list" data-guard-moderation-feature="${escapeAttribute(featureId)}" data-guard-moderation-field="target_channel_ids" multiple size="${Math.min(Math.max(channels.length, 3), 8)}">
        ${channels.map((channel) => `<option value="${escapeAttribute(channel.id)}" ${selectedIds.has(channel.id) ? "selected" : ""}>#${escapeHtml(channel.name)}</option>`).join("")}
      </select>
      <small>追加したチャンネルでは、この機能の検知を行いません。</small>
    </label>
  `;
}

function renderGuardModerationTargetChannelsFieldAdditive(featureId, selectedValues, guild) {
  const channels = guild?.text_channels ?? [];
  const label = "検知しないチャンネル";
  const selectedIds = new Set(normalizeGuardModerationChannelIds(selectedValues));
  if (!channels.length) {
    const optionText = selectedIds.size ? `保存済み: ${[...selectedIds].join(", ")}` : "Guard APIに接続すると選択できます";
    return `
      <label class="field guard-moderation-channel-field">
        <span>${escapeHtml(label)}</span>
        <select class="persistent-option-list" size="3" data-guard-moderation-feature="${escapeAttribute(featureId)}" data-guard-moderation-field="target_channel_ids_add" disabled>
          <option value="">${escapeHtml(optionText)}</option>
        </select>
        <small>追加したチャンネルでは、この機能の検知を行いません。</small>
      </label>
    `;
  }

  const availableChannels = channels.filter((channel) => !selectedIds.has(String(channel.id)));
  const selectedRows = [...selectedIds].map((channelId) => {
    const channel = channels.find((item) => String(item.id) === channelId);
    return {
      id: channelId,
      label: channel ? `#${channel.name}` : channelId,
    };
  });

  return `
    <label class="field guard-moderation-channel-field">
      <span>${escapeHtml(label)}</span>
      <select ${renderPersistentOptionListAttributes(availableChannels)} data-guard-moderation-feature="${escapeAttribute(featureId)}" data-guard-moderation-field="target_channel_ids_add" ${availableChannels.length ? "" : "disabled"}>
        <option value="">${availableChannels.length ? "追加するチャンネルを選択" : "追加できるチャンネルはありません"}</option>
        ${availableChannels.map((channel) => `<option value="${escapeAttribute(channel.id)}">#${escapeHtml(channel.name)}</option>`).join("")}
      </select>
      <div class="guard-moderation-channel-list" role="list">
        ${selectedRows.length
          ? selectedRows.map((channel) => `
            <button class="guard-moderation-channel-chip" type="button" data-action="remove-guard-moderation-channel" data-guard-moderation-feature="${escapeAttribute(featureId)}" data-channel-id="${escapeAttribute(channel.id)}" title="除外から外す">
              <span>${escapeHtml(channel.label)}</span>${icon("trash")}
            </button>
          `).join("")
          : `<span class="guard-moderation-channel-empty">まだ追加されていません</span>`}
      </div>
      <small>追加したチャンネルでは、この機能の検知を行いません。チャンネルは選ぶたびに追加されます。</small>
    </label>
  `;
}

function renderGuardRiskActionField(field, label, value, description) {
  return `
    <label class="field">
      <span>${escapeHtml(label)}</span>
      <select data-guard-risk-field="${escapeAttribute(field)}">
        ${state.guard.riskActions.map((action) => `<option value="${escapeAttribute(action.id)}" ${action.id === value ? "selected" : ""}>${escapeHtml(action.label)}</option>`).join("")}
      </select>
      <small>${escapeHtml(description)}</small>
    </label>
  `;
}

function renderGuardRisk() {
  const form = normalizeGuardRiskForm(state.guard.riskForm);
  const selectedGuild = guardRiskSelectedGuild();
  const dirty = isViewDirty("guardRisk");
  const enabled = form.enabled;
  return `
    ${renderGuardApiNotice()}
    <section class="settings-panel guard-verification-panel" id="guard-risk-settings">
      <div class="settings-panel__header">
        <div class="panel-heading">${icon("alert")}<h2>危険度判断</h2></div>
        <div class="settings-panel__header-actions">
          <span class="feature-status ${state.guard.source === "api" ? "feature-status--on" : ""}">${state.guard.source === "api" ? "設定可能" : "未接続"}</span>
          <button class="icon-button icon-button--primary save-button ${dirty ? "save-button--dirty" : ""}" type="button" data-action="save-guard-risk-settings" data-save-view="guardRisk" ${state.guard.riskSaving ? "disabled" : ""}>
            ${icon("save")}<span>${state.guard.riskSaving ? "保存中" : "変更を保存"}</span>
          </button>
        </div>
      </div>
      <div class="status-banner guard-privacy-note">
        ${icon("shield")}<span>アカウント年齢、アイコン・表示名、ユーザー名の生成パターン、招待リンクの参加増加、招待元、Guardが観測した他サーバーの処分歴を組み合わせて0〜100%で判定します。DiscordのBot APIから取得できない自己紹介は判定対象外で、未観測の情報は推測しません。</span>
      </div>
      ${state.guard.riskMemberActionsEnabled ? "" : `<div class="status-banner guard-privacy-note">${icon("lock")}<span>安全設定により、アカウント年齢などの危険度推測だけでユーザーをキック／BANする処置は無効です。管理者通知とログで確認してください。</span></div>`}
      ${selectedGuild ? `<p class="guard-inline-hint">対象サーバー: <strong>${escapeHtml(selectedGuild.name)}</strong></p>` : `<p class="guard-inline-hint">サーバー一覧から設定対象を選択してください。</p>`}
      <form class="guard-moderation-form" data-guard-risk-form>
        <label class="toggle-row guard-verification-toggle">
          <input type="checkbox" data-guard-risk-field="enabled" ${enabled ? "checked" : ""} />
          <span><strong>危険度判断を有効にする</strong><small>無効時は参加者への自動処置・管理者DMを行いません。</small></span>
        </label>
        <div class="settings-grid guard-moderation-grid">
          ${renderGuardRiskActionField("low_action", "低危険度（0〜39%）", form.low_action, "初期値は何もしません。")}
          ${renderGuardRiskActionField("medium_action", "中危険度（40〜59%）", form.medium_action, "通常の注意対象です。")}
          ${renderGuardRiskActionField("high_action", "高危険度（60〜79%）", form.high_action, "招待元が新しい場合などを含みます。")}
          ${renderGuardRiskActionField("critical_action", "最高危険度（80〜100%）", form.critical_action, "特に危険度が高い参加者への処置です。")}
        </div>
        <label class="toggle-row guard-verification-toggle">
          <input type="checkbox" data-guard-risk-field="notify_admins_enabled" ${form.notify_admins_enabled ? "checked" : ""} ${enabled ? "" : "disabled"} />
          <span><strong>高危険度を管理者へDM通知</strong><small>指定した危険度以上の参加者を、サーバー管理者全員へ通知します。</small></span>
        </label>
        <label class="field">
          <span>管理者DMの通知しきい値（%）</span>
          <input type="number" min="0" max="100" step="1" value="${escapeAttribute(form.notify_threshold)}" data-guard-risk-field="notify_threshold" ${enabled && form.notify_admins_enabled ? "" : "disabled"} />
          <small>初期値は80%。80%以上を通知したい場合は80のままにしてください。</small>
        </label>
        <div class="settings-panel__header guard-risk-safety-note">
          <div class="panel-heading">${icon("shield")}<h3>安全設定</h3></div>
          <span>自動キック/BANは初期状態では選択されません。</span>
        </div>
      </form>
    </section>
  `;
}

function renderGuardLogging() {
  const form = normalizeGuardLoggingForm(state.guard.loggingForm);
  const selectedGuild = guardLoggingSelectedGuild();
  const dirty = isViewDirty("guardLogging");
  const healthRows = selectedGuild
    ? state.guard.loggingHealth.filter((row) => row.guild_id === selectedGuild.id)
    : [];
  const healthByChannel = new Map(healthRows.map((row) => [row.channel_id, row]));
  return `
    ${renderGuardApiNotice()}
    <section class="settings-panel guard-verification-panel guard-logging-panel" id="guard-logging-settings">
      <div class="settings-panel__header">
        <div class="panel-heading">${icon("activity")}<h2>ログ機能</h2></div>
        <div class="settings-panel__header-actions">
          <span class="feature-status ${state.guard.source === "api" ? "feature-status--on" : ""}">${state.guard.source === "api" ? "設定可能" : "未接続"}</span>
          <button class="icon-button icon-button--primary save-button ${dirty ? "save-button--dirty" : ""}" type="button" data-action="save-guard-logging-settings" data-save-view="guardLogging" ${state.guard.loggingSaving ? "disabled" : ""}>
            ${icon("save")}<span>${state.guard.loggingSaving ? "保存中" : "変更を保存"}</span>
          </button>
        </div>
      </div>
      <div class="status-banner guard-privacy-note">
        ${icon("activity")}<span>参加、BAN、招待、ロール、チャンネル、VC入退室・移動・状態変更、メッセージなどのログ送信先をイベントごとに設定します。</span>
      </div>
      ${renderGuardLoggingHealth(selectedGuild, healthRows)}
      <form class="guard-moderation-form guard-logging-form" data-guard-logging-form>
        <div class="field guard-selected-server">
          <span>選択中のサーバー</span>
          <strong>${escapeHtml(selectedGuild?.name ?? "サーバー一覧から選択してください")}</strong>
          <small>${escapeHtml(selectedGuild?.id ?? "未選択")}</small>
        </div>
        <div class="guard-moderation-grid guard-logging-grid">
          ${GUARD_LOGGING_EVENTS.map((event) => renderGuardLoggingEventCard(event, form.events[event.id], selectedGuild, healthByChannel)).join("")}
        </div>
      </form>
      ${state.guard.verificationOptionsError ? `<p class="guard-inline-hint">チャンネル候補を読み込めませんでした: ${escapeHtml(state.guard.verificationOptionsError)}</p>` : ""}
    </section>
  `;
}

function renderGuardLoggingEventCard(event, settings, guild, healthByChannel = new Map()) {
  const normalized = normalizeGuardLoggingEventSettings(event.id, settings);
  const configured = Boolean(normalized.enabled && normalized.channel_id);
  const unhealthy = configured ? healthByChannel.get(normalized.channel_id) : null;
  const statusText = unhealthy
    ? guardLoggingHealthShortStatus(unhealthy)
    : configured ? "有効" : normalized.enabled ? "送信先未設定" : normalized.channel_id ? "OFF（送信先あり）" : "無効";
  const statusClass = unhealthy ? "feature-status--warning" : configured ? "feature-status--on" : "";
  return `
    <article class="feature-card guard-moderation-card guard-logging-card">
      <div class="feature-card__header">
        <div class="panel-heading">${icon(event.icon)}<h2>${escapeHtml(event.label)}</h2></div>
        <span class="feature-status ${statusClass}">${statusText}</span>
      </div>
      <p class="guard-moderation-card__description">${escapeHtml(event.description)}</p>
      <div class="settings-grid guard-moderation-card__fields guard-logging-card__fields">
        <label class="toggle-row guard-verification-toggle">
          <input type="checkbox" data-guard-logging-event="${escapeAttribute(event.id)}" data-guard-logging-field="enabled" ${normalized.enabled ? "checked" : ""} />
          <span>このログを有効にする</span>
        </label>
        <div class="guard-card-details">
          ${renderGuardLoggingChannelField(event.id, normalized.channel_id, guild)}
        </div>
      </div>
    </article>
  `;
}

function normalizeGuardLoggingHealth(rows) {
  if (!Array.isArray(rows)) return [];
  const stringList = (value) => (Array.isArray(value) ? value.map((item) => String(item ?? "")).filter(Boolean) : []);
  return rows
    .filter(isObject)
    .map((row) => ({
      guild_id: String(row.guild_id ?? ""),
      channel_id: String(row.channel_id ?? ""),
      channel_name: typeof row.channel_name === "string" ? row.channel_name : "",
      status: String(row.status ?? ""),
      missing_permission_labels: stringList(row.missing_permission_labels),
      event_labels: stringList(row.event_labels),
      skipped_count: Math.max(0, Number(row.skipped_count) || 0),
      first_failed_at: typeof row.first_failed_at === "string" ? row.first_failed_at : "",
      paused_until: typeof row.paused_until === "string" ? row.paused_until : "",
    }))
    .filter((row) => row.guild_id && row.channel_id);
}

function guardLoggingHealthShortStatus(row) {
  if (row.status === "missing_permissions") {
    return row.missing_permission_labels.length === 1 && row.missing_permission_labels[0] === "ファイルを添付"
      ? "添付ファイル送信不可"
      : "送信停止中（権限不足）";
  }
  if (row.status === "channel_missing") return "送信先が見つかりません";
  return "送信停止中";
}

function guardLoggingHealthReason(row) {
  if (row.status === "missing_permissions") {
    return `Guardに次の権限がありません: ${row.missing_permission_labels.join("、") || "不明"}。チャンネルの「権限」でGuard（またはGuardのロール）に許可してください。`;
  }
  if (row.status === "channel_missing") {
    return "チャンネルが削除されたか、Guardから見えません。下の設定で送信先を選び直してください。";
  }
  return "Discordが送信を拒否し続けたため、30分ごとに再試行しています。チャンネルの権限設定を確認してください。";
}

function renderGuardLoggingHealth(guild, rows) {
  if (!guild || !rows.length) return "";
  const channels = guild.text_channels ?? [];
  const channelLabel = (row) => {
    const found = channels.find((channel) => String(channel.id) === row.channel_id);
    return found?.name || row.channel_name || row.channel_id;
  };
  const since = (row) => {
    const parsed = row.first_failed_at ? new Date(row.first_failed_at) : null;
    return parsed && !Number.isNaN(parsed.getTime())
      ? `${parsed.toLocaleString("ja-JP", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })}から`
      : "";
  };
  return `
    <article class="status-banner status-banner--warning guard-logging-health" role="alert">
      <span class="status-banner__icon">${icon("alert")}</span>
      <span class="status-banner__copy">
        <strong>ログを送れていないチャンネルがあります（${rows.length}件）</strong>
        <span>直すとGuardが自動で送信を再開します（最大15分ほど）。</span>
        <ul class="guard-logging-health__list">
          ${rows
            .map(
              (row) => `
                <li>
                  <strong>#${escapeHtml(channelLabel(row))}</strong>
                  <span>${escapeHtml(guardLoggingHealthReason(row))}</span>
                  <small>${escapeHtml(
                    [
                      row.event_labels.length ? `止まっているログ: ${row.event_labels.join("、")}` : "",
                      row.skipped_count ? `未送信 ${row.skipped_count.toLocaleString("ja-JP")}件` : "",
                      since(row),
                    ]
                      .filter(Boolean)
                      .join(" ・ "),
                  )}</small>
                </li>
              `,
            )
            .join("")}
        </ul>
      </span>
    </article>
  `;
}

async function refreshGuardLoggingHealth(guardSession) {
  try {
    const payload = await guardFetchJson(guardApiUrl("/logging/settings"));
    if (!guardSessionIsCurrent(guardSession)) return;
    state.guard.loggingHealth = normalizeGuardLoggingHealth(payload?.health);
    render();
  } catch {
    // Health is advisory; the next full load refreshes it.
  }
}

function renderGuardLoggingChannelField(eventId, selectedValue, guild) {
  const channels = guild?.text_channels ?? [];
  if (!channels.length) {
    const optionText = selectedValue ? `保存済み: ${selectedValue}` : "Guard APIに接続すると選択できます";
    return `
      <label class="field">
        <span>ログ送信先チャンネル</span>
        <select class="persistent-option-list" size="3" data-guard-logging-event="${escapeAttribute(eventId)}" data-guard-logging-field="channel_id" disabled>
          <option value="${escapeAttribute(selectedValue)}">${escapeHtml(optionText)}</option>
        </select>
      </label>
    `;
  }
  return `
    <label class="field">
      <span>ログ送信先チャンネル</span>
      <select ${renderPersistentOptionListAttributes(channels)} data-guard-logging-event="${escapeAttribute(eventId)}" data-guard-logging-field="channel_id">
        <option value="">未設定</option>
        ${channels.map((channel) => `<option value="${escapeAttribute(channel.id)}" ${channel.id === selectedValue ? "selected" : ""}>#${escapeHtml(channel.name)}${channel.can_send_messages ? "" : "（送信権限なし）"}</option>`).join("")}
      </select>
    </label>
  `;
}

function renderGuardVerificationGuildField(guilds, selectedGuildId) {
  if (!guilds.length) {
    return `
      <label class="field">
        <span>サーバーID</span>
        <input type="text" data-guard-verification-field="guild_id" value="${escapeAttribute(selectedGuildId)}" placeholder="Discord Guild ID" />
      </label>
    `;
  }
  return `
    <label class="field">
      <span>サーバー</span>
      <select data-guard-verification-field="guild_id">
        ${guilds.map((guild) => `<option value="${escapeAttribute(guild.id)}" ${guild.id === selectedGuildId ? "selected" : ""}>${escapeHtml(guild.name)} (${escapeHtml(guild.id)})</option>`).join("")}
      </select>
    </label>
  `;
}

function renderGuardVerificationChannelField(field, label, selectedValue, guild) {
  const channels = guild?.text_channels ?? [];
  if (!channels.length) {
    const optionText = selectedValue ? `保存済み: ${selectedValue}` : "Guard APIに接続すると選択できます";
    return `
      <label class="field">
        <span>${escapeHtml(label)}</span>
        <select class="persistent-option-list" size="3" data-guard-verification-field="${escapeAttribute(field)}" disabled>
          <option value="${escapeAttribute(selectedValue)}">${escapeHtml(optionText)}</option>
        </select>
      </label>
    `;
  }
  return `
    <label class="field">
      <span>${escapeHtml(label)}</span>
      <select ${renderPersistentOptionListAttributes(channels)} data-guard-verification-field="${escapeAttribute(field)}">
        <option value="">未設定</option>
        ${channels.map((channel) => `<option value="${escapeAttribute(channel.id)}" ${channel.id === selectedValue ? "selected" : ""}>#${escapeHtml(channel.name)}${channel.can_send_messages ? "" : "（送信権限なし）"}</option>`).join("")}
      </select>
    </label>
  `;
}

function renderGuardVerificationRoleField(selectedValue, guild) {
  const roles = guild?.roles ?? [];
  if (!roles.length) {
    const optionText = selectedValue ? `保存済み: ${selectedValue}` : "Guard APIに接続すると選択できます";
    return `
      <label class="field">
        <span>認証後に付与するロール</span>
        <select data-guard-verification-field="role_id" disabled>
          <option value="${escapeAttribute(selectedValue)}">${escapeHtml(optionText)}</option>
        </select>
      </label>
    `;
  }
  return `
    <label class="field">
      <span>認証後に付与するロール</span>
      <select data-guard-verification-field="role_id">
        <option value="">未設定</option>
        ${roles.map((role) => `<option value="${escapeAttribute(role.id)}" ${role.id === selectedValue ? "selected" : ""}>@${escapeHtml(role.name)}${role.managed ? "（管理ロール）" : role.can_assign ? "" : "（付与不可）"}</option>`).join("")}
      </select>
    </label>
  `;
}

function renderGuardVerificationServerSettings(guilds) {
  const rows = guilds.map((guild) => {
    const settings = state.guard.verificationSettings.find((item) => item.guild_id === guild.id);
    const active = state.guard.verificationForm.guild_id === guild.id;
    const configured = Boolean(settings?.button_channel_id && settings?.log_channel_id && settings?.role_id);
    const statusText = configured ? (settings.enabled ? "有効" : "無効") : "未設定";
    return `
      <article class="guard-server-row ${active ? "guard-server-row--active" : ""}">
        <span class="guild-row__icon guild-row__icon--fallback">${escapeHtml(guild.name.slice(0, 1))}</span>
        <span>
          <strong>${escapeHtml(guild.name)}</strong>
          <small>${escapeHtml(statusText)} / ボタン ${escapeHtml(channelNameForGuard(guild, settings?.button_channel_id))} / ログ ${escapeHtml(channelNameForGuard(guild, settings?.log_channel_id))} / ロール ${escapeHtml(roleNameForGuard(guild, settings?.role_id))}</small>
        </span>
        <button class="icon-button icon-button--ghost" type="button" data-action="guard-edit-verification-guild" data-guard-guild-id="${escapeAttribute(guild.id)}">
          ${icon("settings")}<span>${active ? "編集中" : "編集"}</span>
        </button>
      </article>
    `;
  });
  return `
    <div class="guard-server-list guard-verification-server-list">
      ${rows.length ? rows.join("") : renderGuardVerificationEmpty("Guard APIに接続すると、サーバーごとに認証設定を編集できます。")}
    </div>
  `;
}

function channelNameForGuard(guild, channelId) {
  if (!channelId) {
    return "未設定";
  }
  const channel = (guild?.text_channels ?? []).find((item) => item.id === channelId);
  return channel ? `#${channel.name}` : String(channelId);
}

function roleNameForGuard(guild, roleId) {
  if (!roleId) {
    return "未設定";
  }
  const role = (guild?.roles ?? []).find((item) => item.id === roleId);
  return role ? `@${role.name}` : String(roleId);
}

function renderGuardVerificationEmpty(message) {
  return `
    <div class="guard-verification-empty">
      ${icon("info")}<span>${escapeHtml(message)}</span>
    </div>
  `;
}

function guardLiveGuilds() {
  const map = new Map();
  (state.guard.verificationOptions?.guilds ?? []).forEach((guild) => {
    map.set(guild.id, guild);
  });
  (state.guard.status.guilds ?? []).forEach((guild) => {
    const id = String(guild?.id ?? "");
    if (!id) {
      return;
    }
    const current = map.get(id);
    const statusGuild = {
      id,
      name: String(guild?.name ?? id),
      icon_url: normalizeNullableString(guild?.icon_url),
      member_count: Number(guild?.member_count ?? 0),
      text_channels: [],
      roles: [],
    };
    if (current) {
      map.set(id, {
        ...statusGuild,
        ...current,
        icon_url: current.icon_url || statusGuild.icon_url,
        member_count: current.member_count || statusGuild.member_count,
      });
    } else {
      map.set(id, statusGuild);
    }
  });
  return [...map.values()];
}

function guardVerificationGuilds() {
  const map = new Map(guardLiveGuilds().map((guild) => [guild.id, guild]));
  state.guard.verificationSettings.forEach((settings) => {
    if (settings.guild_id && !map.has(settings.guild_id)) {
      map.set(settings.guild_id, { id: settings.guild_id, name: settings.guild_id, icon_url: null, member_count: 0, text_channels: [], roles: [] });
    }
  });
  return [...map.values()];
}

function guardVerificationSelectedGuild() {
  return guardConfigurableGuilds().find((guild) => guild.id === state.guard.verificationForm.guild_id) ?? null;
}

function guardInvitationSelectedGuild() {
  return guardConfigurableGuilds().find((guild) => guild.id === state.guard.invitationForm.guild_id) ?? null;
}

function guardOperatorNoticesSelectedGuild() {
  return guardConfigurableGuilds().find((guild) => guild.id === state.guard.operatorNoticesForm.guild_id) ?? null;
}

function guardModerationSelectedGuild() {
  return guardConfigurableGuilds().find((guild) => guild.id === state.guard.moderationForm.guild_id) ?? null;
}

function guardLoggingSelectedGuild() {
  return guardConfigurableGuilds().find((guild) => guild.id === state.guard.loggingForm.guild_id) ?? null;
}

function guardRiskSelectedGuild() {
  return guardConfigurableGuilds().find((guild) => guild.id === state.guard.riskForm.guild_id) ?? null;
}

function guardBotCheckSelectedGuild() {
  return guardConfigurableGuilds().find((guild) => guild.id === state.guard.botCheckForm.guild_id) ?? null;
}

function guardSecuritySelectedGuild() {
  return guardConfigurableGuilds().find((guild) => guild.id === state.guard.securityForm.guild_id) ?? null;
}

function activeGuardSelectedGuild() {
  const featureId = activeGuardFeature().id;
  if (featureId === "audit-log") {
    return selectedAuditGuild("guard");
  }
  if (featureId === "abuse-registry") {
    return null;
  }
  if (featureId === "invitation") {
    return guardInvitationSelectedGuild();
  }
  if (featureId === "bot-check") {
    return guardBotCheckSelectedGuild();
  }
  if (featureId === "security") {
    return guardSecuritySelectedGuild();
  }
  if (featureId === "operator-notices") {
    return guardOperatorNoticesSelectedGuild();
  }
  if (featureId === "moderation") {
    return guardModerationSelectedGuild();
  }
  if (featureId === "logging") {
    return guardLoggingSelectedGuild();
  }
  if (featureId === "risk") {
    return guardRiskSelectedGuild();
  }
  return guardVerificationSelectedGuild();
}

function guardConfigurableGuilds() {
  if (!state.user || !getAuthToken()) {
    return [];
  }
  const guardGuildsById = new Map(guardLiveGuilds().map((guild) => [guild.id, guild]));
  return state.guilds
    .filter((guild) => guild.can_manage && guardGuildsById.has(String(guild?.id ?? "")))
    .map((guild) => mergeGuardGuild(guild, guardGuildsById.get(String(guild?.id ?? ""))));
}

// Guard BOTの参加状態を「未導入」と言い切れるのは、Guard APIから完全なサーバー一覧を取得できたときだけ。
// 通信失敗・読み込み中・BOT未接続・不完全な応答では、一覧に無いサーバーを「確認できません」として扱う。
function guardPresenceAvailability() {
  if (!state.user || !getAuthToken()) {
    return { complete: false, reason: "auth" };
  }
  if (!state.guard.apiBase) {
    return { complete: false, reason: "not-configured" };
  }
  if (state.guard.source === "api-error") {
    return { complete: false, reason: "api-error" };
  }
  if (state.guard.source !== "api" || !state.guard.hasLoadedApiSettings) {
    return { complete: false, reason: state.guard.loading || state.guard.inFlight ? "loading" : "unavailable" };
  }
  const options = state.guard.verificationOptions;
  if (state.guard.verificationOptionsError || !options) {
    return { complete: false, reason: "options-error" };
  }
  if (!options.guilds_complete) {
    return { complete: false, reason: "options-incomplete" };
  }
  if (!options.bot_connected) {
    return { complete: false, reason: "bot-disconnected" };
  }
  return { complete: true, reason: null };
}

function guardPresenceUnavailableMessage(reason) {
  return {
    "not-configured": "Guard APIの接続先が未設定のため、Guard BOTの参加状態を確認できません。",
    "api-error": "Guard APIに接続できないため、Guard BOTの参加状態を確認できません。",
    loading: "Guard BOTの参加状態を読み込み中です。",
    "options-error": "Guardからサーバー情報を取得できなかったため、一部のサーバーの参加状態を確認できません。",
    "options-incomplete": "Guardから受け取ったサーバー情報が不完全なため、一部のサーバーの参加状態を確認できません。",
    "bot-disconnected": "Guard BOTがDiscordに接続していないため、参加状態を確認できません。",
  }[reason] ?? "Guard BOTの参加状態をまだ確認できていません。";
}

function guardUnconfirmedGuilds() {
  if (!state.user || !getAuthToken() || state.guilds.length === 0 || guardPresenceAvailability().complete) {
    return [];
  }
  const guardGuildIds = new Set(guardLiveGuilds().map((guild) => guild.id));
  return state.guilds.filter((guild) => guild.can_manage && !guardGuildIds.has(String(guild?.id ?? "")));
}

function guardInstallableGuilds() {
  if (!state.user || !getAuthToken() || state.guilds.length === 0 || !guardPresenceAvailability().complete) {
    return [];
  }
  const guardGuildIds = new Set(guardLiveGuilds().map((guild) => guild.id));
  return state.guilds
    .filter((guild) => guild.can_manage && !guardGuildIds.has(String(guild?.id ?? "")))
    .map((guild) => ({
      ...guild,
      bot_present: false,
      bot_invite_url: buildGuardBotInviteUrl(guild.id),
    }));
}

function mergeGuardGuild(guild, guardGuild) {
  return {
    id: String(guild?.id ?? guardGuild?.id ?? ""),
    name: String(guild?.name ?? guardGuild?.name ?? guild?.id ?? "Unknown Guild"),
    icon_url: normalizeNullableString(guild?.icon_url) || normalizeNullableString(guardGuild?.icon_url),
    member_count: Number(guardGuild?.member_count ?? guild?.member_count ?? 0),
    text_channels: Array.isArray(guardGuild?.text_channels) ? guardGuild.text_channels : [],
    roles: Array.isArray(guardGuild?.roles) ? guardGuild.roles : [],
    bot_present: Boolean(guardGuild?.id),
    can_manage: Boolean(guild?.can_manage),
    bot_invite_url: null,
  };
}

function buildGuardBotInviteUrl(guildId) {
  const id = String(guildId ?? "");
  if (!id) {
    return null;
  }
  const query = new URLSearchParams({
    client_id: GUARD_DISCORD_CLIENT_ID,
    permissions: GUARD_BOT_PERMISSIONS,
    integration_type: "0",
    scope: "bot",
    guild_id: id,
    disable_guild_select: "true",
  });
  return `https://discord.com/oauth2/authorize?${query.toString()}`;
}

function renderGuardSettings() {
  return renderGuardFeatureContent(activeGuardFeature());
}

function saveGuardApiBase() {
  const input = root.querySelector("#guardApiBaseInput");
  const rawValue = input instanceof HTMLInputElement ? input.value : "";
  const validationMessage = validateGuardApiBase(rawValue);
  if (validationMessage) {
    state.guard.verificationError = validationMessage;
    state.guard.moderationError = validationMessage;
    state.guard.loggingError = validationMessage;
    state.guard.securityError = validationMessage;
    state.guard.verificationMessage = null;
    state.guard.moderationMessage = null;
    state.guard.loggingMessage = null;
    state.guard.securityMessage = null;
    render();
    return;
  }
  const value = cleanGuardApiBase(rawValue);
  state.guard.apiBase = value ?? "";
  state.guard.apiError = null;
  state.guard.verificationError = null;
  state.guard.moderationError = null;
  state.guard.loggingError = null;
  state.guard.securityError = null;
  state.guard.verificationMessage = value
    ? "Guard API URLを保存しました。"
    : "Guard API URLをクリアしました。";
  state.guard.moderationMessage = state.guard.verificationMessage;
  state.guard.loggingMessage = state.guard.verificationMessage;
  state.guard.securityMessage = state.guard.verificationMessage;
  try {
    if (value) {
      localStorage.setItem(GUARD_API_BASE_STORAGE_KEY, value);
    } else {
      localStorage.removeItem(GUARD_API_BASE_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted browser contexts.
  }
  state.requestIds.guard += 1;
  state.guard.statusRequestId += 1;
  state.guard.inFlight = false;
  state.guard.statusInFlight = false;
  state.guard.mutationGeneration += 1;
  state.guard.hasLoadedApiSettings = false;
  state.guard.health = null;
  void loadGuardData();
}

function clearGuardApiBase() {
  state.guard.apiBase = "";
  state.guard.apiError = null;
  state.guard.verificationError = null;
  state.guard.moderationError = null;
  state.guard.loggingError = null;
  state.guard.securityError = null;
  state.guard.verificationMessage = "Guard API URLをクリアしました。";
  state.guard.moderationMessage = "Guard API URLをクリアしました。";
  state.guard.loggingMessage = "Guard API URLをクリアしました。";
  state.guard.securityMessage = "Guard API URLをクリアしました。";
  try {
    localStorage.removeItem(GUARD_API_BASE_STORAGE_KEY);
  } catch {
    // Ignore storage errors in restricted browser contexts.
  }
  state.requestIds.guard += 1;
  state.guard.statusRequestId += 1;
  state.guard.inFlight = false;
  state.guard.statusInFlight = false;
  state.guard.mutationGeneration += 1;
  state.guard.hasLoadedApiSettings = false;
  state.guard.health = null;
  void loadGuardData();
}

function updateGuardVerificationField(target, options = { renderAfter: true }) {
  const field = target.dataset.guardVerificationField;
  if (!field) {
    return;
  }
  if (field === "guild_id") {
    const guildId = target.value;
    if (target instanceof HTMLSelectElement) {
      requestGuardGuildChange(guildId);
    } else {
      state.guard.verificationForm = { ...state.guard.verificationForm, guild_id: guildId };
      updateDirtyState("guardVerification");
      if (options.renderAfter) {
        render();
      }
    }
    return;
  }

  const value = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : target.value;
  state.guard.verificationForm = {
    ...state.guard.verificationForm,
    [field]: field === "duplicate_action" ? normalizeGuardDuplicateAction(value) : value,
  };
  state.guard.verificationError = null;
  updateDirtyState("guardVerification");
  if (options.renderAfter) {
    render();
  }
}

async function saveGuardVerificationSettings() {
  if (!guardSettingsCanSave("verification")) return false;
  if (!state.guard.apiBase) {
    state.guard.verificationError = "Guard APIに接続できません。";
    render();
    return false;
  }
  const guardSession = captureGuardSessionIdentity();
  if (!guardSession) {
    state.guard.verificationError = "ログインが必要です。";
    render();
    return false;
  }
  const form = normalizeGuardVerificationForm(state.guard.verificationForm);
  if (!form.guild_id || !form.button_channel_id || !form.log_channel_id || !form.role_id) {
    state.guard.verificationError = "サーバー、認証ボタン配置チャンネル、ログチャンネル、付与ロールを指定してください。";
    render();
    return false;
  }

  state.guard.verificationSaving = true;
  state.guard.verificationError = null;
  state.guard.verificationMessage = null;
  render();

  let saved = false;
  try {
    const payload = await guardFetchJson(guardApiUrl("/verification/settings"), {
      method: "POST",
      body: JSON.stringify({ settings: form }),
    });
    if (!guardSessionIsCurrent(guardSession)) {
      return false;
    }
    state.guard.mutationGeneration += 1;
    const nextSettings = normalizeGuardVerificationSettings([payload?.settings]);
    state.guard.verificationSettings = [
      ...state.guard.verificationSettings.filter((item) => item.guild_id !== form.guild_id),
      ...nextSettings,
    ];
    rememberSavedGuardVerificationForm(nextSettings[0] ?? form);
    invalidateAuditLogs("guard", form.guild_id);
    clearPendingNavigation();
    const panel = payload?.panel;
    if (panel?.status === "published") {
      state.guard.verificationMessage = "認証設定を保存し、選択チャンネルへ認証ボタンを設置しました。";
    } else if (panel?.message) {
      state.guard.verificationMessage = `認証設定は保存しました。認証ボタンの設置は未完了です: ${panel.message}`;
    } else {
      state.guard.verificationMessage = "認証設定を保存しました。";
    }
    saved = guardSessionIsCurrent(guardSession);
  } catch (error) {
    if (guardSessionIsCurrent(guardSession)) {
      const persistedSettings = isObject(error?.payload?.settings)
        ? normalizeGuardVerificationSettings([error.payload.settings])[0]
        : null;
      if (persistedSettings?.guild_id === form.guild_id) {
        state.guard.verificationSettings = [
          ...state.guard.verificationSettings.filter((item) => item.guild_id !== form.guild_id),
          persistedSettings,
        ];
        if (
          JSON.stringify(normalizeGuardVerificationForm(state.guard.verificationForm))
          === JSON.stringify(form)
        ) {
          rememberSavedGuardVerificationForm(persistedSettings);
        }
        const panel = isObject(error.payload.panel) ? error.payload.panel : {};
        const panelMessage = String(panel.message ?? error.message ?? "").trim();
        state.guard.verificationError = null;
        state.guard.verificationMessage = error.payload.persistence_status === "committed"
          ? guardCommittedSettingsNotice(error)
          : panelMessage
            ? `認証設定は保存しました。認証ボタンの設置は未完了です: ${panelMessage}`
            : "認証設定は保存しました。認証ボタンの設置状態を確認してください。";
        saved = true;
      } else {
        state.guard.verificationError = error instanceof Error ? error.message : String(error);
      }
    }
  } finally {
    if (guardSessionIsCurrent(guardSession)) {
      state.guard.verificationSaving = false;
      render();
    }
  }
  return saved;
}

function updateGuardInvitationField(target, options = { renderAfter: true }) {
  const field = target.dataset.guardInvitationField;
  if (!field || !["enabled", "dm_warning_enabled"].includes(field)) {
    return;
  }
  const form = normalizeGuardInvitationForm(state.guard.invitationForm);
  form[field] = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : target.value;
  state.guard.invitationForm = normalizeGuardInvitationForm(form);
  state.guard.invitationError = null;
  updateDirtyState("guardInvitation");
  if (options.renderAfter) {
    render();
  }
}

function updateGuardBotCheckField(target, options = { renderAfter: true }) {
  if (state.guard.botCheckSaving) return;
  const field = target.dataset.guardBotCheckField;
  if (!field || !["enabled", "required_approvals"].includes(field)) return;
  const value = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : target.value;
  state.guard.botCheckForm = normalizeGuardBotCheckForm({
    ...state.guard.botCheckForm,
    [field]: value,
  });
  state.guard.botCheckError = null;
  state.guard.botCheckMessage = null;
  updateDirtyState("guardBotCheck");
  if (options.renderAfter) render();
}

function updateGuardSecurityField(target, options = { renderAfter: true }) {
  if (state.guard.securitySaving) return;
  const fieldPath = String(target.dataset.guardSecurityField ?? "").trim();
  if (!fieldPath) return;

  const form = cloneState(normalizeGuardSecurityForm(state.guard.securityForm));
  if (fieldPath === "trust.trusted_role_ids_add") {
    const roleId = String(target.value ?? "").trim();
    if (/^\d+$/.test(roleId) && !form.trust.trusted_role_ids.includes(roleId)) {
      form.trust.trusted_role_ids = normalizeGuardSecuritySnowflakes([...form.trust.trusted_role_ids, roleId]);
      state.guard.securityForm = normalizeGuardSecurityForm(form);
      state.guard.securityError = null;
      state.guard.securityMessage = null;
      updateDirtyState("guardSecurity");
    }
    if (options.renderAfter) render();
    return;
  }

  const rawValue = target instanceof HTMLInputElement && target.type === "checkbox"
    ? target.checked
    : target.value;

  if (fieldPath === "alert_channel_id") {
    form.alert_channel_id = String(rawValue ?? "").trim();
  } else {
    const parts = fieldPath.split(".");
    if (parts.length !== 2) return;
    const [section, key] = parts;
    if (!isObject(form[section]) || !(key in form[section])) return;
    form[section][key] = rawValue;
  }

  state.guard.securityForm = normalizeGuardSecurityForm(form);
  state.guard.securityError = null;
  state.guard.securityMessage = null;
  updateDirtyState("guardSecurity");
  if (options.renderAfter) render();
}

function removeGuardSecurityTrustedRole(roleId) {
  if (state.guard.securitySaving) return;
  const normalizedRoleId = String(roleId ?? "").trim();
  if (!normalizedRoleId) return;
  const form = cloneState(normalizeGuardSecurityForm(state.guard.securityForm));
  form.trust.trusted_role_ids = form.trust.trusted_role_ids.filter((item) => item !== normalizedRoleId);
  state.guard.securityForm = normalizeGuardSecurityForm(form);
  state.guard.securityError = null;
  state.guard.securityMessage = null;
  updateDirtyState("guardSecurity");
  render();
}

function applyGuardSecurityPreset(preset) {
  if (state.guard.securitySaving) return;
  const current = normalizeGuardSecurityForm(state.guard.securityForm);
  const presetMeta = GUARD_SECURITY_PRESETS.find((item) => item.id === preset);
  if (!presetMeta) return;
  state.guard.securityForm = buildGuardSecurityPresetForm(current.guild_id, presetMeta.id, current);
  state.guard.securityError = null;
  updateDirtyState("guardSecurity");
  state.guard.securityMessage = `「${presetMeta.label}」プリセットを反映しました。「変更を保存」を押すと適用されます。`;
  render();
}

function toggleGuardSecurityDryRun() {
  if (state.guard.securitySaving) return;
  const form = cloneState(normalizeGuardSecurityForm(state.guard.securityForm));
  const wasActive = isGuardSecurityDryRunActive(form);
  if (wasActive) {
    form.dry_run_until = null;
  } else {
    form.dry_run_until = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  }
  state.guard.securityForm = normalizeGuardSecurityForm(form);
  state.guard.securityError = null;
  updateDirtyState("guardSecurity");
  state.guard.securityMessage = wasActive
    ? "24時間お試しモードをOFFにしました。「変更を保存」を押すと本番運用へ切り替わります。"
    : "24時間お試しモード（警告ログのみ・実処置なし）をONにしました。「変更を保存」を押すと適用されます。";
  render();
}

async function saveGuardSecuritySettings() {
  if (!guardSettingsCanSave("security")) return false;
  if (!state.guard.apiBase) {
    state.guard.securityError = "Guard APIに接続できません。";
    render();
    return false;
  }
  const guardSession = captureGuardSessionIdentity();
  if (!guardSession) {
    state.guard.securityError = "ログインが必要です。";
    render();
    return false;
  }
  const form = normalizeGuardSecurityForm(state.guard.securityForm);
  if (!form.guild_id) {
    state.guard.securityError = "設定するサーバーを選択してください。";
    render();
    return false;
  }
  state.guard.securitySaving = true;
  state.guard.securityError = null;
  state.guard.securityMessage = null;
  render();

  let saved = false;
  try {
    const payload = await guardFetchJson(guardApiUrl("/security/settings"), {
      method: "POST",
      body: JSON.stringify({ settings: form }),
    });
    if (!guardSessionIsCurrent(guardSession)) return false;
    state.guard.mutationGeneration += 1;
    requireGuardSavedRow("security", form.guild_id, payload);
    const settings = normalizeGuardSecuritySettings([payload.settings])[0];
    state.guard.securitySettings = [
      ...state.guard.securitySettings.filter((item) => item.guild_id !== form.guild_id),
      settings,
    ];
    if (state.guard.securityForm.guild_id === form.guild_id) rememberSavedGuardSecurityForm(settings);
    invalidateAuditLogs("guard", form.guild_id);
    clearPendingNavigation();
    state.guard.securityMessage = "総合セキュリティ設定を保存しました。";
    saved = guardSessionIsCurrent(guardSession);
  } catch (error) {
    if (guardSessionIsCurrent(guardSession)) {
      const committedNotice = guardCommittedSettingsNotice(error);
      const committed = isObject(error?.payload?.settings)
        ? normalizeGuardSecuritySettings([error.payload.settings])[0]
        : null;
      if (committed?.guild_id === form.guild_id && committedNotice) {
        state.guard.securitySettings = replaceGuardGuildSettings(state.guard.securitySettings, form.guild_id, committed);
        if (state.guard.securityForm.guild_id === form.guild_id) rememberSavedGuardSecurityForm(committed);
        state.guard.mutationGeneration += 1;
        invalidateAuditLogs("guard", form.guild_id);
        clearPendingNavigation();
        state.guard.securityError = null;
        state.guard.securityMessage = committedNotice;
        saved = true;
      } else {
        state.guard.securityError = error instanceof Error ? error.message : String(error);
      }
    }
  } finally {
    if (guardSessionIsCurrent(guardSession)) {
      state.guard.securitySaving = false;
      render();
    }
  }
  return saved;
}

function applyGuardModerationRecommendedPreset() {
  if (state.guard.moderationSaving) return;
  const form = normalizeGuardModerationForm(state.guard.moderationForm);
  if (!form.guild_id) {
    state.guard.moderationError = "設定するサーバーを選択してください。";
    render();
    return;
  }
  GUARD_MODERATION_RECOMMENDED_FEATURE_IDS.forEach((featureId) => {
    const currentFeature = normalizeGuardModerationFeatureSettings(featureId, form.features[featureId]);
    form.features[featureId] = normalizeGuardModerationFeatureSettings(featureId, {
      ...currentFeature,
      enabled: true,
      level: "medium",
      action: "delete",
    });
  });
  state.guard.moderationForm = form;
  state.guard.moderationError = null;
  updateDirtyState("guardModeration");
  state.guard.moderationMessage = "おすすめ保護（スパム・連投・リンクなど8項目／標準・メッセージ削除）を反映しました。「変更を保存」を押すと適用されます。";
  render();
}

async function saveGuardBotCheckSettings() {
  if (!guardSettingsCanSave("botCheck")) return false;
  if (state.guard.botCheckSaving) return false;
  if (!state.guard.apiBase) {
    state.guard.botCheckError = "Guard APIに接続できません。";
    render();
    return false;
  }
  const guardSession = captureGuardSessionIdentity();
  if (!guardSession) {
    state.guard.botCheckError = "ログインが必要です。";
    render();
    return false;
  }
  const form = normalizeGuardBotCheckForm(state.guard.botCheckForm);
  if (!form.guild_id) {
    state.guard.botCheckError = "設定するサーバーを選択してください。";
    render();
    return false;
  }
  state.guard.botCheckSaving = true;
  state.guard.botCheckError = null;
  state.guard.botCheckMessage = null;
  render();

  let saved = false;
  try {
    const payload = await guardFetchJson(guardApiUrl("/bot-check/settings"), {
      method: "POST",
      body: JSON.stringify({ settings: form }),
    });
    if (!guardSessionIsCurrent(guardSession)) return false;
    state.guard.mutationGeneration += 1;
    const settings = normalizeGuardBotCheckSettings([payload?.settings])[0] ?? form;
    state.guard.botCheckSettings = [
      ...state.guard.botCheckSettings.filter((item) => item.guild_id !== form.guild_id),
      settings,
    ];
    if (state.guard.botCheckForm.guild_id === form.guild_id) rememberSavedGuardBotCheckForm(settings);
    invalidateAuditLogs("guard", form.guild_id);
    clearPendingNavigation();
    state.guard.botCheckMessage = payload?.release_queued
      ? "設定を保存しました。承認待ちBOTの隔離解除をGuardへ依頼しました。"
      : payload?.release_pending
        ? "設定をOFFにしました。Guardの次回接続時に承認待ちBOTの隔離を解除します。"
        : payload?.retry_queued
          ? "設定を保存しました。隔離に失敗したBOTの再確認をGuardへ依頼しました。"
        : "設定を保存しました。";
    saved = guardSessionIsCurrent(guardSession);
  } catch (error) {
    if (guardSessionIsCurrent(guardSession)) {
      const committedNotice = guardCommittedSettingsNotice(error);
      const committed = isObject(error?.payload?.settings)
        ? normalizeGuardBotCheckSettings([error.payload.settings])[0]
        : null;
      if (committed?.guild_id === form.guild_id && committedNotice) {
        state.guard.botCheckSettings = replaceGuardGuildSettings(state.guard.botCheckSettings, form.guild_id, committed);
        if (state.guard.botCheckForm.guild_id === form.guild_id) rememberSavedGuardBotCheckForm(committed);
        state.guard.mutationGeneration += 1;
        invalidateAuditLogs("guard", form.guild_id);
        clearPendingNavigation();
        state.guard.botCheckError = null;
        const releaseNotice = error.payload?.release_queued
          ? "承認待ちBOTの隔離解除をGuardへ依頼しました。"
          : error.payload?.release_pending
            ? "Guardの次回接続時に承認待ちBOTの隔離を解除します。"
            : "";
        const retryNotice = error.payload?.retry_queued
          ? "隔離に失敗したBOTの再確認をGuardへ依頼しました。"
          : "";
        state.guard.botCheckMessage = [committedNotice, releaseNotice, retryNotice].filter(Boolean).join(" ");
        saved = true;
      } else {
        state.guard.botCheckError = error instanceof Error ? error.message : String(error);
      }
    }
  } finally {
    if (guardSessionIsCurrent(guardSession)) {
      state.guard.botCheckSaving = false;
      render();
    }
  }
  return saved;
}

function updateGuardOperatorNoticesField(target, options = { renderAfter: true }) {
  if (state.guard.operatorNoticesSaving) return;
  const field = target.dataset.guardOperatorNoticesField;
  if (!field || !["enabled", "channel_id"].includes(field)) {
    return;
  }
  const form = normalizeGuardOperatorNoticesForm(state.guard.operatorNoticesForm);
  form[field] = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : target.value;
  state.guard.operatorNoticesForm = normalizeGuardOperatorNoticesForm(form);
  state.guard.operatorNoticesError = null;
  state.guard.operatorNoticesMessage = null;
  updateDirtyState("guardOperatorNotices");
  if (options.renderAfter) {
    render();
  }
}

async function saveGuardInvitationSettings() {
  if (!guardSettingsCanSave("invitation")) return false;
  if (!state.guard.apiBase) {
    state.guard.invitationError = "Guard APIに接続できません。";
    render();
    return false;
  }
  const guardSession = captureGuardSessionIdentity();
  if (!guardSession) {
    state.guard.invitationError = "ログインが必要です。";
    render();
    return false;
  }
  const form = normalizeGuardInvitationForm(state.guard.invitationForm);
  if (!form.guild_id) {
    state.guard.invitationError = "サーバーを選択してください。";
    render();
    return false;
  }

  state.guard.invitationSaving = true;
  state.guard.invitationError = null;
  state.guard.invitationMessage = null;
  render();

  let saved = false;
  try {
    const payload = await guardFetchJson(guardApiUrl("/invitation/settings"), {
      method: "POST",
      body: JSON.stringify({ settings: form }),
    });
    if (!guardSessionIsCurrent(guardSession)) {
      return false;
    }
    state.guard.mutationGeneration += 1;
    const nextSettings = normalizeGuardInvitationSettings([payload?.settings]);
    state.guard.invitationSettings = [
      ...state.guard.invitationSettings.filter((item) => item.guild_id !== form.guild_id),
      ...nextSettings,
    ];
    rememberSavedGuardInvitationForm(nextSettings[0] ?? form);
    invalidateAuditLogs("guard", form.guild_id);
    clearPendingNavigation();
    state.guard.invitationMessage = "招待リンク設定を保存しました。";
    saved = guardSessionIsCurrent(guardSession);
  } catch (error) {
    if (guardSessionIsCurrent(guardSession)) {
      const committedNotice = guardCommittedSettingsNotice(error);
      const committed = isObject(error?.payload?.settings)
        ? normalizeGuardInvitationSettings([error.payload.settings])[0]
        : null;
      if (committed?.guild_id === form.guild_id && committedNotice) {
        state.guard.invitationSettings = replaceGuardGuildSettings(state.guard.invitationSettings, form.guild_id, committed);
        if (state.guard.invitationForm.guild_id === form.guild_id) rememberSavedGuardInvitationForm(committed);
        state.guard.mutationGeneration += 1;
        invalidateAuditLogs("guard", form.guild_id);
        clearPendingNavigation();
        state.guard.invitationError = null;
        state.guard.invitationMessage = committedNotice;
        saved = true;
      } else {
        state.guard.invitationError = error instanceof Error ? error.message : String(error);
      }
    }
  } finally {
    if (guardSessionIsCurrent(guardSession)) {
      state.guard.invitationSaving = false;
      render();
    }
  }
  return saved;
}

async function saveGuardOperatorNoticesSettings() {
  if (!guardSettingsCanSave("operatorNotices")) return false;

  if (!state.guard.apiBase || !state.guard.hasLoadedApiSettings) {
    state.guard.operatorNoticesError = "Guard APIに接続できません。";
    render();
    return false;
  }
  const guardSession = captureGuardSessionIdentity();
  if (!guardSession) {
    state.guard.operatorNoticesError = "ログインが必要です。";
    render();
    return false;
  }
  const form = normalizeGuardOperatorNoticesForm(state.guard.operatorNoticesForm);
  if (!form.guild_id) {
    state.guard.operatorNoticesError = "サーバーを選択してください。";
    render();
    return false;
  }

  state.guard.operatorNoticesSaving = true;
  state.guard.operatorNoticesError = null;
  state.guard.operatorNoticesMessage = null;
  render();

  let saved = false;
  try {
    const payload = await guardFetchJson(guardApiUrl("/operator-notices/settings"), {
      method: "POST",
      body: JSON.stringify({ settings: form }),
    });
    if (!guardSessionIsCurrent(guardSession)) {
      return false;
    }
    state.guard.mutationGeneration += 1;
    const nextSettings = normalizeGuardOperatorNoticesSettings([payload?.settings]);
    state.guard.operatorNoticesSettings = [
      ...state.guard.operatorNoticesSettings.filter((item) => item.guild_id !== form.guild_id),
      ...nextSettings,
    ];
    if (state.guard.operatorNoticesForm.guild_id !== form.guild_id) return false;
    rememberSavedGuardOperatorNoticesForm(nextSettings[0] ?? form);
    invalidateAuditLogs("guard", form.guild_id);
    clearPendingNavigation();
    state.guard.operatorNoticesMessage = "運営からのお知らせ設定を保存しました。";
    saved = guardSessionIsCurrent(guardSession);
  } catch (error) {
    if (guardSessionIsCurrent(guardSession)) {
      const committedNotice = guardCommittedSettingsNotice(error);
      const committed = isObject(error?.payload?.settings)
        ? normalizeGuardOperatorNoticesSettings([error.payload.settings])[0]
        : null;
      if (committed?.guild_id === form.guild_id && committedNotice) {
        state.guard.operatorNoticesSettings = replaceGuardGuildSettings(state.guard.operatorNoticesSettings, form.guild_id, committed);
        if (state.guard.operatorNoticesForm.guild_id === form.guild_id) rememberSavedGuardOperatorNoticesForm(committed);
        state.guard.mutationGeneration += 1;
        invalidateAuditLogs("guard", form.guild_id);
        clearPendingNavigation();
        state.guard.operatorNoticesError = null;
        state.guard.operatorNoticesMessage = committedNotice;
        saved = true;
      } else {
        state.guard.operatorNoticesError = error instanceof Error ? error.message : String(error);
      }
    }
  } finally {
    if (guardSessionIsCurrent(guardSession)) {
      state.guard.operatorNoticesSaving = false;
      render();
    }
  }
  return saved;
}

function updateGuardModerationGlobalField(target, options = { renderAfter: true }) {
  const field = target.dataset.guardModerationGlobalField;
  if (field !== "external_apps_blocked") {
    return;
  }
  const form = normalizeGuardModerationForm(state.guard.moderationForm);
  form.external_apps_blocked = target instanceof HTMLInputElement
    ? target.checked
    : false;
  state.guard.moderationForm = form;
  state.guard.moderationError = null;
  updateDirtyState("guardModeration");
  if (options.renderAfter) {
    render();
  }
}

function updateGuardModerationField(target, options = { renderAfter: true }) {
  const featureId = target.dataset.guardModerationFeature;
  const field = target.dataset.guardModerationField;
  if (!featureId || !field || !guardModerationFeatureDefinitions().some((feature) => feature.id === featureId)) {
    return;
  }
  const form = normalizeGuardModerationForm(state.guard.moderationForm);
  const currentFeature = normalizeGuardModerationFeatureSettings(featureId, form.features[featureId]);
  if (field === "log_channel_ids") {
    const index = Number(target.dataset.index);
    if (!Number.isInteger(index) || index < 0) {
      return;
    }
    const logChannelIds = [...currentFeature.log_channel_ids];
    logChannelIds[index] = String(target.value ?? "").trim();
    form.features[featureId] = normalizeGuardModerationFeatureSettings(featureId, {
      ...currentFeature,
      log_channel_ids: logChannelIds,
    });
    state.guard.moderationForm = form;
    state.guard.moderationError = null;
    updateDirtyState("guardModeration");
    if (options.renderAfter) {
      render();
    }
    return;
  }
  if (field === "target_channel_ids_add") {
    const channelId = String(target.value ?? "").trim();
    if (!channelId) {
      return;
    }
    form.features[featureId] = normalizeGuardModerationFeatureSettings(featureId, {
      ...currentFeature,
      all_channels_enabled: true,
      ignored_channel_ids: normalizeGuardModerationChannelIds([
        ...currentFeature.ignored_channel_ids,
        channelId,
      ]),
    });
    target.value = "";
    state.guard.moderationForm = form;
    state.guard.moderationError = null;
    updateDirtyState("guardModeration");
    if (options.renderAfter) {
      render();
    }
    return;
  }
  const restoreLevelFocus = field === "level" && target instanceof HTMLInputElement && target.type === "radio";
  const value = target instanceof HTMLInputElement && target.type === "checkbox"
    ? target.checked
    : target instanceof HTMLSelectElement && target.multiple
      ? Array.from(target.selectedOptions).map((option) => option.value)
      : target.value;
  form.features[featureId] = normalizeGuardModerationFeatureSettings(featureId, {
    ...currentFeature,
    [field]: field === "level"
      ? normalizeGuardModerationLevel(value)
      : field === "action"
        ? normalizeGuardModerationAction(value, GUARD_MODERATION_DEFAULTS[featureId]?.action)
        : field === "target_channel_ids"
          ? normalizeGuardModerationChannelIds(value)
        : value,
    ...(field === "target_channel_ids" ? { ignored_channel_ids: value, all_channels_enabled: true } : {}),
  });
  state.guard.moderationForm = form;
  state.guard.moderationError = null;
  updateDirtyState("guardModeration");
  if (options.renderAfter) {
    render();
    if (restoreLevelFocus) {
      const nextInput = root.querySelector(
        `input[type="radio"][data-guard-moderation-feature="${CSS.escape(featureId)}"][data-guard-moderation-field="level"][value="${CSS.escape(String(value))}"]`,
      );
      if (nextInput instanceof HTMLInputElement) {
        nextInput.focus({ preventScroll: true });
      }
    }
  }
}

function removeGuardModerationTargetChannel(featureId, channelId) {
  if (!guardModerationFeatureDefinitions().some((feature) => feature.id === featureId)) {
    return;
  }
  const normalizedChannelId = String(channelId ?? "").trim();
  if (!normalizedChannelId) {
    return;
  }
  const form = normalizeGuardModerationForm(state.guard.moderationForm);
  const currentFeature = normalizeGuardModerationFeatureSettings(featureId, form.features[featureId]);
  form.features[featureId] = normalizeGuardModerationFeatureSettings(featureId, {
    ...currentFeature,
    ignored_channel_ids: currentFeature.ignored_channel_ids.filter((item) => item !== normalizedChannelId),
  });
  state.guard.moderationForm = form;
  state.guard.moderationError = null;
  updateDirtyState("guardModeration");
  render();
}

function addGuardModerationNgWord(featureId) {
  if (!GUARD_MODERATION_NG_WORD_FEATURE_IDS.has(featureId)) {
    return;
  }
  const input = document.querySelector(`[data-guard-moderation-ng-word-input="${CSS.escape(featureId)}"]`);
  const additions = normalizeGuardModerationWords(input instanceof HTMLInputElement ? input.value : "");
  if (!additions.length) {
    return;
  }
  const form = normalizeGuardModerationForm(state.guard.moderationForm);
  const currentFeature = normalizeGuardModerationFeatureSettings(featureId, form.features[featureId]);
  form.features[featureId] = normalizeGuardModerationFeatureSettings(featureId, {
    ...currentFeature,
    ng_words: normalizeGuardModerationWords([...currentFeature.ng_words, ...additions]),
  });
  if (input instanceof HTMLInputElement) {
    input.value = "";
  }
  state.guard.moderationForm = form;
  state.guard.moderationError = null;
  updateDirtyState("guardModeration");
  render();
}

function removeGuardModerationNgWord(featureId, word) {
  if (!GUARD_MODERATION_NG_WORD_FEATURE_IDS.has(featureId)) {
    return;
  }
  const normalizedWord = String(word ?? "").trim();
  if (!normalizedWord) {
    return;
  }
  const form = normalizeGuardModerationForm(state.guard.moderationForm);
  const currentFeature = normalizeGuardModerationFeatureSettings(featureId, form.features[featureId]);
  form.features[featureId] = normalizeGuardModerationFeatureSettings(featureId, {
    ...currentFeature,
    ng_words: currentFeature.ng_words.filter((item) => item !== normalizedWord),
  });
  state.guard.moderationForm = form;
  state.guard.moderationError = null;
  updateDirtyState("guardModeration");
  render();
}

async function saveGuardModerationSettings() {
  if (!guardSettingsCanSave("moderation")) return false;
  if (!state.guard.apiBase) {
    state.guard.moderationError = "Guard APIに接続できません。";
    render();
    return false;
  }
  const guardSession = captureGuardSessionIdentity();
  if (!guardSession) {
    state.guard.moderationError = "ログインが必要です。";
    render();
    return false;
  }
  const form = normalizeGuardModerationForm(state.guard.moderationForm);
  if (!form.guild_id) {
    state.guard.moderationError = "サーバーを選択してください。";
    render();
    return false;
  }

  state.guard.moderationSaving = true;
  state.guard.moderationError = null;
  state.guard.moderationMessage = null;
  render();

  let saved = false;
  try {
    const payload = await guardFetchJson(guardApiUrl("/moderation/settings"), {
      method: "POST",
      body: JSON.stringify({ settings: guardModerationPayload(form) }),
    });
    if (!guardSessionIsCurrent(guardSession)) {
      return false;
    }
    state.guard.mutationGeneration += 1;
    requireGuardSavedRow("moderation", form.guild_id, payload);
    const nextSettings = normalizeGuardModerationSettings([payload?.settings]);
    state.guard.moderationSettings = [
      ...state.guard.moderationSettings.filter((item) => item.guild_id !== form.guild_id),
      ...nextSettings,
    ];
    if (state.guard.moderationForm.guild_id === form.guild_id) rememberSavedGuardModerationForm(nextSettings[0]);
    invalidateAuditLogs("guard", form.guild_id);
    clearPendingNavigation();
    state.guard.moderationMessage = "荒らし対策の設定を保存しました。";
    saved = guardSessionIsCurrent(guardSession);
  } catch (error) {
    if (guardSessionIsCurrent(guardSession)) {
      const committedNotice = guardCommittedSettingsNotice(error);
      const committed = isObject(error?.payload?.settings)
        ? normalizeGuardModerationSettings([error.payload.settings])[0]
        : null;
      if (committed?.guild_id === form.guild_id && committedNotice) {
        state.guard.moderationSettings = replaceGuardGuildSettings(state.guard.moderationSettings, form.guild_id, committed);
        if (state.guard.moderationForm.guild_id === form.guild_id) rememberSavedGuardModerationForm(committed);
        state.guard.mutationGeneration += 1;
        invalidateAuditLogs("guard", form.guild_id);
        clearPendingNavigation();
        state.guard.moderationError = null;
        state.guard.moderationMessage = committedNotice;
        saved = true;
      } else {
        state.guard.moderationError = error instanceof Error ? error.message : String(error);
      }
    }
  } finally {
    if (guardSessionIsCurrent(guardSession)) {
      state.guard.moderationSaving = false;
      render();
    }
  }
  return saved;
}

function updateGuardLoggingField(target, options = { renderAfter: true }) {
  const eventId = target.dataset.guardLoggingEvent;
  const field = target.dataset.guardLoggingField;
  if (!eventId || !field || !GUARD_LOGGING_EVENTS.some((event) => event.id === eventId)) {
    return;
  }
  const value = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : target.value;
  const form = normalizeGuardLoggingForm(state.guard.loggingForm);
  form.events[eventId] = normalizeGuardLoggingEventSettings(eventId, {
    ...form.events[eventId],
    [field]: value,
  });
  state.guard.loggingForm = form;
  state.guard.loggingError = null;
  updateDirtyState("guardLogging");
  if (options.renderAfter) {
    render();
  }
}

async function saveGuardLoggingSettings() {
  if (!guardSettingsCanSave("logging")) return false;
  if (!state.guard.apiBase) {
    state.guard.loggingError = "Guard APIに接続できません。";
    render();
    return false;
  }
  const guardSession = captureGuardSessionIdentity();
  if (!guardSession) {
    state.guard.loggingError = "ログインが必要です。";
    render();
    return false;
  }
  const form = normalizeGuardLoggingForm(state.guard.loggingForm);
  if (!form.guild_id) {
    state.guard.loggingError = "サーバーを選択してください。";
    render();
    return false;
  }

  state.guard.loggingSaving = true;
  state.guard.loggingError = null;
  state.guard.loggingMessage = null;
  render();

  let saved = false;
  try {
    const payload = await guardFetchJson(guardApiUrl("/logging/settings"), {
      method: "POST",
      body: JSON.stringify({ settings: form }),
    });
    if (!guardSessionIsCurrent(guardSession)) {
      return false;
    }
    state.guard.mutationGeneration += 1;
    requireGuardSavedRow("logging", form.guild_id, payload);
    const nextSettings = normalizeGuardLoggingSettings([payload?.settings]);
    state.guard.loggingSettings = [
      ...state.guard.loggingSettings.filter((item) => item.guild_id !== form.guild_id),
      ...nextSettings,
    ];
    if (state.guard.loggingForm.guild_id === form.guild_id) rememberSavedGuardLoggingForm(nextSettings[0]);
    invalidateAuditLogs("guard", form.guild_id);
    clearPendingNavigation();
    state.guard.loggingMessage = "ログ機能の設定を保存しました。";
    saved = guardSessionIsCurrent(guardSession);
    // Guard re-checks the saved log channels right after saving.
    window.setTimeout(() => refreshGuardLoggingHealth(guardSession), 2500);
  } catch (error) {
    if (guardSessionIsCurrent(guardSession)) {
      const committedNotice = guardCommittedSettingsNotice(error);
      const committed = isObject(error?.payload?.settings)
        ? normalizeGuardLoggingSettings([error.payload.settings])[0]
        : null;
      if (committed?.guild_id === form.guild_id && committedNotice) {
        state.guard.loggingSettings = replaceGuardGuildSettings(state.guard.loggingSettings, form.guild_id, committed);
        if (state.guard.loggingForm.guild_id === form.guild_id) rememberSavedGuardLoggingForm(committed);
        state.guard.mutationGeneration += 1;
        invalidateAuditLogs("guard", form.guild_id);
        clearPendingNavigation();
        state.guard.loggingError = null;
        state.guard.loggingMessage = committedNotice;
        saved = true;
      } else {
        state.guard.loggingError = error instanceof Error ? error.message : String(error);
      }
    }
  } finally {
    if (guardSessionIsCurrent(guardSession)) {
      state.guard.loggingSaving = false;
      render();
    }
  }
  return saved;
}

async function saveGuardRiskSettings() {
  if (!guardSettingsCanSave("risk")) return false;
  if (!state.guard.apiBase) {
    state.guard.riskError = "Guard APIに接続できません。";
    render();
    return false;
  }
  const guardSession = captureGuardSessionIdentity();
  if (!guardSession) {
    state.guard.riskError = "ログインが必要です。";
    render();
    return false;
  }
  const form = normalizeGuardRiskForm(state.guard.riskForm);
  if (!form.guild_id) {
    state.guard.riskError = "サーバーを選択してください。";
    render();
    return false;
  }

  state.guard.riskSaving = true;
  state.guard.riskError = null;
  state.guard.riskMessage = null;
  render();

  let saved = false;
  try {
    const payload = await guardFetchJson(guardApiUrl("/risk/settings"), {
      method: "POST",
      body: JSON.stringify({ settings: form }),
    });
    if (!guardSessionIsCurrent(guardSession)) {
      return false;
    }
    state.guard.mutationGeneration += 1;
    const nextSettings = normalizeGuardRiskSettings([payload?.settings]);
    state.guard.riskSettings = [
      ...state.guard.riskSettings.filter((item) => item.guild_id !== form.guild_id),
      ...nextSettings,
    ];
    rememberSavedGuardRiskForm(nextSettings[0] ?? form);
    invalidateAuditLogs("guard", form.guild_id);
    clearPendingNavigation();
    state.guard.riskMessage = "危険度判断の設定を保存しました。";
    saved = guardSessionIsCurrent(guardSession);
  } catch (error) {
    if (guardSessionIsCurrent(guardSession)) {
      const committedNotice = guardCommittedSettingsNotice(error);
      const committed = isObject(error?.payload?.settings)
        ? normalizeGuardRiskSettings([error.payload.settings])[0]
        : null;
      if (committed?.guild_id === form.guild_id && committedNotice) {
        state.guard.riskSettings = replaceGuardGuildSettings(state.guard.riskSettings, form.guild_id, committed);
        if (state.guard.riskForm.guild_id === form.guild_id) rememberSavedGuardRiskForm(committed);
        state.guard.mutationGeneration += 1;
        invalidateAuditLogs("guard", form.guild_id);
        clearPendingNavigation();
        state.guard.riskError = null;
        state.guard.riskMessage = committedNotice;
        saved = true;
      } else {
        state.guard.riskError = error instanceof Error ? error.message : String(error);
      }
    }
  } finally {
    if (guardSessionIsCurrent(guardSession)) {
      state.guard.riskSaving = false;
      render();
    }
  }
  return saved;
}

function guardEventLevel(value) {
  const raw = String(value ?? "").toLowerCase();
  if (raw.includes("warning") || raw.includes("suspicious") || raw.includes("moderation") || raw.includes("mention") || raw.includes("url")) {
    return "warning";
  }
  if (raw.includes("ready") || raw.includes("joined") || raw.includes("success")) {
    return "success";
  }
  return "info";
}

function guardEventName(value) {
  return String(value ?? "event").replace(/_/g, " ");
}

function guardActorName(value) {
  return value?.name ?? value?.id ?? "System";
}

function guardGuildName(value) {
  return value?.name ?? value?.id ?? "Unknown Guild";
}

function guardText(value, fallback = "未取得") {
  const text = String(value ?? "").trim();
  return text || fallback;
}

function normalizeGuardAbuseRegistry(payload) {
  const normalizeEvidence = (value) => Array.isArray(value)
    ? value.map((item) => ({
        type: String(item?.type ?? "link"),
        guild_id: String(item?.guild_id ?? ""),
        channel_id: String(item?.channel_id ?? ""),
        message_id: String(item?.message_id ?? ""),
        url: String(item?.url ?? ""),
        note: String(item?.note ?? ""),
        observed_at: String(item?.observed_at ?? ""),
        sha256: String(item?.sha256 ?? ""),
      })).filter((item) => item.url || item.note || item.guild_id || item.channel_id || item.message_id || item.observed_at || item.sha256)
    : [];
  const cases = Array.isArray(payload?.cases) ? payload.cases.map((item) => {
    const approvedIdentities = Array.isArray(item?.approved_identities)
      ? item.approved_identities.map((identity) => ({
          user_id: String(identity?.user_id ?? ""),
          link_type: String(identity?.link_type ?? "linked_identity"),
          created_at: identity?.created_at ?? null,
        })).filter((identity) => identity.user_id)
      : [];
    return {
      id: String(item?.id ?? item?.case_id ?? ""),
      source_guild_id: String(item?.source_guild_id ?? ""),
      subject_user_id: String(item?.subject_user_id ?? ""),
      reason_code: String(item?.reason_code ?? "other"),
      reason_text: String(item?.reason_text ?? ""),
      status: String(item?.status ?? "pending"),
      evidence: normalizeEvidence(item?.evidence),
      reported_alt_user_ids: normalizeGuardModerationIds(item?.reported_alt_user_ids ?? item?.alt_user_ids),
      approved_alt_user_ids: normalizeGuardModerationIds(item?.approved_alt_user_ids ?? item?.alt_user_ids),
      verified_device_alt_user_ids: normalizeGuardModerationIds(item?.verified_device_alt_user_ids),
      approved_identities: approvedIdentities,
      created_at: item?.created_at ?? null,
      updated_at: item?.updated_at ?? null,
      decided_at: item?.decided_at ?? null,
      expires_at: item?.expires_at ?? null,
      review_reason: String(item?.review_reason ?? item?.decision_reason ?? ""),
      can_appeal: item?.can_appeal === true,
    };
  }).filter((item) => item.id) : [];
  const appeals = Array.isArray(payload?.appeals) ? payload.appeals.map((item) => ({
    id: String(item?.id ?? item?.appeal_id ?? ""),
    case_id: String(item?.case_id ?? ""),
    reason_text: String(item?.reason_text ?? ""),
    status: String(item?.status ?? item?.decision ?? "pending"),
    review_reason: String(item?.review_reason ?? ""),
    created_at: item?.created_at ?? null,
  })).filter((item) => item.id) : [];
  const reasonCodes = Array.isArray(payload?.reason_codes) ? payload.reason_codes.map((item) =>
    typeof item === "string"
      ? { id: item, label: item, description: "" }
      : {
          id: String(item?.id ?? item?.code ?? ""),
          label: String(item?.label ?? item?.name ?? item?.id ?? item?.code ?? ""),
          description: String(item?.description ?? ""),
        },
  ).filter((item) => item.id) : [];
  return {
    cases,
    appeals,
    stats: isObject(payload?.stats) ? payload.stats : {},
    is_owner: payload?.is_owner === true,
    actor_user_id: String(payload?.actor_user_id ?? ""),
    reason_codes: reasonCodes,
    auto_link_verified_devices_enabled: payload?.auto_link_verified_devices_enabled === true,
  };
}

async function loadGuardAbuseRegistry(options = {}) {
  const registry = state.guard.abuseRegistry;
  if (!state.guard.apiBase || !getAuthToken() || registry.loading || (registry.loaded && !options.force)) {
    return false;
  }
  const guardSession = captureGuardSessionIdentity();
  if (!guardSession) {
    return false;
  }
  registry.loading = true;
  registry.error = null;
  if (options.renderAfter !== false) {
    render();
  }
  try {
    const payload = normalizeGuardAbuseRegistry(await guardFetchJson(guardApiUrl("/abuse-registry/cases?limit=500")));
    if (!guardSessionIsCurrent(guardSession)) {
      return false;
    }
    state.guard.abuseRegistry = {
      ...state.guard.abuseRegistry,
      ...payload,
      loaded: true,
      loading: false,
      error: null,
    };
    return true;
  } catch (error) {
    if (guardSessionIsCurrent(guardSession)) {
      registry.error = error instanceof Error ? error.message : String(error);
    }
    return false;
  } finally {
    if (guardSessionIsCurrent(guardSession)) {
      state.guard.abuseRegistry.loading = false;
      if (options.renderAfter !== false) {
        render();
      }
    }
  }
}

function guardRegistryIdempotencyKey(prefix) {
  const random = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `${prefix}-${random}`;
}

async function mutateGuardAbuseRegistry(path, body, successMessage) {
  const registry = state.guard.abuseRegistry;
  if (registry.saving) {
    return false;
  }
  registry.saving = true;
  registry.error = null;
  registry.message = null;
  render();
  try {
    await guardFetchJson(guardApiUrl(path), { method: "POST", body: JSON.stringify(body) });
    registry.message = successMessage;
    registry.loaded = false;
    await loadGuardAbuseRegistry({ force: true, renderAfter: false });
    return true;
  } catch (error) {
    registry.error = error instanceof Error ? error.message : String(error);
    return false;
  } finally {
    state.guard.abuseRegistry.saving = false;
    render();
  }
}

function guardAbuseStatusLabel(status) {
  return ({ pending: "審査待ち", approved: "承認済み", rejected: "却下", revoked: "取消済み", expired: "期限切れ", accepted: "受理" })[status] ?? status;
}

function renderGuardAbuseRegistry() {
  const registry = state.guard.abuseRegistry;
  const guilds = guardConfigurableGuilds();
  return `
    ${renderGuardApiNotice()}
    <section class="settings-panel guard-abuse-registry" id="guard-abuse-registry-settings">
      <div class="settings-panel__header">
        <div class="panel-heading">${icon("alert")}<h2>荒らし登録</h2></div>
        <button class="icon-button icon-button--ghost" type="button" data-action="refresh-guard-abuse-registry" ${registry.loading ? "disabled" : ""}>${icon("refresh")}<span>${registry.loading ? "読込中" : "更新"}</span></button>
      </div>
      <div class="status-banner guard-privacy-note">
        ${icon("shield")}<span>報告だけでは全体拒否になりません。Guard管理者が承認したIDや、登録済みのブラウザー情報と一致したアカウントが拒否対象になる場合があります。同じブラウザーで認証したIDの自動関連付けは、Guardの設定に従います。</span>
      </div>
      <p class="guard-inline-hint">端末識別情報や非公開の照合値は、この画面には表示されません。誤りがある場合は各案件から異議申し立てができます。</p>
      ${registry.error ? `<p class="status-banner status-banner--error">${icon("alert")}<span>${escapeHtml(registry.error)}</span></p>` : ""}
      ${registry.message ? `<p class="status-banner status-banner--success">${icon("success")}<span>${escapeHtml(registry.message)}</span></p>` : ""}
      ${registry.loading && !registry.loaded ? `<div class="empty-state">荒らし登録を読み込んでいます…</div>` : `
        ${renderGuardAbuseReportForm(guilds, registry)}
        ${registry.is_owner
          ? `<div class="status-banner guard-privacy-note">${icon("lock")}<span>承認、直接登録、登録済みユーザー一覧は「管理者用」へ移動しました。</span></div>`
          : renderGuardAbuseCases(registry)}
      `}
    </section>
  `;
}

function renderGuardAbuseReportForm(guilds, registry) {
  const reasons = registry.reason_codes.length ? registry.reason_codes : [{ id: "other", label: "その他", description: "" }];
  return `
    <article class="feature-card guard-registry-report">
      <div class="feature-card__header"><div class="panel-heading">${icon("message")}<h2>新しい報告</h2></div></div>
      <p>確認した行為を具体的に記入してください。憶測だけの報告や、嫌がらせ目的の登録は禁止です。</p>
      <form class="settings-grid guard-registry-form" data-guard-abuse-report-form>
        <label class="field"><span>発生したサーバー</span><select name="source_guild_id" required>${guilds.map((guild) => `<option value="${escapeAttribute(guild.id)}" ${guild.id === activeGuardSelectedGuild()?.id ? "selected" : ""}>${escapeHtml(guild.name)}</option>`).join("")}</select></label>
        <label class="field"><span>対象ユーザーID</span><input name="subject_user_id" inputmode="numeric" pattern="[0-9]{15,22}" required placeholder="123456789012345678" /></label>
        <label class="field"><span>理由</span><select name="reason_code" required>${reasons.map((reason) => `<option value="${escapeAttribute(reason.id)}">${escapeHtml(reason.label)}</option>`).join("")}</select></label>
        <label class="field guard-registry-wide"><span>何が起きたか</span><textarea name="reason_text" maxlength="2000" required placeholder="日時、行為、影響を具体的に記入"></textarea></label>
        <label class="field guard-registry-wide"><span>把握している別アカウントID（任意）</span><textarea name="reported_alt_user_ids" maxlength="2000" placeholder="1行に1 ID"></textarea><small>最大20件。関連を説明できるものだけを報告してください。承認前は拒否対象になりません。</small></label>
        <div class="guard-registry-confirm"><label><input type="checkbox" name="confirmed" required /> 内容が事実に基づき、虚偽報告ではないことを確認しました</label></div>
        <button class="icon-button icon-button--primary" type="submit" ${registry.saving || !guilds.length ? "disabled" : ""}>${icon("shield")}<span>審査へ送る</span></button>
      </form>
    </article>
  `;
}

function renderGuardAbuseOwnerQueue(registry) {
  const pending = registry.cases.filter((item) => item.status === "pending");
  const appeals = registry.appeals.filter((item) => item.status === "pending");
  return `
    <article class="feature-card guard-registry-owner">
      <div class="feature-card__header"><div class="panel-heading">${icon("lock")}<h2>Guardオーナー審査</h2></div><span class="feature-status ${pending.length + appeals.length ? "feature-status--on" : ""}">${pending.length + appeals.length}件</span></div>
      <p>承認するとGuard全体の拒否対象になります。対象IDと報告内容を再確認し、判断理由を必ず残してください。</p>
      ${pending.length ? `<h3>登録申請</h3>${pending.map((item) => renderGuardAbuseCaseCard(item, registry)).join("")}` : `<p class="guard-inline-hint">審査待ちの登録申請はありません。</p>`}
      ${appeals.length ? `<h3>異議申し立て</h3>${appeals.map(renderGuardAbuseAppealCard).join("")}` : `<p class="guard-inline-hint">審査待ちの異議申し立てはありません。</p>`}
    </article>
  `;
}

function renderGuardAbuseCases(registry) {
  return `
    <div class="guard-registry-list">
      <div class="settings-panel__header"><div class="panel-heading">${icon("history")}<h2>${registry.is_owner ? "登録案件" : "報告した案件"}</h2></div><span>${registry.cases.length}件</span></div>
      ${registry.cases.length ? registry.cases.map((item) => renderGuardAbuseCaseCard(item, registry)).join("") : `<div class="empty-state">表示できる案件はありません。</div>`}
    </div>
  `;
}

function guardRegisteredUsers(registry) {
  const users = new Map();
  registry.cases
    .filter((item) => item.status === "approved")
    .forEach((item) => {
      const identities = new Map([
        [item.subject_user_id, { user_id: item.subject_user_id, link_type: "primary", created_at: item.decided_at }],
      ]);
      item.approved_identities.forEach((identity) => {
        identities.set(identity.user_id, identity);
      });
      item.approved_alt_user_ids.forEach((userId) => {
        if (!identities.has(userId)) {
          identities.set(userId, {
            user_id: userId,
            link_type: item.verified_device_alt_user_ids.includes(userId) ? "verified_device_alt" : "manual_alt",
            created_at: null,
          });
        }
      });
      identities.forEach((identity) => {
        if (!identity.user_id || users.has(identity.user_id)) {
          return;
        }
        users.set(identity.user_id, {
          ...identity,
          case_id: item.id,
          reason_code: item.reason_code,
          registered_at: identity.created_at || item.decided_at || item.updated_at || item.created_at,
          expires_at: item.expires_at,
        });
      });
    });
  return [...users.values()].sort((left, right) => String(right.registered_at ?? "").localeCompare(String(left.registered_at ?? "")));
}

function guardRegisteredIdentityLabel(linkType) {
  return ({
    primary: "登録対象",
    manual_alt: "管理者が承認した別アカウント",
    verified_device_alt: "同じブラウザーで認証",
  })[linkType] ?? "関連アカウント";
}
function renderGuardRegisteredUsers(registry) {
  const users = guardRegisteredUsers(registry);
  const total = Number(registry.stats?.approved_identity_count ?? users.length) || users.length;
  return `
    <article class="feature-card guard-registry-registered">
      <div class="feature-card__header"><div class="panel-heading">${icon("user")}<h2>登録済みユーザー一覧</h2></div><span class="feature-status ${users.length ? "feature-status--on" : ""}">${users.length}${total > users.length ? ` / ${total}` : ""}人</span></div>
      ${users.length ? `<div class="guard-registered-user-list">${users.map((item) => `
        <div class="guard-registered-user-row">
          <div><strong>${escapeHtml(item.user_id)}</strong><small>${escapeHtml(guardRegisteredIdentityLabel(item.link_type))} · ${escapeHtml(guardText(item.reason_code, "理由未設定"))}</small></div>
          <div><small>登録 ${escapeHtml(formatDateTime(item.registered_at))}</small>${item.expires_at ? `<small>期限 ${escapeHtml(formatDateTime(item.expires_at))}</small>` : ""}</div>
        </div>
      `).join("")}</div>` : `<div class="empty-state">登録済みユーザーはいません。</div>`}
    </article>
  `;
}

function renderGuardAbuseAdminPanel() {
  const registry = state.guard.abuseRegistry;
  const sourceGuild = activeGuardSelectedGuild() ?? guardConfigurableGuilds()[0] ?? null;
  const approvedCases = registry.cases.filter((item) => item.status === "approved");
  return `
    <section class="host-card guard-registry-admin" aria-label="荒らし登録管理">
      <div class="host-card__header">
        ${icon("alert")}<h3>荒らし登録管理</h3>
        <button class="icon-button icon-button--ghost" type="button" data-action="refresh-guard-abuse-registry" ${registry.loading ? "disabled" : ""}>${icon("refresh")}<span>${registry.loading ? "読込中" : "更新"}</span></button>
      </div>
      ${registry.error ? `<p class="status-banner status-banner--error">${icon("alert")}<span>${escapeHtml(registry.error)}</span></p>` : ""}
      ${registry.message ? `<p class="status-banner status-banner--success">${icon("success")}<span>${escapeHtml(registry.message)}</span></p>` : ""}
      ${registry.loading && !registry.loaded ? `<div class="empty-state">荒らし登録を読み込んでいます…</div>` : !registry.is_owner ? `<div class="empty-state">Guard管理者権限を確認できませんでした。</div>` : `
        ${registry.auto_link_verified_devices_enabled ? `<div class="status-banner guard-privacy-note">${icon("shield")}<span>同じブラウザーの保存情報で認証したアカウントは自動で関連付けます。ブラウザーを共有している別の人も一致する場合があります。保存情報を消した場合や別のブラウザーでは検知できません。</span></div>` : ""}
        <article class="feature-card guard-registry-direct">
          <div class="feature-card__header"><div class="panel-heading">${icon("lock")}<h2>ユーザーIDから直接登録</h2></div></div>
          <p>申請を作成せず、入力したDiscordユーザーIDを拒否対象へ登録します。${registry.auto_link_verified_devices_enabled ? "同じブラウザーで認証したアカウントも自動で関連付けます。" : "アカウントの自動関連付けは無効ですが、登録済みのブラウザー情報との一致による拒否は行われる場合があります。"}</p>
          <form class="guard-registry-direct-form" data-guard-abuse-direct-form>
            <label class="field"><span>DiscordユーザーID</span><input name="subject_user_id" inputmode="numeric" pattern="[0-9]{15,22}" required placeholder="123456789012345678" /></label>
            <button class="icon-button icon-button--primary" type="submit" ${registry.saving || !sourceGuild ? "disabled" : ""}>${icon("shield")}<span>直接登録</span></button>
          </form>
          ${sourceGuild ? `<small class="guard-inline-hint">管理記録の対象サーバー: ${escapeHtml(sourceGuild.name)} (${escapeHtml(sourceGuild.id)})</small>` : `<small class="guard-inline-hint">管理記録に使用できるサーバーがありません。</small>`}
        </article>
        ${renderGuardAbuseOwnerQueue(registry)}
        ${renderGuardRegisteredUsers(registry)}
        ${approvedCases.length ? `<details class="guard-registry-approved-management"><summary>登録内容の変更・取消</summary><div class="guard-registry-list">${approvedCases.map((item) => renderGuardAbuseCaseCard(item, registry)).join("")}</div></details>` : ""}
      `}
    </section>
  `;
}

function renderGuardAbuseCaseCard(item, registry) {
  const evidence = item.evidence.map((entry) => {
    const safeUrl = guardSafeEvidenceUrl(entry.url);
    const references = [
      entry.guild_id ? `Guild ${entry.guild_id}` : "",
      entry.channel_id ? `Channel ${entry.channel_id}` : "",
      entry.message_id ? `Message ${entry.message_id}` : "",
      entry.observed_at ? `確認時刻 ${entry.observed_at}` : "",
      entry.sha256 ? `SHA-256 ${entry.sha256}` : "",
    ].filter(Boolean).map(escapeHtml).join(" / ");
    return `<li>${safeUrl ? `<a href="${escapeAttribute(safeUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(entry.type || "証拠リンク")}</a>` : `<span>${escapeHtml(entry.type || "証拠")}</span>`}${entry.note ? ` — ${escapeHtml(entry.note)}` : ""}${references ? `<small>${references}</small>` : ""}</li>`;
  }).join("");
  const canAppeal = !registry.is_owner && item.can_appeal && item.status === "approved" && !registry.appeals.some((appeal) => appeal.case_id === item.id && appeal.status === "pending");
  const verifiedDeviceAltIds = new Set(item.verified_device_alt_user_ids);
  const manualApprovedAltIds = item.approved_alt_user_ids.filter((userId) => !verifiedDeviceAltIds.has(userId));
  return `
    <article class="feature-card guard-registry-case">
      <div class="feature-card__header"><div><strong>対象: ${escapeHtml(item.subject_user_id)}</strong><small>案件 ${escapeHtml(item.id)}</small></div><span class="feature-status ${item.status === "approved" ? "feature-status--on" : ""}">${escapeHtml(guardAbuseStatusLabel(item.status))}</span></div>
      <dl class="guard-registry-facts"><div><dt>理由</dt><dd>${escapeHtml(item.reason_code)}</dd></div><div><dt>報告サーバー</dt><dd>${escapeHtml(item.source_guild_id)}</dd></div><div><dt>報告日時</dt><dd>${escapeHtml(formatDateTime(item.created_at))}</dd></div>${item.expires_at ? `<div><dt>有効期限</dt><dd>${escapeHtml(formatDateTime(item.expires_at))}</dd></div>` : ""}</dl>
      <p>${escapeHtml(item.reason_text || "説明なし")}</p>
      ${evidence ? `<details><summary>証拠 ${item.evidence.length}件</summary><ul>${evidence}</ul></details>` : ""}
      ${manualApprovedAltIds.length ? `<p><strong>管理者承認の別アカウント:</strong> ${manualApprovedAltIds.map(escapeHtml).join(", ")}</p>` : ""}
      ${item.verified_device_alt_user_ids.length ? `<p><strong>同じブラウザーで認証:</strong> ${item.verified_device_alt_user_ids.map(escapeHtml).join(", ")}</p>` : ""}
      ${item.status === "pending" && item.reported_alt_user_ids.length ? `<p><strong>報告された別アカウント:</strong> ${item.reported_alt_user_ids.map(escapeHtml).join(", ")}</p>` : ""}
      ${item.review_reason ? `<p class="guard-inline-hint">審査理由: ${escapeHtml(item.review_reason)}</p>` : ""}
      ${registry.is_owner ? renderGuardAbuseOwnerCaseActions(item, registry) : ""}
      ${canAppeal ? `<form class="guard-registry-inline-form" data-guard-abuse-appeal-form data-case-id="${escapeAttribute(item.id)}"><textarea name="reason_text" maxlength="2000" required placeholder="判断が誤っている理由と確認できる情報"></textarea><button class="icon-button icon-button--ghost" type="submit" ${registry.saving ? "disabled" : ""}>異議申し立て</button></form>` : ""}
    </article>
  `;
}

function renderGuardAbuseOwnerCaseActions(item, registry) {
  const verifiedDeviceAltIds = new Set(item.verified_device_alt_user_ids);
  return `
    <div class="guard-registry-review" data-case-id="${escapeAttribute(item.id)}">
      <label class="field"><span>判断理由</span><input data-registry-review-reason="${escapeAttribute(item.id)}" maxlength="1000" placeholder="承認・却下・取消の根拠" /></label>
      ${item.status === "pending" ? `${item.reported_alt_user_ids.length ? `<fieldset class="field guard-registry-alt-approval"><legend>承認する別アカウント</legend><small>報告されたIDを確認し、関連を承認できるものだけ選択してください。初期状態では選択されません。</small>${item.reported_alt_user_ids.map((id) => `<label class="guard-registry-confirm"><input type="checkbox" value="${escapeAttribute(id)}" data-registry-approved-alt="${escapeAttribute(item.id)}" /> ${escapeHtml(id)}</label>`).join("")}</fieldset>` : ""}<p class="guard-inline-hint">${registry.auto_link_verified_devices_enabled ? "承認すると、同じブラウザーで認証したアカウントも自動で関連付けます。" : "アカウントの自動関連付けが無効でも、登録済みのブラウザー情報と一致すると拒否対象になる場合があります。"}共有ブラウザーでは別の人も一致する場合があります。</p><label class="field"><span>有効期限（任意）</span><input type="datetime-local" data-registry-expires-at="${escapeAttribute(item.id)}" /></label><div class="feature-card__actions"><button class="icon-button icon-button--primary" type="button" data-action="review-guard-abuse-case" data-case-id="${escapeAttribute(item.id)}" data-review-action="approve" ${registry.saving ? "disabled" : ""}>承認</button><button class="icon-button icon-button--ghost" type="button" data-action="review-guard-abuse-case" data-case-id="${escapeAttribute(item.id)}" data-review-action="reject" ${registry.saving ? "disabled" : ""}>却下</button></div>` : ""}
      ${item.status === "approved" ? `<div class="feature-card__actions"><button class="icon-button icon-button--ghost" type="button" data-action="review-guard-abuse-case" data-case-id="${escapeAttribute(item.id)}" data-review-action="revoke" ${registry.saving ? "disabled" : ""}>登録を取り消す</button></div><label class="field"><span>追加する別アカウントID</span><input data-registry-alt-id="${escapeAttribute(item.id)}" inputmode="numeric" placeholder="DiscordユーザーID" /></label><div class="feature-card__actions"><button class="icon-button icon-button--ghost" type="button" data-action="review-guard-abuse-case" data-case-id="${escapeAttribute(item.id)}" data-review-action="add_alt">別アカウントを追加</button></div>${item.approved_alt_user_ids.map((id) => `<button class="guard-moderation-channel-chip" type="button" data-action="review-guard-abuse-case" data-case-id="${escapeAttribute(item.id)}" data-review-action="remove_alt" data-alt-id="${escapeAttribute(id)}" title="${verifiedDeviceAltIds.has(id) ? "ブラウザーの一致による関連付けを解除して除外" : "管理者承認の関連付けを解除"}"><span>${verifiedDeviceAltIds.has(id) ? "認証一致 · " : ""}${escapeHtml(id)}</span>${icon("trash")}</button>`).join("")}` : ""}
    </div>
  `;
}

function renderGuardAbuseAppealCard(appeal) {
  return `<div class="guard-registry-appeal"><p><strong>案件 ${escapeHtml(appeal.case_id)}</strong> — ${escapeHtml(appeal.reason_text)}</p><label class="field"><span>回答理由</span><input data-registry-appeal-reason="${escapeAttribute(appeal.id)}" maxlength="1000" /></label><div class="feature-card__actions"><button class="icon-button icon-button--primary" type="button" data-action="review-guard-abuse-appeal" data-appeal-id="${escapeAttribute(appeal.id)}" data-appeal-decision="accept">受理</button><button class="icon-button icon-button--ghost" type="button" data-action="review-guard-abuse-appeal" data-appeal-id="${escapeAttribute(appeal.id)}" data-appeal-decision="reject">棄却</button></div></div>`;
}

function guardSafeEvidenceUrl(value) {
  try {
    const url = new URL(String(value ?? ""));
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

async function submitGuardAbuseReport(formElement) {
  const data = new FormData(formElement);
  const sourceGuildId = String(data.get("source_guild_id") ?? "");
  const subjectUserId = normalizeGuardModerationIds(data.get("subject_user_id"))[0] ?? "";
  const reasonText = String(data.get("reason_text") ?? "").trim();
  const reportedAltUserIds = normalizeGuardModerationIds(data.get("reported_alt_user_ids"));
  if (reportedAltUserIds.length > 20) {
    state.guard.abuseRegistry.error = "別アカウントIDは20件までです。";
    render();
    return;
  }
  if (!guardConfigurableGuilds().some((guild) => guild.id === sourceGuildId) || !subjectUserId || !reasonText || data.get("confirmed") !== "on") {
    state.guard.abuseRegistry.error = "サーバー、対象ユーザーID、具体的な理由、確認チェックを入力してください。";
    render();
    return;
  }
  if (!window.confirm("この内容をGuardオーナーの審査へ送ります。虚偽報告でないことをもう一度確認してください。")) {
    return;
  }
  await mutateGuardAbuseRegistry("/abuse-registry/cases", {
    source_guild_id: sourceGuildId,
    subject_user_id: subjectUserId,
    reason_code: String(data.get("reason_code") ?? "other"),
    reason_text: reasonText,
    evidence: [],
    reported_alt_user_ids: reportedAltUserIds,
    idempotency_key: guardRegistryIdempotencyKey("case"),
  }, "荒らし報告を審査へ送りました。承認されるまでは全体拒否に反映されません。");
}

async function directRegisterGuardAbuseUser(formElement) {
  const registry = state.guard.abuseRegistry;
  if (!registry.is_owner) {
    return;
  }
  const data = new FormData(formElement);
  const subjectUserId = normalizeGuardModerationIds(data.get("subject_user_id"))[0] ?? "";
  const sourceGuild = activeGuardSelectedGuild() ?? guardConfigurableGuilds()[0] ?? null;
  if (!subjectUserId || !sourceGuild) {
    registry.error = "有効なDiscordユーザーIDと管理記録用サーバーが必要です。";
    render();
    return;
  }
  if (!window.confirm(`${subjectUserId} を申請なしで荒らし登録します。ユーザーIDに間違いがないことを確認しましたか？`)) {
    return;
  }
  const saved = await mutateGuardAbuseRegistry("/abuse-registry/direct", {
    source_guild_id: sourceGuild.id,
    subject_user_id: subjectUserId,
    idempotency_key: guardRegistryIdempotencyKey("direct"),
  }, `${subjectUserId} を直接登録しました。`);
  if (saved) {
    formElement.reset();
  }
}

async function submitGuardAbuseAppeal(formElement) {
  const caseId = String(formElement.dataset.caseId ?? "");
  const data = new FormData(formElement);
  const reasonText = String(data.get("reason_text") ?? "").trim();
  if (!caseId || !reasonText) {
    state.guard.abuseRegistry.error = "異議申し立ての理由を入力してください。";
    render();
    return;
  }
  await mutateGuardAbuseRegistry("/abuse-registry/appeals", {
    case_id: caseId,
    reason_text: reasonText,
    idempotency_key: guardRegistryIdempotencyKey("appeal"),
  }, "異議申し立てを送信しました。");
}

async function reviewGuardAbuseCase(actionElement) {
  if (!state.guard.abuseRegistry.is_owner) {
    return;
  }
  const caseId = String(actionElement.dataset.caseId ?? "");
  const action = String(actionElement.dataset.reviewAction ?? "");
  const allowed = ["approve", "reject", "revoke", "add_alt", "remove_alt"];
  if (!caseId || !allowed.includes(action)) {
    return;
  }
  const reasonInput = document.querySelector(`[data-registry-review-reason="${CSS.escape(caseId)}"]`);
  const reason = reasonInput instanceof HTMLInputElement ? reasonInput.value.trim() : "";
  if (!reason) {
    state.guard.abuseRegistry.error = "審査・変更の理由を入力してください。";
    render();
    return;
  }
  const altInput = document.querySelector(`[data-registry-alt-id="${CSS.escape(caseId)}"]`);
  const altUserId = action === "remove_alt"
    ? String(actionElement.dataset.altId ?? "")
    : normalizeGuardModerationIds(altInput instanceof HTMLInputElement ? altInput.value : "")[0] ?? "";
  if (["add_alt", "remove_alt"].includes(action) && !altUserId) {
    state.guard.abuseRegistry.error = "別アカウントのDiscordユーザーIDを入力してください。";
    render();
    return;
  }
  const labels = { approve: "承認して全体拒否へ反映", reject: "報告を却下", revoke: "承認済み登録を取消", add_alt: "別アカウントを追加", remove_alt: "別アカウントを削除" };
  if (!window.confirm(`${labels[action]}します。対象IDと報告内容を確認しましたか？`)) {
    return;
  }
  const body = { action, reason };
  if (action === "approve") {
    const expires = document.querySelector(`[data-registry-expires-at="${CSS.escape(caseId)}"]`);
    body.alt_user_ids = [...document.querySelectorAll(`[data-registry-approved-alt="${CSS.escape(caseId)}"]:checked`)]
      .map((input) => input instanceof HTMLInputElement ? input.value : "")
      .filter(Boolean);
    body.capture_existing_fingerprints = true;
    if (expires instanceof HTMLInputElement && expires.value) {
      body.expires_at = new Date(expires.value).toISOString();
    }
  } else if (["add_alt", "remove_alt"].includes(action)) {
    body.alt_user_id = altUserId;
  }
  await mutateGuardAbuseRegistry(`/abuse-registry/cases/${encodeURIComponent(caseId)}/review`, body, `${labels[action]}しました。`);
}

async function reviewGuardAbuseAppeal(actionElement) {
  if (!state.guard.abuseRegistry.is_owner) {
    return;
  }
  const appealId = String(actionElement.dataset.appealId ?? "");
  const decision = String(actionElement.dataset.appealDecision ?? "");
  const reasonInput = document.querySelector(`[data-registry-appeal-reason="${CSS.escape(appealId)}"]`);
  const reviewReason = reasonInput instanceof HTMLInputElement ? reasonInput.value.trim() : "";
  if (!appealId || !["accept", "reject"].includes(decision) || !reviewReason) {
    state.guard.abuseRegistry.error = "異議申し立てへの回答理由を入力してください。";
    render();
    return;
  }
  if (!window.confirm(`異議申し立てを${decision === "accept" ? "受理" : "棄却"}します。よろしいですか？`)) {
    return;
  }
  await mutateGuardAbuseRegistry(`/abuse-registry/appeals/${encodeURIComponent(appealId)}/review`, {
    decision,
    review_reason: reviewReason,
  }, `異議申し立てを${decision === "accept" ? "受理" : "棄却"}しました。`);
}

function addGuardModerationTrustId(scope, fieldId) {
  if (!GUARD_MODERATION_TRUST_FIELDS.some((field) => field.id === fieldId)) {
    return;
  }
  const input = document.querySelector(`[data-guard-trust-input="${CSS.escape(`${scope}:${fieldId}`)}"]`);
  const additions = normalizeGuardModerationIds(input instanceof HTMLInputElement ? input.value : "");
  if (!additions.length) {
    state.guard.moderationError = "DiscordのIDを数字で入力してください。";
    render();
    return;
  }
  const form = normalizeGuardModerationForm(state.guard.moderationForm);
  if (scope === "guild") {
    form[fieldId] = normalizeGuardModerationIds([...form[fieldId], ...additions]);
  } else if (form.features[scope]) {
    form.features[scope] = normalizeGuardModerationFeatureSettings(scope, {
      ...form.features[scope],
      [fieldId]: [...form.features[scope][fieldId], ...additions],
    });
  } else {
    return;
  }
  state.guard.moderationForm = form;
  state.guard.moderationError = null;
  updateDirtyState("guardModeration");
  render();
}

function removeGuardModerationTrustId(scope, fieldId, id) {
  if (!GUARD_MODERATION_TRUST_FIELDS.some((field) => field.id === fieldId)) {
    return;
  }
  const normalizedId = String(id ?? "");
  const form = normalizeGuardModerationForm(state.guard.moderationForm);
  if (scope === "guild") {
    form[fieldId] = form[fieldId].filter((item) => item !== normalizedId);
  } else if (form.features[scope]) {
    form.features[scope] = normalizeGuardModerationFeatureSettings(scope, {
      ...form.features[scope],
      [fieldId]: form.features[scope][fieldId].filter((item) => item !== normalizedId),
    });
  } else {
    return;
  }
  state.guard.moderationForm = form;
  state.guard.moderationError = null;
  updateDirtyState("guardModeration");
  render();
}

function renderGuardModerationIdListField(scope, field, values) {
  const ids = normalizeGuardModerationIds(values);
  const inputId = `guard-trust-${scope}-${field.id}`;
  return `
    <div class="field guard-moderation-channel-field guard-moderation-id-field">
      <span>${escapeHtml(field.label)}</span>
      <div class="guard-moderation-add-list auto-rules">
        <div class="auto-rules__header">
          <input id="${escapeAttribute(inputId)}" type="text" inputmode="numeric" data-guard-trust-input="${escapeAttribute(scope)}:${escapeAttribute(field.id)}" placeholder="Discordの${escapeAttribute(field.singular)}ID" />
          <button class="icon-button icon-button--ghost" type="button" data-action="add-guard-moderation-trust-id" data-guard-trust-scope="${escapeAttribute(scope)}" data-guard-trust-field="${escapeAttribute(field.id)}">
            ${icon("plus")}<span>追加</span>
          </button>
        </div>
      </div>
      <div class="guard-moderation-channel-list" role="list">
        ${ids.length
          ? ids.map((id) => `
            <button class="guard-moderation-channel-chip" type="button" data-action="remove-guard-moderation-trust-id" data-guard-trust-scope="${escapeAttribute(scope)}" data-guard-trust-field="${escapeAttribute(field.id)}" data-guard-trust-id="${escapeAttribute(id)}" title="信頼リストから外す">
              <span>${escapeHtml(id)}</span>${icon("trash")}
            </button>
          `).join("")
          : `<span class="guard-moderation-channel-empty">未登録</span>`}
      </div>
    </div>
  `;
}

function renderGuardModerationRuleSelector(featureId, selectedLevel) {
  const prefixes = GUARD_MODERATION_RULE_PREFIXES[featureId] ?? [];
  const levels = state.guard.moderationCatalog.levels;
  const rules = state.guard.moderationCatalog.rules;
  if (!levels.length) {
    return "";
  }
  const rows = levels.map((level) => {
    const values = isObject(rules) && isObject(rules[level.id]) ? rules[level.id] : {};
    const entries = Object.entries(values).filter(([key, value]) =>
      prefixes.some((prefix) => key.startsWith(prefix)) && Number.isFinite(Number(value)),
    );
    const condition = entries.length
      ? entries.map(([key, value]) => `${guardModerationRuleLabel(key)}: ${guardModerationRuleValue(key, value)}`).join(" / ")
      : level.description || "このペースの検知条件を使用します。";
    const selected = level.id === selectedLevel;
    return `
      <label class="guard-rule-level ${selected ? "guard-rule-level--selected" : ""}">
        <input type="radio" name="guard-moderation-level-${escapeAttribute(featureId)}" value="${escapeAttribute(level.id)}" data-guard-moderation-feature="${escapeAttribute(featureId)}" data-guard-moderation-field="level" ${selected ? "checked" : ""} />
        <span class="guard-rule-level__copy">
          <span class="guard-rule-level__header">
            <strong>${escapeHtml(level.label)}</strong>
            <em>${selected ? "選択中" : "選択する"}</em>
          </span>
          <span class="guard-rule-level__condition">${escapeHtml(condition)}</span>
        </span>
      </label>
    `;
  });
  return `
    <fieldset class="field guard-moderation-rule-selector">
      <legend>検知ペースと実際の条件</legend>
      <p>条件カードを押して選択します。短時間・低い上限ほど厳しい設定です。</p>
      <div class="guard-rule-options">${rows.join("")}</div>
    </fieldset>
  `;
}

function guardModerationRuleLabel(key) {
  if (key.endsWith("_burst_window")) return "瞬間監視時間";
  if (key.endsWith("_duplicate_window")) return "同文監視時間";
  if (key.endsWith("_slow_window")) return "ゆっくり連投の監視時間";
  if (key.endsWith("_window")) return "監視時間";
  if (key.endsWith("_burst_limit")) return "瞬間上限";
  if (key.endsWith("_duplicate_limit")) return "同文上限";
  if (key.endsWith("_similar_limit")) return "類似文上限";
  if (key.endsWith("_cross_channel_limit")) return "複数チャンネル上限";
  if (key.endsWith("_message_limit")) return "メッセージ上限";
  if (key.endsWith("_slow_limit")) return "ゆっくり連投上限";
  if (key.endsWith("_limit")) return "回数上限";
  return key;
}

function guardModerationPayload(form) {
  const normalized = normalizeGuardModerationForm(form);
  return {
    guild_id: normalized.guild_id,
    external_apps_blocked: normalized.external_apps_blocked,
    ...Object.fromEntries(GUARD_MODERATION_TRUST_FIELDS.map((field) => [field.id, normalized[field.id]])),
    features: Object.fromEntries(Object.entries(normalized.features).map(([featureId, settings]) => {
      const { target_channel_ids: _legacyTargetChannelIds, ...canonical } = settings;
      return [featureId, canonical];
    })),
  };
}

function guardModerationRuleValue(key, value) {
  const numeric = Number(value);
  return key.includes("window") ? `${numeric}秒` : `${numeric}回`;
}

function renderAuditLogPanel(productId) {
  const product = normalizeAuditProduct(productId);
  const guild = selectedAuditGuild(product);
  if (!guild) {
    return `
      <section class="settings-panel empty-state" aria-label="変更ログ">
        ${icon("history")}
        <strong>サーバーを選択してください。</strong>
        <span>管理権限があるサーバーを選ぶと、アクセスと設定変更の履歴を確認できます。</span>
      </section>
    `;
  }

  const audit = auditLogState(product);
  const currentGuild = audit.guildId === guild.id;
  const logs = currentGuild ? audit.logs : [];
  const loading = currentGuild && audit.loading;
  const error = currentGuild ? audit.error : null;
  const loadedAt = currentGuild ? audit.loadedAt : null;
  return `
    <section class="settings-panel audit-log-panel" aria-label="${escapeAttribute(guild.name)}の変更ログ">
      <div class="settings-panel__header">
        <div class="panel-heading">${icon("history")}<h2>変更ログ</h2></div>
        <div class="settings-panel__header-actions">
          <span class="feature-status ${logs.length ? "feature-status--on" : ""}">${logs.length}件</span>
          <button class="icon-button icon-button--ghost audit-log-refresh ${loading ? "audit-log-refresh--loading" : ""}" type="button" data-action="audit-log-refresh" data-audit-product="${escapeAttribute(product)}" ${loading ? "disabled" : ""}>
            ${icon("refresh")}<span>${loading ? "更新中" : "再読み込み"}</span>
          </button>
        </div>
      </div>
      <div class="audit-log-summary">
        <span>${icon("server")}<strong>${escapeHtml(guild.name)}</strong></span>
        <small>${loadedAt ? `最終更新 ${escapeHtml(formatDateTime(loadedAt))}` : "最新100件を表示します"}</small>
      </div>
      ${error ? `<div class="status-banner status-banner--error" role="alert">${icon("alert")}<span>${escapeHtml(error)}</span></div>` : ""}
      ${loading && !logs.length ? renderAuditLogLoading() : ""}
      ${!loading && !error && !logs.length ? `
        <div class="empty-state audit-log-empty">
          ${icon("history")}
          <strong>変更ログはまだありません。</strong>
          <span>ダッシュボードへのアクセスや設定の保存が行われると、ここに表示されます。</span>
        </div>
      ` : ""}
      ${logs.length ? `<div class="audit-log-list" aria-live="polite">${logs.map(renderAuditLogRow).join("")}</div>` : ""}
    </section>
  `;
}

function renderAuditLogLoading() {
  return `
    <div class="empty-state audit-log-loading" aria-live="polite">
      ${icon("refresh")}
      <strong>変更ログを読み込み中です。</strong>
      <span>最新のアクセスと設定変更を取得しています。</span>
    </div>
  `;
}

function renderAuditLogRow(log) {
  const username = String(log.actor_username || "不明なユーザー");
  const userId = String(log.actor_discord_user_id || "未取得");
  const actionLabel = auditActionLabel(log.action);
  const actionTone = String(log.action).includes("access") ? "access" : "change";
  const createdAt = log.created_at ? String(log.created_at) : "";
  return `
    <article class="audit-log-row">
      <div class="audit-log-row__actor">
        ${
          log.actor_avatar_url
            ? `<img class="audit-log-row__avatar" src="${escapeAttribute(log.actor_avatar_url)}" alt="" loading="lazy" />`
            : `<span class="audit-log-row__avatar audit-log-row__avatar--fallback">${escapeHtml(username.slice(0, 1) || "?")}</span>`
        }
        <div class="audit-log-row__identity">
          <strong>${escapeHtml(username)}</strong>
          <code>ユーザーID ${escapeHtml(userId)}</code>
        </div>
      </div>
      <div class="audit-log-row__content">
        <strong class="audit-log-row__content-label">変更内容</strong>
        ${renderAuditLogDetails(log, actionLabel)}
      </div>
      <div class="audit-log-row__meta">
        <span class="audit-log-action audit-log-action--${actionTone}">${escapeHtml(actionLabel)}</span>
        <time ${createdAt ? `datetime="${escapeAttribute(createdAt)}"` : ""}>${escapeHtml(formatDateTime(log.created_at))}</time>
      </div>
    </article>
  `;
}

function renderAuditLogDetails(log, actionLabel) {
  const result = auditLogChanges(log.before_json, log.after_json);
  if (!result.changes.length) {
    const message = String(log.action).includes("access")
      ? "このサーバーのダッシュボードを開きました。"
      : `${actionLabel}を行いました。設定値の差分はありません。`;
    return `<p class="audit-log-row__description">${escapeHtml(message)}</p>`;
  }
  return `
    <ul class="audit-log-diff-list">
      ${result.changes.map(renderAuditLogChange).join("")}
      ${result.omitted > 0 ? `<li class="audit-log-diff-list__more">ほか ${result.omitted} 件の変更</li>` : ""}
    </ul>
  `;
}

function renderAuditLogChange(change) {
  return `
    <li>
      <strong>${escapeHtml(auditFieldLabel(change.path))}</strong>
      <span class="audit-log-diff-value ${change.beforeMissing ? "audit-log-diff-value--empty" : ""}">${escapeHtml(change.beforeMissing ? "未設定" : formatAuditValue(change.before))}</span>
      <span class="audit-log-diff-arrow" aria-hidden="true">→</span>
      <span class="audit-log-diff-value ${change.afterMissing ? "audit-log-diff-value--empty" : ""}">${escapeHtml(change.afterMissing ? "未設定" : formatAuditValue(change.after))}</span>
    </li>
  `;
}

function auditLogChanges(beforeValue, afterValue) {
  const before = new Map();
  const after = new Map();
  if (beforeValue !== null && beforeValue !== undefined) {
    flattenAuditValue(beforeValue, "", before);
  }
  if (afterValue !== null && afterValue !== undefined) {
    flattenAuditValue(afterValue, "", after);
  }
  const paths = [...new Set([...before.keys(), ...after.keys()])].sort((left, right) => left.localeCompare(right, "ja"));
  const allChanges = paths
    .filter((path) => !auditValuesEqual(before.get(path), after.get(path)) || before.has(path) !== after.has(path))
    .map((path) => ({
      path,
      before: before.get(path),
      after: after.get(path),
      beforeMissing: !before.has(path),
      afterMissing: !after.has(path),
    }));
  const changes = allChanges.slice(0, 40);
  return { changes, omitted: allChanges.length - changes.length };
}

function flattenAuditValue(value, path, output, depth = 0) {
  if (isObject(value) && !Array.isArray(value) && depth < 5) {
    const keys = Object.keys(value).filter((key) => !AUDIT_IGNORED_FIELDS.has(key));
    if (keys.length) {
      keys.forEach((key) => {
        const nextPath = path ? `${path}.${key}` : key;
        flattenAuditValue(value[key], nextPath, output, depth + 1);
      });
      return;
    }
  }
  output.set(path || "value", value);
}

function auditValuesEqual(left, right) {
  if (Object.is(left, right)) {
    return true;
  }
  try {
    return JSON.stringify(left) === JSON.stringify(right);
  } catch {
    return false;
  }
}

function auditActionLabel(action) {
  const normalized = String(action ?? "").trim().toLowerCase();
  if (AUDIT_ACTION_LABELS[normalized]) {
    return AUDIT_ACTION_LABELS[normalized];
  }
  const tokenLabels = {
    dashboard: "ダッシュボード",
    access: "アクセス",
    guild: "サーバー",
    settings: "設定",
    features: "機能設定",
    guard: "Guard",
    verification: "認証",
    invitation: "招待リンク",
    "operator-notices": "運営からのお知らせ",
    moderation: "荒らし対策",
    logging: "ログ機能",
    risk: "危険度判断",
    update: "保存",
    saved: "保存",
  };
  const labels = normalized.split(/[._-]+/).filter(Boolean).map((token) => tokenLabels[token] ?? token);
  return labels.length ? labels.join(" / ") : "ダッシュボード操作";
}

function auditFieldLabel(path) {
  const segments = String(path || "value").split(".").filter(Boolean);
  return segments.map((segment) => auditFieldSegmentLabel(segment)).join(" / ");
}

function auditFieldSegmentLabel(segment) {
  if (AUDIT_FIELD_LABELS[segment]) {
    return AUDIT_FIELD_LABELS[segment];
  }
  const moderationFeature = GUARD_MODERATION_FEATURES.find((feature) => feature.id === segment);
  if (moderationFeature) {
    return moderationFeature.label;
  }
  const loggingEvent = GUARD_LOGGING_EVENTS.find((event) => event.id === segment);
  if (loggingEvent) {
    return loggingEvent.label;
  }
  return String(segment).replace(/[_-]+/g, " ");
}

function formatAuditValue(value) {
  if (value === null || value === undefined || value === "") {
    return "未設定";
  }
  if (typeof value === "boolean") {
    return value ? "有効" : "無効";
  }
  if (typeof value === "string") {
    return AUDIT_VALUE_LABELS[value.toLowerCase()] ?? value;
  }
  if (Array.isArray(value)) {
    if (!value.length) {
      return "なし";
    }
    if (value.every((item) => ["string", "number", "boolean"].includes(typeof item))) {
      return value.map((item) => formatAuditValue(item)).join("、");
    }
    return `${value.length}件: ${safeAuditJson(value)}`;
  }
  if (isObject(value)) {
    return safeAuditJson(value);
  }
  return String(value);
}

function safeAuditJson(value) {
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

function renderWorkspaceContent() {
  const view = activeSettingsView();
  if (view === "audit") {
    return renderAuditLogPanel("one");
  }
  if (view === "user") {
    return renderUserPage();
  }
  if (view === "host") {
    return renderHostAdminPanel();
  }
  return view === "tts" ? renderSettingsForm() : renderFeatureSettingsForm();
}

function activeSettingsPage() {
  if (state.activePage === USER_PAGE.id) {
    return USER_PAGE;
  }
  const pages = visibleSettingsPages();
  return pages.find((page) => page.id === state.activePage) ?? pages[0] ?? SETTINGS_PAGES[0];
}

function activeSettingsView() {
  return activeSettingsPage().view;
}

function renderFunctionSidebar() {
  const page = activeSettingsPage();
  const open = Boolean(state.functionPickerOpen);
  return `
    <aside class="function-sidebar ${open ? "function-sidebar--open" : ""}" aria-label="機能メニュー">
      ${renderFunctionPickerButton(page, open, "function-sidebar-items", `data-tab="${escapeAttribute(page.id)}"`)}
      <div class="function-sidebar__label"><span class="rail-step" aria-hidden="true">2</span>設定する機能</div>
      <div class="function-sidebar__items" id="function-sidebar-items" role="tablist" aria-label="設定ページ">
        ${renderGroupedNavItems("one", visibleSettingsPages(), renderFunctionNavItem)}
      </div>
    </aside>
  `;
}

// スマホでは機能一覧を畳み、今の機能を大きなボタンで見せる。押すと一覧が開く。
// stickerAttribute は色分け用（data-tab / data-guard-feature と同じ値）で、ボタン自体の動作には使わない。
function renderFunctionPickerButton(item, open, controlsId, stickerAttribute) {
  const stickerData = stickerAttribute.replace(/^data-(tab|guard-feature)=/, "data-sticker-$1=");
  return `
    <button class="function-sidebar__current" type="button" data-action="toggle-function-picker" aria-expanded="${open}" aria-controls="${escapeAttribute(controlsId)}" ${stickerData}>
      <span class="rail-step" aria-hidden="true">2</span>
      ${icon(item.icon)}
      <span class="function-sidebar__current-copy">
        <small>設定する機能</small>
        <strong>${escapeHtml(item.label)}</strong>
      </span>
      <span class="guild-switcher__action">${open ? "閉じる" : "変更"}${icon(open ? "chevronUp" : "chevronDown")}</span>
    </button>
  `;
}

function renderFunctionNavItem(page) {
  const active = activeSettingsPage().id === page.id;
  const badge = oneNavFeatureStatus(page.id);
  return `
    <div class="function-nav-entry">
      <button class="function-nav-item ${active ? "function-nav-item--active" : ""}" type="button" role="tab" aria-selected="${active}" data-tab="${page.id}">
        ${icon(page.icon)}
        <span class="function-nav-item__body">
          <strong>${escapeHtml(page.label)}</strong>
          <span>${escapeHtml(page.description)}</span>
        </span>
        ${renderNavStatusBadge(badge)}
      </button>
    </div>
  `;
}

function renderGuildList() {
  const manageableGuilds = state.guilds.filter(oneGuildConfigurable);
  const installableGuilds = state.guilds.filter(oneGuildInstallable);
  const unknownGuilds = state.guilds.filter(oneGuildUnknown);
  const guild = selectedGuild();
  const guildListExpanded = !state.guildListCollapsed;
  const listUnavailable = guildListUnavailable();
  return `
    <aside class="guild-list ${state.guildListCollapsed ? "guild-list--collapsed" : ""}" aria-label="Discordサーバー">
      <div class="guild-list__header">
        <div class="panel-heading">
          <h2><span class="rail-step" aria-hidden="true">1</span>設定するサーバー</h2>
        </div>
      </div>
      ${renderGuildSwitcher({
        iconHtml: guild ? renderGuildIcon(guild) : "",
        name: guild?.name ?? "サーバー未選択",
        meta: listUnavailable
          ? "サーバー一覧を取得できていません"
          : `設定できるサーバー ${manageableGuilds.length}件${installableGuilds.length ? `・BOT未導入 ${installableGuilds.length}件` : ""}${unknownGuilds.length ? `・要再確認 ${unknownGuilds.length}件` : ""}`,
        expanded: guildListExpanded,
        controlsId: "guild-list-body",
      })}
      ${renderGuildListStatus("one")}
      <div class="guild-list__body" id="guild-list-body">
        ${listUnavailable ? renderGuildListUnavailable() : `
          ${renderGuildSection(
            "設定可能",
            manageableGuilds.length,
            manageableGuilds.length > 0
              ? manageableGuilds.map(renderManageableGuild).join("")
              : `<div class="empty-state">${escapeHtml(
                  installableGuilds.length
                    ? "BOTを導入したサーバーがまだありません。「BOT未導入」から招待し、導入後に「一覧を再確認」を押してください。"
                    : unknownGuilds.length
                      ? "BOTの参加状態を確認できたサーバーがありません。少し待ってから「一覧を再確認」を押してください。"
                      : "BOTが入っていて管理権限があるサーバーがありません。",
                )}</div>`,
          )}
          ${renderGuildSection(
            "BOT未導入",
            installableGuilds.length,
            installableGuilds.length > 0
              ? installableGuilds.map((item) => renderInstallableGuild(item, "one")).join("")
              : `<div class="empty-state">導入待ちのサーバーはありません。</div>`,
          )}
          ${unknownGuilds.length > 0
            ? renderGuildSection(
                "参加状態を確認できません",
                unknownGuilds.length,
                unknownGuilds.map((item) => renderUnknownBotGuild(item, "one")).join(""),
                { hint: "BOTの参加状態を一時的に確認できませんでした。未導入とは限りません。少し待ってから再確認してください。", tone: "warn" },
              )
            : ""}
        `}
      </div>
    </aside>
  `;
}

// タブレット・スマホでは一覧を畳み、選択中のサーバーを大きなボタンで見せる。押すと一覧が開く。
function renderGuildSwitcher({ iconHtml, name, meta, expanded, controlsId }) {
  return `
    <button class="guild-switcher" type="button" data-action="toggle-guild-list" aria-expanded="${expanded}" aria-controls="${escapeAttribute(controlsId)}">
      <span class="rail-step" aria-hidden="true">1</span>
      ${iconHtml || `<span class="guild-row__icon guild-row__icon--fallback" aria-hidden="true">?</span>`}
      <span class="guild-switcher__copy">
        <small>設定するサーバー</small>
        <strong>${escapeHtml(name)}</strong>
        <span>${escapeHtml(meta)}</span>
      </span>
      <span class="guild-switcher__action">${expanded ? "閉じる" : "変更"}${icon(expanded ? "chevronUp" : "chevronDown")}</span>
    </button>
  `;
}

function renderGuildSection(title, count, body, options = {}) {
  const tone = options.tone ? ` guild-section--${escapeAttribute(options.tone)}` : "";
  return `
    <section class="guild-section${tone}">
      <div class="guild-section__title">
        <span>${title}</span>
        <strong>${count}</strong>
      </div>
      ${options.hint ? `<p class="guild-section__hint">${escapeHtml(options.hint)}</p>` : ""}
      <div class="guild-list__items">${body}</div>
    </section>
  `;
}

function renderManageableGuild(guild) {
  const held = guildListHeldFor("one", guild.id);
  return `
    <button class="guild-row ${state.selectedGuildId === guild.id ? "guild-row--selected" : ""} ${held ? "guild-row--held" : ""}" type="button" data-guild-id="${escapeAttribute(guild.id)}" ${state.saving ? "disabled" : ""}>
      ${renderGuildIcon(guild)}
      <span class="guild-row__body">
        <span class="guild-row__name">${escapeHtml(guild.name)}</span>
        <span class="guild-row__meta">${held ? "前回の確認結果で表示中 / 再確認が必要" : "BOT導入済み / 管理権限あり"}</span>
      </span>
      ${held ? icon("alert", "最新の状態を確認できていません") : icon("shield", "管理者権限あり")}
    </button>
  `;
}

function renderInstallableGuild(guild, product = state.activeProduct) {
  const inviteUrl = safeBotInviteUrl(guild.bot_invite_url);
  const pending = state.guildList.pendingInvite;
  const invitePending = Boolean(pending && pending.product === product && pending.guildId === guild.id);
  if (!inviteUrl) {
    return `
      <div class="guild-row guild-row--invite guild-row--invite-unavailable">
        ${renderGuildIcon(guild)}
        <span class="guild-row__body">
          <span class="guild-row__name">${escapeHtml(guild.name)}</span>
          <span class="guild-row__meta">招待リンクを取得できませんでした。一覧を再確認してください</span>
        </span>
        <span class="guild-row__invite guild-row__invite--disabled" aria-hidden="true">${icon("alert")}</span>
      </div>
    `;
  }
  return `
    <a class="guild-row guild-row--invite ${invitePending ? "guild-row--invite-pending" : ""}" href="${escapeAttribute(inviteUrl)}" target="_blank" rel="noopener noreferrer" data-bot-invite-guild-id="${escapeAttribute(guild.id)}" data-bot-invite-product="${escapeAttribute(product)}" title="${escapeAttribute(`${guild.name}にBOTを招待（新しいタブで開きます）`)}">
      ${renderGuildIcon(guild)}
      <span class="guild-row__body">
        <span class="guild-row__name">${escapeHtml(guild.name)}</span>
        <span class="guild-row__meta">${invitePending ? "招待ページを開きました / 完了後にこの画面へ戻ると再確認します" : "管理権限あり / BOT導入が必要"}</span>
      </span>
      <span class="guild-row__invite">${icon("plus")}<span>招待</span></span>
    </a>
  `;
}

function renderUnknownBotGuild(guild, product = state.activeProduct) {
  const botLabel = product === "guard" ? "Guard BOT" : "BOT";
  return `
    <div class="guild-row guild-row--unknown" aria-label="${escapeAttribute(`${guild.name}の${botLabel}参加状態を確認できません（未導入とは限りません）`)}">
      ${renderGuildIcon(guild)}
      <span class="guild-row__body">
        <span class="guild-row__name">${escapeHtml(guild.name)}</span>
        <span class="guild-row__meta">管理権限あり / ${escapeHtml(botLabel)}の参加状態を確認できません</span>
      </span>
      <span class="guild-row__state" aria-hidden="true">${icon("info")}</span>
    </div>
  `;
}

function renderGuildListUnavailable() {
  return `
    <div class="empty-state guild-list__unavailable" role="alert">
      ${escapeHtml("サーバー一覧を取得できなかったため、設定できるサーバーとBOTの導入状況を表示できません。上の「一覧を再確認」から再取得してください。")}
    </div>
  `;
}

function renderGuildListStatus(product) {
  const model = guildListStatusModel(product);
  const checking = state.guildList.loading;
  const iconName = { error: "alert", warn: "alert", success: "success", info: checking ? "refresh" : "info" }[model.tone] ?? "info";
  const checkedLabel = state.guildList.checkedAt ? `最終確認 ${formatTimeOnly(state.guildList.checkedAt)}` : "未確認";
  return `
    <div class="guild-list__status guild-list__status--${escapeAttribute(model.tone)} ${checking ? "guild-list__status--busy" : ""}" role="status" aria-live="polite">
      <p class="guild-list__status-text">
        ${icon(iconName)}
        <span>
          ${escapeHtml(model.message)}
          ${model.detail ? `<small class="guild-list__status-detail">${escapeHtml(model.detail)}</small>` : ""}
        </span>
      </p>
      <div class="guild-list__status-footer">
        <small class="guild-list__status-time">${escapeHtml(checkedLabel)}</small>
        <button class="guild-list__recheck" type="button" data-action="refresh-guild-list" ${model.busy ? "disabled" : ""} ${checking ? 'aria-busy="true"' : ""}>
          ${icon("refresh")}<span>${checking ? "確認中" : model.busy ? "読み込み中" : "一覧を再確認"}</span>
        </button>
      </div>
    </div>
  `;
}

function guildListStatusModel(product) {
  const list = state.guildList;
  const busy = guildListRefreshBusy(product);
  if (list.loading) {
    return { tone: "info", busy: true, message: "サーバー一覧とBOTの参加状態を確認しています。" };
  }
  if (list.error) {
    return {
      tone: "error",
      busy,
      message: state.guilds.length
        ? "サーバー一覧を更新できませんでした。前回取得した内容を表示しています。"
        : "サーバー一覧を取得できませんでした。",
      detail: list.error,
    };
  }
  if (list.heldGuildId && list.heldProduct === product) {
    const name = list.heldGuildName || "選択中のサーバー";
    if (list.heldReason === "unsaved") {
      return {
        tone: "warn",
        busy,
        message: hasUnsavedChanges()
          ? `未保存の変更があるため、「${name}」は前回の状態のまま表示しています。保存または破棄してから再確認してください。`
          : `「${name}」の最新状態の反映を保留しています。再確認すると反映します。`,
      };
    }
    return {
      tone: "warn",
      busy,
      message: `「${name}」のBOT参加状態を今回は確認できなかったため、前回確認できた状態で表示しています。`,
    };
  }
  if (list.notice && list.notice.product === product) {
    return { tone: list.notice.tone, busy, message: list.notice.message };
  }
  const pending = activePendingInvite(product);
  if (pending) {
    return {
      tone: "info",
      busy,
      message: `「${pending.guildName}」の招待ページを開きました。導入が終わってこの画面に戻ると自動で再確認します。戻らない場合は「一覧を再確認」を押してください。`,
    };
  }
  if (product === "guard") {
    const presence = guardPresenceAvailability();
    if (!presence.complete && guardUnconfirmedGuilds().length) {
      return { tone: "warn", busy, message: `${guardPresenceUnavailableMessage(presence.reason)}未導入とは限りません。` };
    }
  } else if (state.guilds.some(oneGuildUnknown)) {
    return { tone: "warn", busy, message: "一部のサーバーでBOTの参加状態を確認できませんでした。未導入とは限りません。" };
  }
  if (list.partial) {
    return { tone: "warn", busy, message: "一部のサーバー情報を読み取れませんでした。再確認すると表示が変わる場合があります。" };
  }
  const configurableCount = product === "guard" ? guardConfigurableGuilds().length : state.guilds.filter(oneGuildConfigurable).length;
  const installableCount = product === "guard" ? guardInstallableGuilds().length : state.guilds.filter(oneGuildInstallable).length;
  if (!configurableCount && installableCount) {
    return { tone: "info", busy, message: "BOTを招待すると、ここに設定できるサーバーとして表示されます。導入後に「一覧を再確認」を押してください。" };
  }
  return { tone: "muted", busy, message: "BOTを招待した後や表示が古いときは、一覧を再確認できます。" };
}

function renderGuildIcon(guild) {
  if (guild.icon_url) {
    return `<img class="guild-row__icon" src="${escapeAttribute(guild.icon_url)}" alt="" />`;
  }
  return `<span class="guild-row__icon guild-row__icon--fallback">${escapeHtml((guild.name || "?").slice(0, 1))}</span>`;
}

// ---- サーバー一覧: BOT参加状態の判定と再確認 ----
// One の /guilds は bot_present と bot_presence（present / absent / unknown）を返す。
// 「未導入」と言い切れるのは bot_presence が absent のときだけで、unknown・項目なし・不明な値は「確認できません」に分類する。
function oneGuildBotPresence(guild) {
  if (!isObject(guild)) {
    return "unknown";
  }
  if (guild.bot_present === true) {
    return "present";
  }
  const presence = String(guild.bot_presence ?? "").trim().toLowerCase();
  if (presence === "absent") {
    return "absent";
  }
  if (presence === "present" && guild.bot_present !== false) {
    return "present";
  }
  return "unknown";
}

function oneGuildConfigurable(guild) {
  return Boolean(guild?.can_manage) && oneGuildBotPresence(guild) === "present";
}

function oneGuildInstallable(guild) {
  return Boolean(guild?.can_manage) && oneGuildBotPresence(guild) === "absent";
}

function oneGuildUnknown(guild) {
  return Boolean(guild?.can_manage) && oneGuildBotPresence(guild) === "unknown";
}

function normalizeUserGuildList(value) {
  if (!Array.isArray(value)) {
    return null;
  }
  const guilds = [];
  const seen = new Set();
  let dropped = 0;
  value.forEach((guild) => {
    const id = isObject(guild) ? String(guild.id ?? "").trim() : "";
    if (!id || seen.has(id)) {
      dropped += 1;
      return;
    }
    seen.add(id);
    guilds.push({ ...guild, id, name: String(guild.name ?? id) });
  });
  return { guilds, partial: dropped > 0 };
}

function applyInitialUserGuilds(result) {
  const normalized = result?.status === "fulfilled" ? normalizeUserGuildList(result.value) : null;
  state.guildList.loading = false;
  state.guildList.loadingProduct = null;
  if (!normalized) {
    state.guildList.error = result?.status === "rejected"
      ? formatError(result.reason, "サーバー一覧を取得できませんでした。")
      : "サーバー一覧の応答を読み取れませんでした。";
    return false;
  }
  state.guilds = normalized.guilds;
  state.guildList.error = null;
  state.guildList.partial = normalized.partial;
  state.guildList.checkedAt = new Date().toISOString();
  clearGuildListHold();
  return true;
}

function guildListUnavailable() {
  return state.guilds.length === 0 && Boolean(state.guildList.error);
}

function guildListHeldFor(product, guildId) {
  return Boolean(guildId && state.guildList.heldProduct === product && state.guildList.heldGuildId === guildId);
}

function clearGuildListHold() {
  state.guildList.heldGuildId = null;
  state.guildList.heldGuildName = "";
  state.guildList.heldProduct = null;
  state.guildList.heldReason = null;
}

function holdGuildListSelection(product, selection, reason) {
  if (state.guildList.heldProduct === product && state.guildList.heldGuildId === selection.guildId && state.guildList.heldReason === "unsaved") {
    return;
  }
  state.guildList.heldGuildId = selection.guildId;
  state.guildList.heldGuildName = selection.name;
  state.guildList.heldProduct = product;
  state.guildList.heldReason = reason;
}

function clearGuildListProductState() {
  // 保留表示と招待待ちは製品ごとに記録しているため残し、一時的な結果通知だけを消す。
  state.guildList.notice = null;
}

function cancelGuildListRefresh() {
  state.requestIds.guildList += 1;
  state.guildList.loading = false;
  state.guildList.loadingProduct = null;
}

function guildListRefreshBusy(product = state.activeProduct) {
  if (state.guildList.loading || !state.user || !getAuthToken() || authCheckingActive()) {
    return true;
  }
  return product === "guard" && Boolean(state.guard.inFlight);
}

function safeBotInviteUrl(value) {
  const raw = String(value ?? "").trim();
  if (!raw) {
    return null;
  }
  try {
    const url = new URL(raw);
    return ["https:", "http:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function activePendingInvite(product = state.activeProduct) {
  const pending = state.guildList.pendingInvite;
  if (!pending || pending.product !== product) {
    return null;
  }
  return Date.now() - pending.openedAt > GUILD_LIST_INVITE_RECHECK_WINDOW_MS ? null : pending;
}

function rememberBotInvite(product, guildId) {
  const normalizedProduct = normalizeProductId(product);
  const id = String(guildId ?? "");
  if (!normalizedProduct || !id) {
    return;
  }
  const guild = state.guilds.find((item) => item.id === id);
  state.guildList.pendingInvite = {
    product: normalizedProduct,
    guildId: id,
    guildName: String(guild?.name ?? id),
    openedAt: Date.now(),
  };
  state.guildList.notice = null;
  // リンクの既定動作（新しいタブで招待ページを開く）を妨げないよう、描画は次のタスクで行う。
  window.setTimeout(() => render(), 0);
}

function handleAuxClick(event) {
  if (event.button !== 1) {
    return;
  }
  const target = event.target instanceof Element ? event.target : null;
  const inviteEl = target?.closest("a[data-bot-invite-guild-id]");
  if (inviteEl instanceof HTMLElement) {
    rememberBotInvite(inviteEl.dataset.botInviteProduct, inviteEl.dataset.botInviteGuildId);
  }
}

function maybeRecheckGuildListAfterInvite() {
  if (document.hidden) {
    return;
  }
  const pending = state.guildList.pendingInvite;
  if (!pending) {
    return;
  }
  const now = Date.now();
  if (now - pending.openedAt > GUILD_LIST_INVITE_RECHECK_WINDOW_MS) {
    state.guildList.pendingInvite = null;
    render();
    return;
  }
  if (
    pending.product !== state.activeProduct ||
    now - pending.openedAt < GUILD_LIST_INVITE_RETURN_GRACE_MS ||
    now - state.guildList.lastAutoCheckAt < GUILD_LIST_AUTO_RECHECK_MIN_INTERVAL_MS ||
    guildListRefreshBusy(pending.product)
  ) {
    return;
  }
  state.guildList.lastAutoCheckAt = now;
  void refreshGuildList({ reason: "invite-return" });
}

function currentUserIdentity() {
  return String(state.user?.discord_user_id ?? state.user?.id ?? "");
}

function guardSavingActive() {
  const guard = state.guard;
  return Boolean(
    guard.verificationSaving ||
      guard.invitationSaving ||
      guard.operatorNoticesSaving ||
      guard.moderationSaving ||
      guard.loggingSaving ||
      guard.riskSaving,
  );
}

function configurableGuildSnapshot(product) {
  const guilds = product === "guard" ? guardConfigurableGuilds() : state.guilds.filter(oneGuildConfigurable);
  return new Map(guilds.map((guild) => [guild.id, guild.name]));
}

function captureGuildListSelection(product) {
  if (product === "guard") {
    const guild = activeGuardSelectedGuild();
    const guildId = guild?.id ?? "";
    return {
      guildId,
      name: String(guild?.name ?? guildId),
      oneEntry: guildId ? state.guilds.find((item) => item.id === guildId) ?? null : null,
      guardLiveEntry: guildId ? guardLiveGuilds().find((item) => item.id === guildId) ?? null : null,
    };
  }
  const guild = selectedGuild();
  const guildId = oneGuildConfigurable(guild) ? guild.id : "";
  return {
    guildId,
    name: String(guild?.name ?? guildId),
    oneEntry: guildId ? guild : null,
    guardLiveEntry: null,
  };
}

// 一覧の再確認。既存の /guilds（One）と Guard API の /verification/options・/status だけを使う。
// 未保存の変更や保存中の処理がある場合、選択中のサーバーとフォームは変更せず、最新状態の反映を保留する。
async function refreshGuildList(options = {}) {
  const product = state.activeProduct;
  const token = getAuthToken();
  const userId = currentUserIdentity();
  if (!state.user || !token || !userId || guildListRefreshBusy(product)) {
    return;
  }
  const requestId = state.requestIds.guildList + 1;
  state.requestIds.guildList = requestId;
  const accountRequestId = state.requestIds.account;
  const guardSession = product === "guard" ? captureGuardSessionIdentity() : null;
  const guardRequestId = state.requestIds.guard;
  const refreshGuard = Boolean(
    product === "guard" &&
      state.guard.apiBase &&
      state.guard.source === "api" &&
      state.guard.hasLoadedApiSettings,
  );
  const before = configurableGuildSnapshot(product);
  const restoreFocus = document.activeElement instanceof HTMLElement &&
    document.activeElement.dataset.action === "refresh-guild-list";
  state.guildList.loading = true;
  state.guildList.loadingProduct = product;
  state.guildList.notice = null;
  render();

  const [guildsResult, optionsResult, statusResult] = await Promise.allSettled([
    api.guilds(),
    refreshGuard ? guardFetchJson(guardApiUrl("/verification/options")) : Promise.resolve(null),
    refreshGuard ? guardFetchJson(guardApiUrl("/status")) : Promise.resolve(null),
  ]);

  // ログアウト・アカウント切替・製品切替・新しい再確認があった場合、古い応答は反映しない。
  if (
    requestId !== state.requestIds.guildList ||
    accountRequestId !== state.requestIds.account ||
    token !== getAuthToken() ||
    userId !== currentUserIdentity() ||
    product !== state.activeProduct ||
    (product === "guard" && !guardSessionIsCurrent(guardSession))
  ) {
    if (requestId === state.requestIds.guildList) {
      state.guildList.loading = false;
      state.guildList.loadingProduct = null;
      render();
    }
    return;
  }

  // 選択中のサーバーと未保存状態は、応答を待つ間の操作も含めて「今」の値で判定する。
  const selection = captureGuildListSelection(product);
  const protectSelection = product === "guard"
    ? hasUnsavedChanges() || guardSavingActive()
    : hasUnsavedChanges() || state.saving;

  const normalized = guildsResult.status === "fulfilled" ? normalizeUserGuildList(guildsResult.value) : null;
  if (normalized) {
    // 新しい一覧を反映できたときだけ、前回の保留表示を解除して判定し直す。
    clearGuildListHold();
    applyRefreshedUserGuilds(normalized.guilds, product, selection, protectSelection);
    state.guildList.error = null;
    state.guildList.partial = normalized.partial;
    state.guildList.checkedAt = new Date().toISOString();
  } else {
    state.guildList.error = guildsResult.status === "rejected"
      ? formatError(guildsResult.reason, "サーバー一覧を取得できませんでした。")
      : "サーバー一覧の応答を読み取れませんでした。";
  }

  // 再確認中に Guard の全体読み込みが始まっていたら、そちらの結果を優先する。
  if (refreshGuard && guardRequestId === state.requestIds.guard && !state.guard.inFlight) {
    applyRefreshedGuardPresence(optionsResult, statusResult, selection, protectSelection);
  }

  let followUp = null;
  if (product === "one" && !protectSelection) {
    const current = state.guilds.find((guild) => guild.id === state.selectedGuildId);
    if (!oneGuildConfigurable(current)) {
      const nextGuildId = state.guilds.find(oneGuildConfigurable)?.id ?? null;
      if (nextGuildId) {
        followUp = () => activateOneGuild(nextGuildId);
      } else {
        state.selectedGuildId = null;
      }
    }
  } else if (product === "guard" && !protectSelection) {
    hydrateGuardVerificationForm();
    hydrateGuardBotCheckForm();
    hydrateGuardSecurityForm();
    hydrateGuardInvitationForm();
    hydrateGuardOperatorNoticesForm();
    hydrateGuardModerationForm();
    hydrateGuardLoggingForm();
    hydrateGuardRiskForm();
    syncGuardAuditGuildId();
    const nextGuildId = activeGuardSelectedGuild()?.id ?? "";
    if (nextGuildId && nextGuildId !== selection.guildId) {
      followUp = () => {
        void ensureDashboardAccessLogged("guard", nextGuildId);
        if (activeGuardFeature().id === "audit-log") {
          loadActiveGuardFeatureData();
        }
      };
    }
  }

  state.guildList.notice = guildListRefreshNotice(product, before, Boolean(normalized), options);
  state.guildList.loading = false;
  state.guildList.loadingProduct = null;
  syncSupportGuildSelection();
  render();
  if (restoreFocus && (!document.activeElement || document.activeElement === document.body)) {
    root.querySelector('[data-action="refresh-guild-list"]:not(:disabled)')?.focus({ preventScroll: true });
  }
  followUp?.();
  if (product === "guard" && !refreshGuard && !state.guard.inFlight) {
    // Guard の設定がまだ読み込めていない場合は、既存の読み込み処理で参加状態も取り直す。
    void ensureGuardDashboardReady({ silent: true });
  }
}

function applyRefreshedUserGuilds(guilds, product, selection, protectSelection) {
  const nextGuilds = guilds.slice();
  const previousEntry = selection.oneEntry;
  if (selection.guildId && previousEntry) {
    const index = nextGuilds.findIndex((guild) => guild.id === selection.guildId);
    const nextEntry = index >= 0 ? nextGuilds[index] : null;
    let reason = null;
    if (product === "one" && !oneGuildConfigurable(nextEntry)) {
      if (protectSelection) {
        reason = "unsaved";
      } else if (nextEntry?.can_manage && oneGuildBotPresence(nextEntry) === "unknown") {
        // unknown は「未導入」ではないため、前回確認できた選択中サーバーの状態を残す。
        reason = "unknown";
      }
    } else if (product === "guard" && protectSelection && !nextEntry?.can_manage) {
      reason = "unsaved";
    }
    if (reason) {
      if (index >= 0) {
        nextGuilds[index] = previousEntry;
      } else {
        nextGuilds.push(previousEntry);
      }
      holdGuildListSelection(product, selection, reason);
    }
  }
  state.guilds = nextGuilds;
}

function applyRefreshedGuardPresence(optionsResult, statusResult, selection, protectSelection) {
  if (optionsResult.status === "fulfilled" && isObject(optionsResult.value)) {
    state.guard.verificationOptions = normalizeGuardVerificationOptions(optionsResult.value);
    state.guard.verificationOptionsError = null;
  } else {
    // 取得できなかった場合は前回の一覧を残しつつ、参加状態は「確認できません」として扱う。
    state.guard.verificationOptionsError = optionsResult.status === "rejected"
      ? formatError(optionsResult.reason, "Guardのサーバー情報を取得できませんでした。")
      : "Guardのサーバー情報を読み取れませんでした。";
  }
  if (statusResult.status === "fulfilled" && isObject(statusResult.value)) {
    state.guard.status = normalizeGuardStatus(statusResult.value);
    state.guard.statusFailureCount = 0;
    state.guard.statusLastSuccessAt = new Date().toISOString();
  }
  if (
    protectSelection &&
    selection.guildId &&
    selection.guardLiveEntry &&
    !guardLiveGuilds().some((guild) => guild.id === selection.guildId)
  ) {
    // 編集中のサーバーが一覧から外れても、フォームと選択は保存または破棄されるまで維持する。
    const base = state.guard.verificationOptions ?? { bot_connected: false, guilds_complete: false, guilds: [] };
    state.guard.verificationOptions = { ...base, guilds: [...base.guilds, selection.guardLiveEntry] };
    holdGuildListSelection("guard", selection, "unsaved");
  }
}

function guildListRefreshNotice(product, before, listApplied, options = {}) {
  const after = configurableGuildSnapshot(product);
  const added = [...after.keys()].filter((guildId) => !before.has(guildId));
  const pending = activePendingInvite(product);
  if (pending && after.has(pending.guildId) && !guildListHeldFor(product, pending.guildId)) {
    state.guildList.pendingInvite = null;
    return { product, tone: "success", message: `「${after.get(pending.guildId) || pending.guildName}」でBOTの導入を確認しました。設定できるサーバーに追加しました。` };
  }
  if (added.length) {
    const names = added.slice(0, 2).map((guildId) => `「${after.get(guildId)}」`).join("、");
    const rest = added.length > 2 ? ` ほか${added.length - 2}件` : "";
    return { product, tone: "success", message: `設定できるサーバーが増えました: ${names}${rest}` };
  }
  if (!listApplied) {
    return null;
  }
  if (pending) {
    if (product === "guard") {
      const presence = guardPresenceAvailability();
      return presence.complete
        ? { product, tone: "info", message: `「${pending.guildName}」ではまだGuard BOTの導入を確認できません。招待を完了してから、もう一度再確認してください。` }
        : null;
    }
    const guild = state.guilds.find((item) => item.id === pending.guildId);
    if (!guild) {
      return { product, tone: "warn", message: `「${pending.guildName}」が一覧に見つかりません。サーバーの管理権限を確認してから再確認してください。` };
    }
    if (oneGuildUnknown(guild)) {
      return { product, tone: "warn", message: `「${pending.guildName}」のBOT参加状態を確認できませんでした。未導入とは限りません。少し待ってから再確認してください。` };
    }
    return { product, tone: "info", message: `「${pending.guildName}」ではまだBOTの導入を確認できません。招待を完了してから、もう一度再確認してください。` };
  }
  if (options.reason === "manual") {
    if (product === "guard") {
      const presence = guardPresenceAvailability();
      if (!presence.complete && guardUnconfirmedGuilds().length) {
        return { product, tone: "warn", message: `再確認しましたが、${guardPresenceUnavailableMessage(presence.reason)}未導入とは限りません。` };
      }
    } else if (state.guilds.some(oneGuildUnknown)) {
      return { product, tone: "warn", message: "再確認しましたが、一部のサーバーでBOTの参加状態を確認できませんでした。未導入とは限りません。少し待ってから再確認してください。" };
    }
    return { product, tone: "success", message: "サーバー一覧を再確認しました。" };
  }
  return null;
}

function renderUserPage() {
  const playlist = state.playlist ?? normalizePlaylist(null);
  const activePanelTab = normalizedUserPanelTab();
  return `
    <section class="settings-panel user-page" aria-label="マイページ">
      <div class="user-page__grid">
        <section class="feature-card user-profile-card">
          <div class="feature-card__header">
            <div class="panel-heading">
              ${icon("user")}<h2>プロフィール</h2>
            </div>
            <span class="feature-status feature-status--on">ログイン中</span>
          </div>
          <div class="user-profile">
            ${
              state.user?.avatar_url
                ? `<img class="user-profile__avatar" src="${escapeAttribute(state.user.avatar_url)}" alt="" />`
                : `<span class="user-profile__avatar user-profile__avatar--fallback">${icon("user")}</span>`
            }
            <div>
              <strong>${escapeHtml(state.user?.username ?? "Discord User")}</strong>
              <span>ID ${escapeHtml(state.user?.discord_user_id ?? "未取得")}</span>
            </div>
          </div>
        </section>
      </div>
      ${renderUserPanelTabs(activePanelTab, playlist)}
      <div class="user-page__tab-panel" role="tabpanel" id="user-panel-${escapeAttribute(activePanelTab)}" aria-labelledby="user-panel-tab-${escapeAttribute(activePanelTab)}">
        ${activePanelTab === "activity"
          ? renderUserActivityPanel()
          : activePanelTab === "recordings"
            ? renderRecordingsPanel()
            : renderPlaylistPanel(playlist)}
      </div>
    </section>
  `;
}

function normalizedUserPanelTab() {
  return USER_PANEL_TABS.some((tab) => tab.id === state.activeUserPanelTab)
    ? state.activeUserPanelTab
    : "playlist";
}

function renderUserPanelTabs(activePanelTab, playlist) {
  const tracks = playlist.tracks ?? [];
  const period = normalizedActivityPeriod();
  const activitySummary = activityPeriodMeta(period).summary;
  return `
    <div class="user-panel-tabs" role="tablist" aria-label="マイページの表示切り替え">
      ${USER_PANEL_TABS.map((tab) => {
        const selected = activePanelTab === tab.id;
        const meta = tab.id === "playlist"
          ? `${tracks.length}曲`
          : tab.id === "recordings"
            ? `${(state.recordings ?? []).length}件`
            : activitySummary;
        return `
          <button
            id="user-panel-tab-${escapeAttribute(tab.id)}"
            class="user-panel-tab ${selected ? "user-panel-tab--active" : ""}"
            type="button"
            role="tab"
            aria-selected="${selected}"
            aria-controls="user-panel-${escapeAttribute(tab.id)}"
            data-user-panel-tab="${escapeAttribute(tab.id)}"
          >
            ${icon(tab.icon)}
            <span>${escapeHtml(tab.label)}</span>
            <strong>${escapeHtml(meta)}</strong>
          </button>
        `;
      }).join("")}
    </div>
  `;
}

function renderSupportInquiryDialog() {
  if (!state.user || !state.support.open) {
    return "";
  }
  const support = state.support;
  const product = normalizeSupportProduct(support.product);
  const requirement = normalizeSupportRequirement(support.requirement);
  const guilds = supportEligibleGuilds(product);
  const progress = supportProgress();
  const canSubmit = progress.done === progress.total;
  return `
    <div class="support-dialog-backdrop" data-support-backdrop>
      <section class="support-dialog" role="dialog" aria-modal="true" aria-labelledby="support-dialog-title">
        <div class="support-dialog__header">
          <div class="panel-heading">
            ${icon("message")}<h2 id="support-dialog-title">開発者への問い合わせ</h2>
          </div>
          <button class="support-dialog__close" type="button" data-action="close-support-inquiry" title="閉じる" aria-label="閉じる">
            ${icon("error")}
          </button>
        </div>
        <div class="support-dialog__progress" aria-label="入力進捗">
          <span data-support-progress-label>${escapeHtml(`${progress.done}/${progress.total}`)}</span>
          <div><i data-support-progress-bar style="width: ${escapeAttribute(progress.percent)}%"></i></div>
        </div>
        ${support.error ? `<p class="status-banner status-banner--error">${icon("alert")}<span>${escapeHtml(support.error)}</span></p>` : ""}
        ${support.success ? renderSupportSuccess(support.success) : ""}
        <form class="support-survey" data-support-form>
          ${renderSupportQuestion(
            "01",
            "問い合わせ先",
            `<div class="support-choice-grid support-choice-grid--products">
              ${SUPPORT_PRODUCTS.map((item) => renderSupportChoice({
                field: "product",
                value: item.id,
                label: `${item.label}の問い合わせ`,
                checked: product === item.id,
                disabled: support.sending,
              })).join("")}
            </div>`,
          )}
          ${renderSupportQuestion(
            "02",
            "対象サーバー",
            `<label class="field">
              <select class="support-survey__select" required data-native-select data-support-field="guild_id" aria-label="問い合わせ対象のサーバー" ${!guilds.length || support.sending ? "disabled" : ""}>
                <option value="">${!product ? "問い合わせ先を選択してください" : !guilds.length ? "選択できるサーバーがありません" : "サーバーを選択してください"}</option>
                ${guilds.map((guild) => `<option value="${escapeAttribute(guild.id)}" ${guild.id === support.guildId ? "selected" : ""}>${escapeHtml(guild.name)}（${escapeHtml(guild.id)}）</option>`).join("")}
              </select>
              <small>送信内容：選択したサーバー名・ID、あなたのDiscord名・ID、問い合わせ先、要件、本文。</small>
            </label>`,
          )}
          ${renderSupportQuestion(
            "03",
            "要件",
            `<div class="support-choice-grid">
              ${SUPPORT_REQUIREMENTS.map((item) => renderSupportChoice({
                field: "requirement",
                value: item.id,
                label: item.label,
                checked: requirement === item.id,
                disabled: support.sending,
              })).join("")}
            </div>
            ${supportRequiresOther() ? renderSupportOtherRequirementField(support) : ""}`,
          )}
          ${renderSupportQuestion(
            "04",
            "メッセージ",
            `<label class="field support-message-field">
              <textarea maxlength="${SUPPORT_MESSAGE_MAX_LENGTH}" rows="7" aria-label="問い合わせ本文" data-support-field="message" required placeholder="困っている内容、再現手順、希望する対応など" ${support.sending ? "disabled" : ""}>${escapeHtml(support.message)}</textarea>
            </label>`,
          )}
          <div class="support-form__footer">
            <span data-support-counter>${escapeHtml(supportMessageCounter())}</span>
            <button class="icon-button icon-button--primary" type="submit" ${!canSubmit || support.sending ? "disabled" : ""}>
              ${icon("message")}<span>${support.sending ? "送信中" : "問い合わせを送信"}</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  `;
}

function renderSupportSuccess(message) {
  return `
    <div class="support-success">
      ${icon("success")}
      <span>${escapeHtml(message)}</span>
      <button class="icon-button icon-button--ghost" type="button" data-action="reset-support-inquiry">
        ${icon("plus")}<span>別の問い合わせ</span>
      </button>
    </div>
  `;
}

function renderSupportQuestion(number, title, body) {
  return `
    <section class="support-question">
      <div class="support-question__header">
        <span>${escapeHtml(number)}</span>
        <h3>${escapeHtml(title)}</h3>
      </div>
      <div class="support-question__body">
        ${body}
      </div>
    </section>
  `;
}

function renderSupportOtherRequirementField(support) {
  return `
    <label class="field support-other-field">
      <span>その他の要件</span>
      <input type="text" maxlength="120" value="${escapeAttribute(support.requirementOther)}" data-support-field="requirement_other" placeholder="要件を入力" required ${support.sending ? "disabled" : ""} />
    </label>
  `;
}

function renderSupportChoice({ field, value, label, checked, disabled }) {
  const inputId = `support-${field}-${value}`;
  return `
    <label class="support-choice ${checked ? "support-choice--selected" : ""}" for="${escapeAttribute(inputId)}">
      <input id="${escapeAttribute(inputId)}" type="radio" name="support-${escapeAttribute(field)}" value="${escapeAttribute(value)}" data-support-field="${escapeAttribute(field)}" ${checked ? "checked" : ""} ${disabled ? "disabled" : ""} />
      <span>${escapeHtml(label)}</span>
      ${checked ? icon("success") : ""}
    </label>
  `;
}

function supportProgress() {
  const product = normalizeSupportProduct(state.support.product);
  const requirement = normalizeSupportRequirement(state.support.requirement);
  const otherReady = requirement !== "other" || Boolean(state.support.requirementOther.trim());
  const steps = [
    Boolean(product),
    Boolean(supportSelectedGuild()),
    Boolean(requirement && otherReady),
    Boolean(state.support.message.trim()),
  ];
  const done = steps.filter(Boolean).length;
  return {
    done,
    total: steps.length,
    percent: String(Math.round((done / steps.length) * 100)),
  };
}

function comparableBumpRankSettings(settings) {
  const normalized = normalizeBumpRankSettings(settings);
  const sourcesChanged = !sameStringList(normalized.active_ranking_sources, DEFAULT_ACTIVE_RANKING_SOURCES);
  const hasAnyValue = Boolean(
    normalized.channel_id
      || normalized.role_id
      || normalized.ranking_channel_id
      || normalized.reset_interval !== "none"
      || sourcesChanged,
  );
  if (!hasAnyValue) {
    return null;
  }
  return {
    channel_id: normalizeNullableString(normalized.channel_id),
    role_id: normalizeNullableString(normalized.role_id),
    reset_interval: normalized.reset_interval,
    ranking_channel_id: normalizeNullableString(normalized.ranking_channel_id),
    active_ranking_sources: normalized.active_ranking_sources,
  };
}

function supportMessageCounter() {
  return `${state.support.message.length}/${SUPPORT_MESSAGE_MAX_LENGTH}`;
}

function renderUserActivityPanel() {
  const activity = normalizeUserActivity(state.userActivity);
  const period = normalizedActivityPeriod();
  const periodMeta = activityPeriodMeta(period);
  const points = activity[period] ?? [];
  const totals = sumActivityPoints(points);
  return `
    <section class="feature-card user-activity-panel" aria-label="アクティビティ">
      <div class="feature-card__header">
        <div class="panel-heading">
          ${icon("activity")}<h2>アクティビティ</h2>
        </div>
        <button class="icon-button icon-button--ghost" type="button" data-action="user-activity-refresh" ${state.userActivityLoading ? "disabled" : ""}>
          ${icon("refresh")}<span>${state.userActivityLoading ? "更新中" : "更新"}</span>
        </button>
      </div>
      <div class="activity-period-tabs" role="tablist" aria-label="アクティビティ期間">
        ${ACTIVITY_PERIODS.map((item) => `
          <button class="activity-period-tab ${period === item.id ? "activity-period-tab--active" : ""}" type="button" role="tab" aria-selected="${period === item.id}" data-activity-period="${item.id}">
            ${escapeHtml(item.label)}
          </button>
        `).join("")}
      </div>
      <div class="activity-range-summary">
        <strong>${escapeHtml(periodMeta.summary)}</strong>
        <span>${escapeHtml(activityRangeLabel(points))}</span>
      </div>
      <div class="activity-metric-grid">
        ${renderActivityMetricCard("VC接続時間", formatActivityDuration(totals.vc_seconds), "vc_seconds", points, "activity-line--vc")}
        ${renderActivityMetricCard("送信メッセージ数", formatCompactNumber(totals.message_count), "message_count", points, "activity-line--messages")}
        ${renderActivityMetricCard("送信文字数", formatCompactNumber(totals.character_count), "character_count", points, "activity-line--characters")}
      </div>
    </section>
  `;
}

function renderRecordingsPanel() {
  const items = state.recordings ?? [];
  const loading = state.recordingsLoading && !state.recordings;
  const rows = items.map((item) => {
    const recording = item.status === "recording";
    const status = recording
      ? `<span class="feature-status feature-status--on">録音中</span>`
      : item.status === "interrupted"
        ? `<span class="feature-status">中断</span>`
        : "";
    const facts = [
      `開始 ${formatDateTime(item.started_at)}`,
      recording ? null : `長さ ${formatDuration(item.duration_seconds)}`,
      item.size_bytes != null ? formatBytes(item.size_bytes) : null,
      item.expires_at ? `${formatDateTime(item.expires_at)} に削除` : null,
    ].filter(Boolean);
    const deleting = state.recordingDeletingId === item.id;
    return `
      <li class="recording-row">
        <div class="recording-row__main">
          <strong>${escapeHtml(item.channel_name || "VC")}${status}</strong>
          <span>${escapeHtml(item.guild_name)}</span>
          <small>${escapeHtml(facts.join(" ・ "))}</small>
          ${item.end_reason ? `<small>終了理由: ${escapeHtml(item.end_reason)}</small>` : ""}
        </div>
        <div class="recording-row__actions">
          ${recording
            ? `<small>VC終了時に保存されます</small>`
            : `
              <button class="icon-button icon-button--primary" type="button" data-recording-download="${escapeAttribute(item.id)}" ${item.download_url ? "" : "disabled"}>
                ${icon("download")}<span>ダウンロード</span>
              </button>
              <button class="icon-button icon-button--ghost" type="button" data-recording-delete="${escapeAttribute(item.id)}" title="削除" aria-label="削除" ${deleting ? "disabled" : ""}>
                ${icon("trash")}<span>${deleting ? "削除中" : "削除"}</span>
              </button>
            `}
        </div>
      </li>
    `;
  }).join("");
  return `
    <section class="feature-card recordings-panel" aria-label="録音">
      <div class="feature-card__header">
        <div class="panel-heading">
          ${icon("radio")}<h2>VC録音</h2>
        </div>
        <button class="icon-button icon-button--ghost" type="button" data-action="recordings-refresh" ${state.recordingsLoading ? "disabled" : ""}>
          ${icon("refresh")}<span>${state.recordingsLoading ? "更新中" : "更新"}</span>
        </button>
      </div>
      <p class="recordings-panel__help">
        Discordで <code>/vc_record</code> を実行して録音したVCです。録音を開始した本人だけがダウンロードでき、録音終了から12時間で自動的に削除されます。
      </p>
      ${state.recordingsError ? `<p class="status-banner status-banner--error">${icon("alert")}<span>${escapeHtml(state.recordingsError)}</span></p>` : ""}
      ${loading
        ? "<p>読み込み中…</p>"
        : rows
          ? `<ul class="recording-list">${rows}</ul>`
          : "<p>保存中の録音はありません。</p>"}
    </section>
  `;
}

function normalizedActivityPeriod() {
  return ACTIVITY_PERIODS.some((item) => item.id === state.activeActivityPeriod)
    ? state.activeActivityPeriod
    : "daily";
}

function activityPeriodMeta(period) {
  return ACTIVITY_PERIODS.find((item) => item.id === period) ?? ACTIVITY_PERIODS[0];
}

function activityRangeLabel(points) {
  if (!points.length) {
    return "記録なし";
  }
  const first = points[0];
  const latest = points.at(-1);
  const firstLabel = first.label || first.start_date || "--";
  const latestLabel = latest?.label || latest?.end_date || "--";
  return firstLabel === latestLabel ? latestLabel : `${firstLabel} - ${latestLabel}`;
}

function renderActivityMetricCard(title, value, metric, points, lineClass) {
  const latest = points.at(-1);
  return `
    <article class="activity-metric-card">
      <div class="activity-metric-card__header">
        <span>${escapeHtml(title)}</span>
        <strong>${escapeHtml(value)}</strong>
      </div>
      ${renderActivitySparkline(points, metric, lineClass)}
      <div class="activity-metric-card__footer">
        <span>${escapeHtml(points[0]?.label ?? "--")}</span>
        <span>${escapeHtml(latest?.label ?? "--")}</span>
      </div>
    </article>
  `;
}

function renderActivitySparkline(points, metric, lineClass) {
  const linePoints = activitySparklinePoints(points, metric);
  const [pointX, pointY] = linePoints.split(",");
  return `
    <svg class="activity-sparkline" viewBox="0 0 320 110" role="img" aria-label="アクティビティ推移">
      <path class="activity-grid-line" d="M14 18 H306 M14 55 H306 M14 92 H306"></path>
      <polyline class="activity-line ${lineClass}" points="${escapeAttribute(linePoints)}"></polyline>
      ${points.length === 1 ? `<circle class="activity-line ${lineClass}" cx="${pointX}" cy="${pointY}" r="4"></circle>` : ""}
    </svg>
  `;
}

function renderPlaylistImportProgress(progress) {
  if (!progress) {
    return "";
  }
  const isUpload = progress.source === "upload";
  const unit = isUpload ? "件" : "曲";
  const total = Number.isFinite(progress.total) && progress.total > 0 ? progress.total : null;
  const processed = Math.max(0, Math.min(total ?? Number.MAX_SAFE_INTEGER, Number(progress.processed) || 0));
  const percent = total ? Math.round((processed / total) * 100) : 0;
  const provider = progress.provider || (isUpload ? "音声ファイル" : "プレイリスト");
  const isDiscovering = ["discovering", "resolving"].includes(progress.phase);
  const isPartial = progress.phase === "partial";
  const isComplete = progress.phase === "complete" || isPartial;
  const isFailed = progress.phase === "failed";
  const heading = isPartial
    ? provider + "の取込は一部完了"
    : isComplete
    ? provider + "の取込が完了"
    : isFailed
      ? provider + "の取込を完了できませんでした"
      : isDiscovering
        ? provider + "の曲数を確認中"
        : isUpload
          ? "音声ファイルを登録中"
          : provider + "の曲を登録中";
  const counter = isComplete
    ? total ? total + "/" + total + unit + "を処理済み" : "取込完了"
    : total ? processed + "/" + total + unit + "を処理済み" : "曲数を確認中";
  const currentTitle = isPartial
    ? "一部の曲は追加できませんでした。"
    : isComplete
    ? "すべての曲の登録処理が完了しました。"
    : isFailed
      ? "進捗を確認し、もう一度お試しください。"
      : progress.currentTitle
        ? "現在: " + progress.currentTitle
        : isDiscovering
          ? "公開プレイリストの曲情報を取得しています。"
          : "曲を順番に登録しています。";
  const resultCounts = [
    progress.importedCount > 0 ? "登録 " + progress.importedCount + unit : "",
    progress.skippedCount > 0 ? "追加できなかった曲 " + progress.skippedCount + unit : "",
  ].filter(Boolean).join(" · ");
  const valueAttributes = total
    ? `aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${processed}"`
    : `aria-valuetext="曲数を確認中"`;
  const statusClass = [
    "playlist-import-progress",
    total ? "" : "playlist-import-progress--indeterminate",
    isComplete ? "playlist-import-progress--complete" : "",
    isPartial ? "playlist-import-progress--partial" : "",
    isFailed ? "playlist-import-progress--failed" : "",
  ].filter(Boolean).join(" ");
  const ariaBusy = isComplete || isFailed ? "false" : "true";
  return `
    <section class="${statusClass}" role="status" aria-live="polite" aria-busy="${ariaBusy}">
      <div class="playlist-import-progress__header">
        <div>
          <span>プレイリスト取込</span>
          <strong>${escapeHtml(heading)}</strong>
        </div>
        <strong class="playlist-import-progress__counter">${escapeHtml(counter)}</strong>
      </div>
      <div class="playlist-import-progress__bar" role="progressbar" aria-label="${escapeAttribute(heading)}" ${valueAttributes}>
        <i style="--playlist-import-progress: ${escapeAttribute(String(percent))}%"></i>
      </div>
      <p>${escapeHtml(currentTitle)}${resultCounts ? ` <span>${escapeHtml(resultCounts)}</span>` : ""}</p>
    </section>
  `;
}

function renderPlaylistPanel(playlist) {
  const tracks = playlist.tracks ?? [];
  const importProgress = state.playlistImportProgress;
  const uploadProgress = importProgress?.source === "upload" ? importProgress : null;
  const uploadDescription = uploadProgress
    ? uploadProgress.phase === "complete"
      ? uploadProgress.importedCount + "/" + uploadProgress.total + "件の音声ファイルを取り込みました。"
      : uploadProgress.phase === "failed"
        ? "音声ファイルの取込に失敗しました。"
        : Math.min(uploadProgress.total ?? 0, uploadProgress.processed + 1) + "/" + uploadProgress.total
          + "件を取り込み中: " + (uploadProgress.currentTitle || "音声ファイル")
   : "音声ファイルをまとめてドラッグアンドドロップ";
  return `
    <section class="feature-card playlist-panel" aria-label="プレイリスト">
      <div class="feature-card__header playlist-panel__header">
        <div class="panel-heading">
          ${icon("music")}<h2>プレイリスト</h2>
        </div>
        <div class="feature-card__actions">
          <span class="feature-status ${tracks.length ? "feature-status--on" : ""}">${tracks.length}曲</span>
          <button class="icon-button icon-button--ghost" type="button" data-action="playlist-refresh" ${state.playlistLoading || state.playlistSaving ? "disabled" : ""}>
            ${icon("refresh")}<span>${state.playlistLoading ? "更新中" : "更新"}</span>
          </button>
        </div>
      </div>
      ${window.DiscatUpgrades?.renderMultiPlaylistBar?.({ state, playlist, icon, escapeHtml, escapeAttribute }) ?? ""}
      ${renderPlaylistSpotlight(tracks)}
      <form class="playlist-url-form" data-playlist-url-form>
        <label class="field playlist-url-form__field">
          <span>曲名または音楽サービスの公開プレイリストURL</span>
          <input type="text" value="${escapeAttribute(state.playlistUrl)}" placeholder="曲名 / Spotify・Apple Music・Amazon Music・SoundCloudの公開プレイリストURL" data-playlist-field="url" ${state.playlistSaving || state.playlistSearchLoading ? "disabled" : ""} />
        </label>
        <button class="icon-button icon-button--primary" type="submit" ${state.playlistSaving || state.playlistSearchLoading ? "disabled" : ""}>
          ${icon(isHttpUrl(state.playlistUrl) ? "link" : "search")}<span>${state.playlistSaving ? "取り込み中" : state.playlistSearchLoading ? "検索中" : isHttpUrl(state.playlistUrl) ? "取り込む" : "検索"}</span>
        </button>
      </form>
      ${renderPlaylistSearchResults()}
      ${renderPlaylistImportProgress(importProgress)}
      <div class="playlist-drop-zone ${state.playlistDragActive ? "playlist-drop-zone--active" : ""}" data-playlist-drop-zone>
        <input type="file" accept="${PLAYLIST_AUDIO_FILE_ACCEPT}" multiple data-playlist-file-input hidden />
        <div>
          ${icon("upload")}
          <strong>${escapeHtml(uploadDescription)}</strong>
          <span>MP3・WAV・OGG・M4A・FLAC・AAC・Opusを複数まとめて登録できます。</span>
        </div>
        <button class="icon-button icon-button--ghost" type="button" data-action="playlist-choose-file" ${state.playlistSaving ? "disabled" : ""}>
          ${icon("folder")}<span>ファイル選択</span>
        </button>
      </div>
      <div class="playlist-track-list">
        ${
          tracks.length
            ? tracks.map((track, index) => renderPlaylistTrack(track, { index, total: tracks.length })).join("")
            : `<div class="empty-state">登録曲はまだありません。曲名検索、音楽サービスのプレイリストURL、音声ファイルの一括アップロードで追加できます。</div>`
        }
      </div>
    </section>
  `;
}

function renderPlaylistSearchResults() {
  const results = state.playlistSearchResults ?? [];
  if (state.playlistSearchLoading) {
    return `<div class="playlist-search-results"><div class="empty-state">曲名から候補を検索しています。</div></div>`;
  }
  if (!results.length) {
    return "";
  }
  return `
    <div class="playlist-search-results" aria-live="polite">
      <div class="playlist-search-results__header">
        <span>検索結果</span>
        <strong>${escapeHtml(state.playlistSearchQuery || "曲名検索")}</strong>
      </div>
      <div class="playlist-search-results__list">
        ${results.map(renderPlaylistSearchResult).join("")}
      </div>
    </div>
  `;
}

function renderPlaylistSearchResult(result) {
  const escapedUrl = escapeAttribute(result.webpage_url);
  const escapedTitle = escapeAttribute(result.title);
  return `
    <article class="playlist-search-result">
      <div class="playlist-search-result__thumb" aria-hidden="true">
        ${result.thumbnail ? `<img src="${escapeAttribute(result.thumbnail)}" alt="" />` : icon("music")}
      </div>
      <div class="playlist-search-result__body">
        <strong>${escapeHtml(result.title)}</strong>
        <span>${escapeHtml(result.source_label)} / ${escapeHtml(formatDuration(result.duration))}</span>
      </div>
      <button class="icon-button icon-button--ghost playlist-search-result__add" type="button" data-action="playlist-add-search-result" data-track-url="${escapedUrl}" title="${escapedTitle}を追加" ${state.playlistSaving ? "disabled" : ""}>
        ${icon("plus")}<span>追加</span>
      </button>
    </article>
  `;
}

function renderPlaylistSpotlight(tracks) {
  const latestTrack = tracks.at(-1);
  return `
    <div class="playlist-spotlight">
      <div class="playlist-spotlight__record" aria-hidden="true">
        ${icon("music")}
      </div>
      <div class="playlist-spotlight__copy">
        <strong>曲名検索もサービスURLも、すぐ再生できる曲リストに</strong>
        <p>${escapeHtml(latestTrack ? `最新: ${latestTrack.title}` : "曲名検索、音楽サービスのプレイリストURL、音声ファイルを追加すると、ここに自分の曲が並びます。")}</p>
        <div class="playlist-spotlight__chips" aria-label="対応している登録方法">
          <span>${icon("search")}曲名検索</span>
          <span>${icon("link")}Spotify / Apple</span>
          <span>${icon("link")}Amazon / SoundCloud</span>
          <span>${icon("upload")}複数形式・一括取込</span>
        </div>
      </div>
      <div class="playlist-spotlight__stat">
        <strong>${escapeHtml(String(tracks.length))}</strong>
        <span>登録曲</span>
      </div>
    </div>
  `;
}

function playlistUploadSourceLabel(track) {
  const filename = String(track?.original_filename ?? "").trim();
  const dotIndex = filename.lastIndexOf(".");
  const extension = dotIndex >= 0 ? filename.slice(dotIndex + 1).toUpperCase() : "";
  return extension ? `${extension}アップロード` : "音声ファイルアップロード";
}

function renderPlaylistTrack(track, options = {}) {
  const sourceLabel = track.source_type === "upload" ? playlistUploadSourceLabel(track) : "URL";
  const readonly = Boolean(options.readonly);
  const ownerUserId = normalizeNullableString(options.ownerUserId);
  const escapedTrackId = escapeAttribute(track.id);
  const escapedTitle = escapeAttribute(track.title);
  const previewDuration = playlistPreviewDuration(track.duration);
  const previewUrl = playlistPreviewUrl(track.preview_url, track.id, ownerUserId);
  const rowClass = `playlist-track-row${readonly ? " playlist-track-row--readonly" : ""}`;
  return `
    <article class="${rowClass}">
      <div class="playlist-track-row__art">
        <div class="playlist-record" aria-hidden="true">
          <span class="playlist-record__shine"></span>
          <span class="playlist-record__groove playlist-record__groove--outer"></span>
          <span class="playlist-record__groove playlist-record__groove--inner"></span>
          <span class="playlist-record__label">
            ${
              track.thumbnail
                ? `<img class="playlist-record__image" src="${escapeAttribute(track.thumbnail)}" alt="" loading="lazy" decoding="async" />`
                : icon(track.source_type === "upload" ? "music" : "play")
            }
          </span>
        </div>
      </div>
      <div class="playlist-track-row__body">
        <div class="playlist-track-row__title">
          <strong>${escapeHtml(track.title)}</strong>
          <span>${escapeHtml(sourceLabel)} / プレビュー${escapeHtml(formatDuration(previewDuration))} / ${escapeHtml(formatDateTime(track.created_at))}</span>
        </div>
        <div class="playlist-player" data-playlist-player data-track-id="${escapedTrackId}" data-track-title="${escapedTitle}" data-track-duration="${escapeAttribute(previewDuration)}">
          <audio class="playlist-player__audio" preload="none" data-preview-src="${escapeAttribute(previewUrl)}" data-track-audio data-track-id="${escapedTrackId}"></audio>
          <button class="playlist-player__toggle" type="button" data-action="playlist-toggle-play" data-track-id="${escapedTrackId}" aria-label="${escapedTitle}を再生">
            ${icon("play")}
          </button>
          <div class="playlist-player__timeline">
            <span class="playlist-player__time" data-player-current>0:00</span>
            <input class="playlist-player__seek" type="range" min="0" max="1000" step="1" value="0" data-playlist-seek data-track-id="${escapedTrackId}" aria-label="${escapedTitle}の再生位置" />
            <span class="playlist-player__time playlist-player__time--duration" data-player-duration>${escapeHtml(formatPlaybackTime(previewDuration))}</span>
          </div>
        </div>
      </div>
      ${
        readonly
          ? ""
          : `<div class="playlist-track-row__actions">${window.DiscatUpgrades?.renderPlaylistReorderButtons?.({
              trackId: track.id,
              index: options.index,
              total: options.total ?? 0,
              disabled: state.playlistSaving,
              escapeAttribute,
            }) ?? ""}<button class="icon-button icon-button--ghost playlist-track-row__remove" type="button" data-action="playlist-delete-track" data-track-id="${escapedTrackId}" title="削除" ${state.playlistSaving ? "disabled" : ""}>
              ${icon("trash")}
            </button></div>`
      }
    </article>
  `;
}

function playlistPreviewUrl(previewPath, trackId, ownerUserId = null) {
  const signedPath = String(previewPath ?? "").trim();
  if (signedPath.startsWith("/")) {
    return `${API_BASE_URL}${signedPath}`;
  }
  const encodedTrackId = encodeURIComponent(trackId);
  const path = ownerUserId
    ? `/playlist/admin/users/${encodeURIComponent(ownerUserId)}/tracks/${encodedTrackId}/preview`
    : `/playlist/tracks/${encodedTrackId}/preview`;
  return `${API_BASE_URL}${path}`;
}

function syncPlaylistPlayers() {
  root.querySelectorAll("[data-playlist-player]").forEach((player) => {
    const audio = player.querySelector("[data-track-audio]");
    if (audio instanceof HTMLAudioElement) {
      syncPlaylistPlayer(player, audio);
      syncPlaylistPlayerState(player, audio);
    }
  });
}

function handlePlaylistAudioEvent(event) {
  const audio = event.target;
  if (!(audio instanceof HTMLAudioElement) || !("trackAudio" in audio.dataset)) {
    return;
  }

  if (event.type === "play" || event.type === "playing") {
    pauseOtherPlaylistAudio(audio);
    startPlaylistProgressLoop();
  }

  const player = audio.closest("[data-playlist-player]");
  if (player) {
    syncPlaylistPlayer(player, audio);
    syncPlaylistPlayerState(player, audio);
  }
  if (event.type === "pause" || event.type === "ended") {
    stopPlaylistProgressLoopIfIdle();
    scheduleDeferredAudioRenderFlush();
  }
}

function togglePlaylistTrackPlayback(trackId, options = {}) {
  const audio = findPlaylistAudio(trackId);
  if (!audio) {
    return;
  }
  const player = audio.closest("[data-playlist-player]");

  if (!audio.paused && !audio.ended) {
    audio.pause();
    if (player) {
      syncPlaylistPlayerState(player, audio);
    }
    return;
  }

  pauseOtherPlaylistAudio(audio);
  if (!options.tokensRefreshed && ownPlaylistPreviewTokensStale(trackId)) {
    // The preview link would be rejected; fetch fresh links first, then play.
    if (player) {
      syncPlaylistPlayerState(player, audio, true);
    }
    void refreshPlaylistThenPlay(trackId);
    return;
  }
  ensurePlaylistAudioSource(audio);
  if (audio.error || audio.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
    if (audio.dataset.previewSrc) {
      audio.src = audio.dataset.previewSrc;
    }
    audio.load();
  }
  if (audio.ended) {
    audio.currentTime = 0;
  }
  if (player) {
    syncPlaylistPlayerState(player, audio, true);
  }
  const playPromise = audio.play();
  if (playPromise && typeof playPromise.catch === "function") {
    playPromise
      .then(() => {
        if (player) {
          syncPlaylistPlayerState(player, audio);
        }
        startPlaylistProgressLoop();
      })
      .catch((error) => {
        if (player) {
          syncPlaylistPlayerState(player, audio, false);
        }
        // NotAllowedError: the browser wants a fresh tap (e.g. after the links were refreshed).
        state.playlistError = error?.name === "NotAllowedError"
          ? "再生ボタンをもう一度押してください。"
          : "プレビューを再生できませんでした。時間をおいて再試行してください。";
        render();
      });
  }
}

function ownPlaylistPreviewTokensStale(trackId) {
  const playlist = state.playlist;
  if (!playlist?.tracks?.some((track) => track.id === trackId)) {
    return false;
  }
  return Date.now() - (playlist.received_at || 0) > PLAYLIST_PREVIEW_TOKEN_MAX_AGE_MS;
}

async function refreshPlaylistThenPlay(trackId) {
  await loadPlaylist({ silent: true, keepMessage: true });
  if (state.playlistError || !state.playlist?.tracks?.some((track) => track.id === trackId)) {
    return;
  }
  togglePlaylistTrackPlayback(trackId, { tokensRefreshed: true });
}

function updateGuardRiskField(target, options = { renderAfter: true }) {
  const field = target.dataset.guardRiskField;
  if (!field) {
    return;
  }
  const form = normalizeGuardRiskForm(state.guard.riskForm);
  const value = target instanceof HTMLInputElement && target.type === "checkbox"
    ? target.checked
    : field === "notify_threshold"
      ? clampInteger(Number(target.value), 0, 100)
      : target.value;
  if (field === "low_action" || field === "medium_action" || field === "high_action" || field === "critical_action") {
    form[field] = normalizeGuardRiskAction(value, field === "low_action" ? "none" : "log");
  } else if (field === "enabled" || field === "notify_admins_enabled") {
    form[field] = Boolean(value);
  } else if (field === "notify_threshold") {
    form.notify_threshold = value;
  }
  state.guard.riskForm = form;
  state.guard.riskError = null;
  updateDirtyState("guardRisk");
  if (options.renderAfter) {
    render();
  }
}

function ensurePlaylistAudioSource(audio) {
  if (audio.getAttribute("src") || !audio.dataset.previewSrc) {
    return;
  }
  audio.src = audio.dataset.previewSrc;
}

function findPlaylistAudio(trackId) {
  return (
    Array.from(root.querySelectorAll("[data-track-audio]")).find(
      (audio) => audio instanceof HTMLAudioElement && audio.dataset.trackId === trackId,
    ) ?? null
  );
}

function pauseOtherPlaylistAudio(activeAudio) {
  root.querySelectorAll("[data-track-audio]").forEach((audio) => {
    if (audio instanceof HTMLAudioElement && audio !== activeAudio && !audio.paused) {
      audio.pause();
    }
  });
}

function handlePlaylistSeekInput(input) {
  const player = input.closest("[data-playlist-player]");
  const audio = player?.querySelector("[data-track-audio]");
  if (!(audio instanceof HTMLAudioElement) || !player) {
    return;
  }

  const duration = playlistAudioDuration(audio, player);
  if (duration <= 0) {
    return;
  }

  ensurePlaylistAudioSource(audio);
  const max = Number(input.max) || 1000;
  const ratio = clampNumber(Number(input.value) / max, 0, 1);
  try {
    audio.currentTime = ratio * duration;
  } catch {
    // Some browsers reject seeking before metadata is available.
  }
  syncPlaylistPlayer(player, audio, ratio * duration);
}

function syncPlaylistPlayer(player, audio, displayCurrentTime = null) {
  const duration = playlistAudioDuration(audio, player);
  const rawCurrentTime = displayCurrentTime ?? (Number.isFinite(audio.currentTime) ? audio.currentTime : 0);
  const currentTime = duration > 0 ? clampNumber(rawCurrentTime, 0, duration) : Math.max(0, rawCurrentTime);
  const progressRatio = duration > 0 ? clampNumber(currentTime / duration, 0, 1) : 0;
  const progress = `${(progressRatio * 100).toFixed(2)}%`;
  const current = player.querySelector("[data-player-current]");
  const durationLabel = player.querySelector("[data-player-duration]");
  const seek = player.querySelector("[data-playlist-seek]");

  if (player.dataset.lastProgress !== progress) {
    player.dataset.lastProgress = progress;
    player.style.setProperty("--progress", progress);
  }
  if (current) {
    const formattedCurrent = formatPlaybackTime(currentTime);
    if (current.textContent !== formattedCurrent) {
      current.textContent = formattedCurrent;
    }
  }
  if (durationLabel) {
    const formattedDuration = formatPlaybackTime(duration);
    if (durationLabel.textContent !== formattedDuration) {
      durationLabel.textContent = formattedDuration;
    }
  }
  if (seek instanceof HTMLInputElement) {
    const nextSeekValue = String(Math.round(progressRatio * 1000));
    if (seek.value !== nextSeekValue) {
      seek.value = nextSeekValue;
    }
    const nextDisabled = duration <= 0;
    if (seek.disabled !== nextDisabled) {
      seek.disabled = nextDisabled;
    }
  }
}

function syncPlaylistPlayerState(player, audio, forcePlaying = null) {
  const isPlaying = forcePlaying ?? (!audio.paused && !audio.ended);
  const row = player.closest(".playlist-track-row");
  const toggle = player.querySelector('[data-action="playlist-toggle-play"]');
  player.classList.toggle("playlist-player--playing", isPlaying);
  if (row) {
    row.classList.toggle("playlist-track-row--playing", isPlaying);
  }
  if (toggle instanceof HTMLButtonElement) {
    const nextState = isPlaying ? "pause" : "play";
    if (toggle.dataset.iconState !== nextState) {
      toggle.dataset.iconState = nextState;
      const trackTitle = player.dataset.trackTitle;
      toggle.setAttribute("aria-label", trackTitle ? `${trackTitle}を${isPlaying ? "一時停止" : "再生"}` : isPlaying ? "一時停止" : "再生");
      toggle.innerHTML = icon(nextState);
    }
  }
}

function playlistAudioDuration(audio, player) {
  if (Number.isFinite(audio.duration) && audio.duration > 0) {
    return audio.duration;
  }
  const fallback = Number(player.dataset.trackDuration);
  return Number.isFinite(fallback) && fallback > 0 ? fallback : 0;
}

function playlistPreviewDuration(duration) {
  const numericDuration = Number(duration);
  if (Number.isFinite(numericDuration) && numericDuration > 0) {
    return Math.min(numericDuration, PLAYLIST_PREVIEW_DURATION_SECONDS);
  }
  return PLAYLIST_PREVIEW_DURATION_SECONDS;
}

function startPlaylistProgressLoop() {
  if (playlistAnimationFrameId != null) {
    return;
  }
  const tick = () => {
    let hasPlayingAudio = false;
    root.querySelectorAll("[data-track-audio]").forEach((audio) => {
      if (!(audio instanceof HTMLAudioElement) || audio.paused || audio.ended) {
        return;
      }
      hasPlayingAudio = true;
      const player = audio.closest("[data-playlist-player]");
      if (player) {
        syncPlaylistPlayer(player, audio);
      }
    });
    playlistAnimationFrameId = hasPlayingAudio ? window.requestAnimationFrame(tick) : null;
  };
  playlistAnimationFrameId = window.requestAnimationFrame(tick);
}

function stopPlaylistProgressLoopIfIdle() {
  const hasPlayingAudio = Array.from(root.querySelectorAll("[data-track-audio]")).some(
    (audio) => audio instanceof HTMLAudioElement && !audio.paused && !audio.ended,
  );
  if (!hasPlayingAudio) {
    stopPlaylistProgressLoop();
  }
}

function stopPlaylistProgressLoop() {
  if (playlistAnimationFrameId == null) {
    return;
  }
  window.cancelAnimationFrame(playlistAnimationFrameId);
  playlistAnimationFrameId = null;
}

function renderSettingsForm() {
  if (guildDataForActiveViewMissing()) {
    return renderGuildDataState();
  }
  return renderTtsSettingsForm();
}

function renderGuildDataState() {
  if (!state.selectedGuildId) {
    return `<section class="settings-panel empty-state">サーバーを選択してください。</section>`;
  }

  const guild = selectedGuild();
  const guildLabel = guild?.name ? `${guild.name} の設定` : "サーバー設定";
  const loading = state.loading || state.guildDataRequestGuildId === state.selectedGuildId;
  if (loading && !delayedLoadingVisible("guild-data")) {
    return `<section class="settings-panel empty-state guild-data-state guild-data-state--pending" aria-hidden="true"></section>`;
  }
  if (loading) {
    return `
      <section class="settings-panel empty-state guild-data-state guild-data-state--loading" aria-live="polite">
        ${icon("refresh")}
        <span>${escapeHtml(guildLabel)}を読み込み中です。</span>
      </section>
    `;
  }

  if (state.guildDataError) {
    return `
      <section class="settings-panel empty-state guild-data-state" role="alert">
        ${icon("error")}
        <span>${escapeHtml(state.guildDataError)}</span>
        <button class="icon-button icon-button--ghost" type="button" data-action="reload-guild-data">
          ${icon("refresh")}<span>再読み込み</span>
        </button>
      </section>
    `;
  }

  return `<section class="settings-panel empty-state guild-data-state guild-data-state--pending" aria-hidden="true"></section>`;
}

function renderTtsSettingsForm() {
  const settings = state.settings;
  const dirty = isViewDirty("tts");
  const voices = state.ttsOptions?.voices?.[TTS_ENGINE_FIXED] ?? [];
  const availableVoices = voices.filter((voice) => voice.available !== false);
  const unavailableVoices = voices.filter((voice) => voice.available === false);
  const voiceAvailabilityLabel = !state.ttsOptions
    ? "取得中"
    : voices.length === 0
      ? "声一覧なし"
      : `${availableVoices.length}/${voices.length}件利用可能`;

  return `
    <section class="settings-panel" aria-label="読み上げ設定">
      ${renderSettingsHeader("volume", "読み上げ設定", "tts", dirty)}

      <div class="settings-grid settings-grid--tts">
        ${renderSwitch("読み上げ", "tts_enabled", settings.tts_enabled)}

        <label class="field">
          <div class="field__header">
            <span>声</span>
            <strong>${voiceAvailabilityLabel}</strong>
          </div>
          <select data-settings-field="tts_speaker">
            <option value="default" ${settings.tts_speaker === "default" ? "selected" : ""}>デフォルト</option>
            ${availableVoices.length > 0 ? `<optgroup label="利用可能">${availableVoices.map((voice) => renderVoiceOption(voice, settings.tts_speaker, false)).join("")}</optgroup>` : ""}
            ${unavailableVoices.length > 0 ? `<optgroup label="未インストール">${unavailableVoices.map((voice) => renderVoiceOption(voice, settings.tts_speaker, true)).join("")}</optgroup>` : ""}
          </select>
        </label>

        ${renderSwitch("送信者名読み上げ", "tts_read_sender", settings.tts_read_sender)}
        ${renderSwitch("入退室読み上げ", "voice_join_announce_enabled", settings.voice_join_announce_enabled)}

        <details class="cute-advanced-fold" data-fold-key="one-tts-advanced">
          <summary>${icon("sliders")}<span>声のスピード・音量・こまかい設定を調整する（速度 ${settings.tts_speed.toFixed(1)}倍・音量 ${settings.tts_volume.toFixed(1)}・${settings.tts_max_text_length}文字）</span>${icon("chevronDown")}</summary>
          <div class="settings-grid cute-advanced-fold__body">
            ${renderRangeField("全体速度", "tts_speed", 0.5, 2, 0.1, `${settings.tts_speed.toFixed(1)}倍`)}
            ${renderRangeField("全体音量", "tts_volume", 0, 2, 0.1, settings.tts_volume.toFixed(1))}
            ${renderRangeField("全体ピッチ", "tts_pitch", -1, 1, 0.1, settings.tts_pitch.toFixed(1))}
            ${renderRangeField("全体抑揚", "tts_intonation", 0, 2, 0.1, settings.tts_intonation.toFixed(1))}

            <label class="field">
              <div class="field__header">
                <span>読み上げ文字数</span>
                <strong data-value-label="tts_max_text_length">${settings.tts_max_text_length}文字</strong>
              </div>
              <input type="number" min="${TTS_TEXT_LENGTH_MIN}" max="${TTS_TEXT_LENGTH_MAX}" step="1" value="${settings.tts_max_text_length}" data-settings-field="tts_max_text_length" />
            </label>

            ${renderSwitch("接続パネル下固定", "tts_keep_panel_bottom", settings.tts_keep_panel_bottom)}
            ${renderSwitch("移動読み上げ", "voice_move_announce_enabled", settings.voice_move_announce_enabled)}
          </div>
        </details>

        ${renderAutoJoinRules(settings)}
        ${renderDictionaryRules(settings)}
      </div>

      ${
        !state.ttsOptions
          ? `<div class="settings-panel__footer">${icon("radio")}<span>チャンネル一覧を取得中</span></div>`
          : ""
      }
    </section>
  `;
}

function renderSettingsHeader(iconName, title, view, dirty) {
  return `
    <div class="settings-panel__header">
      <div class="panel-heading">
        ${icon(iconName)}<h2>${escapeHtml(title)}</h2>
      </div>
      <button class="icon-button icon-button--primary save-button ${dirty ? "save-button--dirty" : ""}" type="button" data-action="${view === "features" ? "save-feature-settings" : "save-settings"}" data-save-view="${view}" ${state.saving ? "disabled" : ""}>
        ${icon("save")}<span>${state.saving ? "保存中" : "変更を保存"}</span>
      </button>
    </div>
  `;
}

function renderVoiceOption(voice, selectedSpeaker, disabled) {
  return `<option value="${escapeAttribute(voice.name)}" ${voice.name === selectedSpeaker ? "selected" : ""} ${disabled ? "disabled" : ""}>${escapeHtml(voice.label)}${disabled ? "（未インストール）" : ""}</option>`;
}

function renderRangeField(label, field, min, max, step, valueLabel) {
  return `
    <label class="field range-field">
      <div class="range-field__header">
        <span>${label}</span>
        <strong data-value-label="${field}">${valueLabel}</strong>
      </div>
      <input type="range" min="${min}" max="${max}" step="${step}" value="${state.settings[field]}" data-settings-field="${field}" />
    </label>
  `;
}

function renderSwitch(label, field, checked) {
  return `
    <label class="switch-row">
      <span class="switch-row__label">${label}</span>
      <input type="checkbox" ${checked ? "checked" : ""} data-settings-field="${field}" />
    </label>
  `;
}

function renderPersistentOptionListAttributes(items, options = {}) {
  const itemCount = Array.isArray(items) ? items.length : 0;
  const includeEmpty = options.includeEmpty !== false;
  const minRows = options.minRows ?? 3;
  const maxRows = options.maxRows ?? 8;
  const optionCount = itemCount + (includeEmpty ? 1 : 0);
  const rows = Math.min(Math.max(optionCount, minRows), maxRows);
  return `class="persistent-option-list" size="${rows}"`;
}

function renderAutoJoinRules(settings) {
  return `
    <div class="auto-rules">
      <div class="auto-rules__header">
        <span>自動読み上げ設定</span>
        <button class="icon-button icon-button--ghost" type="button" data-action="add-auto-rule" ${!state.ttsOptions ? "disabled" : ""}>
          ${icon("plus")}<span>追加</span>
        </button>
      </div>
      <div class="auto-rules__list">
        ${
          settings.auto_join_rules.length > 0
            ? settings.auto_join_rules.map(renderAutoJoinRule).join("")
            : `<div class="empty-state">自動読み上げ設定はまだありません。</div>`
        }
      </div>
    </div>
  `;
}

function renderAutoJoinRule(rule, index) {
  const readVoiceChannelChat = Boolean(rule.read_voice_channel_chat);
  return `
    <div class="auto-rule-row">
      <label class="field auto-rule-row__field">
        <span>VC</span>
        <select ${renderPersistentOptionListAttributes(state.ttsOptions?.voice_channels ?? [])} data-auto-rule-index="${index}" data-auto-rule-field="voice_channel_id" ${!state.ttsOptions ? "disabled" : ""}>
          <option value="">未設定</option>
          ${(state.ttsOptions?.voice_channels ?? []).map((channel) => `<option value="${escapeAttribute(channel.id)}" ${channel.id === rule.voice_channel_id ? "selected" : ""}>${escapeHtml(channel.name)}</option>`).join("")}
        </select>
      </label>
      <label class="field auto-rule-row__field">
        <span>テキストチャンネル</span>
        <select ${renderPersistentOptionListAttributes(state.ttsOptions?.text_channels ?? [])} data-auto-rule-index="${index}" data-auto-rule-field="text_channel_id" ${!state.ttsOptions ? "disabled" : ""}>
          <option value="">${readVoiceChannelChat ? "VC内チャットの読み上げのみ" : "未設定"}</option>
          ${(state.ttsOptions?.text_channels ?? []).map((channel) => `<option value="${escapeAttribute(channel.id)}" ${channel.id === rule.text_channel_id ? "selected" : ""}>#${escapeHtml(channel.name)}</option>`).join("")}
        </select>
      </label>
      <label class="switch-row auto-rule-row__toggle">
        <span class="switch-row__label">VC内チャットの読み上げ</span>
        <input type="checkbox" ${readVoiceChannelChat ? "checked" : ""} data-auto-rule-index="${index}" data-auto-rule-field="read_voice_channel_chat" />
      </label>
      <button class="icon-button icon-button--ghost auto-rule-row__remove" type="button" data-action="remove-auto-rule" data-index="${index}" title="削除">
        ${icon("trash")}
      </button>
    </div>
  `;
}

function renderDictionaryRules(settings) {
  return `
    <div class="dictionary-rules">
      <div class="dictionary-rules__header">
        <span>ユーザー辞書</span>
        <button class="icon-button icon-button--ghost" type="button" data-action="add-dictionary-entry">
          ${icon("plus")}<span>追加</span>
        </button>
      </div>
      <div class="dictionary-rules__list">
        ${
          settings.user_dictionary.length > 0
            ? settings.user_dictionary.map(renderDictionaryEntry).join("")
            : `<div class="empty-state">ユーザー辞書はまだありません。</div>`
        }
      </div>
    </div>
  `;
}

function renderDictionaryEntry(entry, index) {
  return `
    <div class="dictionary-row">
      <label class="field dictionary-row__field">
        <span>単語</span>
        <input type="text" value="${escapeAttribute(entry.word)}" maxlength="80" data-dictionary-index="${index}" data-dictionary-field="word" />
      </label>
      <label class="field dictionary-row__field">
        <span>読み</span>
        <input type="text" value="${escapeAttribute(entry.reading)}" maxlength="160" data-dictionary-index="${index}" data-dictionary-field="reading" />
      </label>
      <button class="icon-button icon-button--ghost dictionary-row__remove" type="button" data-action="remove-dictionary-entry" data-index="${index}" title="削除">
        ${icon("trash")}
      </button>
    </div>
  `;
}

function renderFeatureSettingsForm() {
  if (guildDataForActiveViewMissing()) {
    return renderGuildDataState();
  }
  const textChannels = state.ttsOptions?.text_channels ?? [];
  const voiceChannels = state.ttsOptions?.voice_channels ?? [];
  const categories = state.ttsOptions?.categories ?? [];
  const roles = state.ttsOptions?.roles ?? [];
  const dirty = isViewDirty("features");
  const page = activeSettingsPage();
  const content = {
    "operator-notices": () => renderOperatorNoticeFields(state.featureSettings.operator_notices, textChannels, "one"),
    "welcome-message": () => renderWelcomeMessageSettings(textChannels, false, roles),
    "leave-message": () => renderWelcomeMessageSettings(textChannels, true, roles),
    "sticky-message": () => renderStickyMessageSettings(textChannels),
    "vc-notification": () => renderVcNotificationSettings(textChannels, roles),
    "temporary-vc": () => renderTemporaryVoiceSettings(voiceChannels, categories),
    "ticket": () => renderTicketSettings(categories, textChannels, roles),
    "role-panel": () => renderRolePanelSettings(textChannels, roles),
    "server-rank": () => renderServerRankSettings(textChannels),
    "bump-rank": () => renderBumpRankSettings(textChannels, roles),
    "fortune": () => renderFortuneSettings(textChannels),
    "lofi-bgm": () =>
      window.DiscatUpgrades?.renderLofiBgmSettings?.({
        state,
        textChannels,
        optionsLoading: selectedGuildCanConfigure() && !state.ttsOptions,
        icon,
        escapeHtml,
        escapeAttribute,
        renderPersistentOptionListAttributes,
      }) ?? "",
  }[page.id]?.() ?? renderGlobalChatSettings(textChannels);

  return `
    <section class="settings-panel" aria-label="${escapeAttribute(page.label)}設定">
      ${renderSettingsHeader(page.icon, `${page.label}設定`, "features", dirty)}
      <div class="feature-settings">
        ${content}
      </div>
    </section>
  `;
}

function renderWelcomeMessageSettings(textChannels, isLeave = false, roles = []) {
  const settings = normalizeWelcomeMessageSettings(state.featureSettings[isLeave ? "leave_message" : "welcome_message"]);
  const title = isLeave ? "退出メッセージ" : "歓迎メッセージ";
  const messageLabel = isLeave ? "退出メッセージ" : "ようこそメッセージ";
  const selectedChannel = textChannels.find((channel) => channel.id === settings.channel_id);
  const hasBody = Boolean(settings.message || (settings.use_embed && settings.embed_title) || settings.card_enabled);
  const enabled = Boolean(settings.enabled && settings.channel_id && hasBody);
  const richHtml = typeof window !== "undefined" && window.DiscatUpgrades?.renderWelcomeRichFields
    ? window.DiscatUpgrades.renderWelcomeRichFields({
        settings,
        isLeave,
        roles,
        optionsLoading: selectedGuildCanConfigure() && !state.ttsOptions,
        escapeHtml,
        escapeAttribute,
      })
    : "";
  return `
    <section class="feature-card" aria-label="${title}" data-welcome-message-card>
      <div class="feature-card__header">
        <div class="panel-heading">
          ${icon("message")}<h2>${title}</h2>
        </div>
        <span class="feature-status ${enabled ? "feature-status--on" : ""}" data-welcome-message-status>
          ${enabled ? "有効" : "未設定"}
        </span>
      </div>
      <div class="settings-grid">
        <label class="field welcome-message-toggle">
          <span class="switch-row__label">送信する</span>
          <input type="checkbox" data-welcome-message-field="enabled" ${settings.enabled ? "checked" : ""} />
        </label>
        <label class="field">
          <span>送信先チャンネル</span>
          <select ${renderPersistentOptionListAttributes(textChannels)} data-welcome-message-field="channel_id" ${selectedGuildCanConfigure() && !state.ttsOptions ? "disabled" : ""}>
            <option value="">未設定</option>
            ${textChannels.map((channel) => `<option value="${escapeAttribute(channel.id)}" ${channel.id === settings.channel_id ? "selected" : ""}>#${escapeHtml(channel.name)}</option>`).join("")}
          </select>
        </label>
        <div class="field welcome-message-text">
          <span>${messageLabel}</span>
          ${renderWelcomeTokenGuide(isLeave)}
          <textarea maxlength="1900" rows="5" data-welcome-message-field="message" aria-label="${messageLabel}" placeholder="${isLeave ? "[userName] さんが退出しました。" : "ようこそ [user]！"}">${escapeHtml(settings.message)}</textarea>
        </div>
        <div class="field feature-summary">
          <span>現在の設定</span>
          <strong data-welcome-message-summary>${enabled && selectedChannel ? `#${escapeHtml(selectedChannel.name)} へ送信` : "未設定"}</strong>
        </div>
      </div>
      ${richHtml}
    </section>
  `;
}

function renderWelcomeTokenGuide(isLeave = false) {
  return `
    <div class="welcome-token-guide" aria-label="利用可能コマンド">
      <span class="welcome-token-guide__title">利用可能コマンド:</span>
      <div class="welcome-token-groups">
        ${WELCOME_MESSAGE_TOKEN_GROUPS.filter((group) => !isLeave || group.title !== "招待").map((group) => `
          <section class="welcome-token-group" aria-label="${escapeAttribute(group.title)}">
            <span class="welcome-token-group__title">${escapeHtml(group.title)}</span>
            <div class="welcome-token-list">
              ${group.tokens.map((token) => `
                <button class="welcome-token-command" type="button" data-action="insert-welcome-token" data-token="${escapeAttribute(token.value)}" title="${escapeAttribute(token.value)}を挿入">
                  <code>${escapeHtml(token.value)}</code>
                  <span>${escapeHtml(isLeave ? token.description.replaceAll("参加した", "退出した") : token.description)}</span>
                </button>
              `).join("")}
            </div>
          </section>
        `).join("")}
      </div>
    </div>
  `;
}

function renderGlobalChatSettings(textChannels) {
  const selectedGlobalChannel = textChannels.find((channel) => channel.id === state.featureSettings.global_chat_channel_id);
  return `
    <section class="feature-card" aria-label="グローバルチャット">
      <div class="feature-card__header">
        <div class="panel-heading">
          ${icon("message")}<h2>グローバルチャット</h2>
        </div>
        <span class="feature-status ${state.featureSettings.global_chat_channel_id ? "feature-status--on" : ""}">
          ${state.featureSettings.global_chat_channel_id ? "有効" : "無効"}
        </span>
      </div>
      <div class="settings-grid">
        <label class="field">
          <span>チャンネル</span>
          <select ${renderPersistentOptionListAttributes(textChannels)} data-feature-field="global_chat_channel_id" ${selectedGuildCanConfigure() && !state.ttsOptions ? "disabled" : ""}>
            <option value="">未設定</option>
            ${textChannels.map((channel) => `<option value="${escapeAttribute(channel.id)}" ${channel.id === state.featureSettings.global_chat_channel_id ? "selected" : ""}>#${escapeHtml(channel.name)}</option>`).join("")}
          </select>
        </label>
        <div class="field feature-summary">
          <span>現在の設定</span>
          <strong>${selectedGlobalChannel ? `#${escapeHtml(selectedGlobalChannel.name)}` : "未設定"}</strong>
        </div>
      </div>
    </section>
  `;
}

function renderFortuneSettings(textChannels) {
  const channelId = state.featureSettings.fortune_channel_id;
  const selectedChannel = textChannels.find((channel) => channel.id === channelId);
  const missingChannel = channelId && !selectedChannel;
  return `
    <section class="feature-card" aria-label="おみくじ">
      <div class="feature-card__header">
        <div class="panel-heading">
          ${icon("sparkle")}<h2>おみくじ</h2>
        </div>
        <span class="feature-status ${channelId ? "feature-status--on" : ""}">
          ${channelId ? "チャンネル限定" : "全チャンネル"}
        </span>
      </div>
      <div class="settings-grid">
        <label class="field">
          <span>利用できるチャンネル</span>
          <select ${renderPersistentOptionListAttributes(textChannels)} data-feature-field="fortune_channel_id" ${selectedGuildCanConfigure() && !state.ttsOptions ? "disabled" : ""}>
            <option value="">未設定（どのチャンネルでも利用可能）</option>
            ${missingChannel ? `<option value="${escapeAttribute(channelId)}" selected>不明なチャンネル (${escapeHtml(channelId)})</option>` : ""}
            ${textChannels.map((channel) => `<option value="${escapeAttribute(channel.id)}" ${channel.id === channelId ? "selected" : ""}>#${escapeHtml(channel.name)}</option>`).join("")}
          </select>
        </label>
        <div class="field feature-summary">
          <span>現在の設定</span>
          <strong>${selectedChannel ? `#${escapeHtml(selectedChannel.name)} でのみ利用可能` : missingChannel ? "削除されたチャンネル（どこでも利用可能）" : "どのチャンネルでも利用可能"}</strong>
        </div>
      </div>
      <p class="guard-inline-hint">指定したチャンネル以外で /fortune を実行すると、本人にだけ利用できるチャンネルが案内されます。チャンネル内のスレッドでも利用できます。</p>
    </section>
  `;
}

function renderStickyMessageSettings(textChannels) {
  const stickyCount = state.featureSettings.sticky_messages.length;
  return `
    <section class="feature-card" aria-label="固定メッセージ">
      <div class="feature-card__header">
        <div class="panel-heading">
          ${icon("pin")}<h2>固定メッセージ</h2>
        </div>
        <span class="feature-status ${stickyCount > 0 ? "feature-status--on" : ""}">
          ${stickyCount > 0 ? `${stickyCount}件` : "未設定"}
        </span>
      </div>
      ${renderStickyMessages(textChannels)}
    </section>
  `;
}

function renderStickyMessages(textChannels) {
  return `
    <div class="sticky-rules">
      <div class="sticky-rules__header">
        <span>チャンネルとメッセージ内容</span>
        <button class="icon-button icon-button--ghost" type="button" data-action="add-sticky-message" ${!state.ttsOptions ? "disabled" : ""}>
          ${icon("plus")}<span>追加</span>
        </button>
      </div>
      <div class="sticky-rules__list">
        ${
          state.featureSettings.sticky_messages.length > 0
            ? state.featureSettings.sticky_messages.map((rule, index) => renderStickyMessageRule(rule, index, textChannels)).join("")
            : `<div class="empty-state">固定メッセージはまだありません。</div>`
        }
      </div>
    </div>
  `;
}

function renderStickyMessageRule(rule, index, textChannels) {
  const selectedChannel = textChannels.find((channel) => channel.id === rule.channel_id);
  return `
    <div class="sticky-row">
      <label class="field sticky-row__channel">
        <span>チャンネル</span>
        <select ${renderPersistentOptionListAttributes(textChannels)} data-sticky-index="${index}" data-sticky-field="channel_id" ${!state.ttsOptions ? "disabled" : ""}>
          <option value="">未設定</option>
          ${textChannels.map((channel) => `<option value="${escapeAttribute(channel.id)}" ${channel.id === rule.channel_id ? "selected" : ""}>#${escapeHtml(channel.name)}</option>`).join("")}
        </select>
      </label>
      <label class="field sticky-row__content">
        <span>メッセージ内容${selectedChannel ? ` / #${escapeHtml(selectedChannel.name)}` : ""}</span>
        <textarea maxlength="1900" rows="3" data-sticky-index="${index}" data-sticky-field="content">${escapeHtml(rule.content)}</textarea>
      </label>
      <button class="icon-button icon-button--ghost sticky-row__remove" type="button" data-action="remove-sticky-message" data-index="${index}" title="削除">
        ${icon("trash")}
      </button>
    </div>
  `;
}

function renderVcNotificationSettings(textChannels, roles) {
  const settings = state.featureSettings.vc_notification;
  const selectedReactionChannel = textChannels.find((channel) => channel.id === settings.reaction_channel_id);
  const selectedNotificationChannel = textChannels.find((channel) => channel.id === settings.notification_channel_id);
  const selectedRole = roles.find((role) => role.id === settings.role_id);
  const enabled = Boolean(settings.notification_channel_id && (!settings.role_id || settings.reaction_channel_id));
  return `
    <section class="feature-card" aria-label="VC通知">
      <div class="feature-card__header">
        <div class="panel-heading">
          ${icon("bell")}<h2>VC通知</h2>
        </div>
        <span class="feature-status ${enabled ? "feature-status--on" : ""}">
          ${enabled ? "有効" : "未設定"}
        </span>
      </div>
      <div class="settings-grid">
        <label class="field">
          <span>リアクション案内チャンネル（ロール選択時のみ）</span>
          <select ${renderPersistentOptionListAttributes(textChannels)} data-vc-notification-field="reaction_channel_id" ${selectedGuildCanConfigure() && !state.ttsOptions ? "disabled" : ""}>
            <option value="">未設定</option>
            ${textChannels.map((channel) => `<option value="${escapeAttribute(channel.id)}" ${channel.id === settings.reaction_channel_id ? "selected" : ""}>#${escapeHtml(channel.name)}</option>`).join("")}
          </select>
        </label>
        <label class="field">
          <span>VC参加通知チャンネル</span>
          <select ${renderPersistentOptionListAttributes(textChannels)} data-vc-notification-field="notification_channel_id" ${selectedGuildCanConfigure() && !state.ttsOptions ? "disabled" : ""}>
            <option value="">未設定</option>
            ${textChannels.map((channel) => `<option value="${escapeAttribute(channel.id)}" ${channel.id === settings.notification_channel_id ? "selected" : ""}>#${escapeHtml(channel.name)}</option>`).join("")}
          </select>
        </label>
        <label class="field">
          <span>通知ロール（任意）</span>
          <select data-vc-notification-field="role_id" ${selectedGuildCanConfigure() && !state.ttsOptions ? "disabled" : ""}>
            <option value="">なし（メンションしない）</option>
            ${roles.map((role) => `<option value="${escapeAttribute(role.id)}" ${role.id === settings.role_id ? "selected" : ""}>@${escapeHtml(role.name)}${role.managed ? "（管理ロール）" : ""}</option>`).join("")}
          </select>
        </label>
        <div class="field feature-summary feature-summary--wide">
          <span>現在の設定</span>
          <strong>${formatVcNotificationSummary(selectedReactionChannel, selectedNotificationChannel, selectedRole, settings)}</strong>
        </div>
      </div>
      <div class="settings-panel__footer">
        ${icon("bell")}<span>ロールを選ぶと${escapeHtml(VC_NOTIFICATION_REACTION_EMOJI)}の案内を設置し、VC参加時にロールへ通知します。ロールなしでは案内を設置せず、メンションなしで通知します。</span>
      </div>
      <div class="feature-card__actions">
        <button class="icon-button icon-button--ghost" type="button" data-action="clear-vc-notification">
          ${icon("trash")}<span>VC通知を解除</span>
        </button>
      </div>
    </section>
  `;
}

function renderTemporaryVoiceSettings(voiceChannels, categories) {
  const settings = normalizeTemporaryVoiceSettings(state.featureSettings.temporary_voice);
  const triggerChannel = voiceChannels.find((channel) => channel.id === settings.trigger_channel_id);
  const category = categories.find((channel) => channel.id === settings.category_id);
  const enabled = Boolean(settings.trigger_channel_id && settings.category_id);
  const bitrateKbps = settings.bitrate ? Math.round(settings.bitrate / 1000) : "";
  const optionsLoading = selectedGuildCanConfigure() && !state.ttsOptions;
  return `
    <section class="feature-card temporary-vc-card" aria-label="一時VC">
      <div class="feature-card__header">
        <div class="panel-heading">
          ${icon("radio")}<h2>一時VC</h2>
        </div>
        <span class="feature-status ${enabled ? "feature-status--on" : ""}">
          ${enabled ? "有効" : "未設定"}
        </span>
      </div>
      <div class="settings-grid">
        <label class="field">
          <span>登録VC</span>
          <select ${renderPersistentOptionListAttributes(voiceChannels)} data-temporary-voice-field="trigger_channel_id" ${optionsLoading ? "disabled" : ""}>
            <option value="">未設定</option>
            ${voiceChannels.map((channel) => `<option value="${escapeAttribute(channel.id)}" ${channel.id === settings.trigger_channel_id ? "selected" : ""}>${escapeHtml(channel.name)}</option>`).join("")}
          </select>
        </label>
        <label class="field">
          <span>作成先カテゴリ</span>
          <select ${renderPersistentOptionListAttributes(categories)} data-temporary-voice-field="category_id" ${optionsLoading ? "disabled" : ""}>
            <option value="">未設定</option>
            ${categories.map((item) => `<option value="${escapeAttribute(item.id)}" ${item.id === settings.category_id ? "selected" : ""}>${escapeHtml(item.name)}</option>`).join("")}
          </select>
        </label>
        <label class="field">
          <span>作成されるVC名</span>
          <input type="text" maxlength="80" value="${escapeAttribute(settings.default_name_template)}" data-temporary-voice-field="default_name_template" placeholder="{user}のVC" />
        </label>
        <label class="field">
          <span>人数制限</span>
          <input type="number" min="0" max="99" step="1" value="${settings.user_limit}" data-temporary-voice-field="user_limit" />
        </label>
        <label class="field">
          <span>ビットレート（kbps）</span>
          <input type="number" min="8" max="384" step="1" value="${escapeAttribute(bitrateKbps)}" data-temporary-voice-field="bitrate_kbps" placeholder="自動" />
        </label>
        <label class="toggle-row temporary-vc-toggle">
          <input type="checkbox" data-temporary-voice-field="auto_tts" ${settings.auto_tts ? "checked" : ""} />
          <span><strong>作成したVCで読み上げを自動開始する</strong><small>一時VCができると、BOTが参加してそのVCのチャットを読み上げます。BOTが別のVCで使用中のときは開始しません。</small></span>
        </label>
        <div class="field feature-summary feature-summary--wide temporary-vc-summary">
          <span>現在の設定</span>
          ${renderTemporaryVoiceSummary(triggerChannel, category, settings)}
        </div>
      </div>
      <div class="settings-panel__footer">
        ${icon("info")}<span>{user} は作成者名、{count} は登録VCにいた人数に置き換わります。作成された一時VCの中には操作パネルが送信されます。</span>
      </div>
      <div class="feature-card__actions">
        <button class="icon-button icon-button--ghost" type="button" data-action="clear-temporary-vc">
          ${icon("trash")}<span>一時VC設定を解除</span>
        </button>
      </div>
    </section>
  `;
}

function renderTicketSettings(categories, textChannels, roles) {
  const settings = normalizeTicketSettings(state.featureSettings.ticket);
  const category = categories.find((item) => item.id === settings.category_id);
  const staffRole = roles.find((role) => role.id === settings.staff_role_id);
  const logChannel = textChannels.find((channel) => channel.id === settings.log_channel_id);
  const panelChannel = textChannels.find((channel) => channel.id === settings.panel_channel_id);
  const enabled = Boolean(settings.category_id && settings.staff_role_id && settings.panel_channel_id);
  const optionsLoading = selectedGuildCanConfigure() && !state.ttsOptions;
  const cooldownMinutes = Math.max(1, Math.round(settings.staff_call_cooldown_seconds / 60));
  const panelMessageUrl =
    state.selectedGuildId && settings.panel_channel_id && settings.panel_message_id
      ? `https://discord.com/channels/${encodeURIComponent(state.selectedGuildId)}/${encodeURIComponent(settings.panel_channel_id)}/${encodeURIComponent(settings.panel_message_id)}`
      : "";
  const publishDisabled = state.ticketPanelPublishing || optionsLoading || !enabled || !selectedGuildCanConfigure();
  return `
    <section class="feature-card ticket-settings-card" aria-label="チケット設定">
      <div class="feature-card__header">
        <div class="panel-heading">
          ${icon("ticket")}<h2>チケット</h2>
        </div>
        <span class="feature-status ${enabled ? "feature-status--on" : ""}">
          ${enabled ? "設定済み" : "未設定"}
        </span>
      </div>
      <div class="settings-grid">
        <label class="field">
          <span>チケットカテゴリ</span>
          <select ${renderPersistentOptionListAttributes(categories)} data-ticket-field="category_id" ${optionsLoading ? "disabled" : ""}>
            <option value="">未設定</option>
            ${categories.map((item) => `<option value="${escapeAttribute(item.id)}" ${item.id === settings.category_id ? "selected" : ""}>${escapeHtml(item.name)}</option>`).join("")}
          </select>
        </label>
        <label class="field">
          <span>スタッフロール</span>
          <select data-ticket-field="staff_role_id" ${optionsLoading ? "disabled" : ""}>
            <option value="">未設定</option>
            ${roles.map((role) => `<option value="${escapeAttribute(role.id)}" ${role.id === settings.staff_role_id ? "selected" : ""}>@${escapeHtml(role.name)}${role.managed ? "（管理ロール）" : ""}</option>`).join("")}
          </select>
        </label>
        <label class="field">
          <span>ログチャンネル</span>
          <select ${renderPersistentOptionListAttributes(textChannels)} data-ticket-field="log_channel_id" ${optionsLoading ? "disabled" : ""}>
            <option value="">未設定</option>
            ${textChannels.map((channel) => `<option value="${escapeAttribute(channel.id)}" ${channel.id === settings.log_channel_id ? "selected" : ""}>#${escapeHtml(channel.name)}</option>`).join("")}
          </select>
        </label>
        <label class="field">
          <span>パネル送信先</span>
          <select ${renderPersistentOptionListAttributes(textChannels)} data-ticket-field="panel_channel_id" ${optionsLoading ? "disabled" : ""}>
            <option value="">未設定</option>
            ${textChannels.map((channel) => `<option value="${escapeAttribute(channel.id)}" ${channel.id === settings.panel_channel_id ? "selected" : ""}>#${escapeHtml(channel.name)}</option>`).join("")}
          </select>
        </label>
        <label class="field">
          <span>パネルタイトル</span>
          <input type="text" maxlength="100" value="${escapeAttribute(settings.panel_title)}" data-ticket-field="panel_title" />
        </label>
        <label class="field">
          <span>スタッフ呼び出し間隔（分）</span>
          <input type="number" min="1" max="1440" step="1" value="${cooldownMinutes}" data-ticket-field="staff_call_cooldown_minutes" />
        </label>
        <label class="field switch-row">
          <span class="switch-row__label">作成者によるクローズ</span>
          <input type="checkbox" data-ticket-field="creator_can_close" ${settings.creator_can_close ? "checked" : ""} />
        </label>
        <div class="field ticket-description-field">
          <span>パネル説明</span>
          <textarea maxlength="1000" rows="4" data-ticket-field="panel_description">${escapeHtml(settings.panel_description)}</textarea>
        </div>
        <div class="field feature-summary feature-summary--wide">
          <span>現在の設定</span>
          <strong>${category ? escapeHtml(category.name) : "カテゴリ未設定"} / ${staffRole ? `@${escapeHtml(staffRole.name)}` : "スタッフ未設定"} / ${panelChannel ? `#${escapeHtml(panelChannel.name)}` : "パネル未設定"}</strong>
        </div>
        <div class="field feature-summary">
          <span>次の番号</span>
          <strong>#${String(settings.next_number).padStart(4, "0")}</strong>
        </div>
        <div class="field feature-summary">
          <span>ログ</span>
          <strong>${logChannel ? `#${escapeHtml(logChannel.name)}` : "未設定"}</strong>
        </div>
      </div>
      <div class="settings-panel__footer">
        ${icon("info")}<span>チケット作成、クローズ、スタッフ呼び出し、対応開始、ユーザー追加・削除はDiscord内のボタンで操作できます。</span>
      </div>
      <div class="feature-card__actions">
        ${
          panelMessageUrl
            ? `<a class="icon-button icon-button--ghost" href="${escapeAttribute(panelMessageUrl)}" target="_blank" rel="noopener">${icon("external")}<span>既存パネルを開く</span></a>`
            : ""
        }
        <button class="icon-button icon-button--primary" type="button" data-action="publish-ticket-panel" ${publishDisabled ? "disabled" : ""}>
          ${icon(state.ticketPanelPublishing ? "refresh" : "ticket")}<span>${state.ticketPanelPublishing ? "送信中" : "パネルを送信"}</span>
        </button>
      </div>
    </section>
  `;
}

function renderRolePanelSettings(textChannels, roles) {
  const settings = normalizeRolePanelSettings(state.featureSettings.role_panel);
  const channel = textChannels.find((item) => item.id === settings.channel_id);
  const configuredOptions = settings.options.filter((option) => option.emoji && option.role_id);
  const enabled = Boolean(settings.channel_id && configuredOptions.length > 0);
  const optionsLoading = selectedGuildCanConfigure() && !state.ttsOptions;
  const panelMessageUrl =
    state.selectedGuildId && settings.channel_id && settings.message_id
      ? `https://discord.com/channels/${encodeURIComponent(state.selectedGuildId)}/${encodeURIComponent(settings.channel_id)}/${encodeURIComponent(settings.message_id)}`
      : "";
  const publishDisabled = state.rolePanelPublishing || optionsLoading || !enabled || !selectedGuildCanConfigure();
  return `
    <section class="feature-card ticket-settings-card" aria-label="ロールパネル設定">
      <div class="feature-card__header">
        <div class="panel-heading">
          ${icon("shield")}<h2>ロールパネル</h2>
        </div>
        <span class="feature-status ${enabled ? "feature-status--on" : ""}">
          ${enabled ? "設定済み" : "未設定"}
        </span>
      </div>
      <div class="settings-grid">
        <label class="field">
          <span>パネル送信先チャンネル</span>
          <select ${renderPersistentOptionListAttributes(textChannels)} data-role-panel-field="channel_id" ${optionsLoading ? "disabled" : ""}>
            <option value="">未設定</option>
            ${textChannels.map((item) => `<option value="${escapeAttribute(item.id)}" ${item.id === settings.channel_id ? "selected" : ""}>#${escapeHtml(item.name)}</option>`).join("")}
          </select>
        </label>
        <label class="field">
          <span>パネルタイトル（テーマ）</span>
          <input type="text" maxlength="100" value="${escapeAttribute(settings.theme)}" data-role-panel-field="theme" />
        </label>
        ${window.DiscatUpgrades?.renderRolePanelStyleFields?.({ settings, optionsLoading, escapeHtml, escapeAttribute }) ?? ""}
        <div class="field feature-summary feature-summary--wide">
          <span>現在の設定</span>
          <strong>${channel ? `#${escapeHtml(channel.name)}` : "送信先未設定"} / ${configuredOptions.length}件のロール</strong>
        </div>
      </div>
      <div class="sticky-rules role-panel-options">
        <div class="sticky-rules__header">
          <span>リアクション絵文字とロール</span>
          <button class="icon-button icon-button--ghost" type="button" data-action="add-role-panel-option" ${optionsLoading || settings.options.length >= ROLE_PANEL_MAX_OPTIONS ? "disabled" : ""}>
            ${icon("plus")}<span>追加</span>
          </button>
        </div>
        <div class="sticky-rules__list">
          ${
            settings.options.length > 0
              ? settings.options.map((option, index) => renderRolePanelOption(option, index, roles, optionsLoading)).join("")
              : `<div class="empty-state">絵文字とロールの組み合わせを追加してください。</div>`
          }
        </div>
      </div>
      <div class="settings-panel__footer">
        ${icon("info")}<span>${
          settings.panel_style === "button"
            ? "ボタンを押すと本人にだけ見える通知でロールを付与・解除します。Bot再起動後もそのまま動作します。"
            : settings.panel_style === "select"
              ? "ドロップダウンメニューからまとめてロールを付け外しできます。Bot再起動後もそのまま動作します。"
              : "ユーザーのリアクションはすぐに削除され、各絵文字はBotのリアクション1件だけが残ります。同じ絵文字をもう一度押すとロールを剥がし、結果メッセージはこのチャンネルに10秒間だけ表示されます。"
        }</span>
      </div>
      <div class="feature-card__actions">
        ${
          panelMessageUrl
            ? `<a class="icon-button icon-button--ghost" href="${escapeAttribute(panelMessageUrl)}" target="_blank" rel="noopener">${icon("external")}<span>現在のパネルを開く</span></a>`
            : ""
        }
        <button class="icon-button icon-button--primary" type="button" data-action="publish-role-panel" ${publishDisabled ? "disabled" : ""}>
          ${icon(state.rolePanelPublishing ? "refresh" : "shield")}<span>${state.rolePanelPublishing ? "送信中" : "パネルを送信"}</span>
        </button>
      </div>
    </section>
  `;
}

function renderRolePanelOption(option, index, roles, optionsLoading) {
  return `
    <div class="dictionary-row dictionary-row--role-panel">
      <label class="field dictionary-row__field">
        <span>リアクション絵文字</span>
        <input type="text" maxlength="100" value="${escapeAttribute(option.emoji)}" placeholder="例: 🎮 または &lt;:name:id&gt;" data-role-panel-option-index="${index}" data-role-panel-option-field="emoji" ${optionsLoading ? "disabled" : ""} />
      </label>
      <label class="field dictionary-row__field">
        <span>付与するロール</span>
        <select data-role-panel-option-index="${index}" data-role-panel-option-field="role_id" ${optionsLoading ? "disabled" : ""}>
          <option value="">未設定</option>
          ${roles.map((role) => `<option value="${escapeAttribute(role.id)}" ${role.id === option.role_id ? "selected" : ""} ${role.managed ? "disabled" : ""}>@${escapeHtml(role.name)}${role.managed ? "（管理ロール）" : ""}</option>`).join("")}
        </select>
      </label>
      <label class="field dictionary-row__field">
        <span>表示ラベル（任意・ボタン/メニュー用）</span>
        <input type="text" maxlength="80" value="${escapeAttribute(option.label || "")}" placeholder="空欄ならロール名" data-role-panel-option-index="${index}" data-role-panel-option-field="label" ${optionsLoading ? "disabled" : ""} />
      </label>
      <button class="icon-button icon-button--ghost dictionary-row__remove" type="button" data-action="remove-role-panel-option" data-index="${index}" title="削除" ${optionsLoading ? "disabled" : ""}>
        ${icon("trash")}
      </button>
    </div>
  `;
}

function renderBumpRankSettings(textChannels, roles) {
  const settings = normalizeBumpRankSettings(state.featureSettings.bump_rank);
  const selectedChannel = textChannels.find((channel) => channel.id === settings.channel_id);
  const selectedRole = roles.find((role) => role.id === settings.role_id);
  const enabled = Boolean(settings.channel_id && settings.role_id);
  return `
    <section class="feature-card" aria-label="Bump/Upランク">
      <div class="feature-card__header">
        <div class="panel-heading">
          ${icon("activity")}<h2>Bump/Upランク</h2>
        </div>
        <span class="feature-status ${enabled ? "feature-status--on" : ""}">
          ${enabled ? "有効" : "未設定"}
        </span>
      </div>
      <div class="settings-grid">
        <label class="field">
          <span>再通知チャンネル</span>
          <select ${renderPersistentOptionListAttributes(textChannels)} data-bump-rank-field="channel_id" ${selectedGuildCanConfigure() && !state.ttsOptions ? "disabled" : ""}>
            <option value="">未設定</option>
            ${textChannels.map((channel) => `<option value="${escapeAttribute(channel.id)}" ${channel.id === settings.channel_id ? "selected" : ""}>#${escapeHtml(channel.name)}</option>`).join("")}
          </select>
        </label>
        <label class="field">
          <span>メンションロール</span>
          <select data-bump-rank-field="role_id" ${selectedGuildCanConfigure() && !state.ttsOptions ? "disabled" : ""}>
            <option value="">未設定</option>
            ${roles.map((role) => `<option value="${escapeAttribute(role.id)}" ${role.id === settings.role_id ? "selected" : ""}>@${escapeHtml(role.name)}${role.managed ? "（管理ロール）" : ""}</option>`).join("")}
          </select>
        </label>
        <div class="field feature-summary feature-summary--wide bump-rank-summary">
          <span>現在の設定</span>
          ${renderBumpRankSummary(selectedChannel, selectedRole)}
        </div>
        <div class="field feature-summary">
          <span>次回Bump</span>
          <strong>${escapeHtml(settings.next_bump_at ? formatDateTime(settings.next_bump_at) : "未検知")}</strong>
        </div>
      </div>
      <div class="settings-panel__footer">
        ${icon("info")}<span>DISBOARDの/bumpとディス速の/up成功を検知すると2時間後に再通知します。サーバーアクティブランキングの集計と定期送信はサーバーランクで設定します。</span>
      </div>
      <div class="feature-card__actions">
        <button class="icon-button icon-button--ghost" type="button" data-action="clear-bump-rank">
          ${icon("trash")}<span>Bump/Up通知を解除</span>
        </button>
      </div>
    </section>
  `;
}

function renderServerRankSettings(textChannels) {
  const settings = normalizeBumpRankSettings(state.featureSettings.bump_rank);
  const selectedSources = normalizeActiveRankingSources(settings.active_ranking_sources);
  const selectedRankingChannel = textChannels.find((channel) => channel.id === settings.ranking_channel_id);
  const resetEnabled = settings.reset_interval !== "none";
  return `
    <section class="feature-card server-rank-card" aria-label="サーバーアクティブランク設定">
      <div class="feature-card__header">
        <div class="panel-heading">
          ${icon("activity")}<h2>サーバーアクティブランク設定</h2>
        </div>
        <span class="feature-status ${selectedSources.length > 0 ? "feature-status--on" : ""}">
          ${selectedSources.length > 0 ? `${selectedSources.length}項目` : "加算なし"}
        </span>
      </div>
      <div class="settings-grid server-rank-settings-grid">
        ${renderActiveRankingSourceSettings(settings)}
        ${renderServerRankPointRules(settings)}
        <label class="field">
          <span>アクティブランクリセット周期</span>
          <select data-bump-rank-field="reset_interval" ${selectedGuildCanConfigure() && !state.ttsOptions ? "disabled" : ""}>
            ${BUMP_RANK_RESET_INTERVALS.map((interval) => `<option value="${escapeAttribute(interval.id)}" ${interval.id === settings.reset_interval ? "selected" : ""}>${escapeHtml(interval.label)}</option>`).join("")}
          </select>
        </label>
        <label class="field">
          <span>リセット時ランキング送信チャンネル</span>
          <select ${renderPersistentOptionListAttributes(textChannels)} data-bump-rank-field="ranking_channel_id" ${!resetEnabled || (selectedGuildCanConfigure() && !state.ttsOptions) ? "disabled" : ""}>
            <option value="">未設定</option>
            ${textChannels.map((channel) => `<option value="${escapeAttribute(channel.id)}" ${channel.id === settings.ranking_channel_id ? "selected" : ""}>#${escapeHtml(channel.name)}</option>`).join("")}
          </select>
        </label>
        <div class="field feature-summary feature-summary--wide active-rank-schedule-summary">
          <span>リセット送信</span>
          ${renderActiveRankScheduleSummary(selectedRankingChannel, settings)}
        </div>
      </div>
      <div class="settings-panel__footer">
        ${icon("info")}<span>アクティブランクは、メッセージ数、テキスト数、VC時間、BUMP/UP回数を期間ごとに集計します。</span>
      </div>
    </section>
    ${renderGuildRankingsPanel()}
  `;
}

function renderActiveRankingSourceSettings(settings) {
  const selectedSources = normalizeActiveRankingSources(settings.active_ranking_sources);
  const selected = new Set(selectedSources);
  return `
    <div class="field feature-summary feature-summary--wide active-ranking-settings">
      <span>アクティブランクに加算する項目</span>
      <div class="active-ranking-source-options">
        ${ACTIVE_RANKING_SOURCES.map((source) => `
          <label class="active-ranking-source ${selected.has(source.id) ? "active-ranking-source--selected" : ""}">
            <input type="checkbox" data-bump-rank-source="${escapeAttribute(source.id)}" ${selected.has(source.id) ? "checked" : ""} />
            <strong>${escapeHtml(source.label)}</strong>
            <small>${escapeHtml(source.metric)}</small>
          </label>
        `).join("")}
      </div>
    </div>
  `;
}

function renderServerRankPointRules(settings) {
  const selected = new Set(normalizeActiveRankingSources(settings.active_ranking_sources));
  return `
    <div class="field feature-summary feature-summary--wide server-rank-point-rules">
      <span>ポイント換算</span>
      <div class="server-rank-rule-grid">
        ${ACTIVE_RANKING_SOURCES.map((source) => `
          <div class="server-rank-rule ${selected.has(source.id) ? "server-rank-rule--active" : ""}">
            <strong>${escapeHtml(source.label)}</strong>
            <span>${escapeHtml(serverRankPointRuleText(source.id))}</span>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

function serverRankPointRuleText(source) {
  if (source === "text") {
    return "100文字 = 1pt";
  }
  if (source === "message") {
    return "1送信 = 1pt";
  }
  if (source === "vc") {
    return "1分 = 1pt";
  }
  if (source === "bump") {
    return "Bump/Up獲得pt";
  }
  return "";
}

function renderGuildRankingsPanel() {
  const rankings = normalizeGuildRankings(state.guildRankings);
  const period = normalizedRankingPeriod();
  const periodMeta = rankingPeriodMeta(period);
  const activeSources = normalizeActiveRankingSources(
    state.featureSettings?.bump_rank?.active_ranking_sources ?? rankings.active_sources,
  );
  const activeEntries = activeRankingEntriesForSources(rankings, activeSources);
  return `
    <section class="feature-card guild-ranking-panel" aria-label="サーバーアクティブランキング">
      <div class="feature-card__header">
        <div class="panel-heading">
          ${icon("activity")}<h2>サーバーアクティブランキング</h2>
        </div>
        <button class="icon-button icon-button--ghost" type="button" data-action="guild-ranking-refresh" ${state.guildRankingsLoading ? "disabled" : ""}>
          ${icon("refresh")}<span>${state.guildRankingsLoading ? "更新中" : "更新"}</span>
        </button>
      </div>
      <div class="activity-period-tabs activity-period-tabs--wide" role="tablist" aria-label="ランキング期間">
        ${RANKING_PERIODS.map((item) => `
          <button class="activity-period-tab ${period === item.id ? "activity-period-tab--active" : ""}" type="button" role="tab" aria-selected="${period === item.id}" data-ranking-period="${escapeAttribute(item.id)}">
            ${escapeHtml(item.label)}
          </button>
        `).join("")}
      </div>
      <div class="activity-range-summary">
        <strong>${escapeHtml(periodMeta.summary)}</strong>
        <span>${escapeHtml(rankingRangeLabel(rankings))}</span>
      </div>
      <div class="active-ranking-source-summary">
        ${activeSources.length > 0
          ? activeSources.map((source) => `<span>${escapeHtml(activeRankingSourceLabel(source))}</span>`).join("")
          : `<span>加算項目なし</span>`}
      </div>
      ${renderGuildRankingMetricSummary(rankings, activeEntries)}
      ${state.guildRankingsError ? `<div class="status-banner status-banner--error">${icon("alert")}<span>${escapeHtml(state.guildRankingsError)}</span></div>` : ""}
      <div class="guild-ranking-grid">
        ${renderRankingBoard("サーバーアクティブ", activeEntries, "active")}
        ${renderRankingBoard("文字数", rankings.text, "text")}
        ${renderRankingBoard("メッセージ", rankings.message, "message")}
        ${renderRankingBoard("VC", rankings.vc, "vc")}
        ${renderRankingBoard("BUMP/UP", rankings.bump, "bump")}
      </div>
    </section>
  `;
}

function renderGuildRankingMetricSummary(rankings, activeEntries) {
  const totals = guildRankingTotals(rankings, activeEntries);
  return `
    <div class="guild-ranking-metric-grid" aria-label="期間内訳">
      ${renderGuildRankingMetricCard("総合pt", `${formatCompactNumber(totals.points)} pt`, "加算対象の合計")}
      ${renderGuildRankingMetricCard("メッセージ", `${formatCompactNumber(totals.message_count)}件`, "期間内送信数")}
      ${renderGuildRankingMetricCard("テキスト", `${formatCompactNumber(totals.character_count)}文字`, "期間内文字数")}
      ${renderGuildRankingMetricCard("VC時間", formatActivityDuration(totals.vc_seconds), "期間内接続")}
      ${renderGuildRankingMetricCard("BUMP/UP", `${formatCompactNumber(totals.bump_count)}回 / ${formatCompactNumber(totals.bump_points)} pt`, "期間内実行")}
    </div>
  `;
}

function renderGuildRankingMetricCard(label, value, caption) {
  return `
    <div class="guild-ranking-metric-card">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
      <small>${escapeHtml(caption)}</small>
    </div>
  `;
}

function renderRankingBoard(title, entries, metric) {
  return `
    <section class="ranking-board" aria-label="${escapeAttribute(title)}ランキング">
      <div class="ranking-board__header">
        <span>${escapeHtml(title)}</span>
        <strong>${escapeHtml(`${entries.length}人`)}</strong>
      </div>
      <div class="ranking-board__list">
        ${entries.length > 0
          ? entries.slice(0, 20).map((entry) => renderRankingRow(entry, metric)).join("")
          : `<div class="empty-state">まだ記録がありません。</div>`}
      </div>
    </section>
  `;
}

function renderRankingRow(entry, metric) {
  return `
    <div class="ranking-row">
      <span class="ranking-row__rank">${escapeHtml(`#${entry.rank}`)}</span>
      <div class="ranking-row__user">
        <strong>${escapeHtml(rankingUserLabel(entry))}</strong>
        <small>${escapeHtml(formatRankingDetail(entry))}</small>
        ${renderRankingBreakdown(entry)}
      </div>
      <span class="ranking-row__value">${escapeHtml(formatRankingMetric(entry, metric))}</span>
    </div>
  `;
}

function renderRankingBreakdown(entry) {
  const chips = [
    ["メッセージ", `${formatCompactNumber(entry.message_count)}件`],
    ["文字", `${formatCompactNumber(entry.character_count)}文字`],
    ["VC", formatActivityDuration(entry.vc_seconds)],
    ["BUMP/UP", `${formatCompactNumber(entry.bump_count)}回`],
    ["BUMP pt", `${formatCompactNumber(entry.bump_points)}pt`],
  ];
  return `
    <div class="ranking-row__breakdown" aria-label="ランキング内訳">
      ${chips.map(([label, value]) => `
        <span class="ranking-row__chip">
          <small>${escapeHtml(label)}</small>
          <strong>${escapeHtml(value)}</strong>
        </span>
      `).join("")}
    </div>
  `;
}

function guildRankingTotals(rankings, activeEntries) {
  const mergedEntries = mergeGuildRankingEntries(rankings);
  return mergedEntries.reduce((totals, entry) => ({
    points: totals.points,
    message_count: totals.message_count + entry.message_count,
    character_count: totals.character_count + entry.character_count,
    vc_seconds: totals.vc_seconds + entry.vc_seconds,
    bump_count: totals.bump_count + entry.bump_count,
    bump_points: totals.bump_points + entry.bump_points,
  }), {
    points: activeEntries.reduce((total, entry) => total + entry.points, 0),
    message_count: 0,
    character_count: 0,
    vc_seconds: 0,
    bump_count: 0,
    bump_points: 0,
  });
}

function mergeGuildRankingEntries(rankings) {
  const entriesByUser = new Map();
  for (const entries of [rankings.active, rankings.text, rankings.message, rankings.vc, rankings.bump]) {
    for (const entry of entries) {
      const current = entriesByUser.get(entry.user_id) ?? {
        ...entry,
        points: 0,
        message_count: 0,
        character_count: 0,
        vc_seconds: 0,
        bump_count: 0,
        bump_points: 0,
      };
      entriesByUser.set(entry.user_id, {
        ...current,
        display_name: current.display_name || entry.display_name,
        message_count: Math.max(current.message_count, entry.message_count),
        character_count: Math.max(current.character_count, entry.character_count),
        vc_seconds: Math.max(current.vc_seconds, entry.vc_seconds),
        bump_count: Math.max(current.bump_count, entry.bump_count),
        bump_points: Math.max(current.bump_points, entry.bump_points),
      });
    }
  }
  return Array.from(entriesByUser.values());
}

function activeRankingEntriesForSources(rankings, sources) {
  const normalizedSources = normalizeActiveRankingSources(sources);
  if (sameStringList(normalizedSources, normalizeActiveRankingSources(rankings.active_sources))) {
    return rankings.active;
  }
  const entriesByUser = new Map();
  for (const entries of [rankings.text, rankings.message, rankings.vc, rankings.bump]) {
    for (const entry of entries) {
      const current = entriesByUser.get(entry.user_id) ?? {
        ...entry,
        points: 0,
        message_count: 0,
        character_count: 0,
        vc_seconds: 0,
        bump_count: 0,
        bump_points: 0,
      };
      entriesByUser.set(entry.user_id, {
        ...current,
        display_name: current.display_name || entry.display_name,
        message_count: Math.max(current.message_count, entry.message_count),
        character_count: Math.max(current.character_count, entry.character_count),
        vc_seconds: Math.max(current.vc_seconds, entry.vc_seconds),
        bump_count: Math.max(current.bump_count, entry.bump_count),
        bump_points: Math.max(current.bump_points, entry.bump_points),
      });
    }
  }
  return Array.from(entriesByUser.values())
    .map((entry) => ({
      ...entry,
      points: rankingPointsForSources(entry, normalizedSources),
    }))
    .filter((entry) => entry.points > 0)
    .sort(compareRankingEntries)
    .slice(0, 50)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

function normalizedRankingPeriod() {
  return normalizeRankingPeriod(state.activeRankingPeriod);
}

function rankingPeriodMeta(period) {
  return RANKING_PERIODS.find((item) => item.id === period) ?? RANKING_PERIODS[0];
}

function rankingRangeLabel(rankings) {
  if (!rankings.start_date || !rankings.end_date) {
    return "期間データなし";
  }
  return rankings.start_date === rankings.end_date
    ? rankings.start_date
    : `${rankings.start_date} - ${rankings.end_date}`;
}

function activeRankingSourceLabel(source) {
  return ACTIVE_RANKING_SOURCES.find((item) => item.id === source)?.label ?? source;
}

function rankingUserLabel(entry) {
  return entry.display_name || `User ${entry.user_id}`;
}

function formatRankingMetric(entry, metric) {
  if (metric === "text") {
    return `${formatCompactNumber(entry.character_count)}文字`;
  }
  if (metric === "message") {
    return `${formatCompactNumber(entry.message_count)}件`;
  }
  if (metric === "vc") {
    return formatActivityDuration(entry.vc_seconds);
  }
  if (metric === "bump") {
    return `${formatCompactNumber(entry.bump_count)}回 / ${formatCompactNumber(entry.bump_points)}pt`;
  }
  return `${formatCompactNumber(entry.points)} pt`;
}

function rankingPointsForSources(entry, sources) {
  return sources.reduce((total, source) => {
    if (source === "text") {
      return total + Math.floor(entry.character_count / 100);
    }
    if (source === "message") {
      return total + entry.message_count;
    }
    if (source === "vc") {
      return total + (entry.vc_seconds > 0 ? Math.ceil(entry.vc_seconds / 60) : 0);
    }
    if (source === "bump") {
      return total + entry.bump_points;
    }
    return total;
  }, 0);
}

function compareRankingEntries(left, right) {
  return (
    right.points - left.points
    || right.message_count - left.message_count
    || right.character_count - left.character_count
    || right.vc_seconds - left.vc_seconds
    || right.bump_points - left.bump_points
    || right.bump_count - left.bump_count
    || left.user_id.localeCompare(right.user_id)
  );
}

function formatRankingDetail(entry) {
  return [
    `${formatCompactNumber(entry.message_count)}件`,
    `${formatCompactNumber(entry.character_count)}文字`,
    formatActivityDuration(entry.vc_seconds),
    `${formatCompactNumber(entry.bump_count)}回 BUMP/UP`,
    `${formatCompactNumber(entry.bump_points)}pt`,
  ].join(" / ");
}

function renderHostAdminPanel() {
  const status = state.hostStatus;
  const bot = status?.bot_status ?? null;
  const activeTab = normalizedHostAdminTab();
  const autoRefreshLabel = activeTab === "playlists"
    ? "手動更新"
    : `自動更新 ${Math.round(HOST_REFRESH_INTERVAL_MS / 1000)}秒`;
  const refreshBusy = state.hostLoading || state.adminPlaylistsLoading;
  return `
    <section class="settings-panel host-admin" aria-label="BOT管理者用ページ">
      <div class="settings-panel__header">
        <div class="panel-heading">
          ${icon("activity")}<h2>管理者用</h2>
        </div>
        <div class="host-admin__toolbar">
          <span class="refresh-pill ${refreshBusy ? "refresh-pill--loading" : ""}">
            ${icon("radio")}<span>${escapeHtml(autoRefreshLabel)}</span><small>${escapeHtml(formatTimeOnly(state.hostLastUpdatedAt))}</small>
          </span>
          ${renderBotMonitorLink()}
          <button class="icon-button icon-button--primary" type="button" data-action="refresh-host" ${refreshBusy ? "disabled" : ""}>
            ${icon("refresh")}<span>${refreshBusy ? "更新中" : "今すぐ更新"}</span>
          </button>
        </div>
      </div>
      ${
        status
          ? `
            ${renderHostAdminTabs(activeTab, status)}
            <div class="host-admin__tab-panel" role="tabpanel" id="host-admin-panel-${escapeAttribute(activeTab)}" aria-labelledby="host-admin-tab-${escapeAttribute(activeTab)}">
              ${renderHostAdminTabPanel(activeTab, status, bot)}
            </div>
          `
          : `<div class="empty-state">${state.hostLoading ? "管理者用情報を取得中です。" : "管理者用情報はまだ取得されていません。"}</div>`
      }
    </section>
  `;
}

// Admin-only BOT monitor (monitor/index.html): every guild's command history, VC and both bots' status.
function renderBotMonitorLink() {
  return `
    <a class="icon-button bot-monitor-link" href="./monitor/" target="_blank" rel="noopener" title="全サーバーのコマンド履歴・VC・BOTの状態を別タブで開きます">
      ${icon("monitor")}<span>BOTモニター</span>${icon("external")}
    </a>
  `;
}

function normalizedHostAdminTab() {
  return HOST_ADMIN_TABS.some((tab) => tab.id === state.activeHostAdminTab)
    ? state.activeHostAdminTab
    : "bot";
}

function renderHostAdminTabs(activeTab, status) {
  return `
    <div class="host-admin-tabs" role="tablist" aria-label="管理者用ページ表示">
      ${HOST_ADMIN_TABS.map((tab) => {
        const selected = activeTab === tab.id;
        return `
          <button
            id="host-admin-tab-${escapeAttribute(tab.id)}"
            class="host-admin-tab ${selected ? "host-admin-tab--active" : ""}"
            type="button"
            role="tab"
            aria-selected="${selected}"
            aria-controls="host-admin-panel-${escapeAttribute(tab.id)}"
            data-host-admin-tab="${escapeAttribute(tab.id)}"
          >
            ${icon(tab.icon)}
            <span>${escapeHtml(tab.label)}</span>
            <strong>${escapeHtml(hostAdminTabMeta(tab.id, status))}</strong>
          </button>
        `;
      }).join("")}
    </div>
  `;
}

function hostAdminTabMeta(tabId, status) {
  if (tabId === "playlists") {
    const totalTracks = state.adminPlaylists.reduce((total, playlist) => total + (playlist.tracks?.length ?? 0), 0);
    return state.adminPlaylistsLoading ? "取得中" : `${state.adminPlaylists.length}人 / ${totalTracks}曲`;
  }
  if (tabId === "logs") {
    return `${state.hostLogs.length}件`;
  }
  if (tabId === "database") {
    const files = status?.database_files ?? [];
    const totalBytes = files.reduce((total, file) => total + (file.size_bytes ?? 0), 0);
    return `${files.length}ファイル / ${formatBytes(totalBytes)}`;
  }
  return botStatusLabel(status?.bot_status ?? null);
}

function renderHostAdminTabPanel(activeTab, status, bot) {
  if (activeTab === "playlists") {
    return renderAdminPlaylistsPanel();
  }
  if (activeTab === "logs") {
    return `
      <section class="host-card host-logs">
        <div class="host-card__header">
          ${icon("history")}<h3>操作ログ</h3>
          <span class="feature-status ${state.hostLogs.length ? "feature-status--on" : ""}">
            ${escapeHtml(`${state.hostLogs.length}件`)}
          </span>
        </div>
        ${renderHostLogs()}
      </section>
    `;
  }
  if (activeTab === "database") {
    return renderHostDatabasePanel(status);
  }
  return renderHostBotDetailsTab(status, bot);
}

function renderHostBotDetailsTab(status, bot) {
  return `
    ${renderHostOverview(status, bot)}
    ${renderHostVoicePanel()}
    <div class="host-metrics">
      ${renderMetricTile("BOT起動時間", formatDuration(bot?.uptime_seconds), formatDateTime(bot?.started_at), Boolean(bot?.online))}
      ${renderMetricTile("Discord Ping", bot?.latency_ms == null ? "測定中" : `${bot.latency_ms}ms`, `${bot?.guild_count ?? 0}サーバー / ${bot?.voice_connection_count ?? 0}VC`, Boolean(bot?.online))}
      ${renderMetricTile("API起動時間", formatDuration(status.uptime_seconds), `PID ${status.process_id}`, true)}
      ${renderMetricTile("データ空き容量", formatBytes(status.data_dir_free_bytes), `${formatBytes(status.data_dir_used_bytes)} 使用中`, status.data_dir_free_bytes > 0)}
    </div>
    ${renderAdminGuildAccessPanel({
      botLabel: "Discat One",
      guilds: bot?.guilds ?? [],
      inviteLinks: state.hostInviteLinks,
      inviteRunningId: state.hostInviteRunning,
      action: "create-host-guild-invite",
    })}
    <div class="host-admin__grid">
      <section class="host-card">
        <div class="host-card__header">
          ${icon("bot")}<h3>BOTランタイム</h3>
        </div>
        ${renderDetailList([
          ["ユーザー", bot?.username ?? "未取得"],
          ["BOT ID", bot?.user_id ?? "未取得"],
          ["BOT PID", bot?.process_id ?? "未取得"],
          ["最終Ready", formatDateTime(bot?.last_ready_at)],
          ["最終更新", formatDateTime(bot?.status_updated_at)],
          ["同期済み", bot?.command_sync_completed ? "はい" : "いいえ"],
          ["Slash Commands", bot?.slash_command_count ?? 0],
          ["読み込みCog", (bot?.loaded_extensions ?? []).length ? bot.loaded_extensions.join(", ") : "未取得"],
        ])}
      </section>
      <section class="host-card">
        <div class="host-card__header">
          ${icon("server")}<h3>API / ホスト</h3>
        </div>
        ${renderDetailList([
          ["ホスト名", status.hostname],
          ["Python", status.python_version],
          ["API起動", formatDateTime(status.api_started_at)],
          ["処理時間", `${status.api_latency_ms.toFixed(2)}ms`],
          ["公開ポート", status.public_api_port],
          ["UPnP", status.upnp_enabled ? "有効" : "無効"],
          ["UPnPリース", formatDuration(status.configuration.upnp_lease_seconds)],
        ])}
      </section>
      <section class="host-card">
        <div class="host-card__header">
          ${icon("settings")}<h3>細かな設定</h3>
        </div>
        ${renderDetailList([
          ["ダッシュボード", status.dashboard_url],
          ["API Host", status.configuration.api_host],
          ["許可Origin", status.configuration.dashboard_allowed_origins.join(", ")],
          ["PC操作", status.configuration.host_control_enabled ? "有効" : "無効"],
          ["許可ユーザー", `${status.configuration.host_control_allowed_user_count}人`],
          ["JWT有効期限", `${status.configuration.jwt_access_token_minutes}分`],
          ["セッションTTL", formatDuration(status.configuration.session_ttl_seconds)],
        ])}
      </section>
      <section class="host-card host-card--actions">
        <div class="host-card__header">
          ${icon("terminal")}<h3>PC操作</h3>
        </div>
        <div class="host-actions">
          ${renderHostActionButton("open_dashboard", "ダッシュボードを開く", "external")}
          ${renderHostActionButton("open_data_dir", "データフォルダを開く", "folder")}
          ${renderHostActionButton("refresh_upnp", "UPnP更新", "refresh")}
        </div>
      </section>
    </div>
  `;
}

function hostVoicePanelActive() {
  return state.activeProduct === "one" && canViewHostAdmin() && activeSettingsView() === "host" &&
    normalizedHostAdminTab() === "bot" && Boolean(state.hostStatus && getAuthToken()) && !serviceStatusOnlyActive();
}

function hostVoiceConnections() {
  const bot = state.hostStatus?.bot_status;
  if (!bot?.online || bot.stale || !Array.isArray(bot.voice_connections)) return [];
  const isId = (value) => typeof value === "string" && /^[1-9]\d{0,19}$/.test(value);
  return bot.voice_connections.filter((vc) => isId(vc?.guild_id) && isId(vc.channel_id));
}

function renderHostVoicePanel() {
  const session = hostVoiceSession;
  const connections = session ? [session.vc] : hostVoiceConnections();
  const bot = state.hostStatus?.bot_status;
  const unavailable = !bot?.online || bot.stale || !Array.isArray(bot.voice_connections);
  const status = session?.status ?? (unavailable ? "未取得" : `${connections.length} VC`);
  const tone = session?.live ? "feature-status--on" : session ? "feature-status--warning" : "";
  const guide = session?.live
    ? "音声は保存しません。"
    : "「試聴を開始」を押すと、最大一時間会話を聞けます。音声は保存しません。";
  const rows = connections.map((vc) => {
    const channel = vc.channel_name || vc.channel_id;
    const guild = vc.guild_name || vc.guild_id;
    const disabledReason = vc.is_stage ? "ステージは対象外" : vc.member_count > 0 ? "" : "参加者なし";
    const label = session ? (session.live ? "試聴を停止" : "取り消す") : disabledReason || "試聴を開始";
    return `
      <div class="host-voice__row">
        <div>
          <strong>${escapeHtml(channel)}</strong>
          <small>${escapeHtml(guild)} · 参加者 ${escapeHtml(vc.member_count)}人</small>
        </div>
        <button type="button" class="icon-button ${session ? "icon-button--ghost upgrade-danger-btn" : "icon-button--primary"}"
          aria-label="${escapeAttribute(`${label}（${guild}・${channel}）`)}"
          data-action="${session ? "stop-host-voice" : "request-host-voice"}"
          data-voice-guild="${escapeAttribute(vc.guild_id)}" data-voice-channel="${escapeAttribute(vc.channel_id)}"
          ${!session && disabledReason ? "disabled" : ""}>
          ${icon(session ? "close" : "play")}<span>${label}</span>
        </button>
      </div>
    `;
  }).join("");
  return `
    <section class="host-card host-voice" aria-label="VC音声のライブ再生" data-host-voice-panel>
      <div class="host-card__header">
        ${icon("volume")}<h3>VC音声のライブ再生</h3>
        <span class="feature-status ${tone}" role="status">${escapeHtml(status)}</span>
      </div>
      ${state.hostVoiceNotice ? `<p role="status" class="host-voice__notice">${escapeHtml(state.hostVoiceNotice)}</p>` : ""}
      ${rows ? `
        <p>${guide}</p>
        ${rows}
        ${renderHostVoicePeople(session)}
        <p>${session?.live ? "試聴は最長60分です。" : "閲覧・接続権限のある通常のVCが対象です。参加者は誰でも停止できます。"}参加者が入退室するか、あなたが「BOT詳細」を離れると自動で停止します。</p>
      ` : unavailable ? "<p>VCの接続状況を取得できませんでした。</p>" : "<p>現在、Discat One が接続中のVCはありません。</p>"}
    </section>
  `;
}

// Participant tiles: the bot lists them when playback goes live, then reports who is
// audible with each audio frame and mute changes. Older bots send neither: no tiles.
const HOST_VOICE_USER_ID = /^[1-9]\d{0,19}$/;
const HOST_VOICE_SPEAKING_HOLD_SECONDS = 0.3;

function hostVoiceIdSet(value) {
  return new Set(Array.isArray(value) ? value.filter((id) => typeof id === "string" && HOST_VOICE_USER_ID.test(id)) : []);
}

function hostVoiceAvatarUrl(value) {
  if (typeof value !== "string" || value.length > 512) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "cdn.discordapp.com" ? url.href : null;
  } catch {
    return null;
  }
}

function setHostVoiceParticipants(session, payload) {
  const people = [];
  for (const item of Array.isArray(payload?.participants) ? payload.participants.slice(0, 48) : []) {
    const id = item?.id;
    if (typeof id !== "string" || !HOST_VOICE_USER_ID.test(id) || people.some((person) => person.id === id)) continue;
    const name = typeof item.name === "string" ? item.name.trim().slice(0, 64) : "";
    people.push({ id, name: name || "メンバー", avatar: hostVoiceAvatarUrl(item.avatar) });
  }
  const count = Number(payload?.participant_count);
  session.people = people;
  session.peopleCount = Number.isInteger(count) && count > people.length && count < 10000 ? count : people.length;
  setHostVoiceFlags(session, payload);
}

function setHostVoiceFlags(session, payload) {
  if (!Array.isArray(payload?.muted) && !Array.isArray(payload?.deafened)) return false;
  session.muted = hostVoiceIdSet(payload.muted);
  session.deafened = hostVoiceIdSet(payload.deafened);
  return true;
}

function hostVoiceMuteLabel(session, id) {
  if (session.deafened.has(id)) return "スピーカーミュート中";
  return session.muted.has(id) ? "マイクミュート中" : "";
}

function renderHostVoiceMute(session, id) {
  const label = hostVoiceMuteLabel(session, id);
  return label ? icon(session.deafened.has(id) ? "headphonesOff" : "micOff") : "";
}

function renderHostVoicePeople(session) {
  if (!session?.live || !session.people?.length) return "";
  const more = session.peopleCount - session.people.length;
  const tiles = session.people.map((person) => {
    const mute = hostVoiceMuteLabel(session, person.id);
    const initial = Array.from(person.name)[0] ?? "?";
    return `
      <li class="host-voice__person${session.speakingNow.has(person.id) ? " is-speaking" : ""}" data-voice-speaker="${escapeAttribute(person.id)}">
        <span class="host-voice__avatar" aria-hidden="true">
          <span>${escapeHtml(initial)}</span>
          ${person.avatar ? `<img src="${escapeAttribute(person.avatar)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" />` : ""}
        </span>
        <span class="host-voice__name">${escapeHtml(person.name)}</span>
        <span class="host-voice__mute" data-voice-mute ${mute ? `role="img" aria-label="${mute}" title="${mute}"` : "hidden"}>${renderHostVoiceMute(session, person.id)}</span>
      </li>
    `;
  }).join("");
  return `
    <ul class="host-voice__people" aria-label="VCの参加者（話している人は緑の枠で表示）">
      ${tiles}
      ${more > 0 ? `<li class="host-voice__person host-voice__person--more">ほか${escapeHtml(more)}人</li>` : ""}
    </ul>
  `;
}

// Update tiles in place: replacing the panel 25 times a second would also replace
// the stop button under the pointer.
function syncHostVoiceTiles(session, { flags = false } = {}) {
  for (const tile of root.querySelectorAll("[data-host-voice-panel] [data-voice-speaker]")) {
    const id = tile.dataset.voiceSpeaker;
    tile.classList.toggle("is-speaking", session.speakingNow.has(id));
    const badge = flags ? tile.querySelector("[data-voice-mute]") : null;
    if (!badge) continue;
    const label = hostVoiceMuteLabel(session, id);
    badge.hidden = !label;
    badge.innerHTML = renderHostVoiceMute(session, id);
    for (const name of ["title", "aria-label"]) {
      if (label) badge.setAttribute(name, label);
      else badge.removeAttribute(name);
    }
    if (label) badge.setAttribute("role", "img");
    else badge.removeAttribute("role");
  }
}

// Light a tile while that person's audio is actually playing, not when it arrives.
function markHostVoiceSpeaking(session, ids, slot) {
  if (!Array.isArray(ids) || !session.people.length) return;
  for (const id of ids) {
    if (typeof id !== "string" || !session.people.some((person) => person.id === id)) continue;
    const span = session.speakers.get(id);
    const from = span && span.until >= slot.start ? span.from : slot.start;
    session.speakers.set(id, { from, until: slot.end + HOST_VOICE_SPEAKING_HOLD_SECONDS });
  }
  if (session.speakers.size) tickHostVoiceSpeaking(session);
}

function tickHostVoiceSpeaking(session) {
  window.clearTimeout(session.speakTimer);
  session.speakTimer = null;
  if (hostVoiceSession !== session) return;
  const now = session.audio.currentTime;
  const speaking = new Set();
  for (const [id, span] of session.speakers) {
    if (span.until <= now) session.speakers.delete(id);
    else if (span.from <= now + 0.02) speaking.add(id);
  }
  const changed = speaking.size !== session.speakingNow.size || [...speaking].some((id) => !session.speakingNow.has(id));
  session.speakingNow = speaking;
  if (changed) syncHostVoiceTiles(session);
  if (session.speakers.size) session.speakTimer = window.setTimeout(() => tickHostVoiceSpeaking(session), 50);
}

function refreshHostVoicePanel() {
  const panel = root.querySelector("[data-host-voice-panel]");
  if (panel) panel.outerHTML = renderHostVoicePanel();
}

function stopHostVoice(message = "") {
  const session = hostVoiceSession;
  hostVoiceSession = null;
  state.hostVoiceNotice = message;
  if (!session) return;
  window.clearTimeout(session.timer);
  window.clearTimeout(session.speakTimer);
  session.controller.abort();
  session.audio?.close().catch(() => {});
  if (message) refreshHostVoicePanel();
}

function queueHostVoiceAudio(session, pcm) {
  if (!session.live || typeof pcm !== "string" || !pcm || pcm.length > 65536) {
    throw new ApiError(502, "VCの音声データが不正です。");
  }
  const audio = session.audio;
  if (audio.state !== "running") throw new ApiError(0, "ブラウザが音声の再生を中断しました。");
  // Bound latency when a proxy or a suspended tab delivers several frames at once.
  const now = audio.currentTime;
  if (session.nextTime > now + 0.4) return { start: now, end: now + 0.04 };
  const bytes = atob(pcm);
  if (bytes.length % 2) throw new ApiError(502, "VCの音声データが不正です。");
  const buffer = audio.createBuffer(1, bytes.length / 2, 48000);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) {
    const sample = bytes.charCodeAt(2 * i) | (bytes.charCodeAt(2 * i + 1) << 8);
    samples[i] = (sample >= 32768 ? sample - 65536 : sample) / 32768;
  }
  const source = audio.createBufferSource();
  source.buffer = buffer;
  source.connect(audio.destination);
  const start = session.nextTime > now ? session.nextTime : now + 0.1;
  source.start(start);
  session.nextTime = start + buffer.duration;
  return { start, end: session.nextTime };
}

async function requestHostVoice(guildId, channelId) {
  if (hostVoiceSession || !hostVoicePanelActive() || !isAllowedOneApiBase(API_BASE_URL)) return;
  const vc = hostVoiceConnections().find((item) => item.guild_id === guildId && item.channel_id === channelId);
  if (!vc || vc.is_stage || !(vc.member_count > 0)) return;
  const token = getAuthToken();
  if (!token) return;
  const session = {
    vc, controller: new AbortController(), status: "接続中", live: false, nextTime: 0,
    people: [], peopleCount: 0, muted: new Set(), deafened: new Set(), speakers: new Map(), speakingNow: new Set(),
  };
  hostVoiceSession = session;
  state.hostVoiceNotice = "";
  const armTimeout = () => {
    window.clearTimeout(session.timer);
    session.timer = window.setTimeout(() => {
      if (hostVoiceSession === session) stopHostVoice("VCの音声接続がタイムアウトしました。");
    }, 30000);
  };
  armTimeout();
  try {
    // Unlock audio on the button click, before the Discord notice and countdown.
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) throw new ApiError(0, "このブラウザではVCの音声を再生できません。");
    session.audio = new AudioContext();
    const ready = session.audio.resume();
    refreshHostVoicePanel();
    await ready;
    if (hostVoiceSession !== session) return;
    if (token !== getAuthToken() || !hostVoicePanelActive()) {
      stopHostVoice("ログイン状態が変わったため、接続を中止しました。");
      return;
    }
    const response = await fetch(`${API_BASE_URL}/host/guilds/${guildId}/voice/${channelId}/stream`, {
      method: "POST",
      headers: { Accept: "text/event-stream", Authorization: `Bearer ${token}` },
      credentials: "omit",
      redirect: "error",
      cache: "no-store",
      signal: session.controller.signal,
    });
    if (hostVoiceSession !== session) return;
    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      if (hostVoiceSession !== session) return;
      if (response.status === 401 && token === getAuthToken()) {
        clearAuthToken();
        resetSessionState();
        return;
      }
      throw new ApiError(response.status, apiErrorMessage(response.status, payload));
    }
    if (!response.body || !response.headers.get("content-type")?.startsWith("text/event-stream")) {
      throw new ApiError(502, "VCの音声配信に接続できませんでした。");
    }
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let pending = "";
    while (hostVoiceSession === session) {
      const { value, done } = await reader.read();
      if (hostVoiceSession !== session) return;
      if (done) break;
      pending += decoder.decode(value, { stream: true });
      const frames = pending.split(/\r?\n\r?\n/);
      pending = frames.pop();
      if (pending.length > 131072) throw new ApiError(502, "VCの音声データが大きすぎます。");
      for (const frame of frames) {
        const event = parseDashboardStreamEvent(frame, "VCの配信データを読み取れませんでした。");
        if (!event) continue;
        armTimeout();
        const { type, payload } = event;
        if (type === "audio") {
          const slot = queueHostVoiceAudio(session, payload.pcm);
          if (setHostVoiceFlags(session, payload)) syncHostVoiceTiles(session, { flags: true });
          markHostVoiceSpeaking(session, payload.speaking, slot);
        } else if (type === "ping") {
          if (session.live && setHostVoiceFlags(session, payload)) syncHostVoiceTiles(session, { flags: true });
        } else if (type === "end" || type === "error") {
          stopHostVoice(payload.detail || (type === "end" ? "再生を終了しました。" : "VCの音声を再生できません。"));
          return;
        } else if (type === "starting" || type === "live") {
          session.live = type === "live";
          if (session.live) setHostVoiceParticipants(session, payload);
          const status = session.live ? "試聴中" : `開始まであと${payload.seconds}秒`;
          if (session.status !== status) {
            session.status = status;
            refreshHostVoicePanel();
          }
        }
      }
    }
    stopHostVoice("VCの音声接続が切れました。");
  } catch (error) {
    if (hostVoiceSession === session) {
      stopHostVoice(error instanceof ApiError ? error.userMessage : "VCの音声再生中にエラーが発生しました。");
    }
  }
}

function renderHostDatabasePanel(status) {
  const files = status?.database_files ?? [];
  const activeCategory = normalizedHostDatabaseCategoryFilter();
  const visibleFiles = activeCategory === "all"
    ? files
    : files.filter((file) => file.category === activeCategory);
  const totalBytes = files.reduce((total, file) => total + (file.size_bytes ?? 0), 0);
  const visibleBytes = visibleFiles.reduce((total, file) => total + (file.size_bytes ?? 0), 0);
  return `
    <section class="host-card host-database">
      <div class="host-card__header">
        ${icon("folder")}<h3>データベース</h3>
        <span class="feature-status ${files.length ? "feature-status--on" : ""}">
          ${escapeHtml(`${files.length}ファイル`)}
        </span>
      </div>
      <div class="host-database__summary">
        ${renderMetricTile("データフォルダ", status.data_dir, status.root_dir, true)}
        ${renderMetricTile("総ファイルサイズ", formatBytes(totalBytes), `${formatBytes(status.data_dir_used_bytes)} 使用中`, files.length > 0)}
        ${renderMetricTile("選択中", formatBytes(visibleBytes), `${visibleFiles.length}ファイル`, visibleFiles.length > 0)}
      </div>
      ${renderDetailList([
        ["データフォルダ", status.data_dir],
        ["プロジェクト", status.root_dir],
        ["ディスク総容量", formatBytes(status.data_dir_total_bytes)],
        ["ディスク空き容量", formatBytes(status.data_dir_free_bytes)],
        ["サーバー設定", `${status.data_stats.guild_settings_count}件`],
        ["読み上げ設定", `${status.data_stats.tts_settings_count}件`],
        ["音声キャッシュ", `${status.data_stats.tts_voice_cache_count}件`],
      ])}
      ${renderHostDatabaseCategoryTabs(files, activeCategory)}
      ${renderHostDatabaseFileList(visibleFiles)}
    </section>
  `;
}

function normalizedHostDatabaseCategoryFilter() {
  return HOST_DATABASE_CATEGORIES.some((category) => category.id === state.activeHostDatabaseCategory)
    ? state.activeHostDatabaseCategory
    : "all";
}

function renderHostDatabaseCategoryTabs(files, activeCategory) {
  const stats = hostDatabaseCategoryStats(files);
  return `
    <div class="host-database-categories" role="tablist" aria-label="データベースファイル分類">
      ${HOST_DATABASE_CATEGORIES.map((category) => {
        const selected = activeCategory === category.id;
        const stat = stats.get(category.id) ?? { count: 0, bytes: 0 };
        return `
          <button
            class="host-database-category ${selected ? "host-database-category--active" : ""}"
            type="button"
            role="tab"
            aria-selected="${selected}"
            data-host-database-category="${escapeAttribute(category.id)}"
          >
            ${icon(category.icon)}
            <span>${escapeHtml(category.label)}</span>
            <strong>${escapeHtml(`${stat.count}件`)}</strong>
          </button>
        `;
      }).join("")}
    </div>
  `;
}

function hostDatabaseCategoryStats(files) {
  const stats = new Map(HOST_DATABASE_CATEGORIES.map((category) => [category.id, { count: 0, bytes: 0 }]));
  files.forEach((file) => {
    const fileBytes = Number(file.size_bytes ?? 0);
    const category = stats.get(file.category) ?? stats.get("other");
    const all = stats.get("all");
    category.count += 1;
    category.bytes += fileBytes;
    all.count += 1;
    all.bytes += fileBytes;
  });
  return stats;
}

function renderHostDatabaseFileList(files) {
  if (!files.length) {
    return `<div class="empty-state">選択中の分類に該当するデータベースファイルはありません。</div>`;
  }
  return `
    <div class="host-database-file-list">
      ${files.map(renderHostDatabaseFileRow).join("")}
    </div>
  `;
}

function renderHostDatabaseFileRow(file) {
  return `
    <article class="host-database-file-row">
      <div class="host-database-file-row__path">
        <strong>${escapeHtml(file.name)}</strong>
        <small>${escapeHtml(file.path)}</small>
      </div>
      <span class="host-database-file-row__category">${escapeHtml(hostDatabaseCategoryLabel(file.category))}</span>
      <strong class="host-database-file-row__size">${escapeHtml(formatBytes(file.size_bytes))}</strong>
      <small class="host-database-file-row__updated">${escapeHtml(file.modified_at ? formatDateTime(file.modified_at) : file.fallback ? "既存集計" : "更新日時未取得")}</small>
    </article>
  `;
}

function hostDatabaseCategoryLabel(categoryId) {
  return HOST_DATABASE_CATEGORIES.find((category) => category.id === categoryId)?.label ?? "その他";
}

function renderGuardHostAdminPanel() {
  const status = state.guard.status;
  const user = status.user ?? null;
  const activeTab = normalizedGuardAdminTab();
  const refreshBusy = state.guard.loading || Boolean(state.guard.adminInviteRunning);
  return `
    <section class="settings-panel host-admin" aria-label="Guard BOT管理者用ページ">
      <div class="settings-panel__header">
        <div class="panel-heading">
          ${icon("activity")}<h2>管理者用</h2>
        </div>
        <div class="host-admin__toolbar">
          <span class="refresh-pill ${refreshBusy ? "refresh-pill--loading" : ""}">
            ${icon("radio")}<span>自動更新 ${Math.round(GUARD_STATUS_REFRESH_INTERVAL_MS / 1000)}秒</span><small>${escapeHtml(formatTimeOnly(state.guard.loadedAt))}</small>
          </span>
          ${renderBotMonitorLink()}
          <button class="icon-button icon-button--primary" type="button" data-action="refresh-guard-admin" ${refreshBusy ? "disabled" : ""}>
            ${icon("refresh")}<span>${refreshBusy ? "更新中" : "今すぐ更新"}</span>
          </button>
        </div>
      </div>
      ${renderGuardApiNotice()}
      ${renderGuardAdminTabs(activeTab, status)}
      <div class="host-admin__tab-panel" role="tabpanel" id="guard-admin-panel-${escapeAttribute(activeTab)}" aria-labelledby="guard-admin-tab-${escapeAttribute(activeTab)}">
        ${activeTab === "registry" ? renderGuardAbuseAdminPanel() : renderGuardAdminBotTab(status, user)}
      </div>
    </section>
  `;
}

function normalizedGuardAdminTab() {
  return GUARD_ADMIN_TABS.some((tab) => tab.id === state.activeGuardAdminTab)
    ? state.activeGuardAdminTab
    : "bot";
}

function renderGuardAdminTabs(activeTab, status) {
  return `
    <div class="host-admin-tabs host-admin-tabs--two" role="tablist" aria-label="Guard管理者用ページ表示">
      ${GUARD_ADMIN_TABS.map((tab) => {
        const selected = activeTab === tab.id;
        return `
          <button
            id="guard-admin-tab-${escapeAttribute(tab.id)}"
            class="host-admin-tab ${selected ? "host-admin-tab--active" : ""}"
            type="button"
            role="tab"
            aria-selected="${selected}"
            aria-controls="guard-admin-panel-${escapeAttribute(tab.id)}"
            data-guard-admin-tab="${escapeAttribute(tab.id)}"
          >
            ${icon(tab.icon)}
            <span>${escapeHtml(tab.label)}</span>
            <strong>${escapeHtml(guardAdminTabMeta(tab.id, status))}</strong>
          </button>
        `;
      }).join("")}
    </div>
  `;
}

function guardAdminTabMeta(tabId, status) {
  if (tabId === "registry") {
    const registry = state.guard.abuseRegistry;
    if (registry.loading && !registry.loaded) {
      return "取得中";
    }
    const waiting = registry.cases.filter((item) => item.status === "pending").length
      + registry.appeals.filter((item) => item.status === "pending").length;
    return `審査待ち ${waiting}件`;
  }
  return botStatusLabel(status);
}

function renderGuardAdminBotTab(status, user) {
  return `
      <div class="host-metrics">
        ${renderMetricTile("BOT起動時間", formatDuration(status.uptime_seconds), formatDateTime(status.started_at), Boolean(status.online))}
        ${renderMetricTile("Discord Ping", status.latency_ms == null ? "測定中" : `${status.latency_ms}ms`, `${status.guild_count}サーバー / ${status.member_count}メンバー`, Boolean(status.online))}
        ${renderMetricTile("API接続", state.guard.source === "api" ? "接続中" : "未接続", state.guard.health?.api_contract_version || "未取得", state.guard.source === "api")}
        ${renderMetricTile("Security Log", status.security_log_enabled ? "有効" : "無効", status.security_log_path, status.security_log_enabled)}
      </div>
      ${renderAdminGuildAccessPanel({
        botLabel: "Discat Guard",
        guilds: status.guilds ?? [],
        inviteLinks: state.guard.adminInviteLinks,
        inviteRunningId: state.guard.adminInviteRunning,
        action: "create-guard-guild-invite",
      })}
      <div class="host-admin__grid">
        <section class="host-card">
          <div class="host-card__header">
            ${icon("bot")}<h3>BOTランタイム</h3>
          </div>
          ${renderDetailList([
            ["ユーザー", user?.name ?? "未取得"],
            ["BOT ID", user?.id ?? "未取得"],
            ["BOT PID", status.process_id ?? "未取得"],
            ["最終Ready", formatDateTime(status.last_ready_at)],
            ["最終更新", formatDateTime(status.status_updated_at)],
            ["コマンド", status.commands_enabled ? "有効" : "無効"],
          ])}
        </section>
        <section class="host-card">
          <div class="host-card__header">
            ${icon("shield")}<h3>Guard API</h3>
          </div>
          ${renderDetailList([
            ["API URL", state.guard.apiBase || "未設定"],
            ["API Contract", state.guard.health?.api_contract_version || "未取得"],
            ["接続元", state.guard.source],
            ["取得時刻", formatDateTime(state.guard.loadedAt)],
            ["認証設定", `${state.guard.verificationSettings.length}件`],
            ["総合セキュリティ設定", `${state.guard.securitySettings.length}件`],
            ["荒らし対策設定", `${state.guard.moderationSettings.length}件`],
            ["ログ設定", `${state.guard.loggingSettings.length}件`],
          ])}
        </section>
      </div>
  `;
}

function renderAdminGuildAccessPanel({ botLabel, guilds, inviteLinks, inviteRunningId, action }) {
  const normalizedGuilds = normalizeBotGuilds(guilds);
  const body = normalizedGuilds.length
    ? `<div class="admin-guild-list">${normalizedGuilds.map((guild) => renderAdminGuildRow(guild, { inviteLinks, inviteRunningId, action })).join("")}</div>`
    : `<div class="empty-state">${escapeHtml(botLabel)} が参加しているサーバーはまだ取得されていません。</div>`;
  return `
    <section class="host-card admin-guilds">
      <div class="host-card__header">
        ${icon("server")}<h3>参加サーバー</h3>
        <span class="feature-status ${normalizedGuilds.length ? "feature-status--on" : ""}">
          ${escapeHtml(`${normalizedGuilds.length}件`)}
        </span>
      </div>
      ${body}
    </section>
  `;
}

function renderAdminGuildRow(guild, { inviteLinks, inviteRunningId, action }) {
  const invite = inviteLinks?.[guild.id] ?? null;
  const running = inviteRunningId === guild.id;
  const memberLabel = guild.member_count == null ? "members unknown" : `${formatCompactNumber(guild.member_count)} members`;
  return `
    <article class="admin-guild-row">
      ${renderAdminGuildIcon(guild)}
      <div class="admin-guild-row__body">
        <strong>${escapeHtml(guild.name)}</strong>
        <small>${escapeHtml(memberLabel)} / joined ${escapeHtml(formatDateTime(guild.joined_at))}</small>
        <code>${escapeHtml(guild.id)}</code>
        ${invite?.invite_url ? `<a href="${escapeAttribute(invite.invite_url)}" target="_blank" rel="noreferrer">${escapeHtml(invite.invite_url)}</a>` : ""}
      </div>
      <button class="icon-button icon-button--ghost admin-guild-row__invite" type="button" data-action="${escapeAttribute(action)}" data-admin-guild-id="${escapeAttribute(guild.id)}" ${running ? "disabled" : ""}>
        ${icon(running ? "refresh" : "link")}<span>${running ? "作成中" : "招待リンク作成"}</span>
      </button>
    </article>
  `;
}

function renderAdminGuildIcon(guild) {
  if (guild.icon_url) {
    return `<img class="admin-guild-row__icon" src="${escapeAttribute(guild.icon_url)}" alt="" />`;
  }
  return `<span class="admin-guild-row__icon admin-guild-row__icon--fallback">${escapeHtml((guild.name || "?").slice(0, 1))}</span>`;
}

function renderAdminPlaylistsPanel() {
  const playlists = state.adminPlaylists;
  const totalTracks = playlists.reduce((total, playlist) => total + (playlist.tracks?.length ?? 0), 0);
  const body = state.adminPlaylistsLoading
    ? `<div class="empty-state">ユーザー別プレイリストを取得中です。</div>`
    : playlists.length
      ? `<div class="host-playlist-list">${playlists.map(renderAdminPlaylistUser).join("")}</div>`
      : `<div class="empty-state">ユーザーのプレイリストデータはまだありません。</div>`;
  return `
    <section class="host-card host-playlists">
      <div class="host-card__header">
        ${icon("music")}<h3>ユーザープレイリスト</h3>
        <span class="feature-status ${totalTracks ? "feature-status--on" : ""}">
          ${escapeHtml(`${playlists.length}人 / ${totalTracks}曲`)}
        </span>
      </div>
      ${body}
    </section>
  `;
}

function renderAdminPlaylistUser(playlist) {
  const tracks = playlist.tracks ?? [];
  const displayName = playlist.username || `User ${playlist.user_id}`;
  const trackLabel = `${tracks.length}曲`;
  return `
    <details class="host-playlist-user" data-fold-key="host-playlist-${escapeAttribute(playlist.user_id)}" ${tracks.length ? "open" : ""}>
      <summary class="host-playlist-user__summary">
        <div class="host-playlist-user__identity">
          ${
            playlist.avatar_url
              ? `<img class="host-playlist-user__avatar" src="${escapeAttribute(playlist.avatar_url)}" alt="" loading="lazy" decoding="async" />`
              : `<span class="host-playlist-user__avatar host-playlist-user__avatar--fallback">${icon("user")}</span>`
          }
          <div class="host-playlist-user__meta">
            <strong>${escapeHtml(displayName)}</strong>
            <span>Discord ID ${escapeHtml(playlist.user_id)}</span>
          </div>
        </div>
        <div class="host-playlist-user__stats">
          <span>${escapeHtml(trackLabel)}</span>
          <span>${escapeHtml(`更新 ${formatDateTime(playlist.updated_at)}`)}</span>
        </div>
      </summary>
      <div class="host-playlist-user__tracks">
        ${
          tracks.length
            ? tracks.map((track) => renderPlaylistTrack(track, { ownerUserId: playlist.user_id, readonly: true })).join("")
            : `<div class="empty-state">登録曲はありません。</div>`
        }
      </div>
    </details>
  `;
}

function formatVcNotificationSummary(reactionChannel, notificationChannel, role, settings) {
  const parts = [];
  if (role && reactionChannel) {
    parts.push(`案内 #${reactionChannel.name}`);
  }
  if (notificationChannel) {
    parts.push(`通知 #${notificationChannel.name}`);
  }
  if (role) {
    parts.push(`@${role.name}`);
    parts.push(VC_NOTIFICATION_REACTION_EMOJI);
  } else if (notificationChannel) {
    parts.push("メンションなし");
  }
  return escapeHtml(parts.length ? parts.join(" / ") : "未設定");
}

function renderTemporaryVoiceSummary(triggerChannel, category, settings) {
  const rows = [];
  if (triggerChannel) {
    rows.push(["登録VC", triggerChannel.name]);
  }
  if (category) {
    rows.push(["作成先", category.name]);
  }
  rows.push(["VC名", settings.default_name_template || "{user}のVC"]);
  rows.push(["人数", settings.user_limit ? `${settings.user_limit}人` : "無制限"]);
  if (settings.bitrate) {
    rows.push(["音質", `${Math.round(settings.bitrate / 1000)}kbps`]);
  }
  rows.push(["読み上げ", settings.auto_tts ? "自動開始" : "しない"]);
  if (!triggerChannel && !category) {
    return "<strong>未設定</strong>";
  }
  return `
    <div class="bump-rank-summary__list">
      ${rows.map(([label, value]) => `
        <div class="bump-rank-summary__item">
          <span>${escapeHtml(label)}</span>
          <strong>${escapeHtml(value)}</strong>
        </div>
      `).join("")}
    </div>
  `;
}

function renderBumpRankSummary(channel, role) {
  const rows = [];
  if (channel) {
    rows.push(["再通知", `#${channel.name}`]);
  }
  if (role) {
    rows.push(["メンション", `@${role.name}`]);
  }
  if (!rows.length) {
    return "<strong>未設定</strong>";
  }
  return `
    <div class="bump-rank-summary__list">
      ${rows.map(([label, value]) => `
        <div class="bump-rank-summary__item">
          <span>${escapeHtml(label)}</span>
          <strong>${escapeHtml(value)}</strong>
        </div>
      `).join("")}
    </div>
  `;
}

function renderActiveRankScheduleSummary(rankingChannel, settings) {
  if (settings.reset_interval === "none") {
    return "<strong>リセット送信なし</strong>";
  }
  const resetLabel = BUMP_RANK_RESET_INTERVALS.find((item) => item.id === settings.reset_interval)?.label;
  const rows = [
    ["周期", resetLabel ?? settings.reset_interval],
    ["送信先", rankingChannel ? `#${rankingChannel.name}` : "未設定"],
    ["次回リセット", settings.next_reset_at ? formatDateTime(settings.next_reset_at) : "保存後に設定"],
  ];
  return `
    <div class="bump-rank-summary__list">
      ${rows.map(([label, value]) => `
        <div class="bump-rank-summary__item">
          <span>${escapeHtml(label)}</span>
          <strong>${escapeHtml(value)}</strong>
        </div>
      `).join("")}
    </div>
  `;
}

function renderHostOverview(status, bot) {
  const tone = hostStatusTone(bot);
  const usedPercent =
    status.data_dir_total_bytes > 0
      ? Math.max(0, Math.min(100, (status.data_dir_used_bytes / status.data_dir_total_bytes) * 100))
      : 0;
  const botMeta = bot
    ? `${bot.guild_count ?? 0}サーバー / ${bot.voice_connection_count ?? 0}VC接続`
    : "BOT再起動後にランタイム詳細を取得します";
  return `
    <div class="host-overview host-overview--${tone}">
      <div class="host-overview__status">
        <span class="live-dot live-dot--${tone}"></span>
        <div>
          <span>現在の状態</span>
          <strong>${escapeHtml(botStatusLabel(bot))}</strong>
          <small>${escapeHtml(bot?.username ?? "状態ファイル待ち")} / ${escapeHtml(botMeta)}</small>
        </div>
      </div>
      <div class="host-overview__facts">
        ${renderHostFact("BOT起動", formatDuration(bot?.uptime_seconds))}
        ${renderHostFact("API起動", formatDuration(status.uptime_seconds))}
        ${renderHostFact("更新", formatTimeOnly(state.hostLastUpdatedAt))}
      </div>
      <div class="host-storage">
        <div class="host-storage__header">
          <span>データ容量</span>
          <strong>${escapeHtml(formatBytes(status.data_dir_free_bytes))} 空き</strong>
        </div>
        <div class="host-storage__bar" aria-label="データ使用率">
          <span style="width: ${usedPercent.toFixed(1)}%"></span>
        </div>
        <small>${escapeHtml(`${formatBytes(status.data_dir_used_bytes)} / ${formatBytes(status.data_dir_total_bytes)} 使用中`)}</small>
      </div>
    </div>
  `;
}

function renderHostFact(label, value) {
  return `
    <div class="host-fact">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value ?? "未取得")}</strong>
    </div>
  `;
}

function renderMetricTile(label, value, meta, active) {
  return `
    <div class="metric-tile ${active ? "metric-tile--active" : ""}">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value ?? "未取得")}</strong>
      <small>${escapeHtml(meta ?? "")}</small>
    </div>
  `;
}

function renderDetailList(rows) {
  return `
    <dl class="detail-list">
      ${rows
        .map(([label, value]) => `
          <div>
            <dt>${escapeHtml(label)}</dt>
            <dd>${escapeHtml(value ?? "未取得")}</dd>
          </div>
        `)
        .join("")}
    </dl>
  `;
}

function renderHostActionButton(action, label, iconName) {
  const running = state.hostActionRunning === action;
  return `
    <button class="icon-button ${running ? "" : "icon-button--ghost"}" type="button" data-action="host-action" data-host-action="${escapeAttribute(action)}" ${state.hostActionRunning ? "disabled" : ""}>
      ${icon(iconName)}<span>${running ? "実行中" : escapeHtml(label)}</span>
    </button>
  `;
}

function renderHostLogs() {
  if (!state.hostLogs.length) {
    return `<div class="empty-state">操作ログはまだありません。</div>`;
  }
  return `
    <div class="host-log-list">
      ${state.hostLogs.map((log) => `
        <div class="host-log-row">
          <span class="feature-status ${log.status === "ok" ? "feature-status--on" : ""}">${escapeHtml(log.status)}</span>
          <strong>${escapeHtml(hostActionLabel(log.action))}</strong>
          <span>${escapeHtml(log.message)}</span>
          <small>${escapeHtml(formatDateTime(log.created_at))}</small>
        </div>
      `).join("")}
    </div>
  `;
}

function botStatusLabel(bot) {
  if (!bot) {
    return "未取得";
  }
  if (bot.stale) {
    return "更新停止";
  }
  return bot.online ? "オンライン" : "停止中";
}

function hostStatusTone(bot) {
  if (!bot) {
    return "unknown";
  }
  if (bot.stale) {
    return "warning";
  }
  return bot.online ? "online" : "offline";
}

function hostActionLabel(action) {
  return {
    open_dashboard: "ダッシュボードを開く",
    open_data_dir: "データフォルダを開く",
    refresh_upnp: "UPnP更新",
  }[action] ?? action;
}

function pendingApiSaveRetryAction(message) {
  const transientNetworkError = /エラーコード: (?:BROWSER_OFFLINE|NETWORK_UNREACHABLE|REQUEST_TIMEOUT)/.test(
    String(message ?? ""),
  );
  if (!transientNetworkError || state.activeProduct !== "one") {
    return null;
  }
  if (activeSettingsView() === "features" && isViewDirty("features")) {
    return "save-feature-settings";
  }
  if (activeSettingsView() === "tts" && isViewDirty("tts")) {
    return "save-settings";
  }
  return null;
}

function renderStatusBanner(tone, message, title = "", options = {}) {
  const normalizedTone = ["error", "warning", "success", "info"].includes(tone) ? tone : "info";
  const iconName =
    normalizedTone === "error"
      ? "error"
      : normalizedTone === "warning"
        ? "alert"
        : normalizedTone === "success"
          ? "success"
          : "info";
  const fallbackTitle =
    normalizedTone === "error"
      ? "⚠️ 操作を完了できませんでした"
      : normalizedTone === "warning"
        ? "⚠️ 一部の処理を確認してください"
        : normalizedTone === "success"
          ? "✅ 完了しました"
          : "⏳ 処理しています";
  const connectionRetry = normalizedTone === "error" && /エラーコード:|Request ID:/.test(String(message));
  const saveRetryAction = state.message === message ? pendingApiSaveRetryAction(message) : null;
  const dismissKey = typeof options?.dismissKey === "string" ? options.dismissKey : "";
  const announce = options?.announce !== false;
  const roleAttr = announce
    ? ` role="${normalizedTone === "error" || normalizedTone === "warning" ? "alert" : "status"}"`
    : "";
  const classes = [
    "status-banner",
    `status-banner--${normalizedTone}`,
    dismissKey ? "status-banner--dismissible" : "",
  ].filter(Boolean).join(" ");
  return `
    <article class="${classes}"${roleAttr}>
      <span class="status-banner__icon">${icon(iconName)}</span>
      <span class="status-banner__copy"><strong>${escapeHtml(title || fallbackTitle)}</strong><span>${escapeHtml(message)}</span></span>
      ${dismissKey ? `<button class="status-banner__close" type="button" data-action="dismiss-status-toast" data-toast-key="${escapeAttribute(dismissKey)}" title="通知を閉じる" aria-label="通知を閉じる">${icon("close")}</button>` : ""}
      ${connectionRetry ? `<button class="status-banner__retry" type="button" data-action="retry-api-connection">${icon("refresh")}<span>${saveRetryAction ? "保存を再試行" : "接続を再確認"}</span></button>` : ""}
    </article>
  `;
}

function renderStatusToasts(toasts = collectStatusToasts()) {
  if (!toasts.length) {
    return "";
  }
  const hasNewToast = toasts.some((toast) => !renderedToastSignatures.has(statusToastSignature(toast)));
  return `
    <div class="status-toast-region"${hasNewToast ? ' aria-live="polite"' : ""} aria-label="ステータス通知">
      ${toasts.map((toast) => {
        const isNew = !renderedToastSignatures.has(statusToastSignature(toast));
        return renderStatusBanner(toast.tone, toast.message, toast.title, {
          dismissKey: toast.dismissible === false ? "" : toast.key,
          announce: isNew,
        });
      }).join("")}
    </div>
  `;
}

function collectStatusToasts() {
  const toasts = [];
  if (state.operationNotice) {
    toasts.push({
      ...state.operationNotice,
      key: "operationNotice",
      dismissible: true,
      autoDismiss: state.operationNotice.tone === "success",
    });
  }
  if (state.saving) {
    toasts.push({ key: "saving", tone: "info", title: "💾 設定を保存中", message: "Botへ安全に送信しています。このままお待ちください。", dismissible: false, autoDismiss: false });
  } else if (state.ticketPanelPublishing) {
    toasts.push({ key: "ticketPanelPublishing", tone: "info", title: "📨 パネルを送信中", message: "Discordへの送信結果を確認しています。", dismissible: false, autoDismiss: false });
  } else if (state.rolePanelPublishing) {
    toasts.push({ key: "rolePanelPublishing", tone: "info", title: "📨 ロールパネルを送信中", message: "Discordへの送信結果を確認しています。", dismissible: false, autoDismiss: false });
  }
  if (state.message) {
    toasts.push({ key: "message", tone: "error", message: state.message, dismissible: true, autoDismiss: false });
  }
  const view = activeSettingsView();
  if (state.activeProduct === "guard" && state.user) {
    const featureId = activeGuardFeature().id;
    const noticeByFeature = {
      verification: [state.guard.verificationError, state.guard.verificationMessage, state.guard.verificationSaving, "認証設定", "verification"],
      invitation: [state.guard.invitationError, state.guard.invitationMessage, state.guard.invitationSaving, "招待リンク設定", "invitation"],
      "bot-check": [state.guard.botCheckError, state.guard.botCheckMessage, state.guard.botCheckSaving, "新規BOTの承認設定", "botCheck"],
      security: [state.guard.securityError, state.guard.securityMessage, state.guard.securitySaving, "総合セキュリティ設定", "security"],
      "operator-notices": [state.guard.operatorNoticesError, state.guard.operatorNoticesMessage, state.guard.operatorNoticesSaving, "運営からのお知らせ設定", "operatorNotices"],
      moderation: [state.guard.moderationError, state.guard.moderationMessage, state.guard.moderationSaving, "荒らし対策設定", "moderation"],
      logging: [state.guard.loggingError, state.guard.loggingMessage, state.guard.loggingSaving, "ログ設定", "logging"],
      risk: [state.guard.riskError, state.guard.riskMessage, state.guard.riskSaving, "危険度設定", "risk"],
      admin: [state.guard.adminError, state.guard.adminMessage, Boolean(state.guard.adminInviteRunning), "管理操作", "admin"],
    }[featureId];
    if (noticeByFeature) {
      const [error, success, saving, label, fieldPrefix] = noticeByFeature;
      if (saving) {
        toasts.push({ key: `guard:${fieldPrefix}:saving`, tone: "info", title: `⏳ ${label}を送信中`, message: "Guardからの応答を待っています。", dismissible: false, autoDismiss: false });
      } else if (error) {
        toasts.push({ key: `guard:${fieldPrefix}:error`, tone: "error", title: `⚠️ ${label}を保存できませんでした`, message: error, dismissible: true, autoDismiss: false });
      } else if (success) {
        toasts.push({ key: `guard:${fieldPrefix}:success`, tone: "success", title: `✅ ${label}を反映しました`, message: success, dismissible: true, autoDismiss: true });
      }
    }
  }
  if (view === "user") {
    if (state.playlistError) {
      toasts.push({ key: "playlistError", tone: "error", message: state.playlistError, dismissible: true, autoDismiss: false });
    }
    if (state.playlistMessage) {
      toasts.push({ key: "playlistMessage", tone: "success", message: state.playlistMessage, dismissible: true, autoDismiss: true });
    }
    if (state.userActivityError) {
      toasts.push({ key: "userActivityError", tone: "error", message: state.userActivityError, dismissible: true, autoDismiss: false });
    }
  } else if (view === "host") {
    if (state.hostError) {
      toasts.push({ key: "hostError", tone: "error", message: state.hostError, dismissible: true, autoDismiss: false });
    }
    if (state.adminPlaylistsError) {
      toasts.push({ key: "adminPlaylistsError", tone: "error", message: state.adminPlaylistsError, dismissible: true, autoDismiss: false });
    }
    if (state.hostMessage) {
      toasts.push({ key: "hostMessage", tone: "success", message: state.hostMessage, dismissible: true, autoDismiss: true });
    }
  }
  if (state.user && !state.support.open) {
    if (state.support.error) {
      toasts.push({ key: "supportError", tone: "error", message: state.support.error, dismissible: true, autoDismiss: false });
    }
    if (state.support.success) {
      toasts.push({ key: "supportSuccess", tone: "success", message: state.support.success, dismissible: true, autoDismiss: true });
    }
  }

  return toasts;
}

function renderUnsavedChangesPrompt(visible = hasPendingNavigation() && hasUnsavedChanges()) {
  if (!visible) {
    return "";
  }
  const saving = state.saving || state.guard.verificationSaving || state.guard.invitationSaving || state.guard.operatorNoticesSaving || state.guard.moderationSaving || state.guard.loggingSaving || state.guard.riskSaving || state.guard.botCheckSaving || state.guard.securitySaving;
  const saveBlocked = state.activeProduct === "guard" && !guardSettingsCanSave(guardSettingsSection(activeGuardFeature().id));
  const announceAttr = renderedUnsavedBarVisible
    ? 'role="region" aria-label="未保存の変更の確認"'
    : 'role="alert" aria-live="assertive"';
  return `
    <div class="unsaved-bar" ${announceAttr}>
      <div class="unsaved-bar__message">
        ${icon("alert")}<span>保存していない変更があります。保存するか、破棄してから移動してください。</span>
      </div>
      <div class="unsaved-bar__actions">
        <button class="icon-button icon-button--primary save-button save-button--dirty" type="button" data-action="save-pending-settings" ${saving || saveBlocked ? "disabled" : ""}>
          ${icon("save")}<span>${saving ? "保存中" : "変更を保存"}</span>
        </button>
        <button class="icon-button icon-button--ghost" type="button" data-action="discard-pending-settings" ${saving ? "disabled" : ""}>
          ${icon("trash")}<span>変更を破棄</span>
        </button>
      </div>
    </div>
  `;
}

function hasPendingNavigation() {
  return Boolean(
    state.pendingPageId ||
      state.pendingOneGuildId ||
      state.pendingProductId ||
      state.guard.pendingFeatureId ||
      state.guard.pendingGuildId,
  );
}

function snapshotPendingNavigation() {
  if (state.pendingPageId) {
    return { type: "page", pageId: state.pendingPageId };
  }
  if (state.pendingOneGuildId) {
    return { type: "one-guild", guildId: state.pendingOneGuildId };
  }
  if (state.pendingProductId) {
    return {
      type: "product",
      productId: state.pendingProductId,
      pageId: state.pendingProductPageId,
    };
  }
  if (state.guard.pendingFeatureId) {
    return {
      type: "guard-feature",
      featureId: state.guard.pendingFeatureId,
      guildId: state.guard.pendingFeatureGuildId ?? "",
    };
  }
  if (state.guard.pendingGuildId) {
    return { type: "guard-guild", guildId: state.guard.pendingGuildId };
  }
  return null;
}

function clearPendingNavigation() {
  state.pendingPageId = null;
  state.pendingOneGuildId = null;
  state.pendingProductId = null;
  state.pendingProductPageId = null;
  state.guard.pendingFeatureId = null;
  state.guard.pendingFeatureGuildId = null;
  state.guard.pendingGuildId = null;
}

async function completePendingNavigation(pending, options = {}) {
  const preserveNotice = Boolean(options?.preserveNotice);
  clearPendingNavigation();
  if (!pending) {
    render();
    return;
  }
  if (pending.type === "product") {
    await activateProductPage(pending.productId, { pageId: pending.pageId, preserveNotice });
    return;
  }
  if (pending.type === "page") {
    if (typeof clearTransientNotices === "function") {
      clearTransientNotices({ preserveOperationNotice: preserveNotice });
    }
    state.activePage = pending.pageId;
    render();
    loadActivePageData();
    return;
  }
  if (pending.type === "one-guild") {
    activateOneGuild(pending.guildId, { preserveNotice });
    return;
  }
  if (pending.type === "guard-feature") {
    if (typeof clearTransientNotices === "function") {
      clearTransientNotices({ preserveOperationNotice: preserveNotice });
    }
    state.guard.activeFeature = pending.featureId;
    alignGuardFeatureGuild(pending.guildId);
    render();
    loadActiveGuardFeatureData();
    return;
  }
  if (pending.type === "guard-guild") {
    applyGuardSettingsForGuild(pending.guildId, { preserveNotice });
    state.guildListCollapsed = true;
    render();
    void ensureDashboardAccessLogged("guard", pending.guildId);
    loadActiveGuardFeatureData();
  }
}

function requestPageChange(pageId) {
  const pages = visibleSettingsPages();
  const nextPageId =
    pageId === USER_PAGE.id
      ? USER_PAGE.id
      : pages.find((page) => page.id === pageId)?.id ?? defaultServerPageId();
  if (nextPageId === state.activePage) {
    clearPendingNavigation();
    render();
    return;
  }
  if (hasUnsavedChanges()) {
    clearPendingNavigation();
    state.pendingPageId = nextPageId;
    render();
    return;
  }
  if (typeof clearTransientNotices === "function") {
    clearTransientNotices();
  }
  state.activePage = nextPageId;
  clearPendingNavigation();
  render();
  loadActivePageData();
}

function requestOneGuildChange(guildId) {
  const target = state.guilds.find((guild) => guild.id === guildId && oneGuildConfigurable(guild));
  if (!target || guildId === state.selectedGuildId || state.saving) {
    return;
  }
  if (hasUnsavedChanges()) {
    clearPendingNavigation();
    state.pendingOneGuildId = guildId;
    render();
    return;
  }
  clearPendingNavigation();
  activateOneGuild(guildId);
}

function activateOneGuild(guildId, options = {}) {
  if (!state.guilds.some((guild) => guild.id === guildId && oneGuildConfigurable(guild))) {
    render();
    return;
  }
  if (typeof clearTransientNotices === "function") {
    clearTransientNotices({ preserveOperationNotice: Boolean(options?.preserveNotice) });
  }
  state.selectedGuildId = guildId;
  state.guildListCollapsed = true;
  void ensureDashboardAccessLogged("one", guildId);
  render();
  if (activeSettingsView() === "audit") {
    void loadAuditLogs("one", guildId);
  } else {
    void loadGuildData(guildId);
  }
}

function requestGuardFeatureChange(featureId) {
  if (!visibleGuardFeatures().some((feature) => feature.id === featureId)) {
    return;
  }
  if (featureId === state.guard.activeFeature) {
    clearPendingNavigation();
    render();
    return;
  }
  if (hasUnsavedChanges()) {
    clearPendingNavigation();
    state.guard.pendingFeatureId = featureId;
    render();
    return;
  }
  if (typeof clearTransientNotices === "function") {
    clearTransientNotices();
  }
  state.guard.activeFeature = featureId;
  clearPendingNavigation();
  render();
  loadActiveGuardFeatureData();
}

function requestGuardGuildChange(guildId) {
  const currentGuildId = activeGuardSelectedGuild()?.id ?? "";
  if (!guildId || guildId === currentGuildId) {
    clearPendingNavigation();
    render();
    return;
  }
  if (hasUnsavedChanges()) {
    clearPendingNavigation();
    state.guard.pendingGuildId = guildId;
    render();
    return;
  }
  applyGuardSettingsForGuild(guildId);
  state.guildListCollapsed = true;
  clearPendingNavigation();
  render();
  void ensureDashboardAccessLogged("guard", guildId);
  loadActiveGuardFeatureData();
}

function loadActiveGuardFeatureData() {
  if (state.activeProduct !== "guard") {
    return;
  }
  if (["abuse-registry", "admin"].includes(activeGuardFeature().id)) {
    void loadGuardAbuseRegistry();
    return;
  }
  if (activeGuardFeature().id !== "audit-log") {
    return;
  }
  const guildId = selectedAuditGuildId("guard");
  if (guildId) {
    void loadAuditLogs("guard", guildId);
  }
}

function guildDataForActiveViewMissing() {
  const view = activeSettingsView();
  if (!["tts", "features"].includes(view)) {
    return false;
  }
  if (!state.selectedGuildId || state.guildDataGuildId !== state.selectedGuildId) {
    return true;
  }
  if (view === "tts") {
    return !state.settings || !state.ttsOptions;
  }
  if (view === "features") {
    return !state.featureSettings || !state.ttsOptions;
  }
  return false;
}

function guildRankingsForActiveViewMissing() {
  return Boolean(
    state.selectedGuildId &&
    state.guildDataGuildId === state.selectedGuildId &&
    activeSettingsView() === "features" &&
    ["server-rank", "bump-rank"].includes(activeSettingsPage().id) &&
    !state.guildRankings &&
    !state.guildRankingsLoading
  );
}

function loadActivePageData() {
  if (activeSettingsView() === "audit") {
    if (state.selectedGuildId) {
      void loadAuditLogs("one", state.selectedGuildId);
    }
  } else if (activeSettingsView() === "host") {
    void loadHostAdminData();
  } else if (activeSettingsView() === "user") {
    void loadPlaylist({ silent: true });
    void loadUserActivity({ silent: true });
    if (state.activeUserPanelTab === "recordings") {
      void loadRecordings({ silent: true });
    }
  } else if (
    state.selectedGuildId &&
    (guildDataForActiveViewMissing() || guildRankingsForActiveViewMissing())
  ) {
    void loadGuildData(state.selectedGuildId);
  }
}

async function saveActiveSettings() {
  if (state.activeProduct === "guard") {
    const featureId = activeGuardFeature().id;
    if (featureId === "audit-log" || featureId === "admin" || featureId === "abuse-registry") {
      return true;
    }
    if (featureId === "invitation") {
      return saveGuardInvitationSettings();
    }
    if (featureId === "bot-check") {
      return saveGuardBotCheckSettings();
    }
    if (featureId === "security") {
      return saveGuardSecuritySettings();
    }
    if (featureId === "operator-notices") {
      return saveGuardOperatorNoticesSettings();
    }
    if (featureId === "moderation") {
      return saveGuardModerationSettings();
    }
    if (featureId === "logging") {
      return saveGuardLoggingSettings();
    }
    if (featureId === "risk") {
      return saveGuardRiskSettings();
    }
    return saveGuardVerificationSettings();
  }
  if (activeSettingsView() === "host" || activeSettingsView() === "user") {
    return true;
  }
  return activeSettingsView() === "features" ? saveFeatureSettings() : saveSettings();
}

async function savePendingSettings() {
  const pending = snapshotPendingNavigation();
  const saved = await saveActiveSettings();
  if (saved) {
    if (pending && state.activeProduct === "guard" && typeof extractGuardActiveSuccessMessage === "function") {
      const guardMessage = extractGuardActiveSuccessMessage();
      if (guardMessage) {
        state.operationNotice = { tone: "success", title: "✅ 保存しました", message: guardMessage };
      }
    }
    await completePendingNavigation(pending, { preserveNotice: true });
  }
}

function discardActiveSettings() {
  if (state.activeProduct === "guard") {
    if (activeGuardFeature().id === "invitation") {
      state.guard.invitationForm = cloneState(state.guard.savedInvitationForm) ?? normalizeGuardInvitationForm(null);
      state.dirtyViews.guardInvitation = false;
    } else if (activeGuardFeature().id === "bot-check") {
      state.guard.botCheckForm = cloneState(state.guard.savedBotCheckForm) ?? normalizeGuardBotCheckForm(null);
      state.dirtyViews.guardBotCheck = false;
    } else if (activeGuardFeature().id === "security") {
      state.guard.securityForm = cloneState(state.guard.savedSecurityForm) ?? normalizeGuardSecurityForm(null);
      state.dirtyViews.guardSecurity = false;
    } else if (activeGuardFeature().id === "operator-notices") {
      state.guard.operatorNoticesForm = cloneState(state.guard.savedOperatorNoticesForm) ?? normalizeGuardOperatorNoticesForm(null);
      state.dirtyViews.guardOperatorNotices = false;
    } else if (activeGuardFeature().id === "moderation") {
      state.guard.moderationForm = cloneState(state.guard.savedModerationForm) ?? normalizeGuardModerationForm(null);
      state.dirtyViews.guardModeration = false;
    } else if (activeGuardFeature().id === "logging") {
      state.guard.loggingForm = cloneState(state.guard.savedLoggingForm) ?? normalizeGuardLoggingForm(null);
      state.dirtyViews.guardLogging = false;
    } else if (activeGuardFeature().id === "risk") {
      state.guard.riskForm = cloneState(state.guard.savedRiskForm) ?? normalizeGuardRiskForm(null);
      state.dirtyViews.guardRisk = false;
    } else {
      state.guard.verificationForm = cloneState(state.guard.savedVerificationForm) ?? normalizeGuardVerificationForm(null);
      state.dirtyViews.guardVerification = false;
    }
    return;
  }
  if (activeSettingsView() === "features") {
    state.featureSettings = cloneState(state.savedFeatureSettings);
    state.dirtyViews.features = false;
  } else {
    state.settings = cloneState(state.savedSettings);
    state.dirtyViews.tts = false;
  }
}

async function discardPendingSettings() {
  const pending = snapshotPendingNavigation();
  discardActiveSettings();
  await completePendingNavigation(pending);
}

function handleSubmit(event) {
  const target = event.target;
  if (target instanceof HTMLFormElement && target.matches("[data-support-form]")) {
    event.preventDefault();
    void sendSupportInquiry();
  } else if (target instanceof HTMLFormElement && target.matches("[data-playlist-url-form]")) {
    event.preventDefault();
    void submitPlaylistInput();
  } else if (target instanceof HTMLFormElement && target.matches("[data-guard-verification-form]")) {
    event.preventDefault();
    void saveGuardVerificationSettings();
  } else if (target instanceof HTMLFormElement && target.matches("[data-guard-invitation-form]")) {
    event.preventDefault();
    void saveGuardInvitationSettings();
  } else if (target instanceof HTMLFormElement && target.matches("[data-guard-bot-check-form]")) {
    event.preventDefault();
    void saveGuardBotCheckSettings();
  } else if (target instanceof HTMLFormElement && target.matches("[data-guard-security-form]")) {
    event.preventDefault();
    void saveGuardSecuritySettings();
  } else if (target instanceof HTMLFormElement && target.matches("[data-guard-operator-notices-form]")) {
    event.preventDefault();
    void saveGuardOperatorNoticesSettings();
  } else if (target instanceof HTMLFormElement && target.matches("[data-guard-moderation-form]")) {
    event.preventDefault();
    void saveGuardModerationSettings();
  } else if (target instanceof HTMLFormElement && target.matches("[data-guard-abuse-report-form]")) {
    event.preventDefault();
    void submitGuardAbuseReport(target);
  } else if (target instanceof HTMLFormElement && target.matches("[data-guard-abuse-direct-form]")) {
    event.preventDefault();
    void directRegisterGuardAbuseUser(target);
  } else if (target instanceof HTMLFormElement && target.matches("[data-guard-abuse-appeal-form]")) {
    event.preventDefault();
    void submitGuardAbuseAppeal(target);
  } else if (target instanceof HTMLFormElement && target.matches("[data-guard-logging-form]")) {
    event.preventDefault();
    void saveGuardLoggingSettings();
  } else if (target instanceof HTMLFormElement && target.matches("[data-guard-api-form]")) {
    event.preventDefault();
    saveGuardApiBase();
  }
}

function handleDragOver(event) {
  const target = event.target instanceof Element ? event.target.closest("[data-playlist-drop-zone]") : null;
  if (!target) {
    return;
  }
  event.preventDefault();
  if (!state.playlistDragActive) {
    state.playlistDragActive = true;
    target.classList.add("playlist-drop-zone--active");
  }
}

function handleDragLeave(event) {
  const target = event.target instanceof Element ? event.target.closest("[data-playlist-drop-zone]") : null;
  if (!target) {
    return;
  }
  const relatedTarget = event.relatedTarget instanceof Node ? event.relatedTarget : null;
  if (relatedTarget && target.contains(relatedTarget)) {
    return;
  }
  state.playlistDragActive = false;
  target.classList.remove("playlist-drop-zone--active");
}

function handleDrop(event) {
  const target = event.target instanceof Element ? event.target.closest("[data-playlist-drop-zone]") : null;
  if (!target) {
    return;
  }
  event.preventDefault();
  state.playlistDragActive = false;
  const files = Array.from(event.dataTransfer?.files ?? []);
  void uploadPlaylistFiles(files);
}

function handlePointerDown(event) {
  const target = event.target instanceof Element ? event.target : null;
  const actionEl = target?.closest('[data-action="playlist-toggle-play"]');
  if (!actionEl) {
    return;
  }
  const trackId = actionEl.dataset.trackId;
  if (!trackId) {
    return;
  }
  event.preventDefault();
  lastPlaylistPointerToggleTrackId = trackId;
  lastPlaylistPointerToggleAt = window.performance.now();
  togglePlaylistTrackPlayback(trackId);
}

function handleKeydown(event) {
  if (state.support.open && event.key === "Tab") {
    const fields = root.querySelectorAll("[data-support-backdrop] :is(input,button,select,textarea):not(:disabled)");
    const first = fields[0];
    const last = fields[fields.length - 1];
    if (first && ((event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last))) {
      event.preventDefault();
      (event.shiftKey ? last : first).focus();
      return;
    }
  }
  if (handleComboBoxKeydown(event)) {
    return;
  }
  if (event.key === "Escape" && state.support.open) {
    closeSupportInquiry();
  }
  if (event.key === "Escape") {
    const openMenu = root.querySelector("details[data-account-menu][open]");
    if (openMenu) {
      openMenu.removeAttribute("open");
      openMenu.querySelector("summary")?.focus();
    }
  }
}

function handleDocumentPointerDown(event) {
  const target = event.target instanceof Element ? event.target : null;
  closeAccountMenus(target?.closest("details[data-account-menu]") ?? null);
  if (!target || target.closest("[data-combobox]")) {
    return;
  }
  closeAllComboBoxes();
}

function handleClick(event) {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) {
    return;
  }

  if (handleComboBoxClick(target)) {
    return;
  }

  const botInviteEl = target.closest("a[data-bot-invite-guild-id]");
  if (botInviteEl instanceof HTMLElement) {
    // 既定動作で招待ページを開き、戻ってきたときに一覧を再確認できるよう記録だけする。
    rememberBotInvite(botInviteEl.dataset.botInviteProduct, botInviteEl.dataset.botInviteGuildId);
    return;
  }

  const supportBackdrop = target.closest("[data-support-backdrop]");
  if (supportBackdrop && target === supportBackdrop) {
    closeSupportInquiry();
    return;
  }

  const actionEl = target.closest("[data-action]");
  if (actionEl) {
    const action = actionEl.dataset.action;
    if (action === "switch-product") {
      const productId = actionEl.dataset.product;
      void activateProductPage(productId, {
        pageId: productId === "one" ? defaultServerPageId() : null,
      });
    } else if (action === "switch-user-page") {
      void activateProductPage("one", { pageId: USER_PAGE.id });
    } else if (action === "open-support-inquiry") {
      openSupportInquiry();
    } else if (action === "close-support-inquiry") {
      closeSupportInquiry();
    } else if (action === "reset-support-inquiry") {
      resetSupportInquiryForm();
    } else if (action === "guard-clear-api") {
      clearGuardApiBase();
    } else if (action === "guard-edit-verification-guild") {
      const guildId = actionEl.dataset.guardGuildId;
      if (guildId) {
        requestGuardGuildChange(guildId);
      }
    } else if (action === "save-guard-verification-settings") {
      void saveGuardVerificationSettings();
    } else if (action === "save-guard-invitation-settings") {
      void saveGuardInvitationSettings();
    } else if (action === "save-guard-bot-check-settings") {
      void saveGuardBotCheckSettings();
    } else if (action === "save-guard-security-settings") {
      void saveGuardSecuritySettings();
    } else if (action === "apply-guard-security-preset") {
      applyGuardSecurityPreset(actionEl.dataset.guardSecurityPreset);
    } else if (action === "toggle-guard-security-dry-run") {
      toggleGuardSecurityDryRun();
    } else if (action === "remove-guard-security-trusted-role") {
      removeGuardSecurityTrustedRole(actionEl.dataset.roleId);
    } else if (action === "save-guard-operator-notices-settings") {
      void saveGuardOperatorNoticesSettings();
    } else if (action === "save-guard-moderation-settings") {
      void saveGuardModerationSettings();
    } else if (action === "apply-guard-moderation-recommended") {
      applyGuardModerationRecommendedPreset();
    } else if (action === "refresh-guard-abuse-registry") {
      state.guard.abuseRegistry.loaded = false;
      void loadGuardAbuseRegistry({ force: true });
    } else if (action === "review-guard-abuse-case") {
      void reviewGuardAbuseCase(actionEl);
    } else if (action === "review-guard-abuse-appeal") {
      void reviewGuardAbuseAppeal(actionEl);
    } else if (action === "remove-guard-moderation-channel") {
      removeGuardModerationTargetChannel(actionEl.dataset.guardModerationFeature, actionEl.dataset.channelId);
    } else if (action === "add-guard-moderation-trust-id") {
      addGuardModerationTrustId(actionEl.dataset.guardTrustScope, actionEl.dataset.guardTrustField);
    } else if (action === "remove-guard-moderation-trust-id") {
      removeGuardModerationTrustId(actionEl.dataset.guardTrustScope, actionEl.dataset.guardTrustField, actionEl.dataset.guardTrustId);
    } else if (action === "add-guard-moderation-ng-word") {
      addGuardModerationNgWord(actionEl.dataset.guardModerationFeature);
    } else if (action === "remove-guard-moderation-ng-word") {
      removeGuardModerationNgWord(actionEl.dataset.guardModerationFeature, actionEl.dataset.ngWord);
    } else if (action === "save-guard-logging-settings") {
      void saveGuardLoggingSettings();
    } else if (action === "save-guard-risk-settings") {
      void saveGuardRiskSettings();
    } else if (action === "login") {
      if (currentLoginBlocked()) {
        state.security.error =
          state.security.error || "セキュリティ検証が完了してからログインしてください。";
        render();
        return;
      }
      const turnstileToken = state.security.enabled ? state.security.proofToken : "";
      clearTurnstileProofToken();
      window.location.href = api.loginUrl(turnstileToken);
    } else if (action === "retry-security-config") {
      void loadTurnstileConfig({ force: true });
    } else if (action === "logout") {
      void logout();
    } else if (action === "refresh-service-status") {
      void refreshServiceStatus();
    } else if (action === "dismiss-status-toast") {
      if (typeof dismissStatusToast === "function") {
        dismissStatusToast(actionEl.dataset.toastKey ?? "");
      }
    } else if (action === "retry-api-connection") {
      if (state.activeProduct === "guard") {
        void retryGuardConnection({ manual: true });
      } else {
        const retryAction = pendingApiSaveRetryAction(state.message);
        if (retryAction === "save-feature-settings") {
          void saveFeatureSettings();
        } else if (retryAction === "save-settings") {
          void saveSettings();
        } else {
          void refreshServiceStatus();
        }
      }
    } else if (action === "reload-guard-settings") {
      void loadGuardData();
    } else if (action === "refresh-guard-status") {
      void retryGuardConnection({ manual: true });
    } else if (action === "refresh-host") {
      void loadHostAdminData();
    } else if (action === "request-host-voice") {
      void requestHostVoice(actionEl.dataset.voiceGuild, actionEl.dataset.voiceChannel);
    } else if (action === "stop-host-voice") {
      stopHostVoice(hostVoiceSession?.live ? "試聴を停止しました。" : "試聴の開始を取り消しました。");
    } else if (action === "refresh-guard-admin") {
      void retryGuardConnection({ manual: true });
    } else if (action === "reload-guild-data") {
      if (state.selectedGuildId) {
        void loadGuildData(state.selectedGuildId, { force: true });
      }
    } else if (action === "playlist-refresh") {
      void loadPlaylist();
    } else if (action === "user-activity-refresh") {
      void loadUserActivity();
    } else if (action === "recordings-refresh") {
      void loadRecordings();
    } else if (action === "guild-ranking-refresh") {
      void loadGuildRankings();
    } else if (action === "audit-log-refresh") {
      const product = normalizeAuditProduct(actionEl.dataset.auditProduct ?? state.activeProduct);
      const guildId = selectedAuditGuildId(product);
      if (guildId) {
        void loadAuditLogs(product, guildId, { force: true });
      }
    } else if (action === "playlist-add-url") {
      void submitPlaylistInput();
    } else if (action === "playlist-add-search-result") {
      const trackUrl = actionEl.dataset.trackUrl;
      if (trackUrl) {
        void addPlaylistSearchResult(trackUrl);
      }
    } else if (action === "playlist-choose-file") {
      const input = root.querySelector("[data-playlist-file-input]");
      if (input instanceof HTMLInputElement) {
        input.click();
      }
    } else if (action === "playlist-toggle-play") {
      const trackId = actionEl.dataset.trackId;
      if (trackId) {
        if (shouldIgnorePlaylistToggleClick(trackId)) {
          return;
        }
        togglePlaylistTrackPlayback(trackId);
      }
    } else if (action === "playlist-delete-track") {
      const trackId = actionEl.dataset.trackId;
      if (trackId) {
        void deletePlaylistTrack(trackId);
      }
    } else if (action === "insert-welcome-token") {
      insertWelcomeMessageToken(actionEl.dataset.token ?? "");
    } else if (action === "host-action") {
      const hostAction = actionEl.dataset.hostAction;
      if (hostAction) {
        void runHostAction(hostAction);
      }
    } else if (action === "create-host-guild-invite") {
      const guildId = actionEl.dataset.adminGuildId;
      if (guildId) {
        void createHostGuildInvite(guildId);
      }
    } else if (action === "create-guard-guild-invite") {
      const guildId = actionEl.dataset.adminGuildId;
      if (guildId) {
        void createGuardGuildInvite(guildId);
      }
    } else if (action === "toggle-theme") {
      state.theme = state.theme === "light" ? "dark" : "light";
      saveThemePreference(state.theme);
      render();
    } else if (action === "toggle-guild-list") {
      state.guildListCollapsed = !state.guildListCollapsed;
      if (!state.guildListCollapsed) {
        state.functionPickerOpen = false;
      }
      render();
    } else if (action === "toggle-function-picker") {
      state.functionPickerOpen = !state.functionPickerOpen;
      if (state.functionPickerOpen) {
        state.guildListCollapsed = true;
      }
      render();
    } else if (action === "refresh-guild-list") {
      void refreshGuildList({ reason: "manual" });
    } else if (action === "toggle-next-steps") {
      state.nextSteps.open = !state.nextSteps.open;
      render();
    } else if (action === "toggle-next-steps-all") {
      state.nextSteps.showAll = !state.nextSteps.showAll;
      render();
    } else if (action === "open-guard-next-step") {
      requestGuardNextStep(actionEl.dataset.nextStepFeature, actionEl.dataset.nextStepGuild);
    } else if (action === "save-settings") {
      void saveSettings();
    } else if (action === "save-feature-settings") {
      void saveFeatureSettings();
    } else if (action === "publish-ticket-panel") {
      void publishTicketPanel();
    } else if (action === "publish-role-panel") {
      void publishRolePanel();
    } else if (action === "save-pending-settings") {
      void savePendingSettings();
    } else if (action === "discard-pending-settings") {
      void discardPendingSettings();
    } else if (action === "add-auto-rule") {
      state.settings.auto_join_rules = [
        ...state.settings.auto_join_rules,
        { voice_channel_id: "", text_channel_id: "", read_voice_channel_chat: false },
      ];
      updateDirtyState("tts");
      render();
    } else if (action === "remove-auto-rule") {
      const index = Number(actionEl.dataset.index);
      state.settings.auto_join_rules = state.settings.auto_join_rules.filter((_, ruleIndex) => ruleIndex !== index);
      updateDirtyState("tts");
      render();
    } else if (action === "add-dictionary-entry") {
      state.settings.user_dictionary = [...state.settings.user_dictionary, { word: "", reading: "" }];
      updateDirtyState("tts");
      render();
    } else if (action === "remove-dictionary-entry") {
      const index = Number(actionEl.dataset.index);
      state.settings.user_dictionary = state.settings.user_dictionary.filter((_, entryIndex) => entryIndex !== index);
      updateDirtyState("tts");
      render();
    } else if (action === "add-sticky-message") {
      state.featureSettings.sticky_messages = [
        ...state.featureSettings.sticky_messages,
        { channel_id: "", content: "" },
      ];
      updateDirtyState("features");
      render();
    } else if (action === "remove-sticky-message") {
      const index = Number(actionEl.dataset.index);
      state.featureSettings.sticky_messages = state.featureSettings.sticky_messages.filter((_, ruleIndex) => ruleIndex !== index);
      updateDirtyState("features");
      render();
    } else if (action === "add-role-panel-option") {
      const current = normalizeRolePanelSettings(state.featureSettings.role_panel);
      if (current.options.length < ROLE_PANEL_MAX_OPTIONS) {
        state.featureSettings.role_panel = {
          ...current,
          options: [...current.options, { emoji: "", role_id: "" }],
        };
        updateDirtyState("features");
        render();
      }
    } else if (action === "remove-role-panel-option") {
      const index = Number(actionEl.dataset.index);
      const current = normalizeRolePanelSettings(state.featureSettings.role_panel);
      state.featureSettings.role_panel = {
        ...current,
        options: current.options.filter((_, optionIndex) => optionIndex !== index),
      };
      updateDirtyState("features");
      render();
    } else if (action === "clear-vc-notification") {
      state.featureSettings.vc_notification = normalizeVcNotificationSettings(null);
      updateDirtyState("features");
      render();
    } else if (action === "clear-temporary-vc") {
      state.featureSettings.temporary_voice = normalizeTemporaryVoiceSettings(null);
      updateDirtyState("features");
      render();
    } else if (action === "clear-bump-rank") {
      state.featureSettings.bump_rank = {
        ...normalizeBumpRankSettings(state.featureSettings.bump_rank),
        channel_id: "",
        role_id: "",
      };
      updateDirtyState("features");
      render();
    } else if (window.DiscatUpgrades?.handleAction?.(action, actionEl, getUpgradesContext())) {
      return;
    }
    return;
  }
  const guardFeatureEl = target.closest("[data-guard-feature]");
  if (guardFeatureEl && state.activeProduct === "guard") {
    const featureId = guardFeatureEl.dataset.guardFeature;
    state.functionPickerOpen = false;
    requestGuardFeatureChange(featureId);
    return;
  }

  const recordingDownloadEl = target.closest("[data-recording-download]");
  if (recordingDownloadEl) {
    void downloadRecording(recordingDownloadEl.dataset.recordingDownload);
    return;
  }

  const recordingDeleteEl = target.closest("[data-recording-delete]");
  if (recordingDeleteEl) {
    void deleteRecording(recordingDeleteEl.dataset.recordingDelete);
    return;
  }

  const activityPeriodEl = target.closest("[data-activity-period]");
  if (activityPeriodEl) {
    state.activeActivityPeriod = ACTIVITY_PERIODS.some((period) => period.id === activityPeriodEl.dataset.activityPeriod)
      ? activityPeriodEl.dataset.activityPeriod
      : "daily";
    render();
    return;
  }

  const rankingPeriodEl = target.closest("[data-ranking-period]");
  if (rankingPeriodEl) {
    state.activeRankingPeriod = normalizeRankingPeriod(rankingPeriodEl.dataset.rankingPeriod);
    void loadGuildRankings();
    return;
  }

  const userPanelTabEl = target.closest("[data-user-panel-tab]");
  if (userPanelTabEl) {
    state.activeUserPanelTab = USER_PANEL_TABS.some((tab) => tab.id === userPanelTabEl.dataset.userPanelTab)
      ? userPanelTabEl.dataset.userPanelTab
      : "playlist";
    render();
    if (state.activeUserPanelTab === "recordings" && (!state.recordings || recordingLinksStale())) {
      void loadRecordings({ silent: Boolean(state.recordings) });
    }
    return;
  }

  const guardAdminTabEl = target.closest("[data-guard-admin-tab]");
  if (guardAdminTabEl) {
    state.activeGuardAdminTab = GUARD_ADMIN_TABS.some((tab) => tab.id === guardAdminTabEl.dataset.guardAdminTab)
      ? guardAdminTabEl.dataset.guardAdminTab
      : "bot";
    render();
    return;
  }

  const hostAdminTabEl = target.closest("[data-host-admin-tab]");
  if (hostAdminTabEl) {
    state.activeHostAdminTab = HOST_ADMIN_TABS.some((tab) => tab.id === hostAdminTabEl.dataset.hostAdminTab)
      ? hostAdminTabEl.dataset.hostAdminTab
      : "bot";
    render();
    return;
  }

  const hostDatabaseCategoryEl = target.closest("[data-host-database-category]");
  if (hostDatabaseCategoryEl) {
    state.activeHostDatabaseCategory = HOST_DATABASE_CATEGORIES.some((category) => category.id === hostDatabaseCategoryEl.dataset.hostDatabaseCategory)
      ? hostDatabaseCategoryEl.dataset.hostDatabaseCategory
      : "all";
    render();
    return;
  }

  const guardGuildEl = target.closest("[data-guard-guild-id]");
  if (guardGuildEl && state.activeProduct === "guard") {
    const guildId = guardGuildEl.dataset.guardGuildId;
    if (guildId) {
      requestGuardGuildChange(guildId);
    }
    return;
  }

  const guildEl = target.closest("[data-guild-id]");
  if (guildEl) {
    const guildId = guildEl.dataset.guildId;
    if (guildId) {
      requestOneGuildChange(guildId);
    }
    return;
  }

  const tabEl = target.closest("[data-tab]");
  if (tabEl) {
    state.functionPickerOpen = false;
    requestPageChange(tabEl.dataset.tab);
  }
}

function shouldIgnorePlaylistToggleClick(trackId) {
  return (
    lastPlaylistPointerToggleTrackId === trackId &&
    window.performance.now() - lastPlaylistPointerToggleAt < 700
  );
}

function handleChange(event) {
  const target = event.target;
  if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement || target instanceof HTMLTextAreaElement)) {
    return;
  }

  if (target.dataset.guardVerificationField) {
    updateGuardVerificationField(target, { renderAfter: true });
  } else if (target.dataset.operatorNoticeField) {
    const field = target.dataset.operatorNoticeField;
    if (!["enabled", "channel_id"].includes(field) || !state.featureSettings || state.saving) return;
    state.featureSettings.operator_notices = normalizeOperatorNoticeSettings({
      ...state.featureSettings.operator_notices,
      [field]: field === "enabled" ? target.checked : target.value,
    });
    state.message = null;
    updateDirtyState("features");
    render();
  } else if (target.dataset.guardInvitationField) {
    updateGuardInvitationField(target, { renderAfter: true });
  } else if (target.dataset.guardBotCheckField) {
    updateGuardBotCheckField(target, { renderAfter: true });
  } else if (target.dataset.guardSecurityField) {
    updateGuardSecurityField(target, { renderAfter: true });
  } else if (target.dataset.guardOperatorNoticesField) {
    updateGuardOperatorNoticesField(target, { renderAfter: true });
  } else if (target.dataset.guardModerationGlobalField) {
    updateGuardModerationGlobalField(target, { renderAfter: true });
  } else if (target.dataset.guardModerationField) {
    updateGuardModerationField(target, { renderAfter: true });
  } else if (target.dataset.guardLoggingField) {
    updateGuardLoggingField(target, { renderAfter: true });
  } else if (target.dataset.guardRiskField) {
    updateGuardRiskField(target, { renderAfter: true });
  } else if (target.dataset.supportField) {
    updateSupportField(target);
  } else if (target.dataset.settingsField) {
    updateSettingsField(target);
  } else if (target.dataset.autoRuleField) {
    updateAutoRuleField(target);
  } else if (target.dataset.welcomeMessageField) {
    updateWelcomeMessageField(target);
  } else if (target.dataset.featureField) {
    updateFeatureField(target);
  } else if (target.dataset.stickyField) {
    updateStickyMessageField(target);
  } else if (target.dataset.temporaryVoiceField) {
    updateTemporaryVoiceField(target);
  } else if (target.dataset.ticketField) {
    updateTicketField(target);
  } else if (target.dataset.rolePanelField) {
    updateRolePanelField(target);
  } else if (target.dataset.rolePanelOptionField) {
    updateRolePanelOptionField(target);
  } else if (target.dataset.vcNotificationField) {
    updateVcNotificationField(target);
  } else if (target.dataset.bumpRankField) {
    updateBumpRankField(target);
  } else if (target.dataset.bumpRankSource) {
    updateBumpRankSource(target);
  } else if ("playlistFileInput" in target.dataset) {
    const files = Array.from(target.files ?? []);
    target.value = "";
    void uploadPlaylistFiles(files);
  } else if ("playlistSeek" in target.dataset) {
    handlePlaylistSeekInput(target);
  } else {
    window.DiscatUpgrades?.handleFieldUpdate?.(target, getUpgradesContext(), { renderAfter: true });
  }
}

function handleInput(event) {
  const target = event.target;
  if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)) {
    return;
  }

  if (target instanceof HTMLInputElement && handleComboBoxInput(target)) {
    return;
  }

  if ("playlistSeek" in target.dataset) {
    handlePlaylistSeekInput(target);
    return;
  }

  if (target.dataset.guardVerificationField) {
    updateGuardVerificationField(target, { renderAfter: false });
    return;
  }

  if (target.dataset.guardBotCheckField) {
    updateGuardBotCheckField(target, { renderAfter: false });
    return;
  }

  if (target.dataset.guardSecurityField) {
    updateGuardSecurityField(target, { renderAfter: false });
    return;
  }

  if (target.dataset.guardModerationField) {
    updateGuardModerationField(target, { renderAfter: false });
    return;
  }

  if (target.dataset.guardLoggingField) {
    updateGuardLoggingField(target, { renderAfter: false });
    return;
  }

  if (target.dataset.guardRiskField) {
    updateGuardRiskField(target, { renderAfter: false });
    return;
  }

  if (target.dataset.supportField) {
    updateSupportField(target, { renderAfter: false });
    return;
  }

  if (target.dataset.playlistField === "url") {
    state.playlistUrl = target.value;
    return;
  }

  if (target.dataset.stickyField) {
    updateStickyMessageField(target, { renderAfter: false });
    return;
  }

  if (target.dataset.temporaryVoiceField) {
    updateTemporaryVoiceField(target, { renderAfter: false });
    return;
  }

  if (target.dataset.ticketField) {
    updateTicketField(target, { renderAfter: false });
    return;
  }

  if (target.dataset.rolePanelField) {
    updateRolePanelField(target, { renderAfter: false });
    return;
  }

  if (target.dataset.rolePanelOptionField) {
    updateRolePanelOptionField(target, { renderAfter: false });
    return;
  }

  if (target.dataset.vcNotificationField) {
    updateVcNotificationField(target, { renderAfter: false });
    return;
  }

  if (target.dataset.bumpRankField) {
    updateBumpRankField(target, { renderAfter: false });
    return;
  }

  if (target.dataset.welcomeMessageField) {
    updateWelcomeMessageField(target, { renderAfter: false });
    return;
  }

  if (target.dataset.dictionaryField) {
    const index = Number(target.dataset.dictionaryIndex);
    const field = target.dataset.dictionaryField;
    if (Number.isInteger(index) && state.settings?.user_dictionary[index]) {
      state.settings.user_dictionary[index] = {
        ...state.settings.user_dictionary[index],
        [field]: target.value,
      };
      updateDirtyState("tts");
    }
    return;
  }

  if (target.dataset.settingsField) {
    updateSettingsField(target, { renderAfter: false });
    return;
  }

  window.DiscatUpgrades?.handleFieldUpdate?.(target, getUpgradesContext(), { renderAfter: false });
}

function handleFocusIn(event) {
  const target = event.target;
  if (target instanceof HTMLInputElement) {
    handleComboBoxFocusIn(target);
  }
}

function updateSupportField(target, options = { renderAfter: true }) {
  const field = target.dataset.supportField;
  if (!field) {
    return;
  }
  const value = target.value;
  state.support.error = null;
  state.support.success = null;

  if (field === "product") {
    if (state.support.product !== value) state.support.guildId = "";
    state.support.product = normalizeSupportProduct(value);
    syncSupportGuildSelection();
    if (state.support.product === "guard" && state.guard.source !== "api") {
      void loadGuardData();
    }
  } else if (field === "guild_id") {
    state.support.guildId = String(value ?? "").trim();
  } else if (field === "requirement") {
    state.support.requirement = normalizeSupportRequirement(value);
    if (!supportRequiresOther()) {
      state.support.requirementOther = "";
    }
  } else if (field === "requirement_other") {
    state.support.requirementOther = String(value ?? "").slice(0, 120);
    refreshSupportMessageCounter();
    return;
  } else if (field === "message") {
    state.support.message = String(value ?? "").slice(0, SUPPORT_MESSAGE_MAX_LENGTH);
    refreshSupportMessageCounter();
    return;
  }

  if (options.renderAfter) {
    render();
  }
}

function refreshSupportMessageCounter() {
  const counter = root.querySelector("[data-support-counter]");
  if (counter) {
    counter.textContent = supportMessageCounter();
  }
  const progress = supportProgress();
  const progressLabel = root.querySelector("[data-support-progress-label]");
  if (progressLabel) {
    progressLabel.textContent = `${progress.done}/${progress.total}`;
  }
  const progressBar = root.querySelector("[data-support-progress-bar]");
  if (progressBar instanceof HTMLElement) {
    progressBar.style.width = `${progress.percent}%`;
  }
  const submit = root.querySelector('[data-support-form] button[type="submit"]');
  if (submit) submit.disabled = state.support.sending || progress.done !== progress.total;
}

function updateSettingsField(target, options = { renderAfter: true }) {
  if (!state.settings) {
    return;
  }
  const field = target.dataset.settingsField;
  let value;
  if (target instanceof HTMLInputElement && target.type === "checkbox") {
    value = target.checked;
  } else if (target instanceof HTMLInputElement && target.type === "number") {
    value = clampInteger(target.valueAsNumber, TTS_TEXT_LENGTH_MIN, TTS_TEXT_LENGTH_MAX);
  } else if (target instanceof HTMLInputElement && target.type === "range") {
    value = Number(target.value);
  } else {
    value = target.value;
  }

  if (field === "tts_speaker") {
    const nextSettings = { ...state.settings, tts_speaker: value };
    state.settings = nextSettings;
    updateDirtyState("tts");
    render();
    return;
  }

  state.settings = { ...state.settings, [field]: value };
  updateInlineValueLabel(field, value);
  updateDirtyState("tts");
  if (options.renderAfter) {
    render();
  }
}

function updateInlineValueLabel(field, value) {
  const label = root.querySelector(`[data-value-label="${CSS.escape(field)}"]`);
  if (!label) {
    return;
  }
  if (field === "tts_speed") {
    label.textContent = `${Number(value).toFixed(1)}倍`;
  } else if (field === "tts_volume") {
    label.textContent = Number(value).toFixed(1);
  } else if (field === "tts_pitch" || field === "tts_intonation") {
    label.textContent = Number(value).toFixed(1);
  } else if (field === "tts_max_text_length") {
    label.textContent = `${value}文字`;
  }
}

function updateAutoRuleField(target) {
  if (!state.settings) {
    return;
  }
  const index = Number(target.dataset.autoRuleIndex);
  const field = target.dataset.autoRuleField;
  if (!Number.isInteger(index) || !state.settings.auto_join_rules[index]) {
    return;
  }
  const value = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : target.value;
  state.settings.auto_join_rules = state.settings.auto_join_rules.map((rule, ruleIndex) =>
    ruleIndex === index ? { ...rule, [field]: value } : rule,
  );
  updateDirtyState("tts");
  render();
}

function currentMemberMessageKey() {
  return activeSettingsPage().id === "leave-message" ? "leave_message" : "welcome_message";
}

function updateWelcomeMessageField(target, options = { renderAfter: true }) {
  if (!state.featureSettings) {
    return;
  }
  const field = target.dataset.welcomeMessageField;
  const value = target instanceof HTMLInputElement && target.type === "checkbox" ? target.checked : target.value;
  const key = currentMemberMessageKey();
  state.featureSettings[key] = {
    ...normalizeWelcomeMessageSettings(state.featureSettings[key]),
    [field]: value,
  };
  updateDirtyState("features");
  if (options.renderAfter) {
    render();
  } else {
    refreshWelcomeMessageStatus();
  }
}

function insertWelcomeMessageToken(token) {
  if (!state.featureSettings || !WELCOME_MESSAGE_TOKENS.some((item) => item.value === token)) {
    return;
  }
  const textarea = root.querySelector('[data-welcome-message-field="message"]');
  const key = currentMemberMessageKey();
  const currentMessage = normalizeWelcomeMessageSettings(state.featureSettings[key]).message;
  const currentValue = textarea instanceof HTMLTextAreaElement ? textarea.value : currentMessage;
  const selectionStart = textarea instanceof HTMLTextAreaElement ? textarea.selectionStart : currentValue.length;
  const selectionEnd = textarea instanceof HTMLTextAreaElement ? textarea.selectionEnd : selectionStart;
  const nextValue = `${currentValue.slice(0, selectionStart)}${token}${currentValue.slice(selectionEnd)}`.slice(0, 1900);
  state.featureSettings[key] = {
    ...normalizeWelcomeMessageSettings(state.featureSettings[key]),
    message: nextValue,
  };
  if (textarea instanceof HTMLTextAreaElement) {
    textarea.value = nextValue;
    const nextCaret = Math.min(selectionStart + token.length, nextValue.length);
    textarea.focus();
    textarea.setSelectionRange(nextCaret, nextCaret);
  }
  updateDirtyState("features");
  refreshWelcomeMessageStatus();
}

function refreshWelcomeMessageStatus() {
  const card = root.querySelector("[data-welcome-message-card]");
  if (!card) {
    return;
  }
  const settings = normalizeWelcomeMessageSettings(state.featureSettings?.[currentMemberMessageKey()]);
  const selectedChannel = state.ttsOptions?.text_channels?.find((channel) => channel.id === settings.channel_id);
  const enabled = Boolean(settings.enabled && settings.channel_id && settings.message);
  const status = card.querySelector("[data-welcome-message-status]");
  if (status) {
    status.classList.toggle("feature-status--on", enabled);
    status.textContent = enabled ? "有効" : "未設定";
  }
  const summary = card.querySelector("[data-welcome-message-summary]");
  if (summary) {
    summary.textContent = enabled && selectedChannel ? `#${selectedChannel.name} へ送信` : "未設定";
  }
}

function updateFeatureField(target) {
  if (!state.featureSettings) {
    return;
  }
  const field = target.dataset.featureField;
  state.featureSettings = {
    ...state.featureSettings,
    [field]: target.value || null,
  };
  updateDirtyState("features");
  render();
}

function updateStickyMessageField(target, options = { renderAfter: true }) {
  if (!state.featureSettings) {
    return;
  }
  const index = Number(target.dataset.stickyIndex);
  const field = target.dataset.stickyField;
  if (!Number.isInteger(index) || !state.featureSettings.sticky_messages[index]) {
    return;
  }
  state.featureSettings.sticky_messages = state.featureSettings.sticky_messages.map((rule, ruleIndex) =>
    ruleIndex === index ? { ...rule, [field]: target.value } : rule,
  );
  updateDirtyState("features");
  if (options.renderAfter) {
    render();
  }
}

function updateTemporaryVoiceField(target, options = { renderAfter: true }) {
  if (!state.featureSettings) {
    return;
  }
  const field = target.dataset.temporaryVoiceField;
  const current = normalizeTemporaryVoiceSettings(state.featureSettings.temporary_voice);
  let patch;
  if (field === "user_limit") {
    patch = { user_limit: clampInteger(target.valueAsNumber, 0, 99) };
  } else if (field === "bitrate_kbps") {
    const kbps = Number(target.value);
    patch = {
      bitrate: Number.isFinite(kbps) && kbps > 0
        ? clampInteger(kbps, 8, 384) * 1000
        : null,
    };
  } else if (field === "default_name_template") {
    patch = { default_name_template: String(target.value ?? "").slice(0, 80) };
  } else if (field === "auto_tts") {
    patch = { auto_tts: Boolean(target.checked) };
  } else {
    patch = { [field]: target.value };
  }
  state.featureSettings.temporary_voice = {
    ...current,
    ...patch,
  };
  updateDirtyState("features");
  if (options.renderAfter) {
    render();
  }
}

function updateTicketField(target, options = { renderAfter: true }) {
  if (!state.featureSettings) {
    return;
  }
  const field = target.dataset.ticketField;
  if (!field) {
    return;
  }
  const current = normalizeTicketSettings(state.featureSettings.ticket);
  let patch;
  if (field === "creator_can_close") {
    patch = { creator_can_close: target instanceof HTMLInputElement ? target.checked : current.creator_can_close };
  } else if (field === "staff_call_cooldown_minutes") {
    patch = {
      staff_call_cooldown_seconds: clampInteger(Number(target.value), 1, 1440) * 60,
    };
  } else if (field === "panel_title") {
    patch = { panel_title: String(target.value ?? "").slice(0, 100) };
  } else if (field === "panel_description") {
    patch = { panel_description: String(target.value ?? "").slice(0, 1000) };
  } else {
    patch = { [field]: target.value };
  }
  state.featureSettings.ticket = {
    ...current,
    ...patch,
  };
  updateDirtyState("features");
  if (options.renderAfter) {
    render();
  }
}

function updateRolePanelField(target, options = { renderAfter: true }) {
  if (!state.featureSettings) {
    return;
  }
  const field = target.dataset.rolePanelField;
  if (!field) {
    return;
  }
  const current = normalizeRolePanelSettings(state.featureSettings.role_panel);
  const value = field === "theme"
    ? String(target.value ?? "").slice(0, 100)
    : field === "description"
      ? String(target.value ?? "").slice(0, 500)
      : field === "max_roles"
        ? (String(target.value ?? "").trim() === "" ? null : clampInteger(target.value, 1, 25))
        : target.value;
  state.featureSettings.role_panel = {
    ...current,
    [field]: value,
  };
  updateDirtyState("features");
  if (options.renderAfter) {
    render();
  }
}

function updateRolePanelOptionField(target, options = { renderAfter: true }) {
  if (!state.featureSettings) {
    return;
  }
  const index = Number(target.dataset.rolePanelOptionIndex);
  const field = target.dataset.rolePanelOptionField;
  const current = normalizeRolePanelSettings(state.featureSettings.role_panel);
  if (!Number.isInteger(index) || !field || !current.options[index]) {
    return;
  }
  const value = field === "emoji"
    ? String(target.value ?? "").slice(0, 100)
    : field === "label"
      ? String(target.value ?? "").slice(0, 80)
      : target.value;
  state.featureSettings.role_panel = {
    ...current,
    options: current.options.map((option, optionIndex) =>
      optionIndex === index ? { ...option, [field]: value } : option,
    ),
  };
  updateDirtyState("features");
  if (options.renderAfter) {
    render();
  }
}

function updateVcNotificationField(target, options = { renderAfter: true }) {
  if (!state.featureSettings) {
    return;
  }
  const field = target.dataset.vcNotificationField;
  if (field === "emoji") {
    return;
  }
  state.featureSettings.vc_notification = {
    ...normalizeVcNotificationSettings(state.featureSettings.vc_notification),
    [field]: target.value,
  };
  updateDirtyState("features");
  if (options.renderAfter) {
    render();
  }
}

function updateBumpRankField(target, options = { renderAfter: true }) {
  if (!state.featureSettings) {
    return;
  }
  const field = target.dataset.bumpRankField;
  const current = normalizeBumpRankSettings(state.featureSettings.bump_rank);
  const value = field === "reset_interval"
    ? normalizeBumpRankResetInterval(target.value)
    : target.value;
  state.featureSettings.bump_rank = {
    ...current,
    [field]: value,
    ...(field === "reset_interval" && value === "none" ? { ranking_channel_id: "" } : {}),
  };
  updateDirtyState("features");
  if (options.renderAfter) {
    render();
  }
}

function updateBumpRankSource(target, options = { renderAfter: true }) {
  if (!state.featureSettings || !(target instanceof HTMLInputElement)) {
    return;
  }
  const source = String(target.dataset.bumpRankSource ?? "").trim();
  if (!ACTIVE_RANKING_SOURCES.some((item) => item.id === source)) {
    return;
  }
  const current = normalizeBumpRankSettings(state.featureSettings.bump_rank);
  const selected = new Set(current.active_ranking_sources);
  if (target.checked) {
    selected.add(source);
  } else {
    selected.delete(source);
  }
  state.featureSettings.bump_rank = {
    ...current,
    active_ranking_sources: ACTIVE_RANKING_SOURCES
      .map((item) => item.id)
      .filter((id) => selected.has(id)),
  };
  updateDirtyState("features");
  if (options.renderAfter) {
    render();
  }
}

function formatError(error, fallback) {
  if (error instanceof ApiError) {
    return error.message;
  }
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }
  return fallback;
}

function clampInteger(value, minimum, maximum) {
  const number = Number.isFinite(value) ? Math.trunc(value) : minimum;
  return Math.max(minimum, Math.min(maximum, number));
}

function clampNumber(value, minimum, maximum) {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    return minimum;
  }
  return Math.max(minimum, Math.min(maximum, number));
}

function normalizeNullableString(value) {
  const text = String(value ?? "").trim();
  return text || null;
}

function formatDuration(seconds) {
  if (seconds == null || seconds === "") {
    return "未取得";
  }
  const total = Number(seconds);
  if (!Number.isFinite(total) || total < 0) {
    return "未取得";
  }
  const whole = Math.floor(total);
  const days = Math.floor(whole / 86400);
  const hours = Math.floor((whole % 86400) / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  const secs = whole % 60;
  if (days > 0) {
    return `${days}日 ${hours}時間`;
  }
  if (hours > 0) {
    return `${hours}時間 ${minutes}分`;
  }
  if (minutes > 0) {
    return `${minutes}分 ${secs}秒`;
  }
  return `${secs}秒`;
}

function formatActivityDuration(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  if (hours > 0) {
    return `${hours}時間 ${minutes}分`;
  }
  if (minutes > 0) {
    return `${minutes}分`;
  }
  return `${total % 60}秒`;
}

function formatCompactNumber(value) {
  const number = Math.max(0, Math.trunc(Number(value) || 0));
  return new Intl.NumberFormat("ja-JP", { notation: number >= 10000 ? "compact" : "standard" }).format(number);
}

function sumActivityPoints(points) {
  return (points ?? []).reduce(
    (totals, point) => ({
      vc_seconds: totals.vc_seconds + Math.max(0, Math.trunc(Number(point.vc_seconds) || 0)),
      message_count: totals.message_count + Math.max(0, Math.trunc(Number(point.message_count) || 0)),
      character_count: totals.character_count + Math.max(0, Math.trunc(Number(point.character_count) || 0)),
    }),
    { vc_seconds: 0, message_count: 0, character_count: 0 },
  );
}

function activitySparklinePoints(points, metric) {
  const values = (points ?? []).map((point) => Math.max(0, Number(point?.[metric]) || 0));
  const safeValues = values.length > 0 ? values : [0];
  const maxValue = Math.max(...safeValues, 1);
  const width = 320;
  const height = 110;
  const paddingX = 14;
  const paddingY = 16;
  const plotWidth = width - paddingX * 2;
  const plotHeight = height - paddingY * 2;
  return safeValues
    .map((value, index) => {
      const x = safeValues.length === 1
        ? width / 2
        : paddingX + (plotWidth * index) / (safeValues.length - 1);
      const y = paddingY + plotHeight - (value / maxValue) * plotHeight;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

function formatPlaybackTime(seconds) {
  if (seconds == null || seconds === "") {
    return "--:--";
  }
  const total = Number(seconds);
  if (!Number.isFinite(total) || total < 0) {
    return "--:--";
  }
  const whole = Math.floor(total);
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  const secs = whole % 60;
  const paddedSeconds = String(secs).padStart(2, "0");
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${paddedSeconds}`;
  }
  return `${minutes}:${paddedSeconds}`;
}

function formatDateTime(value) {
  if (!value) {
    return "未取得";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "未取得";
  }
  return new Intl.DateTimeFormat("ja-JP", {
    dateStyle: "short",
    timeStyle: "medium",
  }).format(date);
}

function formatTimeOnly(value) {
  if (!value) {
    return "未更新";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "未更新";
  }
  return new Intl.DateTimeFormat("ja-JP", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(date);
}

function formatBytes(value) {
  const bytes = Number(value);
  if (!Number.isFinite(bytes) || bytes < 0) {
    return "未取得";
  }
  const units = ["B", "KB", "MB", "GB", "TB"];
  let size = bytes;
  let unitIndex = 0;
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex += 1;
  }
  const digits = unitIndex === 0 ? 0 : size >= 10 ? 1 : 2;
  return `${size.toFixed(digits)} ${units[unitIndex]}`;
}

function isObject(value) {
  return typeof value === "object" && value !== null;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function escapeAttribute(value) {
  return escapeHtml(value);
}

function icon(name, label = "") {
  const paths = {
    activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    alert: '<path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/>',
    bell: '<path d="M10.3 21a2 2 0 0 0 3.4 0"/><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5z"/>',
    bot: '<rect width="14" height="10" x="5" y="11" rx="2"/><path d="M12 8V4"/><path d="M8 4h8"/><circle cx="9" cy="16" r="1"/><circle cx="15" cy="16" r="1"/><path d="M2 15h3"/><path d="M19 15h3"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    chevronUp: '<path d="m18 15-6-6-6 6"/>',
    close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    error: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
    external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7l-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2Z"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 3v6h6"/><path d="M12 7v5l4 2"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    login: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5"/><path d="M15 12H3"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.1 0l2-2a5 5 0 0 0-7.1-7.1l-1.1 1.1"/><path d="M14 11a5 5 0 0 0-7.1 0l-2 2a5 5 0 0 0 7.1 7.1l1.1-1.1"/>',
    message: '<path d="M21 15a4 4 0 0 1-4 4H7l-4 4V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z"/>',
    monitor: '<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    pin: '<path d="M12 17v5"/><path d="M9 10.8V4.5a1.5 1.5 0 0 1 3 0v6.3"/><path d="M15 10.8V4.5a1.5 1.5 0 0 1 3 0v9.8A4.7 4.7 0 0 1 13.3 19H11a6 6 0 0 1-6-6v-1.8a1.5 1.5 0 0 1 3 0V13"/><path d="M12 10.8V3.5a1.5 1.5 0 0 1 3 0v7.3"/>',
    play: '<polygon points="6 3 20 12 6 21 6 3"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    radio: '<path d="M4.9 19.1a10 10 0 0 1 0-14.2"/><path d="M7.8 16.2a6 6 0 0 1 0-8.4"/><circle cx="12" cy="12" r="2"/>',
    refresh: '<path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.7-2.7L3 16"/><path d="M3 21v-5h5"/><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.7 2.7L21 8"/><path d="M21 3v5h-5"/>',
    router: '<rect width="20" height="8" x="2" y="14" rx="2"/><path d="M6.5 18h.01"/><path d="M10.5 18h.01"/><path d="M15 14v-4"/><path d="M12 10h6"/><path d="M12 6h6"/>',
    save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2Z"/><path d="M17 21v-8H7v8"/><path d="M7 3v5h8"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    server: '<rect width="20" height="8" x="2" y="2" rx="2"/><rect width="20" height="8" x="2" y="14" rx="2"/><path d="M6 6h.01"/><path d="M6 18h.01"/>',
    settings: '<path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1A2 2 0 1 1 4.2 17l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9L4.2 7A2 2 0 1 1 7 4.2l.1.1a1.7 1.7 0 0 0 1.9.3h.1a1.7 1.7 0 0 0 .9-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1A2 2 0 1 1 19.8 7l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1A1.7 1.7 0 0 0 21 10h.1a2 2 0 1 1 0 4H21a1.7 1.7 0 0 0-1.6 1Z"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V5l8-3 8 3Z"/><path d="m9 12 2 2 4-4"/>',
    sliders: '<line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/>',
    sparkle: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/><path d="M5 3v4"/><path d="M3 5h4"/><path d="M19 17v4"/><path d="M17 19h4"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    success: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    terminal: '<path d="m4 17 6-6-6-6"/><path d="M12 19h8"/>',
    ticket: '<path d="M2 9a3 3 0 0 0 0 6v3a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-3a3 3 0 0 0 0-6V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 0 0-16 0"/>',
    volume: '<path d="M11 5 6 9H3v6h3l5 4Z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19 6a9 9 0 0 1 0 12"/>',
    micOff: '<path d="m2 2 20 20"/><path d="M18.89 13.23A7.12 7.12 0 0 0 19 12v-2"/><path d="M5 10v2a7 7 0 0 0 12 5"/><path d="M15 9.34V5a3 3 0 0 0-5.68-1.33"/><path d="M9 9v3a3 3 0 0 0 5.12 2.12"/><path d="M12 19v3"/>',
    headphonesOff: '<path d="M21 14h-1.343"/><path d="M9.128 3.47A9 9 0 0 1 21 12v3.343"/><path d="m2 2 20 20"/><path d="M20.414 20.414A2 2 0 0 1 19 21h-1a2 2 0 0 1-2-2v-3"/><path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 2.636-6.364"/>',
  };
  return `
    <svg class="svg-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${label ? `aria-label="${escapeAttribute(label)}"` : 'aria-hidden="true"'}>
      ${paths[name] ?? paths.settings}
    </svg>
  `;
}


function normalizeOperatorNoticeSettings(settings) {
  return { enabled: settings?.enabled !== false, channel_id: normalizeNullableString(settings?.channel_id) };
}

function renderOperatorNoticeFields(value, textChannels, product, disabled = false) {
  const settings = normalizeOperatorNoticeSettings(value);
  const field = product === "guard" ? "data-guard-operator-notices-field" : "data-operator-notice-field";
  const busy = disabled || (product === "guard" ? state.guard.operatorNoticesSaving : state.saving);
  const missingChannel = settings.channel_id && !textChannels.some((item) => item.id === settings.channel_id);
  return `
    <section class="feature-card" aria-label="運営からのお知らせ">
      <div class="feature-card__header">
        <div class="panel-heading">${icon("bell")}<h2>Discatからの更新・メンテナンス通知</h2></div>
        <span class="feature-status ${settings.enabled ? "feature-status--on" : ""}">${settings.enabled ? "受信ON" : "受信OFF"}</span>
      </div>
      <div class="settings-grid">
        <label class="toggle-row guard-verification-toggle">
          <input type="checkbox" ${field}="enabled" ${settings.enabled ? "checked" : ""} ${busy ? "disabled" : ""} />
          <span><strong>運営からのお知らせを受信する</strong><small>OFFにすると、このサーバーへの更新・メンテナンスのお知らせを停止します。</small></span>
        </label>
        <label class="field">
          <span>通知先チャンネル</span>
          <select ${renderPersistentOptionListAttributes(textChannels)} ${field}="channel_id" ${busy || !settings.enabled ? "disabled" : ""}>
            <option value="" ${!settings.channel_id ? "selected" : ""}>自動選択（従来の動作）</option>
            ${missingChannel ? `<option value="${escapeAttribute(settings.channel_id)}" selected>現在の設定（一覧にありません）: ${escapeHtml(settings.channel_id)}</option>` : ""}
            ${textChannels.map((channel) => `<option value="${escapeAttribute(channel.id)}" ${channel.id === settings.channel_id ? "selected" : ""}>#${escapeHtml(channel.name)}</option>`).join("")}
          </select>
          <small>指定先を削除した場合やBotに閲覧・送信・埋め込みの権限がない場合、お知らせは送信されません。</small>
        </label>
      </div>
      <p class="guard-inline-hint">変更後は「変更を保存」を押してください。保存した内容は次回のお知らせから適用されます。</p>
    </section>
  `;
}

function renderGuardOperatorNotices() {
  const guild = guardOperatorNoticesSelectedGuild();
  const channels = state.guard.verificationOptions?.guilds?.find((item) => item.id === guild?.id)?.text_channels ?? [];
  const dirty = isViewDirty("guardOperatorNotices");
  const unavailable = !guild || !state.guard.hasLoadedApiSettings || state.guard.source !== "api";
  return `
    ${renderGuardApiNotice()}
    <section class="settings-panel" aria-label="運営からのお知らせ設定">
      <div class="settings-panel__header">
        <div class="panel-heading">${icon("bell")}<h2>運営からのお知らせ設定</h2></div>
        <div class="settings-panel__header-actions">
          <button class="icon-button icon-button--primary save-button ${dirty ? "save-button--dirty" : ""}" type="button" data-action="save-guard-operator-notices-settings" data-save-view="guardOperatorNotices" ${unavailable || state.guard.operatorNoticesSaving ? "disabled" : ""}>
            ${icon("save")}<span>${state.guard.operatorNoticesSaving ? "保存中" : "変更を保存"}</span>
          </button>
        </div>
      </div>
      <p class="guard-inline-hint">対象サーバー: <strong>${escapeHtml(guild?.name ?? "未選択")}</strong></p>
      <form class="feature-settings" data-guard-operator-notices-form>
        ${renderOperatorNoticeFields(state.guard.operatorNoticesForm, channels, "guard", unavailable)}
      </form>
    </section>
  `;
}

function readInitialTheme() {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return stored === "light" ? "light" : "dark";
  } catch {
    return "dark";
  }
}

function guardSetupBlockedReason(guildId) {
  if (state.guard.setupGuildId) return "セットアップを適用しています。";
  const sections = ["security", "moderation", "logging"];
  if (!sections.every((section) => guardSettingsReadable(section, guildId))) {
    return "総合セキュリティ・荒らし対策・ログの設定をすべて取得してから適用してください。";
  }
  if (sections.some((section) => state.guard[section + "Saving"] ||
      isViewDirty("guard" + section[0].toUpperCase() + section.slice(1)))) {
    return "編集中の設定を保存または破棄してから適用してください。";
  }
  return "";
}

function renderGuardOps(selectedGuild) {
  return window.DiscatUpgrades?.renderGuardSecurityOpsSection?.({
    state, selectedGuild, icon, escapeHtml, escapeAttribute, formatDateTime,
    setupBlocked: guardSetupBlockedReason(selectedGuild?.id),
  }) ?? "";
}

async function applyGuardSetup(guildId, preset, dryRunHours) {
  const session = captureGuardSessionIdentity();
  const blocked = guardSetupBlockedReason(guildId);
  if (!session || !guildId || guardSecuritySelectedGuild()?.id !== guildId || blocked) {
    throw new Error(blocked || "ログイン状態と操作対象を確認してください。");
  }
  // /security/setup writes several stores. Never merge its security-only response
  // with a cached moderation/logging form. Reject pre-setup reads and late sessions.
  state.guard.setupGuildId = guildId;
  state.guard.mutationGeneration += 1;
  state.requestIds.guard += 1;
  guardDataLoadPromise = null;
  state.guard.inFlight = false;
  state.guard.loading = false;
  for (const key of ["security", "moderation", "logging"]) state.guard.settingsReady[key] = false;
  state.guard.nextStepsSettingsComplete = false;
  try {
    render();
    const payload = await guardFetchJson(guardApiUrl("/security/setup"), {
      method: "POST",
      body: JSON.stringify({ guild_id: guildId, preset, dry_run_hours: dryRunHours }),
    });
    if (!guardSessionIsCurrent(session)) return false;
    if (payload?.ok !== true || payload.settings?.guild_id !== guildId) {
      throw new Error("適用結果を確認できません。再実行の前に設定を再取得してください。");
    }
    invalidateAuditLogs("guard", guildId);
    await loadGuardData({ afterSetup: true, silent: true, renderAfter: false });
    if (!guardSessionIsCurrent(session)) return false;
    const security = state.guard.securitySettings.find((row) => row.guild_id === guildId);
    const moderation = state.guard.moderationSettings.find((row) => row.guild_id === guildId);
    const sections = ["security", "moderation", "logging"];
    if (state.guard.source !== "api" || !state.guard.settingsGuildIds.has(guildId) ||
        !sections.every((key) => state.guard.settingsReady[key]) ||
        security?.preset !== preset || isGuardSecurityDryRunActive(security) !== (dryRunHours > 0) ||
        !moderation?.features?.spam?.enabled || moderation.features.spam.action !== "delete") {
      for (const key of sections) state.guard.settingsReady[key] = false;
      state.guard.nextStepsSettingsComplete = false;
      throw new Error("セットアップ適用後の設定を確認できません。再実行せず、設定を再取得してください。");
    }
    return true;
  } finally {
    if (guardSessionIsCurrent(session)) state.guard.setupGuildId = "";
  }
}

function getUpgradesContext() {
  return {
    state,
    request,
    guardFetchJson,
    guardApiUrl,
    normalizePlaylist,
    updateDirtyState,
    render,
    guardVerificationSelectedGuild,
    guardSecuritySelectedGuild,
    applyGuardSetup,
    guardSetupBlockedReason,
  };
}

function saveThemePreference(theme) {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme === "light" ? "light" : "dark");
  } catch {
    // ストレージが使えない環境でも現在セッションのテーマ切替は継続する。
  }
}

const ONE_NAV_GROUPS = [
  { id: "chat", label: "あいさつ・チャット", ids: ["welcome-message", "leave-message", "global-chat", "sticky-message"] },
  { id: "voice", label: "ボイス・読み上げ", ids: ["tts", "lofi-bgm", "vc-notification", "temporary-vc"] },
  { id: "community", label: "交流・コミュニティ", ids: ["ticket", "role-panel", "server-rank", "bump-rank", "fortune"] },
  { id: "manage", label: "お知らせ・管理", ids: ["operator-notices", "audit-log", "admin"] },
];

const GUARD_NAV_GROUPS = [
  { id: "start", label: "かんたん防御", ids: ["security", "verification"] },
  { id: "protect", label: "荒らし・参加ガード", ids: ["moderation", "bot-check", "invitation", "risk"] },
  { id: "records", label: "記録・共有", ids: ["logging", "abuse-registry"] },
  { id: "manage", label: "お知らせ・管理", ids: ["operator-notices", "audit-log", "admin"] },
];

function renderGroupedNavItems(product, items, renderItemFn) {
  const groups = product === "guard" ? GUARD_NAV_GROUPS : ONE_NAV_GROUPS;
  const byId = new Map(items.map((item) => [item.id, item]));
  const renderedIds = new Set();
  const sections = [];
  for (const group of groups) {
    const groupItems = group.ids.map((id) => byId.get(id)).filter(Boolean);
    if (!groupItems.length) {
      continue;
    }
    groupItems.forEach((item) => renderedIds.add(item.id));
    sections.push(`
      <div class="nav-group" data-nav-group="${escapeAttribute(group.id)}">
        <div class="nav-group__label">${escapeHtml(group.label)}</div>
        <div class="nav-group__items">
          ${groupItems.map(renderItemFn).join("")}
        </div>
      </div>
    `);
  }
  const leftovers = items.filter((item) => !renderedIds.has(item.id));
  if (leftovers.length) {
    sections.push(`
      <div class="nav-group">
        <div class="nav-group__label">その他</div>
        <div class="nav-group__items">
          ${leftovers.map(renderItemFn).join("")}
        </div>
      </div>
    `);
  }
  return sections.join("");
}

function oneNavFeatureStatus(pageId) {
  if (!state.selectedGuildId || state.guildDataGuildId !== state.selectedGuildId) {
    return null;
  }
  if (pageId === "tts") {
    if (!state.savedSettings) {
      return null;
    }
    return state.savedSettings.tts_enabled ? "on" : "off";
  }
  const f = state.savedFeatureSettings ? normalizeFeatureSettings(state.savedFeatureSettings) : null;
  if (!f) {
    return null;
  }
  if (pageId === "welcome-message") {
    const s = normalizeWelcomeMessageSettings(f.welcome_message);
    return s.enabled && s.channel_id && s.message ? "on" : s.enabled ? "partial" : "off";
  }
  if (pageId === "leave-message") {
    const s = normalizeWelcomeMessageSettings(f.leave_message);
    return s.enabled && s.channel_id && s.message ? "on" : s.enabled ? "partial" : "off";
  }
  if (pageId === "global-chat") {
    return normalizeNullableString(f.global_chat_channel_id) ? "on" : "off";
  }
  if (pageId === "fortune") {
    // /fortune is always usable; a channel only narrows where.
    return "on";
  }
  if (pageId === "lofi-bgm") {
    return "on";
  }
  if (pageId === "sticky-message") {
    return Array.isArray(f.sticky_messages) && f.sticky_messages.length > 0 ? "on" : "off";
  }
  if (pageId === "vc-notification") {
    const s = normalizeVcNotificationSettings(f.vc_notification);
    return s.notification_channel_id && (!s.role_id || s.reaction_channel_id) ? "on" : (s.notification_channel_id || s.reaction_channel_id || s.role_id) ? "partial" : "off";
  }
  if (pageId === "temporary-vc") {
    const s = normalizeTemporaryVoiceSettings(f.temporary_voice);
    return s.trigger_channel_id && s.category_id ? "on" : (s.trigger_channel_id || s.category_id) ? "partial" : "off";
  }
  if (pageId === "ticket") {
    const s = normalizeTicketSettings(f.ticket);
    return s.category_id && s.staff_role_id && s.panel_channel_id ? (s.panel_message_id ? "on" : "partial") : (s.category_id || s.staff_role_id || s.panel_channel_id) ? "partial" : "off";
  }
  if (pageId === "role-panel") {
    const s = normalizeRolePanelSettings(f.role_panel);
    const hasOpts = s.options.some((opt) => opt.emoji && opt.role_id);
    return s.channel_id && hasOpts ? (s.message_id ? "on" : "partial") : (s.channel_id || hasOpts) ? "partial" : "off";
  }
  if (pageId === "bump-rank") {
    const s = normalizeBumpRankSettings(f.bump_rank);
    return s.channel_id && s.role_id ? "on" : (s.channel_id || s.role_id) ? "partial" : "off";
  }
  if (pageId === "server-rank") {
    const s = normalizeBumpRankSettings(f.bump_rank);
    return s.ranking_channel_id && s.reset_interval !== "none" ? "on" : s.active_ranking_sources.length > 0 ? "partial" : "off";
  }
  if (pageId === "operator-notices") {
    return normalizeOperatorNoticeSettings(f.operator_notices).enabled ? "on" : "off";
  }
  return null;
}

function guardNavFeatureStatus(featureId) {
  if (state.guard.source !== "api" || !state.guard.hasLoadedApiSettings) {
    return null;
  }
  const guild = activeGuardSelectedGuild();
  if (!guild?.id) {
    return null;
  }
  const findRow = (rows) => (Array.isArray(rows) ? rows.find((item) => item.guild_id === guild.id) : null) ?? null;
  if (!guardSettingsReadable(guardSettingsSection(featureId), guild.id)) return null;
  if (featureId === "verification") {
    const row = findRow(state.guard.verificationSettings);
    if (!row || !row.enabled) {
      return "off";
    }
    return row.button_channel_id && row.log_channel_id && row.role_id ? "on" : "partial";
  }
  if (featureId === "security") {
    const row = findRow(state.guard.securitySettings);
    if (!row) {
      return "off";
    }
    const anyOn = Boolean(
      row.anti_nuke?.enabled ||
      row.phishing?.enabled ||
      row.raid_mode?.enabled ||
      row.escalation?.enabled ||
      row.trust?.enabled ||
      row.backup?.auto_snapshot_enabled,
    );
    return anyOn ? "on" : "off";
  }
  if (featureId === "bot-check") {
    const row = findRow(state.guard.botCheckSettings);
    return row?.enabled ? "on" : "off";
  }
  if (featureId === "invitation") {
    const row = findRow(state.guard.invitationSettings);
    return row?.enabled ? "on" : "off";
  }
  if (featureId === "moderation") {
    const row = findRow(state.guard.moderationSettings);
    if (!row) return "unconfigured";
    const enabled = Object.values(row.features ?? {}).filter((item) => item?.enabled);
    if (!enabled.length) return row.external_apps_blocked ? "policy-only" : "off";
    if (!guardSettingsReadable("security", guild.id)) return "unknown";
    return isGuardSecurityDryRunActive(findRow(state.guard.securitySettings)) ||
      enabled.every((item) => item.action === "log") ? "monitor" : "on";
  }
  if (featureId === "risk") {
    const row = findRow(state.guard.riskSettings);
    return row?.enabled ? "on" : "off";
  }
  if (featureId === "logging") {
    const row = findRow(state.guard.loggingSettings);
    if (!row) {
      return "off";
    }
    const events = Object.values(row.events ?? {});
    if (events.some((ev) => ev?.enabled && ev?.channel_id)) {
      return "on";
    }
    if (events.some((ev) => ev?.enabled || ev?.channel_id)) {
      return "partial";
    }
    return "off";
  }
  if (featureId === "operator-notices") {
    const row = findRow(state.guard.operatorNoticesSettings);
    return row ? (row.enabled !== false ? "on" : "off") : "on";
  }
  return null;
}

function renderNavStatusBadge(status) {
  const labels = {
    "policy-only": "権限制御のみ", unconfigured: "未設定", monitor: "監視のみ", unknown: "処置未確認",
  };
  if (Object.hasOwn(labels, status)) {
    return `<span class="nav-status-pill nav-status-pill--partial">${labels[status]}</span>`;
  }
  if (status === "on") {
    return `<span class="nav-status-pill nav-status-pill--on" title="設定済み・ON">ON</span>`;
  }
  if (status === "partial") {
    return `<span class="nav-status-pill nav-status-pill--partial" title="あと少しで完了">途中</span>`;
  }
  return "";
}

function workspaceMascotTip(product, pageId) {
  if (product === "guard") {
    const tips = {
      security: "プリセットの対象とお試し期間を確認しよう。お試し中は削除せず、警告ログだけを記録するよ。",
      verification: "ボタンを置くチャンネル・ログ・ロールの3つを選ぶだけで認証が完成するよ。",
      moderation: "気になる項目だけスイッチONにすると、詳しい設定が開くよ。",
      logging: "残したいログだけONにして送信先チャンネルを選ぼう！",
      "bot-check": "ONにすると、新しいBOTが来たときに管理者DMで承認できるよ。",
      invitation: "招待リンクを自動で消したいサーバー向けのシンプル設定だよ。",
      risk: "あやしい参加者を0〜100%でチェックして、管理者へお知らせできるよ。",
      "abuse-registry": "悪質な荒らしアカウントを報告したり、審査状況を確認できるよ。",
      "operator-notices": "アップデートやメンテナンスのお知らせを届ける先を決められるよ。",
      "audit-log": "いつ・だれが設定を変えたか、あとからすぐ振り返れるよ。",
    };
    return tips[pageId] ?? "設定を変えたら、右上のほしボタン「変更を保存」を押してね！";
  }
  const oneTips = {
    "welcome-message": "新しい仲間をお出迎えしよう！下のタグを押すと文章にポンッと入るよ。",
    "leave-message": "メンバーが抜けたときのお知らせ文をやさしく設定できるよ。",
    tts: "まずは「読み上げ」をONにして好きな声を選ぶだけで使えるよ！",
    "global-chat": "チャンネルを1つ選ぶだけで、他サーバーとつながるよ。",
    "sticky-message": "大事なお知らせをチャンネルの一番下にずっと表示しておけるよ。",
    "vc-notification": "VCに入ったときのお知らせチャンネルを選ぶだけで準備OK！",
    ticket: "カテゴリ・スタッフロール・設置チャンネルの3つをそろえて送信しよう。",
    "role-panel": "絵文字とロールをセットにして、リアクションで付与できるよ。",
    "temporary-vc": "入るだけで自分だけのVCができるよ！入口VCとカテゴリを選ぼう。",
    "server-rank": "みんなのアクティブ度をランキングで楽しく見える化できるよ。",
    "bump-rank": "BumpやUpから2時間後にリマインドしてお知らせできるよ。",
    fortune: "チャンネルを選ぶと、おみくじはそこ専用になるよ。未設定ならどこでも引けるよ！",
    "operator-notices": "Discatからのお知らせを受け取るチャンネルを選べるよ。",
    "audit-log": "これまでの設定変更をまとめて確認できるよ。",
  };
  return oneTips[pageId] ?? "設定を変えたら、右上のほしボタン「変更を保存」を押してね！";
}

function renderWorkspaceMascotBubble(product, pageId) {
  if (pageId === "admin") {
    return "";
  }
  const mascotUrl = product === "guard" ? GUARD_MASCOT_URL : MASCOT_URL;
  const tip = workspaceMascotTip(product, pageId);
  return `
    <div class="mascot-helper" aria-label="設定のヒント">
      <img class="mascot-helper__avatar" src="${escapeAttribute(mascotUrl)}" alt="" />
      <p class="mascot-helper__bubble">${escapeHtml(tip)}</p>
    </div>
  `;
}

function statusToastSignature(toast) {
  if (!toast) {
    return "";
  }
  return `${toast.key ?? ""}|${toast.tone ?? ""}|${toast.title ?? ""}|${toast.message ?? ""}`;
}

function renderFloatingBottomDock(toasts = collectStatusToasts(), unsavedBarVisible = hasPendingNavigation() && hasUnsavedChanges()) {
  const toastMarkup = renderStatusToasts(toasts);
  const unsavedMarkup = renderUnsavedChangesPrompt(unsavedBarVisible);
  return `<div class="floating-bottom-dock" data-floating-bottom-dock>${toastMarkup}${unsavedMarkup}</div>`;
}

function syncFloatingBottomDockDom(options = {}) {
  if (typeof root === "undefined" || !root) {
    return;
  }
  const dock = root.querySelector("[data-floating-bottom-dock]");
  if (!dock) {
    return;
  }
  const focusWasInsideDock =
    Boolean(options?.restoreFocus) &&
    typeof document !== "undefined" &&
    typeof dock.contains === "function" &&
    document.activeElement &&
    dock.contains(document.activeElement);
  const unsavedBarVisible = hasPendingNavigation() && hasUnsavedChanges();
  const toasts = collectStatusToasts();
  const shell = root.querySelector(".app-shell");
  if (shell) {
    shell.classList.toggle("app-shell--with-unsaved-bar", unsavedBarVisible);
  }
  dock.innerHTML = `${renderStatusToasts(toasts)}${renderUnsavedChangesPrompt(unsavedBarVisible)}`;
  syncStatusToastLifecycle(toasts, unsavedBarVisible);
  if (focusWasInsideDock && typeof dock.querySelector === "function") {
    const nextFocusable = dock.querySelector(".status-banner__close, .unsaved-bar button");
    if (nextFocusable && typeof nextFocusable.focus === "function") {
      nextFocusable.focus();
    }
  }
}

function syncStatusToastLifecycle(toasts = [], unsavedBarVisible = false) {
  renderedToastSignatures = new Set(toasts.map(statusToastSignature).filter(Boolean));
  renderedUnsavedBarVisible = Boolean(unsavedBarVisible);

  const autoDismissToasts = toasts.filter((toast) => toast?.autoDismiss && toast.tone === "success");
  const nextSignature = autoDismissToasts.map(statusToastSignature).join("||");
  if (!nextSignature) {
    if (statusToastAutoDismissTimerId !== null && typeof window !== "undefined") {
      window.clearTimeout(statusToastAutoDismissTimerId);
      statusToastAutoDismissTimerId = null;
    }
    lastAutoDismissToastSignature = "";
    return;
  }
  if (nextSignature === lastAutoDismissToastSignature && statusToastAutoDismissTimerId !== null) {
    return;
  }
  if (statusToastAutoDismissTimerId !== null && typeof window !== "undefined") {
    window.clearTimeout(statusToastAutoDismissTimerId);
    statusToastAutoDismissTimerId = null;
  }
  lastAutoDismissToastSignature = nextSignature;
  if (typeof window !== "undefined" && typeof window.setTimeout === "function") {
    statusToastAutoDismissTimerId = window.setTimeout(() => {
      statusToastAutoDismissTimerId = null;
      lastAutoDismissToastSignature = "";
      clearSuccessNotices();
      syncFloatingBottomDockDom();
    }, STATUS_TOAST_AUTO_DISMISS_MS);
  }
}

function clearSuccessNoticesForView(view) {
  let cleared = false;
  if (state.operationNotice?.tone === "success") {
    state.operationNotice = null;
    cleared = true;
  }
  const guardFieldMap = {
    guardVerification: "verificationMessage",
    guardInvitation: "invitationMessage",
    guardBotCheck: "botCheckMessage",
    guardSecurity: "securityMessage",
    guardOperatorNotices: "operatorNoticesMessage",
    guardModeration: "moderationMessage",
    guardLogging: "loggingMessage",
    guardRisk: "riskMessage",
    guardAdmin: "adminMessage",
  };
  const guardField = guardFieldMap[view];
  if (guardField && state.guard?.[guardField]) {
    state.guard[guardField] = null;
    cleared = true;
  }
  return cleared;
}

function clearSuccessNotices() {
  if (state.operationNotice?.tone === "success") {
    state.operationNotice = null;
  }
  if (state.playlistMessage) {
    state.playlistMessage = null;
  }
  if (state.hostMessage) {
    state.hostMessage = null;
  }
  if (state.support && !state.support.open && state.support.success) {
    state.support.success = null;
  }
  if (state.guard) {
    for (const field of [
      "verificationMessage",
      "invitationMessage",
      "botCheckMessage",
      "securityMessage",
      "operatorNoticesMessage",
      "moderationMessage",
      "loggingMessage",
      "riskMessage",
      "adminMessage",
    ]) {
      if (state.guard[field]) {
        state.guard[field] = null;
      }
    }
  }
}

function clearTransientNotices(options = {}) {
  const preserveOperationNotice = Boolean(options?.preserveOperationNotice);
  if (!preserveOperationNotice) {
    state.operationNotice = null;
  }
  state.message = null;
  state.playlistMessage = null;
  state.playlistError = null;
  state.userActivityError = null;
  state.hostMessage = null;
  state.hostError = null;
  state.adminPlaylistsError = null;
  if (state.support && !state.support.open) {
    state.support.error = null;
    state.support.success = null;
  }
  if (state.guard) {
    for (const prefix of [
      "verification",
      "invitation",
      "botCheck",
      "security",
      "operatorNotices",
      "moderation",
      "logging",
      "risk",
      "admin",
    ]) {
      state.guard[`${prefix}Error`] = null;
      state.guard[`${prefix}Message`] = null;
    }
  }
  if (statusToastAutoDismissTimerId !== null && typeof window !== "undefined") {
    window.clearTimeout(statusToastAutoDismissTimerId);
    statusToastAutoDismissTimerId = null;
  }
  lastAutoDismissToastSignature = "";
  renderedToastSignatures = new Set();
}

function extractGuardActiveSuccessMessage() {
  if (!state.guard) {
    return null;
  }
  const featureId = activeGuardFeature().id;
  const fieldByFeature = {
    verification: "verificationMessage",
    invitation: "invitationMessage",
    "bot-check": "botCheckMessage",
    security: "securityMessage",
    "operator-notices": "operatorNoticesMessage",
    moderation: "moderationMessage",
    logging: "loggingMessage",
    risk: "riskMessage",
    admin: "adminMessage",
  };
  const field = fieldByFeature[featureId];
  return field ? state.guard[field] ?? null : null;
}

function dismissStatusToast(key) {
  if (!key) {
    return;
  }
  if (key === "operationNotice") {
    state.operationNotice = null;
  } else if (key === "message") {
    state.message = null;
  } else if (key === "playlistError") {
    state.playlistError = null;
  } else if (key === "playlistMessage") {
    state.playlistMessage = null;
  } else if (key === "userActivityError") {
    state.userActivityError = null;
  } else if (key === "hostError") {
    state.hostError = null;
  } else if (key === "adminPlaylistsError") {
    state.adminPlaylistsError = null;
  } else if (key === "hostMessage") {
    state.hostMessage = null;
  } else if (key === "supportError" && state.support) {
    state.support.error = null;
  } else if (key === "supportSuccess" && state.support) {
    state.support.success = null;
  } else if (key.startsWith("guard:") && state.guard) {
    const [, prefix, kind] = key.split(":");
    const allowed = new Set([
      "verification",
      "invitation",
      "botCheck",
      "security",
      "operatorNotices",
      "moderation",
      "logging",
      "risk",
      "admin",
    ]);
    if (allowed.has(prefix)) {
      if (kind === "error") {
        state.guard[`${prefix}Error`] = null;
      } else if (kind === "success") {
        state.guard[`${prefix}Message`] = null;
      }
    }
  }
  syncFloatingBottomDockDom({ restoreFocus: true });
}

function handleDirtyStateUpdated(view) {
  let dockNeedsSync = false;
  if (isViewDirty(view)) {
    if (clearSuccessNoticesForView(view)) {
      dockNeedsSync = true;
    }
  }
  if (
    typeof hasUnsavedChanges === "function" &&
    typeof hasPendingNavigation === "function" &&
    !hasUnsavedChanges() &&
    hasPendingNavigation()
  ) {
    clearPendingNavigation();
    dockNeedsSync = true;
  }
  if (dockNeedsSync) {
    syncFloatingBottomDockDom();
  }
}

function readOneGuildCache(guildId) {
  if (!guildId) {
    return null;
  }
  return oneGuildDataCache.get(String(guildId)) ?? null;
}

function writeOneGuildCache(guildId, patch) {
  const key = String(guildId ?? "");
  if (!key || !patch || typeof patch !== "object") {
    return;
  }
  const now = Date.now();
  const previous = oneGuildDataCache.get(key) ?? {};
  const next = {
    ...previous,
    ...patch,
  };
  if ("ttsOptions" in patch) {
    next.ttsOptionsFetchedAt = now;
  }
  if ("settings" in patch) {
    next.settingsFetchedAt = now;
  }
  if ("featureSettings" in patch) {
    next.featureSettingsFetchedAt = now;
  }
  oneGuildDataCache.set(key, next);
  if (oneGuildDataCache.size > 20) {
    const oldestKey = oneGuildDataCache.keys().next().value;
    if (oldestKey !== undefined) {
      oneGuildDataCache.delete(oldestKey);
    }
  }
}

function handlePlaylistWarmPointer(event) {
  const target = event.target instanceof Element ? event.target.closest("[data-playlist-player]") : null;
  if (!target) {
    return;
  }
  const audio = target.querySelector("[data-track-audio]");
  if (!(audio instanceof HTMLAudioElement) || audio.getAttribute("src") || !audio.dataset.previewSrc) {
    return;
  }
  const trackId = audio.dataset.trackId;
  if (trackId && ownPlaylistPreviewTokensStale(trackId)) {
    return;
  }
  audio.preload = "metadata";
  ensurePlaylistAudioSource(audio);
}

function invalidateOneGuildFeatureCache(guildId) {
  const key = String(guildId ?? "");
  if (!key) {
    return;
  }
  const previous = oneGuildDataCache.get(key);
  if (!previous) {
    return;
  }
  const next = { ...previous };
  delete next.featureSettings;
  delete next.featureSettingsFetchedAt;
  oneGuildDataCache.set(key, next);
}

function getOneGuildMutationSeq(guildId, kind) {
  const key = `${String(guildId ?? "")}:${String(kind ?? "")}`;
  return oneGuildMutationSeq.get(key) ?? 0;
}

function bumpOneGuildMutationSeq(guildId, kind) {
  const key = `${String(guildId ?? "")}:${String(kind ?? "")}`;
  const next = (oneGuildMutationSeq.get(key) ?? 0) + 1;
  oneGuildMutationSeq.set(key, next);
  return next;
}

function hasPlayingPlaylistAudio() {
  return Array.from(root.querySelectorAll("[data-track-audio]")).some(
    (audio) => audio instanceof HTMLAudioElement && !audio.paused && !audio.ended,
  );
}

function clearDeferredAudioRenderFlushTimer() {
  if (deferredAudioRenderFlushTimerId == null) {
    return;
  }
  window.clearTimeout(deferredAudioRenderFlushTimerId);
  deferredAudioRenderFlushTimerId = null;
}

function scheduleDeferredAudioRenderFlush(delayMs = 120) {
  if (!renderDeferredForAudio) {
    return;
  }
  clearDeferredAudioRenderFlushTimer();
  deferredAudioRenderFlushTimerId = window.setTimeout(() => {
    deferredAudioRenderFlushTimerId = null;
    if (!renderDeferredForAudio || hasPlayingPlaylistAudio()) {
      return;
    }
    render({ background: true });
  }, delayMs);
}
