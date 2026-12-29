import { setToken } from "./api.js";

const hints = {
  UNAUTHORIZED: "登录已过期，请重新登录",
  ROOM_NOT_FOUND: "房间不存在，请刷新后重试",
  ROOM_CODE_MISMATCH: "房间码不匹配，请核对",
  ROOM_PASSWORD_INVALID: "密码不正确，请重试",
  ROOM_PASSWORD_NOT_SET: "请使用房间码加入",
  HAND_NOT_FOUND: "找不到这一手牌，请返回房间刷新",
  ONLY_OWNER_CAN_START_HAND: "只有房主可以开始",
  ONLY_OWNER_CAN_SETTLE_HAND: "只有房主可以结算",
  HAND_ALREADY_SETTLED: "本手已经结算，请刷新流水",
  HAND_STILL_ONGOING: "还有牌局进行中，请刷新房间",
  NOT_HAND_MEMBER: "你将在下一手加入",
  NO_WINNER_SELECTED: "请先让获胜成员标记结果",
};

export async function readScore(request) {
  let response;
  try {
    response = await request;
  } catch {
    throw new Error("连接失败，请检查网络后重试");
  }
  const data = response?.data;
  if (response?.statusCode === 401) {
    uni.removeStorageSync("token");
    uni.removeStorageSync("user");
    setToken("");
    uni.reLaunch({ url: "/pages/login/index" });
    throw new Error(hints.UNAUTHORIZED);
  }
  if (response?.statusCode !== 200 || !data || hints[data.code]) {
    throw new Error(hints[data?.code] || "请求未完成，请稍后重试");
  }
  return data;
}

export function playerLabel(id) {
  if (id === uni.getStorageSync("user")?.id) return "我";
  return "玩家 " + id.slice(0, 6).toUpperCase();
}

export function signed(value) {
  return Number(value) > 0 ? "+" + value : String(value);
}
