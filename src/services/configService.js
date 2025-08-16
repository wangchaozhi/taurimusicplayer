import { invoke } from "@tauri-apps/api/core";

export class ConfigService {
  static CONFIG_KEY = 'music_player_config';

  // 默认配置
  static DEFAULT_CONFIG = {
    volume: 70,
    playMode: 'sequence', // 'sequence', 'random', 'repeat-one'
    currentFolder: '',
    tracks: [],
    currentTrackIndex: -1,
    currentTime: 0,
    lastSaveTime: null
  };

  // 从本地存储加载配置
  static async loadConfig() {
    try {
      // 首先尝试从Tauri的本地存储读取
      const savedConfig = await invoke("load_config").catch(() => null);
      
      if (savedConfig) {
        console.log('从Tauri存储加载配置:', savedConfig);
        return { ...this.DEFAULT_CONFIG, ...savedConfig };
      }

      // 如果Tauri存储失败，尝试localStorage
      const localConfig = localStorage.getItem(this.CONFIG_KEY);
      if (localConfig) {
        const parsed = JSON.parse(localConfig);
        console.log('从localStorage加载配置:', parsed);
        return { ...this.DEFAULT_CONFIG, ...parsed };
      }

      console.log('使用默认配置');
      return this.DEFAULT_CONFIG;
    } catch (error) {
      console.error('加载配置失败:', error);
      return this.DEFAULT_CONFIG;
    }
  }

  // 保存配置到本地存储
  static async saveConfig(config) {
    try {
      const configToSave = {
        ...config,
        lastSaveTime: new Date().toISOString()
      };

      // 尝试保存到Tauri存储
      try {
        await invoke("save_config", { config: configToSave });
        console.log('配置已保存到Tauri存储');
      } catch (tauriError) {
        console.warn('Tauri存储失败，使用localStorage:', tauriError);
        // 如果Tauri存储失败，使用localStorage作为备选
        localStorage.setItem(this.CONFIG_KEY, JSON.stringify(configToSave));
        console.log('配置已保存到localStorage');
      }

      return true;
    } catch (error) {
      console.error('保存配置失败:', error);
      return false;
    }
  }

  // 清除配置
  static async clearConfig() {
    try {
      await invoke("clear_config").catch(() => {});
      localStorage.removeItem(this.CONFIG_KEY);
      console.log('配置已清除');
      return true;
    } catch (error) {
      console.error('清除配置失败:', error);
      return false;
    }
  }

  // 获取配置的特定字段
  static async getConfigField(field, defaultValue = null) {
    try {
      const config = await this.loadConfig();
      return config[field] !== undefined ? config[field] : defaultValue;
    } catch (error) {
      console.error(`获取配置字段 ${field} 失败:`, error);
      return defaultValue;
    }
  }

  // 更新配置的特定字段
  static async updateConfigField(field, value) {
    try {
      const config = await this.loadConfig();
      config[field] = value;
      return await this.saveConfig(config);
    } catch (error) {
      console.error(`更新配置字段 ${field} 失败:`, error);
      return false;
    }
  }

  // 批量更新配置字段
  static async updateConfigFields(updates) {
    try {
      const config = await this.loadConfig();
      Object.assign(config, updates);
      return await this.saveConfig(config);
    } catch (error) {
      console.error('批量更新配置失败:', error);
      return false;
    }
  }
}
