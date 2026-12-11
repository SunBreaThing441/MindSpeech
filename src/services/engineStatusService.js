/**
 * Checks real on-device browser & static model readiness without any remote server.
 */
export async function checkLocalEngineHealth() {
  const hasSpeechSynthesis =
    typeof window !== "undefined" && "speechSynthesis" in window;
  const hasSpeechRecognition =
    typeof window !== "undefined" &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  const hasCameraApi =
    typeof navigator !== "undefined" &&
    Boolean(navigator.mediaDevices?.getUserMedia);
  const hasTfGlobals =
    typeof window !== "undefined" && Boolean(window.tf && window.tflite);

  let labelMapReachable = false;
  try {
    const res = await fetch("/sign_to_prediction_index_map.json", {
      method: "HEAD",
    });
    labelMapReachable = res.ok;
  } catch {
    labelMapReachable = false;
  }

  const ready = hasSpeechSynthesis && hasCameraApi && labelMapReachable;

  return {
    status: ready ? "ready" : "partial",
    mode: "On-Device (Zero Server)",
    hasSpeechSynthesis,
    hasSpeechRecognition,
    hasCameraApi,
    hasTfGlobals,
    labelMapReachable,
    checkedAt: new Date().toISOString(),
  };
}
