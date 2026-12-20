import { ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  maxWidth?: string;
}

export default function Modal({ isOpen, onClose, title, children, maxWidth = 'max-w-lg' }: ModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 animate-fade-in">
      <div className="absolute inset-0 bg-noir-950/80 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative bg-noir-800 border border-noir-600 rounded-xl shadow-2xl w-full ${maxWidth} max-h-[90vh] overflow-y-auto animate-scale-in`}>
        {title && (
          <div className="flex items-center justify-between p-4 sm:p-5 border-b border-noir-600 sticky top-0 bg-noir-800 z-10">
            <h2 className="font-serif text-lg sm:text-xl text-gold-400">{title}</h2>
            <button
              onClick={onClose}
              className="text-noir-400 hover:text-noir-50 transition-colors p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
        <div className="p-4 sm:p-5">{children}</div>
      </div>
    </div>
  );
}
