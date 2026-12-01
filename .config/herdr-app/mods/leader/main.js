import { View, div } from "gpui-kit";
import { v_flex, h_flex } from "gpui-base";
import { run, theme, closeOverlay, props } from "herdr";

const CHORDS = [
  { key: "c", shift: false, label: "c", desc: "New tab", cmd: "tab.new" },
  { key: "x", shift: true, label: "Shift+X", desc: "Close tab", cmd: "tab.close" },
  { key: "r", shift: false, label: "r", desc: "Rename tab", cmd: "tab.rename" },
  { key: "r", shift: true, label: "Shift+R", desc: "Rename space", cmd: "space.rename" },
  { key: "z", shift: false, label: "z", desc: "Zoom pane", cmd: "pane.zoom" },
  { key: "x", shift: false, label: "x", desc: "Close pane", cmd: "pane.close" },
  { key: "-", shift: false, label: "-", desc: "Split horizontal", cmd: "pane.split", args: { direction: "down" } },
  { key: "|", altKey: "\\", shift: true, label: "|", desc: "Split vertical", cmd: "pane.split", args: { direction: "right" } },
];

export default class Leader extends View {
  init(_props, cx) {
    this.at = 0;
    this.handle = cx.focus_handle();
    this.handle.focus();
    cx.timer.after(30, () => this.handle?.focus());
  }

  trigger(cmd, args) {
    const overlay = props()?.overlay;
    if (overlay) closeOverlay(overlay);
    run(cmd, args);
  }

  render() {
    const t = theme();
    return v_flex()
      .id("leader")
      .track_focus(this.handle)
      .w_full()
      .p(12)
      .gap(6)
      .bg(t.popover)
      .text_size(13)
      .on_key_down((e, cx) => {
        if (e.key === "escape") {
          const overlay = props()?.overlay;
          if (overlay) closeOverlay(overlay);
          cx.stop_propagation();
          return;
        }
        if (e.key === "down") {
          this.at = (this.at + 1) % CHORDS.length;
          cx.stop_propagation();
          cx.notify();
          return;
        }
        if (e.key === "up") {
          this.at = (this.at + CHORDS.length - 1) % CHORDS.length;
          cx.stop_propagation();
          cx.notify();
          return;
        }
        if (e.key === "enter") {
          const sel = CHORDS[this.at];
          if (sel) this.trigger(sel.cmd, sel.args);
          cx.stop_propagation();
          return;
        }
        const k = e.key?.toLowerCase();
        const shift = Boolean(e.modifiers?.shift);
        const match = CHORDS.find((c) => (c.key === "|" ? k === "|" || (k === c.altKey && shift) : c.key === k && c.shift === shift));
        if (match) {
          cx.stop_propagation();
          this.trigger(match.cmd, match.args);
        }
      })
      .child(
        div()
          .px(6)
          .pb(4)
          .text_size(11.5)
          .font_medium()
          .text_color(t.dim)
          .child("Ctrl+Space …"),
      )
      .children(
        CHORDS.map((c, i) =>
          h_flex()
            .id(`chord-${c.label}`)
            .h(28)
            .px(8)
            .gap(10)
            .rounded(6)
            .items_center()
            .cursor_pointer()
            .when(i === this.at, (el) => el.bg(t.selected))
            .hover((s) => s.bg(t.hover))
            .on_click(() => this.trigger(c.cmd, c.args))
            .child(
              div()
                .w(58)
                .text_size(12)
                .font_semibold()
                .text_color(t.accent)
                .child(c.label),
            )
            .child(div().flex_1().text_color(t.foreground).child(c.desc)),
        ),
      );
  }
}
