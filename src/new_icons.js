  // 0.36.0: the cut-outs of the new traps, objects, room effects and the guardroom, for the panel and the cards: the same
  // 64-unit board, ink outline, metals and woods as the older ones (ydMiniature hands over its tools).
  function ydNewIcon(type, K) {
    const { P, g, rect, poly, line, oval, path, ring, rivet, gem, plate, tooth, flame, skull, eye, masonry, hatch, spark, coin, C } = K;
    const { ink, slate, iron, steel, edge, oak, wood, brass, gold, cream, red, orange, mint, lilac, blue } = C;
    switch (type) {
      case 'knobless':
        hatch(14, 7, 36, 49);
        poly([28, 24, 37, 23, 39, 34, 35, 42, 29, 41, 26, 33], ink); poly([29, 26, 36, 25, 37, 34, 34, 40, 30, 39, 28, 33], iron); path([29, 26, 36, 25], edge, 1.5);
        oval(32, 30, 3, 3.4, ink); oval(32, 36, 1.6, 2.4, ink); path([42, 21, 46, 17, 47, 21], steel, 2);
        for (let i = 0; i < 4; i++) line(18 + i * 2.5, 34 + i, 20 + i * 2.5, 45 + i, cream, 1.2);
        return true;
      case 'weepdoll':
        poly([13, 57, 20, 37, 32, 32, 44, 37, 51, 57], ink); poly([15, 55, 22, 38, 32, 34, 42, 38, 49, 55], '#73517f'); poly([15, 55, 22, 38, 28, 36, 23, 55], '#9a74a6'); path([15, 55, 22, 52, 28, 56, 35, 52, 42, 56, 49, 53], cream, 3);
        oval(32, 21, 18, 17, ink); poly([15, 24, 15, 13, 24, 4, 40, 4, 49, 13, 49, 24, 46, 38, 18, 38], '#5a3428'); oval(32, 23, 13, 13, '#c9a88b').oval(31, 22, 12, 12, '#f0dcc0');
        poly([19, 18, 22, 8, 33, 6, 44, 10, 45, 19, 36, 13, 28, 13], '#7d4a38'); oval(26, 23, 3.8, 4.6, ink).oval(26, 24, 2, 2.6, blue).oval(25, 22, 1, 1.2, cream); line(35, 20, 41, 26, ink, 2.4).line(41, 20, 35, 26, ink, 2.4);
        path([25, 28, 24, 33, 26, 36], slate, 2); path([38, 28, 39, 33], slate, 2); oval(32, 32, 2.6, 1.6, red); poly([36, 6, 47, 1, 45, 9, 50, 14, 39, 11], ink); poly([37, 7, 45, 3, 43, 8, 47, 12, 39, 10], red);
        return true;
      case 'frostbreath':
        poly([12, 10, 32, 4, 52, 10, 55, 35, 43, 49, 21, 49, 9, 35], ink); poly([14, 12, 32, 6, 50, 12, 52, 34, 42, 46, 22, 46, 12, 34], '#5c86a4'); poly([14, 12, 32, 6, 32, 24, 12, 34], '#8fc3da'); poly([32, 6, 50, 12, 44, 20, 32, 17], blue);
        poly([16, 20, 30, 26, 27, 32, 18, 29], ink); poly([48, 20, 34, 26, 37, 32, 46, 29], ink); oval(23, 27, 3, 2.4, cream).oval(41, 27, 3, 2.4, cream); poly([29, 30, 35, 30, 37, 36, 27, 36], '#3d6480');
        oval(32, 43, 13, 7, ink); for (const x of [23, 28, 36, 41]) tooth(x, 40, 2, -6);
        for (let i = 0; i < 3; i++) path([25 + i * 7, 46, 21 + i * 9, 53, 25 + i * 8, 60], i === 1 ? cream : blue, 3); spark(12, 54, 5, edge); spark(52, 53, 5, edge); poly([15, 9, 18, -1, 23, 7], edge); poly([41, 7, 46, 0, 49, 10], edge);
        return true;
      case 'stormjar':
        poly([20, 24, 24, 18, 40, 18, 44, 24, 48, 34, 48, 52, 42, 58, 22, 58, 16, 52, 16, 34], ink); poly([22, 25, 25, 20, 39, 20, 42, 25, 46, 34, 46, 51, 41, 56, 23, 56, 18, 51, 18, 34], '#2f5c80'); poly([22, 25, 25, 20, 29, 20, 26, 55, 23, 56, 18, 51, 18, 34], '#5c9dc2');
        plate(17, 47, 30, 7, brass, oak); plate(22, 15, 20, 6, gold, brass); line(32, 15, 32, 7, ink, 5); line(32, 15, 32, 7, gold, 2.6); oval(32, 6, 6, 6, ink).oval(32, 6, 5, 5, gold).oval(30, 4, 2, 2, cream);
        path([36, 24, 28, 33, 35, 35, 27, 46], ink, 6); path([36, 24, 28, 33, 35, 35, 27, 46], blue, 4); path([36, 24, 28, 33, 35, 35, 27, 46], cream, 1.6); path([39, 6, 46, 3, 48, 9, 56, 6], blue, 2.4); path([25, 7, 18, 4, 16, 10, 9, 8], blue, 2.4);
        return true;
      case 'pushfloor':
        poly([5, 38, 32, 26, 59, 38, 59, 47, 32, 60, 5, 47], ink); poly([7, 39, 32, 28, 57, 39, 32, 51], steel); poly([7, 39, 32, 51, 32, 58, 7, 46], iron); poly([32, 51, 57, 39, 57, 46, 32, 58], slate); path([7, 39, 32, 28, 57, 39], edge, 1.5);
        for (let i = 0; i < 2; i++) path([23 + i * 9, 34 + i * 4, 32 + i * 9, 39 + i * 4, 21 + i * 9, 43 + i * 4], i ? orange : gold, 3.4);
        path([20, 26, 24, 21, 17, 17, 24, 12, 17, 8], ink, 6); path([20, 26, 24, 21, 17, 17, 24, 12, 17, 8], brass, 3.5); path([44, 26, 48, 21, 41, 17, 48, 12, 41, 8], ink, 6); path([44, 26, 48, 21, 41, 17, 48, 12, 41, 8], brass, 3.5); poly([32, 2, 41, 13, 35, 13, 35, 22, 29, 22, 29, 13, 23, 13], ink); poly([32, 4, 38, 12, 34, 12, 34, 20, 30, 20, 30, 12, 26, 12], cream);
        return true;
      case 'boulder':
        poly([7, 57, 7, 14, 17, 6, 26, 6], ink); poly([8, 55, 8, 15, 17, 8, 23, 8], slate);
        oval(35, 34, 25, 24, ink); oval(35, 34, 23, 22, '#5d5a68'); oval(32, 30, 20, 18, '#85818f'); oval(28, 25, 12, 10, '#a9a5b0'); path([20, 38, 27, 34, 31, 41, 40, 38, 46, 45], ink, 2); path([38, 14, 41, 23, 50, 25], ink, 2); path([21, 39, 27, 36], edge, 1.2);
        oval(48, 38, 3, 4, '#5f7153').oval(24, 48, 5, 2.6, '#5f7153'); path([6, 60, 18, 58], cream, 2); path([44, 60, 58, 58], cream, 2); path([2, 50, 6, 50], cream, 2);
        return true;
      case 'junkheap':
        poly([4, 57, 11, 41, 24, 30, 40, 28, 54, 42, 60, 57], ink); poly([6, 55, 13, 42, 25, 32, 39, 30, 52, 43, 58, 55], oak);
        g.save(); g.translate(20, 41); g.rotate(-.3); hatch(-11, -9, 20, 17); g.restore(); g.save(); g.translate(43, 40); g.rotate(.55); ring(0, 0, 12, 12, wood, 5); for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 4); line(-11, 0, 11, 0, wood, 2); } oval(0, 0, 3.6, 3.6, brass); g.restore();
        path([30, 34, 26, 14, 32, 5], ink, 5); path([30, 34, 26, 14, 32, 5], steel, 2.6); poly([27, 5, 38, 2, 37, 9], steel); oval(31, 50, 8, 6, ink).oval(31, 49, 7, 5, iron).oval(29, 47, 3, 1.6, edge); path([47, 22, 54, 12, 50, 7], brass, 3); coin(13, 54, .8); coin(52, 54, .8); spark(41, 14, 4, cream);
        return true;
      case 'heavychest':
        plate(5, 33, 54, 23, wood, oak); g.save(); g.translate(5, 20); poly([0, 13, 3, 1, 12, -6, 42, -6, 51, 1, 54, 13], ink); poly([2, 12, 5, 2, 13, -4, 41, -4, 49, 2, 52, 12], wood); path([5, 2, 13, -4, 41, -4], gold, 2); g.restore();
        for (const x of [12, 44]) { plate(x, 17, 8, 38, steel, iron); rivet(x + 4, 24, 1.7); rivet(x + 4, 38, 1.7); rivet(x + 4, 51, 1.7); } plate(4, 52, 56, 5, steel, slate); plate(25, 30, 14, 15, gold, brass); oval(32, 36, 2.6, 2.8, ink); poly([31, 37, 33, 37, 34, 42, 30, 42], ink);
        path([4, 39, 1, 42, 2, 48, 5, 48], steel, 2.5); path([60, 39, 63, 42, 62, 48, 59, 48], steel, 2.5); coin(20, 15, .8); coin(43, 13, .8); spark(33, 12, 5, cream);
        return true;
      case 'signpost':
        line(32, 59, 31, 6, ink, 8); line(32, 58, 31, 7, oak, 5.4); line(30.4, 58, 29.6, 8, wood, 1.8);
        poly([8, 11, 46, 7, 56, 14, 47, 22, 9, 24], ink); poly([10, 13, 45, 9, 53, 14, 46, 20, 11, 22], wood); path([10, 13, 45, 9], gold, 1.4); poly([56, 29, 18, 26, 8, 33, 17, 41, 55, 42], ink); poly([54, 31, 19, 28, 11, 33, 18, 39, 53, 40], '#8c5e36'); path([19, 28, 54, 31], gold, 1.4);
        path([17, 17, 38, 14.5], ink, 2); path([42, 11.5, 47, 14, 42.5, 17.5], ink, 2); path([46, 35.5, 25, 34], ink, 2); path([22, 30.5, 17, 33, 21.5, 36.5], ink, 2); rivet(31, 16, 1.7); rivet(32, 35, 1.7); oval(32, 58, 13, 3.4, ink).oval(30, 57, 9, 2.4, slate); skull(52, 52, .42);
        return true;
      case 'gravestone':
        poly([15, 55, 15, 20, 23, 8, 41, 8, 49, 20, 49, 55], ink); poly([17, 54, 17, 21, 24, 10, 40, 10, 47, 21, 47, 54], iron); poly([17, 54, 17, 21, 24, 10, 28, 10, 22, 22, 22, 54], steel);
        skull(32, 21, .5); for (const [y, a, b] of [[33, 25, 41], [38, 27, 39], [43, 25, 36]]) rect(a, y, b - a, 1.8, ink); path([42, 12, 38, 19, 42, 25], ink, 1.6); poly([6, 58, 12, 50, 52, 50, 58, 58], ink); poly([9, 57, 14, 52, 50, 52, 55, 57], '#5a4639');
        for (const x of [11, 17, 47, 53]) path([x - 2, 47, x, 56, x + 3, 45], '#669074', 2); line(52, 49, 53, 34, cream, 2.4); flame(53, 34, .27);
        return true;
      case 'brokenbanner':
        line(17, 60, 26, 26, ink, 6); line(17, 59, 26, 27, wood, 3.4); line(28, 25, 46, 4, ink, 6); line(28, 24, 46, 5, wood, 3.4); poly([25, 30, 24, 22, 29, 27, 31, 20, 32, 28], cream);
        poly([44, 5, 60, 14, 53, 26, 57, 34, 47, 33, 46, 46, 38, 38, 32, 42, 30, 22], ink); poly([44, 7, 57, 15, 50, 26, 53, 32, 45, 30, 44, 42, 38, 35, 33, 38, 32, 23], red); poly([44, 7, 50, 10, 39, 34, 38, 35, 33, 38, 32, 23], orange); gem(44, 21, 5, gold); oval(46, 33, 2, 2, ink);
        oval(46, 4, 3.6, 3.6, ink).oval(46, 4, 2.6, 2.6, gold); plate(8, 57, 22, 4, iron, slate); line(44, 58, 60, 53, ink, 6); line(44, 57.5, 59, 53, steel, 2.6);
        return true;
      case 'falsetracks':   // boot prints that go one way, and the boot on a stick that made them
        for (const [x, y, d] of [[10, 40, 1], [31, 47, -1]]) { g.save(); g.translate(x, y); g.rotate(.2); g.scale(1.75, 1.75); oval(0, -3, 4.6, 6.6, ink).oval(0, 6.5, 3.8, 3.6, ink); oval(0, -3, 3.6, 5.6, gold).oval(0, 6.5, 2.8, 2.6, gold); line(-3, -4, 3, -4, oak, 1.5); line(-3, -1, 3, -1, oak, 1.5); g.restore(); }
        line(60, 3, 50, 25, ink, 7); line(59, 4, 50, 25, wood, 4); poly([44, 21, 55, 25, 53, 39, 58, 47, 40, 47, 41, 33], ink); poly([46, 23, 53, 26, 51, 39, 55, 44, 43, 44, 43, 34], red); poly([46, 23, 49, 24, 46, 43, 43, 44, 43, 34], orange); plate(41, 45, 17, 3, steel, slate); path([45, 28, 51, 30], cream, 1.6);
        return true;
      case 'stalealembic':
        plate(9, 55, 46, 4, wood, oak); for (const x of [17, 35]) line(x, 55, x + (x < 20 ? 4 : -3), 45, iron, 3); oval(26, 35, 16, 15, ink); oval(26, 35, 14, 13, '#6d7d58'); oval(24, 32, 10, 8, '#9db073'); path([14, 33, 21, 36, 30, 32, 38, 35], '#c2cf8b', 2);
        poly([20, 22, 21, 9, 31, 9, 32, 22], ink); poly([22, 22, 23, 11, 29, 11, 30, 22], blue); path([26, 10, 28, 4, 38, 5, 47, 20, 49, 36], ink, 6); path([26, 10, 28, 4, 38, 5, 47, 20, 49, 36], brass, 3.4); poly([44, 38, 54, 38, 57, 54, 41, 54], ink); poly([46, 39, 52, 39, 55, 52, 43, 52], '#66805c');
        for (const [x, y, r] of [[21, 38, 2], [29, 41, 2.6], [32, 30, 1.6], [49, 47, 1.8]]) oval(x, y, r, r, cream); path([8, 23, 12, 17, 7, 13, 11, 7], mint, 2.4); path([16, 17, 18, 11, 14, 7], mint, 2);
        return true;
      case 'falseidol':
        plate(13, 49, 38, 9, steel, slate); plate(18, 43, 28, 7, iron, slate); poly([18, 44, 20, 26, 14, 16, 22, 17, 25, 5, 32, 12, 39, 5, 42, 17, 50, 16, 44, 26, 46, 44], ink); poly([20, 42, 22, 26, 18, 18, 24, 19, 26, 9, 32, 15, 38, 9, 40, 19, 46, 18, 42, 26, 44, 42], gold); poly([20, 42, 22, 26, 18, 18, 24, 19, 26, 9, 32, 15, 28, 42], cream);
        poly([22, 24, 42, 24, 41, 37, 32, 43, 23, 37], brass); oval(27, 28, 3.4, 3, ink).oval(37, 28, 3.4, 3, ink).oval(27, 28, 1.7, 1.7, red).oval(37, 28, 1.7, 1.7, red); path([25, 35, 29, 38, 35, 38, 39, 35], ink, 2.4); gem(32, 19, 4, red); path([42, 34, 39, 40, 42, 43], slate, 2); coin(15, 57, .8); line(54, 56, 54, 47, cream, 3); flame(54, 47, .22);
        return true;
      case 'gargoyle':   // all mouth: a stone head with horns and a lit bomb between its teeth
        for (const s of [-1, 1]) { const X = x => 32 + s * x; poly([X(12), 20, X(17), 5, X(28), 2, X(25), 9, X(24), 22], ink); poly([X(14), 19, X(18), 7, X(25), 4, X(22), 10, X(21), 20], cream); poly([X(20), 24, X(31), 18, X(29), 30, X(21), 34], ink); poly([X(20), 26, X(28), 21, X(27), 29, X(20), 32], slate); }
        poly([10, 27, 14, 16, 23, 11, 41, 11, 50, 16, 54, 27, 54, 45, 47, 57, 38, 62, 26, 62, 17, 57, 10, 45], ink); poly([12, 28, 16, 18, 24, 13, 40, 13, 48, 18, 52, 28, 52, 44, 45, 55, 37, 60, 27, 60, 19, 55, 12, 44], steel); poly([12, 28, 16, 18, 24, 13, 32, 13, 22, 20, 17, 30, 17, 48, 12, 44], edge);
        poly([13, 24, 28, 28, 28, 23, 17, 16], slate); poly([51, 24, 36, 28, 36, 23, 47, 16], slate); for (const x of [22, 42]) oval(x, 28, 4.6, 3.6, ink).oval(x, 28, 3, 2.3, orange).oval(x, 28, 1.2, 1.8, cream);
        poly([15, 36, 49, 36, 48, 49, 40, 57, 24, 57, 16, 49], ink); oval(31, 47, 11.5, 10.5, ink); oval(31, 47, 10, 9, '#4a5478'); oval(28, 44, 4.6, 3.6, '#8a97b8'); oval(26.6, 42.8, 1.8, 1.4, cream); path([38, 41, 44, 39, 51, 43, 57, 40], ink, 5); path([38, 41, 44, 39, 51, 43, 57, 40], gold, 2.4); flame(58, 40, .34);
        for (const x of [17, 23, 32, 41, 47]) poly([x - 2.6, 36, x + 2.6, 36, x, x === 23 || x === 41 ? 45 : 41], cream); for (const x of [21, 28, 36, 43]) poly([x - 2.6, 57, x + 2.6, 57, x, 51], cream);
        return true;
      case 'r_draft':
        for (const [y, w, c, d] of [[17, 44, edge, 1], [30, 50, blue, 0], [43, 38, edge, 1]]) { const x = 5 + (d ? 4 : 0), e = x + w; path([x, y, x + w * .35, y - 2, x + w * .7, y + 1, e - 5, y, e, y - 5, e - 3, y - 10, e - 9, y - 8], ink, 7); path([x, y, x + w * .35, y - 2, x + w * .7, y + 1, e - 5, y, e, y - 5, e - 3, y - 10, e - 9, y - 8], c, 4); }
        for (const [x, y, a] of [[18, 52, .4], [44, 53, -.5], [55, 38, 1]]) { g.save(); g.translate(x, y); g.rotate(a); poly([-7, 0, 0, -4, 7, 0, 0, 4], ink); poly([-5.5, 0, 0, -3, 5.5, 0, 0, 3], orange); line(-5, 0, 5, 0, gold, 1); g.restore(); }
        return true;
      case 'r_oblivion':
        poly([4, 45, 17, 40, 32, 45, 47, 40, 60, 45, 60, 55, 47, 51, 32, 56, 17, 51, 4, 55], ink); poly([6, 46, 17, 42, 31, 47, 31, 54, 17, 49, 6, 53], cream); poly([58, 46, 47, 42, 33, 47, 33, 54, 47, 49, 58, 53], '#d9ccad');
        oval(32, 22, 19, 17, ink); oval(32, 22, 17, 15, '#5f4680'); oval(29, 19, 12, 10, lilac); path([25, 17, 27, 11, 34, 9, 39, 14, 37, 20, 32, 23, 32, 27], ink, 6); path([25, 17, 27, 11, 34, 9, 39, 14, 37, 20, 32, 23, 32, 27], cream, 3.6); oval(32, 33, 3.4, 3.2, ink).oval(32, 33, 2.2, 2.1, cream);
        for (const [x, y] of [[12, 34], [9, 27], [53, 33], [56, 24]]) rect(x, y, 3, 3, lilac);
        return true;
      case 'r_heat':
        oval(32, 25, 13, 13, ink); for (let i = 0; i < 8; i++) { g.save(); g.translate(32, 25); g.rotate(i * Math.PI / 4); poly([-5, -14, 0, -26, 5, -14], ink); poly([-3, -15, 0, -23, 3, -15], orange); g.restore(); } oval(32, 25, 11.5, 11.5, orange).oval(30, 23, 8, 8, gold).oval(28, 21, 3.6, 3.6, cream);
        poly([4, 58, 9, 47, 55, 47, 60, 58], ink); poly([7, 56, 11, 49, 53, 49, 57, 56], '#8b4a2c'); path([14, 50, 19, 55, 26, 51, 33, 56, 41, 51, 49, 55], ink, 3); path([14, 50, 19, 55, 26, 51, 33, 56, 41, 51, 49, 55], orange, 1.4);
        return true;
      case 'r_dark':
        poly([5, 57, 8, 24, 16, 10, 25, 14, 32, 3, 39, 14, 49, 9, 56, 25, 59, 57, 50, 51, 43, 58, 32, 52, 22, 58, 14, 51], ink); poly([8, 53, 11, 25, 17, 14, 26, 18, 32, 8, 39, 18, 48, 13, 53, 26, 56, 53, 49, 47, 42, 54, 32, 48, 23, 54, 15, 47], '#30244a'); poly([11, 25, 17, 14, 26, 18, 32, 8, 33, 13, 26, 24, 17, 21, 13, 40], '#5f4680');
        for (const s of [-1, 1]) { oval(32 + s * 10, 31, 6, 6.6, ink).oval(32 + s * 10, 31, 4.6, 5.2, cream).oval(32 + s * 9, 32, 2, 3, ink); } path([25, 42, 29, 44, 35, 44, 39, 42], ink, 3); for (const [x, y] of [[16, 45], [48, 43]]) oval(x, y, 1.6, 1.4, lilac);
        return true;
      case 'k_guard':
        for (const d of [-1, 1]) { g.save(); g.translate(32, 34); g.rotate(d * .62); line(0, 27, 0, -22, ink, 6); line(0, 26, 0, -21, wood, 3.4); poly([-3, -18, -3, -31, 0, -38, 3, -31, 3, -18], ink); poly([-2, -20, 0, -35, 2, -20], edge); poly([2, -24, 13, -29, 15, -20, 12, -11, 2, -15], ink); poly([3, -22, 12, -26, 13, -20, 11, -14, 3, -17], steel); g.restore(); }
        poly([14, 46, 19, 41, 20, 29, 26, 21, 38, 21, 44, 29, 45, 41, 50, 46, 50, 50, 14, 50], ink); poly([17, 45, 21, 41, 23, 29, 28, 23, 36, 23, 41, 29, 43, 41, 47, 45], gold); poly([17, 45, 21, 41, 23, 29, 28, 23, 31, 23, 27, 32, 26, 42, 24, 45], cream); poly([37, 24, 41, 29, 43, 41, 47, 45, 39, 45], brass); plate(16, 45, 32, 4, cream, brass); oval(32, 53, 5, 4.4, ink).oval(32, 53, 3.6, 3, iron); rivet(32, 20, 2.6);
        return true;
    }
    return false;
  }
  // The scenes behind the panel's tiles, and the same cut-outs on the cards.
  (() => {
    const { C, EL, ROOMS: R } = ART;
    R.r_draft = P => { P.rect(0, 0, 72, 36, 'rgba(90,140,138,0.24)'); for (let k = 0; k < 6; k++) P.line(2 + k * 5, 8 + k * 4, 44 + (k * 11) % 26, 6 + k * 4, 'rgba(214,240,234,0.4)', 1); [[12, 6], [30, 3], [52, 7]].forEach(([x, y], i) => P.poly([x, y, x + 13, y + 3, x + 11, y + 9, x + 1, y + 6], [C.bl1, C.wd2, C.st3][i])); };
    R.r_oblivion = P => { P.rect(0, 0, 72, 36, 'rgba(120,100,150,0.3)'); [[10, 4, 11, 13], [30, 3, 13, 11], [52, 5, 10, 12]].forEach(([x, y, w, h]) => P.rect(x - 1, y - 1, w + 2, h + 2, C.goldDk || C.wd2).rect(x, y, w, h, 'rgba(206,196,224,0.9)')); P.after(() => P.glow(36, 20, 26, '#c7b6d9', .26)); };
    R.r_heat = P => { P.rect(0, 0, 72, 36, 'rgba(150,66,24,0.32)'); P.rect(0, 26, 72, 10, C.wd1); for (let k = 0; k < 7; k++) { P.line(4 + k * 10, 27, 8 + k * 10, 31 + (k % 2) * 2, C.ember, 1); P.line(8 + k * 10, 31 + (k % 2) * 2, 13 + k * 10, 30, C.bl1, 1); } P.after(() => { P.glow(36, 28, 30, '#ff8a3a', .5); flameAtHeat(P); }); };
    const flameAtHeat = P => ART.flameAt && [8, 62].forEach(x => ART.flameAt(P, x, 27, 7));
    R.r_dark = P => { P.rect(0, 0, 72, 36, 'rgba(8,5,18,0.72)'); for (let k = 0; k < 9; k++) P.poly([k * 9 - 3, 0, k * 9 + 6, 0, k * 9 + 1, 9 + (k * 7) % 11], C.ink || C.void); P.after(() => [[9, 12], [58, 9], [63, 24], [6, 27]].forEach(([x, y]) => P.px(x, y, C.vi2).px(x + 3, y, C.vi2))); };
    R.k_guard = P => { P.rect(4, 22, 22, 3, C.wd2).rect(6, 25, 2, 8, C.wd1).rect(22, 25, 2, 8, C.wd1).rect(10, 18, 4, 4, C.bone).rect(18, 19, 3, 3, C.tan); [50, 57, 64].forEach(x => { P.line(x, 32, x, 6, C.wd2, 1); P.poly([x, 8, x + 5, 6, x + 5, 13, x, 12], C.steel); P.poly([x - 1, 7, x, 2, x + 1, 7], C.st4); }); P.after(() => P.glow(14, 16, 18, '#ffb35c', .4)); };
    for (const t of ['knobless', 'weepdoll', 'frostbreath', 'stormjar', 'pushfloor', 'boulder', 'junkheap', 'heavychest', 'signpost', 'gravestone', 'brokenbanner', 'falsetracks', 'stalealembic', 'falseidol', 'gargoyle', 'jailer', 'mourner', 'jelly', 'slaggolem', 'hoarder', 'bridgetroll', 'mara'])
      EL[t] = (P, x, y) => P.g.drawImage(ydMiniature(t), x - 14, y - 28, 28, 28);
  })();
