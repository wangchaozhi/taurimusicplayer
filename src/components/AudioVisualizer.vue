<template>
  <div class="audio-visualizer" ref="visualizerContainer">
    <canvas ref="canvas" class="visualizer-canvas"></canvas>
    <div class="visualizer-bars">
      <div 
        v-for="n in 32" 
        :key="n" 
        class="bar" 
        :style="{ height: bars[n - 1] + '%' }"
      ></div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue';

const props = defineProps({
  isPlaying: {
    type: Boolean,
    default: false
  }
});

const visualizerContainer = ref(null);
const canvas = ref(null);
const bars = ref(Array(32).fill(0));

let animationId;
let barAnimationId;

// 模拟音频数据的函数
function generateRandomBars() {
  if (!props.isPlaying) {
    // 如果不在播放，让所有条形图慢慢降为0
    bars.value = bars.value.map(bar => Math.max(0, bar - 2));
    return;
  }

  // 生成模拟的频谱数据
  bars.value = bars.value.map((_, index) => {
    const baseFreq = (index / 32) * 100;
    const randomFactor = Math.random() * 0.8 + 0.2;
    
    // 低频更活跃
    const freqMultiplier = index < 8 ? 1.5 : index < 16 ? 1.2 : 0.8;
    
    return Math.min(100, baseFreq * randomFactor * freqMultiplier);
  });
}

// Canvas 波形动画
function drawWaveform() {
  if (!canvas.value) return;
  
  const ctx = canvas.value.getContext('2d');
  const width = canvas.value.width;
  const height = canvas.value.height;
  
  ctx.clearRect(0, 0, width, height);
  
  if (!props.isPlaying) {
    animationId = requestAnimationFrame(drawWaveform);
    return;
  }
  
  // 创建渐变
  const gradient = ctx.createLinearGradient(0, 0, width, 0);
  gradient.addColorStop(0, 'rgba(255, 215, 0, 0.8)');
  gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.6)');
  gradient.addColorStop(1, 'rgba(255, 215, 0, 0.8)');
  
  ctx.strokeStyle = gradient;
  ctx.lineWidth = 2;
  ctx.beginPath();
  
  // 绘制波形
  const points = 100;
  const amplitude = height * 0.3;
  const centerY = height / 2;
  const frequency = 0.02;
  const time = Date.now() * 0.005;
  
  for (let i = 0; i < points; i++) {
    const x = (i / points) * width;
    const wave1 = Math.sin(i * frequency + time) * amplitude;
    const wave2 = Math.sin(i * frequency * 2 + time * 1.5) * amplitude * 0.5;
    const y = centerY + wave1 + wave2;
    
    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }
  
  ctx.stroke();
  
  animationId = requestAnimationFrame(drawWaveform);
}

// 初始化 canvas
function initCanvas() {
  if (!canvas.value || !visualizerContainer.value) return;
  
  const container = visualizerContainer.value;
  const rect = container.getBoundingClientRect();
  
  canvas.value.width = rect.width;
  canvas.value.height = rect.height;
  
  drawWaveform();
}

// 启动条形图动画
function startBarAnimation() {
  function animate() {
    generateRandomBars();
    barAnimationId = setTimeout(animate, 100);
  }
  animate();
}

// 监听播放状态变化
watch(() => props.isPlaying, (newVal) => {
  if (newVal) {
    startBarAnimation();
    drawWaveform();
  }
});

onMounted(() => {
  initCanvas();
  startBarAnimation();
  
  // 监听窗口大小变化
  window.addEventListener('resize', initCanvas);
});

onUnmounted(() => {
  if (animationId) {
    cancelAnimationFrame(animationId);
  }
  if (barAnimationId) {
    clearTimeout(barAnimationId);
  }
  window.removeEventListener('resize', initCanvas);
});
</script>

<style scoped>
.audio-visualizer {
  position: relative;
  width: 100%;
  height: 120px;
  background: rgba(0, 0, 0, 0.1);
  border-radius: 12px;
  overflow: hidden;
  margin: 1rem 0;
}

.visualizer-canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}

.visualizer-bars {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 100%;
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  padding: 0 1rem;
  z-index: 2;
}

.bar {
  width: 4px;
  background: linear-gradient(to top, 
    rgba(255, 215, 0, 0.8), 
    rgba(255, 255, 255, 0.6)
  );
  border-radius: 2px;
  transition: height 0.1s ease;
  min-height: 2px;
  box-shadow: 0 0 4px rgba(255, 215, 0, 0.5);
}

.bar:nth-child(odd) {
  background: linear-gradient(to top, 
    rgba(255, 215, 0, 0.6), 
    rgba(255, 255, 255, 0.4)
  );
}
</style>
