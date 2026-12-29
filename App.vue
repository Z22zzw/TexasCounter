<script>
import { setToken } from "./utils/api.js";

export default {
  onLaunch() {
    setToken(uni.getStorageSync("token") || "");
  },
};
</script>

<style>
page {
  background: #f4f5ef;
  color: #143833;
  font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
  font-size: 15px;
  line-height: 1.55;
}
view, button, input, text { box-sizing: border-box; }
button {
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  padding: 0 15px;
  min-height: 48px;
  font: inherit;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.35;
  border-radius: 13px;
  background: #e2ebe4;
  color: #164f45;
}
button::after { border: 0; }
button[disabled] { background: #e4e9e4; color: #63746c; }
.button-hover { opacity: .76; }
.primary { background: #0c4d43; color: white; }
.subtle { background: transparent; color: #205b50; min-height: 44px; padding: 0 6px; font-size: 14px; }
.field {
  display: block;
  height: 50px;
  width: 100%;
  min-width: 0;
  border: 1px solid #b9c9c1;
  border-radius: 12px;
  background: #fcfcf8;
  padding: 0 14px;
  font-size: 16px;
  line-height: 48px;
}
.field:focus-within { border-color: #0c4d43; box-shadow: 0 0 0 2px #d1e5da; }
.screen { width: 100%; max-width: 620px; margin: 0 auto; padding: 19px 18px 36px; padding-bottom: calc(36px + env(safe-area-inset-bottom)); }
.felt { background: #0c4d43; color: #fff; padding: 22px; border-radius: 20px; }
.felt .caption { color: #c5ded7; }
.felt .subtle { color: #fae3aa; }
.gold { background: #f7d98e; color: #143833; }
.title { font-size: 26px; font-weight: 700; line-height: 1.35; word-break: break-all; }
.caption { display: block; color: #536861; font-size: 14px; }
.figures { font-variant-numeric: tabular-nums; font-family: "SFMono-Regular", Consolas, monospace; }
.between, .actions, .row, .section-head { display: flex; align-items: center; gap: 12px; }
.between, .section-head { justify-content: space-between; }
.section-head { font-weight: 600; font-size: 18px; margin: 22px 0 10px; min-height: 36px; }
.actions { margin-top: 16px; }
.actions button { min-width: 0; flex: 1; }
.panel { border-radius: 16px; background: #fff; padding: 0 16px; }
.row { padding: 15px 0; line-height: 1.5; }
.row + .row { border-top: 1px solid #e6ece6; }
.grow { flex: 1; min-width: 0; overflow-wrap: anywhere; word-break: break-all; }
.name { font-size: 16px; font-weight: 600; }
.badge { display: inline-block; font-size: 12px; padding: 3px 9px; border-radius: 9px; color: #0c5746; background: #e2f2e9; }
.badge.owner { color: #734709; background: #fff0c8; }
.state { text-align: center; padding: 38px 17px; color: #536861; font-size: 14px; }
.state .name { display: block; margin-bottom: 6px; color: #163b35; }
.state button { margin: 15px auto 0; }
.gain { color: #057456; }
.loss { color: #ab3444; }
</style>
