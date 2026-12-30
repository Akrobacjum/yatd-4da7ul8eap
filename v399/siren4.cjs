'use strict';
module.exports=html=>require('./patch.cjs')(html,({put,before,after})=>{
 // Track the first tile until the hero takes a step, even if they later
 // return to it. Never use sprite interpolation, a planned path or h.alone.
 // An existing Call in an older save has no origin and keeps its old effect.
 after("h.seduceUntil = t + dur; h.seducer = src || null; h.needPlan = true;",
   "\n        if (!legacyRun399) h.callOrigin399 = {x:h.tx, y:h.ty};");
 before("    if (t >= (h.seduceUntil || -1) && h.seducer) seduceEnd(h);",
   "    if (h.callOrigin399 && (!h.seducer || h.tx !== h.callOrigin399.x || h.ty !== h.callOrigin399.y)) h.callOrigin399 = null;\n");
 after("case 'seduced': h.seduceUntil = -1; h.seducer = null;", " h.callOrigin399 = null;");
 put("// Uwiedziony: when it ends he is frightened (30) and far from the party",
     "// A completed Call adds fear. Only a step grants the extra isolation timer.");
 put("    h.cutUntil = Math.max(h.cutUntil || 0, fl.time + 4);",
   "    if (!h.callOrigin399) h.cutUntil = Math.max(h.cutUntil || 0, fl.time + 4);\n    h.callOrigin399 = null;");
 const pl='Zew przez 4 s wabi najmniej odważnego bohatera w zasięgu 4 pól. Pełny Zew dodaje 30 strachu. Jeśli cel zmienił pole, przez kolejne 4 s czuje się samotny nawet przy drużynie.';
 const en='The Call lures the least brave hero within 4 tiles for 4 s. A completed Call adds 30 fear. A hero who changed tiles also feels alone for 4 s, even near allies.';
 put("Zew wabi najmniej odważnego w promieniu 4 pól na 4 s, potem dodaje 30 strachu.",pl);
 put("The call lures the least brave hero within 4 tiles for 4 s, then adds 30 fear.",en);
 put("Skill check: Zew, najmniej odważny w promieniu 4 idzie do niej przez 4 s (Uwiedziony), potem dostaje 30 strachu.",pl);
 put("Skill check: Call, the least brave hero within 4 walks to her for 4 s (Seduced), then takes 30 fear.",en);
 put("Wabi do siebie najmniej odważnego i odciąga go od drużyny.","Próbuje odciągnąć od drużyny najmniej odważnego bohatera.");
 put("Lures the least brave hero away from the party.","Tries to lure the least brave hero away from the party.");
 put("idzie do kusicielki i odłącza się od drużyny","próbuje podejść do Kusicielki. Zmiana pola daje 4 s samotności po pełnym Zewie");
 put("walks to the Temptress and leaves the party","tries to reach the Temptress. Changing tiles adds 4 s of isolation if the Call finishes");
});
