<template>
  <ScoreCover :login="needsLogin" />
</template>

<script setup>
import ScoreCover from "../../components/ScoreCover.vue";

const needsLogin = !uni.getStorageSync("token") || !uni.getStorageSync("user")?.id;
</script>
