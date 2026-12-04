(() => {
  const key = 'focvs.anonymized-interview.v1';
  const $ = id => document.getElementById(id);
  let snapshot = null;
  let storageAvailable = true;
  let discarded = false;
  const panel = $('interviewRecovery');
  const label = $('recoveryStatus');
  const preview = $('recoveryText');

  function save(text, complete, indexes) {
    if (discarded || !text) return;
    snapshot = { text, complete, indexes };
    try {
      sessionStorage.setItem(key, JSON.stringify(snapshot));
      storageAvailable = true;
    } catch {
      storageAvailable = false;
      $('recordingBlackoutStatus').textContent = 'Sin espacio para recuperación. Conserva abierta esta pestaña.';
    }
  }

  function show(message, partial) {
    panel.classList.remove('hidden');
    label.textContent = message + (storageAvailable ? '' : ' La copia solo está disponible mientras esta página siga abierta.');
    preview.value = snapshot?.text || '';
    $('recoveryDetails').open = partial;
    $('recoveryDetails').hidden = !preview.value;
    $('recoveryDiscard').hidden = false;
    document.body.classList.toggle('interview-recovery-only', partial);
    if (partial) {
      document.body.classList.remove('transcription-actions-only');
      window.scrollTo(0, 0);
    }
  }

  function clear() {
    discarded = true;
    snapshot = null;
    preview.value = '';
    try { sessionStorage.removeItem(key); } catch { storageAvailable = false; }
  }

  function restore() {
    try { snapshot = JSON.parse(sessionStorage.getItem(key)); } catch { storageAvailable = false; }
    if (!snapshot || typeof snapshot.text !== 'string' || !snapshot.text || !Array.isArray(snapshot.indexes)) return;
    $('caseText').value = snapshot.text;
    const complete = snapshot.complete === true;
    window.__LONG_INTERVIEW_INCOMPLETE = !complete;
    window.__LONG_INTERVIEW_PARTIAL_TRANSCRIPT = complete ? '' : snapshot.text;
    if (complete) {
      document.body.classList.add('transcription-actions-only');
      $('workflowActions').classList.remove('hidden');
      window.dispatchEvent(new CustomEvent('clinical-transcription-ready'));
    }
    show(complete ? 'Transcripción recuperada. Puedes preparar el envío o abrir Organización.'
      : 'Transcripción parcial recuperada. Bloques disponibles: ' + snapshot.indexes.join(', ') + '. Puedes revisar y copiar el texto.', !complete);
  }

  $('recoveryDiscard').addEventListener('click', () => {
    if (window.confirm('¿Borrar la entrevista de esta pestaña e iniciar una sesión vacía?')) {
      clear();
      window.location.reload();
    }
  });
  window.addEventListener('clinical-session-destroyed', clear);
  document.addEventListener('click', event => {
    if (event.target.closest('#destroyInput, #destroySession')) clear();
  }, true);
  window.FocvsRecovery = {
    start() {
      if (snapshot && !window.confirm('¿Borrar la transcripción anterior y comenzar otra entrevista?')) return false;
      clear();
      discarded = false;
      panel.classList.add('hidden');
      document.body.classList.remove('interview-recovery-only');
      return true;
    },
    save, show
  };
  document.addEventListener('DOMContentLoaded', restore, { once: true });
  window.addEventListener('pageshow', event => { if (event.persisted) restore(); });
})();
