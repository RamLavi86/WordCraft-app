import './ui/styles.css';
import { speech } from './services/audio';
import { FamilySave, loadFamily, loadProfile, newProfile, ProfileMeta, saveFamily, saveProfile } from './services/storage';
import { Session, tooLate } from './session';
import { clear, en, h, btn } from './ui/dom';
import { dayKey } from './core/learning/mastery';
import { parentArea, parentGate } from './ui/parent';
import { createProfileForm, profilePicker } from './ui/profiles';

/** App shell: profile picker → game session, with the parent area behind a gate. */
class App {
  private root = document.getElementById('app')!;
  private family: FamilySave = loadFamily();

  start() {
    document.documentElement.lang = 'he';
    document.documentElement.dir = 'rtl';
    void speech.init();
    this.showPicker();
  }

  private showPicker() {
    clear(this.root);
    profilePicker(this.root, this.family, (p) => this.play(p), () => void this.parent());
  }

  private async parent() {
    if (!(await parentGate(this.root, this.family))) return;
    if (this.family.profiles.length === 0) return this.addChild();
    parentArea(this.root, this.family, () => this.showPicker(), () => void this.addChild());
  }

  private async addChild() {
    const meta = await createProfileForm(this.root);
    if (!meta) return this.showPicker();
    this.family.profiles.push(meta);
    saveFamily(this.family);
    saveProfile(newProfile(meta));
    this.showPicker();
  }

  private play(meta: ProfileMeta) {
    const save = loadProfile(meta.id) ?? newProfile(meta);
    save.meta = meta;
    const today = dayKey(Date.now());
    const limit = save.settings.dailyLimitMin * 60;
    if ((limit > 0 && (save.playSeconds[today] ?? 0) >= limit) || tooLate(save.settings.noPlayAfter)) {
      const el = h('div.sleep', null, h('div', null, h('div.e', null, '🦉💤'), h('h1', null, en('Tiko is sleeping. See you tomorrow!')), h('div', { style: { fontSize: '22px', marginBottom: '20px' } }, 'נגמר זמן המשחק להיום. נתראה מחר!'), btn('👋', () => el.remove(), 'primary')));
      this.root.append(el);
      void speech.say('Tiko is sleeping. See you tomorrow!', 'tiko', { interrupt: true });
      return;
    }
    clear(this.root);
    new Session(this.root, save, () => this.showPicker());
  }
}

new App().start();
