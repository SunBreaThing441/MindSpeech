export function stopSpeaking() {
  try {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // Ignore browser speech synthesis cancellation failures
  }
}

export function speak(text, { rate = 1 } = {}) {
  try {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
    if (!text || !String(text).trim()) return false;
    window.speechSynthesis.cancel();
    const utter = new window.SpeechSynthesisUtterance(String(text));
    utter.rate = rate;
    utter.pitch = 1;
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}

export function createSpeechRecognizer({ onResult, onError, onEnd }) {
  if (typeof window === "undefined") return null;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return null;

  const recognition = new SR();
  recognition.lang = "en-US";
  recognition.interimResults = false;
  recognition.maxAlternatives = 5;

  recognition.onresult = (e) => {
    const transcripts = Array.from(e.results[0] || []).map((r) =>
      r.transcript.toLowerCase().trim()
    );
    onResult?.(transcripts);
  };
  recognition.onerror = (e) => onError?.(e.error || "Speech recognition error");
  recognition.onend = () => onEnd?.();

  return recognition;
}
