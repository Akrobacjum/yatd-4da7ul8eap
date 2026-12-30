'use strict'

// Keep the save panel's IDs. Old links to the privacy tab point to the
// label of the same button and to the privacy controls inside this panel.
module.exports=html=>require('./patch.cjs')(html,({put,before})=>{
  put('Ustawienia, Zapis, „Wyczyść zapis”','Ustawienia, Dane, „Wyczyść zapis”')
  put('Settings, Save, “Clear save”','Settings, Data, “Clear save”')
  put(`    if(!ydDemo)ydPrivacySettings(group('reports',L('Dane','Data')));
    const data = group('data',L('Zapis','Save'));`,`    const data = group('data',L('Dane','Data'));
    const dataTab=groups[groups.length-1][0];
    if(!ydDemo){
      const label=el('span',null,L('Dane','Data'));
      label.id='yd-opt-reports';
      dataTab.lastChild.replaceWith(label);
      const reports=el('div','yd-opt-reports');
      reports.id='yd-options-reports';
      data.append(reports);
      ydPrivacySettings(reports);
    }`)
  before(`    row.append(btn('primary',L('Gotowe','Done'),null,settingsBack(m)));`,`    if(/^(?:yd-(?:opt|options)-)?(?:data|reports|save)$/.test(m.tab||location.hash.slice(1)))dataTab.click();
`)
  before('.yd-opt-reports>.btn{gap:.7em;text-align:left}',`.yd-opt-data>.yd-opt-reports{display:grid;grid-template-columns:minmax(0,1fr);gap:inherit}
.yd-opt-data>.yd-opt-reports>.note:empty{display:none}
.yd-opt-data>.yd-opt-reports>.yd-opt-actions{height:auto;min-height:var(--tap)}
.yd-opt-data>.yd-opt-reports>.btn b{min-height:0}
`)
})
