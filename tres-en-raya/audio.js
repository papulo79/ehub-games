export class AudioManager {
  constructor() {
    this.sounds = {};
    this.music = null;
    this.enabled = true;
    this.scene = null;
  }

  setScene(scene) {
    this.scene = scene;
  }

  preload(scene) {
    this.setScene(scene);
    scene.load.audio('bgm_menu', 'assets/audio/bgm_menu.mp3');
    scene.load.audio('click', 'assets/audio/sfx_click.mp3');
    scene.load.audio('win', 'assets/audio/sfx_win.mp3');
  }

  playMusic(key, config = { loop: true, volume: 0.5 }) {
    if (!this.enabled || !this.scene) return;
    if (this.music) this.music.stop();
    this.music = this.scene.sound.add(key);
    this.music.play(config);
  }

  playSfx(key, config = { volume: 0.8 }) {
    if (!this.enabled || !this.scene) return;
    const sound = this.scene.sound.add(key);
    sound.play(config);
  }

  stopMusic() {
    if (this.music) {
      this.music.stop();
      this.music = null;
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (!this.enabled) this.stopMusic();
  }
}
