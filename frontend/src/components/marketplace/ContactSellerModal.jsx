import { useState, useEffect } from 'react';
import {
  X, Send, ShieldCheck, MapPin, CheckCircle,
  AlertTriangle, Info, Lock
} from 'lucide-react';
import { Badge } from '../common/Badge';
import { useAuth } from '../../context/AuthContext';
import { contactSellerDefaultMessage } from './contactSellerMessage';
import { MARKETPLACE_MEETING_LOCATION_MAX_LENGTH, normalizeMarketplaceMeetingLocation, marketplaceMeetingLocationLength } from './marketplaceMeetingLocation.js';

export const ContactSellerModal = ({ item, isOpen, onClose, onSend }) => {
  const { user } = useAuth();
  const [customMessage, setCustomMessage] = useState('');
  const [preferredMeetup, setPreferredMeetup] = useState('');
  const [isSent, setIsSent] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState('');
  const [showReportDialog, setShowReportDialog] = useState(false);
  const accountKey = user?.id || user?.email || '';
  const formKey = `${accountKey}:${item?.id || ''}`;

  useEffect(() => {
    setCustomMessage('');
    setPreferredMeetup('');
    setIsSent(false);
    setSendError('');
    setShowReportDialog(false);
  }, [formKey, isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setShowReportDialog(false);
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen || !item) return null;

  const defaultMessage = contactSellerDefaultMessage(item, user?.fullName || user?.name);
  const message = customMessage !== '' ? customMessage : defaultMessage;

  const handleSend = async (e) => {
    e.preventDefault();
    setIsSending(true);
    setSendError('');
    try {
      const meetingLocation = normalizeMarketplaceMeetingLocation(preferredMeetup);
      const text = `${message.trim()}\n\nProposed meeting spot: ${meetingLocation}`;
      await onSend({ text });
      setIsSent(true);
      setTimeout(() => {
      setIsSent(false);
      setCustomMessage('');
      setShowReportDialog(false);
      onClose();
      }, 1200);
    } catch (error) {
      setSendError(error?.message || 'The message could not be saved. Please try again.');
    } finally {
      setIsSending(false);
    }
  };

  const sampleQuestions = [
    'Is this still available?',
    'Can we meet at the Central Library?',
    'Are the textbook pages clean?',
    'Can you share more photos on campus chat?'
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60  animate-in fade-in duration-150">
      <div
        className="bg-white rounded-2xl border border-[#D8C3AE] shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 relative animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => {
            setShowReportDialog(false);
            onClose();
          }}
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 text-[#633D29] hover:text-[#321B12] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {isSent ? (
          <div className="text-center py-8 space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
              <CheckCircle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-[#321B12]">Message Delivered!</h3>
            <p className="text-xs text-[#633D29] max-w-sm mx-auto">
              Your message is saved in Marketplace Messages. You can continue the conversation from your inbox.
            </p>
          </div>
        ) : showReportDialog ? (
          <div className="space-y-4 py-2">
            <div className="flex items-center gap-2 text-[#633D29]">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h3 className="font-bold text-base text-[#321B12]">Report Suspicious Listing</h3>
            </div>

            <p className="text-xs text-[#633D29] leading-relaxed">
              You are reporting listing <strong className="text-[#321B12]">&quot;{item.title}&quot;</strong> posted by {item.seller.name}.
            </p>

            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 space-y-1.5">
              <div className="font-bold flex items-center gap-1.5">
                <Info className="w-4 h-4 text-amber-700" />
                <span>Backend Integration Notice</span>
              </div>
              <p className="text-[11px] text-amber-800 leading-normal">
                Direct automated disciplinary reporting is currently scheduled for backend release v2.0. For immediate safety or misconduct concerns, please contact the <strong>Campus Security Helpdesk</strong> at <strong>Ext. 100</strong> or visit the <strong>Student Affairs Office (Block A, Room 104)</strong>.
              </p>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setShowReportDialog(false)}
                className="px-4 py-2 bg-[#633D29] hover:bg-[#321B12] text-white rounded-lg text-xs font-semibold cursor-pointer"
              >
                Return to Contact
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSend} className="space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Badge variant="cyan">Peer Chat</Badge>
                <span className="text-[11px] text-[#633D29]">Verified Campus Seller</span>
              </div>
              <h2 className="text-lg font-bold text-[#321B12]">Contact {item.seller.name}</h2>
            </div>

            {sendError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">{sendError}</p>}

            {/* Target Item summary card */}
            <div className="flex items-center gap-3 p-3 bg-[#F7EFE5] rounded-xl border border-[#D8C3AE]">
              <img
                src={item.image}
                alt={item.title}
                className="w-14 h-14 rounded-lg object-cover shrink-0"
              />
              <div className="min-w-0 flex-1 text-xs">
                <div className="font-semibold text-[#321B12] truncate">{item.title}</div>
                <div className="text-sm font-bold text-[#633D29] mt-0.5">
                  ₹{item.price.toLocaleString('en-IN')}
                </div>
                <div className="text-[11px] text-[#633D29] flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3 text-[#633D29]" />
                  <span>{item.location} ({item.seller.dorm})</span>
                </div>
              </div>
            </div>

            {/* Suggested quick inquiries */}
            <div>
              <label className="block text-xs font-semibold text-[#321B12] mb-1.5">
                Quick Questions
              </label>
              <div className="flex flex-wrap gap-1.5">
                {sampleQuestions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setCustomMessage(q)}
                    className="text-[11px] bg-slate-50 hover:bg-[#633D29]/10 hover:text-[#633D29] text-[#633D29] px-2.5 py-1 rounded-md border border-[#D8C3AE] transition-colors cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Meetup location */}
            <div>
              <label htmlFor="contact-seller-meeting-location" className="block text-xs font-semibold text-[#321B12] mb-1">
                Where would you like to meet?
              </label>
              <textarea
                id="contact-seller-meeting-location"
                required
                maxLength={MARKETPLACE_MEETING_LOCATION_MAX_LENGTH}
                rows={2}
                value={preferredMeetup}
                onChange={(e) => setPreferredMeetup(e.target.value)}
                placeholder="AITM Library, first floor; Classroom 204; college canteen…"
                className="w-full bg-white border border-[#D8C3AE] text-xs text-[#321B12] rounded-lg px-3 py-2 focus:outline-hidden focus:border-[#633D29] resize-y"
              />
              <p className="mt-1 text-right text-[11px] text-[#715744]">{marketplaceMeetingLocationLength(preferredMeetup)}/{MARKETPLACE_MEETING_LOCATION_MAX_LENGTH}</p>
            </div>

            {/* Message Textarea */}
            <div>
              <label className="block text-xs font-semibold text-[#321B12] mb-1">
                Your Message
              </label>
              <textarea
                rows={3}
                required
                value={message}
                onChange={(e) => setCustomMessage(e.target.value)}
                className="w-full bg-white border border-[#D8C3AE] text-xs text-[#321B12] rounded-lg p-2.5 focus:outline-hidden focus:border-[#633D29] resize-none"
              />
            </div>

            {/* Student Safety Guidelines Banner */}
            <div className="p-3 bg-[#E8D5C1]/45 rounded-xl border border-[#D8C3AE] text-[11px] text-[#321B12] space-y-1">
              <div className="font-bold flex items-center gap-1 text-[#321B12]">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>Student Safety Checklist</span>
              </div>
              <ul className="space-y-0.5 text-[11px] text-slate-700 list-disc list-inside">
                <li>Meet only in designated public spots (e.g. Central Library, Student Union).</li>
                <li>Inspect item condition thoroughly before transferring payment.</li>
                <li>Never share OTPs, passwords, or personal banking credentials.</li>
                <li>Do not send advance deposits to unverified student accounts.</li>
              </ul>
            </div>

            {/* Action Buttons & Report Link */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2 px-3 border border-[#D8C3AE] rounded-lg text-xs font-semibold text-[#633D29] hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSending}
                  className="flex-1 py-2 px-3 bg-[#633D29] hover:bg-[#321B12] text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  {isSending ? 'Sending…' : 'Send Message'}
                </button>
              </div>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => setShowReportDialog(true)}
                  className="text-[11px] text-[#633D29] hover:text-[#633D29] hover:underline cursor-pointer inline-flex items-center gap-1"
                >
                  <Lock className="w-3 h-3" />
                  <span>Report this listing for policy violation</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
