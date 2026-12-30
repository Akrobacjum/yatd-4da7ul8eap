'use strict'
const patch=require('./patch.cjs')
// The detached map can keep positive cached dimensions while ResizeObserver
// clears state.map39. Reuse its view, and defer aiming while still hidden.
module.exports=src=>patch(src,({put})=>{
 put(`    if(!w||w!==canvas.clientWidth||h!==canvas.clientHeight)refresh();
    if(!w)return;
    const next=nodes.find(n=>n.id===state.hall)||null;`,
     `    if(!w||!state.map39||w!==canvas.clientWidth||h!==canvas.clientHeight)refresh();
    if(!w||!state.map39)return;
    const next=nodes.find(n=>n.id===state.hall)||null;`)
})
