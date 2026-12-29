<template>
  <view class="screen">
    <view class="between">
      <text class="title">积分排名</text>
      <button class="subtle" :disabled="loading" @click="load">{{ loading ? "刷新中…" : "刷新" }}</button>
    </view>
    <text class="caption">仅统计已结算的牌局</text>
    <view v-if="loading || error || !items.length" class="panel state">
      <text class="name">{{ loading ? "正在读取排名…" : error || "还没有积分记录" }}</text>
      <text v-if="!loading && !error">结算第一手牌后，就可以查看排名。</text>
      <button v-if="error" @click="load">重新加载</button>
    </view>
    <view v-else class="panel">
      <view v-for="(item, i) in items" :key="item.userId" class="row">
        <text class="rank figures" :class="{ first: !i }">{{ i + 1 }}</text>
        <view class="grow">
          <text class="name">{{ playerLabel(item.userId) }}</text>
          <text v-if="item.title" class="badge owner">{{ item.title }}</text>
          <text class="caption">{{ item.handsCount }} 手　胜率 {{ Math.round(item.winRate * 100) }}%</text>
        </view>
        <text class="points figures" :class="{ gain: item.netProfit > 0, loss: item.netProfit < 0 }">{{ signed(item.netProfit) }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import { api } from "../../utils/api.js";
import { playerLabel, readScore, signed } from "../../utils/scorebook.js";

const roomId = ref("");
const items = ref([]);
const loading = ref(false);
const error = ref("");

onLoad(options => {
  roomId.value = options.roomId;
  load();
});

async function load() {
  if (loading.value) return;
  loading.value = true;
  error.value = "";
  try {
    const result = await readScore(api.getLeaderboard(roomId.value));
    items.value = result.items;
  } catch (err) {
    error.value = err.message;
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.panel { margin-top: 20px; }
.rank { width: 28px; line-height: 32px; text-align: center; color: #536861; }
.first { background: #f7d98e; color: #593e0b; border-radius: 7px; font-weight: 700; }
.points { font-size: 18px; font-weight: 700; overflow-wrap: anywhere; max-width: 45%; }
.badge { margin-left: 6px; }
</style>
