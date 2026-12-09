import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Hammer, MessageCircle, Volume2, X } from 'lucide-react';
import type {
  CharacterConversation,
  ChildProfile,
  DialogueChoice,
  LearningEvent,
  StoryDefinition,
} from '../../core/learning/types';
import { CURRICULUM_ITEMS } from '../../content/words';
import { soundService } from '../../services/audio';
import { MixedText } from '../components/MixedText';
import { WordIllustration } from '../components/WordIllustration';

interface ConversationModalProps {
  conversation: CharacterConversation;
  profile: ChildProfile;
  sessionId: string;
  onRecordEvent: (ev: Omit<LearningEvent, 'eventId' | 'profileId' | 'timestamp'>) => void;
  onFinish: () => void;
  onClose: () => void;
}

export const ConversationModal: React.FC<ConversationModalProps> = ({
  conversation,
  profile,
  sessionId,
  onRecordEvent,
  onFinish,
  onClose,
}) => {
  const [nodeId, setNodeId] = useState(conversation.startNodeId);
  const [replyBanner, setReplyBanner] = useState<{ en: string; he: string } | null>(null);
  const node = conversation.nodes[nodeId];

  const handleChoose = (choice: DialogueChoice) => {
    soundService.playWordLight();
    soundService.speakEnglish(choice.responseEnglish);
    onRecordEvent({
      itemId: choice.itemId,
      skill: 'sentence_understanding',
      ability: 'application',
      activityType: 'conversation',
      difficulty: profile.currentLevel >= 4 ? 3 : 2,
      correct: true,
      responseMs: 2500,
      hintsUsed: 0,
      attempt: 1,
      userInput: choice.english,
      expectedInput: choice.english,
      sessionId,
    });

    setReplyBanner({ en: choice.responseEnglish, he: choice.responseHebrew });
    setTimeout(() => {
      if (choice.nextNodeId && conversation.nodes[choice.nextNodeId]) {
        setReplyBanner(null);
        setNodeId(choice.nextNodeId);
      } else {
        onFinish();
      }
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-3 pt-[max(12px,env(safe-area-inset-top))] pb-[max(12px,env(safe-area-inset-bottom))]">
      <div className="w-full max-w-xl max-h-[90dvh] bg-white rounded-3xl border border-slate-200 shadow-xl flex flex-col overflow-hidden animate-pop">
        <div className="px-5 py-4 bg-amber-50 border-b border-amber-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <MessageCircle className="w-6 h-6 text-amber-700" />
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                {node.speakerHebrew} ({node.speakerName})
              </h2>
              <p className="text-xs text-slate-600">{conversation.titleHebrew}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <p dir="ltr" className="font-reading text-lg font-bold text-sky-950">
                {node.promptEnglish}
              </p>
              <button
                onClick={() => soundService.speakEnglish(node.promptEnglish)}
                className="p-2 rounded-xl bg-sky-600 text-white shrink-0"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
            {profile.currentLevel <= 3 && (
              <p className="text-sm text-slate-600">{node.promptHebrew}</p>
            )}
          </div>

          {replyBanner ? (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
              <p dir="ltr" className="font-reading font-bold text-emerald-950">
                {replyBanner.en}
              </p>
              <p className="text-sm text-emerald-800">{replyBanner.he}</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {node.choices.map((c) => (
                <button
                  key={c.id}
                  onClick={() => handleChoose(c)}
                  className="w-full text-right p-4 rounded-2xl border-2 border-slate-200 hover:border-sky-400 hover:bg-sky-50 transition-all flex items-center justify-between gap-3"
                >
                  <span className="text-xs text-slate-500 font-semibold">{c.hebrewHint}</span>
                  <span dir="ltr" className="font-reading text-base font-bold text-slate-900">
                    {c.english}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface StoryReaderModalProps {
  story: StoryDefinition;
  profile: ChildProfile;
  sessionId: string;
  onRecordEvent: (ev: Omit<LearningEvent, 'eventId' | 'profileId' | 'timestamp'>) => void;
  onFinish: () => void;
  onClose: () => void;
}

export const StoryReaderModal: React.FC<StoryReaderModalProps> = ({
  story,
  profile,
  sessionId,
  onRecordEvent,
  onFinish,
  onClose,
}) => {
  const [pageIdx, setPageIdx] = useState(0);
  const [quizMode, setQuizMode] = useState(false);
  const [qIdx, setQIdx] = useState(0);
  const [hintMsg, setHintMsg] = useState<string | null>(null);

  const page = story.pages[pageIdx];
  const question = story.questions[qIdx];
  const readingFont = profile.dyslexiaSupport ? 'font-dyslexia' : 'font-reading';

  const handleAnswerQuestion = (idx: number) => {
    const isCorrect = idx === question.correctIndex;
    onRecordEvent({
      itemId: question.targetItemId,
      skill: 'reading_comprehension',
      ability: 'reading',
      activityType: 'story_pages',
      difficulty: 2,
      correct: isCorrect,
      responseMs: 2800,
      hintsUsed: 0,
      attempt: 1,
      userInput: question.options[idx],
      expectedInput: question.options[question.correctIndex],
      sessionId,
    });

    if (isCorrect) {
      soundService.playWordLight();
      setHintMsg(null);
      if (qIdx + 1 < story.questions.length) {
        setQIdx(qIdx + 1);
      } else {
        onFinish();
      }
    } else {
      soundService.playGentleHint();
      setHintMsg('נסו לחזור בראש לעמוד הסיפור ולבחור תשובה נוספת!');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-3 pt-[max(12px,env(safe-area-inset-top))] pb-[max(12px,env(safe-area-inset-bottom))]">
      <div className="w-full max-w-2xl max-h-[90dvh] bg-white rounded-3xl border border-slate-200 shadow-xl flex flex-col overflow-hidden animate-pop">
        <div className="px-5 py-4 bg-emerald-50 border-b border-emerald-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <BookOpen className="w-6 h-6 text-emerald-700" />
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
                {story.titleHebrew} — <span dir="ltr">{story.titleEnglish}</span>
              </h2>
              <p className="text-xs text-slate-600">
                פרופסור קוויל · לחצו על כל מילה באנגלית כדי לשמוע אותה
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {!quizMode ? (
            <>
              <div className="p-6 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-4 text-center">
                <div className="flex justify-center gap-4">
                  <WordIllustration
                    iconKey={
                      CURRICULUM_ITEMS.find((it) => it.id === page.targetWordIds[1])?.iconKey ||
                      CURRICULUM_ITEMS.find((it) => it.id === page.targetWordIds[0])?.iconKey ||
                      'ship'
                    }
                    size={72}
                  />
                </div>
                <div dir="ltr" className={`flex flex-wrap justify-center gap-2 text-2xl font-bold text-slate-900 ${readingFont}`}>
                  {page.text.split(' ').map((word, wi) => (
                    <button
                      key={wi}
                      onClick={() => soundService.speakEnglish(word.replace(/[^a-zA-Z]/g, ''), true)}
                      className="px-2 py-1 rounded-lg hover:bg-amber-200 transition-colors"
                    >
                      {word}
                    </button>
                  ))}
                </div>
                <p className="text-sm text-slate-600">{page.hebrewSupport}</p>
                <button
                  onClick={() => soundService.speakEnglish(page.text, profile.currentLevel <= 3)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-sm"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>הקראת העמוד</span>
                </button>
              </div>

              <div className="flex items-center justify-between">
                <button
                  disabled={pageIdx === 0}
                  onClick={() => setPageIdx(pageIdx - 1)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold text-sm disabled:opacity-40"
                >
                  עמוד קודם
                </button>
                <span className="text-xs text-slate-500 tabular-nums">
                  עמוד {pageIdx + 1} מתוך {story.pages.length}
                </span>
                {pageIdx + 1 < story.pages.length ? (
                  <button
                    onClick={() => setPageIdx(pageIdx + 1)}
                    className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm"
                  >
                    לעמוד הבא
                  </button>
                ) : (
                  <button
                    onClick={() => setQuizMode(true)}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm"
                  >
                    שאלת הבנה
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 space-y-1">
                <div className="flex items-center justify-between">
                  <p dir="ltr" className="font-reading text-xl font-bold text-sky-950">
                    {question.questionEnglish}
                  </p>
                  <button
                    onClick={() => soundService.speakEnglish(question.questionEnglish)}
                    className="p-2 rounded-xl bg-sky-600 text-white"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm text-slate-600">{question.questionHebrew}</p>
              </div>

              <div className="space-y-2.5">
                {question.options.map((opt, idx) => (
                  <button
                    key={idx}
                    dir="ltr"
                    onClick={() => handleAnswerQuestion(idx)}
                    className="w-full text-left p-4 rounded-2xl border-2 border-slate-200 hover:border-emerald-400 hover:bg-emerald-50 font-reading text-lg font-bold text-slate-900"
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {hintMsg && (
                <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
                  {hintMsg}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

interface BridgeBuildModalProps {
  profile: ChildProfile;
  sessionId: string;
  onFillSlot: (slotIndex: number) => void;
  onRecordEvent: (ev: Omit<LearningEvent, 'eventId' | 'profileId' | 'timestamp'>) => void;
  onClose: () => void;
}

const BRIDGE_TASKS = [
  {
    slotIndex: 0,
    instructionEn: 'Place block ONE on the water.',
    instructionHe: 'הניחו קובייה ראשונה (one) על המים (on).',
    options: ['Put ONE block ON the water', 'Hide UNDER the tree'],
    correctIdx: 0,
    itemId: 'w_on',
  },
  {
    slotIndex: 1,
    instructionEn: 'Place block TWO next to block one.',
    instructionHe: 'הניחו קובייה שנייה (two) ליד הקובייה הראשונה.',
    options: ['Eat TWO apples', 'Place block TWO next to one'],
    correctIdx: 1,
    itemId: 'w_two',
  },
  {
    slotIndex: 2,
    instructionEn: 'Place block THREE to reach the farm.',
    instructionHe: 'הניחו קובייה שלישית (three) כדי להתקרב לחווה.',
    options: ['Place block THREE across', 'Sleep IN a bed'],
    correctIdx: 0,
    itemId: 'w_three',
  },
  {
    slotIndex: 3,
    instructionEn: 'Put the last bridge block ON the gap!',
    instructionHe: 'השלימו את הגשר (bridge) ושימו פנס אור מעליו!',
    options: ['Put the BRIDGE block ON', 'Swim IN the sea'],
    correctIdx: 0,
    itemId: 'w_bridge',
  },
];

export const BridgeBuildModal: React.FC<BridgeBuildModalProps> = ({
  profile,
  sessionId,
  onFillSlot,
  onRecordEvent,
  onClose,
}) => {
  const filled = profile.bridgeSlotsFilled;
  const nextTask = BRIDGE_TASKS.find((t) => !filled.includes(t.slotIndex)) || BRIDGE_TASKS[3];
  const allDone = filled.length >= 4;
  const [tip, setTip] = useState<string | null>(null);

  const handleChoose = (idx: number) => {
    const ok = idx === nextTask.correctIdx;
    onRecordEvent({
      itemId: nextTask.itemId,
      skill: 'sentence_understanding',
      ability: 'application',
      activityType: 'build_to_spec',
      difficulty: 2,
      correct: ok,
      responseMs: 2200,
      hintsUsed: 0,
      attempt: 1,
      userInput: nextTask.options[idx],
      expectedInput: nextTask.options[nextTask.correctIdx],
      sessionId,
    });
    if (ok) {
      soundService.playPlaceBlock();
      soundService.playWordLight();
      setTip(null);
      onFillSlot(nextTask.slotIndex);
    } else {
      soundService.playGentleHint();
      setTip('שימו לב להוראת המיקום באנגלית של קפטן מירה ונסו שוב!');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-3 pt-[max(12px,env(safe-area-inset-top))] pb-[max(12px,env(safe-area-inset-bottom))]">
      <div className="w-full max-w-xl max-h-[90dvh] bg-white rounded-3xl border border-slate-200 shadow-xl flex flex-col overflow-hidden animate-pop">
        <div className="px-5 py-4 bg-sky-50 border-b border-sky-200 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <Hammer className="w-6 h-6 text-sky-700" />
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
                בניית הגשר לאי החווה ({filled.length}/4)
              </h2>
              <p className="text-xs text-slate-600">אתגר בנייה פונקציונלי בהוראות אנגלית</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {/* Visual 4-slot bridge meter */}
          <div dir="ltr" className="grid grid-cols-4 gap-2">
            {[0, 1, 2, 3].map((i) => {
              const isFilled = filled.includes(i);
              return (
                <div
                  key={i}
                  className={`h-14 rounded-xl border-2 flex items-center justify-center font-bold text-sm tabular-nums ${
                    isFilled
                      ? 'bg-amber-500 border-amber-700 text-white'
                      : 'bg-sky-50 border-dashed border-sky-300 text-sky-700'
                  }`}
                >
                  {isFilled ? `✓ #${i + 1}` : `Slot ${i + 1}`}
                </div>
              );
            })}
          </div>

          {allDone ? (
            <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <div className="font-display text-xl font-bold text-emerald-950">
                הגשר שלם! אפשר לחצות לאי החווה ולפגוש את פרופסור קוויל!
              </div>
              <button
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm"
              >
                חזרה לעולם
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span dir="ltr" className="font-reading text-lg font-bold text-slate-900">
                    {nextTask.instructionEn}
                  </span>
                  <button
                    onClick={() => soundService.speakEnglish(nextTask.instructionEn, true)}
                    className="p-2 rounded-xl bg-sky-600 text-white"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                </div>
                <MixedText
                  text={nextTask.instructionHe}
                  dyslexiaSupport={profile.dyslexiaSupport}
                  className="text-sm text-slate-600 block"
                />
              </div>

              <div className="space-y-2.5">
                {nextTask.options.map((opt, idx) => (
                  <button
                    key={idx}
                    dir="ltr"
                    onClick={() => handleChoose(idx)}
                    className="w-full text-left p-4 rounded-2xl border-2 border-slate-200 hover:border-sky-400 hover:bg-sky-50 font-reading font-bold text-slate-900"
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {tip && (
                <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-xl p-3">
                  {tip}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
