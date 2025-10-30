import { useEffect, useState } from 'react';

type Props = {
  open: boolean;
  onClose: () => void;
  onSubmit: (text: string) => void;
};

export function GuessModal({ open, onClose, onSubmit }: Props) {
  const [text, setText] = useState('');
  useEffect(() => { if (!open) setText(''); }, [open]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4">
      <div className="card w-full max-w-md p-4">
        <h3 className="mb-2 text-lg font-semibold">Guess category</h3>
        <input className="input mb-3" placeholder="Type your guess" value={text} onChange={e => setText(e.target.value)} />
        <div className="flex justify-end gap-2">
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={() => { if (text.trim()) onSubmit(text.trim()); }}>Submit</button>
        </div>
      </div>
    </div>
  );
}


