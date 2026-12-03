/**
 * Main grid (pane terminals) HTML served at `/main`.
 */
import { clientApiJavaScript } from "./clientApiSnippet.js";

export function buildMainTerminalHtml(token?: string): string {
  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Winnow Main Terminal Grid</title>
    <link rel="stylesheet" href="https://unpkg.com/@xterm/xterm/css/xterm.css" />
    <style>
      :root {
        --bg: #000000;
        --panel: #000000;
        --panel2: #050505;
        --line: rgba(34, 211, 238, 0.32);
        --line-faint: rgba(34, 211, 238, 0.12);
        --text: #67e8f9;
        --text-strong: #22d3ee;
        --text-neon: #22d3ee;
        --muted: rgba(34, 211, 238, 0.7);
        --accent: #22d3ee;
        --accent-hover: #67e8f9;
        --red-pastel: #ff4d4d;
        --red-neon: #ff2d2d;
        --danger: #ff2d2d;
        --success: #22d3ee;
        --radius: 8px;
        --radius-sm: 6px;
        --shadow: none;
        --font-sans: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
        --font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
      }
      * { box-sizing: border-box; }
      html, body {
        margin: 0;
        width: 100%;
        height: 100%;
        background: var(--bg);
        color: var(--text);
        font-family: var(--font-sans);
        font-size: 13px;
        line-height: 1.5;
        -webkit-font-smoothing: antialiased;
      }
      .workspace { display: grid; grid-template-rows: 48px 1fr; height: 100vh; width: 100%; }
      .toolbar {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
        align-items: center;
        padding: 0 16px;
        border-bottom: 1px solid var(--line);
        background: var(--panel);
        box-shadow: none;
        z-index: 10;
      }
      .toolbarLeft, .toolbarRight { display: flex; gap: 12px; align-items: center; min-width: 0; }
      .toolbarLeft { justify-self: start; }
      .toolbarCenter { justify-self: center; }
      .toolbarRight { justify-self: end; flex-wrap: wrap; justify-content: flex-end; }
      .brand { font-size: 13px; font-weight: 700; color: var(--text-neon); }
      .chip {
        font-size: 11px;
        font-weight: 600;
        color: var(--muted);
        border: 1px solid var(--line);
        padding: 2px 8px;
        border-radius: 99px;
        background: var(--bg);
        letter-spacing: 0.05em;
      }
      .chipAgentCount.isLive {
        color: var(--text-neon);
        border-color: var(--line-hot);
      }
      .back {
        border: 1px solid transparent;
        background: transparent;
        color: var(--muted);
        padding: 6px 12px;
        border-radius: var(--radius-sm);
        font-size: 13px;
        font-weight: 500;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        transition: all 0.2s;
      }
      .back:hover { background: var(--line-faint); color: var(--text-neon); }
      .root { display: grid; grid-template-columns: 45fr 55fr; gap: 16px; padding: 16px; min-width: 0; min-height: 0; }
      .root.subagentTraceOpen { grid-template-columns: 1fr; }
      .root.subagentTraceOpen #gridLeft { display: none; }
      .left { display: grid; grid-template-rows: 1fr 1fr; gap: 16px; min-width: 0; min-height: 0; }
      .left.pane1Expanded { grid-template-rows: minmax(0, 1fr); }
      .leftBottom { display: grid; grid-template-columns: 40fr 60fr; gap: 16px; min-width: 0; min-height: 0; }
      .left.pane1Expanded .leftBottom {
        display: none;
      }
      .leftBottomLeft { display: grid; grid-template-rows: 60fr 40fr; gap: 16px; min-width: 0; min-height: 0; }
      .pane {
        min-width: 0;
        min-height: 0;
        background: var(--panel);
        border: 1px solid var(--line);
        border-radius: var(--radius);
        overflow: hidden;
        box-shadow: var(--shadow);
      }
      .paneInner { width: 100%; height: 100%; display: grid; grid-template-rows: auto 1fr; }
      .paneHead {
        border-bottom: 1px solid var(--line);
        color: var(--muted);
        font-size: 12px;
        padding: 4px 12px;
        min-height: 38px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        background: var(--panel);
      }
      .paneTitle { display: flex; align-items: center; gap: 8px; color: var(--text-strong); font-weight: 500; }
      .paneCmd {
        font-size: 10px;
        color: var(--muted);
        border: 1px solid var(--line);
        padding: 2px 6px;
        border-radius: 99px;
        background: var(--bg);
        font-family: var(--font-mono);
      }
      .reconnect {
        border: 1px solid var(--line);
        background: var(--bg);
        color: var(--text);
        border-radius: var(--radius-sm);
        padding: 4px 10px;
        font-size: 11px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
      }
      .reconnect:hover { border-color: var(--line); background: var(--panel2); color: var(--text-strong); }
      .term { width: 100%; height: 100%; overflow: hidden; background: var(--bg); padding: 4px; }
      .pane.isKeyFocused { box-shadow: inset 0 0 0 1px rgba(34, 211, 238, 0.85); }
      body:has(.pane.isKeyFocused) .pane:not(.isKeyFocused) { filter: brightness(0.8); }
      .pane2TermRoot { flex: 1; min-width: 0; min-height: 0; width: 100%; height: 100%; display: flex; }
      .termSplit { display: flex; flex: 1 1 0; min-width: 0; min-height: 0; gap: 1px; background: var(--line); }
      .termSplit.dirRow { flex-direction: row; }
      .termSplit.dirCol { flex-direction: column; }
      .termLeaf { position: relative; flex: 1 1 0; min-width: 0; min-height: 0; display: flex; background: var(--bg); }
      .termLeaf.isActive { box-shadow: inset 0 0 0 1px rgba(34, 211, 238, 0.85); }
      .termLeaf .term { flex: 1; min-width: 0; min-height: 0; }
      .termLeafClose {
        position: absolute;
        top: 4px;
        right: 6px;
        z-index: 2;
        border: 1px solid var(--line);
        background: var(--panel);
        color: var(--text-strong);
        border-radius: var(--radius-sm);
        width: 18px;
        height: 18px;
        line-height: 16px;
        padding: 0;
        font-size: 12px;
        cursor: pointer;
      }
      .termLeafClose:hover { color: var(--text-neon); }
      .cursorHost { width: 100%; height: 100%; border: 0; background: var(--bg); }
      .paneTabs { display: flex; gap: 4px; align-items: center; }
      .paneTab {
        border: 1px solid var(--line);
        background: var(--bg);
        color: var(--muted);
        border-radius: var(--radius-sm);
        padding: 4px 10px;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
        font-family: var(--font-sans);
        transition: all 0.15s;
      }
      .paneTab:hover { color: var(--text-strong); background: var(--panel2); }
      .paneTab.paneTabActive {
        border-color: var(--line);
        color: var(--text-neon);
        background: var(--panel2);
        box-shadow: 0 0 0 1px var(--line-faint);
      }
      .pane2Body {
        position: relative;
        min-width: 0;
        min-height: 0;
        width: 100%;
        height: 100%;
      }
      .pane2View {
        position: absolute;
        inset: 0;
        min-width: 0;
        min-height: 0;
        display: flex;
        flex-direction: column;
      }
      .pane2View.isHidden {
        visibility: hidden;
        pointer-events: none;
        z-index: 0;
      }
      .pane2View:not(.isHidden) { z-index: 1; }
      .pane2View .cursorHost { flex: 1; min-height: 0; width: 100%; border: 0; background: var(--bg); }
      .webPreviewRoot { background: var(--bg); }
      .webChrome {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 6px 8px;
        border-bottom: 1px solid var(--line);
        background: var(--panel);
        flex: 0 0 auto;
      }
      .webChrome button {
        border: 1px solid var(--line);
        background: var(--bg);
        color: var(--text-strong);
        border-radius: var(--radius-sm);
        padding: 4px 8px;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
        font-family: var(--font-sans);
      }
      .webChrome button:hover { background: var(--panel2); color: var(--text-neon); }
      .webUrlForm {
        display: flex;
        flex: 1;
        min-width: 0;
        gap: 6px;
      }
      .webUrlForm input {
        flex: 1;
        min-width: 0;
        border: 1px solid var(--line);
        background: var(--bg);
        color: var(--text-strong);
        border-radius: var(--radius-sm);
        padding: 4px 8px;
        font-size: 12px;
        font-family: var(--font-mono, ui-monospace, monospace);
      }
      .webPresets {
        display: flex;
        gap: 4px;
        padding: 4px 8px 6px;
        border-bottom: 1px solid var(--line);
        background: var(--panel);
        flex: 0 0 auto;
      }
      .webPresets button {
        border: 1px solid var(--line);
        background: var(--bg);
        color: var(--muted);
        border-radius: var(--radius-sm);
        padding: 2px 8px;
        font-size: 10px;
        font-weight: 600;
        cursor: pointer;
        font-family: var(--font-sans);
      }
      .webPresets button:hover { color: var(--text-neon); }
      .webStage {
        flex: 1;
        min-height: 0;
        min-width: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        background: #050505;
      }
      .webFrame {
        width: 100%;
        height: 100%;
        border: 0;
        background: #fff;
      }
      .webFrame.isHidden, .webChromeView.isHidden { display: none; }
      .webChromeView {
        display: block;
        background: #111;
        cursor: default;
      }
      .webPreviewRoot:fullscreen,
      .webPreviewRoot.webFullscreenFallback {
        background: #000;
      }
      .webPreviewRoot.webFullscreenFallback {
        position: fixed;
        inset: 0;
        z-index: 120;
      }
      .webPreviewRoot:fullscreen .webPresets,
      .webPreviewRoot:fullscreen .webHint,
      .webPreviewRoot.webFullscreenFallback .webPresets,
      .webPreviewRoot.webFullscreenFallback .webHint {
        display: none;
      }
      .webHint {
        margin: 0;
        padding: 4px 8px 6px;
        font-size: 10px;
        color: var(--muted);
        background: var(--panel);
        border-bottom: 1px solid var(--line);
      }
      .pane1Body {
        position: relative;
        min-width: 0;
        min-height: 0;
        width: 100%;
        height: 100%;
      }
      .pane1View {
        position: absolute;
        inset: 0;
        min-width: 0;
        min-height: 0;
        display: flex;
        flex-direction: column;
      }
      .pane1View.isHidden {
        visibility: hidden;
        pointer-events: none;
        z-index: 0;
      }
      .pane1View:not(.isHidden) { z-index: 1; }
      .pane1View .term { flex: 1; min-height: 0; width: 100%; }
      #pane1Trace {
        flex: 1;
        min-height: 0;
        margin: 0;
        padding: 10px 12px;
        overflow: auto;
        background: var(--bg);
        color: var(--text-neon);
        font-family: var(--font-mono);
        font-size: 12px;
        line-height: 1.45;
        white-space: pre-wrap;
        word-break: break-word;
      }
      .docsRoot { padding: 0 10px 10px; gap: 8px; }
      #pane1Docs:fullscreen,
      #pane1Docs.docsFullscreenFallback {
        background: var(--bg);
        padding: 10px;
        gap: 8px;
      }
      #pane1Docs.docsFullscreenFallback {
        position: fixed;
        inset: 0;
        z-index: 120;
        visibility: visible;
        pointer-events: auto;
      }
      #pane1Docs:fullscreen .docsHint,
      #pane1Docs.docsFullscreenFallback .docsHint {
        display: none;
      }
      .docsToolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
        padding-top: 6px;
      }
      .docsSelect {
        flex: 1;
        min-width: 160px;
        max-width: 100%;
        background: var(--bg);
        border: 1px solid var(--line);
        color: var(--text);
        border-radius: var(--radius-sm);
        padding: 6px 8px;
        font-size: 12px;
      }
      .docsHint { margin: 0; font-size: 11px; flex-shrink: 0; }
      .docsBody {
        position: relative;
        flex: 1;
        min-height: 0;
        border: 1px solid var(--line);
        border-radius: var(--radius-sm);
        background: var(--bg);
        overflow: hidden;
      }
      .docsMdRendered {
        position: absolute;
        inset: 0;
        overflow: auto;
        padding: 14px 18px;
        font-size: 13px;
        line-height: 1.55;
        color: var(--text);
      }
      .docsMdRendered h1, .docsMdRendered h2, .docsMdRendered h3 { color: var(--text-neon); margin: 1.1em 0 0.45em; }
      .docsMdRendered h1 { font-size: 1.35rem; }
      .docsMdRendered pre, .docsMdRendered code {
        font-family: var(--font-mono);
        background: var(--panel2);
        border: 1px solid var(--line-faint);
        border-radius: 4px;
      }
      .docsMdRendered pre { padding: 10px; overflow: auto; font-size: 12px; }
      .docsMdRendered code { padding: 1px 4px; font-size: 12px; }
      .docsMdRendered pre code { border: 0; padding: 0; background: transparent; }
      .docsMdRendered a { color: var(--accent-hover); }
      .docsPdfViewer {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
        border: 0;
        background: var(--bg);
      }
      .docsMdRendered.isHidden,
      .docsPdfViewer.isHidden {
        display: none !important;
      }
      .procRoot {
        padding: 8px 10px 10px;
        gap: 8px;
      }
      .procToolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }
      .procInput {
        background: var(--bg);
        border: 1px solid var(--line);
        color: var(--text);
        border-radius: var(--radius-sm);
        padding: 6px 8px;
        font-size: 12px;
        min-width: 140px;
      }
      .procInput.procCommand { flex: 2; min-width: 220px; }
      .procInput.procMeta { flex: 1; }
      .procHint {
        margin: 0;
        font-size: 11px;
        color: var(--muted);
      }
      .procList {
        border: 1px solid var(--line);
        border-radius: var(--radius-sm);
        background: var(--bg);
        padding: 6px;
        overflow: auto;
        min-height: 90px;
        max-height: 240px;
      }
      .procCard {
        border: 1px solid var(--line-faint);
        border-radius: 6px;
        padding: 6px 8px;
        margin-bottom: 6px;
        background: rgba(0,0,0,0.5);
      }
      .procCard:last-child { margin-bottom: 0; }
      .procCard.selected { border-color: var(--accent); }
      .procTitle { font-size: 12px; color: var(--text-neon); }
      .procSub { font-size: 11px; color: var(--muted); margin-top: 2px; }
      .procLog {
        margin: 0;
        border: 1px solid var(--line);
        border-radius: var(--radius-sm);
        background: var(--bg);
        padding: 8px;
        min-height: 120px;
        max-height: 220px;
        overflow: auto;
        font-size: 11px;
        line-height: 1.45;
        font-family: var(--font-mono);
        white-space: pre-wrap;
      }
      .scriptsRoot {
        padding: 8px 10px 10px;
        gap: 8px;
      }
      .scriptsStep {
        min-height: 0;
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .scriptsStep.isHidden { display: none !important; }
      .scriptsLayout {
        display: flex;
        flex-direction: column;
        gap: 8px;
        min-height: 0;
        flex: 1;
      }
      .scriptsList {
        border: 1px solid var(--line);
        border-radius: var(--radius-sm);
        overflow: auto;
        min-height: 0;
        flex: 1;
        padding: 6px;
      }
      .scriptRow {
        display: block;
        width: 100%;
        text-align: left;
        background: rgba(0,0,0,0.5);
        color: inherit;
        font-family: inherit;
        border: 1px solid var(--line-faint);
        border-radius: 6px;
        padding: 10px 10px;
        margin-bottom: 6px;
        cursor: pointer;
      }
      .scriptRow:hover { border-color: var(--line); }
      .scriptRow.selected { border-color: var(--accent); }
      .scriptRowTitle { color: var(--text-neon); font-size: 13px; font-weight: 600; }
      .scriptRowMeta { color: var(--muted); font-size: 11px; margin-top: 3px; }
      .scriptRowBlurb { color: var(--text); font-size: 12px; margin-top: 6px; line-height: 1.4; }
      .scriptDetail {
        min-height: 0;
        overflow: auto;
        display: flex;
        flex-direction: column;
        gap: 8px;
        flex: 1;
      }
      .scriptDetailHead {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 10px;
      }
      .scriptKnobs {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .scriptKnob {
        border: 1px solid var(--line-faint);
        border-radius: 6px;
        padding: 8px 10px;
      }
      .scriptKnobHead { display: flex; justify-content: space-between; gap: 8px; font-size: 12px; }
      .scriptKnobSample { font-size: 11px; color: var(--text-neon); margin-top: 4px; font-family: var(--font-mono); }
      .scriptKnobOrigin { font-size: 10px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.04em; }
      .scriptKnobInput {
        margin-top: 6px;
        width: 100%;
      }
      .scriptRuns { display: flex; flex-direction: column; gap: 6px; }
      .scriptRunCard {
        border: 1px solid var(--line-faint);
        border-radius: 6px;
        padding: 6px 8px;
        font-size: 11px;
      }
      .scriptPreview {
        margin: 0;
        border: 1px solid var(--line);
        border-radius: var(--radius-sm);
        padding: 8px;
        font-family: var(--font-mono);
        font-size: 11px;
        white-space: pre-wrap;
        min-height: 42px;
      }
      .plansRoot { padding: 10px; gap: 10px; }
      .plansHero {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        gap: 10px;
        align-items: center;
        border: 1px solid var(--line);
        border-radius: var(--radius);
        background: var(--bg);
        padding: 10px;
      }
      .plansHeroTitle { color: var(--text-neon); font-size: 14px; font-weight: 700; }
      .plansHeroSub { color: var(--muted); font-size: 11px; margin-top: 2px; }
      .plansCreate { display: flex; flex-wrap: wrap; gap: 6px; justify-content: flex-end; align-items: center; }
      .plansCreate .procInput { min-width: 220px; }
      .planHintPill {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        border: 1px solid var(--line-faint);
        border-radius: 999px;
        padding: 3px 8px;
        background: rgba(0, 0, 0, 0.3);
        color: var(--muted);
      }
      .plansLayout { display: grid; grid-template-columns: 300px minmax(0, 1fr); gap: 10px; min-height: 0; flex: 1; }
      .plansSidebar {
        border: 1px solid var(--line);
        border-radius: var(--radius);
        background: var(--bg);
        min-height: 0;
        display: flex;
        flex-direction: column;
        overflow: hidden;
      }
      .plansSidebarHeader {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px;
        border-bottom: 1px solid var(--line-faint);
      }
      .plansSidebarTitle { color: var(--text-strong); font-size: 12px; font-weight: 700; }
      .plansList {
        border: 0;
        border-radius: 0;
        background: transparent;
        overflow: auto;
        min-height: 160px;
        max-height: none;
        padding: 8px;
        flex: 1;
      }
      .planItem {
        display: grid;
        gap: 5px;
        width: 100%;
        text-align: left;
        border: 1px solid var(--line-faint);
        background: rgba(0, 0, 0, 0.22);
        color: var(--text);
        padding: 9px;
        border-radius: var(--radius-sm);
        cursor: pointer;
        margin-bottom: 7px;
        transition: border-color 0.15s, background 0.15s, transform 0.15s;
      }
      .planItem:hover { border-color: var(--line); background: rgba(34,211,238,0.06); transform: translateY(-1px); }
      .planItem.active { border-color: var(--accent); background: rgba(34,211,238,0.11); box-shadow: inset 3px 0 0 var(--accent); }
      .planItemTitle { color: var(--text-neon); font-size: 12px; font-weight: 700; line-height: 1.35; }
      .planMeta { display: flex; flex-wrap: wrap; gap: 5px; align-items: center; font-size: 10px; color: var(--muted); }
      .planStatusPill, .planReadonlyPill {
        display: inline-flex;
        align-items: center;
        border: 1px solid var(--line-faint);
        border-radius: 999px;
        padding: 1px 7px;
        background: rgba(34, 211, 238, 0.06);
        color: var(--muted);
        font-size: 10px;
        line-height: 1.6;
        white-space: nowrap;
      }
      .planStatusPill { color: var(--text-strong); border-color: rgba(34, 211, 238, 0.22); }
      .planEditorHead {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        gap: 10px;
        align-items: start;
        margin-bottom: 8px;
      }
      .planTitleBlock { min-width: 0; }
      .planDetailTitle { color: var(--text-neon); font-size: 14px; font-weight: 700; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .planDetailMeta { color: var(--muted); font-size: 11px; margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .planActionBar { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 8px; }
      .planActionGroup {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        align-items: center;
        border: 1px solid var(--line-faint);
        border-radius: var(--radius-sm);
        padding: 6px;
        background: rgba(0, 0, 0, 0.18);
      }
      .planEditor {
        border: 1px solid var(--line);
        border-radius: var(--radius);
        background: var(--bg);
        padding: 10px;
        display: flex;
        flex-direction: column;
        min-height: 0;
        height: 100%;
      }
      .planMd {
        width: 100%;
        min-height: 220px;
        height: 42vh;
        resize: vertical;
        font-family: ui-monospace, Menlo, monospace;
      }
      .planBody { display: flex; flex: 1; min-height: 0; }
      .planPreview {
        border: 1px solid var(--line-faint);
        border-radius: 6px;
        padding: 12px;
        margin-top: 0;
        flex: 1;
        min-height: 0;
        overflow: auto;
        max-height: none;
        font-size: 12px;
        background: rgba(0, 0, 0, 0.24);
        line-height: 1.58;
      }
      .planPreview h1, .planPreview h2, .planPreview h3 { color: var(--text-neon); margin: 1em 0 0.45em; }
      .planPreview h1 { font-size: 1.25rem; }
      .planPreview h2 { font-size: 1.05rem; }
      .planPreview h3 { font-size: 0.95rem; }
      .planPreview ul { padding-left: 20px; }
      .planPreview li { margin: 0.2em 0; }
      .planPreview code {
        font-family: var(--font-mono);
        border: 1px solid var(--line-faint);
        border-radius: 4px;
        padding: 1px 4px;
        background: rgba(34, 211, 238, 0.06);
      }
      .planPreview a { color: var(--accent-hover); }
      .planPreview.isHidden { display: none; }
      .planGraphPane {
        border: 1px solid var(--line-faint);
        border-radius: 6px;
        padding: 10px;
        flex: 1;
        overflow: auto;
        min-height: 0;
        min-width: 0;
        background: var(--bg);
      }
      .planGraphPane.planGraphFullscreenFallback {
        position: fixed;
        inset: 14px;
        z-index: 95;
        background: rgba(0, 0, 0, 0.97);
        border-color: var(--line);
        box-shadow: 0 0 0 1px var(--line-faint);
      }
      .planMdPane {
        display: flex;
        flex-direction: column;
        flex: 1;
        min-height: 0;
        min-width: 0;
      }
      .planMdPane.isHidden { display: none; }
      .planMdPane.planMdFullscreenFallback {
        position: fixed;
        inset: 14px;
        z-index: 95;
        background: rgba(0, 0, 0, 0.97);
        border: 1px solid var(--line);
        border-radius: 6px;
        box-shadow: 0 0 0 1px var(--line-faint);
        padding: 8px;
      }
      .planMdControls {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 6px;
      }
      .planModalBackdrop {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.6);
        z-index: 200;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
      }
      .planModalBackdrop.isHidden { display: none; }
      .planModalDialog {
        background: rgba(10, 12, 16, 0.98);
        border: 1px solid var(--line);
        border-radius: 8px;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.6);
        max-width: 720px;
        width: 100%;
        max-height: 80vh;
        display: flex;
        flex-direction: column;
        min-height: 0;
      }
      .planModalHeader {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 10px 12px;
        border-bottom: 1px solid var(--line-faint);
      }
      .planModalHeader strong { color: var(--text); font-size: 13px; }
      .planModalBody {
        padding: 10px 12px;
        overflow: auto;
        font-size: 12px;
      }
      .planModalClose {
        background: transparent;
        border: 1px solid var(--line-faint);
        color: var(--text);
        border-radius: 4px;
        cursor: pointer;
        padding: 2px 8px;
        font-size: 12px;
      }
      .planModalClose:hover { border-color: var(--line); }
      .planGraphPane.isHidden { display: none; }
      .planGraphSvg {
        width: 100%;
        min-height: 100%;
      }
      .planGraphHint {
        font-size: 11px;
        color: var(--muted);
        margin-top: 4px;
      }
      .planGraphControls {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 6px;
      }
      .planGhPanel {
        margin-bottom: 8px;
        border: 1px solid var(--accent);
        border-radius: var(--radius-sm);
        padding: 8px;
        background: var(--bg);
        overflow: auto;
      }
      .planGhPanel.isHidden { display: none; }
      .planGhToolbar {
        margin-bottom: 8px;
        border: 1px solid var(--accent);
        border-radius: var(--radius-sm);
        padding: 6px;
        background: var(--accent);
        color: #000000;
      }
      .planGhTitle {
        color: #000000;
        font-weight: 800;
        letter-spacing: 0.02em;
      }
      .planGhToolbar .procInput {
        border-color: #000000;
        background: #000000;
        color: var(--accent-hover);
      }
      .planGhToolbar .procInput::placeholder { color: rgba(103, 232, 249, 0.72); }
      .planGhToolbar .reconnect {
        border-color: #000000;
        background: #000000;
        color: var(--accent);
      }
      .planGhToolbar .reconnect:hover {
        background: var(--panel2);
        color: var(--accent-hover);
      }
      .planGhToolbar .procHint {
        color: #000000;
        font-weight: 700;
      }
      #btnPlanGithubPanel.planGhOpen {
        border-color: var(--accent);
        background: var(--accent);
        color: #000000;
        font-weight: 800;
      }
      .planGithubTaskList { display: grid; gap: 6px; font-size: 12px; }
      .planGhRow {
        display: grid;
        grid-template-columns: auto auto minmax(180px, 1fr) 160px 220px minmax(120px, auto) auto;
        align-items: center;
        gap: 8px;
        padding: 7px;
        border: 1px solid var(--line-faint);
        border-radius: var(--radius-sm);
        background: rgba(0, 0, 0, 0.2);
        min-width: 760px;
      }
      .planGhDone { opacity: 0.8; width: 14px; text-align: center; }
      .planGhLabel { color: var(--text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .graphRoot {
        padding: 0 10px 10px;
        gap: 8px;
        display: flex;
        flex-direction: column;
        min-height: 0;
      }
      .graphRoot.graphOverlayOpen {
        position: fixed;
        inset: 16px;
        z-index: 90;
        padding: 12px;
        border: 1px solid var(--line);
        border-radius: var(--radius);
        background: rgba(0, 0, 0, 0.96);
        box-shadow: 0 0 0 1px var(--line-faint);
        animation: graphOverlayIn 180ms ease-out;
        backdrop-filter: blur(2px);
        display: grid;
        grid-template-rows: auto auto minmax(0, 1fr);
        overflow: hidden;
      }
      @keyframes graphOverlayIn {
        from { opacity: 0; transform: translateY(8px) scale(0.995); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      body.graphOverlayActive { overflow: hidden; }
      .graphToolbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        flex-shrink: 0;
        padding-top: 6px;
        position: sticky;
        top: 0;
        z-index: 2;
        background: rgba(0,0,0,0.9);
        backdrop-filter: blur(2px);
        border-radius: 8px;
        padding: 8px;
        min-height: 0;
      }
      .graphToolbar .reconnect {
        transition: transform 120ms ease, box-shadow 120ms ease, background 120ms ease, border-color 120ms ease;
      }
      .graphToolbar .reconnect:hover {
        transform: translateY(-1px);
        border-color: var(--accent);
        box-shadow: 0 6px 18px rgba(34, 211, 238, 0.18);
      }
      .graphToolbar .reconnect:active { transform: translateY(0); }
      .graphHint { margin: 0; font-size: 11px; flex-shrink: 0; }
      .graphPanel {
        border: 1px solid var(--line);
        border-radius: var(--radius-sm);
        background: var(--bg);
        padding: 10px;
        overflow: auto;
        min-height: 0;
      }
      .graphCanvasWrap {
        position: relative;
        border: 1px solid var(--line);
        border-radius: var(--radius-sm);
        background: var(--bg);
        min-height: 320px;
        height: 100%;
        overflow: hidden;
        cursor: grab;
        touch-action: none;
        box-shadow: none;
      }
      .graphCanvasWrap:active {
        cursor: grabbing;
      }
      .graphWorkArea {
        display: grid;
        grid-template-columns: minmax(0, 1.7fr) minmax(320px, 0.85fr);
        gap: 10px;
        align-items: start;
        min-height: 0;
        height: 100%;
        overflow: hidden;
      }
      @media (max-width: 1300px) {
        .graphWorkArea {
          grid-template-columns: 1fr;
          grid-template-rows: minmax(0, 1fr) auto;
          overflow: auto;
        }
      }
      .graphHoverCard {
        position: absolute;
        display: none;
        z-index: 5;
        max-width: 320px;
        pointer-events: none;
        border: 1px solid var(--line);
        background: rgba(0, 0, 0, 0.97);
        color: var(--text);
        border-radius: 8px;
        padding: 8px 10px;
        font-size: 11px;
        line-height: 1.4;
        box-shadow: 0 8px 24px rgba(0,0,0,0.35);
      }
      .graphNodeCard {
        transition: transform 120ms ease;
      }
      .graphNodeCard:hover {
        transform: translateY(-1px);
      }
      .graphNodeHotspot rect {
        cursor: pointer;
      }
      .graphCanvasSvg {
        display: block;
        min-width: 100%;
        min-height: 100%;
        transition: opacity 140ms ease, transform 140ms ease;
      }
      .graphCanvasSvg.isRefreshing {
        opacity: 0.68;
        transform: scale(0.997);
      }
      .graphLegend {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        font-size: 11px;
        color: var(--muted);
        margin-top: 2px;
        padding: 2px 2px 0;
      }
      .graphExplorerPanel {
        border: 1px solid var(--line);
        border-radius: var(--radius-sm);
        background: rgba(0, 0, 0, 0.92);
        backdrop-filter: none;
        padding: 10px;
        font-size: 12px;
        box-shadow: none;
        height: 100%;
        max-height: 100%;
        overflow-y: auto;
        transition: transform 180ms ease, opacity 180ms ease, border-color 180ms ease;
        transform: translateX(8px);
        opacity: 0.92;
        min-height: 0;
      }
      .graphExplorerPanel.open {
        transform: translateX(0);
        opacity: 1;
        border-color: rgba(34,211,238,0.45);
      }
      @media (max-width: 1300px) {
        .graphExplorerPanel {
          max-height: 40vh;
          height: auto;
        }
      }
      .graphExplorerTitle {
        font-size: 12px;
        color: var(--text-neon);
        margin: 0 0 6px 0;
      }
      .graphExplorerMuted {
        color: var(--muted);
        margin: 0 0 8px 0;
      }
      .graphFnList {
        list-style: none;
        padding: 0;
        margin: 0;
        display: grid;
        gap: 6px;
      }
      .graphFnBtn {
        width: 100%;
        text-align: left;
        border: 1px solid var(--line-faint);
        border-radius: 6px;
        background: var(--bg);
        color: var(--text);
        padding: 6px 8px;
        cursor: pointer;
        font-size: 12px;
        transition: transform 120ms ease, border-color 120ms ease, background 120ms ease;
      }
      .graphFnBtn:hover {
        border-color: var(--accent);
        transform: translateY(-1px);
      }
      .graphFnBtn.active {
        border-color: var(--accent);
        background: rgba(34, 211, 238, 0.12);
      }
      .graphExplorerActions {
        display: flex;
        gap: 8px;
        margin-top: 8px;
        flex-wrap: wrap;
      }
      .graphFilterInput {
        width: 100%;
        border: 1px solid rgba(34,211,238,0.3);
        border-radius: 8px;
        padding: 7px 10px;
        background: rgba(0, 0, 0, 0.82);
        color: var(--text);
        outline: none;
        margin-bottom: 8px;
      }
      .graphFilterInput:focus {
        border-color: var(--accent);
        box-shadow: 0 0 0 2px rgba(34,211,238,0.2);
      }
      .graphFnMetaRow {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
      }
      .graphFnName {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .graphTag {
        border: 1px solid rgba(34,211,238,0.28);
        border-radius: 999px;
        padding: 1px 7px;
        font-size: 10px;
        color: var(--text);
        background: rgba(0, 0, 0, 0.65);
      }
      .graphFnSub {
        margin-top: 4px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
      }
      .graphIndexTree {
        border: 1px solid rgba(34,211,238,0.18);
        border-radius: 8px;
        background: rgba(255,255,255,0.025);
        padding: 8px;
        margin-bottom: 8px;
        max-height: 34vh;
        overflow: auto;
      }
      .graphIndexTree details {
        margin-left: 12px;
      }
      .graphIndexTree > details {
        margin-left: 0;
      }
      .graphIndexTree summary {
        cursor: pointer;
        color: var(--text);
        padding: 3px 0;
        list-style-position: outside;
      }
      .graphIndexItem {
        display: inline-block;
        width: 100%;
        border: 0;
        background: transparent;
        color: var(--text);
        cursor: pointer;
        text-align: left;
        font: inherit;
        padding: 3px 4px;
        border-radius: 6px;
      }
      .graphIndexItem:hover,
      .graphIndexItem:focus {
        outline: none;
        background: rgba(34,211,238,0.1);
      }
      .graphIndexKind {
        color: var(--muted);
        font-size: 10px;
        margin-right: 4px;
      }
      .graphJumpBtn {
        border: 1px solid rgba(34,211,238,0.35);
        border-radius: 6px;
        background: rgba(0, 0, 0, 0.82);
        color: var(--text);
        font-size: 10px;
        padding: 2px 7px;
        cursor: pointer;
      }
      .graphJumpBtn:hover {
        border-color: rgba(34,211,238,0.7);
      }
      .graphBreadcrumb {
        display: inline-flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        font-size: 11px;
        color: var(--text);
        border: 1px solid rgba(34,211,238,0.25);
        border-radius: 999px;
        padding: 4px 9px;
        background: rgba(0, 0, 0, 0.55);
      }
      .graphNodeDimmed {
        opacity: 0.18;
        transition: opacity 160ms ease;
      }
      .graphNodeFocus > rect:first-child {
        filter: drop-shadow(0 0 6px rgba(34,211,238,0.75));
        stroke-width: 2.4 !important;
      }
      .graphEdgeFocus {
        stroke-opacity: 1 !important;
        stroke-width: 2.4 !important;
        filter: drop-shadow(0 0 4px rgba(34,211,238,0.55));
      }
      .graphNodeCard {
        cursor: pointer;
        transition: opacity 160ms ease, transform 120ms ease;
      }
      .graphEdgePath {
        transition: opacity 160ms ease, stroke-width 160ms ease;
      }
      .graphLegendItem {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        border: 1px solid var(--line-faint);
        border-radius: 99px;
        padding: 2px 8px;
        background: rgba(0, 0, 0, 0.95);
        transition: border-color 120ms ease, transform 120ms ease;
      }
      .graphLegendItem:hover {
        border-color: rgba(125, 211, 252, 0.45);
        transform: translateY(-1px);
      }
      .graphLegendSwatch {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        display: inline-block;
      }
      .graphRecapList {
        margin: 0;
        padding-left: 18px;
        font-size: 12px;
      }
      .graphRecapList li { margin: 4px 0; }
      .graphTextBlock { margin: 0; line-height: 1.55; color: var(--text); white-space: pre-wrap; font-size: 12px; }
      .graphFocusModal {
        position: fixed;
        inset: 0;
        z-index: 110;
        background: rgba(0, 0, 0, 0.78);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
      }
      .graphFocusModal.isHidden {
        display: none;
      }
      .graphFocusDialog {
        width: min(1100px, 94vw);
        height: min(760px, 88vh);
        display: grid;
        grid-template-rows: auto minmax(0, 1fr) auto;
        gap: 10px;
        border: 1px solid var(--line);
        border-radius: var(--radius);
        background: rgba(0, 0, 0, 0.97);
        padding: 12px;
        box-shadow: 0 18px 70px rgba(0,0,0,0.65);
      }
      .graphFocusHeader {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
      }
      .graphFocusTitle {
        margin: 0;
        color: var(--text-neon);
        font-size: 14px;
      }
      .graphFocusCanvasWrap {
        min-height: 0;
        border: 1px solid var(--line);
        border-radius: var(--radius-sm);
        overflow: hidden;
        background: var(--bg);
      }
      .graphFocusCanvas {
        display: block;
        width: 100%;
        height: 100%;
      }
      @media (max-width: 1200px) {
        .root { grid-template-columns: 1fr; grid-template-rows: 56% 44%; }
      }
    </style>
  </head>
  <body>
    <div class="workspace">
      <div class="toolbar">
        <div class="toolbarLeft">
          <a class="back" href="${token ? `/?token=${encodeURIComponent(token)}` : "/"}">Back</a>
          <span class="brand">Winnow Main Grid</span>
        </div>
        <div class="toolbarCenter">
          <span class="chip chipAgentCount" id="toolbarAgentCount" hidden></span>
        </div>
        <div class="toolbarRight">
          <span class="chip">1 ranger · live · trace · docs</span>
          <span class="chip">2 agent · web · shell · graph · plans · processes · scripts</span>
          <span class="chip">3 htop</span>
          <span class="chip">4 netwatch</span>
          <span class="chip">5 shell</span>
        </div>
      </div>
      <div class="root">
      <div id="gridLeft" class="left">
        <div id="pane1Wrap" class="pane">
          <div class="paneInner">
            <div class="paneHead">
              <span class="paneTitle">1 File Browser <span class="paneCmd">ranger</span></span>
              <div style="display:flex;align-items:center;gap:10px">
                <div class="paneTabs" role="tablist" aria-label="File browser, live file, agent trace, and docs">
                  <button type="button" class="paneTab paneTabActive" role="tab" aria-selected="true" data-pane1-tab="browser" id="pane1TabBrowser">Browser</button>
                  <button type="button" class="paneTab" role="tab" aria-selected="false" data-pane1-tab="live" id="pane1TabLive">Live</button>
                  <button type="button" class="paneTab" role="tab" aria-selected="false" data-pane1-tab="trace" id="pane1TabTrace">Trace <span id="pane1TraceCount" class="muted"></span></button>
                  <button type="button" class="paneTab" role="tab" aria-selected="false" data-pane1-tab="docs" id="pane1TabDocs">Docs</button>
                </div>
                <button type="button" class="reconnect" id="btnPane1Expand" aria-pressed="false" title="Hide panes 3, 4, and 5 and use their space (\u2318E)">Fullscreen</button>
                <button type="button" class="reconnect" id="reconnectPane1" data-pane="1" title="Reconnect (\u2318S)">Reconnect</button>
              </div>
            </div>
            <div class="pane1Body">
              <div id="pane1Browser" class="pane1View" aria-hidden="false">
                <div id="pane1" class="term"></div>
              </div>
              <div id="pane1Live" class="pane1View isHidden" aria-hidden="true">
                <div id="pane6" class="term"></div>
              </div>
              <div id="pane1TraceWrap" class="pane1View isHidden" aria-hidden="true">
                <pre id="pane1Trace">No active agent session.</pre>
              </div>
              <div id="pane1Docs" class="pane1View isHidden docsRoot" aria-hidden="true">
                <div class="docsToolbar">
                  <button type="button" class="reconnect" id="btnDocsReindex">Refresh index</button>
                  <select id="docsFileSelect" class="docsSelect" aria-label="Markdown and PDF files">
                    <option value="">(select file)</option>
                  </select>
                  <button type="button" class="reconnect" id="btnDocsFullscreen" aria-pressed="false" title="View the selected document full screen">Fullscreen</button>
                </div>
                <p id="docsHint" class="docsHint muted">Index is built under <code>.winnow/docs-index.json</code>. Use Refresh index after adding files.</p>
                <div class="docsBody">
                  <article id="docsMdRendered" class="docsMdRendered isHidden"></article>
                  <iframe id="docsPdfViewer" class="docsPdfViewer isHidden" title="PDF preview"></iframe>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div id="gridLeftBottom" class="leftBottom">
          <div class="leftBottomLeft">
            <div id="pane3Wrap" class="pane"><div class="paneInner"><div class="paneHead"><span class="paneTitle">3 Monitor <span class="paneCmd">htop</span></span><button class="reconnect" data-pane="3" title="Reconnect (\u2318S)">Reconnect</button></div><div id="pane3" class="term"></div></div></div>
            <div id="pane4Wrap" class="pane"><div class="paneInner"><div class="paneHead"><span class="paneTitle">4 Network <span class="paneCmd">netwatch</span></span><button class="reconnect" data-pane="4" title="Reconnect (\u2318S)">Reconnect</button></div><div id="pane4" class="term"></div></div></div>
          </div>
          <div id="pane5Wrap" class="pane"><div class="paneInner"><div class="paneHead"><span class="paneTitle">5 Terminal <span class="paneCmd">shell</span></span><button class="reconnect" data-pane="5" title="Reconnect (\u2318S)">Reconnect</button></div><div id="pane5" class="term"></div></div></div>
        </div>
      </div>
      <div id="pane2Wrap" class="pane">
        <div class="paneInner">
          <div class="paneHead">
            <span class="paneTitle">2 Companion <span class="paneCmd" id="pane2ModeChip">winnow-agent-ui</span></span>
            <div style="display:flex;align-items:center;gap:10px">
              <div class="paneTabs" role="tablist" aria-label="Agent UI, web preview, graph, plans, processes, and scripts">
                <button type="button" class="paneTab paneTabActive" role="tab" aria-selected="true" data-pane2-tab="workspace" id="pane2TabWorkspace">Agent</button>
                <button type="button" class="paneTab" role="tab" aria-selected="false" data-pane2-tab="web" id="pane2TabWeb">Web</button>
                <button type="button" class="paneTab" role="tab" aria-selected="false" data-pane2-tab="terminal" id="pane2TabTerminal">Shell</button>
                <button type="button" class="paneTab" role="tab" aria-selected="false" data-pane2-tab="graph" id="pane2TabGraph">Graph</button>
                <button type="button" class="paneTab" role="tab" aria-selected="false" data-pane2-tab="plans" id="pane2TabPlans">Plans</button>
                <button type="button" class="paneTab" role="tab" aria-selected="false" data-pane2-tab="processes" id="pane2TabProcesses">Processes</button>
                <button type="button" class="paneTab" role="tab" aria-selected="false" data-pane2-tab="scripts" id="pane2TabScripts">Scripts</button>
              </div>
              <button type="button" class="reconnect" id="reconnectPane2" data-pane="2" title="Reconnect (\u2318S)" hidden>Reconnect</button>
            </div>
          </div>
          <div class="pane2Body">
            <div id="pane2Workspace" class="pane2View" aria-hidden="false">
              <iframe
                class="cursorHost"
                title="Winnow Agent workspace"
                src="${token ? `/agent?token=${encodeURIComponent(token)}&embed=1` : "/agent?embed=1"}"
              ></iframe>
            </div>
            <div id="pane2Web" class="pane2View isHidden webPreviewRoot" aria-hidden="true">
              <div class="webChrome">
                <button type="button" id="webBack" title="Back">Back</button>
                <button type="button" id="webForward" title="Forward">Forward</button>
                <button type="button" id="webReload" title="Reload">Reload</button>
                <button type="button" id="webFullscreen" title="Fullscreen the webpage viewer">Fullscreen</button>
                <form id="webUrlForm" class="webUrlForm">
                  <input id="webUrl" type="text" spellcheck="false" aria-label="Address" placeholder="http://localhost:3001" value="http://localhost:3001" />
                  <button type="submit" id="webGo">Go</button>
                </form>
              </div>
              <div class="webPresets">
                <button type="button" data-web-port="8081">:8081</button>
                <button type="button" data-web-port="3001">:3001</button>
                <button type="button" data-web-port="3000">:3000</button>
                <button type="button" data-web-port="5173">:5173</button>
                <button type="button" data-web-port="8080">:8080</button>
                <button type="button" data-web-port="4200">:4200</button>
              </div>
              <p class="webHint" id="webHint">Host Chromium renders localhost on this machine (Cursor-style). Falls back to HTTP proxy if Chrome is missing.</p>
              <div id="webStage" class="webStage">
                <canvas id="webChromeView" class="webChromeView isHidden" tabindex="0" aria-label="Host Chromium preview"></canvas>
                <iframe id="webFrame" class="webFrame" title="Host web preview"></iframe>
              </div>
            </div>
            <div id="pane2TerminalWrap" class="pane2View isHidden" aria-hidden="true" title="⌘D split side by side · ⌘⇧D split above and below · ⌘[ previous split · ⌘] next split">
              <div id="pane2termRoot" class="pane2TermRoot"></div>
            </div>
            <div id="pane2Graph" class="pane2View isHidden graphRoot" aria-hidden="true">
              <div class="graphToolbar">
                <button type="button" class="reconnect" id="btnGraphRebuild">Rebuild & Re-evaluate</button>
                <button type="button" class="reconnect" id="btnGraphReconcile">Manual Reconcile</button>
                <button type="button" class="reconnect" id="btnGraphApplyCorrection">Apply Correction</button>
                <button type="button" class="reconnect" id="btnGraphViewTechnical">Technical View</button>
                <button type="button" class="reconnect" id="btnGraphViewBusiness">Business Logic View</button>
                <button type="button" class="reconnect" id="btnGraphViewBusinessGoal">Business Goal Layer</button>
                <button type="button" class="reconnect" id="btnGraphFitView">Fit View</button>
                <button type="button" class="reconnect" id="btnGraphClearFocus" disabled>Clear Focus</button>
                <button type="button" class="reconnect" id="btnGraphOverlayClose">Close Graph</button>
              </div>
              <p id="graphHint" class="graphHint muted">Graph overlay provides a high-level project map plus a heuristic lookup index for targeted concept/file navigation.</p>
              <div class="graphWorkArea">
                <div>
                  <div class="graphCanvasWrap">
                    <svg id="graphCanvas" class="graphCanvasSvg" viewBox="0 0 1200 600" role="img" aria-label="Project graph"></svg>
                    <div id="graphHoverCard" class="graphHoverCard"></div>
                  </div>
                  <div id="graphLegend" class="graphLegend"></div>
                </div>
                <div id="graphExplorerPanel" class="graphExplorerPanel">
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <h4 class="graphExplorerTitle" style="margin:0;">Technical explorer</h4>
                    <div style="display:flex; gap:6px;">
                      <button type="button" class="reconnect" id="btnGraphLocalDeps" disabled>Show local dependencies</button>
                    <button type="button" class="reconnect" id="btnGraphExternalDeps" disabled>Show external dependencies</button>
                      <button type="button" class="graphJumpBtn" id="btnGraphBack" style="display:none;">Back</button>
                      <button type="button" class="graphJumpBtn" id="btnGraphFocusReset" disabled>Reset</button>
                      <button type="button" class="graphJumpBtn" id="btnGraphExit">Exit</button>
                    </div>
                  </div>
                  <p id="graphExplorerHint" class="graphExplorerMuted">Click a file node in Technical View to list functions.</p>
                  <div id="graphIndexTree" class="graphIndexTree"><p class="graphExplorerMuted">Technical index loads with the graph.</p></div>
                  <div id="graphSelectedFile" class="graphBreadcrumb" style="display:none"></div>
                  <input id="graphFunctionFilter" class="graphFilterInput" type="text" placeholder="Filter functions..." />
                  <ul id="graphFunctionList" class="graphFnList"></ul>
                </div>
              </div>
              <div id="graphFocusModal" class="graphFocusModal isHidden" role="dialog" aria-modal="true" aria-labelledby="graphFocusTitle">
                <div class="graphFocusDialog">
                  <div class="graphFocusHeader">
                    <h4 id="graphFocusTitle" class="graphFocusTitle">Focused connections</h4>
                    <button type="button" class="graphJumpBtn" id="btnGraphFocusModalClose">Close</button>
                  </div>
                  <div class="graphFocusCanvasWrap">
                    <svg id="graphFocusModalCanvas" class="graphFocusCanvas" viewBox="0 0 900 520" role="img" aria-label="Focused graph connections"></svg>
                  </div>
                  <p id="graphFocusModalHint" class="graphExplorerMuted">Double-click a file or symbol to isolate its immediate connections.</p>
                </div>
              </div>
            </div>
            <div id="pane2Processes" class="pane2View isHidden procRoot" aria-hidden="true">
              <div class="procToolbar">
                <input id="procCommandInput" class="procInput procCommand" placeholder="npm run dev" />
                <input id="procLabelInput" class="procInput procMeta" placeholder="Label (optional)" />
                <input id="procTagsInput" class="procInput procMeta" placeholder="Tags (comma-separated)" />
                <button type="button" class="reconnect" id="btnProcStart">Start</button>
                <button type="button" class="reconnect" id="btnProcRefresh">Refresh</button>
              </div>
              <div class="procToolbar">
                <input id="procFilterInput" class="procInput procMeta" placeholder="Filter by name/command/tag..." />
                <select id="procStatusFilter" class="procInput procMeta">
                  <option value="all">all status</option>
                  <option value="running">running</option>
                  <option value="done">done</option>
                  <option value="error">error</option>
                  <option value="stopped">stopped</option>
                </select>
              </div>
              <p id="procHint" class="procHint">Project-scoped managed process list. Start relevant dev commands here.</p>
              <div id="procList" class="procList">Loading…</div>
              <div class="procHint">Selected process output (tail):</div>
              <pre id="procLogPreview" class="procLog">Select a process to inspect logs.</pre>
            </div>
            <div id="pane2Scripts" class="pane2View isHidden scriptsRoot" aria-hidden="true">
              <div id="scriptsStepList" class="scriptsStep" data-scripts-step="list">
                <div class="procToolbar">
                  <button type="button" class="reconnect" id="btnScriptsScan">Scan</button>
                  <button type="button" class="reconnect" id="btnScriptsRefresh">Refresh</button>
                  <input id="scriptsFilter" class="procInput procCommand" placeholder="Filter scripts…" />
                </div>
                <p id="scriptsHint" class="procHint">Pick a script. Next page is knobs, intent, and run controls.</p>
                <div id="scriptsList" class="scriptsList">Scan the repo to index scripts.</div>
              </div>
              <div id="scriptsStepDetail" class="scriptsStep isHidden" data-scripts-step="detail" aria-hidden="true">
                <div class="procToolbar">
                  <button type="button" class="reconnect" id="btnScriptsBack">Back to scripts</button>
                  <button type="button" class="reconnect" id="btnScriptsInspect">Refresh knobs</button>
                  <button type="button" class="reconnect" id="btnScriptsPropose">Propose</button>
                  <button type="button" class="reconnect" id="btnScriptsRun">Run</button>
                  <button type="button" class="reconnect" id="btnScriptsStop">Stop</button>
                </div>
                <p id="scriptsDetailHint" class="procHint">Adjust knobs, describe the run, then Propose and confirm.</p>
                <div class="scriptDetail">
                  <div class="scriptDetailHead">
                    <div>
                      <div id="scriptDetailTitle" class="scriptRowTitle">Select a script</div>
                      <div id="scriptDetailBlurb" class="scriptRowMeta">Knobs and run history appear here.</div>
                    </div>
                  </div>
                  <div class="small muted">Sample command</div>
                  <pre id="scriptSampleCommand" class="scriptPreview">Scan to generate a sample usage.</pre>
                  <div id="scriptLinkedYaml" class="scriptRowMeta">No linked YAML configs.</div>
                  <div class="small muted">Adjustable parameters</div>
                  <div id="scriptKnobs" class="scriptKnobs"><div class="scriptRowMeta">No script selected.</div></div>
                  <textarea id="scriptIntent" class="procInput" placeholder="High-level intent: smaller batch, same seed, longer run…" style="min-height:64px;width:100%;resize:vertical"></textarea>
                  <div class="small muted">Command preview (confirm before run)</div>
                  <pre id="scriptPreview" class="scriptPreview">Propose a command first.</pre>
                  <div class="small muted">Latest insight</div>
                  <div id="scriptInsight" class="scriptRunCard">No runs yet.</div>
                  <div class="small muted">History</div>
                  <div id="scriptRuns" class="scriptRuns"></div>
                </div>
              </div>
            </div>
            <div id="pane2Plans" class="pane2View isHidden plansRoot" aria-hidden="true">
              <div class="plansHero">
                <div>
                  <div class="plansHeroTitle">Planning Workspace</div>
                  <div class="plansHeroSub">Scope agent sessions, review rendered markdown, inspect graph structure, and sync selected tasks.</div>
                  <span id="planHint" class="planHintPill">Plans persist as <code>.winnow/plans/*.md</code> and sqlite metadata.</span>
                </div>
                <div class="plansCreate">
                  <input id="planTitleInput" class="procInput procCommand" placeholder="New plan title..." />
                  <button type="button" class="reconnect" id="btnPlanCreate">Create plan</button>
                  <button type="button" class="reconnect" id="btnPlanRefresh">Refresh</button>
                </div>
              </div>
              <div class="plansLayout">
                <div class="plansSidebar">
                  <div class="plansSidebarHeader">
                    <span class="plansSidebarTitle">Plans</span>
                    <span class="planReadonlyPill">agent-managed</span>
                  </div>
                  <div id="plansList" class="plansList">Loading plans…</div>
                </div>
                <div class="planEditor">
                  <div class="planEditorHead">
                    <div class="planTitleBlock">
                      <div id="planDetailTitle" class="planDetailTitle">Select a plan</div>
                      <div id="planDetailMeta" class="planDetailMeta">Choose a plan from the list to load its markdown and graph.</div>
                    </div>
                    <span class="planReadonlyPill" title="Plans are agent-managed; update by talking in Agent tab with the selected plan scope.">read-only preview</span>
                  </div>
                  <div class="planActionBar">
                    <div class="planActionGroup">
                      <input id="planTitleEdit" class="procInput procMeta" placeholder="Plan title" />
                      <input id="planStatusEdit" class="procInput procMeta" placeholder="Status" readonly />
                      <button type="button" class="reconnect" id="btnPlanRename">Rename</button>
                      <button type="button" class="reconnect" id="btnPlanOpenAgent">Open in Agent</button>
                    </div>
                    <div class="planActionGroup">
                      <button type="button" class="reconnect" id="btnPlanNormalize">Normalize</button>
                      <button type="button" class="reconnect" id="btnPlanReconcile" title="Reconcile rendered plan structure against agent updates and stored mappings">Reconcile</button>
                      <span id="planStructureBadge" class="planStatusPill">structure: unknown</span>
                    </div>
                    <div class="planActionGroup">
                      <button type="button" class="reconnect" id="btnPlanGraphView">Graph view</button>
                      <button type="button" class="reconnect" id="btnPlanGraphRebuild">Rebuild graph</button>
                      <button type="button" class="reconnect" id="btnPlanGithubPanel">GitHub mapping</button>
                    </div>
                  </div>
                  <div id="planGithubPanel" class="planGhPanel isHidden">
                    <div class="procToolbar planGhToolbar">
                      <strong class="planGhTitle">GitHub issue mapping</strong>
                      <input id="planGithubRepo" class="procInput procMeta" placeholder="owner/repo (optional, defaults to current)" style="min-width:240px;" />
                      <button type="button" class="reconnect" id="btnPlanGithubSyncSelected">Sync selected</button>
                      <button type="button" class="reconnect" id="btnPlanGithubDryRun">Dry run</button>
                      <button type="button" class="reconnect planGhClose" id="btnPlanGithubClose">Close</button>
                      <span id="planGithubStatus" class="procHint"></span>
                    </div>
                    <div id="planGithubTaskList" class="muted planGithubTaskList">Load a plan to see its tasks.</div>
                  </div>
                  <div id="planReconcileModal" class="planModalBackdrop isHidden" role="dialog" aria-modal="true" aria-labelledby="planReconcileModalTitle">
                    <div class="planModalDialog">
                      <div class="planModalHeader">
                        <strong id="planReconcileModalTitle">Reconcile result</strong>
                        <button type="button" class="planModalClose" id="btnPlanReconcileClose" aria-label="Close">Close ✕</button>
                      </div>
                      <div class="planModalBody" id="planReconcilePanel"></div>
                    </div>
                  </div>
                  <div id="planBody" class="planBody">
                    <div id="planMdPane" class="planMdPane">
                      <div class="planMdControls">
                        <button type="button" class="reconnect" id="btnPlanMdFullscreen">Fullscreen</button>
                      </div>
                      <div id="planPreview" class="planPreview muted">Preview will appear here.</div>
                    </div>
                    <div id="planGraphPane" class="planGraphPane isHidden">
                      <div class="planGraphControls">
                        <button type="button" class="reconnect" id="btnPlanGraphZoomIn">Zoom +</button>
                        <button type="button" class="reconnect" id="btnPlanGraphZoomOut">Zoom -</button>
                        <button type="button" class="reconnect" id="btnPlanGraphLeft">◀</button>
                        <button type="button" class="reconnect" id="btnPlanGraphRight">▶</button>
                        <button type="button" class="reconnect" id="btnPlanGraphUp">▲</button>
                        <button type="button" class="reconnect" id="btnPlanGraphDown">▼</button>
                        <button type="button" class="reconnect" id="btnPlanGraphReset">Reset view</button>
                        <button type="button" class="reconnect" id="btnPlanGraphFullscreen">Fullscreen</button>
                        <button type="button" class="reconnect" id="btnPlanGraphMode" title="Toggle Timeline / Tree layout">Mode: Timeline</button>
                      </div>
                      <svg id="planGraphSvg" class="planGraphSvg" viewBox="0 0 920 640" role="img" aria-label="Plan graph"></svg>
                      <div class="planGraphHint" id="planGraphHint">Timeline view (ordered top-to-bottom) with branch lanes and latest-worked highlight.</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    </div>
    <script src="https://cdn.jsdelivr.net/npm/marked@12.0.2/marked.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/dompurify@3.1.7/dist/purify.min.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/d3@7/dist/d3.min.js"></script>
    <script src="https://unpkg.com/@xterm/xterm/lib/xterm.js"></script>
    <script src="https://unpkg.com/@xterm/addon-fit/lib/addon-fit.js"></script>
    <script>
      const AUTH_TOKEN = ${JSON.stringify(token ?? "")};
      let graphViewMode = "technical";
      let pane2Mode = "workspace";
      let pane1Mode = "browser";
      let pane1TraceSessionId = "";
      let pane1TracePinnedId = "";
      let pane1RunningCount = 0;
      let pane1TraceSource = null;
      let pane1TraceTimer = null;
      let pane1TraceLines = [];
      let pane1TraceSeen = new Set();
      let pane1Expanded = (function(){
        try { return localStorage.getItem("winnow.pane1Expanded") === "1"; } catch { return false; }
      })();
      let graphOverlayOpen = false;
      let graphSimulation = null;
      let processRefreshTimer = null;
      let plansRefreshTimer = null;
      let scriptsRefreshTimer = null;
      let selectedManagedProcessId = null;
      let cachedManagedProcesses = [];
      let selectedScriptId = "";
      let scriptsStep = "list";
      let cachedScripts = [];
      let scriptProposal = null;
      let activeScriptRunId = null;
      let selectedPlanId = "";
      let cachedPlans = [];
      let planGraphVisible = true;
      let selectedPlanMarkdown = "";
      let selectedPlanUpdatedAt = "";
      let planGraphViewBox = { x: 0, y: 0, w: 980, h: 720, baseW: 980, baseH: 720 };
      let planGraphFullscreenFallback = false;
      let planMdFullscreenFallback = false;
      let webFullscreenFallback = false;
      let docsFullscreenFallback = false;
      let planGraphMode = (function(){
        try { return localStorage.getItem("winnow.planGraphMode") || "timeline"; } catch { return "timeline"; }
      })();
      let graphNodeCache = { nodes: [], edges: [] };
      let graphExpandedNodeIds = new Set();
      let graphSummaryTotals = { nodes: 0, edges: 0 };
      let graphViewBox = { x: 0, y: 0, w: 1200, h: 600, baseW: 1200, baseH: 600 };
      let graphDrag = { active: false, startX: 0, startY: 0, initX: 0, initY: 0 };
      let graphFocusState = {
        fileNodeId: null,
        fileNodeName: "",
        fileNodePath: "",
        functionNodeId: null,
        localDeps: false,
        externalSeedIds: [],
        functions: [],
        displayNodes: [],
        displayEdges: [],
      };
      const panes = ["1","3","4","5","6"];
      const paneState = new Map();
      const PANE2_ID = "2";
      let pane2Tree = { type: "leaf", id: "2" };
      let pane2ActiveId = "2";
      let pane2SplitSeq = 0;
      let paneCycleArmed = false;
      let paneCycleTarget = { kind: "grid", id: "1" };
      const PLAN_SELECTION_KEY = "winnow-active-plan-id";
${clientApiJavaScript()}
      function wsPath(paneId){
        const protocol = location.protocol === "https:" ? "wss:" : "ws:";
        return withToken(protocol + "//" + location.host + "/ws/main/" + paneId);
      }
      const WEB_URL_KEY = "winnow.webPreviewUrl";
      let webPreviewLoaded = false;
      function stripWinnowTokenSearch(search){
        if(!AUTH_TOKEN || !search){ return search || ""; }
        const raw = String(search);
        const trimmed = raw.charAt(0) === "?" ? raw.slice(1) : raw;
        const params = new URLSearchParams(trimmed);
        if(params.get("token") === AUTH_TOKEN){ params.delete("token"); }
        const next = params.toString();
        return next ? "?" + next : "";
      }
      function parseBrowseAddress(raw){
        const trimmed = String(raw || "").trim();
        if(!trimmed){ return { ok: false, error: "enter a URL" }; }
        try {
          const parsed = new URL(trimmed.includes("://") ? trimmed : "http://" + trimmed);
          const host = parsed.hostname.toLowerCase();
          if(parsed.protocol !== "http:" && parsed.protocol !== "https:"){
            return { ok: false, error: "only http(s) URLs are allowed" };
          }
          if(host !== "127.0.0.1" && host !== "localhost" && host !== "[::1]" && host !== "::1" && host !== "0.0.0.0"){
            return { ok: false, error: "preview is limited to localhost on this machine" };
          }
          const port = parsed.port ? Number(parsed.port) : (parsed.protocol === "https:" ? 443 : 80);
          const search = stripWinnowTokenSearch(parsed.search);
          const href = parsed.origin + parsed.pathname + search + parsed.hash;
          return { ok: true, href: href, port: port, path: (parsed.pathname || "/") + search };
        } catch {
          return { ok: false, error: "invalid URL" };
        }
      }
      function previewIframeSrc(href){
        const parsed = parseBrowseAddress(href);
        if(!parsed.ok){ return "about:blank"; }
        const rest = parsed.path === "/" ? "/" : parsed.path;
        return "/__preview/" + parsed.port + rest;
      }
      function setWebHint(text){
        const hint = document.getElementById("webHint");
        if(hint){ hint.textContent = text; }
      }
      function chromePreviewWsUrl(){
        const protocol = location.protocol === "https:" ? "wss:" : "ws:";
        return withToken(protocol + "//" + location.host + "/ws/preview/chrome");
      }
      let chromePreviewSocket = null;
      let chromePreviewReady = false;
      let chromePreviewPendingUrl = "";
      function setWebSurface(mode){
        const frame = document.getElementById("webFrame");
        const canvas = document.getElementById("webChromeView");
        if(frame){ frame.classList.toggle("isHidden", mode === "chrome"); }
        if(canvas){ canvas.classList.toggle("isHidden", mode !== "chrome"); }
        fitWebCanvas();
      }
      function isWebFullscreen(){
        const pane = document.getElementById("pane2Web");
        return (document.fullscreenElement === pane) || webFullscreenFallback;
      }
      function webStageSize(){
        const stage = document.getElementById("webStage");
        if(!stage){ return { width: 1280, height: 800 }; }
        return {
          width: Math.max(320, Math.round(stage.clientWidth) || 1280),
          height: Math.max(240, Math.round(stage.clientHeight) || 800)
        };
      }
      function fitWebCanvas(){
        const stage = document.getElementById("webStage");
        const canvas = document.getElementById("webChromeView");
        if(!stage || !canvas || canvas.classList.contains("isHidden")){ return; }
        const sw = Math.max(1, stage.clientWidth);
        const sh = Math.max(1, stage.clientHeight);
        const iw = Math.max(1, canvas.width);
        const ih = Math.max(1, canvas.height);
        const scale = Math.min(sw / iw, sh / ih);
        canvas.style.width = Math.max(1, Math.round(iw * scale)) + "px";
        canvas.style.height = Math.max(1, Math.round(ih * scale)) + "px";
      }
      function syncWebChromeViewport(){
        if(!chromePreviewReady){ return; }
        const size = webStageSize();
        sendChrome({ type: "resize", width: size.width, height: size.height });
        fitWebCanvas();
      }
      function updateWebFullscreenButton(){
        const btn = document.getElementById("webFullscreen");
        if(!btn){ return; }
        const active = isWebFullscreen();
        btn.textContent = active ? "Exit fullscreen" : "Fullscreen";
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      }
      async function toggleWebFullscreen(){
        const pane = document.getElementById("pane2Web");
        if(!pane){ return; }
        const after = function(){
          updateWebFullscreenButton();
          requestAnimationFrame(function(){ syncWebChromeViewport(); });
        };
        try {
          if(document.fullscreenElement === pane){
            await document.exitFullscreen();
            after();
            return;
          }
          if(typeof pane.requestFullscreen === "function" && !document.fullscreenElement){
            await pane.requestFullscreen();
            after();
            return;
          }
        } catch (_err) {}
        webFullscreenFallback = !webFullscreenFallback;
        pane.classList.toggle("webFullscreenFallback", webFullscreenFallback);
        after();
      }
      function sendChrome(payload){
        if(chromePreviewSocket && chromePreviewSocket.readyState === 1){
          chromePreviewSocket.send(JSON.stringify(payload));
          return true;
        }
        return false;
      }
      function connectChromePreview(){
        if(chromePreviewSocket && (chromePreviewSocket.readyState === 0 || chromePreviewSocket.readyState === 1)){ return; }
        const ws = new WebSocket(chromePreviewWsUrl());
        chromePreviewSocket = ws;
        ws.addEventListener("message", function(event){
          let msg = null;
          try { msg = JSON.parse(event.data); } catch { return; }
          if(msg.type === "ready"){
            chromePreviewReady = true;
            setWebSurface("chrome");
            const size = webStageSize();
            const input = document.getElementById("webUrl");
            const href = chromePreviewPendingUrl || (input && input.value) || "http://localhost:3001";
            sendChrome({ type: "open", url: href, width: size.width, height: size.height });
            setWebHint("Host Chromium on this machine (Cursor-style). Remote tabs see pixels, not a website iframe.");
            return;
          }
          if(msg.type === "frame" && msg.data){
            const canvas = document.getElementById("webChromeView");
            if(!canvas){ return; }
            const ctx = canvas.getContext("2d");
            if(!ctx){ return; }
            const img = new Image();
            img.onload = function(){
              if(canvas.width !== img.width || canvas.height !== img.height){
                canvas.width = img.width;
                canvas.height = img.height;
              }
              ctx.drawImage(img, 0, 0);
              fitWebCanvas();
            };
            img.src = "data:image/jpeg;base64," + msg.data;
            return;
          }
          if(msg.type === "error"){
            chromePreviewReady = false;
            setWebSurface("iframe");
            const input = document.getElementById("webUrl");
            const frame = document.getElementById("webFrame");
            const parsed = parseBrowseAddress((input && input.value) || chromePreviewPendingUrl);
            if(parsed.ok && frame){ frame.src = previewIframeSrc(parsed.href); }
            setWebHint("Chromium unavailable (" + (msg.error || "error") + "); using HTTP proxy.");
          }
        });
        ws.addEventListener("close", function(){
          chromePreviewReady = false;
          chromePreviewSocket = null;
        });
      }
      function navigateWebPreview(raw, persist){
        const input = document.getElementById("webUrl");
        const frame = document.getElementById("webFrame");
        const parsed = parseBrowseAddress(raw);
        if(!parsed.ok){
          setWebHint(parsed.error);
          return;
        }
        if(input){ input.value = parsed.href; }
        if(persist){
          try { localStorage.setItem(WEB_URL_KEY, parsed.href); } catch {}
        }
        chromePreviewPendingUrl = parsed.href;
        apiJson("/api/preview/chrome").then(function(data){
          if(data && data.available){
            setWebSurface("chrome");
            connectChromePreview();
            const size = webStageSize();
            if(sendChrome({ type: "open", url: parsed.href, width: size.width, height: size.height })){
              setWebHint("Host Chromium rendering localhost:" + parsed.port + ".");
            } else {
              setWebHint("Starting host Chromium…");
            }
            return;
          }
          setWebSurface("iframe");
          if(frame){ frame.src = previewIframeSrc(parsed.href); }
          setWebHint("Proxying localhost:" + parsed.port + " through this Winnow (same-origin).");
          apiJson("/api/preview/probe?port=" + encodeURIComponent(String(parsed.port))).then(function(probe){
            if(!probe || probe.listening){ return; }
            const attempts = probe.attempts || [];
            const detail = attempts.map(function(a){ return a.label + (a.ok ? " ok" : " " + (a.error || "fail")); }).join("; ");
            setWebHint("Nothing is listening on port " + parsed.port + " on this machine. " + detail);
          }).catch(function(){});
        }).catch(function(){
          setWebSurface("iframe");
          if(frame){ frame.src = previewIframeSrc(parsed.href); }
        });
      }
      function ensureWebPreviewLoaded(){
        if(webPreviewLoaded){ return; }
        webPreviewLoaded = true;
        let saved = "http://localhost:3001";
        try {
          saved = localStorage.getItem(WEB_URL_KEY) || saved;
        } catch {}
        const input = document.getElementById("webUrl");
        if(input && !input.value){ input.value = saved; }
        navigateWebPreview((input && input.value) || saved, false);
      }
      function openPane(paneId){
        const mount = document.getElementById("pane" + paneId);
        if(!mount){ return; }
        mount.innerHTML = "";
        const term = new Terminal({
          cursorBlink:true,
          fontSize:12,
          theme:{background:"#000000",foreground:"#67e8f9",cursor:"#22d3ee", selectionBackground: "rgba(34, 211, 238, 0.28)"}
        });
        const fit = new FitAddon.FitAddon();
        term.loadAddon(fit);
        term.open(mount);
        fit.fit();
        const ws = new WebSocket(wsPath(paneId));
        paneState.set(paneId,{term,fit,ws});
        ws.addEventListener("open",()=>{ ws.send(JSON.stringify({type:"resize",cols:term.cols,rows:term.rows})); });
        ws.addEventListener("message",(event)=>{ if(typeof event.data==="string"){ term.write(event.data); }});
        ws.addEventListener("close",()=>{ term.write("\\r\\n\\x1b[33m[connection closed]\\x1b[0m\\r\\n"); });
        ws.addEventListener("error",()=>{ term.write("\\r\\n\\x1b[31m[connection error]\\x1b[0m\\r\\n"); });
        term.onData((data)=>{ if(ws.readyState===WebSocket.OPEN){ ws.send(JSON.stringify({type:"input",data})); }});
      }
      function pane2StateKey(leafId){
        return leafId === "2" ? PANE2_ID : ("2s:" + leafId);
      }
      function pane2SocketId(leafId){
        return leafId === "2" ? PANE2_ID : ("2s/" + leafId);
      }
      function countPane2Leaves(node){
        if(!node){ return 0; }
        if(node.type === "leaf"){ return 1; }
        let total = 0;
        for(let i = 0; i < node.children.length; i++){ total += countPane2Leaves(node.children[i]); }
        return total;
      }
      function firstPane2Leaf(node){
        if(!node){ return null; }
        if(node.type === "leaf"){ return node; }
        for(let i = 0; i < node.children.length; i++){
          const found = firstPane2Leaf(node.children[i]);
          if(found){ return found; }
        }
        return null;
      }
      function findPane2Leaf(node, id, parent){
        if(!node){ return null; }
        if(node.type === "leaf"){
          return node.id === id ? { node: node, parent: parent } : null;
        }
        for(let i = 0; i < node.children.length; i++){
          const found = findPane2Leaf(node.children[i], id, node);
          if(found){ return found; }
        }
        return null;
      }
      function focusPane2Leaf(leafId){
        pane2ActiveId = leafId;
        document.querySelectorAll("#pane2termRoot .termLeaf").forEach(function(el){
          el.classList.toggle("isActive", el.id === "pane2leaf-" + leafId);
        });
        const cur = paneState.get(pane2StateKey(leafId));
        if(cur && cur.term){ cur.term.focus(); }
      }
      function focusPane2ShellBy(step){
        const ids = [];
        (function walk(node){
          if(!node){ return; }
          if(node.type === "leaf"){
            ids.push(node.id);
            return;
          }
          if(node.type === "split" && node.children){
            for(let i = 0; i < node.children.length; i++){ walk(node.children[i]); }
          }
        })(pane2Tree);
        if(ids.length < 2){ return; }
        let index = ids.indexOf(pane2ActiveId);
        if(index < 0){ index = 0; }
        const nextId = ids[(index + step + ids.length) % ids.length];
        paneCycleTarget = { kind: "shell", id: nextId };
        document.querySelectorAll(".pane").forEach(function(el){ el.classList.remove("isKeyFocused"); });
        const wrap = document.getElementById("pane2Wrap");
        if(wrap){ wrap.classList.add("isKeyFocused"); }
        focusPane2Leaf(nextId);
      }
      function renderPane2Node(node){
        if(node.type === "leaf"){
          let el = document.getElementById("pane2leaf-" + node.id);
          if(!el){
            el = document.createElement("div");
            el.id = "pane2leaf-" + node.id;
            el.className = "termLeaf";
            const mount = document.createElement("div");
            mount.className = "term";
            mount.id = "pane2term-" + node.id;
            el.appendChild(mount);
            el.addEventListener("mousedown", function(){
              pane2ActiveId = node.id;
              document.querySelectorAll("#pane2termRoot .termLeaf").forEach(function(other){
                other.classList.toggle("isActive", other === el);
              });
            });
          }
          el.classList.toggle("isActive", node.id === pane2ActiveId);
          return el;
        }
        const wrap = document.createElement("div");
        wrap.className = "termSplit " + (node.dir === "col" ? "dirCol" : "dirRow");
        for(let i = 0; i < node.children.length; i++){
          wrap.appendChild(renderPane2Node(node.children[i]));
        }
        return wrap;
      }
      function mountPane2Leaves(node){
        if(!node){ return; }
        if(node.type === "leaf"){
          openPane2Leaf(node.id);
          return;
        }
        for(let i = 0; i < node.children.length; i++){ mountPane2Leaves(node.children[i]); }
      }
      function renderPane2Tree(){
        const root = document.getElementById("pane2termRoot");
        if(!root){ return; }
        root.replaceChildren(renderPane2Node(pane2Tree));
        mountPane2Leaves(pane2Tree);
        syncPane2CloseButtons();
      }
      function syncPane2CloseButtons(){
        const multiple = countPane2Leaves(pane2Tree) > 1;
        document.querySelectorAll("#pane2termRoot .termLeaf").forEach(function(el){
          let btn = el.querySelector(".termLeafClose");
          if(!multiple){
            if(btn){ btn.remove(); }
            return;
          }
          if(btn){ return; }
          btn = document.createElement("button");
          btn.type = "button";
          btn.className = "termLeafClose";
          btn.textContent = "×";
          btn.title = "Close split";
          btn.setAttribute("aria-label", "Close split");
          btn.addEventListener("mousedown", function(ev){ ev.stopPropagation(); });
          btn.addEventListener("click", function(ev){
            ev.preventDefault();
            ev.stopPropagation();
            closePane2Leaf(el.id.replace("pane2leaf-", ""));
          });
          el.appendChild(btn);
        });
      }
      function openPane2Leaf(leafId){
        const key = pane2StateKey(leafId);
        if(paneState.has(key)){ return; }
        const mount = document.getElementById("pane2term-" + leafId);
        if(!mount){ return; }
        mount.innerHTML = "";
        const term = new Terminal({
          cursorBlink:true,
          fontSize:12,
          theme:{background:"#000000",foreground:"#67e8f9",cursor:"#22d3ee", selectionBackground: "rgba(34, 211, 238, 0.28)"}
        });
        const fit = new FitAddon.FitAddon();
        term.loadAddon(fit);
        term.open(mount);
        fit.fit();
        const ws = new WebSocket(wsPath(pane2SocketId(leafId)));
        paneState.set(key,{term,fit,ws,leafId:leafId});
        ws.addEventListener("open",()=>{ ws.send(JSON.stringify({type:"resize",cols:term.cols,rows:term.rows})); });
        ws.addEventListener("message",(event)=>{ if(typeof event.data==="string"){ term.write(event.data); }});
        ws.addEventListener("close",()=>{ term.write("\\r\\n\\x1b[33m[connection closed]\\x1b[0m\\r\\n"); });
        ws.addEventListener("error",()=>{ term.write("\\r\\n\\x1b[31m[connection error]\\x1b[0m\\r\\n"); });
        term.onData((data)=>{ if(ws.readyState===WebSocket.OPEN){ ws.send(JSON.stringify({type:"input",data})); }});
      }
      function openPane2Terminal(){
        if(!document.getElementById("pane2termRoot")){ return; }
        renderPane2Tree();
      }
      function splitPane2(dir){
        const activeId = pane2ActiveId || "2";
        const located = findPane2Leaf(pane2Tree, activeId, null);
        if(!located){ return; }
        pane2SplitSeq += 1;
        const newId = "s" + pane2SplitSeq.toString(36) + Math.random().toString(36).slice(2, 8);
        const replacement = {
          type: "split",
          dir: dir === "col" ? "col" : "row",
          children: [located.node, { type: "leaf", id: newId }]
        };
        if(!located.parent){
          pane2Tree = replacement;
        } else {
          const idx = located.parent.children.indexOf(located.node);
          if(idx >= 0){ located.parent.children[idx] = replacement; }
        }
        pane2ActiveId = newId;
        renderPane2Tree();
        requestAnimationFrame(function(){
          resizeAll();
          focusPane2Leaf(newId);
        });
      }
      function destroyPane2Leaf(leafId){
        const key = pane2StateKey(leafId);
        const cur = paneState.get(key);
        if(cur && cur.ws){
          try { cur.ws.close(); } catch(_e) {}
        }
        paneState.delete(key);
        const el = document.getElementById("pane2leaf-" + leafId);
        if(el){ el.remove(); }
      }
      function replacePane2Node(target, next){
        if(pane2Tree === target){
          pane2Tree = next;
          return;
        }
        function walk(node){
          if(!node || node.type === "leaf"){ return false; }
          for(let i = 0; i < node.children.length; i++){
            if(node.children[i] === target){
              node.children[i] = next;
              return true;
            }
            if(walk(node.children[i])){ return true; }
          }
          return false;
        }
        walk(pane2Tree);
      }
      function closePane2Leaf(leafId){
        if(countPane2Leaves(pane2Tree) < 2){ return; }
        const located = findPane2Leaf(pane2Tree, leafId, null);
        if(!located || !located.parent){ return; }
        const parent = located.parent;
        const remaining = parent.children.filter(function(child){ return child !== located.node; });
        const next = remaining.length === 1 ? remaining[0] : { type: "split", dir: parent.dir, children: remaining };
        replacePane2Node(parent, next);
        destroyPane2Leaf(leafId);
        if(!findPane2Leaf(pane2Tree, pane2ActiveId, null)){
          const first = firstPane2Leaf(pane2Tree);
          pane2ActiveId = first ? first.id : "2";
        }
        renderPane2Tree();
        requestAnimationFrame(function(){
          resizeAll();
          focusPane2Leaf(pane2ActiveId);
        });
      }
      function resizeAll(){
        panes.forEach((paneId)=>{
          if(pane1Expanded && (paneId === "3" || paneId === "4" || paneId === "5")){ return; }
          const current = paneState.get(paneId);
          if(!current){ return; }
          current.fit.fit();
          if(current.ws.readyState===WebSocket.OPEN){
            current.ws.send(JSON.stringify({type:"resize",cols:current.term.cols,rows:current.term.rows}));
          }
        });
        paneState.forEach(function(current, key){
          if(key !== PANE2_ID && String(key).indexOf("2s:") !== 0){ return; }
          if(!current){ return; }
          current.fit.fit();
          if(current.ws.readyState===WebSocket.OPEN){
            current.ws.send(JSON.stringify({type:"resize",cols:current.term.cols,rows:current.term.rows}));
          }
        });
      }
      function formatPane1TraceTime(ts){
        const d = ts ? new Date(ts) : new Date();
        if(Number.isNaN(d.getTime())){
          return new Date().toTimeString().slice(0, 8);
        }
        return d.toTimeString().slice(0, 8);
      }
      function closePane1TraceStream(){
        if(pane1TraceSource){
          pane1TraceSource.close();
          pane1TraceSource = null;
        }
      }
      function renderPane1Trace(){
        const pre = document.getElementById("pane1Trace");
        if(!pre){ return; }
        if(!pane1TraceSessionId){
          pre.textContent = "No active agent session.";
          return;
        }
        if(pane1TraceLines.length === 0){
          pre.textContent = "No tool/status events yet.";
          return;
        }
        pre.textContent = pane1TraceLines.join("\\n");
        pre.scrollTop = pre.scrollHeight;
      }
      function appendPane1TraceEvent(ev){
        if(!ev){ return; }
        const kind = String(ev.kind || "");
        if(kind !== "tool" && kind !== "status" && kind !== "system"){ return; }
        const id = String(ev.id || "");
        if(id){
          if(pane1TraceSeen.has(id)){ return; }
          pane1TraceSeen.add(id);
        }
        const body = String(ev.content || "");
        const prefix = body.startsWith("▸ ") ? "  " : "";
        pane1TraceLines.push(prefix + "[" + formatPane1TraceTime(ev.ts) + "] " + body);
        if(pane1TraceLines.length > 500){
          pane1TraceLines = pane1TraceLines.slice(-500);
        }
        renderPane1Trace();
      }
      function openPane1TraceStream(sessionId, force){
        if(!sessionId){ return; }
        if(sessionId === pane1TraceSessionId && !force){
          if(pane1TraceSource && pane1TraceSource.readyState !== 2){ return; }
          if(!pane1TraceSource){ return; }
        }
        if(sessionId !== pane1TraceSessionId){
          pane1TraceSessionId = sessionId;
          pane1TraceLines = [];
          pane1TraceSeen = new Set();
          renderPane1Trace();
        }
        closePane1TraceStream();
        pane1TraceSessionId = sessionId;
        pane1TraceSource = new EventSource(withToken("/api/agent/" + sessionId + "/stream"));
        pane1TraceSource.addEventListener("timeline",(evt)=>{
          try {
            const data = JSON.parse(evt.data || "{}");
            appendPane1TraceEvent(data.event);
          } catch(_e) {}
        });
        pane1TraceSource.addEventListener("done",()=>{
          closePane1TraceStream();
        });
      }
      function updatePane1TraceCount(){
        const el = document.getElementById("pane1TraceCount");
        if(!el){ return; }
        el.textContent = pane1RunningCount > 1 ? "(" + pane1RunningCount + " running)" : (pane1RunningCount === 1 ? "(1 running)" : "");
      }
      async function pollPane1TraceActive(){
        if(pane1Mode !== "trace"){ return; }
        try {
          const running = await apiJson("/api/agent/running");
          if(running && running.ok){
            pane1RunningCount = Number(running.runningCount || 0);
            updatePane1TraceCount();
          }
        } catch(_e) {}
        if(pane1TracePinnedId){
          openPane1TraceStream(pane1TracePinnedId);
          return;
        }
        try {
          const res = await apiJson("/api/agent/active");
          if(!res || !res.ok){ return; }
          const session = res.session;
          if(!session || !session.id){
            if(!pane1TraceSessionId){ renderPane1Trace(); }
            return;
          }
          openPane1TraceStream(session.id);
        } catch(_e) {}
      }
      function startPane1TracePolling(){
        if(pane1TraceTimer){ return; }
        void pollPane1TraceActive();
        pane1TraceTimer = setInterval(pollPane1TraceActive, 2000);
      }
      function renderToolbarAgentCount(count){
        const el = document.getElementById("toolbarAgentCount");
        if(!el){ return; }
        const n = Number(count) || 0;
        if(n <= 0){
          el.hidden = true;
          el.textContent = "";
          el.classList.remove("isLive");
          return;
        }
        el.hidden = false;
        el.classList.add("isLive");
        el.textContent = n === 1 ? "1 agent running" : (n + " agents running");
        el.title = "Live cursor-agent processes keep working after you change the working directory.";
      }
      async function pollToolbarAgentCount(){
        try {
          const running = await apiJson("/api/agent/running");
          if(running && running.ok){
            renderToolbarAgentCount(running.runningCount);
          }
        } catch(_e) {}
      }
      function startToolbarAgentCountPolling(){
        void pollToolbarAgentCount();
        setInterval(pollToolbarAgentCount, 2000);
      }
      function isDocsFullscreen(){
        const pane = document.getElementById("pane1Docs");
        return (document.fullscreenElement === pane) || docsFullscreenFallback;
      }
      function updateDocsFullscreenButton(){
        const btn = document.getElementById("btnDocsFullscreen");
        if(!btn){ return; }
        const active = isDocsFullscreen();
        btn.textContent = active ? "Exit fullscreen" : "Fullscreen";
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      }
      async function exitDocsFullscreen(){
        const pane = document.getElementById("pane1Docs");
        if(document.fullscreenElement === pane){
          try { await document.exitFullscreen(); } catch (_err) {}
        }
        if(docsFullscreenFallback){
          docsFullscreenFallback = false;
          pane?.classList.remove("docsFullscreenFallback");
        }
        updateDocsFullscreenButton();
      }
      async function toggleDocsFullscreen(){
        const pane = document.getElementById("pane1Docs");
        if(!pane){ return; }
        try {
          if(document.fullscreenElement === pane){
            await document.exitFullscreen();
            updateDocsFullscreenButton();
            return;
          }
          if(typeof pane.requestFullscreen === "function" && !document.fullscreenElement){
            await pane.requestFullscreen();
            updateDocsFullscreenButton();
            return;
          }
        } catch (_err) {}
        docsFullscreenFallback = !docsFullscreenFallback;
        pane.classList.toggle("docsFullscreenFallback", docsFullscreenFallback);
        updateDocsFullscreenButton();
      }
      function setPane1Tab(mode){
        pane1Mode = mode === "trace" ? "trace" : mode === "docs" ? "docs" : mode === "live" ? "live" : "browser";
        const isBrowser = pane1Mode === "browser";
        const isLive = pane1Mode === "live";
        const isTrace = pane1Mode === "trace";
        const isDocs = pane1Mode === "docs";
        const browserEl = document.getElementById("pane1Browser");
        const liveEl = document.getElementById("pane1Live");
        const traceEl = document.getElementById("pane1TraceWrap");
        const docsEl = document.getElementById("pane1Docs");
        const tb = document.getElementById("pane1TabBrowser");
        const tl = document.getElementById("pane1TabLive");
        const tt = document.getElementById("pane1TabTrace");
        const td = document.getElementById("pane1TabDocs");
        const recon = document.getElementById("reconnectPane1");
        const cmd = document.querySelector("#pane1Wrap .paneCmd");
        if(!isDocs){ void exitDocsFullscreen(); }
        if(browserEl && liveEl && traceEl && docsEl){
          browserEl.classList.toggle("isHidden", !isBrowser);
          liveEl.classList.toggle("isHidden", !isLive);
          traceEl.classList.toggle("isHidden", !isTrace);
          docsEl.classList.toggle("isHidden", !isDocs);
          browserEl.setAttribute("aria-hidden", isBrowser ? "false" : "true");
          liveEl.setAttribute("aria-hidden", isLive ? "false" : "true");
          traceEl.setAttribute("aria-hidden", isTrace ? "false" : "true");
          docsEl.setAttribute("aria-hidden", isDocs ? "false" : "true");
        }
        if(tb && tl && tt && td){
          tb.classList.toggle("paneTabActive", isBrowser);
          tl.classList.toggle("paneTabActive", isLive);
          tt.classList.toggle("paneTabActive", isTrace);
          td.classList.toggle("paneTabActive", isDocs);
          tb.setAttribute("aria-selected", String(isBrowser));
          tl.setAttribute("aria-selected", String(isLive));
          tt.setAttribute("aria-selected", String(isTrace));
          td.setAttribute("aria-selected", String(isDocs));
        }
        if(cmd){ cmd.textContent = isLive ? "livefile" : "ranger"; }
        if(recon){
          recon.hidden = !(isBrowser || isLive);
          recon.setAttribute("data-pane", isLive ? "6" : "1");
        }
        if(isBrowser || isLive){
          requestAnimationFrame(()=>{
            resizeAll();
            if(isLive){
              const cur = paneState.get("6");
              if(cur && cur.term){ cur.term.focus(); }
            }
          });
        }
        if(isTrace){
          void pollPane1TraceActive();
        }
        if(isDocs){
          void refreshDocsIndex(false);
        }
      }
      function setPane1Expanded(next){
        pane1Expanded = Boolean(next);
        const left = document.getElementById("gridLeft");
        const bottom = document.getElementById("gridLeftBottom");
        const btn = document.getElementById("btnPane1Expand");
        if(left){ left.classList.toggle("pane1Expanded", pane1Expanded); }
        if(bottom){ bottom.setAttribute("aria-hidden", pane1Expanded ? "true" : "false"); }
        if(btn){
          btn.textContent = pane1Expanded ? "Restore" : "Fullscreen";
          btn.setAttribute("aria-pressed", pane1Expanded ? "true" : "false");
          btn.title = pane1Expanded ? "Show panes 3, 4, and 5 again (\u2318E)" : "Hide panes 3, 4, and 5 and use their space (\u2318E)";
        }
        try { localStorage.setItem("winnow.pane1Expanded", pane1Expanded ? "1" : "0"); } catch {}
        requestAnimationFrame(()=>{
          resizeAll();
          setTimeout(resizeAll, 80);
        });
      }
      function setPane2Tab(mode){
        pane2Mode = mode;
        const wsEl = document.getElementById("pane2Workspace");
        const webEl = document.getElementById("pane2Web");
        const tsEl = document.getElementById("pane2TerminalWrap");
        const graphEl = document.getElementById("pane2Graph");
        const plansEl = document.getElementById("pane2Plans");
        const procEl = document.getElementById("pane2Processes");
        const scriptsEl = document.getElementById("pane2Scripts");
        const chip = document.getElementById("pane2ModeChip");
        const tw = document.getElementById("pane2TabWorkspace");
        const tweb = document.getElementById("pane2TabWeb");
        const tt = document.getElementById("pane2TabTerminal");
        const tg = document.getElementById("pane2TabGraph");
        const tplans = document.getElementById("pane2TabPlans");
        const tp = document.getElementById("pane2TabProcesses");
        const ts = document.getElementById("pane2TabScripts");
        const recon = document.getElementById("reconnectPane2");
        const isWs = mode === "workspace";
        const isWeb = mode === "web";
        const isTerm = mode === "terminal";
        const isGraph = mode === "graph";
        const isPlans = mode === "plans";
        const isProc = mode === "processes";
        const isScripts = mode === "scripts";
        if(wsEl && webEl && tsEl && graphEl && plansEl && procEl && scriptsEl){
          wsEl.classList.toggle("isHidden", !isWs);
          webEl.classList.toggle("isHidden", !isWeb);
          tsEl.classList.toggle("isHidden", !isTerm);
          graphEl.classList.toggle("isHidden", !isGraph);
          plansEl.classList.toggle("isHidden", !isPlans);
          procEl.classList.toggle("isHidden", !isProc);
          scriptsEl.classList.toggle("isHidden", !isScripts);
          wsEl.setAttribute("aria-hidden", isWs ? "false" : "true");
          webEl.setAttribute("aria-hidden", isWeb ? "false" : "true");
          tsEl.setAttribute("aria-hidden", isTerm ? "false" : "true");
          graphEl.setAttribute("aria-hidden", isGraph ? "false" : "true");
          plansEl.setAttribute("aria-hidden", isPlans ? "false" : "true");
          procEl.setAttribute("aria-hidden", isProc ? "false" : "true");
          scriptsEl.setAttribute("aria-hidden", isScripts ? "false" : "true");
        }
        if(chip){
          chip.textContent = isWs ? "winnow-agent-ui" : isWeb ? "host web" : isTerm ? "shell" : isGraph ? "project graph" : isPlans ? "plan board" : isScripts ? "guided scripts" : "managed processes";
        }
        if(tw && tweb && tt && tg && tplans && tp && ts){
          tw.classList.toggle("paneTabActive", isWs);
          tweb.classList.toggle("paneTabActive", isWeb);
          tt.classList.toggle("paneTabActive", isTerm);
          tg.classList.toggle("paneTabActive", isGraph);
          tplans.classList.toggle("paneTabActive", isPlans);
          tp.classList.toggle("paneTabActive", isProc);
          ts.classList.toggle("paneTabActive", isScripts);
          tw.setAttribute("aria-selected", isWs.toString());
          tweb.setAttribute("aria-selected", isWeb.toString());
          tt.setAttribute("aria-selected", isTerm.toString());
          tg.setAttribute("aria-selected", isGraph.toString());
          tplans.setAttribute("aria-selected", isPlans.toString());
          tp.setAttribute("aria-selected", isProc.toString());
          ts.setAttribute("aria-selected", isScripts.toString());
        }
        if(recon){ recon.hidden = !isTerm; }
        if(processRefreshTimer){
          clearInterval(processRefreshTimer);
          processRefreshTimer = null;
        }
        if(plansRefreshTimer){
          clearInterval(plansRefreshTimer);
          plansRefreshTimer = null;
        }
        if(scriptsRefreshTimer){
          clearInterval(scriptsRefreshTimer);
          scriptsRefreshTimer = null;
        }
        if(isTerm){
          openPane2Terminal();
          requestAnimationFrame(()=>{
            resizeAll();
            focusPane2Leaf(pane2ActiveId || "2");
          });
        }
        if(isGraph){
          void refreshGraphErd();
        }
        if(isProc){
          void refreshManagedProcesses();
          processRefreshTimer = setInterval(function(){
            void refreshManagedProcesses();
            if(selectedManagedProcessId){
              void refreshManagedProcessLog(selectedManagedProcessId);
            }
          }, 4000);
        }
        if(isScripts){
          void refreshScripts(false);
          scriptsRefreshTimer = setInterval(function(){
            if(scriptsStep === "detail" && selectedScriptId){ void loadScriptDetail(selectedScriptId, "poll"); }
          }, 4000);
        }
        if(isPlans){
          void refreshPlans(true);
          plansRefreshTimer = setInterval(function(){
            void refreshPlans(true);
          }, 5000);
        }
        if(isWeb){
          ensureWebPreviewLoaded();
        }
      }
      function renderPlanPreview(markdown){
        const root = document.getElementById("planPreview");
        if(!root){ return; }
        const raw = String(markdown || "");
        if(!raw.trim()){
          root.textContent = "Preview will appear here.";
          return;
        }
        try {
          if(typeof marked === "undefined" || typeof DOMPurify === "undefined"){
            root.textContent = raw;
            return;
          }
          const html = marked.parse(raw, { breaks: true, gfm: true });
          root.innerHTML = DOMPurify.sanitize(String(html));
        } catch {
          root.textContent = raw;
        }
      }
      function parsePlanGraph(markdown){
        const normalized = String(markdown || "").split("\\r").join("");
        const lines = normalized.split("\\n");
        const nodes = [];
        const edges = [];
        let idCounter = 0;
        const stack = [];
        let latestWorkedId = "";
        const taskDepthStack = [];
        for(const raw of lines){
          const line = String(raw || "");
          const heading = line.match(/^(#{1,4})\\s+(.+)$/);
          if(heading){
            const depth = heading[1].length;
            const title = heading[2].trim();
            const id = "h-" + (++idCounter);
            nodes.push({ id, label: title, depth, kind: "heading" });
            while(stack.length > 0 && stack[stack.length - 1].depth >= depth){
              stack.pop();
            }
            taskDepthStack.length = 0;
            if(stack.length > 0){
              edges.push({ from: stack[stack.length - 1].id, to: id });
            }
            stack.push({ id, depth });
            continue;
          }
          const task = line.match(/^(\\s*)-\\s+\\[( |x|X)\\]\\s+(.+)$/);
          if(task){
            const indent = String(task[1] || "").replace(/\t/g, "  ").length;
            const indentLevels = Math.floor(indent / 2);
            const done = String(task[2] || "").toLowerCase() === "x";
            const label = task[3].trim();
            const sectionDepth = stack[stack.length - 1]?.depth || 1;
            const depth = sectionDepth + 1 + indentLevels;
            while(taskDepthStack.length > 0 && taskDepthStack[taskDepthStack.length - 1].indentLevels >= indentLevels){
              taskDepthStack.pop();
            }
            const parentTask = taskDepthStack.length > 0 ? taskDepthStack[taskDepthStack.length - 1] : null;
            const optional = Boolean(parentTask);
            const id = "t-" + (++idCounter);
            // Priority tier: 1 = primary task, 2 = direct sidequest,
            // 3+ = deeper-nested optional sidequest (lower priority).
            const priority = optional ? Math.max(2, indentLevels + 1) : 1;
            const tierTag = optional
              ? (priority >= 3 ? "  [sidequest p" + priority + "]" : "  [sidequest]")
              : "";
            nodes.push({
              id,
              label: (done ? "✓ " : "○ ") + label + tierTag,
              depth,
              kind: optional ? "sidequest" : "task",
              optional,
              priority,
              done,
            });
            if(parentTask){
              edges.push({ from: parentTask.id, to: id });
            } else if(stack.length > 0){
              edges.push({ from: stack[stack.length - 1].id, to: id });
            }
            taskDepthStack.push({ id, indentLevels });
            if(done){
              latestWorkedId = id;
            }
          }
        }
        if(!latestWorkedId && nodes.length > 0){
          latestWorkedId = nodes[nodes.length - 1].id;
        }
        return { nodes, edges, latestWorkedId };
      }
      function evaluatePlanStructure(markdown){
        const raw = String(markdown || "");
        const normalized = raw.split("\\r").join("");
        const lines = normalized.split("\\n");
        const sections = new Set();
        let headingCount = 0;
        let taskCount = 0;
        for(const lineRaw of lines){
          const line = String(lineRaw || "");
          const h2 = line.match(/^##\\s+(.+)$/);
          if(h2){
            sections.add(String(h2[1] || "").trim().toLowerCase());
          }
          if(/^(#{1,4})\\s+/.test(line)){ headingCount += 1; }
          if(/^\\s*-\\s+\\[( |x|X)\\]\\s+/.test(line)){ taskCount += 1; }
        }
        const required = ["goal","completed","in progress","next tasks","validation checklist"];
        const missing = required.filter((name)=>!sections.has(name));
        const canonical = missing.length === 0 && headingCount >= 3 && taskCount >= 3;
        return { canonical, missing, headingCount, taskCount };
      }
      function updatePlanStructureBadge(markdown){
        const badge = document.getElementById("planStructureBadge");
        if(!badge){ return; }
        const report = evaluatePlanStructure(markdown);
        if(report.canonical){
          badge.textContent = "structure: canonical";
          badge.style.color = "#86efac";
          badge.title = "Plan structure is graph-friendly.";
          return;
        }
        badge.textContent = "structure: needs normalize";
        badge.style.color = "#facc15";
        badge.title = "Missing sections: " + (report.missing.join(", ") || "n/a");
      }
      function escXml(s){
        return String(s == null ? "" : s)
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
      }
      function wrapLabel(label, maxChars){
        const normalized = String(label || "").trim();
        const softWords = normalized.split(/\\s+/).filter(Boolean);
        const words = [];
        for(const token of softWords){
          if(token.length <= maxChars){
            words.push(token);
            continue;
          }
          for(let i = 0; i < token.length; i += maxChars){
            words.push(token.slice(i, i + maxChars));
          }
        }
        if(words.length === 0){ return [""]; }
        const lines = [];
        let cur = "";
        for(const w of words){
          if(!cur){
            cur = w;
            continue;
          }
          if((cur + " " + w).length <= maxChars){
            cur += " " + w;
          } else {
            lines.push(cur);
            cur = w;
          }
        }
        if(cur){ lines.push(cur); }
        return lines.slice(0, 4);
      }
      function applyPlanGraphViewBox(){
        const svg = document.getElementById("planGraphSvg");
        if(!svg){ return; }
        svg.setAttribute(
          "viewBox",
          planGraphViewBox.x + " " + planGraphViewBox.y + " " + planGraphViewBox.w + " " + planGraphViewBox.h
        );
      }
      function zoomPlanGraph(scale){
        const s = Number(scale) || 1;
        if(!Number.isFinite(s) || s <= 0){ return; }
        const cx = planGraphViewBox.x + planGraphViewBox.w / 2;
        const cy = planGraphViewBox.y + planGraphViewBox.h / 2;
        planGraphViewBox.w = Math.max(320, Math.min(planGraphViewBox.baseW * 3, planGraphViewBox.w / s));
        planGraphViewBox.h = Math.max(220, Math.min(planGraphViewBox.baseH * 3, planGraphViewBox.h / s));
        planGraphViewBox.x = cx - planGraphViewBox.w / 2;
        planGraphViewBox.y = cy - planGraphViewBox.h / 2;
        applyPlanGraphViewBox();
      }
      function panPlanGraph(dx, dy){
        planGraphViewBox.x += Number(dx) || 0;
        planGraphViewBox.y += Number(dy) || 0;
        applyPlanGraphViewBox();
      }
      function updatePlanGraphFullscreenButton(){
        const btn = document.getElementById("btnPlanGraphFullscreen");
        if(!btn){ return; }
        const active = Boolean(document.fullscreenElement) || planGraphFullscreenFallback;
        btn.textContent = active ? "Exit fullscreen" : "Fullscreen";
      }
      async function togglePlanGraphFullscreen(){
        const pane = document.getElementById("planGraphPane");
        if(!pane){ return; }
        try {
          if(document.fullscreenElement){
            await document.exitFullscreen();
            updatePlanGraphFullscreenButton();
            return;
          }
          if(typeof pane.requestFullscreen === "function"){
            await pane.requestFullscreen();
            updatePlanGraphFullscreenButton();
            return;
          }
        } catch (_err) {}
        planGraphFullscreenFallback = !planGraphFullscreenFallback;
        pane.classList.toggle("planGraphFullscreenFallback", planGraphFullscreenFallback);
        updatePlanGraphFullscreenButton();
      }
      function updatePlanMdFullscreenButton(){
        const btn = document.getElementById("btnPlanMdFullscreen");
        if(!btn){ return; }
        const pane = document.getElementById("planMdPane");
        const nativeActive = Boolean(document.fullscreenElement) && document.fullscreenElement === pane;
        const active = nativeActive || planMdFullscreenFallback;
        btn.textContent = active ? "Exit fullscreen" : "Fullscreen";
      }
      async function togglePlanMdFullscreen(){
        const pane = document.getElementById("planMdPane");
        if(!pane){ return; }
        try {
          if(document.fullscreenElement === pane){
            await document.exitFullscreen();
            updatePlanMdFullscreenButton();
            return;
          }
          if(typeof pane.requestFullscreen === "function" && !document.fullscreenElement){
            await pane.requestFullscreen();
            updatePlanMdFullscreenButton();
            return;
          }
        } catch (_err) {}
        planMdFullscreenFallback = !planMdFullscreenFallback;
        pane.classList.toggle("planMdFullscreenFallback", planMdFullscreenFallback);
        updatePlanMdFullscreenButton();
      }
      function openPlanReconcileModal(){
        const modal = document.getElementById("planReconcileModal");
        if(modal){ modal.classList.remove("isHidden"); }
      }
      function closePlanReconcileModal(){
        const modal = document.getElementById("planReconcileModal");
        if(modal){ modal.classList.add("isHidden"); }
      }
      function renderPlanGraph(markdown){
        const svg = document.getElementById("planGraphSvg");
        if(!svg){ return; }
        const parsed = parsePlanGraph(markdown);
        let nodes = Array.isArray(parsed.nodes) ? [...parsed.nodes] : [];
        let edges = Array.isArray(parsed.edges) ? [...parsed.edges] : [];
        const latestWorkedId = String(parsed.latestWorkedId || "");
        if(nodes.length === 0){
          svg.innerHTML = '<text x="24" y="40" fill="#67e8f9" font-size="14">No headings/checklist items found in this plan.</text>';
          return;
        }
        const marginX = 28;
        const marginY = 24;
        const rowGap = 8;
        const colGap = 72;
        const baseNodeW = 290;
        const minNodeW = 210;
        const maxNodeW = 380;
        const maxDepth = nodes.reduce((acc, n)=>Math.max(acc, Number(n.depth || 1)), 1);
        const paneWidth = Math.max(0, Math.floor(svg.getBoundingClientRect().width || svg.clientWidth || 0));
        const innerWidth = Math.max(560, paneWidth - 16);
        const laneCount = Math.max(1, maxDepth);
        const availableNodeW = Math.floor((innerWidth - (marginX * 2) - ((laneCount - 1) * colGap)) / laneCount);
        const nodeW = Math.max(minNodeW, Math.min(maxNodeW, availableNodeW > 0 ? availableNodeW : baseNodeW));
        const colW = nodeW + colGap;
        const nodeById = new Map(nodes.map((n)=>[String(n.id), n]));
        const parentById = new Map();
        const childrenById = new Map();
        for(const n of nodes){
          childrenById.set(String(n.id), []);
        }
        for(const e of edges){
          const from = String(e.from || "");
          const to = String(e.to || "");
          if(!childrenById.has(from)){ childrenById.set(from, []); }
          childrenById.get(from).push(to);
          parentById.set(to, from);
        }
        // Hide empty heading leaves (e.g. headings with no task/content descendants).
        const isHeadingById = new Map(nodes.map((n)=>[String(n.id), String(n.kind) === "heading"]));
        const removable = new Set();
        for(const n of nodes){
          const id = String(n.id || "");
          const children = childrenById.get(id) || [];
          if(String(n.kind) === "heading" && children.length === 0){
            removable.add(id);
          }
        }
        if(removable.size > 0){
          nodes = nodes.filter((n)=>!removable.has(String(n.id || "")));
          edges = edges.filter((e)=>!removable.has(String(e.from || "")) && !removable.has(String(e.to || "")));
          childrenById.clear();
          parentById.clear();
          for(const n of nodes){
            childrenById.set(String(n.id), []);
          }
          for(const e of edges){
            const from = String(e.from || "");
            const to = String(e.to || "");
            if(!childrenById.has(from)){ childrenById.set(from, []); }
            childrenById.get(from).push(to);
            parentById.set(to, from);
          }
        }
        const roots = nodes.filter((n)=>!parentById.has(String(n.id))).map((n)=>String(n.id));
        const visitOrder = new Map(nodes.map((n, idx)=>[String(n.id), idx]));
        for(const arr of childrenById.values()){
          arr.sort((a,b)=>(visitOrder.get(a) || 0) - (visitOrder.get(b) || 0));
        }
        const positions = new Map();
        function ensureNodeSize(id){
          const n = nodeById.get(id);
          if(!n){
            return { wrapped: [""], h: 30 };
          }
          const depth = Math.max(1, Number(n.depth || 1));
          const width = depth >= maxDepth ? Math.min(maxNodeW + 60, innerWidth - marginX - 20) : nodeW;
          const wrapped = wrapLabel(n.label, Math.max(26, Math.floor((width - 24) / 7)));
          const h = Math.max(32, 12 + wrapped.length * 12);
          return { wrapped, h, width };
        }
        let cursorY = marginY;
        function gapForDepth(depth){
          const d = Math.max(1, Number(depth || 1));
          if(d >= maxDepth){ return 4; }
          if(d >= 3){ return 6; }
          return rowGap;
        }
        function layoutNode(id){
          const n = nodeById.get(id);
          if(!n){ return cursorY; }
          const { wrapped, h, width } = ensureNodeSize(id);
          const depth = Math.max(1, Number(n.depth || 1));
          const x = marginX + (depth - 1) * colW;
          const children = childrenById.get(id) || [];
          if(children.length === 0){
            const y = cursorY;
            positions.set(id, { x, y, w: width, h, wrapped, kind: n.kind });
            cursorY += h + gapForDepth(depth);
            return y + h / 2;
          }
          const centers = children.map((childId)=>layoutNode(childId));
          const centerY = centers.length ? (centers[0] + centers[centers.length - 1]) / 2 : (cursorY + h / 2);
          const y = centerY - h / 2;
          positions.set(id, { x, y, w: width, h, wrapped, kind: n.kind });
          return centerY;
        }
        if(planGraphMode === "timeline"){
          // Pure document order: each node gets its own row at marginY + i*rowH.
          // Depth still controls horizontal lane.
          const ordered = nodes.map((n)=>String(n.id));
          let yCursor = marginY;
          for(const id of ordered){
            const n = nodeById.get(id);
            if(!n){ continue; }
            const { wrapped, h, width } = ensureNodeSize(id);
            const depth = Math.max(1, Number(n.depth || 1));
            const x = marginX + (depth - 1) * colW;
            positions.set(id, { x, y: yCursor, w: width, h, wrapped, kind: n.kind });
            yCursor += h + gapForDepth(depth);
          }
          cursorY = yCursor;
        } else {
          for(const root of roots){
            layoutNode(root);
            cursorY += 4;
          }
        }
        const edgeSvg = edges.map((e, idx)=>{
          const a = positions.get(String(e.from || ""));
          const b = positions.get(String(e.to || ""));
          if(!a || !b){ return ""; }
          const targetNode = nodeById.get(String(e.to || ""));
          const targetPriority = Math.max(1, Number(targetNode?.priority || (targetNode?.kind === "sidequest" ? 2 : 1)));
          const isLowPriEdge = targetNode?.kind === "sidequest" && targetPriority >= 3;
          const x1 = a.x + a.w;
          const y1 = a.y + a.h / 2;
          const x2 = b.x;
          const y2 = b.y + b.h / 2;
          const laneShift = (idx % 3) * 4;
          const dx = Math.max(32, (x2 - x1) * 0.42 + laneShift);
          const c1x = x1 + dx;
          const c2x = x2 - Math.max(18, dx * 0.45);
          const edgeStroke = isLowPriEdge
            ? "rgba(250,204,21," + Math.max(0.18, 0.42 - (targetPriority - 2) * 0.08).toFixed(3) + ")"
            : "rgba(34,211,238,0.42)";
          const edgeDash = isLowPriEdge ? ' stroke-dasharray="2 3"' : "";
          return '<path d="M ' + x1 + ' ' + y1 + ' C ' + c1x + ' ' + y1 + ', ' + c2x + ' ' + y2 + ', ' + x2 + ' ' + y2 + '" stroke="' + edgeStroke + '" fill="none" stroke-width="1.2"' + edgeDash + '/>';
        }).join("");
        const nodeSvg = nodes.map((n)=>{
          const p = positions.get(n.id);
          if(!p){ return ""; }
          const isLatest = n.id === latestWorkedId;
          const priority = Math.max(1, Number(n.priority || (n.kind === "sidequest" ? 2 : 1)));
          // Optional sidequests at priority 3+ are styled lighter, more dashed,
          // and italicized to signal lower priority.
          const isLowPriSidequest = n.kind === "sidequest" && priority >= 3;
          const sidequestFillAlpha = isLowPriSidequest ? Math.max(0.04, 0.10 - (priority - 2) * 0.02) : 0.10;
          const sidequestStrokeAlpha = isLowPriSidequest ? Math.max(0.32, 0.7 - (priority - 2) * 0.12) : 0.7;
          const fill = isLatest
            ? "rgba(74,222,128,0.16)"
            : n.kind === "heading"
              ? "rgba(34,211,238,0.12)"
              : n.kind === "sidequest"
                ? "rgba(250,204,21," + sidequestFillAlpha.toFixed(3) + ")"
                : "rgba(167,139,250,0.10)";
          const stroke = isLatest
            ? "rgba(74,222,128,0.85)"
            : n.kind === "heading"
              ? "rgba(34,211,238,0.55)"
              : n.kind === "sidequest"
                ? "rgba(250,204,21," + sidequestStrokeAlpha.toFixed(3) + ")"
                : "rgba(167,139,250,0.45)";
          const dashArray = n.kind === "sidequest"
            ? (isLowPriSidequest ? "2 3" : "4 3")
            : "";
          const strokeWidth = isLatest ? 1.8 : (isLowPriSidequest ? 0.9 : 1.1);
          const textColor = isLowPriSidequest ? "#fde68a" : "#67e8f9";
          const textStyle = isLowPriSidequest ? ' font-style="italic" opacity="0.85"' : "";
          const textLines = (p.wrapped || [n.label]).map((line, idx)=>{
            return '<tspan x="' + (p.x + 10) + '" y="' + (p.y + 16 + idx * 12) + '">' + escXml(line) + '</tspan>';
          }).join("");
          const priorityBadge = isLowPriSidequest
            ? '<text x="' + (p.x + p.w - 28) + '" y="' + (p.y + 12) + '" fill="rgba(250,204,21,0.85)" font-size="9">p' + priority + '</text>'
            : '';
          return '<g>' +
            '<rect x="' + p.x + '" y="' + p.y + '" rx="6" ry="6" width="' + p.w + '" height="' + p.h + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + strokeWidth + '" stroke-dasharray="' + dashArray + '"/>' +
            '<text fill="' + textColor + '" font-size="11" xml:space="preserve"' + textStyle + '>' + textLines + '</text>' +
            priorityBadge +
            (isLatest ? ('<text x="' + (p.x + p.w - 62) + '" y="' + (p.y + p.h - 6) + '" fill="#86efac" font-size="10">latest</text>') : '') +
          '</g>';
        }).join("");
        const contentWidth = Math.max(...[...positions.values()].map((p)=>p.x + p.w + 30), innerWidth);
        const contentHeight = Math.max(...[...positions.values()].map((p)=>p.y + p.h + 16), 420);
        const width = Math.max(innerWidth, contentWidth);
        const height = Math.max(420, contentHeight);
        planGraphViewBox = { x: 0, y: 0, w: width, h: height, baseW: width, baseH: height };
        svg.setAttribute("viewBox", "0 0 " + width + " " + height);
        svg.innerHTML = edgeSvg + nodeSvg;
        // wheel zoom
        if(!svg.dataset.planWheelBound){
          svg.addEventListener("wheel", (evt)=>{
            evt.preventDefault();
            const dir = evt.deltaY > 0 ? 0.9 : 1.1;
            zoomPlanGraph(dir);
          }, { passive: false });
          svg.dataset.planWheelBound = "1";
        }
      }
      function setPlanGraphVisibility(visible){
        planGraphVisible = Boolean(visible);
        const pane = document.getElementById("planGraphPane");
        const mdPane = document.getElementById("planMdPane");
        const btn = document.getElementById("btnPlanGraphView");
        if(pane){ pane.classList.toggle("isHidden", !planGraphVisible); }
        if(mdPane){ mdPane.classList.toggle("isHidden", planGraphVisible); }
        if(btn){ btn.textContent = planGraphVisible ? "Rendered view" : "Graph view"; }
      }
      async function rebuildPlanGraph(){
        const hint = document.getElementById("planHint");
        if(!selectedPlanId){
          if(hint){ hint.textContent = "Select a plan first."; }
          return;
        }
        try {
          const d = await fetch(withToken("/api/plans/" + encodeURIComponent(selectedPlanId))).then((r)=>r.json());
          if(!d || d.ok === false){
            if(hint){ hint.textContent = "Rebuild failed: " + ((d && d.error) || "unknown error"); }
            return;
          }
          selectedPlanMarkdown = String(d.markdown || "");
          renderPlanGraph(selectedPlanMarkdown);
          if(hint){ hint.textContent = "Graph rebuilt from latest plan markdown."; }
        } catch (err) {
          if(hint){ hint.textContent = "Rebuild failed: " + ((err && err.message) ? err.message : String(err)); }
        }
      }
      async function loadPlan(id){
        if(!id){ return; }
        selectedPlanId = id;
        const titleEl = document.getElementById("planTitleEdit");
        const statusEl = document.getElementById("planStatusEdit");
        const detailTitle = document.getElementById("planDetailTitle");
        const detailMeta = document.getElementById("planDetailMeta");
        const hint = document.getElementById("planHint");
        try {
          const meta = cachedPlans.find((p)=>String(p.id) === String(id));
          if(titleEl && meta){ titleEl.value = String(meta.title || id); }
          if(statusEl && meta && meta.status){ statusEl.value = String(meta.status); }
          selectedPlanUpdatedAt = meta && meta.updatedAt ? String(meta.updatedAt) : selectedPlanUpdatedAt;
          if(detailTitle){ detailTitle.textContent = String((meta && meta.title) || id); }
          if(detailMeta){
            const status = String((meta && meta.status) || "draft");
            const ts = meta && meta.updatedAt ? new Date(String(meta.updatedAt)).toLocaleString() : "";
            detailMeta.textContent = "id: " + id + " | " + status + (ts ? " | updated " + ts : "");
          }
          const d = await fetch(withToken("/api/plans/" + encodeURIComponent(id))).then((r)=>r.json());
          if(d && d.ok){
            if(titleEl && d.title){ titleEl.value = String(d.title); }
            if(detailTitle){ detailTitle.textContent = String(d.title || (meta && meta.title) || id); }
            selectedPlanMarkdown = String(d.markdown || "");
            renderPlanPreview(selectedPlanMarkdown);
            renderPlanGraph(selectedPlanMarkdown);
            updatePlanStructureBadge(selectedPlanMarkdown);
            if(hint){ hint.textContent = "Plan loaded."; }
            try {
              const ghPane = document.getElementById("planGithubPanel");
              if(ghPane && !ghPane.classList.contains("isHidden")){
                if(typeof loadPlanGithubTasks === "function"){ void loadPlanGithubTasks(); }
              }
            } catch {}
          } else if(hint){
            hint.textContent = "Load failed: " + ((d && d.error) || "unknown error");
          }
        } catch (err) {
          if(hint){ hint.textContent = "Load failed: " + ((err && err.message) ? err.message : String(err)); }
        }
        const list = document.getElementById("plansList");
        if(list){
          list.querySelectorAll(".planItem").forEach((el)=>{
            el.classList.toggle("active", el.getAttribute("data-plan-id") === selectedPlanId);
          });
        }
      }
      async function refreshPlans(syncSelected){
        const list = document.getElementById("plansList");
        if(!list){ return; }
        try {
          const d = await apiJson("/api/plans");
          cachedPlans = (d && d.ok && Array.isArray(d.plans)) ? d.plans : [];
          if(cachedPlans.length === 0){
            list.innerHTML = '<div class="procSub">No plans yet. Create one above.</div>';
            selectedPlanId = "";
            selectedPlanUpdatedAt = "";
            return;
          }
          list.innerHTML = cachedPlans.map((p)=>{
            const active = selectedPlanId && String(p.id) === selectedPlanId;
            const ts = p.updatedAt ? new Date(String(p.updatedAt)).toLocaleString() : "";
            const status = String(p.status || "draft");
            return '<button type="button" class="planItem' + (active ? ' active' : '') + '" data-plan-id="' + escHtml(p.id) + '">' +
              '<div class="planItemTitle">' + escHtml(p.title || p.id) + '</div>' +
              '<div class="planMeta">' +
                '<span class="planStatusPill">' + escHtml(status) + '</span>' +
                (ts ? '<span>Updated ' + escHtml(ts) + '</span>' : '') +
              '</div>' +
            '</button>';
          }).join("");
          list.querySelectorAll(".planItem").forEach((el)=>{
            el.addEventListener("click", ()=>{ void loadPlan(el.getAttribute("data-plan-id") || ""); });
          });
          if(!selectedPlanId){
            await loadPlan(String(cachedPlans[0].id || ""));
            return;
          }
          if(syncSelected){
            const selectedMeta = cachedPlans.find((p)=>String(p.id) === String(selectedPlanId));
            if(!selectedMeta){
              await loadPlan(String(cachedPlans[0].id || ""));
              return;
            }
            const nextUpdatedAt = String(selectedMeta.updatedAt || "");
            if(nextUpdatedAt && nextUpdatedAt !== selectedPlanUpdatedAt){
              await loadPlan(selectedPlanId);
            }
          }
        } catch (err) {
          list.textContent = "Failed to load plans: " + ((err && err.message) ? err.message : String(err));
        }
      }
      async function createPlan(){
        const titleEl = document.getElementById("planTitleInput");
        const hint = document.getElementById("planHint");
        const title = String(titleEl && titleEl.value || "").trim() || "Untitled plan";
        try {
          const d = await fetch(withToken("/api/plans"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title }),
          }).then((r)=>r.json());
          if(!d || d.ok === false){
            if(hint){ hint.textContent = "Create failed: " + ((d && d.error) || "unknown error"); }
            return;
          }
          if(titleEl){ titleEl.value = ""; }
          selectedPlanId = String(d.plan && d.plan.id || "");
          await refreshPlans(true);
          if(selectedPlanId){ await loadPlan(selectedPlanId); }
          if(hint){ hint.textContent = "Plan created."; }
        } catch (err) {
          if(hint){ hint.textContent = "Create failed: " + ((err && err.message) ? err.message : String(err)); }
        }
      }
      async function renamePlanTitle(){
        const hint = document.getElementById("planHint");
        if(!selectedPlanId){
          if(hint){ hint.textContent = "Select a plan first."; }
          return;
        }
        const title = String(document.getElementById("planTitleEdit")?.value || "").trim();
        if(!title){
          if(hint){ hint.textContent = "Enter a non-empty title."; }
          return;
        }
        try {
          const d = await fetch(withToken("/api/plans/" + encodeURIComponent(selectedPlanId)), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title }),
          }).then((r)=>r.json());
          if(!d || d.ok === false){
            if(hint){ hint.textContent = "Rename failed: " + ((d && d.error) || "unknown error"); }
            return;
          }
          await refreshPlans(true);
          if(hint){ hint.textContent = "Title updated."; }
        } catch (err) {
          if(hint){ hint.textContent = "Rename failed: " + ((err && err.message) ? err.message : String(err)); }
        }
      }
      function openAgentWithSelectedPlan(){
        const hint = document.getElementById("planHint");
        if(!selectedPlanId){
          if(hint){ hint.textContent = "Select a plan first."; }
          return;
        }
        try {
          localStorage.setItem(PLAN_SELECTION_KEY, String(selectedPlanId));
        } catch (_err) {}
        setPane2Tab("workspace");
        const applyToIframe = ()=>{
          const frame = document.querySelector("#pane2Workspace iframe");
          const frameDoc = frame && frame.contentWindow ? frame.contentWindow.document : null;
          const sel = frameDoc ? frameDoc.getElementById("agentPlanSelect") : null;
          if(sel){
            sel.value = String(selectedPlanId);
            sel.dispatchEvent(new Event("change", { bubbles: true }));
          }
        };
        setTimeout(applyToIframe, 120);
        setTimeout(applyToIframe, 420);
        if(hint){ hint.textContent = "Opened Agent tab with this plan selected."; }
      }
      async function normalizeSelectedPlan(){
        const hint = document.getElementById("planHint");
        if(!selectedPlanId){
          if(hint){ hint.textContent = "Select a plan first."; }
          return;
        }
        try {
          const d = await fetch(withToken("/api/plans/" + encodeURIComponent(selectedPlanId) + "/normalize"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: "{}",
          }).then((r)=>r.json());
          if(!d || d.ok === false){
            if(hint){ hint.textContent = "Normalize failed: " + ((d && d.error) || "unknown error"); }
            return;
          }
          await refreshPlans(true);
          await loadPlan(selectedPlanId);
          updatePlanStructureBadge(selectedPlanMarkdown);
          if(hint){ hint.textContent = "Plan normalized to canonical structure."; }
        } catch (err) {
          if(hint){ hint.textContent = "Normalize failed: " + ((err && err.message) ? err.message : String(err)); }
        }
      }
      async function refreshManagedProcessLog(id){
        const pre = document.getElementById("procLogPreview");
        if(!pre || !id){ return; }
        pre.textContent = "Loading log…";
        try {
          const data = await apiJson("/api/processes/" + encodeURIComponent(id) + "/log?tail=220");
          if(!data || data.ok === false){
            pre.textContent = "Log unavailable: " + ((data && data.error) || "unknown error");
            return;
          }
          pre.textContent = String(data.content || "").trim() || "(no output yet)";
        } catch (err) {
          pre.textContent = "Failed to load logs: " + ((err && err.message) ? err.message : String(err));
        }
      }
      async function stopManagedProcess(id){
        const hint = document.getElementById("procHint");
        try {
          const data = await fetch(withToken("/api/processes/" + encodeURIComponent(id) + "/stop"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({}),
          }).then((r)=>r.json());
          if(hint){
            hint.textContent = data && data.ok
              ? (data.stopped ? "Process stopped." : (data.message || "Process already not running."))
              : ("Stop failed: " + ((data && data.error) || "unknown error"));
          }
        } catch (err) {
          if(hint){ hint.textContent = "Stop failed: " + ((err && err.message) ? err.message : String(err)); }
        }
        await refreshManagedProcesses();
      }
      async function viewManagedProcessLog(id){
        selectedManagedProcessId = id;
        await refreshManagedProcesses();
        await refreshManagedProcessLog(id);
      }
      function setScriptsHint(text){
        const hint = document.getElementById(scriptsStep === "detail" ? "scriptsDetailHint" : "scriptsHint");
        if(hint){ hint.textContent = text; }
      }
      function showScriptsStep(step){
        scriptsStep = step === "detail" ? "detail" : "list";
        const listEl = document.getElementById("scriptsStepList");
        const detailEl = document.getElementById("scriptsStepDetail");
        if(listEl){
          listEl.classList.toggle("isHidden", scriptsStep !== "list");
          listEl.setAttribute("aria-hidden", scriptsStep === "list" ? "false" : "true");
        }
        if(detailEl){
          detailEl.classList.toggle("isHidden", scriptsStep !== "detail");
          detailEl.setAttribute("aria-hidden", scriptsStep === "detail" ? "false" : "true");
        }
      }
      function collectScriptKnobValues(){
        const inputs = document.querySelectorAll("#scriptKnobs [data-knob-id]");
        const lines = [];
        inputs.forEach((input)=>{
          const flag = decodeURIComponent(input.getAttribute("data-knob-flag") || "");
          const id = decodeURIComponent(input.getAttribute("data-knob-id") || "");
          const value = String(input.value || "").trim();
          const origin = input.getAttribute("data-knob-origin") || "cli";
          const yamlFile = decodeURIComponent(input.getAttribute("data-yaml-file") || "");
          const yamlKey = decodeURIComponent(input.getAttribute("data-yaml-key") || "");
          if(origin === "yaml" && (yamlFile || yamlKey)){
            lines.push((yamlFile || "config.yaml") + " → " + (yamlKey || flag || id) + "=" + (value || "(empty)"));
          } else if(flag || id){
            lines.push((flag || id) + "=" + (value || "(empty)"));
          }
        });
        return lines;
      }
      function currentScriptIntent(){
        const typed = String(document.getElementById("scriptIntent")?.value || "").trim();
        const knobs = collectScriptKnobValues();
        if(!knobs.length){ return typed; }
        const block = "Current knob values:\\n" + knobs.join("\\n");
        return typed ? typed + "\\n\\n" + block : block;
      }
      function escapeHtml(value){
        return String(value || "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
      }
      function renderScriptList(){
        const list = document.getElementById("scriptsList");
        if(!list){ return; }
        const filter = String(document.getElementById("scriptsFilter")?.value || "").trim().toLowerCase();
        const rows = cachedScripts.filter((row)=>{
          if(!filter){ return true; }
          const hay = [row.title, row.relPath, row.blurb, String(row.knobCount || ""), row.sampleCommand, ...(row.linkedConfigs || []).map((item)=>item.relPath)].join(" ").toLowerCase();
          return hay.includes(filter);
        });
        if(!cachedScripts.length){
          list.innerHTML = '<div class="scriptRowMeta">No scripts indexed yet. Click Scan.</div>';
          return;
        }
        if(!rows.length){
          list.innerHTML = '<div class="scriptRowMeta">No scripts match that filter.</div>';
          return;
        }
        list.innerHTML = rows.map((row)=>{
          const count = Number(row.knobCount || (row.knobs || []).length || 0);
          const yamlCount = Number(row.yamlCount || (row.linkedConfigs || []).length || 0);
          const badge = count <= 0 ? "no knobs" : (count === 1 ? "1 knob" : count + " knobs");
          const yamlBadge = yamlCount > 0 ? " · " + yamlCount + " yaml" : "";
          const blurb = String(row.blurb || "").trim() || "No description yet. Open it to inspect knobs.";
          return '<button type="button" class="scriptRow" data-script-id="' + encodeURIComponent(row.id) + '">' +
            '<div class="scriptRowTitle">' + escapeHtml(row.title || row.relPath) + '</div>' +
            '<div class="scriptRowMeta">' + escapeHtml(row.relPath) + ' · ' + escapeHtml(badge) + escapeHtml(yamlBadge) + '</div>' +
            '<div class="scriptRowBlurb">' + escapeHtml(blurb) + '</div>' +
            '</button>';
        }).join("");
        list.querySelectorAll("[data-script-id]").forEach((btn)=>{
          btn.addEventListener("click", ()=>{
            const id = decodeURIComponent(btn.getAttribute("data-script-id") || "");
            void openScriptDetail(id);
          });
        });
      }
      function renderScriptKnobs(knobs){
        const root = document.getElementById("scriptKnobs");
        if(!root){ return; }
        const rows = Array.isArray(knobs) ? knobs : [];
        if(!rows.length){
          root.innerHTML = '<div class="scriptRowMeta">No adjustable parameters.</div>';
          return;
        }
        root.innerHTML = rows.map((knob)=>{
          const last = knob.lastValue || knob.default || "";
          const id = knob.id || knob.flag || "";
          const origin = knob.origin === "yaml" ? "yaml" : "cli";
          const originLabel = origin === "yaml" ? "yaml · " + (knob.yamlFile || "config") : "cli";
          const sample = knob.sampleUsage || "";
          return '<div class="scriptKnob">' +
            '<div class="scriptKnobHead"><strong>' + escapeHtml(knob.label || knob.flag) + '</strong><span class="scriptKnobOrigin">' + escapeHtml(originLabel) + '</span></div>' +
            '<div class="scriptKnobDesc">' + escapeHtml(knob.description || "No description yet. Use Refresh knobs.") + '</div>' +
            (sample ? '<div class="scriptKnobSample">' + escapeHtml(sample) + '</div>' : '') +
            '<div class="scriptRowMeta">kind ' + escapeHtml(knob.kind || "text") + ' · default ' + escapeHtml(knob.default || "—") + '</div>' +
            '<input class="procInput scriptKnobInput" data-knob-id="' + encodeURIComponent(id) + '" data-knob-flag="' + encodeURIComponent(knob.flag || "") + '" data-knob-origin="' + origin + '" data-yaml-file="' + encodeURIComponent(knob.yamlFile || "") + '" data-yaml-key="' + encodeURIComponent(knob.yamlKey || "") + '" value="' + escapeHtml(last) + '" placeholder="value" />' +
            '</div>';
        }).join("");
      }
      function renderScriptRuns(runs){
        const root = document.getElementById("scriptRuns");
        const insight = document.getElementById("scriptInsight");
        const rows = Array.isArray(runs) ? runs : [];
        if(insight){
          const latest = rows[0];
          insight.textContent = latest && latest.summaryMd ? latest.summaryMd : "No insight yet. Run a script to generate a summary.";
        }
        if(!root){ return; }
        if(!rows.length){
          root.innerHTML = '<div class="scriptRowMeta">No runs yet.</div>';
          return;
        }
        root.innerHTML = rows.map((run)=>{
          const cmd = (run.actualArgv && run.actualArgv.length ? run.actualArgv : run.proposedArgv || []).join(" ");
          return '<div class="scriptRunCard"><div><strong>' + escapeHtml(run.status) + '</strong> · ' + escapeHtml(run.startedAt || "") + '</div>' +
            '<div class="scriptRowMeta">' + escapeHtml(run.intent || "(no intent)") + '</div>' +
            '<div class="scriptRowMeta">' + escapeHtml(cmd) + '</div></div>';
        }).join("");
      }
      async function refreshScripts(scan){
        try {
          if(scan){
            const scanned = await fetch(withToken("/api/scripts/scan"), { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).then((r)=>r.json());
            if(!scanned || scanned.ok === false){
              setScriptsHint("Scan failed: " + ((scanned && scanned.error) || "unknown"));
              return;
            }
            cachedScripts = scanned.scripts || [];
            setScriptsHint("Indexed " + cachedScripts.length + " scripts.");
          } else {
            const data = await fetch(withToken("/api/scripts")).then((r)=>r.json());
            cachedScripts = (data && data.scripts) || [];
            if(!cachedScripts.length){
              setScriptsHint("No catalog yet. Click Scan.");
            }
          }
          renderScriptList();
          if(scriptsStep === "detail" && selectedScriptId){
            await loadScriptDetail(selectedScriptId, "poll");
          } else {
            showScriptsStep("list");
          }
        } catch (err) {
          setScriptsHint("Scripts failed: " + ((err && err.message) ? err.message : String(err)));
        }
      }
      async function openScriptDetail(id){
        showScriptsStep("detail");
        await loadScriptDetail(id, "open");
      }
      function backToScriptList(){
        showScriptsStep("list");
        renderScriptList();
        setScriptsHint("Pick a script. Next page is knobs, intent, and run controls.");
      }
      async function loadScriptDetail(id, mode){
        selectedScriptId = id;
        showScriptsStep("detail");
        try {
          const data = await apiJson("/api/scripts/detail?id=" + encodeURIComponent(id));
          if(!data || data.ok === false){
            setScriptsHint((data && data.error) || "script not found");
            return;
          }
          const script = data.script || {};
          const title = document.getElementById("scriptDetailTitle");
          const blurb = document.getElementById("scriptDetailBlurb");
          if(title){ title.textContent = script.title || script.relPath || id; }
          if(blurb){ blurb.textContent = (script.blurb || "No description yet.") + " · " + (script.knobCount || 0) + " knobs"; }
          const sampleEl = document.getElementById("scriptSampleCommand");
          if(sampleEl){ sampleEl.textContent = script.sampleCommand || "No sample command yet. Scan again after knobs are known."; }
          const yamlEl = document.getElementById("scriptLinkedYaml");
          if(yamlEl){
            const linked = Array.isArray(script.linkedConfigs) ? script.linkedConfigs : [];
            yamlEl.textContent = linked.length
              ? ("Linked YAML: " + linked.map((item)=>item.relPath).join(", "))
              : "No linked YAML configs.";
          }
          if(mode !== "poll"){
            renderScriptKnobs(script.knobs || []);
          }
          renderScriptRuns(data.runs || []);
          if(mode === "open"){
            scriptProposal = null;
            const preview = document.getElementById("scriptPreview");
            if(preview){ preview.textContent = "Propose a command first."; }
          }
        } catch (err) {
          setScriptsHint("Detail failed: " + ((err && err.message) ? err.message : String(err)));
        }
      }
      async function pollScriptSession(sessionId, kind){
        for(let i = 0; i < 180; i += 1){
          const data = await fetch(withToken("/api/scripts/session-result?kind=" + encodeURIComponent(kind) + "&sessionId=" + encodeURIComponent(sessionId) + "&scriptId=" + encodeURIComponent(selectedScriptId))).then((r)=>r.json());
          if(data && data.ready){
            return data;
          }
          if(data && data.ok === false){
            throw new Error(data.error || "session failed");
          }
          await new Promise((resolve)=>setTimeout(resolve, 1000));
        }
        throw new Error("timed out waiting for the agent");
      }
      async function inspectSelectedScript(){
        if(!selectedScriptId){ setScriptsHint("Select a script first."); return; }
        try {
          const started = await fetch(withToken("/api/scripts/inspect"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: selectedScriptId }),
          }).then((r)=>r.json());
          if(!started || !started.ok){
            setScriptsHint("Inspect failed: " + ((started && started.error) || "unknown"));
            return;
          }
          setPane1Tab("trace");
          openPane1TraceStream(started.sessionId, true);
          setScriptsHint("Refreshing knobs… watch Trace.");
          const result = await pollScriptSession(started.sessionId, "inspect");
          await loadScriptDetail(selectedScriptId, "knobs");
          setScriptsHint("Knobs updated (" + ((result.script && result.script.knobCount) || 0) + ").");
        } catch (err) {
          setScriptsHint("Inspect failed: " + ((err && err.message) ? err.message : String(err)));
        }
      }
      async function proposeSelectedScript(){
        if(!selectedScriptId){ setScriptsHint("Select a script first."); return; }
        const intent = currentScriptIntent();
        try {
          const started = await fetch(withToken("/api/scripts/propose"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: selectedScriptId, intent: intent }),
          }).then((r)=>r.json());
          if(!started || !started.ok){
            setScriptsHint("Propose failed: " + ((started && started.error) || "unknown"));
            return;
          }
          setPane1Tab("trace");
          openPane1TraceStream(started.sessionId, true);
          setScriptsHint("Proposing command… confirm after Trace finishes.");
          const result = await pollScriptSession(started.sessionId, "propose");
          scriptProposal = result.proposed || null;
          const preview = document.getElementById("scriptPreview");
          if(preview){ preview.textContent = result.preview || JSON.stringify(scriptProposal, null, 2); }
          await loadScriptDetail(selectedScriptId, "poll");
          setScriptsHint("Review the command preview, then Run.");
        } catch (err) {
          setScriptsHint("Propose failed: " + ((err && err.message) ? err.message : String(err)));
        }
      }
      async function runSelectedScript(){
        if(!selectedScriptId){ setScriptsHint("Select a script first."); return; }
        if(!scriptProposal || !Array.isArray(scriptProposal.argv)){
          setScriptsHint("Propose and confirm a command first.");
          return;
        }
        const intent = currentScriptIntent();
        try {
          const data = await fetch(withToken("/api/scripts/run"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: selectedScriptId,
              intent: intent,
              argv: scriptProposal.argv,
              cwd: scriptProposal.cwd,
              env: scriptProposal.env,
              notes: scriptProposal.notes,
            }),
          }).then((r)=>r.json());
          if(!data || !data.ok){
            setScriptsHint("Run failed: " + ((data && data.error) || "unknown"));
            return;
          }
          activeScriptRunId = data.run && data.run.id;
          setPane1Tab("trace");
          if(data.sessionId){ openPane1TraceStream(data.sessionId, true); }
          setScriptsHint("Running. Stop sends SIGINT first. Insight appears when it finishes.");
          await loadScriptDetail(selectedScriptId, "poll");
        } catch (err) {
          setScriptsHint("Run failed: " + ((err && err.message) ? err.message : String(err)));
        }
      }
      async function stopSelectedScript(){
        if(!activeScriptRunId){ setScriptsHint("No active guided run."); return; }
        try {
          const data = await fetch(withToken("/api/scripts/runs/" + encodeURIComponent(activeScriptRunId) + "/stop"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: "{}",
          }).then((r)=>r.json());
          setScriptsHint(data && data.ok ? "Stop ladder started (SIGINT → TERM → KILL)." : ("Stop failed: " + ((data && data.error) || "unknown")));
        } catch (err) {
          setScriptsHint("Stop failed: " + ((err && err.message) ? err.message : String(err)));
        }
      }
      async function refreshManagedProcesses(){
        const list = document.getElementById("procList");
        const pre = document.getElementById("procLogPreview");
        if(!list){ return; }
        try {
          const data = await apiJson("/api/processes");
          const rows = (data && data.processes) || [];
          cachedManagedProcesses = Array.isArray(rows) ? rows : [];
          const q = String(document.getElementById("procFilterInput")?.value || "").trim().toLowerCase();
          const statusFilter = String(document.getElementById("procStatusFilter")?.value || "all").trim().toLowerCase();
          const filtered = cachedManagedProcesses.filter((p)=>{
            const statusOk = statusFilter === "all" ? true : String(p.status || "").toLowerCase() === statusFilter;
            if(!statusOk){ return false; }
            if(!q){ return true; }
            const hay = [
              String(p.label || ""),
              String(p.command || ""),
              String(p.cwd || ""),
              ...(Array.isArray(p.tags) ? p.tags.map((x)=>String(x)) : []),
            ].join(" ").toLowerCase();
            return hay.includes(q);
          });
          const tagCounts = new Map();
          for(const p of filtered){
            for(const t of (Array.isArray(p.tags) ? p.tags : [])){
              const key = String(t || "").trim();
              if(!key){ continue; }
              tagCounts.set(key, (tagCounts.get(key) || 0) + 1);
            }
          }
          const topTags = [...tagCounts.entries()]
            .sort((a,b)=>b[1]-a[1] || a[0].localeCompare(b[0]))
            .slice(0, 8)
            .map(([k,v])=>k + "×" + v)
            .join(", ");
          if(rows.length === 0){
            list.innerHTML = '<div class="procSub">No managed processes yet. Start one above (e.g., <code>npm run dev</code>).</div>';
            if(pre && !selectedManagedProcessId){ pre.textContent = "Select a process to inspect logs."; }
            return;
          }
          if(filtered.length === 0){
            list.innerHTML = '<div class="procSub">No processes match the current filters.</div>';
            return;
          }
          list.innerHTML = (topTags ? ('<div class="procSub" style="margin:2px 2px 6px 2px">Top tags: ' + escHtml(topTags) + "</div>") : "") + filtered.map(function(p){
            const running = p.status === "running";
            const selected = selectedManagedProcessId === p.id;
            const tags = Array.isArray(p.tags) && p.tags.length ? (" [" + p.tags.join(", ") + "]") : "";
            const ended = p.endedAt ? (" · ended " + escHtml(String(p.endedAt))) : "";
            const last = p.lastOutput ? ('<div class="procSub">↳ ' + escHtml(String(p.lastOutput).slice(0, 120)) + "</div>") : "";
            return '<div class="procCard' + (selected ? ' selected' : '') + '">' +
              '<div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;flex-wrap:wrap">' +
                '<div style="min-width:220px;flex:1">' +
                  '<div class="procTitle">' + escHtml(p.label || "(unnamed)") + ' <span class="procSub">(' + escHtml(p.status) + ')</span></div>' +
                  '<div class="procSub">' + escHtml(p.command || "") + tags + '</div>' +
                  '<div class="procSub">cwd: ' + escHtml(p.cwd || "") + ' · started ' + escHtml(String(p.startedAt || "")) + ended + '</div>' +
                  last +
                "</div>" +
                '<div style="display:flex;gap:6px;align-items:center">' +
                  '<button type="button" class="reconnect" onclick="viewManagedProcessLog(&quot;' + escHtml(p.id) + '&quot;)">Logs</button>' +
                  (running ? ('<button type="button" class="reconnect" onclick="stopManagedProcess(&quot;' + escHtml(p.id) + '&quot;)">Stop</button>') : "") +
                "</div>" +
              "</div>" +
            "</div>";
          }).join("");
        } catch (err) {
          list.textContent = "Failed to load managed processes: " + ((err && err.message) ? err.message : String(err));
        }
      }
      async function startManagedProcess(){
        const cmdEl = document.getElementById("procCommandInput");
        const labelEl = document.getElementById("procLabelInput");
        const tagsEl = document.getElementById("procTagsInput");
        const hint = document.getElementById("procHint");
        const btn = document.getElementById("btnProcStart");
        const command = (cmdEl && cmdEl.value || "").trim();
        if(!command){
          if(hint){ hint.textContent = "Enter a command first (example: npm run dev)."; }
          return;
        }
        if(btn){ btn.disabled = true; }
        try {
          const tags = String(tagsEl && tagsEl.value || "")
            .split(",")
            .map((x)=>x.trim())
            .filter(Boolean);
          const payload = {
            command: command,
            label: String(labelEl && labelEl.value || "").trim(),
            tags: tags,
          };
          const data = await fetch(withToken("/api/processes/start"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          }).then((r)=>r.json());
          if(!data || data.ok === false){
            if(hint){ hint.textContent = "Start failed: " + ((data && data.error) || "unknown error"); }
            return;
          }
          if(hint){ hint.textContent = "Started: " + (data.process && data.process.label ? data.process.label : command); }
          if(labelEl){ labelEl.value = ""; }
          if(tagsEl){ tagsEl.value = ""; }
          selectedManagedProcessId = data.process && data.process.id ? data.process.id : null;
          await refreshManagedProcesses();
          if(selectedManagedProcessId){
            await refreshManagedProcessLog(selectedManagedProcessId);
          }
        } catch (err) {
          if(hint){ hint.textContent = "Start failed: " + ((err && err.message) ? err.message : String(err)); }
        } finally {
          if(btn){ btn.disabled = false; }
        }
      }
      function openGraphOverlay(){
        const graphEl = document.getElementById("pane2Graph");
        const hint = document.getElementById("graphHint");
        if(!graphEl){ return; }
        graphOverlayOpen = true;
        closeGraphFocusModal();
        resetGraphExplorerState();
        graphEl.classList.remove("isHidden");
        graphEl.classList.add("graphOverlayOpen");
        graphEl.setAttribute("aria-hidden", "false");
        document.body.classList.add("graphOverlayActive");
        if(hint){ hint.textContent = "Graph overlay opened. Main grid state is unchanged."; }
        void refreshGraphErd();
      }
      function closeGraphOverlay(){
        const graphEl = document.getElementById("pane2Graph");
        if(!graphEl){ return; }
        graphOverlayOpen = false;
        closeGraphFocusModal();
        resetGraphExplorerState();
        graphEl.classList.remove("graphOverlayOpen");
        document.body.classList.remove("graphOverlayActive");
        if(pane2Mode !== "graph"){
          graphEl.classList.add("isHidden");
          graphEl.setAttribute("aria-hidden", "true");
        }
      }
      function applyGraphViewBox(w, h){
        const svg = document.getElementById("graphCanvas");
        if(!svg) return;
        if(w !== undefined && h !== undefined){
          graphViewBox.x = 0;
          graphViewBox.y = 0;
          graphViewBox.w = w;
          graphViewBox.h = h;
          graphViewBox.baseW = w;
          graphViewBox.baseH = h;
        }
        svg.setAttribute("viewBox", graphViewBox.x + " " + graphViewBox.y + " " + graphViewBox.w + " " + graphViewBox.h);
        svg.style.width = "100%";
        svg.style.height = "100%";
        svg.removeAttribute("width");
        svg.removeAttribute("height");
      }
      function fitGraphViewToRenderedNodes(nodeIds, padding){
        const svg = document.getElementById("graphCanvas");
        if(!svg || !Array.isArray(nodeIds) || nodeIds.length === 0){ return; }
        const pad = typeof padding === "number" ? padding : 90;
        const ids = new Set(nodeIds.filter(Boolean));
        const rects = Array.from(svg.querySelectorAll(".graphNodeCard"))
          .filter((el)=>ids.has(el.getAttribute("data-node-id") || ""))
          .map((el)=>el.querySelector("rect"))
          .filter(Boolean);
        if(rects.length === 0){ return; }
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        rects.forEach((r)=>{
          const x = Number(r.getAttribute("x") || "0");
          const y = Number(r.getAttribute("y") || "0");
          const w = Number(r.getAttribute("width") || "0");
          const h = Number(r.getAttribute("height") || "0");
          minX = Math.min(minX, x);
          minY = Math.min(minY, y);
          maxX = Math.max(maxX, x + w);
          maxY = Math.max(maxY, y + h);
        });
        if(!Number.isFinite(minX) || !Number.isFinite(minY)){ return; }
        graphViewBox.x = minX - pad;
        graphViewBox.y = minY - pad;
        graphViewBox.w = Math.max(420, (maxX - minX) + pad * 2);
        graphViewBox.h = Math.max(280, (maxY - minY) + pad * 2);
        applyGraphViewBox();
      }
      
      function initGraphCanvasInteractions(){
        const wrap = document.querySelector(".graphCanvasWrap");
        if(!wrap) return;
        wrap.addEventListener("mousedown", (e) => {
          if(e.target && e.target.closest && e.target.closest(".graphNodeHotspot, .graphNodeCard, button, a, summary")){ return; }
          graphDrag.active = true;
          graphDrag.startX = e.clientX;
          graphDrag.startY = e.clientY;
          graphDrag.initX = graphViewBox.x;
          graphDrag.initY = graphViewBox.y;
        });
        window.addEventListener("mousemove", (e) => {
          if(!graphDrag.active) return;
          const svg = document.getElementById("graphCanvas");
          if(!svg) return;
          const rect = svg.getBoundingClientRect();
          const scaleX = graphViewBox.w / rect.width;
          const scaleY = graphViewBox.h / rect.height;
          const dx = (e.clientX - graphDrag.startX) * scaleX;
          const dy = (e.clientY - graphDrag.startY) * scaleY;
          graphViewBox.x = graphDrag.initX - dx;
          graphViewBox.y = graphDrag.initY - dy;
          applyGraphViewBox();
        });
        window.addEventListener("mouseup", () => {
          graphDrag.active = false;
        });
        wrap.addEventListener("wheel", (e) => {
          e.preventDefault();
          const svg = document.getElementById("graphCanvas");
          if(!svg) return;
          const rect = svg.getBoundingClientRect();
          
          const mouseX = e.clientX - rect.left;
          const mouseY = e.clientY - rect.top;
          
          const svgX = graphViewBox.x + (mouseX / rect.width) * graphViewBox.w;
          const svgY = graphViewBox.y + (mouseY / rect.height) * graphViewBox.h;
          
          let zoomFactor = e.deltaY > 0 ? 1.1 : 0.9;
          if(graphViewBox.baseW > 0){
            const minFactor = Math.max(
              (graphViewBox.baseW * 0.2) / graphViewBox.w,
              graphViewBox.baseH > 0 ? (graphViewBox.baseH * 0.2) / graphViewBox.h : 0,
            );
            const maxFactor = Math.min(
              (graphViewBox.baseW * 6) / graphViewBox.w,
              graphViewBox.baseH > 0 ? (graphViewBox.baseH * 6) / graphViewBox.h : Infinity,
            );
            zoomFactor = Math.max(minFactor, Math.min(maxFactor, zoomFactor));
          }
          
          graphViewBox.w *= zoomFactor;
          graphViewBox.h *= zoomFactor;
          
          graphViewBox.x = svgX - (mouseX / rect.width) * graphViewBox.w;
          graphViewBox.y = svgY - (mouseY / rect.height) * graphViewBox.h;
          
          applyGraphViewBox();
        }, { passive: false });
      }

      function resetGraphExplorerState(){
        window.__graphSelectedFnId = "";
        graphFocusState = {
          fileNodeId: null,
          fileNodeName: "",
          fileNodePath: "",
          functionNodeId: null,
          localDeps: false,
          externalSeedIds: [],
          functions: [],
          displayNodes: [],
          displayEdges: [],
        };
        const hint = document.getElementById("graphExplorerHint");
        const file = document.getElementById("graphSelectedFile");
        const list = document.getElementById("graphFunctionList");
        const filter = document.getElementById("graphFunctionFilter");
        const panel = document.getElementById("graphExplorerPanel");
        const index = document.getElementById("graphIndexTree");
        const depsBtn = document.getElementById("btnGraphLocalDeps");
        const extBtn = document.getElementById("btnGraphExternalDeps");
        const resetBtn = document.getElementById("btnGraphFocusReset");
        const backBtn = document.getElementById("btnGraphBack");
        const clearFocusBtn = document.getElementById("btnGraphClearFocus");
        if(hint){ hint.textContent = "Use the technical index or click a file node to list functions. Double-click to isolate connections."; }
        if(file){ file.textContent = ""; file.style.display = "none"; }
        if(list){ list.innerHTML = ""; }
        if(filter){ filter.value = ""; }
        if(index){ index.innerHTML = '<p class="graphExplorerMuted">Technical index loads with the graph.</p>'; }
        if(depsBtn){
          depsBtn.textContent = "Show local dependencies";
          depsBtn.disabled = true;
        }
        if(extBtn){ extBtn.disabled = true; }
        if(resetBtn){ resetBtn.disabled = true; }
        if(clearFocusBtn){ clearFocusBtn.disabled = true; }
        if(backBtn){ backBtn.style.display = "none"; }
        if(panel){ panel.classList.remove("open"); }
      }
      function parseFunctionMeta(fn){
        const signature = String(fn.signature || "");
        const isAsync = /\basync\b/i.test(signature) || /\basync\b/i.test(String(fn.summaryEn || ""));
        const isExported = /\bexport\b/i.test(signature) || /\bentrypoint\b/i.test(String(fn.descriptionEn || ""));
        const argMatch = signature.match(/\(([^)]*)\)/);
        const argCount = argMatch && argMatch[1].trim()
          ? argMatch[1].split(",").map((s)=>s.trim()).filter(Boolean).length
          : 0;
        const complexity = Math.max(1, Math.min(10, 2 + argCount + (isAsync ? 1 : 0) + (String(fn.descriptionEn || "").length > 90 ? 1 : 0)));
        return { isAsync, isExported, complexity };
      }
      function renderFunctionList(){
        const list = document.getElementById("graphFunctionList");
        const filter = document.getElementById("graphFunctionFilter");
        const panel = document.getElementById("graphExplorerPanel");
        if(!list || !filter){ return; }
        const q = String(filter.value || "").trim().toLowerCase();
        const rows = (graphFocusState.functions || []).filter((fn)=>String(fn.name || "").toLowerCase().includes(q));
        if(!rows.length){
          list.innerHTML = "<li class='graphExplorerMuted'>No functions match this filter.</li>";
          return;
        }
        list.innerHTML = rows.map((fn)=>{
          const meta = parseFunctionMeta(fn);
          const icon = meta.isAsync ? "◷" : meta.isExported ? "↗" : "·";
          return (
            '<li>' +
              '<button type="button" class="graphFnBtn' + (graphFocusState.functionNodeId === fn.id ? " active" : "") + '" data-fn-id="' + escHtml(fn.id) + '">' +
                '<div class="graphFnMetaRow">' +
                  '<span class="graphFnName"><span>' + icon + '</span><span>' + escHtml(fn.name || fn.id) + '</span></span>' +
                  '<span class="graphTag">C' + meta.complexity + '</span>' +
                '</div>' +
                '<div class="graphFnSub">' +
                  '<span class="graphExplorerMuted">' + (meta.isExported ? "exported" : "local") + (meta.isAsync ? " · async" : "") + '</span>' +
                  '<span class="graphTag">' + (fn.signature ? String(fn.signature).slice(0, 26).replace(/"/g, "") : "helper") + '</span>' +
                '</div>' +
              '</button>' +
              '<div style="display:flex;justify-content:flex-end;margin-top:4px">' +
                '<button type="button" class="graphJumpBtn" data-copy-path-id="' + escHtml(fn.id) + '">Copy Path</button>' +
              '</div>' +
            '</li>'
          );
        }).join("");
        list.querySelectorAll(".graphFnBtn").forEach((btn)=>{
          btn.addEventListener("click",()=>{
            const fnId = btn.getAttribute("data-fn-id");
            if(!fnId){ return; }
            graphFocusState.functionNodeId = fnId;
            window.__graphSelectedFnId = fnId;
            graphFocusState.localDeps = true;
            if(!graphFocusState.externalSeedIds.includes(fnId)){
              graphFocusState.externalSeedIds.push(fnId);
            }
            const depsBtn = document.getElementById("btnGraphLocalDeps");
            const extBtn = document.getElementById("btnGraphExternalDeps");
            const resetBtn = document.getElementById("btnGraphFocusReset");
            const clearFocusBtn = document.getElementById("btnGraphClearFocus");
            if(depsBtn){ depsBtn.textContent = "Hide local dependencies"; depsBtn.disabled = false; }
            if(extBtn){ extBtn.disabled = false; }
            if(resetBtn){ resetBtn.disabled = false; }
            if(clearFocusBtn){ clearFocusBtn.disabled = false; }
            renderFunctionList();
            rebuildFocusedGraphAndRender();
          });
          btn.addEventListener("dblclick",(event)=>{
            event.preventDefault();
            const fnId = btn.getAttribute("data-fn-id");
            if(fnId){ void openGraphFocusModalForNode(fnId); }
          });
        });
        list.querySelectorAll("[data-copy-path-id]").forEach((btn)=>{
          btn.addEventListener("click", async (event)=>{
            event.stopPropagation();
            const path = graphFocusState.fileNodePath || "";
            if(path){
              const hint = document.getElementById("graphExplorerHint");
              try{
                await copyTextToClipboard(path);
                if(hint){ hint.textContent = "Copied path: " + path; }
                const prev = btn.textContent;
                btn.textContent = "Copied";
                setTimeout(()=>{ btn.textContent = prev || "Copy Path"; }, 1200);
              } catch(err){
                if(hint){ hint.textContent = "Failed to copy path: " + ((err && err.message) ? err.message : String(err)); }
                console.error("[graph-copy-path] failed", err);
              }
            }
          });
        });
      }
      async function copyTextToClipboard(text){
        if(navigator.clipboard && navigator.clipboard.writeText){
          await navigator.clipboard.writeText(text);
          return;
        }
        const el = document.createElement("textarea");
        el.value = text;
        el.setAttribute("readonly", "readonly");
        el.style.position = "fixed";
        el.style.left = "-9999px";
        document.body.appendChild(el);
        el.select();
        try{
          if(!document.execCommand("copy")){
            throw new Error("clipboard API unavailable");
          }
        } finally {
          document.body.removeChild(el);
        }
      }
      function buildFileBreadcrumb(absPath){
        if(!absPath){ return ""; }
        const parts = String(absPath).split("/").filter(Boolean);
        const tail = parts.slice(-3);
        return tail.join(" > ");
      }
      function symbolFileRelFromId(symbolId){
        const raw = String(symbolId || "");
        if(!raw.startsWith("symbol::")){ return ""; }
        const rest = raw.slice("symbol::".length);
        const hashIdx = rest.indexOf("#");
        return hashIdx >= 0 ? rest.slice(0, hashIdx) : "";
      }
      function symbolFileNodeId(symbolId){
        const rel = symbolFileRelFromId(symbolId);
        return rel ? ("file::" + rel) : "";
      }
      function mergeGraphData(baseNodes, baseEdges, addNodes, addEdges){
        const nodeById = new Map((baseNodes || []).map((n)=>[n.id, n]));
        (addNodes || []).forEach((n)=>{ if(n && n.id && !nodeById.has(n.id)){ nodeById.set(n.id, n); } });
        const edgeById = new Map((baseEdges || []).map((e)=>[e.id, e]));
        (addEdges || []).forEach((e)=>{
          if(!e){ return; }
          const key = e.id || (e.fromId + "::" + e.kind + "::" + e.toId);
          if(!edgeById.has(key)){ edgeById.set(key, { ...e, id: key }); }
        });
        return { nodes: Array.from(nodeById.values()), edges: Array.from(edgeById.values()) };
      }
      function selectGraphSymbol(symbolId){
        const byId = new Map((graphNodeCache.nodes || []).map((n)=>[n.id, n]));
        const symbol = byId.get(symbolId);
        if(!symbol || symbol.kind !== "Symbol"){ return; }
        const fileId = symbolFileNodeId(symbolId);
        const fileNode = byId.get(fileId);
        if(fileId && fileNode){
          graphFocusState.fileNodeId = fileId;
          graphFocusState.fileNodeName = fileNode.name || fileId;
          graphFocusState.fileNodePath = fileNode.path ? String(fileNode.path) : "";
          graphFocusState.functions = (graphFocusState.functions || []).some((fn)=>fn.id === symbolId)
            ? graphFocusState.functions
            : graphFocusState.functions.concat([symbol]);
        }
        graphFocusState.functionNodeId = symbolId;
        window.__graphSelectedFnId = symbolId;
        graphFocusState.localDeps = true;
        if(!graphFocusState.externalSeedIds.includes(symbolId)){
          graphFocusState.externalSeedIds.push(symbolId);
        }
        const depsBtn = document.getElementById("btnGraphLocalDeps");
        const extBtn = document.getElementById("btnGraphExternalDeps");
        const resetBtn = document.getElementById("btnGraphFocusReset");
        const clearFocusBtn = document.getElementById("btnGraphClearFocus");
        if(depsBtn){ depsBtn.textContent = "Hide local dependencies"; depsBtn.disabled = false; }
        if(extBtn){ extBtn.disabled = false; }
        if(resetBtn){ resetBtn.disabled = false; }
        if(clearFocusBtn){ clearFocusBtn.disabled = false; }
        renderFunctionList();
        rebuildFocusedGraphAndRender();
      }
      function renderTechnicalIndexTree(nodes, edges){
        const rootEl = document.getElementById("graphIndexTree");
        if(!rootEl){ return; }
        if(graphViewMode !== "technical"){
          rootEl.innerHTML = '<p class="graphExplorerMuted">Switch to Technical View to browse files and symbols.</p>';
          return;
        }
        const technicalNodes = (nodes || []).filter((n)=>n && (n.kind === "Project" || n.kind === "Module" || n.kind === "File" || n.kind === "Symbol"));
        const byId = new Map(technicalNodes.map((n)=>[n.id, n]));
        const childMap = new Map();
        const parentByChild = new Map();
        technicalNodes.forEach((n)=>childMap.set(n.id, []));
        (edges || []).forEach((e)=>{
          if(!e || e.kind !== "contains" || !byId.has(e.fromId) || !byId.has(e.toId)){ return; }
          childMap.get(e.fromId).push(e.toId);
          if(!parentByChild.has(e.toId)){ parentByChild.set(e.toId, e.fromId); }
        });
        childMap.forEach((arr)=>{
          arr.sort((a,b)=>{
            const na = byId.get(a);
            const nb = byId.get(b);
            const ka = (na && na.kind === "Symbol") ? 1 : 0;
            const kb = (nb && nb.kind === "Symbol") ? 1 : 0;
            if(ka !== kb){ return ka - kb; }
            return String((na && (na.name || na.path || na.id)) || a).localeCompare(String((nb && (nb.name || nb.path || nb.id)) || b));
          });
        });
        let roots = technicalNodes.filter((n)=>!parentByChild.has(n.id));
        if(!roots.length){ roots = technicalNodes.filter((n)=>n.kind !== "Symbol").slice(0, 50); }
        roots.sort((a,b)=>String(a.name || a.path || a.id).localeCompare(String(b.name || b.path || b.id)));
        const seen = new Set();
        function labelForNode(n){
          if(n.kind === "File" && n.path){ return String(n.path).split("/").slice(-2).join("/"); }
          return String(n.name || n.path || n.id);
        }
        function renderNode(id, depth){
          if(seen.has(id) || depth > 12){ return ""; }
          seen.add(id);
          const n = byId.get(id);
          if(!n){ return ""; }
          const children = childMap.get(id) || [];
          const label = escHtml(labelForNode(n));
          const kind = escHtml(n.kind || "Node");
          const attrs = ' data-index-node-id="' + escHtml(n.id || "") + '" data-index-kind="' + kind + '"';
          if(children.length){
            return '<details' + (depth < 2 ? " open" : "") + '><summary><span role="button" tabindex="0" class="graphIndexItem"' + attrs + '><span class="graphIndexKind">' + kind + '</span>' + label + '</span></summary>' +
              children.map((childId)=>renderNode(childId, depth + 1)).join("") +
              '</details>';
          }
          return '<div style="margin-left:' + Math.min(24, depth * 8) + 'px"><button type="button" class="graphIndexItem"' + attrs + '><span class="graphIndexKind">' + kind + '</span>' + label + '</button></div>';
        }
        const html = roots.map((n)=>renderNode(n.id, 0)).join("");
        rootEl.innerHTML = html || '<p class="graphExplorerMuted">No technical file index found. Rebuild the graph to refresh it.</p>';
        rootEl.querySelectorAll(".graphIndexItem").forEach((btn)=>{
          btn.addEventListener("click",(event)=>{
            const nodeId = btn.getAttribute("data-index-node-id") || "";
            const kind = btn.getAttribute("data-index-kind") || "";
            const node = byId.get(nodeId);
            if(kind === "File" && nodeId){
              void loadFunctionsForFile(nodeId, node ? (node.name || node.path || nodeId) : nodeId);
            } else if(kind === "Symbol" && nodeId){
              selectGraphSymbol(nodeId);
            } else if(nodeId){
              window.__graphSelectedFnId = (window.__graphSelectedFnId === nodeId) ? "" : nodeId;
              const svgNode = document.querySelector('[data-node-id="' + CSS.escape(nodeId) + '"]');
              if(svgNode){ svgNode.classList.toggle("graphNodeFocus"); }
              void expandGraphNeighborhood(nodeId);
            }
          });
          btn.addEventListener("dblclick",(event)=>{
            event.preventDefault();
            event.stopPropagation();
            const nodeId = btn.getAttribute("data-index-node-id") || "";
            if(nodeId){ void openGraphFocusModalForNode(nodeId); }
          });
        });
      }
      async function ensureGraphNodeNeighbors(nodeId){
        if(!nodeId){ return { ok: false, nodes: [], edges: [] }; }
        if(graphExpandedNodeIds.has(nodeId)){
          return { ok: true, nodes: graphNodeCache.nodes || [], edges: graphNodeCache.edges || [] };
        }
        try{
          const res = await apiJson("/api/graph/node/" + encodeURIComponent(nodeId) + "/neighbors");
          if(!res || !res.ok){ return res || { ok: false, nodes: [], edges: [] }; }
          const merged = mergeGraphData(graphNodeCache.nodes, graphNodeCache.edges, res.nodes || [], res.edges || []);
          graphNodeCache = { nodes: merged.nodes, edges: merged.edges };
          graphExpandedNodeIds.add(nodeId);
          return res;
        } catch(_err){
          return { ok: false, nodes: [], edges: [] };
        }
      }
      function formatGraphSummaryHint(loadedNodes, loadedEdges){
        const total = graphSummaryTotals.nodes
          ? " Graph has " + graphSummaryTotals.nodes + " node(s) and " + graphSummaryTotals.edges + " edge(s) total."
          : "";
        return "Showing neighborhood of " + loadedNodes + " node(s) and " + loadedEdges + " edge(s)." + total + " Click a node to expand; double-click to isolate connections.";
      }
      async function expandGraphNeighborhood(nodeId){
        if(!nodeId){ return; }
        await ensureGraphNodeNeighbors(nodeId);
        renderTechnicalIndexTree(graphNodeCache.nodes, graphNodeCache.edges);
        if(!graphFocusState.functionNodeId){
          renderGraphErd(graphNodeCache.nodes, graphNodeCache.edges);
        }
        const hint = document.getElementById("graphHint");
        if(hint){
          hint.textContent = formatGraphSummaryHint((graphNodeCache.nodes || []).length, (graphNodeCache.edges || []).length);
        }
      }
      async function loadTechnicalGraphSeed(){
        graphSummaryTotals = { nodes: 0, edges: 0 };
        const summaryRes = await apiJson("/api/graph/summary");
        if(summaryRes && summaryRes.ok && summaryRes.summary){
          graphSummaryTotals = {
            nodes: Number(summaryRes.summary.nodesTotal) || 0,
            edges: Number(summaryRes.summary.edgesTotal) || 0,
          };
        } else if(!summaryRes || !summaryRes.ok){
          return { ok: false, nodes: [], edges: [], error: (summaryRes && summaryRes.error) || "summary unavailable" };
        }
        const seedRes = await apiJson("/api/graph/technical-seed");
        if(!seedRes || !seedRes.ok){
          return { ok: false, nodes: [], edges: [], error: (seedRes && seedRes.error) || "technical seed unavailable" };
        }
        const seedNodes = seedRes.nodes || [];
        const seedEdges = seedRes.edges || [];
        graphNodeCache = { nodes: seedNodes, edges: seedEdges };
        return { ok: true, nodes: seedNodes, edges: seedEdges, error: null };
      }
      function collectNodeConnectionGraph(nodeId){
        const allNodes = graphNodeCache.nodes || [];
        const allEdges = graphNodeCache.edges || [];
        const byId = new Map(allNodes.map((n)=>[n.id, n]));
        const focus = byId.get(nodeId);
        if(!focus){ return { nodes: [], edges: [], focus: null }; }
        const nodeIds = new Set([nodeId]);
        const edges = [];
        allEdges.forEach((e)=>{
          if(!e || !byId.has(e.fromId) || !byId.has(e.toId)){ return; }
          if(e.fromId === nodeId || e.toId === nodeId){
            edges.push(e);
            nodeIds.add(e.fromId);
            nodeIds.add(e.toId);
          }
        });
        if(focus.kind === "Symbol"){
          const fileId = symbolFileNodeId(nodeId);
          const fileNode = byId.get(fileId);
          if(fileNode){
            nodeIds.add(fileId);
            const contain = allEdges.find((e)=>e.kind === "contains" && e.fromId === fileId && e.toId === nodeId);
            edges.push(contain || { id: fileId + "::contains::" + nodeId, fromId: fileId, toId: nodeId, kind: "contains" });
          }
        }
        return {
          nodes: Array.from(nodeIds).map((id)=>byId.get(id)).filter(Boolean),
          edges: edges.filter(Boolean),
          focus,
        };
      }
      function renderFocusModalGraph(nodes, edges, focusId){
        const svg = document.getElementById("graphFocusModalCanvas");
        if(!svg){ return; }
        if(!nodes.length){
          svg.innerHTML = '<text x="24" y="40" fill="#67e8f9" font-size="14">No connections found for this node.</text>';
          svg.setAttribute("viewBox", "0 0 900 520");
          return;
        }
        const prevMode = graphViewMode;
        const layout = computeLayeredLayout(nodes, edges, prevMode);
        svg.setAttribute("viewBox", "0 0 " + layout.width + " " + layout.height);
        const positions = layout.positions;
        const byId = new Map(nodes.map((n)=>[n.id, n]));
        const markerDefs =
          '<defs>' +
          '<marker id="graphFocusArrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">' +
          '<path d="M 0 0 L 10 5 L 0 10 z" fill="rgba(34,211,238,0.82)"></path>' +
          '</marker>' +
          '</defs>';
        const edgeSvg = (edges || []).map((e, idx)=>{
          const fp = positions.get(e.fromId);
          const tp = positions.get(e.toId);
          const fn = byId.get(e.fromId);
          const tn = byId.get(e.toId);
          if(!fp || !tp || !fn || !tn){ return ""; }
          const s = { ...fn, x: fp.x + fp.w / 2, y: fp.y + fp.h / 2, w: fp.w, h: fp.h };
          const t = { ...tn, x: tp.x + tp.w / 2, y: tp.y + tp.h / 2, w: tp.w, h: tp.h };
          const routed = edgePathWithRouting(s, t, idx);
          return '<path class="graphEdgePath" d="' + routed.d + '" stroke="' + edgeColor(e.kind) + '" stroke-width="1.8" fill="none" marker-end="url(#graphFocusArrow)"></path>';
        }).join("");
        const nodeSvg = (nodes || []).map((n)=>{
          const p = positions.get(n.id);
          if(!p){ return ""; }
          const rawTitle = String(n.name || n.path || n.id);
          const title = escHtml(rawTitle.length > 32 ? rawTitle.slice(0, 32) + "…" : rawTitle);
          const fill = nodeColor(n.kind);
          const active = n.id === focusId ? " graphNodeFocus" : "";
          return '<g class="graphNodeCard' + active + '">' +
            '<rect x="' + p.x + '" y="' + p.y + '" rx="10" ry="10" width="' + p.w + '" height="' + p.h + '" fill="rgba(0,0,0,0.92)" stroke="' + fill + '" stroke-width="1.6"></rect>' +
            '<rect x="' + p.x + '" y="' + p.y + '" rx="10" ry="10" width="' + p.w + '" height="22" fill="' + fill + '" fill-opacity="0.28"></rect>' +
            '<text x="' + (p.x + 10) + '" y="' + (p.y + 15) + '" fill="' + fill + '" font-size="10" font-weight="600" font-family="ui-monospace, Menlo, monospace">' + escHtml(n.kind || "Node").toUpperCase() + '</text>' +
            '<text x="' + (p.x + 10) + '" y="' + (p.y + 43) + '" fill="#e2e8f0" font-size="12" font-family="ui-sans-serif, system-ui">' + title + '</text>' +
            '</g>';
        }).join("");
        svg.innerHTML = markerDefs + '<g>' + edgeSvg + '</g><g>' + nodeSvg + '</g>';
      }
      async function openGraphFocusModalForNode(nodeId){
        const modal = document.getElementById("graphFocusModal");
        const title = document.getElementById("graphFocusTitle");
        const hint = document.getElementById("graphFocusModalHint");
        if(!modal || !nodeId){ return; }
        await ensureGraphNodeNeighbors(nodeId);
        const data = collectNodeConnectionGraph(nodeId);
        if(title){
          title.textContent = data.focus ? "Focused connections: " + (data.focus.name || data.focus.path || data.focus.id) : "Focused connections";
        }
        if(hint){
          hint.textContent = data.nodes.length + " node(s), " + data.edges.length + " direct connection(s). Double-click another graph node or index item to refocus.";
        }
        renderFocusModalGraph(data.nodes, data.edges, nodeId);
        modal.classList.remove("isHidden");
      }
      function closeGraphFocusModal(){
        const modal = document.getElementById("graphFocusModal");
        if(modal){ modal.classList.add("isHidden"); }
      }
      function collectLocalDependencyData(selectedFnId){
        const nearNodes = graphNodeCache.nodes || [];
        const nearEdges = graphNodeCache.edges || [];
        const symbolNodes = nearNodes.filter((n)=>n && n.kind === "Symbol");
        const byId = new Map(symbolNodes.map((n)=>[n.id, n]));
        const callEdges = nearEdges.filter((e)=>
          (e.kind === "calls" || e.kind === "consumes") &&
          (e.fromId === selectedFnId || e.toId === selectedFnId) &&
          byId.has(e.fromId) && byId.has(e.toId)
        );
        const depIds = new Set([selectedFnId]);
        callEdges.forEach((e)=>{ depIds.add(e.fromId); depIds.add(e.toId); });
        const depNodes = symbolNodes.filter((n)=>depIds.has(n.id));
        return { nodes: depNodes, edges: callEdges };
      }
      function collectExternalDependencyData(seedFnId){
        const allNodes = graphNodeCache.nodes || [];
        const allEdges = graphNodeCache.edges || [];
        const byId = new Map(allNodes.map((n)=>[n.id, n]));
        const seedNode = byId.get(seedFnId);
        if(!seedNode){ return { nodes: [], edges: [] }; }
        const seedFileRel = symbolFileRelFromId(seedFnId);
        const relationEdges = allEdges.filter((e)=>
          (e.kind === "calls" || e.kind === "consumes") &&
          (e.fromId === seedFnId || e.toId === seedFnId)
        );
        const externalSymbolIds = new Set();
        relationEdges.forEach((e)=>{
          const other = e.fromId === seedFnId ? e.toId : e.fromId;
          const otherRel = symbolFileRelFromId(other);
          if(otherRel && otherRel !== seedFileRel){ externalSymbolIds.add(other); }
        });
        const externalSymbols = Array.from(externalSymbolIds).map((id)=>byId.get(id)).filter(Boolean);
        const addNodes = [seedNode].concat(externalSymbols);
        const addEdges = relationEdges.filter((e)=>externalSymbolIds.has(e.fromId) || externalSymbolIds.has(e.toId));
        externalSymbols.forEach((sym)=>{
          const fileId = symbolFileNodeId(sym.id);
          const fileNode = byId.get(fileId);
          if(fileNode){ addNodes.push(fileNode); }
          const hasContain = allEdges.some((e)=>e.kind === "contains" && e.fromId === fileId && e.toId === sym.id);
          if(hasContain){
            const contain = allEdges.find((e)=>e.kind === "contains" && e.fromId === fileId && e.toId === sym.id);
            if(contain){ addEdges.push(contain); }
          } else if(fileId){
            addEdges.push({
              id: fileId + "::contains::" + sym.id,
              fromId: fileId,
              toId: sym.id,
              kind: "contains",
              summaryEn: "File contains symbol",
            });
          }
        });
        return { nodes: addNodes, edges: addEdges };
      }
      function bindFocusedSymbolSelection(displayNodes){
        const svg = document.getElementById("graphCanvas");
        const focusHint = document.getElementById("graphExplorerHint");
        if(!svg){ return; }
        const byId = new Map((displayNodes || []).map((n)=>[n.id, n]));
        svg.querySelectorAll(".graphNodeHotspot").forEach((el)=>{
          el.addEventListener("click",()=>{
            const nodeId = el.getAttribute("data-node-id") || "";
            const node = byId.get(nodeId);
            if(!node || node.kind !== "Symbol"){ return; }
            graphFocusState.functionNodeId = node.id;
            window.__graphSelectedFnId = node.id;
            graphFocusState.localDeps = true;
            if(!graphFocusState.externalSeedIds.includes(node.id)){
              graphFocusState.externalSeedIds.push(node.id);
            }
            const extBtn = document.getElementById("btnGraphExternalDeps");
            if(extBtn){ extBtn.disabled = false; }
            if(focusHint){
              focusHint.textContent = "Selected function " + (node.name || node.id) + ". Auto-expanded local + one-degree external dependencies.";
            }
            rebuildFocusedGraphAndRender();
          });
        });
      }
      function rebuildFocusedGraphAndRender(){
        if(!graphFocusState.fileNodeId || !graphFocusState.functionNodeId){ return; }
        const byId = new Map((graphNodeCache.nodes || []).map((n)=>[n.id, n]));
        const selectedFile = byId.get(graphFocusState.fileNodeId);
        const selectedFn = byId.get(graphFocusState.functionNodeId);
        if(!selectedFile || !selectedFn){ return; }
        let merged = mergeGraphData(
          [selectedFile, selectedFn],
          [{
            id: selectedFile.id + "::contains::" + selectedFn.id,
            fromId: selectedFile.id,
            toId: selectedFn.id,
            kind: "contains",
            summaryEn: "File contains selected function",
          }],
          [],
          [],
        );
        if(graphFocusState.localDeps){
          const local = collectLocalDependencyData(selectedFn.id);
          merged = mergeGraphData(merged.nodes, merged.edges, local.nodes, local.edges);
        }
        (graphFocusState.externalSeedIds || []).forEach((seedId)=>{
          const ext = collectExternalDependencyData(seedId);
          merged = mergeGraphData(merged.nodes, merged.edges, ext.nodes, ext.edges);
        });
        graphFocusState.displayNodes = merged.nodes;
        graphFocusState.displayEdges = merged.edges;
        renderGraphErd(merged.nodes, merged.edges, { focused: true });
        bindFocusedSymbolSelection(merged.nodes);
        setTimeout(()=>{
          const focusIds = (merged.nodes || []).filter((n)=>n && (n.kind === "File" || n.kind === "Symbol")).map((n)=>n.id);
          fitGraphViewToRenderedNodes(focusIds, graphFocusState.localDeps ? 120 : 100);
        }, 0);
      }
      function computeAncestorPath(fileNodeId, nodes, edges){
        const byId = new Map((nodes || []).map((n)=>[n.id, n]));
        const parentEdgeByChild = new Map();
        (edges || []).forEach((e)=>{
          if(e.kind === "contains" && byId.has(e.fromId) && byId.has(e.toId)){
            parentEdgeByChild.set(e.toId, e);
          }
        });
        const nodeIds = new Set([fileNodeId]);
        const edgeIds = new Set();
        let cur = fileNodeId;
        while(parentEdgeByChild.has(cur)){
          const e = parentEdgeByChild.get(cur);
          edgeIds.add(e.id);
          nodeIds.add(e.fromId);
          cur = e.fromId;
        }
        return { nodeIds, edgeIds };
      }
      async function loadFunctionsForFile(fileNodeId, fileNodeName){
        const hint = document.getElementById("graphExplorerHint");
        const file = document.getElementById("graphSelectedFile");
        const list = document.getElementById("graphFunctionList");
        const filter = document.getElementById("graphFunctionFilter");
        const panel = document.getElementById("graphExplorerPanel");
        const depsBtn = document.getElementById("btnGraphLocalDeps");
        const resetBtn = document.getElementById("btnGraphFocusReset");
        const backBtn = document.getElementById("btnGraphBack");
        const clearFocusBtn = document.getElementById("btnGraphClearFocus");
        if(!list){ return; }
        const fileNode = (graphNodeCache.nodes || []).find((n)=>n.id === fileNodeId);
        graphFocusState.fileNodeId = fileNodeId;
        graphFocusState.fileNodeName = fileNodeName || "";
        graphFocusState.fileNodePath = fileNode && fileNode.path ? String(fileNode.path) : "";
        graphFocusState.functionNodeId = null;
        graphFocusState.localDeps = false;
        graphFocusState.externalSeedIds = [];
        graphFocusState.functions = [];
        if(panel){ panel.classList.add("open"); }
        if(backBtn){ backBtn.style.display = "inline-block"; }
        if(resetBtn){ resetBtn.disabled = true; }
        if(clearFocusBtn){ clearFocusBtn.disabled = false; }
        if(file){
          file.textContent = buildFileBreadcrumb(graphFocusState.fileNodePath || fileNodeName);
          file.style.display = "inline-flex";
        }
        if(hint){ hint.textContent = "Loading functions from selected file..."; }
        list.innerHTML = "";
        if(filter){ filter.value = ""; }
        try{
          const res = await ensureGraphNodeNeighbors(fileNodeId);
          if(!res.ok){
            if(hint){ hint.textContent = "Failed to load file functions: " + (res.error || "unknown"); }
            return;
          }
          const byId = new Map((graphNodeCache.nodes || []).map((n)=>[n.id, n]));
          const functions = (graphNodeCache.edges || [])
            .filter((e)=>e.kind === "contains" && e.fromId === fileNodeId)
            .map((e)=>byId.get(e.toId))
            .filter((n)=>n && n.kind === "Symbol");
          if(!functions.length){
            if(hint){ hint.textContent = "No function symbols found for this file."; }
            list.innerHTML = "<li class='graphExplorerMuted'>No functions detected.</li>";
            return;
          }
          functions.sort((a,b)=>String(a.name || a.id).localeCompare(String(b.name || b.id)));
          graphFocusState.functions = functions;
          renderFunctionList();
          if(filter){
            filter.oninput = ()=>renderFunctionList();
          }
          const pathCtx = computeAncestorPath(fileNodeId, graphNodeCache.nodes, graphNodeCache.edges);
          const svg = document.getElementById("graphCanvas");
          if(svg){
            svg.querySelectorAll(".graphNodeCard, .graphEdgePath").forEach((el)=>el.classList.remove("graphNodeDimmed"));
            svg.querySelectorAll(".graphNodeCard").forEach((el)=>{
              const id = el.getAttribute("data-node-id");
              if(!id || pathCtx.nodeIds.has(id)){ return; }
              el.classList.add("graphNodeDimmed");
            });
            svg.querySelectorAll(".graphEdgePath").forEach((el)=>{
              const id = el.getAttribute("data-edge-id");
              if(!id || pathCtx.edgeIds.has(id)){ return; }
              el.classList.add("graphNodeDimmed");
            });
          }
          if(hint){ hint.textContent = "Select a function to focus graph on file -> function."; }
        } catch(err){
          if(hint){ hint.textContent = "Failed to load file functions: " + ((err && err.message) ? err.message : String(err)); }
        }
      }
      async function focusGraphFromNode(nodeId, nodeName){
        if(graphViewMode !== "technical" || !nodeId){ return; }
        closeGraphFocusModal();
        const node = (graphNodeCache.nodes || []).find((n)=>n.id === nodeId);
        if(!node){ return; }
        if(node.kind === "File"){
          await loadFunctionsForFile(nodeId, nodeName || node.name || node.path || node.id);
          return;
        }
        if(node.kind === "Symbol"){
          const fileId = symbolFileNodeId(nodeId);
          const fileNode = fileId ? (graphNodeCache.nodes || []).find((n)=>n.id === fileId) : null;
          if(fileId && fileNode){
            await loadFunctionsForFile(fileId, fileNode.name || fileNode.path || fileId);
          }
          selectGraphSymbol(nodeId);
        }
      }
      async function renderTechnicalFocusGraph(){
        if(!graphFocusState.fileNodeId || !graphFocusState.functionNodeId){ return; }
        window.__graphSelectedFnId = graphFocusState.functionNodeId;
        const hint = document.getElementById("graphHint");
        const focusHint = document.getElementById("graphExplorerHint");
        const svg = document.getElementById("graphCanvas");
        const legend = document.getElementById("graphLegend");
        if(!svg || !legend){ return; }
        const selectedFile = graphNodeCache.nodes.find((n)=>n.id === graphFocusState.fileNodeId);
        const selectedFn = graphNodeCache.nodes.find((n)=>n.id === graphFocusState.functionNodeId);
        if(!selectedFile || !selectedFn){
          if(focusHint){ focusHint.textContent = "Focused nodes are missing. Try rebuilding graph."; }
          return;
        }
        rebuildFocusedGraphAndRender();
        if(hint){
          hint.textContent = graphFocusState.localDeps
            ? "Focused view: file + function + local dependencies (arrows show direction)."
            : "Focused view: selected file and function.";
        }
        if(focusHint){
          focusHint.textContent = graphFocusState.localDeps
            ? "Connection types: Invokes, Invoked By, Consumes Output Of, Provides Output To. External one-degree links are included for selected seeds."
            : "Use 'Show local dependencies' to expand connected local functions.";
        }
      }
      function escHtml(value){
        return String(value == null ? "" : value)
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
      }
      function nodeColor(kind){
        const map = {
          // Technical kinds - cool palette
          Project: "#a78bfa",
          Module: "#60a5fa",
          File: "#22d3ee",
          Symbol: "#34d399",
          Workflow: "#f59e0b",
          Concept: "#f472b6",
          DataEntity: "#facc15",
          // Business kinds - warm palette
          BusinessGoal: "#f472b6",
          BusinessCapability: "#fb7185",
          BusinessProcess: "#f59e0b",
          BusinessStep: "#fbbf24",
          DataObject: "#facc15",
          ExternalActor: "#a78bfa",
        };
        return map[kind] || "#22d3ee";
      }
      function edgeColor(kind){
        const map = {
          contains: "rgba(34,211,238,0.45)",
          depends_on: "rgba(34,211,238,0.55)",
          calls: "rgba(34,211,238,0.62)",
          consumes: "rgba(34,211,238,0.78)",
          reads: "rgba(34,211,238,0.7)",
          writes: "rgba(255,45,45,0.7)",
          emits: "rgba(34,211,238,0.72)",
          drives: "rgba(255,45,45,0.65)",
          related_to: "rgba(34,211,238,0.72)",
          enables: "rgba(245,158,11,0.55)",
          achieves: "rgba(244,114,182,0.58)",
          triggers: "rgba(245,158,11,0.78)",
          flows_to: "rgba(34,211,238,0.72)",
          interacts_with: "rgba(167,139,250,0.68)",
          defines: "rgba(34,211,238,0.42)",
          implements: "rgba(34,211,238,0.5)",
        };
        return map[kind] || "rgba(34,211,238,0.4)";
      }
      function nodeSizeByKind(kind){
        if(kind === "File"){ return { w: 230, h: 72 }; }
        if(kind === "Symbol"){ return { w: 220, h: 68 }; }
        if(kind === "Module"){ return { w: 210, h: 64 }; }
        return { w: 210, h: 64 };
      }
      function nodeLane(kind){
        if(kind === "Project"){ return 0; }
        if(kind === "Module"){ return 1; }
        if(kind === "File"){ return 2; }
        if(kind === "Symbol"){ return 3; }
        if(kind === "Workflow" || kind === "Concept"){ return 4; }
        return 5;
      }
      function rectBoundaryPoint(node, tx, ty){
        const cx = node.x || 0;
        const cy = node.y || 0;
        const hw = (node.w || 200) / 2;
        const hh = (node.h || 64) / 2;
        const dx = tx - cx;
        const dy = ty - cy;
        if(dx === 0 && dy === 0){ return { x: cx, y: cy }; }
        const sx = Math.abs(dx) / hw;
        const sy = Math.abs(dy) / hh;
        const s = Math.max(sx, sy);
        return { x: cx + dx / s, y: cy + dy / s };
      }
      function edgePathWithRouting(source, target, edgeIdx){
        const sp = rectBoundaryPoint(source, target.x || 0, target.y || 0);
        const tp = rectBoundaryPoint(target, source.x || 0, source.y || 0);
        const mx = (sp.x + tp.x) / 2;
        const my = (sp.y + tp.y) / 2;
        const dx = tp.x - sp.x;
        const dy = tp.y - sp.y;
        const len = Math.max(1, Math.sqrt(dx * dx + dy * dy));
        const nx = -dy / len;
        const ny = dx / len;
        const baseOffset = Math.min(56, Math.max(18, len * 0.12));
        const signedOffset = baseOffset * ((edgeIdx % 2 === 0 ? 1 : -1) * (1 + Math.floor(edgeIdx / 2) * 0.35));
        const cx = mx + nx * signedOffset;
        const cy = my + ny * signedOffset;
        const d = "M " + sp.x + " " + sp.y + " Q " + cx + " " + cy + " " + tp.x + " " + tp.y;
        return { d, sp, tp, cx, cy, mx, my };
      }
      function parseEdgeConnectionLabel(edge){
        if(edge.kind === "calls"){
          return edge.fromId === (window.__graphSelectedFnId || "") ? "Invokes" : "Invoked By";
        }
        if(edge.kind === "consumes"){
          return edge.fromId === (window.__graphSelectedFnId || "") ? "Consumes Output Of" : "Provides Output To";
        }
        return "";
      }
      function stopGraphSimulation(){
        if(graphSimulation){
          try { graphSimulation.stop(); } catch(_e){}
          graphSimulation = null;
        }
      }
      function setupBoundsForce(width, height){
        let simNodes = [];
        function force(){
          const pad = 36;
          for(const n of simNodes){
            const hw = (n.w || 200) / 2;
            const hh = (n.h || 64) / 2;
            if((n.x || 0) < pad + hw) n.x = pad + hw;
            if((n.y || 0) < pad + hh) n.y = pad + hh;
            if((n.x || 0) > width - pad - hw) n.x = width - pad - hw;
            if((n.y || 0) > height - pad - hh) n.y = height - pad - hh;
          }
        }
        force.initialize = function(nodes){ simNodes = nodes; };
        return force;
      }
      function renderGraphErdStatic(nodes, edges){
        const svg = document.getElementById("graphCanvas");
        const legend = document.getElementById("graphLegend");
        const hoverCard = document.getElementById("graphHoverCard");
        if(!svg || !legend){ return; }
        if(hoverCard){ hoverCard.style.display = "none"; }
        if(!nodes || nodes.length === 0){
          svg.innerHTML = '<text x="24" y="40" fill="#67e8f9" font-size="14">No graph nodes yet. Click "Rebuild Graph".</text>';
          legend.innerHTML = "";
          return;
        }
        const layout = computeLayeredLayout(nodes, edges, graphViewMode);
        applyGraphViewBox(layout.width, layout.height);
        const markerDefs =
          '<defs>' +
          '<marker id="graphArrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">' +
          '<path d="M 0 0 L 10 5 L 0 10 z" fill="rgba(34,211,238,0.82)"></path>' +
          '</marker>' +
          "</defs>";
        const edgeSvg = (edges || []).map((e)=>{
          const from = layout.positions.get(e.fromId);
          const to = layout.positions.get(e.toId);
          if(!from || !to){ return ""; }
          const sx = from.x + from.w;
          const sy = from.y + (from.h / 2);
          const tx = to.x;
          const ty = to.y + (to.h / 2);
          const cx1 = sx + Math.max(20, (tx - sx) * 0.4);
          const cx2 = tx - Math.max(20, (tx - sx) * 0.4);
          const d = "M " + sx + " " + sy + " C " + cx1 + " " + sy + ", " + cx2 + " " + ty + ", " + tx + " " + ty;
          return '<path class="graphEdgePath" data-edge-id="' + escHtml(e.id || "") + '" d="' + d + '" stroke="' + edgeColor(e.kind) + '" stroke-width="1.6" fill="none" marker-end="url(#graphArrow)"></path>';
        }).join("");
        const nodeSvg = nodes.map((n)=>{
          const p = layout.positions.get(n.id);
          if(!p){ return ""; }
          const rawTitle = String(n.name || n.id);
          const title = escHtml(rawTitle);
          const displayTitle = escHtml(rawTitle.length > 32 ? rawTitle.slice(0, 32) + "…" : rawTitle);
          const subtitle = escHtml(n.kind || "Node");
          const summary = escHtml((n.descriptionEn || n.summaryEn || "No overview available.").slice(0, 220));
          const fill = nodeColor(n.kind);
          return '<g class="graphNodeCard" data-node-id="' + escHtml(n.id || "") + '">' +
            '<rect x="' + p.x + '" y="' + p.y + '" rx="8" ry="8" width="' + p.w + '" height="' + p.h + '" fill="#000000" stroke="' + fill + '" stroke-width="1.4"></rect>' +
            '<rect x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="20" fill="' + fill + '" fill-opacity="0.22"></rect>' +
            '<text x="' + (p.x + 8) + '" y="' + (p.y + 14) + '" fill="#67e8f9" font-size="11" font-family="ui-monospace, Menlo, monospace">' + subtitle + '</text>' +
            '<text x="' + (p.x + 8) + '" y="' + (p.y + 36) + '" fill="#67e8f9" font-size="12" font-family="ui-sans-serif, system-ui">' + displayTitle + '</text>' +
            '<g class="graphNodeHotspot" data-summary="' + summary + '" data-node="' + title + '" data-node-id="' + escHtml(n.id || "") + '">' +
            '<rect x="' + p.x + '" y="' + p.y + '" rx="8" ry="8" width="' + p.w + '" height="' + p.h + '" fill="transparent"></rect>' +
            '</g>' +
            '</g>';
        }).join("");
        svg.innerHTML = markerDefs + '<g>' + edgeSvg + '</g><g>' + nodeSvg + "</g>";
      }
      function layoutErd(nodes){
        const kindOrder = ["Project","Module","File","Symbol","Workflow","Concept","DataEntity"];
        const byKind = new Map();
        nodes.forEach((n)=>{
          const key = n.kind || "Other";
          const arr = byKind.get(key) || [];
          arr.push(n);
          byKind.set(key, arr);
        });
        const orderedKinds = kindOrder.filter((k)=>byKind.has(k)).concat(
          Array.from(byKind.keys()).filter((k)=>!kindOrder.includes(k)).sort()
        );
        const colW = 260;
        const rowH = 110;
        const marginX = 24;
        const marginY = 24;
        const out = new Map();
        orderedKinds.forEach((kind, colIdx)=>{
          const rows = byKind.get(kind) || [];
          rows.sort((a,b)=>String(a.name || a.id).localeCompare(String(b.name || b.id)));
          rows.forEach((node, rowIdx)=>{
            out.set(node.id, {
              x: marginX + colIdx * colW,
              y: marginY + rowIdx * rowH,
              w: 210,
              h: 70,
            });
          });
        });
        const maxRows = Math.max(1, ...Array.from(byKind.values()).map((arr)=>arr.length));
        const width = Math.max(1200, marginX * 2 + orderedKinds.length * colW);
        const height = Math.max(600, marginY * 2 + maxRows * rowH);
        return { positions: out, width, height };
      }
      function layoutTechnicalTree(nodes, edges){
        const byId = new Map();
        (nodes || []).forEach((n)=>byId.set(n.id, n));
        const childMap = new Map();
        const indegree = new Map();
        (nodes || []).forEach((n)=>{
          childMap.set(n.id, []);
          indegree.set(n.id, 0);
        });
        (edges || []).forEach((e)=>{
          if(e.kind !== "contains"){ return; }
          if(!byId.has(e.fromId) || !byId.has(e.toId)){ return; }
          const arr = childMap.get(e.fromId) || [];
          arr.push(e.toId);
          childMap.set(e.fromId, arr);
          indegree.set(e.toId, (indegree.get(e.toId) || 0) + 1);
        });
        childMap.forEach((arr)=>{
          arr.sort((a,b)=>{
            const na = byId.get(a);
            const nb = byId.get(b);
            return String((na && (na.name || na.id)) || a).localeCompare(String((nb && (nb.name || nb.id)) || b));
          });
        });
        const roots = (nodes || [])
          .filter((n)=>(indegree.get(n.id) || 0) === 0)
          .sort((a,b)=>String(a.name || a.id).localeCompare(String(b.name || b.id)));
        const ordered = [];
        const depthById = new Map();
        const seen = new Set();
        function visit(id, depth){
          if(seen.has(id)){ return; }
          seen.add(id);
          ordered.push(id);
          depthById.set(id, depth);
          const kids = childMap.get(id) || [];
          kids.forEach((k)=>visit(k, depth + 1));
        }
        roots.forEach((r)=>visit(r.id, 0));
        (nodes || []).forEach((n)=>{ if(!seen.has(n.id)){ visit(n.id, 0); } });

        const marginX = 36;
        const marginY = 26;
        const colW = 300;
        const rowH = 86;
        const boxW = 238;
        const boxH = 58;
        const positions = new Map();
        ordered.forEach((id, rowIdx)=>{
          const depth = depthById.get(id) || 0;
          positions.set(id, {
            x: marginX + depth * colW,
            y: marginY + rowIdx * rowH,
            w: boxW,
            h: boxH,
          });
        });
        let maxDepth = 0;
        depthById.forEach((d)=>{ if(d > maxDepth){ maxDepth = d; } });
        const width = Math.max(1200, marginX * 2 + (maxDepth + 1) * colW + boxW);
        const height = Math.max(600, marginY * 2 + Math.max(1, ordered.length) * rowH);
        return { positions, width, height };
      }
      function rankForKind(kind, mode){
        if(mode === "business" || mode === "business-goal"){
          const order = ["BusinessGoal","BusinessCapability","BusinessProcess","BusinessStep","DataObject","ExternalActor"];
          const idx = order.indexOf(kind);
          return idx >= 0 ? idx : order.length;
        }
        const order = ["Project","Module","File","Symbol","Workflow","Concept","DataEntity"];
        const idx = order.indexOf(kind);
        return idx >= 0 ? idx : order.length;
      }
      function computeLayeredLayout(nodes, edges, mode){
        // 1) Bucket by rank (column).
        const byId = new Map((nodes || []).map((n)=>[n.id, n]));
        const colByNode = new Map();
        (nodes || []).forEach((n)=>{
          colByNode.set(n.id, rankForKind(n.kind || "", mode));
        });
        // 2) Refine ranks using "contains"/"drives" hierarchy: a child's column should be >= parent's + 1.
        const parents = new Map();
        (edges || []).forEach((e)=>{
          if(!e || !byId.has(e.fromId) || !byId.has(e.toId)){ return; }
          if(e.kind === "contains" || e.kind === "drives"){
            const list = parents.get(e.toId) || [];
            list.push(e.fromId);
            parents.set(e.toId, list);
          }
        });
        let changed = true, guard = 0;
        while(changed && guard++ < 50){
          changed = false;
          parents.forEach((ps, child)=>{
            const childCol = colByNode.get(child) || 0;
            ps.forEach((p)=>{
              const parentCol = colByNode.get(p) || 0;
              if(childCol <= parentCol){
                colByNode.set(child, parentCol + 1);
                changed = true;
              }
            });
          });
        }
        // 3) Group nodes per column, sort within column by parent group then name for stable layout.
        const cols = new Map();
        (nodes || []).forEach((n)=>{
          const c = colByNode.get(n.id) || 0;
          const arr = cols.get(c) || [];
          arr.push(n);
          cols.set(c, arr);
        });
        const sortedColIdxs = Array.from(cols.keys()).sort((a,b)=>a-b);
        // Order rows within a column: group by first parent so parent and children align horizontally.
        const orderKey = new Map();
        sortedColIdxs.forEach((c)=>{
          const arr = cols.get(c);
          arr.sort((a,b)=>{
            const pa = (parents.get(a.id) || [])[0] || "";
            const pb = (parents.get(b.id) || [])[0] || "";
            const oa = orderKey.get(pa);
            const ob = orderKey.get(pb);
            if(oa !== ob){ return (oa == null ? 1e9 : oa) - (ob == null ? 1e9 : ob); }
            return String(a.name || a.id).localeCompare(String(b.name || b.id));
          });
          arr.forEach((n, idx)=>orderKey.set(n.id, idx));
        });
        // 4) Assign coordinates.
        const colW = 420;
        const rowH = 138;
        const marginX = 72;
        const marginY = 72;
        const boxW = 230;
        const boxH = 70;
        const positions = new Map();
        let maxRows = 1;
        sortedColIdxs.forEach((c, ci)=>{
          const arr = cols.get(c) || [];
          maxRows = Math.max(maxRows, arr.length);
          arr.forEach((n, ri)=>{
            positions.set(n.id, {
              x: marginX + ci * colW,
              y: marginY + ri * rowH,
              w: boxW,
              h: boxH,
              col: ci,
              row: ri,
            });
          });
        });
        const width = Math.max(1300, marginX * 2 + sortedColIdxs.length * colW + boxW);
        const height = Math.max(560, marginY * 2 + maxRows * rowH + boxH);
        return { positions, width, height, colCount: sortedColIdxs.length, bandX: 60, bandW: colW };
      }
      function relationClassForFocusedNode(nodeId, edges, focusId){
        let incoming = false;
        let outgoing = false;
        (edges || []).forEach((e)=>{
          if(!e || (e.kind !== "calls" && e.kind !== "consumes")){ return; }
          if(e.fromId === nodeId && e.toId === focusId){ incoming = true; }
          if(e.toId === nodeId && e.fromId === focusId){ outgoing = true; }
        });
        if(incoming && outgoing){ return "both"; }
        if(incoming){ return "incoming"; }
        if(outgoing){ return "outgoing"; }
        return "peer";
      }
      function separateFocusedOverlaps(simNodes, laneXByIndex){
        const pad = 34;
        for(let iter = 0; iter < 90; iter++){
          let moved = false;
          for(let i = 0; i < simNodes.length; i++){
            for(let j = i + 1; j < simNodes.length; j++){
              const a = simNodes[i];
              const b = simNodes[j];
              const minDx = ((a.w || 220) + (b.w || 220)) / 2 + pad;
              const minDy = ((a.h || 70) + (b.h || 70)) / 2 + pad;
              let dx = (b.x || 0) - (a.x || 0);
              let dy = (b.y || 0) - (a.y || 0);
              if(Math.abs(dx) < minDx && Math.abs(dy) < minDy){
                if(Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01){
                  dx = ((j % 2) ? 1 : -1) * 0.5;
                  dy = ((i % 2) ? 1 : -1) * 0.5;
                }
                const sx = dx < 0 ? -1 : 1;
                const sy = dy < 0 ? -1 : 1;
                const overlapX = minDx - Math.abs(dx);
                const overlapY = minDy - Math.abs(dy);
                const aWeight = a.isFocus ? 0.28 : 0.5;
                const bWeight = b.isFocus ? 0.28 : 0.5;
                const total = aWeight + bWeight || 1;
                if(overlapX < overlapY){
                  a.x -= sx * overlapX * (bWeight / total);
                  b.x += sx * overlapX * (aWeight / total);
                } else {
                  a.y -= sy * overlapY * (bWeight / total);
                  b.y += sy * overlapY * (aWeight / total);
                }
                moved = true;
              }
            }
          }
          simNodes.forEach((n)=>{
            const laneX = laneXByIndex.get(n.lane);
            if(Number.isFinite(laneX)){
              n.x += (laneX - (n.x || 0)) * (n.isFocus ? 0.018 : 0.045);
            }
          });
          if(!moved){ break; }
        }
      }
      function computeFocusedGraphLayout(nodes, edges, focusState){
        const byId = new Map((nodes || []).map((n)=>[n.id, n]));
        const focusId = (focusState && focusState.functionNodeId) || (window.__graphSelectedFnId || "");
        const selectedFileId = (focusState && focusState.fileNodeId) || "";
        const containsBySymbol = new Map();
        (edges || []).forEach((e)=>{
          if(e && e.kind === "contains" && byId.has(e.fromId) && byId.has(e.toId)){
            containsBySymbol.set(e.toId, e.fromId);
          }
        });
        const fileLaneById = new Map();
        (nodes || []).forEach((n)=>{
          if(!n || n.kind !== "Symbol" || n.id === focusId){ return; }
          const fileId = containsBySymbol.get(n.id);
          if(!fileId){ return; }
          const rel = relationClassForFocusedNode(n.id, edges, focusId);
          if(rel === "incoming"){ fileLaneById.set(fileId, 0); }
          else if(rel === "outgoing"){ fileLaneById.set(fileId, 4); }
          else if(rel === "both"){ fileLaneById.set(fileId, 2); }
        });
        const laneCount = 5;
        const marginX = 96;
        const marginY = 96;
        const laneW = 330;
        const baseline = 380;
        const laneX = new Map();
        for(let i = 0; i < laneCount; i++){
          laneX.set(i, marginX + i * laneW);
        }
        const laneNodes = new Map();
        for(let i = 0; i < laneCount; i++){ laneNodes.set(i, []); }
        const simNodes = (nodes || []).filter((n)=>n && n.id).map((n, idx)=>{
          const size = nodeSizeByKind(n.kind);
          const w = n.kind === "File" ? 250 : Math.max(size.w, 230);
          const h = n.kind === "File" ? 76 : Math.max(size.h, 72);
          let lane = 2;
          if(n.id === selectedFileId || n.id === focusId){
            lane = 2;
          } else if(n.kind === "File"){
            lane = fileLaneById.has(n.id) ? fileLaneById.get(n.id) : 2;
          } else if(n.kind === "Symbol"){
            const rel = relationClassForFocusedNode(n.id, edges, focusId);
            if(rel === "incoming"){ lane = 1; }
            else if(rel === "outgoing"){ lane = 3; }
            else if(rel === "both"){ lane = idx % 2 === 0 ? 1 : 3; }
            else { lane = 2; }
          } else {
            lane = Math.max(0, Math.min(laneCount - 1, nodeLane(n.kind)));
          }
          const simNode = {
            id: n.id,
            lane,
            w,
            h,
            x: laneX.get(lane),
            y: baseline,
            isFocus: n.id === selectedFileId || n.id === focusId,
          };
          laneNodes.get(lane).push(simNode);
          return simNode;
        });
        const bySimId = new Map(simNodes.map((n)=>[n.id, n]));
        laneNodes.forEach((arr, lane)=>{
          arr.sort((a,b)=>{
            const aFocus = a.id === selectedFileId ? 0 : a.id === focusId ? 1 : 2;
            const bFocus = b.id === selectedFileId ? 0 : b.id === focusId ? 1 : 2;
            if(aFocus !== bFocus){ return aFocus - bFocus; }
            const an = byId.get(a.id);
            const bn = byId.get(b.id);
            return String((an && (an.name || an.path || an.id)) || a.id).localeCompare(String((bn && (bn.name || bn.path || bn.id)) || b.id));
          });
          const gap = Math.max(132, ...arr.map((n)=>(n.h || 72) + 66));
          const start = baseline - ((arr.length - 1) * gap) / 2;
          arr.forEach((n, idx)=>{
            n.x = laneX.get(lane);
            n.y = start + idx * gap;
          });
        });
        const selectedFile = bySimId.get(selectedFileId);
        const selectedFn = bySimId.get(focusId);
        if(selectedFn){
          selectedFn.x = laneX.get(2);
          selectedFn.y = baseline;
        }
        if(selectedFile && selectedFile.id !== focusId){
          selectedFile.x = laneX.get(2);
          selectedFile.y = baseline - 170;
        }
        const simEdges = (edges || [])
          .filter((e)=>e && bySimId.has(e.fromId) && bySimId.has(e.toId))
          .map((e)=>({ source: e.fromId, target: e.toId, kind: e.kind || "" }));
        if(window.d3 && typeof window.d3.forceSimulation === "function"){
          const sim = window.d3.forceSimulation(simNodes)
            .force("link", window.d3.forceLink(simEdges).id((d)=>d.id).distance((d)=>d.kind === "contains" ? 178 : 284).strength((d)=>d.kind === "contains" ? 0.32 : 0.48))
            .force("charge", window.d3.forceManyBody().strength(-720))
            .force("collide", window.d3.forceCollide().radius((d)=>Math.sqrt((d.w || 220) * (d.w || 220) + (d.h || 72) * (d.h || 72)) / 2 + 46).strength(1).iterations(4))
            .force("x", window.d3.forceX((d)=>laneX.get(d.lane) || marginX).strength((d)=>d.isFocus ? 0.22 : 0.46))
            .force("y", window.d3.forceY((d)=>d.id === selectedFileId ? baseline - 170 : d.id === focusId ? baseline : d.y).strength((d)=>d.isFocus ? 0.2 : 0.1))
            .stop();
          for(let i = 0; i < 220; i++){ sim.tick(); }
        }
        separateFocusedOverlaps(simNodes, laneX);
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        simNodes.forEach((n)=>{
          minX = Math.min(minX, (n.x || 0) - (n.w || 220) / 2);
          minY = Math.min(minY, (n.y || 0) - (n.h || 72) / 2);
          maxX = Math.max(maxX, (n.x || 0) + (n.w || 220) / 2);
          maxY = Math.max(maxY, (n.y || 0) + (n.h || 72) / 2);
        });
        if(!Number.isFinite(minX) || !Number.isFinite(minY)){
          return computeLayeredLayout(nodes, edges, graphViewMode);
        }
        const positions = new Map();
        simNodes.forEach((n)=>{
          positions.set(n.id, {
            x: (n.x || 0) - (n.w || 220) / 2 - minX + marginX,
            y: (n.y || 0) - (n.h || 72) / 2 - minY + marginY,
            w: n.w,
            h: n.h,
            col: n.lane,
          });
        });
        return {
          positions,
          width: Math.max(980, (maxX - minX) + marginX * 2),
          height: Math.max(620, (maxY - minY) + marginY * 2),
          colCount: 0,
        };
      }

      function renderGraphErd(nodes, edges, options){
        const svg = document.getElementById("graphCanvas");
        const legend = document.getElementById("graphLegend");
        const hoverCard = document.getElementById("graphHoverCard");
        if(!svg || !legend){ return; }
        stopGraphSimulation();
        if(hoverCard){ hoverCard.style.display = "none"; }
        if(!nodes || nodes.length === 0){
          svg.innerHTML = '<text x="24" y="40" fill="#67e8f9" font-size="14">No graph nodes yet. Click "Rebuild Graph".</text>';
          legend.innerHTML = "";
          return;
        }
        const layout = options && options.focused
          ? computeFocusedGraphLayout(nodes, edges, graphFocusState)
          : computeLayeredLayout(nodes, edges, graphViewMode);
        const width = layout.width;
        const height = layout.height;
        applyGraphViewBox(width, height);
        const positions = layout.positions;
        const layoutNodes = (nodes || []).filter((n)=>positions.has(n.id)).map((n)=>{
          const p = positions.get(n.id);
          return { ...n, x: p.x + p.w/2, y: p.y + p.h/2, w: p.w, h: p.h };
        });
        const byId = new Map(layoutNodes.map((n)=>[n.id, n]));
        const layoutEdges = (edges || [])
          .filter((e)=>e && typeof e.fromId === "string" && typeof e.toId === "string")
          .filter((e)=>byId.has(e.fromId) && byId.has(e.toId));

        // Adjacency for hover-highlighting.
        const adjacency = new Map();
        layoutEdges.forEach((e)=>{
          if(!adjacency.has(e.fromId)){ adjacency.set(e.fromId, new Set()); }
          if(!adjacency.has(e.toId)){ adjacency.set(e.toId, new Set()); }
          adjacency.get(e.fromId).add(e.toId);
          adjacency.get(e.toId).add(e.fromId);
        });

        function applyHighlight(focusId){
          const selected = window.__graphSelectedFnId || "";
          const activeId = focusId || selected || "";
          const neigh = activeId ? (adjacency.get(activeId) || new Set()) : null;
          svg.querySelectorAll(".graphNodeCard").forEach((el)=>{
            const id = el.getAttribute("data-node-id") || "";
            if(!activeId){ el.classList.remove("graphNodeDimmed","graphNodeFocus"); return; }
            if(id === activeId){
              el.classList.remove("graphNodeDimmed");
              el.classList.add("graphNodeFocus");
            } else if(neigh && neigh.has(id)){
              el.classList.remove("graphNodeDimmed","graphNodeFocus");
            } else {
              el.classList.add("graphNodeDimmed");
              el.classList.remove("graphNodeFocus");
            }
          });
          svg.querySelectorAll(".graphEdgePath").forEach((el)=>{
            const eid = el.getAttribute("data-edge-id") || "";
            const e = layoutEdges.find((x)=>(x.id || (x.fromId + "::" + x.kind + "::" + x.toId)) === eid);
            if(!activeId || !e){ el.classList.remove("graphNodeDimmed","graphEdgeFocus"); return; }
            if(e.fromId === activeId || e.toId === activeId){
              el.classList.remove("graphNodeDimmed");
              el.classList.add("graphEdgeFocus");
            } else {
              el.classList.add("graphNodeDimmed");
              el.classList.remove("graphEdgeFocus");
            }
          });
        }

        function renderOnce(){
          const markerDefs =
            '<defs>' +
            '<marker id="graphArrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">' +
            '<path d="M 0 0 L 10 5 L 0 10 z" fill="rgba(34,211,238,0.82)"></path>' +
            '</marker>' +
            "</defs>";
          const edgeLabelSvg = [];
          const edgeSvg = layoutEdges.map((e, idx)=>{
            const s = byId.get(e.fromId);
            const t = byId.get(e.toId);
            if(!s || !t){ return ""; }
            const routed = edgePathWithRouting(s, t, idx);
            const label = parseEdgeConnectionLabel(e);
            if(label){
              const ang = Math.atan2(routed.tp.y - routed.sp.y, routed.tp.x - routed.sp.x) * (180 / Math.PI);
              edgeLabelSvg.push(
                '<g transform="translate(' + routed.mx + ' ' + routed.my + ') rotate(' + ang + ')">' +
                  '<rect x="-50" y="-10" width="100" height="14" rx="7" ry="7" fill="rgba(0,0,0,0.88)" stroke="rgba(34,211,238,0.28)"></rect>' +
                  '<text x="0" y="0" fill="#67e8f9" font-size="9" text-anchor="middle" font-family="ui-sans-serif, system-ui">' + escHtml(label) + '</text>' +
                '</g>'
              );
            }
            const edgeWidth = (e.kind === "contains" ? 1.1 : (e.kind === "calls" || e.kind === "consumes") ? 1.7 : 1.3);
            const edgeOpacity = (e.kind === "contains" ? 0.45 : 0.85);
            const edgeId = e.id || (e.fromId + "::" + e.kind + "::" + e.toId);
            return '<path class="graphEdgePath" data-edge-id="' + escHtml(edgeId) + '" data-edge-kind="' + escHtml(e.kind || "") + '" d="' + routed.d + '" stroke="' + edgeColor(e.kind) + '" stroke-opacity="' + edgeOpacity + '" stroke-width="' + edgeWidth + '" fill="none" marker-end="url(#graphArrow)"></path>';
          }).join("");
          const nodeSvg = layoutNodes.map((n)=>{
            const x = (n.x || 0) - n.w / 2;
            const y = (n.y || 0) - n.h / 2;
            const rawTitle = String(n.name || n.id);
            const title = escHtml(rawTitle);
            const displayTitle = escHtml(rawTitle.length > 32 ? rawTitle.slice(0, 32) + "…" : rawTitle);
            const subtitle = escHtml(n.kind || "Node");
            const summary = escHtml((n.descriptionEn || n.summaryEn || "No overview available.").slice(0, 220));
            const fill = nodeColor(n.kind);
            return '<g class="graphNodeCard" data-node-id="' + escHtml(n.id || "") + '" data-kind="' + escHtml(n.kind || "") + '">' +
              '<rect x="' + x + '" y="' + y + '" rx="10" ry="10" width="' + n.w + '" height="' + n.h + '" fill="rgba(0,0,0,0.92)" stroke="' + fill + '" stroke-width="1.6"></rect>' +
              '<rect x="' + x + '" y="' + y + '" rx="10" ry="10" width="' + n.w + '" height="22" fill="' + fill + '" fill-opacity="0.28"></rect>' +
              '<rect x="' + x + '" y="' + (y + 22) + '" width="' + n.w + '" height="1" fill="' + fill + '" fill-opacity="0.55"></rect>' +
              '<text x="' + (x + 10) + '" y="' + (y + 15) + '" fill="' + fill + '" font-size="10" font-weight="600" font-family="ui-monospace, Menlo, monospace" letter-spacing="0.6">' + subtitle.toUpperCase() + '</text>' +
              '<text x="' + (x + 10) + '" y="' + (y + 42) + '" fill="#e2e8f0" font-size="12" font-family="ui-sans-serif, system-ui">' + displayTitle + '</text>' +
              '<g class="graphNodeHotspot" data-summary="' + summary + '" data-node="' + title + '" data-node-id="' + escHtml(n.id || "") + '" data-kind="' + escHtml(n.kind || "") + '">' +
              '<rect x="' + x + '" y="' + y + '" rx="10" ry="10" width="' + n.w + '" height="' + n.h + '" fill="transparent"></rect>' +
              '</g>' +
              '</g>';
          }).join("");
          // Column band backgrounds for visual structure.
          const colCount = layout.colCount;
          const bandSvg = (function(){
            const out = [];
            for(let c = 0; c < colCount; c++){
              const x = (layout.bandX || 60) + c * (layout.bandW || 420);
              if(c % 2 === 0){
                out.push('<rect x="' + x + '" y="0" width="' + (layout.bandW || 420) + '" height="' + height + '" fill="rgba(255,255,255,0.015)"></rect>');
              }
            }
            return out.join("");
          })();
          svg.innerHTML = markerDefs + '<g class="graphBands">' + bandSvg + '</g><g class="graphEdges">' + edgeSvg + "</g>" + '<g class="graphEdgeLabels">' + edgeLabelSvg.join("") + "</g>" + '<g class="graphNodes">' + nodeSvg + "</g>";
          if(hoverCard){
            hoverCard.style.display = "none";
            svg.querySelectorAll(".graphNodeHotspot").forEach((el)=>{
              el.addEventListener("click",(event)=>{
                const summary = el.getAttribute("data-summary") || "No overview available.";
                const nodeName = el.getAttribute("data-node") || "Node";
                const kind = el.getAttribute("data-kind") || "Node";
                const nodeId = el.getAttribute("data-node-id") || "";
                const nodeKind = el.getAttribute("data-kind") || "";
                hoverCard.innerHTML = "<strong>" + nodeName + "</strong><br><span style='color:#94a3b8'>" + escHtml(kind) + "</span><br>" + summary;
                hoverCard.style.display = "block";
                const wrap = svg.closest(".graphCanvasWrap");
                const wrapRect = wrap ? wrap.getBoundingClientRect() : null;
                let cardLeft = wrapRect ? event.clientX - wrapRect.left + 14 : 14;
                let cardTop = wrapRect ? event.clientY - wrapRect.top + 14 : 14;
                if(wrapRect && wrapRect.width){
                  cardLeft = Math.max(0, Math.min(cardLeft, wrapRect.width - hoverCard.offsetWidth));
                }
                if(wrapRect && wrapRect.height){
                  cardTop = Math.max(0, Math.min(cardTop, wrapRect.height - hoverCard.offsetHeight));
                }
                hoverCard.style.left = cardLeft + "px";
                hoverCard.style.top = cardTop + "px";
                window.__graphSelectedFnId = (window.__graphSelectedFnId === nodeId) ? "" : nodeId;
                applyHighlight(nodeId);
                if(graphViewMode === "technical" && nodeId){
                  if(nodeKind === "File"){
                    void loadFunctionsForFile(nodeId, nodeName);
                  } else {
                    void expandGraphNeighborhood(nodeId);
                  }
                }
              });
              el.addEventListener("dblclick",(event)=>{
                event.preventDefault();
                event.stopPropagation();
                const nodeId = el.getAttribute("data-node-id") || "";
                const nodeName = el.getAttribute("data-node") || "";
                if(nodeId){ void focusGraphFromNode(nodeId, nodeName); }
              });
            });
          }
          const kinds = Array.from(new Set(layoutNodes.map((n)=>n.kind || "Other")));
          let legendHtml = kinds.sort().map((kind)=>'<span class="graphLegendItem"><span class="graphLegendSwatch" style="background:' + nodeColor(kind) + '"></span>' + escHtml(kind) + "</span>").join("");
          if((window.__graphSelectedFnId || "")){
            legendHtml += '<span class="graphLegendItem"><span class="graphLegendSwatch" style="background:' + edgeColor("calls") + '"></span>Invokes / Invoked By</span>' +
              '<span class="graphLegendItem"><span class="graphLegendSwatch" style="background:' + edgeColor("consumes") + '"></span>Consumes Output Of / Provides Output To</span>';
          }
          legend.innerHTML = legendHtml;
          applyHighlight(null);
        }

        renderOnce();
      }
      async function refreshGraphErd(){
        const hint = document.getElementById("graphHint");
        const svg = document.getElementById("graphCanvas");
        if(svg){ svg.classList.add("isRefreshing"); }
        try{
          if(graphViewMode === "business" || graphViewMode === "business-goal"){
            const layer = graphViewMode === "business-goal" ? "goal" : "full";
            const businessRes = await apiJson("/api/graph/business-logic?layer=" + encodeURIComponent(layer));
            if(!businessRes.ok){
              if(hint){ hint.textContent = "Business logic graph unavailable: " + (businessRes.error || "unknown"); }
              renderGraphErd([], []);
              return;
            }
            const graph = businessRes.graph || {};
            const nodes = graph.nodes || [];
            const edges = graph.edges || [];
            renderGraphErd(nodes, edges);
            if(hint){
              const heuristicIndex = graph.heuristicIndex || {};
              const conceptCount = Array.isArray(heuristicIndex.conceptToFiles) ? heuristicIndex.conceptToFiles.length : 0;
              const workflowCount = Array.isArray(heuristicIndex.workflowToSymbols) ? heuristicIndex.workflowToSymbols.length : 0;
              const fileHintCount = Array.isArray(heuristicIndex.fileHints) ? heuristicIndex.fileHints.length : 0;
              const lookupHint = Array.isArray(heuristicIndex.lookupHints) && heuristicIndex.lookupHints.length
                ? String(heuristicIndex.lookupHints[0])
                : "";
              hint.textContent = (graphViewMode === "business-goal" ? "Business goal layer" : "Business flow") +
                " rendered with " + nodes.length + " node(s) and " + edges.length + " edge(s). Index: " +
                conceptCount + " concept(s), " + workflowCount + " workflow(s), " + fileHintCount + " file hint(s)." +
                (lookupHint ? " " + lookupHint : "");
            }
          } else {
            stopGraphSimulation();
            graphExpandedNodeIds = new Set();
            const seed = await loadTechnicalGraphSeed();
            if(!seed.ok){
              if(hint){ hint.textContent = "Graph visualization unavailable: " + (seed.error || "unknown"); }
              graphNodeCache = { nodes: [], edges: [] };
              renderTechnicalIndexTree([], []);
              renderGraphErd([], []);
              return;
            }
            const sourceNodes = seed.nodes || [];
            const sourceEdges = seed.edges || [];
            graphNodeCache = { nodes: sourceNodes, edges: sourceEdges };
            renderTechnicalIndexTree(sourceNodes, sourceEdges);
            renderGraphErd(sourceNodes, sourceEdges);
            if(hint){
              hint.textContent = sourceNodes.length
                ? formatGraphSummaryHint(sourceNodes.length, sourceEdges.length)
                : (graphSummaryTotals.nodes
                  ? "Graph has " + graphSummaryTotals.nodes + " node(s). Rebuild if the neighborhood is empty."
                  : "Graph is empty. Rebuild to index the project.");
            }
            if(graphFocusState.fileNodeId && graphFocusState.functionNodeId){
              await renderTechnicalFocusGraph();
            }
          }
        } catch(err){
          if(hint){ hint.textContent = "Graph visualization failed: " + ((err && err.message) ? err.message : String(err)); }
          renderGraphErd([], []);
        } finally {
          if(svg){ svg.classList.remove("isRefreshing"); }
        }
      }
      async function triggerGraphRebuild(){
        const hint = document.getElementById("graphHint");
        if(hint){ hint.textContent = "Rebuilding graph..."; }
        try{
          const data = await apiJson("/api/graph/rebuild", { method: "POST" });
          if(hint){ hint.textContent = data.ok ? "Graph rebuilt." : ("Rebuild failed: " + (data.error || "unknown")); }
        } catch(err){
          if(hint){ hint.textContent = "Rebuild failed: " + ((err && err.message) ? err.message : String(err)); }
        }
        await refreshGraphErd();
      }
      async function triggerGraphReconcile(){
        const hint = document.getElementById("graphHint");
        if(hint){ hint.textContent = "Manual reconcile in progress..."; }
        try{
          const data = await apiJson("/api/graph/reconcile", { method: "POST" });
          if(hint){ hint.textContent = data.ok ? ("Reconcile complete: " + (data.report && data.report.status ? data.report.status : "ok")) : ("Reconcile failed: " + (data.error || "unknown")); }
        } catch(err){
          if(hint){ hint.textContent = "Reconcile failed: " + ((err && err.message) ? err.message : String(err)); }
        }
      }
      async function applyGraphCorrectionPrompt(){
        const hint = document.getElementById("graphHint");
        const raw = prompt(
          "Enter correction JSON. Example:\\n" +
          "{ \\\"operations\\\": [{ \\\"type\\\": \\\"lock_edge\\\", \\\"edgeId\\\": \\\"file::...::depends_on::file::...\\\" }] }",
          '{ "operations": [] }'
        );
        if(raw == null){ return; }
        let payload;
        try{
          payload = JSON.parse(raw);
        } catch(_e){
          if(hint){ hint.textContent = "Invalid JSON. Correction not applied."; }
          return;
        }
        if(hint){ hint.textContent = "Applying correction..."; }
        try{
          const data = await apiJson("/api/graph/corrections", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          if(hint){
            hint.textContent = data.ok
              ? ("Applied " + (data.applied || 0) + " correction(s). Recap: " + ((data.report && data.report.status) || "ok"))
              : ("Correction failed: " + (data.error || "unknown"));
          }
        } catch(err){
          if(hint){ hint.textContent = "Correction failed: " + ((err && err.message) ? err.message : String(err)); }
        }
        await refreshGraphErd();
      }
      async function refreshDocsIndex(force){
        const sel = document.getElementById("docsFileSelect");
        const hint = document.getElementById("docsHint");
        if(!sel){ return; }
        const prev = sel.value || "";
        try{
          const url = withToken("/api/workspace/docs-index" + (force ? "?refresh=1" : ""));
          const data = await fetch(url).then((r)=>r.json());
          if(!data.ok){
            if(hint){ hint.textContent = data.error || "Failed to load index"; }
            return;
          }
          const files = (data.index && data.index.files) ? data.index.files : [];
          const opts = ['<option value="">(select file)</option>'].concat(
            files.map((f)=>{
              const safeLabel = "[" + f.kind + "] " + f.relPath.replace(/&/g, "&amp;").replace(/</g, "&lt;");
              return '<option value="' + encodeURIComponent(f.relPath) + '">' + safeLabel + "</option>";
            })
          );
          sel.innerHTML = opts.join("");
          if(prev && files.some((f)=>f.relPath === prev)){
            sel.value = encodeURIComponent(prev);
          }
          if(hint){
            hint.textContent = "Indexed " + files.length + " file(s) at " + (data.index.scannedAt || "").replace("T"," ").slice(0,19) + " · .winnow/docs-index.json";
          }
        } catch(err){
          if(hint){ hint.textContent = (err && err.message) ? err.message : String(err); }
        }
      }
      function clearDocViewer(){
        const md = document.getElementById("docsMdRendered");
        const pdf = document.getElementById("docsPdfViewer");
        if(md){
          md.innerHTML = "";
          md.classList.add("isHidden");
        }
        if(pdf){
          pdf.src = "about:blank";
          pdf.classList.add("isHidden");
        }
      }
      async function loadSelectedDoc(relPath){
        const md = document.getElementById("docsMdRendered");
        const pdf = document.getElementById("docsPdfViewer");
        const hint = document.getElementById("docsHint");
        if(!relPath || !md || !pdf){
          clearDocViewer();
          return;
        }
        const lower = relPath.toLowerCase();
        if(lower.endsWith(".pdf")){
          md.classList.add("isHidden");
          md.innerHTML = "";
          pdf.classList.remove("isHidden");
          pdf.src = withToken("/api/workspace/doc?path=" + encodeURIComponent(relPath));
          return;
        }
        pdf.src = "about:blank";
        pdf.classList.add("isHidden");
        md.classList.remove("isHidden");
        try{
          const res = await fetch(withToken("/api/workspace/doc?path=" + encodeURIComponent(relPath))).then((r)=>r.json());
          if(!res.ok || res.kind !== "md"){
            md.innerHTML = "<p>" + (res.error || "Failed to load markdown") + "</p>";
            return;
          }
          const raw = typeof marked !== "undefined" && marked.parse
            ? marked.parse(res.markdown || "", { mangle: false, headerIds: false })
            : "<pre>" + String(res.markdown || "").replace(/</g, "&lt;") + "</pre>";
          const clean = typeof DOMPurify !== "undefined" && DOMPurify.sanitize ? DOMPurify.sanitize(raw) : raw;
          md.innerHTML = clean;
        } catch(err){
          md.innerHTML = "<p>" + ((err && err.message) ? err.message : String(err)) + "</p>";
        }
        if(hint){ hint.textContent = relPath; }
      }
      document.getElementById("pane1TabBrowser")?.addEventListener("click",()=>setPane1Tab("browser"));
      document.getElementById("pane1TabLive")?.addEventListener("click",()=>setPane1Tab("live"));
      document.getElementById("pane1TabTrace")?.addEventListener("click",()=>setPane1Tab("trace"));
      document.getElementById("pane1TabDocs")?.addEventListener("click",()=>setPane1Tab("docs"));
      document.getElementById("btnPane1Expand")?.addEventListener("click",()=>setPane1Expanded(!pane1Expanded));
      window.addEventListener("message",(event)=>{
        const data = event.data;
        if(!data || (data.type !== "winnow-agent-session" && data.type !== "winnow-subagent-trace")){ return; }
        if(data.type === "winnow-subagent-trace"){
          document.querySelector(".root")?.classList.toggle("subagentTraceOpen", Boolean(data.open));
          return;
        }
        const sessionId = data.sessionId ? String(data.sessionId) : "";
        if(typeof data.runningCount === "number"){
          pane1RunningCount = data.runningCount;
          updatePane1TraceCount();
        }
        if(sessionId){
          pane1TracePinnedId = sessionId;
          openPane1TraceStream(sessionId, true);
        }
      });
      document.getElementById("pane2TabWorkspace")?.addEventListener("click",()=>setPane2Tab("workspace"));
      document.getElementById("pane2TabWeb")?.addEventListener("click",()=>setPane2Tab("web"));
      document.getElementById("pane2TabTerminal")?.addEventListener("click",()=>setPane2Tab("terminal"));
      document.getElementById("webUrlForm")?.addEventListener("submit",(event)=>{
        event.preventDefault();
        const input = document.getElementById("webUrl");
        navigateWebPreview(input ? input.value : "", true);
      });
      document.getElementById("webBack")?.addEventListener("click",()=>{
        if(chromePreviewReady && sendChrome({ type: "back" })){ return; }
        try { document.getElementById("webFrame")?.contentWindow?.history.back(); } catch {}
      });
      document.getElementById("webForward")?.addEventListener("click",()=>{
        if(chromePreviewReady && sendChrome({ type: "forward" })){ return; }
        try { document.getElementById("webFrame")?.contentWindow?.history.forward(); } catch {}
      });
      document.getElementById("webReload")?.addEventListener("click",()=>{
        if(chromePreviewReady && sendChrome({ type: "reload" })){ return; }
        const frame = document.getElementById("webFrame");
        if(frame && frame.src){ frame.src = frame.src; }
      });
      document.getElementById("webFullscreen")?.addEventListener("click",()=>{ void toggleWebFullscreen(); });
      document.querySelectorAll("[data-web-port]").forEach((btn)=>{
        btn.addEventListener("click",()=>{
          const port = btn.getAttribute("data-web-port");
          navigateWebPreview("http://localhost:" + port + "/", true);
        });
      });
      document.getElementById("webFrame")?.addEventListener("load",()=>{
        const frame = document.getElementById("webFrame");
        const input = document.getElementById("webUrl");
        try {
          const loc = frame && frame.contentWindow ? frame.contentWindow.location : null;
          if(!loc || loc.href === "about:blank"){ return; }
          const prefixed = new RegExp("^/__preview/(\\\\d{1,5})(/.*)?$").exec(loc.pathname || "");
          if(prefixed){
            const next = "http://localhost:" + prefixed[1] + (prefixed[2] || "/") + stripWinnowTokenSearch(loc.search) + loc.hash;
            if(input){ input.value = next; }
            return;
          }
          if(input && loc.href){
            try {
              const shown = new URL(loc.href);
              input.value = shown.origin + shown.pathname + stripWinnowTokenSearch(shown.search) + shown.hash;
            } catch {
              input.value = loc.href;
            }
          }
        } catch {}
      });
      (function bindChromePreviewInput(){
        const canvas = document.getElementById("webChromeView");
        if(!canvas){ return; }
        function point(event){
          const rect = canvas.getBoundingClientRect();
          return {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top,
            canvasWidth: rect.width,
            canvasHeight: rect.height
          };
        }
        canvas.addEventListener("mousedown", function(event){
          canvas.focus();
          const p = point(event);
          sendChrome({ type: "mouse", event: "down", x: p.x, y: p.y, canvasWidth: p.canvasWidth, canvasHeight: p.canvasHeight });
        });
        canvas.addEventListener("mouseup", function(event){
          const p = point(event);
          sendChrome({ type: "mouse", event: "up", x: p.x, y: p.y, canvasWidth: p.canvasWidth, canvasHeight: p.canvasHeight });
        });
        canvas.addEventListener("mousemove", function(event){
          if(!event.buttons){ return; }
          const p = point(event);
          sendChrome({ type: "mouse", event: "move", x: p.x, y: p.y, canvasWidth: p.canvasWidth, canvasHeight: p.canvasHeight });
        });
        canvas.addEventListener("wheel", function(event){
          event.preventDefault();
          const p = point(event);
          sendChrome({ type: "mouse", event: "wheel", x: p.x, y: p.y, canvasWidth: p.canvasWidth, canvasHeight: p.canvasHeight, deltaX: event.deltaX, deltaY: event.deltaY });
        }, { passive: false });
        canvas.addEventListener("keydown", function(event){
          sendChrome({ type: "key", event: "down", key: event.key, code: event.code, text: event.key.length === 1 ? event.key : undefined });
          if(event.key.length === 1){
            sendChrome({ type: "key", event: "char", key: event.key, code: event.code, text: event.key });
          }
        });
        canvas.addEventListener("keyup", function(event){
          sendChrome({ type: "key", event: "up", key: event.key, code: event.code });
        });
        if(typeof ResizeObserver === "function"){
          const stage = document.getElementById("webStage") || canvas;
          let resizeTimer = null;
          new ResizeObserver(function(){
            if(resizeTimer){ clearTimeout(resizeTimer); }
            resizeTimer = setTimeout(function(){
              fitWebCanvas();
              if(!chromePreviewReady){ return; }
              syncWebChromeViewport();
            }, 120);
          }).observe(stage);
        }
      })();
      document.getElementById("pane2TabGraph")?.addEventListener("click",()=>{ openGraphOverlay(); });
      document.getElementById("pane2TabPlans")?.addEventListener("click",()=>setPane2Tab("plans"));
      document.getElementById("pane2TabProcesses")?.addEventListener("click",()=>setPane2Tab("processes"));
      document.getElementById("pane2TabScripts")?.addEventListener("click",()=>setPane2Tab("scripts"));
      document.getElementById("btnScriptsScan")?.addEventListener("click",()=>{ void refreshScripts(true); });
      document.getElementById("btnScriptsRefresh")?.addEventListener("click",()=>{ void refreshScripts(false); });
      document.getElementById("btnScriptsBack")?.addEventListener("click",()=>{ backToScriptList(); });
      document.getElementById("scriptsFilter")?.addEventListener("input",()=>{ renderScriptList(); });
      document.getElementById("btnScriptsInspect")?.addEventListener("click",()=>{ void inspectSelectedScript(); });
      document.getElementById("btnScriptsPropose")?.addEventListener("click",()=>{ void proposeSelectedScript(); });
      document.getElementById("btnScriptsRun")?.addEventListener("click",()=>{ void runSelectedScript(); });
      document.getElementById("btnScriptsStop")?.addEventListener("click",()=>{ void stopSelectedScript(); });
      document.getElementById("btnProcStart")?.addEventListener("click",()=>{ void startManagedProcess(); });
      document.getElementById("btnProcRefresh")?.addEventListener("click",()=>{ void refreshManagedProcesses(); });
      document.getElementById("btnPlanCreate")?.addEventListener("click",()=>{ void createPlan(); });
      document.getElementById("btnPlanRefresh")?.addEventListener("click",()=>{ void refreshPlans(true); });
      document.getElementById("btnPlanRename")?.addEventListener("click",()=>{ void renamePlanTitle(); });
      document.getElementById("btnPlanOpenAgent")?.addEventListener("click",()=>{ openAgentWithSelectedPlan(); });
      document.getElementById("btnPlanNormalize")?.addEventListener("click",()=>{ void normalizeSelectedPlan(); });
      document.getElementById("btnPlanGraphView")?.addEventListener("click",()=>{ setPlanGraphVisibility(!planGraphVisible); });
      document.getElementById("btnPlanGraphRebuild")?.addEventListener("click",()=>{ void rebuildPlanGraph(); });
      document.getElementById("btnPlanGraphZoomIn")?.addEventListener("click",()=>{ zoomPlanGraph(1.2); });
      document.getElementById("btnPlanGraphZoomOut")?.addEventListener("click",()=>{ zoomPlanGraph(0.84); });
      document.getElementById("btnPlanGraphLeft")?.addEventListener("click",()=>{ panPlanGraph(-80, 0); });
      document.getElementById("btnPlanGraphRight")?.addEventListener("click",()=>{ panPlanGraph(80, 0); });
      document.getElementById("btnPlanGraphUp")?.addEventListener("click",()=>{ panPlanGraph(0, -60); });
      document.getElementById("btnPlanGraphDown")?.addEventListener("click",()=>{ panPlanGraph(0, 60); });
      document.getElementById("btnPlanGraphReset")?.addEventListener("click",()=>{
        planGraphViewBox = { x: 0, y: 0, w: planGraphViewBox.baseW, h: planGraphViewBox.baseH, baseW: planGraphViewBox.baseW, baseH: planGraphViewBox.baseH };
        applyPlanGraphViewBox();
      });
      document.getElementById("btnPlanGraphFullscreen")?.addEventListener("click",()=>{ void togglePlanGraphFullscreen(); });
      function applyPlanGraphModeUi(){
        const btn = document.getElementById("btnPlanGraphMode");
        const hint = document.getElementById("planGraphHint");
        if(btn){ btn.textContent = planGraphMode === "tree" ? "Mode: Tree" : "Mode: Timeline"; }
        if(hint){
          hint.textContent = planGraphMode === "tree"
            ? "Tree view: parents centered on children; tightly packed subtrees with sidequest priority shading."
            : "Timeline view (ordered top-to-bottom) with branch lanes and latest-worked highlight.";
        }
      }
      applyPlanGraphModeUi();
      document.getElementById("btnPlanGraphMode")?.addEventListener("click",()=>{
        planGraphMode = planGraphMode === "tree" ? "timeline" : "tree";
        try { localStorage.setItem("winnow.planGraphMode", planGraphMode); } catch {}
        applyPlanGraphModeUi();
        if(selectedPlanMarkdown){ renderPlanGraph(selectedPlanMarkdown); }
      });

      let planGithubTasks = [];
      function escHtml(s){
        return String(s == null ? "" : s)
          .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
      }
      function renderPlanGithubTasks(){
        const list = document.getElementById("planGithubTaskList");
        if(!list){ return; }
        if(!Array.isArray(planGithubTasks) || planGithubTasks.length === 0){
          list.innerHTML = '<span class="muted">No tasks parsed from this plan.</span>';
          return;
        }
        const rows = planGithubTasks.map((t)=>{
          const checked = t.selected ? "checked" : "";
          const issueRef = t.mapping && t.mapping.issueRef ? t.mapping.issueRef : "";
          const issueUrl = t.mapping && t.mapping.issueUrl ? t.mapping.issueUrl : "";
          const issueState = t.mapping && t.mapping.issueState ? t.mapping.issueState : "";
          const stateBadge = issueState
            ? '<span class="chip" style="margin-left:6px;">' + escHtml(issueState) + '</span>'
            : '';
          const refLink = issueUrl
            ? '<a href="' + escHtml(issueUrl) + '" target="_blank" rel="noopener">' + escHtml(issueRef || issueUrl) + '</a>'
            : escHtml(issueRef);
          const optional = t.optional ? ' <span class="chip" style="background:rgba(250,204,21,0.15);">sidequest</span>' : '';
          const done = t.done ? '✓' : '○';
          return (
            '<div class="planGhRow" data-key="' + escHtml(t.key) + '">' +
              '<input type="checkbox" class="planGhCheck" ' + checked + ' />' +
              '<span class="planGhDone">' + done + '</span>' +
              '<span class="planGhLabel" title="' + escHtml(t.label) + '">' + escHtml(t.label) + optional + '</span>' +
              '<input type="text" class="procInput procMeta planGhRef" placeholder="owner/repo#123" value="' + escHtml(issueRef) + '" style="width:160px;" />' +
              '<input type="text" class="procInput procMeta planGhUrl" placeholder="https://github.com/..." value="' + escHtml(issueUrl) + '" style="width:220px;" />' +
              '<span class="planGhStateView">' + stateBadge + (refLink ? ' <span class="muted" style="font-size:11px;">' + refLink + '</span>' : '') + '</span>' +
              '<button type="button" class="reconnect planGhSave">Save</button>' +
            '</div>'
          );
        }).join("");
        list.innerHTML = rows;
        list.querySelectorAll(".planGhRow").forEach((row)=>{
          row.querySelector(".planGhCheck")?.addEventListener("change",(evt)=>{
            const k = row.getAttribute("data-key") || "";
            const t = planGithubTasks.find((x)=>x.key === k);
            if(t){ t.selected = Boolean(evt.target && evt.target.checked); }
          });
          row.querySelector(".planGhSave")?.addEventListener("click", async ()=>{
            const k = row.getAttribute("data-key") || "";
            const ref = (row.querySelector(".planGhRef")?.value || "").trim();
            const u = (row.querySelector(".planGhUrl")?.value || "").trim();
            if(!selectedPlanId){ return; }
            try {
              const j = await apiJson("/api/plans/" + encodeURIComponent(selectedPlanId) + "/tasks/" + encodeURIComponent(k) + "/github", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ issueRef: ref || null, issueUrl: u || null }),
              });
              if(j && j.ok){
                const status = document.getElementById("planGithubStatus");
                if(status){ status.textContent = "Saved mapping for " + k; }
                await loadPlanGithubTasks();
              } else {
                const status = document.getElementById("planGithubStatus");
                if(status){ status.textContent = "Save failed: " + (j && j.error || "unknown"); }
              }
            } catch (err) {
              const status = document.getElementById("planGithubStatus");
              if(status){ status.textContent = "Save failed: " + (err && err.message || err); }
            }
          });
        });
      }
      async function loadPlanGithubTasks(){
        if(!selectedPlanId){ planGithubTasks = []; renderPlanGithubTasks(); return; }
        try {
          const j = await apiJson("/api/plans/" + encodeURIComponent(selectedPlanId) + "/tasks");
          if(j && j.ok && Array.isArray(j.tasks)){
            const prevSelected = new Set(planGithubTasks.filter((t)=>t.selected).map((t)=>t.key));
            planGithubTasks = j.tasks.map((t)=>({ ...t, selected: prevSelected.has(t.key) }));
            renderPlanGithubTasks();
          }
        } catch {}
      }
      function setPlanGithubPanelVisible(visible){
        const pane = document.getElementById("planGithubPanel");
        const btn = document.getElementById("btnPlanGithubPanel");
        if(!pane){ return; }
        pane.classList.toggle("isHidden", !visible);
        if(btn){
          btn.classList.toggle("planGhOpen", visible);
          btn.textContent = visible ? "GitHub mapping open" : "GitHub mapping";
          btn.setAttribute("aria-expanded", visible ? "true" : "false");
        }
        if(visible){ void loadPlanGithubTasks(); }
      }
      document.getElementById("btnPlanGithubPanel")?.addEventListener("click",()=>{
        const pane = document.getElementById("planGithubPanel");
        const visible = pane ? pane.classList.contains("isHidden") : true;
        setPlanGithubPanelVisible(visible);
      });
      document.getElementById("btnPlanGithubClose")?.addEventListener("click",()=>{
        setPlanGithubPanelVisible(false);
      });
      async function runPlanGithubSync(dryRun){
        if(!selectedPlanId){ return; }
        const status = document.getElementById("planGithubStatus");
        const repo = (document.getElementById("planGithubRepo")?.value || "").trim();
        const taskKeys = planGithubTasks.filter((t)=>t.selected).map((t)=>t.key);
        if(status){ status.textContent = (dryRun ? "Dry-run sync…" : "Syncing…") + " (" + (taskKeys.length || "all") + " tasks)"; }
        try {
          const j = await apiJson("/api/plans/" + encodeURIComponent(selectedPlanId) + "/github/sync", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ taskKeys, repo: repo || undefined, dryRun: Boolean(dryRun) }),
          });
          if(j && j.ok){
            const summary = (j.results || []).reduce((acc,x)=>{ acc[x.action] = (acc[x.action]||0)+1; return acc; }, {});
            if(status){
              status.textContent = (dryRun ? "Dry-run: " : "Synced: ") +
                Object.entries(summary).map(([k,v])=>k+"="+v).join(", ");
            }
            await loadPlanGithubTasks();
          } else {
            if(status){ status.textContent = "Sync failed: " + (j && j.error || "unknown"); }
          }
        } catch (err) {
          if(status){ status.textContent = "Sync failed: " + (err && err.message || err); }
        }
      }
      document.getElementById("btnPlanGithubSyncSelected")?.addEventListener("click",()=>{ void runPlanGithubSync(false); });
      document.getElementById("btnPlanGithubDryRun")?.addEventListener("click",()=>{ void runPlanGithubSync(true); });
      async function runPlanReconcile(fix){
        if(!selectedPlanId){ return; }
        const panel = document.getElementById("planReconcilePanel");
        try {
          const j = await apiJson("/api/plans/" + encodeURIComponent(selectedPlanId) + "/reconcile", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ fix: Boolean(fix) }),
          });
          if(!panel){ return; }
          openPlanReconcileModal();
          if(j && j.ok){
            const conflicts = Array.isArray(j.conflicts) ? j.conflicts : [];
            if(conflicts.length === 0){
              panel.innerHTML = '<span style="color:#86efac;">Reconcile clean — no conflicts between markdown structure and stored mappings.</span>';
              return;
            }
            const fixed = Array.isArray(j.fixed) ? j.fixed : [];
            const items = conflicts.map((c)=>{
              const wasFixed = fixed.some((f)=>f.taskKey===c.taskKey && f.kind===c.kind);
              const tag = wasFixed ? '<span class="chip" style="background:rgba(74,222,128,0.18);">fixed</span> ' : '';
              return '<li>' + tag + '<strong>' + escHtml(c.kind) + '</strong>' + (c.taskKey ? ' <code>' + escHtml(c.taskKey) + '</code>' : '') + ' — ' + escHtml(c.detail) + '</li>';
            }).join("");
            const fixBtn = fix ? '' : ' <button type="button" class="reconnect" id="btnPlanReconcileFix">Apply fixes</button>';
            panel.innerHTML = '<div style="margin-bottom:6px;color:#fde68a;">' +
              conflicts.length + ' conflict' + (conflicts.length===1?'':'s') + ' found.' + fixBtn + '</div>' +
              '<ul style="margin:0;padding-left:18px;">' + items + '</ul>';
            document.getElementById("btnPlanReconcileFix")?.addEventListener("click",()=>{ void runPlanReconcile(true); });
          } else {
            panel.innerHTML = '<span style="color:#fca5a5;">Reconcile failed: ' + escHtml(j && j.error || "unknown") + '</span>';
          }
        } catch (err) {
          if(panel){
            openPlanReconcileModal();
            panel.innerHTML = '<span style="color:#fca5a5;">Reconcile failed: ' + escHtml(err && err.message || String(err)) + '</span>';
          }
        }
      }
      document.getElementById("btnPlanReconcile")?.addEventListener("click",()=>{ void runPlanReconcile(false); });
      document.getElementById("btnPlanReconcileClose")?.addEventListener("click",()=>{ closePlanReconcileModal(); });
      document.getElementById("planReconcileModal")?.addEventListener("click",(evt)=>{
        if(evt.target && evt.target.id === "planReconcileModal"){ closePlanReconcileModal(); }
      });
      document.addEventListener("keydown",(evt)=>{
        if(evt.key === "Escape"){
          const modal = document.getElementById("planReconcileModal");
          if(modal && !modal.classList.contains("isHidden")){ closePlanReconcileModal(); }
          if(webFullscreenFallback){
            webFullscreenFallback = false;
            document.getElementById("pane2Web")?.classList.remove("webFullscreenFallback");
            updateWebFullscreenButton();
            syncWebChromeViewport();
          }
          if(docsFullscreenFallback){
            docsFullscreenFallback = false;
            document.getElementById("pane1Docs")?.classList.remove("docsFullscreenFallback");
            updateDocsFullscreenButton();
          }
        }
      });
      document.getElementById("btnPlanMdFullscreen")?.addEventListener("click",()=>{ void togglePlanMdFullscreen(); });
      document.addEventListener("fullscreenchange", ()=>{
        if(document.fullscreenElement && document.fullscreenElement !== document.getElementById("pane2Web")){
          webFullscreenFallback = false;
          document.getElementById("pane2Web")?.classList.remove("webFullscreenFallback");
        }
        if(document.fullscreenElement && document.fullscreenElement !== document.getElementById("pane1Docs")){
          docsFullscreenFallback = false;
          document.getElementById("pane1Docs")?.classList.remove("docsFullscreenFallback");
        }
        updatePlanGraphFullscreenButton();
        updatePlanMdFullscreenButton();
        updateWebFullscreenButton();
        updateDocsFullscreenButton();
        syncWebChromeViewport();
      });
      document.getElementById("btnDocsFullscreen")?.addEventListener("click",()=>{ void toggleDocsFullscreen(); });
      document.getElementById("procFilterInput")?.addEventListener("input",()=>{ void refreshManagedProcesses(); });
      document.getElementById("procStatusFilter")?.addEventListener("change",()=>{ void refreshManagedProcesses(); });
      document.getElementById("procCommandInput")?.addEventListener("keydown",(evt)=>{
        if((evt.metaKey || evt.ctrlKey) && evt.key === "Enter"){
          evt.preventDefault();
          void startManagedProcess();
        }
      });
      document.getElementById("btnDocsReindex")?.addEventListener("click",()=>{ void refreshDocsIndex(true); });
      document.getElementById("btnGraphRebuild")?.addEventListener("click",()=>{ void triggerGraphRebuild(); });
      document.getElementById("btnGraphReconcile")?.addEventListener("click",()=>{ void triggerGraphReconcile(); });
      document.getElementById("btnGraphApplyCorrection")?.addEventListener("click",()=>{ void applyGraphCorrectionPrompt(); });
      document.getElementById("btnGraphViewTechnical")?.addEventListener("click",()=>{
        graphViewMode = "technical";
        resetGraphExplorerState();
        const hint = document.getElementById("graphHint");
        if(hint){ hint.textContent = "Switched to technical graph view."; }
        void refreshGraphErd();
      });
      document.getElementById("btnGraphViewBusiness")?.addEventListener("click",()=>{
        graphViewMode = "business";
        resetGraphExplorerState();
        const hint = document.getElementById("graphHint");
        if(hint){ hint.textContent = "Switched to business logic graph view."; }
        void refreshGraphErd();
      });
      document.getElementById("btnGraphViewBusinessGoal")?.addEventListener("click",()=>{
        graphViewMode = "business-goal";
        resetGraphExplorerState();
        const hint = document.getElementById("graphHint");
        if(hint){ hint.textContent = "Switched to business goal layer."; }
        void refreshGraphErd();
      });
      document.getElementById("btnGraphLocalDeps")?.addEventListener("click",()=>{
        if(!graphFocusState.functionNodeId){ return; }
        graphFocusState.localDeps = !graphFocusState.localDeps;
        const btn = document.getElementById("btnGraphLocalDeps");
        if(btn){ btn.textContent = graphFocusState.localDeps ? "Hide local dependencies" : "Show local dependencies"; }
        rebuildFocusedGraphAndRender();
      });
      document.getElementById("btnGraphExternalDeps")?.addEventListener("click",()=>{
        if(!graphFocusState.functionNodeId){ return; }
        if(!graphFocusState.externalSeedIds.includes(graphFocusState.functionNodeId)){
          graphFocusState.externalSeedIds.push(graphFocusState.functionNodeId);
        }
        graphFocusState.localDeps = true;
        const depsBtn = document.getElementById("btnGraphLocalDeps");
        if(depsBtn){ depsBtn.textContent = "Hide local dependencies"; }
        const hint = document.getElementById("graphExplorerHint");
        if(hint){
          hint.textContent = "Expanded one-degree external dependencies for selected function. Select another function and expand again to cascade.";
        }
        rebuildFocusedGraphAndRender();
      });
      document.getElementById("btnGraphFocusReset")?.addEventListener("click",()=>{
        window.__graphSelectedFnId = "";
        graphFocusState.functionNodeId = null;
        graphFocusState.localDeps = false;
        graphFocusState.externalSeedIds = [];
        const btn = document.getElementById("btnGraphLocalDeps");
        if(btn){
          btn.textContent = "Show local dependencies";
          btn.disabled = true;
        }
        const extBtn = document.getElementById("btnGraphExternalDeps");
        if(extBtn){ extBtn.disabled = true; }
        const resetBtn = document.getElementById("btnGraphFocusReset");
        if(resetBtn){ resetBtn.disabled = true; }
        const list = document.getElementById("graphFunctionList");
        if(list){ list.querySelectorAll(".graphFnBtn").forEach((b)=>b.classList.remove("active")); }
        const explorerHint = document.getElementById("graphExplorerHint");
        if(explorerHint){ explorerHint.textContent = "Focus reset. Select a function from the list."; }
        void refreshGraphErd();
      });
      document.getElementById("btnGraphExit")?.addEventListener("click",()=>{
        resetGraphExplorerState();
        void refreshGraphErd();
      });
      document.getElementById("btnGraphBack")?.addEventListener("click",()=>{
        if (graphFocusState.functionNodeId) {
          document.getElementById("btnGraphFocusReset")?.click();
        } else {
          document.getElementById("btnGraphExit")?.click();
        }
      });
      document.getElementById("btnGraphFitView")?.addEventListener("click",()=>{
        graphViewBox.x = 0;
        graphViewBox.y = 0;
        graphViewBox.w = graphViewBox.baseW;
        graphViewBox.h = graphViewBox.baseH;
        applyGraphViewBox();
      });
      document.getElementById("btnGraphClearFocus")?.addEventListener("click",()=>{
        resetGraphExplorerState();
        void refreshGraphErd();
      });
      document.getElementById("btnGraphOverlayClose")?.addEventListener("click",()=>{ closeGraphOverlay(); });
      document.getElementById("btnGraphFocusModalClose")?.addEventListener("click",()=>{ closeGraphFocusModal(); });
      document.getElementById("graphFocusModal")?.addEventListener("click",(evt)=>{
        if(evt.target && evt.target.id === "graphFocusModal"){ closeGraphFocusModal(); }
      });
      function decodeDocPath(raw){
        if(!raw){ return ""; }
        try{ return decodeURIComponent(raw); } catch(_e){ return raw; }
      }
      document.getElementById("docsFileSelect")?.addEventListener("change",(e)=>{
        const t = e.target;
        const v = t && t.value ? decodeDocPath(t.value) : "";
        if(!v){ clearDocViewer(); return; }
        void loadSelectedDoc(v);
      });
      (function setupDockedBack(){
        const params = new URLSearchParams(location.search);
        const docked = params.get("dock") === "1" && window.parent !== window;
        const back = document.querySelector("a.back");
        if(!back || !docked){ return; }
        back.addEventListener("click", function(e){
          if(e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey){ return; }
          e.preventDefault();
          window.parent.postMessage({ type: "winnow-hide-main-grid" }, window.location.origin);
        });
      })();
      function shortcutPaneNumber(event){
        const code = event.code || "";
        let digit = "";
        if(code.indexOf("Digit") === 0){ digit = code.slice(5); }
        else if(code.indexOf("Numpad") === 0){ digit = code.slice(6); }
        else if(event.key >= "1" && event.key <= "5"){ digit = event.key; }
        if(digit < "1" || digit > "5"){ return ""; }
        return digit;
      }
      function blurEmbeddedFrames(){
        const active = document.activeElement;
        if(active && active.tagName === "IFRAME" && active.blur){ active.blur(); }
        document.querySelectorAll("iframe").forEach(function(frame){
          try {
            if(frame.contentDocument && frame.contentDocument.hasFocus()){ frame.blur(); }
          } catch(_e) {}
        });
      }
      function markPaneFocused(wrapId){
        document.querySelectorAll(".pane").forEach(function(el){ el.classList.remove("isKeyFocused"); });
        const wrap = document.getElementById(wrapId);
        if(wrap){ wrap.classList.add("isKeyFocused"); }
      }
      function focusGridTerminal(paneId){
        const focus = function(){
          const session = paneState.get(paneId);
          if(session && session.term){ session.term.focus(); }
        };
        blurEmbeddedFrames();
        focus();
        requestAnimationFrame(function(){ requestAnimationFrame(focus); });
      }
      function selectedPaneNumber(){
        const focused = document.querySelector(".pane.isKeyFocused");
        if(!focused){ return ""; }
        if(focused.id === "pane1Wrap"){ return "1"; }
        if(focused.id === "pane2Wrap"){ return "2"; }
        if(focused.id === "pane3Wrap"){ return "3"; }
        if(focused.id === "pane4Wrap"){ return "4"; }
        if(focused.id === "pane5Wrap"){ return "5"; }
        return "";
      }
      function focusPane2Surface(){
        if(pane2Mode === "terminal"){
          focusPane2Leaf(pane2ActiveId || "2");
          return;
        }
        if(pane2Mode === "web"){
          const canvas = document.getElementById("webChromeView");
          const input = document.getElementById("webUrl");
          if(canvas && !canvas.classList.contains("isHidden")){ canvas.focus(); return; }
          if(input){ input.focus(); }
          return;
        }
        const frame = document.querySelector("#pane2Workspace iframe");
        if(frame && frame.focus){ frame.focus(); }
      }
      function focusPane1Surface(){
        if(pane1Mode === "live"){
          focusGridTerminal("6");
          return;
        }
        if(pane1Mode === "browser"){
          focusGridTerminal("1");
        }
      }
      function cyclePaneTabs(pane){
        if(pane === "1"){
          const order = ["browser", "live", "trace", "docs"];
          const idx = order.indexOf(pane1Mode);
          const next = order[(idx + 1) % order.length];
          setPane1Tab(next);
          markPaneFocused("pane1Wrap");
          focusPane1Surface();
          return;
        }
        if(pane === "2"){
          const order = ["workspace", "web", "terminal", "graph", "plans", "processes", "scripts"];
          const idx = order.indexOf(pane2Mode);
          const next = order[idx < 0 ? 0 : (idx + 1) % order.length];
          setPane2Tab(next);
          markPaneFocused("pane2Wrap");
          focusPane2Surface();
          return;
        }
        focusNumberedPane(pane);
      }
      function handlePaneShortcut(pane){
        if(selectedPaneNumber() !== pane){
          focusNumberedPane(pane);
          return;
        }
        cyclePaneTabs(pane);
      }
      function focusNumberedPane(pane){
        if(pane === "1"){
          markPaneFocused("pane1Wrap");
          paneCycleTarget = { kind: "grid", id: pane1Mode === "live" ? "6" : "1" };
          focusPane1Surface();
          return;
        }
        if(pane === "2"){
          markPaneFocused("pane2Wrap");
          paneCycleTarget = { kind: "shell", id: pane2ActiveId || "2" };
          focusPane2Surface();
          return;
        }
        if(pane === "3" || pane === "4" || pane === "5"){
          if(pane1Expanded){ setPane1Expanded(false); }
          markPaneFocused("pane" + pane + "Wrap");
          paneCycleTarget = { kind: "grid", id: pane };
          focusGridTerminal(pane);
        }
      }
      function togglePane1Fullscreen(){
        setPane1Expanded(!pane1Expanded);
      }
      function reconnectGridPane(paneId){
        const current = paneState.get(paneId);
        if(current && current.ws){ current.ws.close(); }
        openPane(paneId);
        requestAnimationFrame(function(){
          const next = paneState.get(paneId);
          if(next && next.term){ next.term.focus(); }
        });
      }
      function reconnectPane2Leaf(leafId){
        const key = pane2StateKey(leafId);
        const current = paneState.get(key);
        if(current && current.ws){ current.ws.close(); }
        paneState.delete(key);
        openPane2Leaf(leafId);
        requestAnimationFrame(function(){
          resizeAll();
          focusPane2Leaf(leafId);
        });
      }
      function reconnectFocusedPane(){
        const active = document.activeElement;
        if(active && active.closest){
          const leaf = active.closest("#pane2termRoot .termLeaf");
          if(leaf && leaf.id.indexOf("pane2leaf-") === 0){
            const leafId = leaf.id.slice("pane2leaf-".length);
            if(leafId){
              paneCycleTarget = { kind: "shell", id: leafId };
              reconnectPane2Leaf(leafId);
              return;
            }
          }
        }
        if(active){
          const pane6 = document.getElementById("pane6");
          if(pane6 && pane6.contains(active)){
            reconnectGridPane("6");
            return;
          }
          const pane1 = document.getElementById("pane1");
          const pane1Wrap = document.getElementById("pane1Wrap");
          if((pane1 && pane1.contains(active)) || (pane1Wrap && pane1Wrap.contains(active))){
            reconnectGridPane("1");
            return;
          }
          const gridIds = ["3", "4", "5"];
          for(let i = 0; i < gridIds.length; i++){
            const id = gridIds[i];
            const host = document.getElementById("pane" + id);
            if(host && host.contains(active)){
              reconnectGridPane(id);
              return;
            }
          }
        }
        if(!paneCycleTarget || !paneCycleTarget.id){ return; }
        if(paneCycleTarget.kind === "shell"){
          reconnectPane2Leaf(paneCycleTarget.id);
          return;
        }
        if(paneCycleTarget.kind === "grid"){
          reconnectGridPane(paneCycleTarget.id);
        }
      }
      window.addEventListener("message", function(event){
        if(event.origin !== window.location.origin){ return; }
        const data = event.data;
        if(!data || data.type !== "winnow-focus-pane"){ return; }
        handlePaneShortcut(String(data.pane || ""));
      });
      window.addEventListener("resize", resizeAll);
      document.addEventListener("pointerdown", function(event){
        paneCycleArmed = false;
        const target = event.target;
        if(!target || !target.closest){ return; }
        const pane = target.closest(".pane");
        if(!pane){ return; }
        document.querySelectorAll(".pane").forEach(function(el){ el.classList.remove("isKeyFocused"); });
        pane.classList.add("isKeyFocused");
        const leaf = target.closest("#pane2termRoot .termLeaf");
        if(!leaf){ return; }
        pane2ActiveId = leaf.id.replace("pane2leaf-", "");
        document.querySelectorAll("#pane2termRoot .termLeaf").forEach(function(el){
          el.classList.toggle("isActive", el === leaf);
        });
      }, true);
      document.addEventListener("keydown",(event)=>{
        if(event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey){
          const key = event.key;
          const paneNumber = shortcutPaneNumber(event);
          if(paneNumber){
            event.preventDefault();
            event.stopPropagation();
            handlePaneShortcut(paneNumber);
            return;
          }
          paneCycleArmed = false;
          if(key === "e" || key === "E"){
            event.preventDefault();
            event.stopPropagation();
            togglePane1Fullscreen();
            return;
          }
          if(key === "s" || key === "S"){
            event.preventDefault();
            event.stopPropagation();
            reconnectFocusedPane();
            return;
          }
          if(key === "[" || key === "]" || event.code === "BracketLeft" || event.code === "BracketRight"){
            const wrap = document.getElementById("pane2TerminalWrap");
            const activeEl = document.activeElement;
            if(pane2Mode === "terminal" && wrap && !wrap.classList.contains("isHidden") && activeEl && wrap.contains(activeEl)){
              event.preventDefault();
              event.stopPropagation();
              const forward = key === "]" || event.code === "BracketRight";
              focusPane2ShellBy(forward ? 1 : -1);
              return;
            }
          }
        } else if(!event.metaKey){
          paneCycleArmed = false;
        }
        if(pane2Mode === "terminal" && event.metaKey && !event.ctrlKey && !event.altKey){
          const wrap = document.getElementById("pane2TerminalWrap");
          const active = document.activeElement;
          if(wrap && !wrap.classList.contains("isHidden") && active && wrap.contains(active)){
            const key = event.key;
            if(key === "d" || key === "D"){
              event.preventDefault();
              event.stopPropagation();
              splitPane2(event.shiftKey ? "col" : "row");
              return;
            }
          }
        }
        if(event.key === "Escape"){
          const modal = document.getElementById("graphFocusModal");
          if(modal && !modal.classList.contains("isHidden")){
            closeGraphFocusModal();
            return;
          }
        }
        if(event.key === "Escape" && graphOverlayOpen){
          closeGraphOverlay();
          return;
        }
        if(event.key === "Escape" && pane1Expanded){
          setPane1Expanded(false);
        }
      }, true);
      initGraphCanvasInteractions();
      panes.forEach((paneId)=>openPane(paneId));
      setPane1Tab("browser");
      setPane1Expanded(pane1Expanded);
      startPane1TracePolling();
      startToolbarAgentCountPolling();
      setPane2Tab("workspace");
      setPlanGraphVisibility(true);
      document.querySelectorAll(".reconnect[data-pane]").forEach((btn)=>{
        btn.addEventListener("click",()=>{
          const paneId = btn.getAttribute("data-pane");
          if(!paneId){ return; }
          if(paneId === PANE2_ID){
            reconnectPane2Leaf(pane2ActiveId || "2");
            return;
          }
          reconnectGridPane(paneId);
        });
      });
      setTimeout(resizeAll, 120);
    </script>
  </body>
</html>`;
}
