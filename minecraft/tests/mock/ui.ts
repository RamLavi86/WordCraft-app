// Fake @minecraft/server-ui: every form shown is passed to a scripted "child" that answers it.
export enum FormCancelationReason { UserBusy = 'UserBusy', UserClosed = 'UserClosed' }

export interface ShownForm {
  kind: 'action' | 'message' | 'modal';
  title: string;
  body: string;
  buttons: { text: string; icon?: string }[];
  fields: string[];
}
export const shown: ShownForm[] = [];
export let answer: (f: ShownForm, player: any) => any = () => ({ canceled: true, cancelationReason: 'UserClosed' });
export function setAnswerer(fn: typeof answer) { answer = fn; }

class Base {
  f: ShownForm;
  constructor(kind: ShownForm['kind']) { this.f = { kind, title: '', body: '', buttons: [], fields: [] }; }
  title(t: string) { this.f.title = t; return this; }
  body(t: string) { this.f.body = t; return this; }
  async show(player: any) {
    shown.push(this.f);
    await new Promise((r) => setImmediate(r));
    return answer(this.f, player);
  }
}
export class ActionFormData extends Base {
  constructor() { super('action'); }
  button(text: string, icon?: string) { this.f.buttons.push({ text, icon }); return this; }
}
export class MessageFormData extends Base {
  constructor() { super('message'); }
  button1(t: string) { this.f.buttons.push({ text: t }); return this; }
  button2(t: string) { this.f.buttons.push({ text: t }); return this; }
}
export class ModalFormData extends Base {
  constructor() { super('modal'); }
  textField(label: string) { this.f.fields.push(label); return this; }
}
export type ActionFormResponse = any;
export type MessageFormResponse = any;
export type ModalFormResponse = any;
