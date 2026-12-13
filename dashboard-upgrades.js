/* Modular UI renderers and actions for Discat 2026-12 updates:
 * - Guard duplicate verification manual review queue
 * - Guard SecurityShield live healthcheck / lockdown / backup / setup ops
 * - One Lo-Fi BGM default settings & custom presets
 * - One rich Welcome/Leave embed, card, and autorole controls
 * - One Role Panel button/select/selection-mode controls
 * - One multiple named playlists, track reorder, and server sharing
 */
(() => {
  "use strict";

  const LOFI_PRESET_OPTIONS = [
    { id: "", label: "指定なし（サーバー既定音量のみ）" },
    { id: "focus", label: "🎯 集中ミックス（雨）" },
    { id: "sleep", label: "🌙 おやすみミックス（焚火）" },
    { id: "cafe", label: "☕ カフェミックス" },
    { id: "night", label: "🌃 深夜ミックス" },
  ];

  const ROLE_PANEL_STYLES = [
    { id: "reaction", label: "リアクション（従来方式）" },
    { id: "button", label: "ボタン（おすすめ・スマホ快適）" },
    { id: "select", label: "セレクトメニュー（ドロップダウン）" },
  ];

  const ROLE_PANEL_SELECTION_MODES = [
    { id: "multi", label: "複数選択可" },
    { id: "single", label: "1つだけ選択（排他・自動切替）" },
  ];

  const MAX_LOFI_CUSTOM_PRESETS = 10;
  const MAX_NAMED_PLAYLISTS = 10;

  function clampInt(value, min, max, fallback) {
    const n = Number(value);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(min, Math.min(max, Math.trunc(n)));
  }

  function ensureRuntimeStore(state) {
    if (!state.upgrades || typeof state.upgrades !== "object") {
      state.upgrades = {
        guardPendingByGuild: {},
        guardReviewLoading: false,
        guardReviewBusyId: "",
        guardReviewError: "",
        guardReviewMessage: "",
        guardReviewNotes: {},
        guardOpsByGuild: {},
        guardOpsDrafts: Object.create(null),
        playlistNewName: "",
        playlistRenameDraft: "",
        playlistShareGuildId: "",
        sharedGuildId: "",
        sharedPlaylists: [],
        sharedLoading: false,
        sharedError: "",
      };
    }
    return state.upgrades;
  }

  function normalizeLofiBgmSettings(raw) {
    const src = raw && typeof raw === "object" ? raw : {};
    const presetRaw = String(src.default_preset ?? "").trim().toLowerCase();
    const defaultPreset = ["focus", "sleep", "cafe", "night"].includes(presetRaw) ? presetRaw : "";
    const notifyChannel = String(src.pomodoro_notify_channel_id ?? "").trim();
    const presets = Array.isArray(src.custom_presets)
      ? src.custom_presets
          .filter((item) => item && typeof item === "object")
          .slice(0, MAX_LOFI_CUSTOM_PRESETS)
          .map((item, idx) => ({
            id: String(item.id ?? `preset-${idx + 1}`).trim().slice(0, 40) || `preset-${idx + 1}`,
            name: String(item.name ?? "").trim().slice(0, 40),
            bgm_volume: clampInt(item.bgm_volume, 0, 100, 10),
            bgs_volume: clampInt(item.bgs_volume, 0, 100, 5),
            bgs_keys: Array.isArray(item.bgs_keys)
              ? item.bgs_keys.map((k) => String(k ?? "").trim()).filter(Boolean).slice(0, 6)
              : String(item.bgs_keys ?? "")
                  .split(",")
                  .map((k) => k.trim())
                  .filter(Boolean)
                  .slice(0, 6),
          }))
      : [];
    return {
      default_bgm_volume: clampInt(src.default_bgm_volume, 0, 100, 10),
      default_bgs_volume: clampInt(src.default_bgs_volume, 0, 100, 5),
      default_preset: defaultPreset,
      default_sleep_minutes: clampInt(src.default_sleep_minutes, 0, 480, 0),
      pomodoro_work_minutes: clampInt(src.pomodoro_work_minutes, 5, 120, 25),
      pomodoro_break_minutes: clampInt(src.pomodoro_break_minutes, 1, 60, 5),
      pomodoro_notify_channel_id: /^\d+$/.test(notifyChannel) ? notifyChannel : "",
      custom_presets: presets,
    };
  }

  function buildLofiBgmPatch(raw) {
    const s = normalizeLofiBgmSettings(raw);
    return {
      default_bgm_volume: s.default_bgm_volume,
      default_bgs_volume: s.default_bgs_volume,
      default_preset: s.default_preset || null,
      default_sleep_minutes: s.default_sleep_minutes,
      pomodoro_work_minutes: s.pomodoro_work_minutes,
      pomodoro_break_minutes: s.pomodoro_break_minutes,
      pomodoro_notify_channel_id: s.pomodoro_notify_channel_id || null,
      custom_presets: s.custom_presets
        .filter((p) => p.name)
        .map((p) => ({
          id: p.id,
          name: p.name,
          bgm_volume: p.bgm_volume,
          bgs_volume: p.bgs_volume,
          bgs_keys: p.bgs_keys,
        })),
    };
  }

  function renderWelcomeRichFields({ settings, isLeave, roles = [], optionsLoading = false, escapeHtml, escapeAttribute }) {
    const colorValue = /^#[0-9a-fA-F]{6}$/.test(String(settings.embed_color || ""))
      ? String(settings.embed_color).toUpperCase()
      : "#5865F2";
    const autoRoleHtml = isLeave
      ? ""
      : `
        <label class="field">
          <span>参加時の自動付与ロール（オートロール・任意）</span>
          <select data-welcome-message-field="auto_role_id" ${optionsLoading ? "disabled" : ""}>
            <option value="">付与しない</option>
            ${roles
              .map(
                (role) =>
                  `<option value="${escapeAttribute(role.id)}" ${role.id === settings.auto_role_id ? "selected" : ""} ${role.managed ? "disabled" : ""}>@${escapeHtml(role.name)}${role.managed ? "（管理ロール）" : ""}</option>`,
              )
              .join("")}
          </select>
          <small>メッセージ送信がOFFでも、選択したロールは参加時に自動で付与されます（Botより下のロールのみ）。</small>
        </label>
      `;
    return `
      <details class="upgrade-details" ${settings.use_embed || settings.card_enabled || (!isLeave && settings.auto_role_id) ? "open" : ""}>
        <summary>リッチ表示（Embed・画像カード${isLeave ? "" : "・オートロール"}）</summary>
        <div class="settings-grid upgrade-details__body">
          ${autoRoleHtml}
          <label class="field welcome-message-toggle">
            <span class="switch-row__label">Embed（枠付きカード）で送信</span>
            <input type="checkbox" data-welcome-message-field="use_embed" ${settings.use_embed ? "checked" : ""} />
          </label>
          <label class="field">
            <span>Embed タイトル</span>
            <input type="text" maxlength="256" value="${escapeAttribute(settings.embed_title || "")}" placeholder="${isLeave ? "また会える日まで" : "ようこそ [serverName] へ！"}" data-welcome-message-field="embed_title" ${settings.use_embed ? "" : "disabled"} />
          </label>
          <label class="field">
            <span>Embed カラー <code class="upgrade-color-code">${escapeHtml(colorValue)}</code></span>
            <input class="upgrade-color-input" type="color" value="${escapeAttribute(colorValue)}" data-welcome-message-field="embed_color" ${settings.use_embed || settings.card_enabled ? "" : "disabled"} />
          </label>
          <label class="field">
            <span>Embed フッター</span>
            <input type="text" maxlength="200" value="${escapeAttribute(settings.embed_footer || "")}" placeholder="現在のメンバー数: [memberCount]人" data-welcome-message-field="embed_footer" ${settings.use_embed ? "" : "disabled"} />
          </label>
          <label class="field welcome-message-toggle">
            <span class="switch-row__label">アイコンをサムネイル表示</span>
            <input type="checkbox" data-welcome-message-field="embed_thumbnail_avatar" ${settings.embed_thumbnail_avatar !== false ? "checked" : ""} ${settings.use_embed ? "" : "disabled"} />
          </label>
          <label class="field">
            <span>Embed 画像URL（https://・任意）</span>
            <input type="url" maxlength="500" value="${escapeAttribute(settings.embed_image_url || "")}" placeholder="https://example.com/banner.png" data-welcome-message-field="embed_image_url" ${settings.use_embed ? "" : "disabled"} />
          </label>
          <label class="field welcome-message-toggle">
            <span class="switch-row__label">ウェルカム画像カードを自動生成して添付</span>
            <input type="checkbox" data-welcome-message-field="card_enabled" ${settings.card_enabled ? "checked" : ""} />
          </label>
          <label class="field">
            <span>画像カード サブタイトル</span>
            <input type="text" maxlength="120" value="${escapeAttribute(settings.card_subtitle || "")}" placeholder="${isLeave ? "残り [memberCount] メンバー" : "[memberCount]人目のメンバー！"}" data-welcome-message-field="card_subtitle" ${settings.card_enabled ? "" : "disabled"} />
          </label>
        </div>
      </details>
    `;
  }

  function renderRolePanelStyleFields({ settings, optionsLoading = false, escapeHtml, escapeAttribute }) {
    const style = settings.panel_style || "reaction";
    const mode = settings.selection_mode || "multi";
    const maxRoles = settings.max_roles == null ? "" : String(settings.max_roles);
    return `
      <label class="field">
        <span>操作スタイル</span>
        <select data-role-panel-field="panel_style" ${optionsLoading ? "disabled" : ""}>
          ${ROLE_PANEL_STYLES.map(
            (item) => `<option value="${escapeAttribute(item.id)}" ${item.id === style ? "selected" : ""}>${escapeHtml(item.label)}</option>`,
          ).join("")}
        </select>
      </label>
      <label class="field">
        <span>選択ルール</span>
        <select data-role-panel-field="selection_mode" ${optionsLoading ? "disabled" : ""}>
          ${ROLE_PANEL_SELECTION_MODES.map(
            (item) => `<option value="${escapeAttribute(item.id)}" ${item.id === mode ? "selected" : ""}>${escapeHtml(item.label)}</option>`,
          ).join("")}
        </select>
      </label>
      <label class="field">
        <span>最大ロール数（任意・複数選択時）</span>
        <input type="number" min="1" max="25" step="1" value="${escapeAttribute(maxRoles)}" placeholder="無制限" data-role-panel-field="max_roles" ${optionsLoading || mode === "single" ? "disabled" : ""} />
      </label>
      <label class="field feature-summary--wide">
        <span>説明文（任意）</span>
        <input type="text" maxlength="500" value="${escapeAttribute(settings.description || "")}" placeholder="例: 通知を受け取りたいゲームのロールを選んでください。" data-role-panel-field="description" ${optionsLoading ? "disabled" : ""} />
      </label>
    `;
  }

  function renderLofiBgmSettings({ state, textChannels, optionsLoading, icon, escapeHtml, escapeAttribute, renderPersistentOptionListAttributes }) {
    const s = normalizeLofiBgmSettings(state.featureSettings?.lofi_bgm);
    const hasCustom = s.default_preset || s.default_sleep_minutes > 0 || s.custom_presets.length > 0;
    return `
      <section class="feature-card" aria-label="Lo-Fi BGM設定">
        <div class="feature-card__header">
          <div class="panel-heading">
            ${icon("music")}<h2>Lo-Fi BGM</h2>
          </div>
          <span class="feature-status ${hasCustom ? "feature-status--on" : ""}">
            ${s.custom_presets.length ? `プリセット ${s.custom_presets.length}件` : "利用可能"}
          </span>
        </div>
        <p class="guard-inline-hint"><code>/lofi_bgm</code> 開始時の既定値、スリープタイマー、ポモドーロタイマー（<code>/lofi_timer</code>）、カスタムプリセット（<code>/lofi_preset</code>）を設定します。</p>
        <div class="settings-grid">
          <label class="field range-field">
            <div class="range-field__header">
              <span>既定 BGM 音量</span>
              <strong>${s.default_bgm_volume}%</strong>
            </div>
            <input type="range" min="0" max="100" step="1" value="${s.default_bgm_volume}" data-lofi-field="default_bgm_volume" />
          </label>
          <label class="field range-field">
            <div class="range-field__header">
              <span>既定 環境音（BGS）音量</span>
              <strong>${s.default_bgs_volume}%</strong>
            </div>
            <input type="range" min="0" max="100" step="1" value="${s.default_bgs_volume}" data-lofi-field="default_bgs_volume" />
          </label>
          <label class="field">
            <span>開始時の既定プリセット</span>
            <select data-lofi-field="default_preset">
              ${LOFI_PRESET_OPTIONS.map(
                (opt) => `<option value="${escapeAttribute(opt.id)}" ${opt.id === s.default_preset ? "selected" : ""}>${escapeHtml(opt.label)}</option>`,
              ).join("")}
            </select>
          </label>
          <label class="field">
            <span>既定スリープタイマー（分 / 0でOFF）</span>
            <input type="number" min="0" max="480" step="5" value="${s.default_sleep_minutes}" data-lofi-field="default_sleep_minutes" />
          </label>
          <label class="field">
            <span>ポモドーロ 作業時間（分）</span>
            <input type="number" min="5" max="120" step="1" value="${s.pomodoro_work_minutes}" data-lofi-field="pomodoro_work_minutes" />
          </label>
          <label class="field">
            <span>ポモドーロ 休憩時間（分）</span>
            <input type="number" min="1" max="60" step="1" value="${s.pomodoro_break_minutes}" data-lofi-field="pomodoro_break_minutes" />
          </label>
          <label class="field feature-summary--wide">
            <span>ポモドーロ通知チャンネル（未指定なら実行チャンネル）</span>
            <select ${renderPersistentOptionListAttributes(textChannels)} data-lofi-field="pomodoro_notify_channel_id" ${optionsLoading ? "disabled" : ""}>
              <option value="">実行チャンネルへ通知</option>
              ${textChannels
                .map(
                  (ch) => `<option value="${escapeAttribute(ch.id)}" ${ch.id === s.pomodoro_notify_channel_id ? "selected" : ""}>#${escapeHtml(ch.name)}</option>`,
                )
                .join("")}
            </select>
          </label>
        </div>
        <div class="sticky-rules">
          <div class="sticky-rules__header">
            <span>カスタムプリセット（最大${MAX_LOFI_CUSTOM_PRESETS}件）</span>
            <button class="icon-button icon-button--ghost" type="button" data-action="add-lofi-preset" ${s.custom_presets.length >= MAX_LOFI_CUSTOM_PRESETS ? "disabled" : ""}>
              ${icon("plus")}<span>追加</span>
            </button>
          </div>
          <div class="sticky-rules__list">
            ${
              s.custom_presets.length
                ? s.custom_presets
                    .map(
                      (p, idx) => `
                  <div class="dictionary-row upgrade-preset-row">
                    <label class="field dictionary-row__field">
                      <span>プリセット名</span>
                      <input type="text" maxlength="40" value="${escapeAttribute(p.name)}" placeholder="例: 雨の深夜作業" data-lofi-preset-index="${idx}" data-lofi-preset-field="name" />
                    </label>
                    <label class="field dictionary-row__field">
                      <span>BGM%</span>
                      <input type="number" min="0" max="100" value="${p.bgm_volume}" data-lofi-preset-index="${idx}" data-lofi-preset-field="bgm_volume" />
                    </label>
                    <label class="field dictionary-row__field">
                      <span>環境音%</span>
                      <input type="number" min="0" max="100" value="${p.bgs_volume}" data-lofi-preset-index="${idx}" data-lofi-preset-field="bgs_volume" />
                    </label>
                    <label class="field dictionary-row__field">
                      <span>環境音キー（カンマ区切り）</span>
                      <input type="text" maxlength="120" value="${escapeAttribute((p.bgs_keys || []).join(", "))}" placeholder="rain, campfire" data-lofi-preset-index="${idx}" data-lofi-preset-field="bgs_keys" />
                    </label>
                    <button class="icon-button icon-button--ghost dictionary-row__remove" type="button" data-action="remove-lofi-preset" data-index="${idx}" title="削除">
                      ${icon("trash")}
                    </button>
                  </div>
                `,
                    )
                    .join("")
                : `<div class="empty-state">カスタムプリセットはまだありません。Discordの <code>/lofi_preset</code> または上の「追加」から保存できます。</div>`
            }
          </div>
        </div>
      </section>
    `;
  }

  function renderGuardVerificationReviewSection({ state, selectedGuild, icon, escapeHtml, escapeAttribute, formatDateTime }) {
    const up = ensureRuntimeStore(state);
    const guildId = String(selectedGuild?.id || "");
    const apiConnected = state.guard?.source === "api" && Boolean(guildId);
    const records = guildId && Array.isArray(up.guardPendingByGuild[guildId]) ? up.guardPendingByGuild[guildId] : null;
    return `
      <section class="settings-panel guard-verification-panel upgrade-panel" id="guard-verification-review-queue">
        <div class="settings-panel__header">
          <div class="panel-heading">${icon("shield")}<h2>認証の保留・手動承認キュー</h2></div>
          <div class="settings-panel__header-actions">
            ${records ? `<span class="feature-status ${records.length ? "feature-status--on" : ""}">保留 ${records.length}件</span>` : ""}
            <button class="icon-button icon-button--ghost" type="button" data-action="guard-load-pending-reviews" ${!apiConnected || up.guardReviewLoading ? "disabled" : ""}>
              ${icon("refresh")}<span>${up.guardReviewLoading ? "読込中" : "保留一覧を更新"}</span>
            </button>
          </div>
        </div>
        <p class="guard-inline-hint">重複検知時の処置を「保留（管理者承認待ち）」にすると、共有ブラウザー一致等で自動キック／BANせず、ここで承認・却下できます。</p>
        ${up.guardReviewError ? `<p class="status-banner status-banner--error">${icon("alert")}<span>${escapeHtml(up.guardReviewError)}</span></p>` : ""}
        ${up.guardReviewMessage ? `<p class="status-banner">${icon("shield")}<span>${escapeHtml(up.guardReviewMessage)}</span></p>` : ""}
        ${
          !apiConnected
            ? `<div class="empty-state">Guard APIに接続し、サーバーを選択すると保留中の認証を確認できます。</div>`
            : records === null
              ? `<div class="empty-state">「保留一覧を更新」を押すと、承認待ちの認証記録を読み込みます。</div>`
              : records.length === 0
                ? `<div class="empty-state">現在、承認待ちの認証はありません。</div>`
                : `<div class="upgrade-review-list">
                    ${records
                      .map((rec) => {
                        const rid = String(rec.id || "");
                        const busy = up.guardReviewBusyId === rid;
                        const note = up.guardReviewNotes[rid] || "";
                        const flags = [];
                        if (rec.duplicate_detected) flags.push("ブラウザー一致");
                        if (rec.restricted_guild_detected) flags.push("指定サーバー参加");
                        return `
                          <article class="feature-card upgrade-review-card">
                            <div class="upgrade-review-card__meta">
                              <strong>ユーザー ID: <code>${escapeHtml(String(rec.user_id || "unknown"))}</code></strong>
                              <span>${escapeHtml(rec.username || rec.global_name || "")}</span>
                              <small>${escapeHtml(formatDateTime ? formatDateTime(rec.created_at) : String(rec.created_at || ""))}</small>
                              ${flags.length ? `<span class="feature-status feature-status--on">${escapeHtml(flags.join(" / "))}</span>` : ""}
                            </div>
                            <label class="field">
                              <span>審査メモ（任意・監査ログに記録）</span>
                              <input type="text" maxlength="200" value="${escapeAttribute(note)}" placeholder="例: 家族の共用PCを確認済み" data-upgrade-review-note="${escapeAttribute(rid)}" ${busy ? "disabled" : ""} />
                            </label>
                            <div class="feature-card__actions">
                              <button class="icon-button icon-button--primary" type="button" data-action="guard-review-decision" data-record-id="${escapeAttribute(rid)}" data-decision="approve" ${busy ? "disabled" : ""}><span>承認・ロール付与</span></button>
                              <button class="icon-button icon-button--ghost" type="button" data-action="guard-review-decision" data-record-id="${escapeAttribute(rid)}" data-decision="reject" ${busy ? "disabled" : ""}><span>却下（保留解除）</span></button>
                              <button class="icon-button icon-button--ghost upgrade-danger-btn" type="button" data-action="guard-review-decision" data-record-id="${escapeAttribute(rid)}" data-decision="kick" ${busy ? "disabled" : ""}><span>却下してキック</span></button>
                              <button class="icon-button icon-button--ghost upgrade-danger-btn" type="button" data-action="guard-review-decision" data-record-id="${escapeAttribute(rid)}" data-decision="ban" ${busy ? "disabled" : ""}><span>却下してBAN</span></button>
                            </div>
                          </article>
                        `;
                      })
                      .join("")}
                  </div>`
        }
      </section>
    `;
  }

  function guardOpsDraft(store, guildId) {
    store.guardOpsDrafts ??= Object.create(null);
    return store.guardOpsDrafts[guildId] ??= {
      guardOpsBusy: "", guardOpsLoading: false, guardOpsError: "", guardOpsMessage: "",
      guardLockdownChannelId: "", guardLockdownReason: "", guardSetupDryRun: true,
    };
  }

  function guardLockdownTarget(guild, channelId) {
    if (channelId === "all") return { label: "全テキストチャンネル", ids: [] };
    const channel = guild?.text_channels?.find((item) => item.id === channelId);
    if (!channel || !/^[1-9]\d{14,19}$/.test(channelId)) return null;
    return { label: `#${channel.name} (${channelId})`, ids: [channelId] };
  }

  function renderGuardSecurityOpsSection({ state, selectedGuild, icon, escapeHtml, escapeAttribute, formatDateTime, setupBlocked = "" }) {
    const store = ensureRuntimeStore(state);
    const guildId = String(selectedGuild?.id || "");
    const up = guardOpsDraft(store, guildId);
    const target = guardLockdownTarget(selectedGuild, up.guardLockdownChannelId);
    const apiConnected = state.guard?.source === "api" && Boolean(guildId);
    const ops = guildId ? store.guardOpsByGuild[guildId] : null;
    const report = ops?.report || null;
    const lockdown = ops?.lockdown || null;
    const backup = ops?.backup || null;
    const channels = Array.isArray(selectedGuild?.text_channels) ? selectedGuild.text_channels : [];
    const busy = Boolean(up.guardOpsBusy || up.guardOpsLoading);

    return `
      <section class="settings-panel guard-verification-panel upgrade-panel" id="guard-security-operations" data-ops-guild="${escapeAttribute(guildId)}">
        <div class="settings-panel__header">
          <div class="panel-heading">${icon("activity")}<h2>診断・緊急操作・バックアップ</h2></div>
          <div class="settings-panel__header-actions">
            ${report ? `<span class="feature-status feature-status--on">スコア ${escapeHtml(String(report.score))}/100 (${escapeHtml(String(report.grade || "-"))})</span>` : ""}
            <button class="icon-button icon-button--ghost" type="button" data-action="guard-run-healthcheck" ${!apiConnected || busy ? "disabled" : ""}>
              ${icon("refresh")}<span>${up.guardOpsLoading ? "診断中" : "実状態を診断"}</span>
            </button>
          </div>
        </div>
        <p class="guard-inline-hint">操作対象：<strong>${escapeHtml(selectedGuild?.name || "未選択")}</strong>（${escapeHtml(guildId)}）。緊急操作・構成復元・セットアップは保存ボタンを押さずに実行されます。</p>
        ${up.guardOpsError ? `<p class="status-banner status-banner--error">${icon("alert")}<span>${escapeHtml(up.guardOpsError)}</span></p>` : ""}
        ${up.guardOpsMessage ? `<p class="status-banner">${icon("shield")}<span>${escapeHtml(up.guardOpsMessage)}</span></p>` : ""}

        <div class="upgrade-ops-grid">
          <article class="feature-card upgrade-ops-card">
            <div class="feature-card__header">
              <div class="panel-heading">${icon("shield")}<h3>実権限ヘルスチェック</h3></div>
              ${ops?.raid_mode_active ? `<span class="feature-status upgrade-badge--danger">レイド防御発動中</span>` : ""}
            </div>
            ${
              report
                ? `
                  <div class="upgrade-health-summary">
                    <div class="upgrade-health-score"><strong>${escapeHtml(String(report.score))}</strong><span>/100（評価 ${escapeHtml(String(report.grade || "-"))}）</span></div>
                    ${(report.criticals || []).length ? `<ul class="upgrade-health-list upgrade-health-list--critical">${report.criticals.map((c) => `<li>🔴 ${escapeHtml(c)}</li>`).join("")}</ul>` : ""}
                    ${(report.warnings || []).length ? `<ul class="upgrade-health-list upgrade-health-list--warn">${report.warnings.map((w) => `<li>🟡 ${escapeHtml(w)}</li>`).join("")}</ul>` : ""}
                    ${(report.passed || []).length ? `<ul class="upgrade-health-list upgrade-health-list--ok">${report.passed.map((p) => `<li>🟢 ${escapeHtml(p)}</li>`).join("")}</ul>` : ""}
                  </div>
                `
                : `<div class="empty-state">「実状態を診断」を押すと、Guard Botの実権限・ロール階層・設定状態を採点します。</div>`
            }
          </article>

          <article class="feature-card upgrade-ops-card">
            <div class="feature-card__header">
              <div class="panel-heading">${icon("lock")}<h3>緊急ロックダウン</h3></div>
              <span class="feature-status ${lockdown?.active ? "upgrade-badge--danger" : ""}">
                ${lockdown ? (lockdown.active ? `ロック中 (${escapeHtml(String(lockdown.locked_count))}ch)` : "通常") : "未取得"}
              </span>
            </div>
            <div class="upgrade-ops-fields">
              <label class="field">
                <span>対象チャンネル</span>
                <select data-upgrade-field="guardLockdownChannelId" ${!apiConnected || busy ? "disabled" : ""}>
                  <option value="" ${!target ? "selected" : ""}>対象を選択してください</option>
                  <option value="all" ${up.guardLockdownChannelId === "all" ? "selected" : ""}>全テキストチャンネル</option>
                  ${channels.map((ch) => `<option value="${escapeAttribute(ch.id)}" ${ch.id === up.guardLockdownChannelId ? "selected" : ""}>#${escapeHtml(ch.name)}</option>`).join("")}
                </select>
              </label>
              <label class="field">
                <span>理由（監査ログ用）</span>
                <input type="text" maxlength="200" value="${escapeAttribute(up.guardLockdownReason)}" placeholder="例: 荒らし発生のため一時停止" data-upgrade-field="guardLockdownReason" ${!apiConnected || busy ? "disabled" : ""} />
              </label>
            </div>
            <div class="feature-card__actions">
              <button class="icon-button icon-button--ghost upgrade-danger-btn" type="button" data-action="guard-lockdown" data-mode="lock" ${!apiConnected || busy || !target ? "disabled" : ""}>
                <span>${up.guardOpsBusy === "lock" ? "実行中..." : "送信をロック"}</span>
              </button>
              <button class="icon-button icon-button--primary" type="button" data-action="guard-lockdown" data-mode="unlock" ${!apiConnected || busy || !target ? "disabled" : ""}>
                <span>${up.guardOpsBusy === "unlock" ? "解除中..." : "ロック解除（原状回復）"}</span>
              </button>
            </div>
          </article>

          <article class="feature-card upgrade-ops-card">
            <div class="feature-card__header">
              <div class="panel-heading">${icon("folder")}<h3>構成バックアップ＆復元</h3></div>
              <span class="feature-status ${backup ? "feature-status--on" : ""}">${backup ? "保存済み" : "未作成/未取得"}</span>
            </div>
            ${
              backup
                ? `<p class="guard-inline-hint">最終保存: ${escapeHtml(formatDateTime ? formatDateTime(backup.saved_at || backup.created_at) : String(backup.saved_at || backup.created_at || ""))}<br/>ロール ${escapeHtml(String(backup.role_count ?? 0))} / カテゴリ ${escapeHtml(String(backup.category_count ?? 0))} / チャンネル ${escapeHtml(String(backup.channel_count ?? 0))}</p>`
                : `<p class="guard-inline-hint">ロール・カテゴリ・チャンネル・権限の軽量スナップショットを作成し、欠損項目の再作成を試みます。復元後は権限と構成をご確認ください。</p>`
            }
            <div class="feature-card__actions">
              <button class="icon-button icon-button--primary" type="button" data-action="guard-backup-create" ${!apiConnected || busy ? "disabled" : ""}>
                <span>${up.guardOpsBusy === "backup" ? "作成中..." : "今すぐバックアップ"}</span>
              </button>
              <button class="icon-button icon-button--ghost" type="button" data-action="guard-backup-restore" ${!apiConnected || busy ? "disabled" : ""}>
                <span>${up.guardOpsBusy === "restore" ? "復元中..." : "欠損項目を復元"}</span>
              </button>
            </div>
          </article>

          <article class="feature-card upgrade-ops-card">
            <div class="feature-card__header">
              <div class="panel-heading">${icon("sparkle")}<h3>1分セットアップ即時適用</h3></div>
            </div>
            <label class="toggle-row guard-verification-toggle">
              <input type="checkbox" data-upgrade-field="guardSetupDryRun" ${up.guardSetupDryRun ? "checked" : ""} ${busy ? "disabled" : ""} />
              <span>24時間お試しモード（警告ログのみ）で開始</span>
            </label>
            ${setupBlocked ? `<p class="guard-inline-hint">${escapeHtml(setupBlocked)}</p>` : ""}
            <div class="feature-card__actions">
              <button class="icon-button icon-button--ghost" type="button" data-action="guard-run-setup" data-preset="light" ${!apiConnected || busy || setupBlocked ? "disabled" : ""}><span>ゆるめ適用</span></button>
              <button class="icon-button icon-button--primary" type="button" data-action="guard-run-setup" data-preset="balanced" ${!apiConnected || busy || setupBlocked ? "disabled" : ""}><span>標準適用</span></button>
              <button class="icon-button icon-button--ghost" type="button" data-action="guard-run-setup" data-preset="strict" ${!apiConnected || busy || setupBlocked ? "disabled" : ""}><span>厳しめ適用</span></button>
            </div>
          </article>
        </div>
      </section>
    `;
  }

  function renderMultiPlaylistBar({ state, playlist, icon, escapeHtml, escapeAttribute }) {
    const up = ensureRuntimeStore(state);
    const lists = Array.isArray(playlist?.playlists) && playlist.playlists.length
      ? playlist.playlists
      : [{ id: playlist?.active_playlist_id || "default", name: "マイプレイリスト", track_count: (playlist?.tracks || []).length, shared_guild_ids: [] }];
    const activeId = String(playlist?.active_playlist_id || lists[0]?.id || "default");
    const active = lists.find((l) => l.id === activeId) || lists[0];
    const guilds = Array.isArray(state.guilds) ? state.guilds : [];
    const sharedIds = new Set(Array.isArray(active?.shared_guild_ids) ? active.shared_guild_ids : []);
    const selectedShareGuild = up.playlistShareGuildId || state.selectedGuildId || guilds[0]?.id || "";
    const isSharedToSelected = selectedShareGuild ? sharedIds.has(String(selectedShareGuild)) : false;
    const busy = Boolean(state.playlistSaving || state.playlistLoading);

    return `
      <div class="upgrade-playlist-bar">
        <div class="upgrade-playlist-bar__top">
          <div class="upgrade-playlist-tabs" role="tablist" aria-label="プレイリスト一覧">
            ${lists
              .map(
                (item) => `
              <button
                type="button"
                role="tab"
                aria-selected="${item.id === activeId}"
                class="upgrade-playlist-chip ${item.id === activeId ? "is-active" : ""}"
                data-action="playlist-select-list"
                data-playlist-id="${escapeAttribute(item.id)}"
                ${busy ? "disabled" : ""}
              >
                <span class="upgrade-playlist-chip__name">${escapeHtml(item.name)}</span>
                <span class="upgrade-playlist-chip__count">${item.track_count ?? (item.tracks?.length || 0)}</span>
                ${(item.shared_guild_ids || []).length ? `<span class="upgrade-playlist-chip__badge" title="サーバー共有中">🔗</span>` : ""}
              </button>
            `,
              )
              .join("")}
          </div>
          <span class="upgrade-playlist-quota">${lists.length} / ${MAX_NAMED_PLAYLISTS} リスト</span>
        </div>

        <div class="upgrade-playlist-controls">
          <div class="field upgrade-playlist-group">
            <span>新しいプレイリスト</span>
            <div class="upgrade-control-row">
              <input type="text" maxlength="60" value="${escapeAttribute(up.playlistNewName)}" placeholder="例: 作業用 / ゲーム用" aria-label="新しいリスト名" data-upgrade-field="playlistNewName" ${busy || lists.length >= MAX_NAMED_PLAYLISTS ? "disabled" : ""} />
              <div class="upgrade-control-row__actions">
                <button class="icon-button icon-button--ghost" type="button" data-action="playlist-create-list" ${busy || lists.length >= MAX_NAMED_PLAYLISTS ? "disabled" : ""}>
                  ${icon("plus")}<span>新規作成</span>
                </button>
              </div>
            </div>
          </div>

          <div class="field upgrade-playlist-group">
            <span>選択中のリストを編集</span>
            <div class="upgrade-control-row">
              <input type="text" maxlength="60" value="${escapeAttribute(up.playlistRenameDraft || active?.name || "")}" placeholder="リスト名を変更" aria-label="選択中リスト名" data-upgrade-field="playlistRenameDraft" ${busy ? "disabled" : ""} />
              <div class="upgrade-control-row__actions">
                <button class="icon-button icon-button--ghost" type="button" data-action="playlist-rename-list" data-playlist-id="${escapeAttribute(activeId)}" ${busy ? "disabled" : ""}><span>名前変更</span></button>
                <button class="icon-button icon-button--ghost upgrade-danger-btn" type="button" data-action="playlist-delete-list" data-playlist-id="${escapeAttribute(activeId)}" ${busy || lists.length <= 1 ? "disabled" : ""}><span>削除</span></button>
              </div>
            </div>
          </div>

          ${
            guilds.length
              ? `
            <div class="field upgrade-playlist-group upgrade-playlist-group--wide">
              <span>サーバー共有</span>
              <div class="upgrade-control-row">
                <select aria-label="共有先サーバー" data-upgrade-field="playlistShareGuildId" ${busy ? "disabled" : ""}>
                  ${guilds.map((g) => `<option value="${escapeAttribute(g.id)}" ${String(g.id) === String(selectedShareGuild) ? "selected" : ""}>${escapeHtml(g.name)}${sharedIds.has(String(g.id)) ? " (共有中)" : ""}</option>`).join("")}
                </select>
                <div class="upgrade-control-row__actions">
                  <button class="icon-button ${isSharedToSelected ? "icon-button--primary" : "icon-button--ghost"}" type="button" data-action="playlist-toggle-share" data-playlist-id="${escapeAttribute(activeId)}" ${busy || !selectedShareGuild ? "disabled" : ""}>
                    <span>${isSharedToSelected ? "共有中（解除）" : "サーバーに共有"}</span>
                  </button>
                  <button class="icon-button icon-button--ghost" type="button" data-action="playlist-load-shared" ${up.sharedLoading || !selectedShareGuild ? "disabled" : ""}>
                    <span>${up.sharedLoading ? "読込中..." : "共有リストを見る"}</span>
                  </button>
                </div>
              </div>
            </div>
          `
              : ""
          }
        </div>
        ${up.sharedError ? `<p class="guard-inline-hint">${escapeHtml(up.sharedError)}</p>` : ""}
        ${
          up.sharedPlaylists.length
            ? `
          <div class="upgrade-shared-list">
            <strong class="upgrade-shared-list__title">共有プレイリスト（${up.sharedPlaylists.length}件）</strong>
            <div class="upgrade-shared-items">
              ${up.sharedPlaylists
                .map(
                  (row) => `
                <div class="upgrade-shared-item">
                  <div class="upgrade-shared-item__meta">
                    <strong>${escapeHtml(row.name)}</strong>
                    <small>${row.track_count}曲 / ${escapeHtml(row.owner_username || row.owner_user_id)}</small>
                  </div>
                  <button class="icon-button icon-button--ghost" type="button" data-action="playlist-copy-shared" data-guild-id="${escapeAttribute(up.sharedGuildId)}" data-owner-id="${escapeAttribute(row.owner_user_id)}" data-playlist-id="${escapeAttribute(row.playlist_id)}" ${busy ? "disabled" : ""}>
                    <span>自分のリストにコピー</span>
                  </button>
                </div>
              `,
                )
                .join("")}
            </div>
          </div>
        `
            : ""
        }
      </div>
    `;
  }

  function renderPlaylistReorderButtons({ trackId, index, total, disabled, escapeAttribute }) {
    if (!Number.isInteger(index) || total <= 1) return "";
    return `
      <div class="upgrade-reorder-btns">
        <button class="icon-button icon-button--ghost upgrade-reorder-btn" type="button" data-action="playlist-move-track" data-track-id="${escapeAttribute(trackId)}" data-dir="-1" title="上へ移動" ${disabled || index <= 0 ? "disabled" : ""}>↑</button>
        <button class="icon-button icon-button--ghost upgrade-reorder-btn" type="button" data-action="playlist-move-track" data-track-id="${escapeAttribute(trackId)}" data-dir="1" title="下へ移動" ${disabled || index >= total - 1 ? "disabled" : ""}>↓</button>
      </div>
    `;
  }

  function handleFieldUpdate(target, ctx, { renderAfter = true } = {}) {
    const { state, updateDirtyState, render } = ctx;
    const up = ensureRuntimeStore(state);
    if (target.dataset.upgradeField) {
      const key = target.dataset.upgradeField;
      if (["guardLockdownReason", "guardLockdownChannelId", "guardSetupDryRun"].includes(key)) {
        const gid = String(ctx.guardSecuritySelectedGuild?.()?.id || "");
        if (!gid || target.closest("[data-ops-guild]")?.dataset.opsGuild !== gid) return true;
        const draft = guardOpsDraft(up, gid);
        if (draft.guardOpsBusy) return true;
        draft[key] = key === "guardSetupDryRun" ? target.checked : target.value;
      } else if (["playlistNewName", "playlistRenameDraft", "playlistShareGuildId"].includes(key)) {
        up[key] = target.value;
      } else {
        return false;
      }
      if (renderAfter) render();
      return true;
    }
    if (target.dataset.upgradeReviewNote !== undefined) {
      up.guardReviewNotes[target.dataset.upgradeReviewNote] = target.value;
      return true;
    }
    if (target.dataset.lofiField && state.featureSettings) {
      const field = target.dataset.lofiField;
      const cur = normalizeLofiBgmSettings(state.featureSettings.lofi_bgm);
      let nextVal = target.value;
      if (["default_bgm_volume", "default_bgs_volume"].includes(field)) {
        nextVal = clampInt(target.value, 0, 100, cur[field]);
      } else if (field === "default_sleep_minutes") {
        nextVal = clampInt(target.value, 0, 480, 0);
      } else if (field === "pomodoro_work_minutes") {
        nextVal = clampInt(target.value, 5, 120, 25);
      } else if (field === "pomodoro_break_minutes") {
        nextVal = clampInt(target.value, 1, 60, 5);
      }
      state.featureSettings.lofi_bgm = { ...cur, [field]: nextVal };
      updateDirtyState("features");
      if (renderAfter) render();
      return true;
    }
    if (target.dataset.lofiPresetField && state.featureSettings) {
      const idx = Number(target.dataset.lofiPresetIndex);
      const field = target.dataset.lofiPresetField;
      const cur = normalizeLofiBgmSettings(state.featureSettings.lofi_bgm);
      if (!Number.isInteger(idx) || !cur.custom_presets[idx]) return true;
      const updated = cur.custom_presets.map((p, i) => {
        if (i !== idx) return p;
        if (field === "bgm_volume" || field === "bgs_volume") {
          return { ...p, [field]: clampInt(target.value, 0, 100, p[field]) };
        }
        if (field === "bgs_keys") {
          return {
            ...p,
            bgs_keys: String(target.value || "")
              .split(",")
              .map((k) => k.trim())
              .filter(Boolean)
              .slice(0, 6),
          };
        }
        return { ...p, [field]: String(target.value || "").slice(0, 40) };
      });
      state.featureSettings.lofi_bgm = { ...cur, custom_presets: updated };
      updateDirtyState("features");
      if (renderAfter) render();
      return true;
    }
    return false;
  }

  async function runGuardOperation(action, el, ctx, store) {
    const { state, guardFetchJson, guardApiUrl, render } = ctx;
    const guild = ctx.guardSecuritySelectedGuild?.();
    const gid = String(guild?.id || "");
    if (!gid || state.guard?.source !== "api" || el.closest("[data-ops-guild]")?.dataset.opsGuild !== gid) return;
    const draft = guardOpsDraft(store, gid);
    if (draft.guardOpsBusy) return;
    const subject = `${guild.name} (${gid})`;
    const post = (path, extra = {}) => guardFetchJson(guardApiUrl("/security/" + path), {
      method: "POST", body: JSON.stringify({ guild_id: gid, ...extra }),
    });
    const start = (busy) => {
      draft.guardOpsBusy = busy;
      draft.guardOpsLoading = busy === "health";
      draft.guardOpsError = "";
      draft.guardOpsMessage = "";
      render();
    };
    try {
      if (action === "guard-run-healthcheck") {
        start("health");
        const data = await guardFetchJson(guardApiUrl(`/security/healthcheck?guild_id=${encodeURIComponent(gid)}`));
        store.guardOpsByGuild[gid] = data;
        draft.guardOpsMessage = `診断完了: ${data?.report?.score ?? "-"}/100（評価 ${data?.report?.grade ?? "-"}）`;
      } else if (action === "guard-lockdown") {
        const mode = el.dataset.mode;
        const target = guardLockdownTarget(guild, draft.guardLockdownChannelId);
        if (!target || !["lock", "unlock"].includes(mode)) {
          throw new Error("現在のサーバーで対象チャンネルを選び直してください。");
        }
        const verb = mode === "lock" ? "送信をロック" : "ロック前の権限に復元";
        if (!window.confirm(`${subject}\n${target.label} の${verb}しますか？`)) return;
        start(mode);
        const data = await post("lockdown", {
          mode, channel_ids: target.ids, all_channels: target.ids.length === 0,
          reason: draft.guardLockdownReason.trim() || "Webダッシュボードからの緊急操作",
        });
        if (!data?.stats) throw new Error("操作結果を確認できません。実状態を診断してください。");
        store.guardOpsByGuild[gid] = { ...store.guardOpsByGuild[gid], lockdown: data.lockdown };
        const n = mode === "lock" ? data.stats.locked : data.stats.unlocked;
        draft.guardOpsMessage = `${target.label}：${mode === "lock" ? "ロック" : "復元"} ${n ?? 0}ch / 失敗 ${data.stats.failed ?? 0}ch`;
      } else if (action === "guard-backup-create") {
        if (!window.confirm(`${subject}\n現在の構成で最新のバックアップを更新しますか？`)) return;
        start("backup");
        const data = await post("backup");
        if (!data?.backup) throw new Error("バックアップ結果を確認できません。");
        store.guardOpsByGuild[gid] = { ...store.guardOpsByGuild[gid], backup: data.backup };
        draft.guardOpsMessage = "サーバー構造バックアップを作成しました。";
      } else if (action === "guard-backup-restore") {
        if (!window.confirm(`${subject}\n最新バックアップから欠損したロール・カテゴリ・チャンネルの再作成を試みますか？`)) return;
        start("restore");
        const r = (await post("restore"))?.restored;
        if (!r) throw new Error("復元件数を確認できません。構成と権限を確認してください。");
        draft.guardOpsMessage = `再作成した件数：ロール ${r.roles_created ?? 0} / カテゴリ ${r.categories_created ?? 0} / チャンネル ${r.channels_created ?? 0}。失敗・スキップ件数は取得できません。構成と権限を確認してください。`;
      } else if (action === "guard-run-setup") {
        const preset = el.dataset.preset;
        const blocked = ctx.guardSetupBlockedReason(gid);
        if (blocked) throw new Error(blocked);
        if (!["light", "balanced", "strict"].includes(preset)) throw new Error("プリセットを選び直してください。");
        const hours = draft.guardSetupDryRun ? 24 : 0;
        const policy = hours ? "24時間は監視のみ（削除なし）" : "実処置あり";
        if (!window.confirm(`${subject}\n「${preset}」を即時適用しますか？ ${policy}。\n総合セキュリティ・荒らし対策・構成バックアップを更新し、通知先があればログ設定も変更します。`)) return;
        start("setup");
        delete store.guardOpsByGuild[gid];
        if (await ctx.applyGuardSetup(gid, preset, hours)) {
          draft.guardOpsMessage = `「${preset}」を適用し、設定を再取得しました。${policy}。`;
        }
      }
    } catch (err) {
      draft.guardOpsMessage = "";
      draft.guardOpsError = err?.message || "緊急操作の結果を確認できません。";
    } finally {
      draft.guardOpsBusy = "";
      draft.guardOpsLoading = false;
      if (state.upgrades === store) render();
    }
  }

  function handleAction(action, el, ctx) {
    const { state, request, guardFetchJson, guardApiUrl, normalizePlaylist, updateDirtyState, render } = ctx;
    const up = ensureRuntimeStore(state);

    if (action === "add-lofi-preset" && state.featureSettings) {
      const cur = normalizeLofiBgmSettings(state.featureSettings.lofi_bgm);
      if (cur.custom_presets.length < MAX_LOFI_CUSTOM_PRESETS) {
        cur.custom_presets.push({
          id: `custom-${Date.now().toString(36).slice(-6)}`,
          name: `ミックス ${cur.custom_presets.length + 1}`,
          bgm_volume: cur.default_bgm_volume,
          bgs_volume: cur.default_bgs_volume,
          bgs_keys: [],
        });
        state.featureSettings.lofi_bgm = cur;
        updateDirtyState("features");
        render();
      }
      return true;
    }
    if (action === "remove-lofi-preset" && state.featureSettings) {
      const idx = Number(el.dataset.index);
      const cur = normalizeLofiBgmSettings(state.featureSettings.lofi_bgm);
      cur.custom_presets = cur.custom_presets.filter((_, i) => i !== idx);
      state.featureSettings.lofi_bgm = cur;
      updateDirtyState("features");
      render();
      return true;
    }

    if (action === "guard-load-pending-reviews") {
      const gid = String(ctx.guardVerificationSelectedGuild?.()?.id || "");
      if (!gid) return true;
      up.guardReviewLoading = true;
      up.guardReviewError = "";
      up.guardReviewMessage = "";
      render();
      void guardFetchJson(guardApiUrl(`/verification/records?guild_id=${encodeURIComponent(gid)}&status=pending_review&limit=50`))
        .then((payload) => {
          up.guardPendingByGuild[gid] = Array.isArray(payload?.records) ? payload.records : [];
        })
        .catch((err) => {
          up.guardReviewError = err instanceof Error ? err.message : "保留一覧の取得に失敗しました。";
        })
        .finally(() => {
          up.guardReviewLoading = false;
          render();
        });
      return true;
    }

    if (action === "guard-review-decision") {
      const gid = String(ctx.guardVerificationSelectedGuild?.()?.id || "");
      const recordId = String(el.dataset.recordId || "");
      const decision = String(el.dataset.decision || "");
      if (!gid || !recordId || !decision) return true;
      if ((decision === "kick" || decision === "ban") && !window.confirm(`対象ユーザーを ${decision.toUpperCase()} します。よろしいですか？`)) {
        return true;
      }
      up.guardReviewBusyId = recordId;
      up.guardReviewError = "";
      up.guardReviewMessage = "";
      render();
      void guardFetchJson(guardApiUrl(`/verification/records/${encodeURIComponent(recordId)}/review`), {
        method: "POST",
        body: JSON.stringify({ guild_id: gid, decision, note: up.guardReviewNotes[recordId] || "" }),
      })
        .then(() => {
          const prev = Array.isArray(up.guardPendingByGuild[gid]) ? up.guardPendingByGuild[gid] : [];
          up.guardPendingByGuild[gid] = prev.filter((item) => String(item.id) !== recordId);
          delete up.guardReviewNotes[recordId];
          up.guardReviewMessage = `審査（${decision}）を反映しました。`;
        })
        .catch((err) => {
          up.guardReviewError = err instanceof Error ? err.message : "審査の反映に失敗しました。";
        })
        .finally(() => {
          up.guardReviewBusyId = "";
          render();
        });
      return true;
    }

    if (["guard-run-healthcheck", "guard-lockdown", "guard-backup-create", "guard-backup-restore", "guard-run-setup"].includes(action)) {
      void runGuardOperation(action, el, ctx, up);
      return true;
    }

    if (action === "playlist-select-list") {
      const pid = String(el.dataset.playlistId || "");
      if (!pid) return true;
      state.playlistSaving = true;
      state.playlistError = null;
      render();
      void request(`/playlist/lists/${encodeURIComponent(pid)}`, {
        method: "PATCH",
        body: JSON.stringify({ set_active: true }),
      })
        .then((data) => {
          state.playlist = normalizePlaylist(data);
          up.playlistRenameDraft = "";
        })
        .catch((err) => {
          state.playlistError = err instanceof Error ? err.message : "切替に失敗しました。";
        })
        .finally(() => {
          state.playlistSaving = false;
          render();
        });
      return true;
    }

    if (action === "playlist-create-list") {
      const name = String(up.playlistNewName || "").trim();
      if (!name) {
        state.playlistError = "作成するプレイリスト名を入力してください。";
        render();
        return true;
      }
      state.playlistSaving = true;
      state.playlistError = null;
      render();
      void request("/playlist/lists", {
        method: "POST",
        body: JSON.stringify({ name }),
      })
        .then((data) => {
          state.playlist = normalizePlaylist(data);
          up.playlistNewName = "";
          up.playlistRenameDraft = "";
        })
        .catch((err) => {
          state.playlistError = err instanceof Error ? err.message : "作成に失敗しました。";
        })
        .finally(() => {
          state.playlistSaving = false;
          render();
        });
      return true;
    }

    if (action === "playlist-rename-list") {
      const pid = String(el.dataset.playlistId || "");
      const name = String(up.playlistRenameDraft || "").trim();
      if (!pid || !name) return true;
      state.playlistSaving = true;
      state.playlistError = null;
      render();
      void request(`/playlist/lists/${encodeURIComponent(pid)}`, {
        method: "PATCH",
        body: JSON.stringify({ name }),
      })
        .then((data) => {
          state.playlist = normalizePlaylist(data);
          up.playlistRenameDraft = "";
        })
        .catch((err) => {
          state.playlistError = err instanceof Error ? err.message : "名前変更に失敗しました。";
        })
        .finally(() => {
          state.playlistSaving = false;
          render();
        });
      return true;
    }

    if (action === "playlist-delete-list") {
      const pid = String(el.dataset.playlistId || "");
      if (!pid || !window.confirm("選択中のプレイリストを削除しますか？登録曲も削除されます。")) return true;
      state.playlistSaving = true;
      state.playlistError = null;
      render();
      void request(`/playlist/lists/${encodeURIComponent(pid)}`, { method: "DELETE" })
        .then((data) => {
          state.playlist = normalizePlaylist(data);
          up.playlistRenameDraft = "";
        })
        .catch((err) => {
          state.playlistError = err instanceof Error ? err.message : "削除に失敗しました。";
        })
        .finally(() => {
          state.playlistSaving = false;
          render();
        });
      return true;
    }

    if (action === "playlist-toggle-share") {
      const pid = String(el.dataset.playlistId || "");
      const gid = String(up.playlistShareGuildId || state.selectedGuildId || state.guilds?.[0]?.id || "");
      if (!pid || !gid) return true;
      const lists = state.playlist?.playlists || [];
      const cur = lists.find((l) => l.id === pid);
      const currentIds = Array.isArray(cur?.shared_guild_ids) ? [...cur.shared_guild_ids] : [];
      const nextIds = currentIds.includes(gid) ? currentIds.filter((id) => id !== gid) : [...currentIds, gid];
      state.playlistSaving = true;
      state.playlistError = null;
      render();
      void request(`/playlist/lists/${encodeURIComponent(pid)}`, {
        method: "PATCH",
        body: JSON.stringify({ shared_guild_ids: nextIds }),
      })
        .then((data) => {
          state.playlist = normalizePlaylist(data);
        })
        .catch((err) => {
          state.playlistError = err instanceof Error ? err.message : "共有設定の更新に失敗しました。";
        })
        .finally(() => {
          state.playlistSaving = false;
          render();
        });
      return true;
    }

    if (action === "playlist-load-shared") {
      const gid = String(up.playlistShareGuildId || state.selectedGuildId || state.guilds?.[0]?.id || "");
      if (!gid) return true;
      up.sharedLoading = true;
      up.sharedError = "";
      up.sharedGuildId = gid;
      render();
      void request(`/playlist/guilds/${encodeURIComponent(gid)}/shared`)
        .then((rows) => {
          up.sharedPlaylists = Array.isArray(rows) ? rows : [];
          if (!up.sharedPlaylists.length) {
            up.sharedError = "このサーバーに共有されているプレイリストはまだありません。";
          }
        })
        .catch((err) => {
          up.sharedError = err instanceof Error ? err.message : "共有プレイリストの取得に失敗しました。";
        })
        .finally(() => {
          up.sharedLoading = false;
          render();
        });
      return true;
    }

    if (action === "playlist-copy-shared") {
      const gid = String(el.dataset.guildId || "");
      const ownerId = String(el.dataset.ownerId || "");
      const pid = String(el.dataset.playlistId || "");
      if (!gid || !ownerId || !pid) return true;
      state.playlistSaving = true;
      state.playlistError = null;
      render();
      void request(`/playlist/guilds/${encodeURIComponent(gid)}/shared/${encodeURIComponent(ownerId)}/${encodeURIComponent(pid)}/copy`, {
        method: "POST",
      })
        .then((data) => {
          state.playlist = normalizePlaylist(data);
          state.playlistMessage = "共有プレイリストをコピーしました。";
        })
        .catch((err) => {
          state.playlistError = err instanceof Error ? err.message : "コピーに失敗しました。";
        })
        .finally(() => {
          state.playlistSaving = false;
          render();
        });
      return true;
    }

    if (action === "playlist-move-track") {
      const trackId = String(el.dataset.trackId || "");
      const dir = Number(el.dataset.dir || 0);
      const tracks = Array.isArray(state.playlist?.tracks) ? state.playlist.tracks : [];
      const activeId = String(state.playlist?.active_playlist_id || "default");
      const idx = tracks.findIndex((t) => String(t.id) === trackId);
      const nextIdx = idx + dir;
      if (idx < 0 || nextIdx < 0 || nextIdx >= tracks.length) return true;
      const ids = tracks.map((t) => t.id);
      [ids[idx], ids[nextIdx]] = [ids[nextIdx], ids[idx]];
      state.playlistSaving = true;
      state.playlistError = null;
      render();
      void request(`/playlist/lists/${encodeURIComponent(activeId)}`, {
        method: "PATCH",
        body: JSON.stringify({ track_ids: ids }),
      })
        .then((data) => {
          state.playlist = normalizePlaylist(data);
        })
        .catch((err) => {
          state.playlistError = err instanceof Error ? err.message : "並び替えに失敗しました。";
        })
        .finally(() => {
          state.playlistSaving = false;
          render();
        });
      return true;
    }

    return false;
  }

  const api = {
    LOFI_PRESET_OPTIONS,
    ROLE_PANEL_STYLES,
    ROLE_PANEL_SELECTION_MODES,
    normalizeLofiBgmSettings,
    buildLofiBgmPatch,
    renderWelcomeRichFields,
    renderRolePanelStyleFields,
    renderLofiBgmSettings,
    renderGuardVerificationReviewSection,
    renderGuardSecurityOpsSection,
    renderMultiPlaylistBar,
    renderPlaylistReorderButtons,
    handleFieldUpdate,
    handleAction,
  };

  if (typeof window !== "undefined") {
    window.DiscatUpgrades = api;
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})();
