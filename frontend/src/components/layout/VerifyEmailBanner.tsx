import { useState } from "react";
import { Mail } from "lucide-react";
import toast from "react-hot-toast";
import api from "../../lib/api";
import { useAuth } from "../../hooks/useAuth";

export default function VerifyEmailBanner() {
  const { user } = useAuth();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  // Without an email service there'd be no way to act on this, so stay hidden
  if (!user || user.emailVerified || !user.emailEnabled) return null;

  const handleSend = async () => {
    setSending(true);
    try {
      await api.post("/auth/resend-verification");
      setSent(true);
    } catch (err: any) {
      toast.error(err.response?.data?.error || "Couldn't send the email. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/20 p-4 text-sm text-amber-800 dark:text-amber-300">
      <div className="flex items-center gap-2">
        <Mail className="w-4 h-4 flex-shrink-0" />
        {sent ? (
          <span>We sent a link to <strong>{user.email}</strong>. Check your inbox and spam folder.</span>
        ) : (
          <span>Please verify your email address, <strong>{user.email}</strong>.</span>
        )}
      </div>
      {!sent && (
        <button onClick={handleSend} disabled={sending} className="font-medium underline hover:no-underline disabled:opacity-50">
          {sending ? "Sending..." : "Send verification email"}
        </button>
      )}
    </div>
  );
}
