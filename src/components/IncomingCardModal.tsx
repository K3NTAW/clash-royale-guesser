type Props = {
  open: boolean;
  cardName?: string;
  onAnswer: (result: 'yes' | 'no') => void;
};

export function IncomingCardModal({ open, cardName, onAnswer }: Props) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4">
      <div className="card w-full max-w-md p-4">
        <h3 className="mb-2 text-lg font-semibold">Answer privately</h3>
        <p className="mb-4 text-sm text-neutral-300">Asked card: <span className="font-semibold">{cardName || 'Unknown card'}</span></p>
        <div className="flex justify-end gap-2">
          <button className="btn-secondary" onClick={() => onAnswer('no')}>No</button>
          <button className="btn-primary" onClick={() => onAnswer('yes')}>Yes</button>
        </div>
      </div>
    </div>
  );
}


