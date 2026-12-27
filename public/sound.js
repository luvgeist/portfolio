// Conecta un <audio> a un analizador de frecuencias, para que el ecualizador de Limusic siga la música.
let ctx;

export function analyse(audio) {
  if (!window.AudioContext) return null; // sin analizador la música suena igual, solo falta la onda
  ctx ??= new AudioContext();
  ctx.resume();
  const node = ctx.createAnalyser();
  node.fftSize = 1024;
  node.smoothingTimeConstant = .82;
  ctx.createMediaElementSource(audio).connect(node).connect(ctx.destination);
  return node;
}
