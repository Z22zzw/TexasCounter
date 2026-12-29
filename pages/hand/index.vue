<template>
  <view class="screen">
    <view v-if="error || !details" class="panel state">
      <text>{{ error || "正在读取本手记录…" }}</text>
      <button v-if="error" @click="load">重新加载</button>
    </view>
    <template v-else>
      <view class="felt">
        <view class="between">
          <text class="caption grow">{{ details.room.name }}</text>
          <text class="badge">{{ settled ? "已结算" : "进行中" }}</text>
        </view>
        <text class="title">{{ handNo ? "第 " + handNo + " 手" : "当前牌局" }}</text>
        <view class="between totals">
          <view class="grow">
            <text class="caption">本手总分</text>
            <text class="pool figures">{{ total }}</text>
          </view>
          <view class="grow">
            <text class="caption">{{ settled ? "我的净积分" : "我已投入" }}</text>
            <text class="pool figures">{{ personal }}</text>
          </view>
        </view>
      </view>

      <template v-if="settled">
        <view class="section-head">结算结果</view>
        <view class="panel">
          <view v-for="entry in payouts" :key="entry.id" class="row">
            <text class="grow name">{{ playerLabel(entry.userId) }}</text>
            <text class="gain figures">{{ signed(entry.amount) }}</text>
          </view>
        </view>
        <button class="primary finish" @click="backToRoom">返回房间</button>
      </template>
      <template v-else-if="participating">
        <view class="section-head">记一笔</view>
        <view class="panel record">
          <view class="between">
            <input class="field grow figures" type="number" v-model="amount"
              placeholder="输入正整数" aria-label="本次积分" @confirm="record" />
            <button class="primary" :disabled="!valid || busy" @click="record">确认下注</button>
          </view>
          <view class="actions quick">
            <button v-for="value in choices" :key="value" :class="{ selected: Number(amount) === value }"
              :disabled="busy" @click="amount = String(value)">{{ value }}</button>
          </view>
        </view>
        <view class="section-head">
          <text>我的结果</text>
          <text class="caption">{{ result ? "已记录，结算前可改" : "请选择" }}</text>
        </view>
        <view class="actions results">
          <button :disabled="busy" :class="{ selected: result === 'win' }" @click="mark('win')">{{ result === 'win' ? "✓ " : "" }}我赢了</button>
          <button :disabled="busy" :class="{ selected: result === 'lose' }" @click="mark('lose')">{{ result === 'lose' ? "✓ " : "" }}我输了</button>
        </view>
        <button v-if="isOwner" class="primary finish" :disabled="busy" @click="confirmSettlement">结束并结算</button>
        <text v-else class="caption wait">结果记好后，等待房主结算并刷新流水。</text>
      </template>
      <view v-else class="panel state">本手未参与，返回房间等待下一手。</view>

      <view class="section-head">
        <text>本手流水</text>
        <button class="subtle" :disabled="busy" @click="load">刷新流水</button>
      </view>
      <view class="panel">
        <text v-if="!ledger.length" class="caption state">本手还没有记录</text>
        <view v-for="entry in ledger" :key="entry.id" class="row">
          <text class="badge" :class="{ owner: entry.entryType === 'payout' }">{{ types[entry.entryType] || entry.entryType }}</text>
          <text class="grow">{{ playerLabel(entry.userId) }}</text>
          <text class="figures name" :class="entry.amount > 0 ? 'gain' : 'loss'">{{ signed(entry.amount) }}</text>
        </view>
      </view>
    </template>
  </view>
</template>

<script setup>
import { ref, computed } from "vue";
import { onLoad } from "@dcloudio/uni-app";
import { api } from "../../utils/api.js";
import { playerLabel, readScore, signed } from "../../utils/scorebook.js";

const choices = [1, 5, 10, 20];
const types = { ante: "底分", bet: "下注", payout: "分配", adjust: "调整" };
const userId = uni.getStorageSync("user")?.id;
const handId = ref("");
const roomId = ref("");
const handNo = ref("");
const details = ref(null);
const ledger = ref([]);
const amount = ref("5");
const result = ref("");
const busy = ref(false);
const error = ref("");
const payouts = computed(() => ledger.value.filter(item => item.entryType === "payout"));
const settled = computed(() => payouts.value.length > 0);
const participating = computed(() => ledger.value.some(item => item.userId === userId && item.entryType === "ante"));
const isOwner = computed(() => !!userId && details.value?.room?.ownerUserId === userId);
const valid = computed(() => /^\d+$/.test(amount.value) && Number.isSafeInteger(Number(amount.value)) && Number(amount.value) > 0);

// Sum display values in hundredths. Payouts and rounding are always determined by the server.
function sumRows(filter) {
  return ledger.value.filter(filter).reduce((sum, row) => sum + Math.round(Number(row.amount) * 100), 0) / 100;
}
const total = computed(() => Math.abs(sumRows(row => ["ante", "bet"].includes(row.entryType))).toFixed(2));
const personal = computed(() => {
  const n = sumRows(row => row.userId === userId);
  return settled.value ? signed(n.toFixed(2)) : Math.abs(n).toFixed(2);
});

onLoad(options => {
  handId.value = options.handId;
  roomId.value = options.roomId;
  handNo.value = options.handNo;
  load();
});

async function refresh() {
  const { items } = await readScore(api.getHandLedger(handId.value));
  if (!roomId.value) roomId.value = items[0]?.roomId;
  if (!roomId.value) throw new Error("无法识别房间，请返回后重试");
  details.value = await readScore(api.getRoom(roomId.value));
  ledger.value = items.slice().reverse();
  const current = details.value.currentHand;
  if (current?.handId === handId.value) {
    handNo.value = current.handNo;
    result.value = current.isWinner ? "win" : current.isLoser ? "lose" : "";
  }
}
async function load() {
  if (busy.value) return;
  busy.value = true;
  error.value = "";
  try {
    await refresh();
  } catch (err) {
    error.value = err.message;
  } finally {
    busy.value = false;
  }
}
async function save(action, success) {
  if (busy.value || settled.value) return;
  busy.value = true;
  try {
    await readScore(action());
    if (success) uni.showToast({ title: success, icon: "success" });
  } catch (err) {
    uni.showToast({ title: err.message, icon: "none" });
  } finally {
    busy.value = false;
    await load();
  }
}
function record() {
  if (valid.value) save(() => api.placeBet(handId.value, Number(amount.value)), "已记入流水");
}
function mark(value) {
  save(() => api.markResult(handId.value, value), "已记录结果");
}
function confirmSettlement() {
  if (!isOwner.value || busy.value) return;
  uni.showModal({
    title: "确认结束本手？",
    content: "请确认所有人已标记结果。结算后无法再修改本手记录。",
    confirmText: "确认结算",
    success: ({ confirm }) => {
      if (confirm) save(() => api.settleHand(handId.value));
    },
  });
}
function backToRoom() {
  if (getCurrentPages().length > 1) uni.navigateBack();
  else uni.redirectTo({ url: "/pages/room-detail/index?roomId=" + roomId.value });
}
</script>

<style scoped>
.totals { border-top: 1px solid #397367; margin-top: 14px; padding-top: 14px; }
.pool { display: block; font-weight: 700; font-size: 24px; color: #f7d98e; }
.record { padding: 16px; }
.record button { font-size: 15px; }
.quick { gap: 8px; margin-top: 10px; }
.quick button { min-height: 44px; background: #edf3ef; }
.results { margin-top: 0; }
.results button { background: #fff; }
.quick button.selected, .results button.selected { box-shadow: inset 0 0 0 2px #147255; color: #104d3e; background: #d9f2e5; }
.finish, .wait { margin-top: 20px; }
</style>
