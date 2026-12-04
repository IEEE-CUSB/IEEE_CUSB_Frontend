import { useState } from 'react';
import { Modal, Button } from '@ieee-ui/ui';

interface SharedDecisionPledgeModalProps {
  isOpen: boolean;
  decision: 'ACCEPTED' | 'REJECTED';
  applicantName?: string;
  /** Name signed last time on this page, to save retyping it */
  defaultSignature?: string;
  onClose: () => void;
  onSigned: (signature: string) => void;
  darkMode?: boolean;
}

const PLEDGES = [
  'أنا ماضي إن اللينك ده مش هيخرج من عندي لأي حد، لا لصاحبي ولا لابن خالتي ولا لجروب الدفعة.',
  'أنا فاهم إن الإيميل هيتبعت للمتقدّم بجد، ومش هينفع نرجع فيه بعد كده، وأنا شايل المسؤولية كاملة.',
  'أنا عارف إنكم عارفين جهازي وعارفين دنيتي 👀 ولو إيميل اتبعت غلط، هتعرفوا توصلولي.',
];

/**
 * Light-hearted (Egyptian Arabic) "responsibility pledge" shown on the
 * shared-applications page before the accept / reject message modal.
 */
export const SharedDecisionPledgeModal = ({
  isOpen,
  decision,
  applicantName,
  defaultSignature = '',
  onClose,
  onSigned,
  darkMode = false,
}: SharedDecisionPledgeModalProps) => {
  const [agreed, setAgreed] = useState(false);
  const [signature, setSignature] = useState(defaultSignature);

  const canSign = agreed && signature.trim().length >= 2;
  const action = decision === 'ACCEPTED' ? 'تقبل' : 'ترفض';

  const close = () => {
    setAgreed(false);
    onClose();
  };

  const sign = () => {
    if (!canSign) return;
    setAgreed(false);
    onSigned(signature.trim());
  };

  return (
    <Modal isOpen={isOpen} onClose={close} title="استنى عندك يا باشا ✋" size="large" darkMode={darkMode}>
      <div dir="rtl" className="space-y-4 text-right">
        <p className={`text-sm leading-relaxed ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
          قبل ما {action} <span className="font-semibold">{applicantName || 'المتقدّم'}</span> ونبعتله إيميل،
          لازم تمضي على الإقرار ده الأول:
        </p>

        <ul
          className={`space-y-2 rounded-xl border p-4 text-sm leading-relaxed ${
            darkMode ? 'border-amber-900/40 bg-amber-900/20 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-900'
          }`}
        >
          {PLEDGES.map(p => (
            <li key={p} className="flex gap-2">
              <span aria-hidden="true">✍️</span>
              <span>{p}</span>
            </li>
          ))}
        </ul>

        <div className="space-y-1.5">
          <label htmlFor="pledge-signature" className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            امضي هنا (اكتب اسمك)
          </label>
          <input
            id="pledge-signature"
            value={signature}
            onChange={e => setSignature(e.target.value)}
            maxLength={100}
            placeholder="اسمك الثلاثي يا باشا"
            className={`w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40 ${
              darkMode ? 'border-gray-700 bg-gray-800 text-white' : 'border-gray-300 bg-white text-gray-900'
            }`}
            style={{ fontFamily: '"Segoe Script", "Brush Script MT", cursive' }}
          />
        </div>

        <label className="flex cursor-pointer items-start gap-2 text-sm">
          <input
            type="checkbox"
            checked={agreed}
            onChange={e => setAgreed(e.target.checked)}
            className="mt-1 h-4 w-4 accent-primary"
          />
          <span className={darkMode ? 'text-gray-300' : 'text-gray-700'}>قريت كل ده، ومضيت وأنا بكامل قوايا العقلية.</span>
        </label>

        <div className="flex justify-start gap-3 border-t border-gray-200 pt-3 dark:border-gray-700">
          <Button
            buttonText="خلاص ماضي، كمّل"
            onClick={sign}
            disabled={!canSign}
            type={decision === 'ACCEPTED' ? 'primary' : 'danger'}
            width="fit"
            darkMode={darkMode}
          />
          <Button buttonText="لا أنا خفت، رجّعني" onClick={close} type="basic" width="fit" darkMode={darkMode} />
        </div>
      </div>
    </Modal>
  );
};
