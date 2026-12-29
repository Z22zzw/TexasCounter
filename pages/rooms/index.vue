<template>
  <view class="screen">
    <view class="felt">
      <text class="title">房间大厅</text>
      <text class="caption">开一桌，或输入朋友分享的六位房间码。</text>
      <view class="actions">
        <button class="gold" @click="open('create')">创建房间</button>
        <button @click="open('code')">房间码加入</button>
      </view>
    </view>

    <view class="section-head">
      <text>进行中（{{ rooms.length }}）</text>
      <button class="subtle" :disabled="loading || busy" @click="loadRooms">刷新</button>
    </view>
    <view v-if="loading || loadError || !rooms.length" class="panel state">
      <text class="name">{{ loading ? "正在读取房间…" : loadError || "还没有人开桌" }}</text>
      <button v-if="loadError" @click="loadRooms">重新加载</button>
      <text v-else-if="!loading">创建房间后，把房间码分享给朋友。</text>
    </view>
    <view v-else class="panel">
      <button v-for="room in rooms" :key="room.id" class="row room" :disabled="busy" @click="choose(room)">
        <text class="symbol" aria-hidden="true">♠</text>
        <view class="grow">
          <text class="name">{{ room.name }}</text>
          <text class="caption">{{ room.ownerUserId === userId ? "我创建的" : room.passwordHash ? "需房间密码" : "可加入" }}</text>
        </view>
        <text class="chevron" aria-hidden="true">›</text>
      </button>
    </view>

    <view v-if="mode" class="mask" @click="close">
      <view class="sheet" @click.stop>
        <view class="between">
          <text class="name grow">{{ mode === 'create' ? "创建房间" : picked ? "加入 " + picked.name : "房间码加入" }}</text>
          <button class="subtle" :disabled="busy" @click="close">取消</button>
        </view>
        <template v-if="mode === 'create'">
          <label for="room-name">房间名称</label>
          <input id="room-name" v-model="name" class="field" maxlength="100" placeholder="例如，周五朋友局" />
        </template>
        <template v-if="mode === 'code'">
          <label for="room-code">六位房间码</label>
          <input id="room-code" v-model="code" maxlength="6" class="field figures code" placeholder="字母或数字" @confirm="submit" />
        </template>
        <template v-else>
          <label for="room-pass">{{ mode === "create" ? "房间密码（选填）" : "房间密码" }}</label>
          <input id="room-pass" v-model="password" class="field" password placeholder="输入房间密码" @confirm="submit" />
        </template>
        <text v-if="formError" class="loss warning">{{ formError }}</text>
        <button class="primary submit" :disabled="!valid || busy" :loading="busy" @click="submit">
          {{ mode === "create" ? "确认创建" : "加入房间" }}
        </button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from "vue";
import { onShow } from "@dcloudio/uni-app";
import { api } from "../../utils/api.js";
import { readScore } from "../../utils/scorebook.js";

const userId = uni.getStorageSync("user")?.id;
const rooms = ref([]);
const loading = ref(false);
const busy = ref(false);
const loadError = ref("");
const formError = ref("");
const mode = ref("");
const picked = ref(null);
const name = ref("");
const code = ref("");
const password = ref("");
const valid = computed(() => {
  if (mode.value === "create") return !!name.value.trim();
  if (mode.value === "code") return /^[a-z0-9]{6}$/i.test(code.value.trim());
  return !!password.value;
});

onShow(loadRooms);
async function loadRooms() {
  if (loading.value) return;
  loading.value = true;
  loadError.value = "";
  try {
    const { items } = await readScore(api.listRooms());
    rooms.value = items.slice().reverse();
  } catch (err) {
    loadError.value = err.message;
  } finally {
    loading.value = false;
  }
}

function open(next, room = null) {
  mode.value = next;
  picked.value = room;
  name.value = code.value = password.value = formError.value = "";
}
function close() {
  if (!busy.value) mode.value = "";
}
function enter(id) {
  mode.value = "";
  uni.navigateTo({ url: "/pages/room-detail/index?roomId=" + encodeURIComponent(id) });
}

async function choose(room) {
  if (busy.value) return;
  busy.value = true;
  try {
    const details = await readScore(api.getRoom(room.id));
    if (details.members.some(m => m.userId === userId)) return enter(room.id);
    if (room.passwordHash) return open("password", room);
    const { confirm } = await uni.showModal({
      title: "加入房间？",
      content: room.name,
      confirmText: "加入",
    });
    if (!confirm) return;
    await readScore(api.joinByCode(room.id, room.code));
    enter(room.id);
  } catch (err) {
    uni.showToast({ title: err.message, icon: "none" });
  } finally {
    busy.value = false;
  }
}

async function submit() {
  if (!valid.value || busy.value) return;
  busy.value = true;
  formError.value = "";
  try {
    if (mode.value === "create") {
      const result = await readScore(api.createRoom(name.value.trim(), password.value || undefined));
      enter(result.id);
    } else if (mode.value === "code") {
      // The endpoint needs both the internal ID and the six-character invite code.
      const roomCode = code.value.trim().toUpperCase();
      const { items } = await readScore(api.listRooms());
      const room = items.find(item => item.code === roomCode);
      if (!room) throw new Error("没有找到房间，请核对六位房间码");
      await readScore(api.joinByCode(room.id, roomCode));
      enter(room.id);
    } else {
      await readScore(api.joinByList(picked.value.id, password.value));
      enter(picked.value.id);
    }
  } catch (err) {
    formError.value = err.message;
  } finally {
    busy.value = false;
  }
}
</script>

<style scoped>
.felt .caption { margin-top: 6px; }
.room { width: 100%; justify-content: flex-start; background: transparent; text-align: left; font-weight: 400; border-radius: 0; }
.symbol { font: 26px/42px Georgia, serif; text-align: center; width: 36px; color: #0c4d43; background: #edf4ee; border-radius: 8px; }
.chevron { font-size: 26px; color: #63746c; }
.mask { position: fixed; z-index: 10; top: 0; left: 0; right: 0; bottom: 0; display: flex; align-items: flex-end; justify-content: center; background: rgba(3,28,23,.48); }
.sheet { padding: 16px 22px calc(24px + env(safe-area-inset-bottom)); background: #fff; border-radius: 24px 24px 0 0; width: 100%; max-width: 600px; max-height: 92%; overflow-y: auto; }
.sheet .name { font-size: 21px; }
.sheet label, .warning { display: block; margin: 14px 0 6px; font-size: 14px; }
.submit { margin-top: 24px; }
.code { text-transform: uppercase; letter-spacing: 2px; }
</style>
