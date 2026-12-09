import React from 'react';
import { segmentMixedText } from '../../core/learning/bidi';
import { soundService } from '../../services/audio';

interface MixedTextProps {
  text: string;
  dyslexiaSupport?: boolean;
  speakEnglishOnTap?: boolean;
  className?: string;
}

export const MixedText: React.FC<MixedTextProps> = ({
  text,
  dyslexiaSupport = false,
  speakEnglishOnTap = true,
  className = '',
}) => {
  const segments = segmentMixedText(text);

  return (
    <span className={className} dir="rtl">
      {segments.map((seg, i) =>
        seg.dir === 'ltr' ? (
          <span
            key={i}
            dir="ltr"
            onClick={
              speakEnglishOnTap
                ? (e) => {
                    e.stopPropagation();
                    soundService.speakEnglish(seg.text);
                  }
                : undefined
            }
            title={speakEnglishOnTap ? `Click to hear "${seg.text}"` : undefined}
            className={`en-inline mx-1 px-1.5 py-0.5 rounded bg-sky-100 text-sky-950 font-semibold border border-sky-200 ${
              dyslexiaSupport ? 'font-dyslexia' : 'font-reading'
            } ${speakEnglishOnTap ? 'cursor-pointer hover:bg-sky-200 transition-colors' : ''}`}
          >
            {seg.text}
          </span>
        ) : (
          <span key={i} className="he-inline">
            {seg.text}
          </span>
        )
      )}
    </span>
  );
};
