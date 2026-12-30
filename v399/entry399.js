  // Hold only the opening captions until the entrance stops sweeping across the HUD.
  // This state belongs to presentation. No timers in the raid, replay or save data.
  let entryVoice399 = null;
  function waitForEntrance399() {
    const gate = entryVoice399;
    if (!gate) return false;
    if (gate.floor !== fl || fl.phase !== 'raid' || fl.ending != null) {
      entryVoice399 = null;
      return false;
    }
    // A player can reopen the tray while the wave is entering. Keep the line
    // pending until the player returns to the raid camera in that case.
    if (VIEW.t < 1 || VIEW.p !== PITCH_RAID || TRAY.t < 1 || TRAY.k !== 0) {
      gate.anchor = null;
      return true;
    }
    // Pitch can finish before the automatic pan and zoom. Measure a fixed
    // point of the map rather than the speaker, who may already be walking.
    const [x,y] = W2S(fl.ent.x + .5, fl.ent.y + .5, .5);
    const prev = gate.anchor;
    if (!prev) {
      gate.anchor = {x, y, now:realNow, since:realNow, steady:0};
      return true;
    }
    const dt = realNow - prev.now;
    if (dt <= 0) return true;
    // The existing speech slot follows a maximum of 160 HUD units/s.
    const steady = Math.hypot(x-prev.x,y-prev.y) <= 100 * UIZ * dt;
    prev.steady = steady ? prev.steady + 1 : 0;
    prev.x=x; prev.y=y; prev.now=realNow;
    if (prev.steady < 2 && realNow - prev.since < .40) return true;
    entryVoice399 = null;
    return false;
  }