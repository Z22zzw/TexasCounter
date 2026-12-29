<template>
  <view class="screen">
    <view v-if="!room || error" class="panel state">
      <text>{{ error || "正在读取房间…" }}</text>
      <button v-if="error" @click="loadRoom">重新加载</button>
    </view>
    <template v-else>
      <view class="felt">
        <text class="title">{{ room.name }}</text>
        <view class="between invitation">
          <view>
            <text class="caption">房间码</text>
            <text class="figures code">{{ room.code }}</text>
          </view>
          <button class="copy" @click="copyCode">复制房间码</button>
        </view>
        <button v-if="hand" class="gold" @click="goHand(hand)">继续第 {{ hand.handNo }} 手</button>
        <button v-else-if="isOwner" class="gold" :disabled="loading" :loading="starting" @click="startHand">开始一手牌</button>
        <text v-else class="caption">等待房主开局，开局后刷新即可进入。</text>
      </view>

      <view class="section-head">
        <text>成员（{{ members.length }}）</text>
        <button class="subtle" :disabled="loading || starting" @click="loadRoom">{{ loading ? "刷新中…" : "刷新" }}</button>
      </view>
      <view class="panel">
        <view v-for="(member, i) in members" :key="member.id" class="row">
          <text class="seat figures">{{ i + 1 }}</text>
          <text class="grow name">{{ playerLabel(member.userId) }}</text>
          <text v-if="member.role === 'owner'" class="badge owner">房主</text>
        </view>
      </view>
      <button class="ranking" @click="goLeaderboard">查看排行榜</button>
    </template>
  </view>
</template>

<script setup>
import { computed, ref } from "vue";
import { onLoad, onShow } from "@dcloudio/uni-app";
import { api } from "../../utils/api.js";
import { playerLabel, readScore } from "../../utils/scorebook.js";

const roomId = ref("");
const room = ref(null);
const hand = ref(null);
const members = ref([]);
const loading = ref(false);
const starting = ref(false);
const error = ref("");
const userId = uni.getStorageSync("user")?.id;
const isOwner = computed(() => !!userId && room.value?.ownerUserId === userId);

onLoad(options => { roomId.value = options.roomId; });
onShow(loadRoom);

async function loadRoom() {
  if (loading.value) return;
  loading.value = true;
  error.value = "";
  try {
    const result = await readScore(api.getRoom(roomId.value));
    room.value = result.room;
    members.value = result.members.slice().sort((a, b) => a.joinedAt.localeCompare(b.joinedAt));
    hand.value = result.currentHand;
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}
function copyCode() {
  uni.setClipboardData({
    data: room.value.code,
    fail: () => uni.showToast({ title: "请手动复制房间码", icon: "none" }),
  });
}
async function startHand() {
  if (starting.value || loading.value || !isOwner.value) return;
  starting.value = true;
  try {
    hand.value = await readScore(api.startHand(roomId.value));
    goHand(hand.value);
  } catch (err) {
    uni.showToast({ title: err.message, icon: "none" });
    await loadRoom();
  } finally {
    starting.value = false;
  }
}
function goHand(item) {
  uni.navigateTo({
    url: `/pages/hand/index?handId=${item.handId}&roomId=${roomId.value}&handNo=${item.handNo}`,
  });
}
function goLeaderboard() {
  uni.navigateTo({ url: "/pages/leaderboard/index?roomId=" + roomId.value });
}
</script>

<style scoped>
.invitation { margin: 18px 0; padding: 15px 0; border-top: 1px solid #397367; }
.code { font-size: 28px; font-weight: 700; letter-spacing: 2px; }
.copy { min-height: 44px; border: 1px solid #80ac9e; background: transparent; font-size: 14px; padding: 0 10px; color: #fff; }
.seat { text-align: center; width: 32px; line-height: 32px; color: #36665b; background: #edf4ee; border-radius: 50%; }
.ranking { margin-top: 22px; }
</style>
