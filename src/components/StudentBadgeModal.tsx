import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, LogOut, User, X } from 'lucide-react';
import {
  StudentProfile,
  clearStudentProfile,
  getStudentProfile,
  saveStudentProfile,
} from '../lib/api';
import { APPLE_EASE } from './MotionPrimitives';

export interface StudentBadgeModalProps {
  open: boolean;
  onClose: () => void;
  onSaved?: (profile: StudentProfile | null) => void;
}

const CLASS_PRESETS = ['2A', '2B', '2C', '2D', '2E'];

export const StudentBadgeModal: React.FC<StudentBadgeModalProps> = ({
  open,
  onClose,
  onSaved,
}) => {
  const [name, setName] = useState('');
  const [className, setClassName] = useState('2A');
  const [classNo, setClassNo] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [existing, setExisting] = useState<StudentProfile | null>(null);

  useEffect(() => {
    if (open) {
      const p = getStudentProfile();
      setExisting(p);
      setName(p?.name ?? '');
      setClassName(p?.className ?? '2A');
      setClassNo(p?.classNo ? String(p.classNo) : '');
      setError('');
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!className.trim()) {
      setError('Please select or type your class (e.g. 2A).');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const saved = await saveStudentProfile({
        name: name.trim(),
        className: className.trim().toUpperCase(),
        classNo: classNo ? Number(classNo) : null,
      });
      onSaved?.(saved);
      onClose();
    } catch {
      setError('Could not save profile right now.');
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = () => {
    clearStudentProfile();
    onSaved?.(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="apple-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Student Profile"
        >
          <motion.div
            className="apple-modal-card"
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.3, ease: APPLE_EASE }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="apple-modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="apple-modal-icon">
                  <User size={18} />
                </span>
                <div>
                  <h2 className="apple-modal-title">Student Identity</h2>
                  <p className="apple-modal-sub">
                    Links your quiz mastery &amp; Q&amp;A questions to your teacher&apos;s dashboard.
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="apple-icon-btn"
                onClick={onClose}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="apple-form">
              <label className="apple-field">
                <span>Student Name</span>
                <input
                  type="text"
                  className="apple-input"
                  placeholder="e.g. Alex Chan"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={60}
                  autoFocus
                />
              </label>

              <div className="apple-field">
                <span>Class</span>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 }}>
                  {CLASS_PRESETS.map((cls) => (
                    <button
                      key={cls}
                      type="button"
                      className={`apple-chip ${className === cls ? 'is-active' : ''}`}
                      onClick={() => setClassName(cls)}
                    >
                      {cls}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  <input
                    type="text"
                    className="apple-input"
                    placeholder="Class (e.g. 2A)"
                    value={className}
                    onChange={(e) => setClassName(e.target.value.toUpperCase())}
                    maxLength={12}
                  />
                  <input
                    type="number"
                    className="apple-input"
                    placeholder="Class No. (optional)"
                    value={classNo}
                    onChange={(e) => setClassNo(e.target.value)}
                    min={1}
                    max={60}
                  />
                </div>
              </div>

              {error && <p className="apple-form-error">{error}</p>}

              <div className="apple-modal-actions">
                {existing ? (
                  <button
                    type="button"
                    className="apple-pill-btn apple-pill-btn--secondary"
                    onClick={handleSignOut}
                  >
                    <LogOut size={14} />
                    <span>Sign Out</span>
                  </button>
                ) : (
                  <span />
                )}

                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="apple-pill-btn apple-pill-btn--secondary"
                    onClick={onClose}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="apple-pill-btn apple-pill-btn--primary"
                  >
                    <Check size={15} />
                    <span>{saving ? 'Saving…' : 'Save Identity'}</span>
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
