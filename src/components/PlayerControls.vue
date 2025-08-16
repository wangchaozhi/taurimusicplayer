<template>
  <div class="player-controls">
    <button 
      @click="$emit('previous')" 
      :disabled="!canGoPrevious" 
      class="control-btn"
    >
      <SkipBack class="icon" />
    </button>
    
    <button @click="$emit('toggle')" class="play-btn">
      <Play v-if="!isPlaying" class="icon" />
      <Pause v-else class="icon" />
    </button>
    
    <button 
      @click="$emit('next')" 
      :disabled="!canGoNext" 
      class="control-btn"
    >
      <SkipForward class="icon" />
    </button>
    
    <button @click="$emit('stop')" class="control-btn">
      <Square class="icon" />
    </button>
  </div>
</template>

<script setup>
import { Play, Pause, Square, SkipBack, SkipForward } from "lucide-vue-next";

const props = defineProps({
  isPlaying: {
    type: Boolean,
    default: false
  },
  canGoPrevious: {
    type: Boolean,
    default: false
  },
  canGoNext: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['toggle', 'stop', 'previous', 'next']);
</script>

<style scoped>
.player-controls {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 1rem;
  margin-bottom: 2rem;
}

.control-btn, .play-btn {
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: white;
  border-radius: 50%;
  width: 3rem;
  height: 3rem;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.play-btn {
  width: 4rem;
  height: 4rem;
  background: rgba(255, 255, 255, 0.2);
}

.control-btn:hover:not(:disabled), .play-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: scale(1.1);
}

.control-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  transform: none;
}

.icon {
  width: 1.5rem;
  height: 1.5rem;
}

.play-btn .icon {
  width: 2rem;
  height: 2rem;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .player-controls {
    gap: 0.5rem;
  }
  
  .control-btn, .play-btn {
    width: 2.5rem;
    height: 2.5rem;
  }
  
  .play-btn {
    width: 3.5rem;
    height: 3.5rem;
  }
}
</style>
