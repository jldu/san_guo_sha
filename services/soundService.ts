
export const SOUNDS = {
  DRAW: 'https://cdn.pixabay.com/download/audio/2022/03/24/audio_1d4292a454.mp3?filename=card-sounds-35956.mp3', 
  PLAY: 'https://cdn.pixabay.com/download/audio/2022/03/24/audio_0a81846559.mp3?filename=card-place-35954.mp3',
  DISCARD: 'https://cdn.pixabay.com/download/audio/2022/03/24/audio_1d4292a454.mp3?filename=card-sounds-35956.mp3',
  ATTACK: 'https://cdn.pixabay.com/download/audio/2022/03/15/audio_7915900157.mp3?filename=sword-slash-with-metallic-click-33562.mp3',
  DODGE: 'https://cdn.pixabay.com/download/audio/2022/03/10/audio_5a62e02463.mp3?filename=whoosh-6316.mp3',
  SKILL: 'https://cdn.pixabay.com/download/audio/2022/03/22/audio_d172594284.mp3?filename=magic-spell-6005.mp3',
  DAMAGE: 'https://cdn.pixabay.com/download/audio/2022/03/10/audio_c4244d412e.mp3?filename=punch-2-1231.mp3',
  EQUIP: 'https://cdn.pixabay.com/download/audio/2022/03/19/audio_9778398496.mp3?filename=sword-unsheathe-5875.mp3',
  WIN: 'https://cdn.pixabay.com/download/audio/2021/08/04/audio_12b0c7443c.mp3?filename=success-fanfare-trumpets-6185.mp3',
  LOSE: 'https://cdn.pixabay.com/download/audio/2021/08/09/audio_9d52d60480.mp3?filename=negative-beeps-6008.mp3',
};

class SoundManager {
  isMuted = false;

  play(key: keyof typeof SOUNDS) {
    if (this.isMuted) return;
    try {
      const audio = new Audio(SOUNDS[key]);
      audio.volume = 0.5;
      audio.play().catch(e => console.warn('Audio play failed', e));
    } catch (e) {
      console.error(e);
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    return this.isMuted;
  }
}

export const soundManager = new SoundManager();
