import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, CalendarClock, Megaphone, X } from 'lucide-react';
import { ChapterId } from '../data/chapters';
import { AnnouncementItem, fetchAnnouncements } from '../lib/api';
import { RichMathText } from './MathFormula';
import { APPLE_EASE } from './MotionPrimitives';

export interface AnnouncementBannerProps {
  chapterId?: ChapterId;
}

export const AnnouncementBanner: React.FC<AnnouncementBannerProps> = ({ chapterId }) => {
  const [items, setItems] = useState<AnnouncementItem[]>([]);
  const [dismissed, setDismissed] = useState<number[]>([]);

  useEffect(() => {
    let active = true;
    fetchAnnouncements(chapterId)
      .then((list) => {
        if (active) setItems(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [chapterId]);

  const visible = items.filter((i) => !dismissed.includes(i.id));
  if (visible.length === 0) return null;

  return (
    <div className="announcement-stack">
      <div className="apple-container">
        <AnimatePresence initial={false}>
          {visible.slice(0, 2).map((item) => {
            const Icon =
              item.priority === 'exam'
                ? CalendarClock
                : item.priority === 'reminder'
                ? Bell
                : Megaphone;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                transition={{ duration: 0.3, ease: APPLE_EASE }}
                className={`announcement-bar announcement-bar--${item.priority}`}
              >
                <span className="announcement-icon" aria-hidden="true">
                  <Icon size={16} />
                </span>
                <div className="announcement-content">
                  <strong className="announcement-title">{item.title}</strong>
                  <span className="announcement-body">
                    <RichMathText text={item.body} />
                  </span>
                </div>
                <button
                  type="button"
                  className="announcement-close"
                  aria-label="Dismiss announcement"
                  onClick={() => setDismissed((prev) => [...prev, item.id])}
                >
                  <X size={15} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
};
