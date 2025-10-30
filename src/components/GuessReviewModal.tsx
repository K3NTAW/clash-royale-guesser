type Props = {
  open: boolean;
  guessText?: string;
  onResult: (correct: boolean) => void;
};

export function GuessReviewModal({ open, guessText, onResult }: Props) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4">
      <div className="card w-full max-w-md p-4">
        <h3 className="mb-2 text-lg font-semibold">Review guess</h3>
        <p className="mb-4 text-sm text-neutral-300">Guessed category: <span className="font-semibold">{guessText}</span></p>
        <div className="flex justify-end gap-2">
          <button className="btn-secondary" onClick={() => onResult(false)}>Incorrect</button>
          <button className="btn-primary" onClick={() => onResult(true)}>Correct — reveal category</button>
        </div>
      </div>
    </div>
  );
}


