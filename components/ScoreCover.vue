<template>
  <view class="cover">
    <view class="rail" aria-hidden="true">
      <view class="fan">
        <view class="card back"></view>
        <view class="card heart">
          <text class="corner">K</text><text class="suit">♥</text>
        </view>
        <view class="card ace">
          <text class="corner">A</text><text class="suit">♠</text><text class="corner low">A</text>
        </view>
        <view class="chip"><view class="rim">♦</view></view>
      </view>
    </view>
    <view class="intro">
      <text class="headline">德州计分</text>
      <text class="description">{{ login ? "微信登录后即可创建或加入房间" : "和朋友开一桌，记下每一手。" }}</text>
      <button class="gold" :loading="busy" :disabled="busy" @click="enter">
        {{ login ? "微信一键登录" : "进入房间大厅" }}
      </button>
      <text v-if="error" class="notice">{{ error }}</text>
    </view>
  </view>
</template>

<script setup>
import { ref } from "vue";
import { api, setToken } from "../utils/api.js";

defineOptions({ options: { styleIsolation: "apply-shared" } });
const props = defineProps({ login: Boolean });
const busy = ref(false);
const error = ref("");

async function enter() {
  if (!props.login) {
    const url = uni.getStorageSync("token") ? "/pages/rooms/index" : "/pages/login/index";
    uni.navigateTo({ url });
    return;
  }
  if (busy.value) return;
  busy.value = true;
  error.value = "";
  try {
    let code;
    // #ifdef H5
    if (process.env.NODE_ENV !== "development") {
      error.value = "请在微信小程序中打开德州计分并登录。";
      return;
    }
    code = "dev-code";
    // #endif
    if (!code) {
      const result = await uni.login({ provider: "weixin" });
      code = result.code;
    }
    if (!code) throw new Error();
    const { statusCode, data } = await api.wechatLogin(code);
    if (statusCode !== 200 || !data?.token || !data.user) throw new Error();
    setToken(data.token);
    uni.setStorageSync("user", data.user);
    uni.setStorageSync("token", data.token);
    uni.redirectTo({ url: "/pages/rooms/index" });
  } catch {
    error.value = "登录未完成，请在微信小程序中重试。";
  } finally {
    busy.value = false;
  }
}
</script>

<style scoped>
.cover {
  min-height: calc(100vh - var(--window-top, 0px));
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 30px;
  overflow: hidden;
  padding: 28px 24px calc(38px + env(safe-area-inset-bottom));
  color: white;
  background: radial-gradient(ellipse at 50% 38%, #166855, #0c4d43 61%);
}
.rail {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 485px;
  height: 274px;
  border: 1px solid rgba(244,215,150,.48);
  box-shadow: 0 0 0 7px #125948, 0 0 0 8px rgba(244,215,150,.25);
  border-radius: 150px;
  transform: rotate(-9deg);
}
.fan { width: 228px; height: 202px; position: relative; transform: rotate(9deg); }
.card {
  position: absolute;
  top: 17px;
  left: 57px;
  height: 164px;
  width: 116px;
  border-radius: 11px;
  box-shadow: 0 9px 20px rgba(3,24,19,.28);
  background: #fffdf3;
  color: #132f2d;
  font-family: Georgia, "Times New Roman", serif;
  line-height: 1;
}
.back {
  left: 17px;
  top: 23px;
  transform: rotate(-23deg);
  border: 5px solid #fffdf3;
  background: repeating-linear-gradient(45deg,#12695b 0,#12695b 5px,#81b2a3 5px,#81b2a3 6px);
}
.heart { color: #bb3447; transform: rotate(-7deg); left: 48px; top: 8px; }
.ace { transform: rotate(13deg); left: 97px; }
.corner { position: absolute; top: 8px; left: 10px; font-size: 25px; font-weight: 700; }
.low { top: auto; left: auto; right: 10px; bottom: 8px; transform: rotate(180deg); }
.suit { display: block; text-align: center; line-height: 155px; font-size: 81px; }
.chip {
  position: absolute;
  bottom: 7px;
  left: 46px;
  width: 65px;
  height: 65px;
  border-radius: 50%;
  border: 6px dashed #ffe7a9;
  box-shadow: 0 0 0 2px #a5363c, 0 5px 0 1px #7e222f, 0 10px 14px rgba(24,23,20,.3);
  background: #b63c47;
  padding: 6px;
}
.rim { line-height: 37px; color: #ffedbb; font-size: 29px; text-align: center; border: 2px solid; border-radius: 50%; }
.intro { width: 100%; max-width: 365px; text-align: center; }
.headline { display: block; font-size: 40px; font-weight: 700; letter-spacing: 3px; }
.description, .notice { display: block; margin-top: 5px; color: #cce5da; }
.intro button { width: 100%; margin-top: 32px; min-height: 54px; font-size: 18px; }
.notice { color: #ffebba; font-size: 14px; margin-top: 14px; }
@media (max-height: 630px) {
  .rail { height: 200px; }
  .fan { transform: rotate(9deg) scale(.8); }
  .intro button { margin-top: 20px; }
}
</style>
