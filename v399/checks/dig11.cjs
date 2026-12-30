'use strict'
// Replace [if(bot.dig&&, function route(){) in the harness, not in the game.
// Each dig adds one leaf. It cannot change the room graph distance between the
// entrance and the Heart. Maximize a possible detour on an early side branch.
module.exports.bot = `
    if ((window.dig11 === 'balanced' || window.dig11 === 'max') && run.unlocked.has('dig')) {
      const max11 = window.dig11 === 'max'
      const budget11 = Math.max(0, fl.essence - reserve) * (max11 ? 1 : .30)
      let spent11 = 0
      while (fl.phase === 'build') {
        const layout11 = run.layout, size11 = layout11.cells.size
        const fee11 = toolCost('dig', null)
        if (fee11 > 0 && (fee11 + spent11 > budget11 + 1e-8 || fee11 > fl.essence - reserve + 1e-8)) break
        const start11 = layoutDist(layout11)
        const goal11 = layoutDist({...layout11, entrance:layout11.heartKey})
        const direct11 = start11.get(layout11.heartKey)
        const choices11 = []
        for (const mark11 of toolMarkers('dig')) {
          if (breachBlocks(mark11)) continue
          const a11 = start11.get(mark11.from), b11 = goal11.get(mark11.from)
          if (a11 == null || b11 == null) continue
          const off11 = (a11 + b11 - direct11) / 2
          const join11 = a11 - off11
          const cell11 = layout11.cells.get(mark11.from)
          const adjacent11 = DIRS.reduce((n,d)=>n + Number(layout11.cells.has(cellKey(mark11.tx+d[0],mark11.ty+d[1]))),0)
          const onward11 = mark11.ty > cell11.cy ? 1 : 0
          const hinter11 = join11 >= direct11 ? 1 : 0
          const score11 = (max11 ? 100 * off11 - 10 * join11 : -20 * off11 - 4 * join11)
            - 10000 * hinter11 - 2 * adjacent11 + onward11
          choices11.push({mark11,score11})
        }
        choices11.sort((a,b)=>b.score11-a.score11)
        let success11 = false
        for (const {mark11} of choices11) {
          const base11 = toolCost('dig',mark11), cost11 = toolCost('dig',mark11)
          if (cost11 !== fee11) throw Error('Unexpected marker-specific dig fee')
          const ok11 = applyTool(mark11)
          dismiss()
          if (!ok11) continue
          if (run.layout.cells.size !== size11 + 1) throw Error('Dig did not add exactly one room')
          log.tech.push(['dig',cost11,size11,base11])
          spent11 += cost11
          success11 = true
          break
        }
        if (!success11) break
      }
    }
    `
