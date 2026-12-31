function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}
function shuffleChoices(correct, distractors) {
  const unique = Array.from(/* @__PURE__ */ new Set([correct, ...distractors])).slice(0, 4);
  for (let i = unique.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [unique[i], unique[j]] = [unique[j], unique[i]];
  }
  return unique;
}
function round2(n) {
  return Math.round(n * 100) / 100;
}
export const GRADE_INFO = {
  6: {
    label: "6th Grade",
    title: "Grade 6 Math Cool Downs",
    subtitle: "Aligned with New York Next Generation Grade 6 standards.",
    focus: "Ratios, dividing fractions, decimals, negative numbers, expressions, area and volume."
  },
  7: {
    label: "7th Grade",
    title: "Grade 7 Math Cool Downs",
    subtitle: "Aligned with New York Next Generation Grade 7 standards.",
    focus: "Proportions, percents, integer and fraction operations, equations, geometry, probability."
  },
  8: {
    label: "8th Grade",
    title: "Grade 8 Math Cool Downs",
    subtitle: "Aligned with New York Next Generation Grade 8 standards.",
    focus: "Exponents, linear equations, slope, functions, Pythagorean theorem, transformations."
  }
};
export const MATH_TOPICS = [
  // ======================== GRADE 6 ========================
  {
    id: "g6-ratios",
    grade: 6,
    standard: "NY-6.RP.1",
    title: "Ratios",
    shortDesc: "Equivalent ratios, unit rates, and ratio table reasoning.",
    formulaNote: "a : b = ka : kb   |   Unit Rate = Quantity \xF7 1 Unit",
    sampleSkill: "Ratio Tables & Unit Rates",
    generate: () => {
      const a = randInt(2, 6);
      const b = randInt(3, 9);
      const k = randInt(2, 6);
      const packs = randInt(3, 7);
      const costPer = randInt(2, 5) + 0.5;
      const totalCost = round2(packs * costPer);
      const blue = randInt(2, 5);
      const red = randInt(3, 7);
      const g = gcd(blue, red);
      const mult = randInt(2, 4);
      const q3Ans = `${blue * mult}:${red * mult}`;
      const dist = randInt(120, 240);
      const hrs = randInt(2, 4);
      const rate = round2(dist / hrs);
      return [
        {
          id: "r1",
          prompt: `A recipe uses ${a} cups of oats for every ${b} cups of milk. If you use ${a * k} cups of oats, how many cups of milk do you need?`,
          hint: `Multiply ${b} by the same scale factor used for ${a}.`,
          kind: "number",
          answer: String(b * k),
          unit: "cups",
          explanation: `${a} \xD7 ${k} = ${a * k}, so multiply ${b} \xD7 ${k} = ${b * k} cups of milk.`
        },
        {
          id: "r2",
          prompt: `${packs} notebooks cost $${totalCost.toFixed(2)}. What is the unit price per notebook?`,
          hint: "Divide total cost by the number of notebooks.",
          kind: "number",
          answer: String(costPer),
          unit: "dollars",
          explanation: `$${totalCost.toFixed(2)} \xF7 ${packs} = $${costPer.toFixed(2)} per notebook.`
        },
        {
          id: "r3",
          prompt: `Which ratio is equivalent to ${blue}:${red}?`,
          hint: "Multiply both parts of the ratio by the same nonzero number.",
          kind: "choice",
          answer: q3Ans,
          choices: shuffleChoices(q3Ans, [
            `${blue + mult}:${red + mult}`,
            `${blue * mult}:${red}`,
            `${Math.floor(blue / g)}:${red + 1}`
          ]),
          explanation: `Multiplying both terms by ${mult} gives ${blue}\xD7${mult} : ${red}\xD7${mult} = ${q3Ans}.`
        },
        {
          id: "r4",
          prompt: `A bus travels ${dist} miles in ${hrs} hours at a constant speed. What is its speed in miles per hour?`,
          hint: "Divide distance by time.",
          kind: "number",
          answer: String(rate),
          unit: "mph",
          explanation: `${dist} miles \xF7 ${hrs} hours = ${rate} miles per hour.`
        }
      ];
    }
  },
  {
    id: "g6-dividing-fractions",
    grade: 6,
    standard: "NY-6.NS.1",
    title: "Dividing Fractions",
    shortDesc: "Compute quotients of fractions and interpret visual models.",
    formulaNote: "(a / b) \xF7 (c / d) = (a / b) \xD7 (d / c)",
    sampleSkill: "Reciprocals & Quotients",
    generate: () => {
      const whole = randInt(2, 6);
      const denom = pick([2, 3, 4, 5]);
      const a = randInt(1, 3);
      const b = pick([2, 4, 6]);
      const c = randInt(1, 2);
      const d = pick([4, 8]);
      const num1 = a * d;
      const den1 = b * c;
      const g1 = gcd(num1, den1);
      const ans1 = den1 / g1 === 1 ? `${num1 / g1}` : `${num1 / g1}/${den1 / g1}`;
      const strip = randInt(3, 8);
      const pieceDen = pick([2, 4]);
      const recipNum = randInt(2, 5);
      const recipDen = randInt(recipNum + 1, 9);
      const g2 = gcd(recipNum, recipDen);
      const rA = `${recipDen / g2}/${recipNum / g2}`;
      return [
        {
          id: "df1",
          prompt: `Evaluate: ${whole} \xF7 (1/${denom})`,
          hint: `How many 1/${denom}-sized parts fit inside ${whole} wholes?`,
          kind: "number",
          answer: String(whole * denom),
          explanation: `Multiply by the reciprocal: ${whole} \xD7 ${denom}/1 = ${whole * denom}.`
        },
        {
          id: "df2",
          prompt: `What is (${a}/${b}) \xF7 (${c}/${d}) in simplest form?`,
          hint: `Multiply ${a}/${b} by the reciprocal of ${c}/${d}.`,
          kind: "choice",
          answer: ans1,
          choices: shuffleChoices(ans1, [
            `${a * c}/${b * d}`,
            `${b * c}/${a * d}`,
            `${a + c}/${b + d}`
          ]),
          explanation: `(${a}/${b}) \xD7 (${d}/${c}) = ${num1}/${den1}, which simplifies to ${ans1}.`
        },
        {
          id: "df3",
          prompt: `A ribbon is ${strip} feet long. How many 1/${pieceDen}-foot pieces can be cut from it?`,
          hint: `Compute ${strip} \xF7 (1/${pieceDen}).`,
          kind: "number",
          answer: String(strip * pieceDen),
          unit: "pieces",
          explanation: `${strip} \xF7 (1/${pieceDen}) = ${strip} \xD7 ${pieceDen} = ${strip * pieceDen} pieces.`
        },
        {
          id: "df4",
          prompt: `What is the reciprocal of ${recipNum / g2}/${recipDen / g2}?`,
          hint: "Swap the numerator and denominator.",
          kind: "choice",
          answer: rA,
          choices: shuffleChoices(rA, [
            `${recipNum / g2}/${recipDen / g2}`,
            `-${recipDen / g2}/${recipNum / g2}`,
            `${recipDen / g2 + 1}/${recipNum / g2}`
          ]),
          explanation: `The reciprocal flips the numerator and denominator to give ${rA}.`
        }
      ];
    }
  },
  {
    id: "g6-decimals",
    grade: 6,
    standard: "NY-6.NS.3",
    title: "Decimals",
    shortDesc: "Add, subtract, multiply, and divide multi-digit decimals fluently.",
    formulaNote: "Line up decimal points for + / \u2212   |   Count decimal places for \xD7",
    sampleSkill: "Decimal Operations",
    generate: () => {
      const x = round2(randInt(12, 48) + randInt(1, 9) * 0.1 + randInt(1, 9) * 0.01);
      const y = round2(randInt(4, 15) + randInt(1, 9) * 0.1 + randInt(1, 9) * 0.01);
      const sum = round2(x + y);
      const diff = round2(x - y);
      const m1 = round2(randInt(2, 6) + 0.5);
      const m2 = round2(randInt(1, 4) + 0.2);
      const prod = round2(m1 * m2);
      const divRes = randInt(3, 9);
      const divisor = pick([0.4, 0.5, 0.8]);
      const dividend = round2(divRes * divisor);
      return [
        {
          id: "d1",
          prompt: `Calculate: ${x.toFixed(2)} + ${y.toFixed(2)}`,
          hint: "Align the decimal points before adding.",
          kind: "number",
          answer: String(sum),
          tolerance: 0.01,
          explanation: `${x.toFixed(2)} + ${y.toFixed(2)} = ${sum.toFixed(2)}.`
        },
        {
          id: "d2",
          prompt: `Calculate: ${x.toFixed(2)} \u2212 ${y.toFixed(2)}`,
          hint: "Align place values carefully and regroup if needed.",
          kind: "number",
          answer: String(diff),
          tolerance: 0.01,
          explanation: `${x.toFixed(2)} \u2212 ${y.toFixed(2)} = ${diff.toFixed(2)}.`
        },
        {
          id: "d3",
          prompt: `Multiply: ${m1} \xD7 ${m2}`,
          hint: "Multiply as whole numbers, then place the decimal 2 places from the right.",
          kind: "number",
          answer: String(prod),
          tolerance: 0.01,
          explanation: `${m1} \xD7 ${m2} = ${prod}.`
        },
        {
          id: "d4",
          prompt: `Divide: ${dividend} \xF7 ${divisor}`,
          hint: "Multiply both dividend and divisor by 10 to clear the decimal.",
          kind: "number",
          answer: String(divRes),
          explanation: `${dividend * 10} \xF7 ${divisor * 10} = ${divRes}.`
        }
      ];
    }
  },
  {
    id: "g6-negative-numbers",
    grade: 6,
    standard: "NY-6.NS.5\u20137",
    title: "Negative Numbers",
    shortDesc: "Integers, opposites, absolute value, and ordering on a number line.",
    formulaNote: "|\u2212n| = n   |   Numbers increase from left to right on a number line",
    sampleSkill: "Number Line & Absolute Value",
    generate: () => {
      const n1 = -randInt(3, 18);
      const n2 = randInt(2, 12);
      const a = -randInt(4, 15);
      const b = -randInt(1, a * -1 - 1);
      const elev = randInt(15, 60);
      const q3Ans = `${a} < ${b}`;
      const quadAns = "Quadrant II";
      return [
        {
          id: "nn1",
          prompt: `What is the absolute value |${n1}|?`,
          hint: "Absolute value is the distance from 0 on the number line.",
          kind: "number",
          answer: String(Math.abs(n1)),
          explanation: `${n1} is ${Math.abs(n1)} units away from 0, so |${n1}| = ${Math.abs(n1)}.`
        },
        {
          id: "nn2",
          prompt: `What is the opposite of ${n2}?`,
          hint: "Opposite numbers are the same distance from 0 on opposite sides.",
          kind: "number",
          answer: String(-n2),
          explanation: `The opposite of ${n2} is ${-n2}.`
        },
        {
          id: "nn3",
          prompt: `Which inequality correctly compares ${a} and ${b}?`,
          hint: "The number farther to the left on a horizontal number line is smaller.",
          kind: "choice",
          answer: q3Ans,
          choices: shuffleChoices(q3Ans, [`${a} > ${b}`, `${a} = ${b}`, `${Math.abs(a)} < ${Math.abs(b)}`]),
          explanation: `${a} lies to the left of ${b} on the number line, so ${a} < ${b}.`
        },
        {
          id: "nn4",
          prompt: `In which quadrant is the point (\u2212${elev}, ${n2}) located?`,
          hint: "Negative x is left of the y-axis; positive y is above the x-axis.",
          kind: "choice",
          answer: quadAns,
          choices: shuffleChoices(quadAns, ["Quadrant I", "Quadrant III", "Quadrant IV"]),
          explanation: `Points with (\u2212, +) coordinates are always in Quadrant II.`
        }
      ];
    }
  },
  {
    id: "g6-expressions",
    grade: 6,
    standard: "NY-6.EE.2\u20134",
    title: "Expressions",
    shortDesc: "Evaluate algebraic expressions, order of operations, and distributive property.",
    formulaNote: "a(b + c) = ab + ac",
    sampleSkill: "Substitute & Simplify",
    generate: () => {
      const m = randInt(2, 6);
      const x = randInt(2, 8);
      const k = randInt(3, 12);
      const dA = randInt(2, 5);
      const dB = randInt(2, 7);
      const dC = randInt(1, 6);
      const distAns = `${dA * dB}x + ${dA * dC}`;
      const p = randInt(2, 4);
      const q = randInt(2, 6);
      return [
        {
          id: "ex1",
          prompt: `Evaluate ${m}x + ${k} when x = ${x}.`,
          hint: `Replace x with ${x}, multiply first, then add ${k}.`,
          kind: "number",
          answer: String(m * x + k),
          explanation: `${m}(${x}) + ${k} = ${m * x} + ${k} = ${m * x + k}.`
        },
        {
          id: "ex2",
          prompt: `Which expression is equivalent to ${dA}(${dB}x + ${dC})?`,
          hint: `Distribute ${dA} to both terms inside the parentheses.`,
          kind: "choice",
          answer: distAns,
          choices: shuffleChoices(distAns, [
            `${dA * dB}x + ${dC}`,
            `${dA + dB}x + ${dA + dC}`,
            `${dB}x + ${dA * dC}`
          ]),
          explanation: `${dA} \xD7 ${dB}x + ${dA} \xD7 ${dC} = ${distAns}.`
        },
        {
          id: "ex3",
          prompt: `Evaluate using order of operations: ${q} + ${p}\xB2 \xD7 2`,
          hint: "Evaluate the exponent first, then multiply, then add.",
          kind: "number",
          answer: String(q + p * p * 2),
          explanation: `${p}\xB2 = ${p * p}, ${p * p} \xD7 2 = ${p * p * 2}, and ${q} + ${p * p * 2} = ${q + p * p * 2}.`
        },
        {
          id: "ex4",
          prompt: `Combine like terms: ${m}n + ${dB} + ${dA}n`,
          hint: "Add the coefficients of n together.",
          kind: "choice",
          answer: `${m + dA}n + ${dB}`,
          choices: shuffleChoices(`${m + dA}n + ${dB}`, [
            `${m + dA + dB}n`,
            `${m * dA}n + ${dB}`,
            `${m}n + ${dA + dB}`
          ]),
          explanation: `${m}n + ${dA}n = ${m + dA}n, leaving ${m + dA}n + ${dB}.`
        }
      ];
    }
  },
  {
    id: "g6-area-volume",
    grade: 6,
    standard: "NY-6.G.1\u20132",
    title: "Area and Volume",
    shortDesc: "Find area of triangles and parallelograms and volume of right rectangular prisms.",
    formulaNote: "Triangle A = \xBDbh   |   Prism V = l \xD7 w \xD7 h",
    sampleSkill: "2D Area & 3D Volume",
    generate: () => {
      const b = randInt(4, 14);
      const h = randInt(2, 6) * 2;
      const triArea = b * h / 2;
      const l = randInt(3, 8);
      const w = randInt(2, 6);
      const ph = randInt(2, 5);
      const vol = l * w * ph;
      const pb = randInt(5, 12);
      const pHeight = randInt(4, 9);
      const saEdge = randInt(2, 5);
      const cubeSA = 6 * saEdge * saEdge;
      return [
        {
          id: "av1",
          prompt: `Find the area of a triangle with base ${b} cm and height ${h} cm.`,
          hint: "Use A = \xBD \xD7 base \xD7 height.",
          kind: "number",
          answer: String(triArea),
          unit: "cm\xB2",
          explanation: `A = \xBD \xD7 ${b} \xD7 ${h} = ${triArea} cm\xB2.`
        },
        {
          id: "av2",
          prompt: `A rectangular prism has length ${l} m, width ${w} m, and height ${ph} m. What is its volume?`,
          hint: "Multiply length \xD7 width \xD7 height.",
          kind: "number",
          answer: String(vol),
          unit: "m\xB3",
          explanation: `V = ${l} \xD7 ${w} \xD7 ${ph} = ${vol} m\xB3.`
        },
        {
          id: "av3",
          prompt: `Find the area of a parallelogram with base ${pb} in. and height ${pHeight} in.`,
          hint: "Area of a parallelogram is base \xD7 height.",
          kind: "number",
          answer: String(pb * pHeight),
          unit: "in\xB2",
          explanation: `A = ${pb} \xD7 ${pHeight} = ${pb * pHeight} in\xB2.`
        },
        {
          id: "av4",
          prompt: `What is the total surface area of a cube with edge length ${saEdge} ft?`,
          hint: "A cube has 6 congruent square faces.",
          kind: "number",
          answer: String(cubeSA),
          unit: "ft\xB2",
          explanation: `Each face has area ${saEdge}\xB2 = ${saEdge * saEdge}. Multiply by 6: 6 \xD7 ${saEdge * saEdge} = ${cubeSA} ft\xB2.`
        }
      ];
    }
  },
  // ======================== GRADE 7 ========================
  {
    id: "g7-proportions",
    grade: 7,
    standard: "NY-7.RP.2",
    title: "Proportions",
    shortDesc: "Constant of proportionality k, proportional tables, and solving proportions.",
    formulaNote: "y = kx   |   k = y / x   |   a / b = c / d",
    sampleSkill: "Constant k & Cross Products",
    generate: () => {
      const k = randInt(2, 9);
      const x1 = randInt(2, 6);
      const x2 = randInt(7, 12);
      const a = randInt(2, 5);
      const b = randInt(3, 8);
      const scale = randInt(2, 5);
      const mapScale = randInt(15, 40);
      const inches = randInt(2, 6);
      return [
        {
          id: "p1",
          prompt: `If y is proportional to x and y = ${k * x1} when x = ${x1}, what is the constant of proportionality k?`,
          hint: "Use k = y \xF7 x.",
          kind: "number",
          answer: String(k),
          explanation: `k = ${k * x1} \xF7 ${x1} = ${k}, so y = ${k}x.`
        },
        {
          id: "p2",
          prompt: `Using the equation y = ${k}x, find y when x = ${x2}.`,
          hint: `Multiply ${k} by ${x2}.`,
          kind: "number",
          answer: String(k * x2),
          explanation: `y = ${k} \xD7 ${x2} = ${k * x2}.`
        },
        {
          id: "p3",
          prompt: `Solve the proportion: ${a}/${b} = n/${b * scale}`,
          hint: "Find the scale factor from the bottom row and apply it to the top.",
          kind: "number",
          answer: String(a * scale),
          explanation: `Since ${b} \xD7 ${scale} = ${b * scale}, n = ${a} \xD7 ${scale} = ${a * scale}.`
        },
        {
          id: "p4",
          prompt: `On a map, 1 inch represents ${mapScale} miles. How many miles do ${inches} inches represent?`,
          hint: `Multiply ${inches} by ${mapScale}.`,
          kind: "number",
          answer: String(inches * mapScale),
          unit: "miles",
          explanation: `${inches} \xD7 ${mapScale} = ${inches * mapScale} miles.`
        }
      ];
    }
  },
  {
    id: "g7-percents",
    grade: 7,
    standard: "NY-7.RP.3",
    title: "Percents",
    shortDesc: "Discounts, tax, tip, percent increase/decrease, and simple interest.",
    formulaNote: "Part = Percent \xD7 Whole   |   I = Prt",
    sampleSkill: "Discounts, Tax & Change",
    generate: () => {
      const price = randInt(4, 12) * 10;
      const pct = pick([10, 15, 20, 25, 30]);
      const discount = round2(price * pct / 100);
      const sale = round2(price - discount);
      const bill = randInt(3, 8) * 10;
      const tip = round2(bill * 0.2);
      const principal = randInt(2, 6) * 100;
      const rate = pick([3, 4, 5]);
      const years = randInt(2, 4);
      const interest = principal * rate * years / 100;
      const oldVal = randInt(4, 10) * 10;
      const inc = pick([10, 20, 25, 50]);
      const newVal = round2(oldVal * (1 + inc / 100));
      return [
        {
          id: "pc1",
          prompt: `A jacket costs $${price} and is on sale for ${pct}% off. What is the sale price?`,
          hint: `Find ${pct}% of $${price} and subtract it from $${price}.`,
          kind: "number",
          answer: String(sale),
          unit: "dollars",
          explanation: `${pct}% of $${price} is $${discount.toFixed(2)}. $${price} \u2212 $${discount.toFixed(2)} = $${sale.toFixed(2)}.`
        },
        {
          id: "pc2",
          prompt: `A dinner bill is $${bill}. How much is a 20% tip?`,
          hint: "10% is one-tenth; double it for 20%.",
          kind: "number",
          answer: String(tip),
          unit: "dollars",
          explanation: `0.20 \xD7 $${bill} = $${tip.toFixed(2)}.`
        },
        {
          id: "pc3",
          prompt: `Calculate simple interest (I = Prt) on $${principal} at ${rate}% per year for ${years} years.`,
          hint: "Convert the percent rate to a decimal before multiplying.",
          kind: "number",
          answer: String(interest),
          unit: "dollars",
          explanation: `I = ${principal} \xD7 ${rate / 100} \xD7 ${years} = $${interest}.`
        },
        {
          id: "pc4",
          prompt: `A club grows from ${oldVal} members to ${newVal} members. What is the percent increase?`,
          hint: "Divide the change by the original value and multiply by 100.",
          kind: "number",
          answer: String(inc),
          unit: "%",
          explanation: `(${newVal} \u2212 ${oldVal}) \xF7 ${oldVal} = ${(newVal - oldVal) / oldVal} = ${inc}%.`
        }
      ];
    }
  },
  {
    id: "g7-integers-fractions",
    grade: 7,
    standard: "NY-7.NS.1\u20132",
    title: "Integer and Fraction Operations",
    shortDesc: "Add, subtract, multiply, and divide signed integers and rational numbers.",
    formulaNote: "(\u2212) \xD7 (\u2212) = (+)   |   a \u2212 (\u2212b) = a + b",
    sampleSkill: "Signed Rational Numbers",
    generate: () => {
      const a = -randInt(4, 15);
      const b = randInt(5, 18);
      const c = -randInt(3, 12);
      const d = -randInt(2, 9);
      const m1 = -randInt(3, 9);
      const m2 = -randInt(2, 8);
      const n1 = -randInt(1, 3);
      const n2 = randInt(1, 3);
      const den = pick([4, 6, 8]);
      const sumN = n1 + n2;
      const g = gcd(sumN, den);
      const fracAns = sumN === 0 ? "0" : den / g === 1 ? `${sumN / g}` : `${sumN / g}/${den / g}`;
      return [
        {
          id: "if1",
          prompt: `Evaluate: ${a} + ${b}`,
          hint: "Think of starting left of zero and moving right.",
          kind: "number",
          answer: String(a + b),
          explanation: `${a} + ${b} = ${a + b}.`
        },
        {
          id: "if2",
          prompt: `Evaluate: ${c} \u2212 (${d})`,
          hint: "Subtracting a negative is the same as adding a positive.",
          kind: "number",
          answer: String(c - d),
          explanation: `${c} \u2212 (${d}) = ${c} + ${-d} = ${c - d}.`
        },
        {
          id: "if3",
          prompt: `Multiply: (${m1}) \xD7 (${m2})`,
          hint: "The product of two negative numbers is positive.",
          kind: "number",
          answer: String(m1 * m2),
          explanation: `(${m1}) \xD7 (${m2}) = ${m1 * m2}.`
        },
        {
          id: "if4",
          prompt: `Evaluate: (${n1}/${den}) + (${n2}/${den}) in simplest form.`,
          hint: "Add the numerators and keep the common denominator.",
          kind: "choice",
          answer: fracAns,
          choices: shuffleChoices(fracAns, [
            `${n1 - n2}/${den}`,
            `${sumN}/${den * 2}`,
            `${n1 * n2}/${den}`
          ]),
          explanation: `(${n1} + ${n2})/${den} = ${sumN}/${den}, which simplifies to ${fracAns}.`
        }
      ];
    }
  },
  {
    id: "g7-equations",
    grade: 7,
    standard: "NY-7.EE.4",
    title: "Equations",
    shortDesc: "Solve two-step linear equations and inequalities of the form px + q = r.",
    formulaNote: "Undo addition/subtraction first, then undo multiplication/division",
    sampleSkill: "Two-Step Solving",
    generate: () => {
      const a = randInt(2, 6);
      const x1 = randInt(2, 9);
      const b = randInt(3, 12);
      const r1 = a * x1 + b;
      const a2 = randInt(2, 5);
      const x2 = randInt(3, 10);
      const b2 = randInt(2, 9);
      const r2 = a2 * x2 - b2;
      const p = randInt(2, 4);
      const k = randInt(2, 6);
      const r3 = p * (k + randInt(2, 5));
      const x3 = r3 / p - k;
      const ineq = randInt(3, 7);
      const ineqRHS = ineq + randInt(4, 12);
      return [
        {
          id: "eq1",
          prompt: `Solve for x: ${a}x + ${b} = ${r1}`,
          hint: `Subtract ${b} from both sides, then divide by ${a}.`,
          kind: "number",
          answer: String(x1),
          explanation: `${a}x = ${r1 - b}, so x = ${r1 - b} \xF7 ${a} = ${x1}.`
        },
        {
          id: "eq2",
          prompt: `Solve for n: ${a2}n \u2212 ${b2} = ${r2}`,
          hint: `Add ${b2} to both sides first.`,
          kind: "number",
          answer: String(x2),
          explanation: `${a2}n = ${r2 + b2}, so n = ${x2}.`
        },
        {
          id: "eq3",
          prompt: `Solve: ${p}(m + ${k}) = ${r3}`,
          hint: `Divide both sides by ${p} first.`,
          kind: "number",
          answer: String(x3),
          explanation: `m + ${k} = ${r3 / p}, so m = ${r3 / p} \u2212 ${k} = ${x3}.`
        },
        {
          id: "eq4",
          prompt: `Which inequality represents the solution to y + ${ineq} < ${ineqRHS}?`,
          hint: `Subtract ${ineq} from both sides.`,
          kind: "choice",
          answer: `y < ${ineqRHS - ineq}`,
          choices: shuffleChoices(`y < ${ineqRHS - ineq}`, [
            `y > ${ineqRHS - ineq}`,
            `y < ${ineqRHS + ineq}`,
            `y \u2264 ${ineqRHS - ineq}`
          ]),
          explanation: `Subtracting ${ineq} gives y < ${ineqRHS - ineq}.`
        }
      ];
    }
  },
  {
    id: "g7-geometry",
    grade: 7,
    standard: "NY-7.G.4\u20135",
    title: "Geometry",
    shortDesc: "Circle circumference and area (\u03C0 \u2248 3.14), supplementary and vertical angles.",
    formulaNote: "C = 2\u03C0r   |   A = \u03C0r\xB2   |   Supplementary sum = 180\xB0",
    sampleSkill: "Circles & Angle Pairs",
    generate: () => {
      const r = randInt(2, 8);
      const circ = round2(2 * 3.14 * r);
      const area = round2(3.14 * r * r);
      const ang = randInt(35, 145);
      const supp = 180 - ang;
      const comp = randInt(15, 70);
      return [
        {
          id: "geo1",
          prompt: `Find the circumference of a circle with radius ${r} cm (use \u03C0 = 3.14).`,
          hint: "Use C = 2 \xD7 3.14 \xD7 r.",
          kind: "number",
          answer: String(circ),
          tolerance: 0.15,
          unit: "cm",
          explanation: `C = 2 \xD7 3.14 \xD7 ${r} = ${circ} cm.`
        },
        {
          id: "geo2",
          prompt: `Find the area of a circle with radius ${r} in. (use \u03C0 = 3.14).`,
          hint: "Square the radius first, then multiply by 3.14.",
          kind: "number",
          answer: String(area),
          tolerance: 0.2,
          unit: "in\xB2",
          explanation: `A = 3.14 \xD7 ${r}\xB2 = 3.14 \xD7 ${r * r} = ${area} in\xB2.`
        },
        {
          id: "geo3",
          prompt: `Two angles are supplementary. One measures ${ang}\xB0. What is the measure of the other angle?`,
          hint: "Supplementary angles add up to 180\xB0.",
          kind: "number",
          answer: String(supp),
          unit: "\xB0",
          explanation: `180\xB0 \u2212 ${ang}\xB0 = ${supp}\xB0.`
        },
        {
          id: "geo4",
          prompt: `Two angles are complementary. If one is ${comp}\xB0, what is the other?`,
          hint: "Complementary angles add up to 90\xB0.",
          kind: "number",
          answer: String(90 - comp),
          unit: "\xB0",
          explanation: `90\xB0 \u2212 ${comp}\xB0 = ${90 - comp}\xB0.`
        }
      ];
    }
  },
  {
    id: "g7-probability",
    grade: 7,
    standard: "NY-7.SP.5\u20138",
    title: "Probability",
    shortDesc: "Simple and compound probability expressed as fractions, decimals, and percents.",
    formulaNote: "P(event) = Favorable Outcomes \xF7 Total Possible Outcomes",
    sampleSkill: "Likeness & Compound Events",
    generate: () => {
      const red = randInt(2, 5);
      const blue = randInt(3, 6);
      const green = randInt(1, 3);
      const total = red + blue + green;
      const g = gcd(red, total);
      const pRed = `${red / g}/${total / g}`;
      const trials = randInt(4, 10) * 20;
      const expectedHeads = trials / 2;
      const sides = 6;
      const favDie = 3;
      const dieAns = `${favDie}/${sides}` === "3/6" ? "1/2" : "1/2";
      const numComb = randInt(2, 4);
      const numPants = randInt(3, 5);
      return [
        {
          id: "pr1",
          prompt: `A bag has ${red} red, ${blue} blue, and ${green} green marbles. What is P(red) in simplest form?`,
          hint: `Total marbles = ${red} + ${blue} + ${green} = ${total}.`,
          kind: "choice",
          answer: pRed,
          choices: shuffleChoices(pRed, [
            `${red}/${blue + green}`,
            `${blue}/${total}`,
            `${green}/${total}`
          ]),
          explanation: `There are ${red} red marbles out of ${total}, giving ${red}/${total} = ${pRed}.`
        },
        {
          id: "pr2",
          prompt: `If you flip a fair coin ${trials} times, how many times would you expect it to land on heads?`,
          hint: "Multiply the number of flips by 1/2.",
          kind: "number",
          answer: String(expectedHeads),
          unit: "times",
          explanation: `${trials} \xD7 0.5 = ${expectedHeads} times.`
        },
        {
          id: "pr3",
          prompt: `A fair 6-sided number cube is rolled once. What is the probability of rolling an even number?`,
          hint: "The even faces are 2, 4, and 6.",
          kind: "choice",
          answer: dieAns,
          choices: shuffleChoices(dieAns, ["1/6", "1/3", "2/3"]),
          explanation: `3 of the 6 faces are even, so P(even) = 3/6 = 1/2.`
        },
        {
          id: "pr4",
          prompt: `You have ${numComb} shirts and ${numPants} pairs of pants. How many total outfits can you make?`,
          hint: "Use the counting principle: multiply the choices.",
          kind: "number",
          answer: String(numComb * numPants),
          unit: "outfits",
          explanation: `${numComb} \xD7 ${numPants} = ${numComb * numPants} possible outfits.`
        }
      ];
    }
  },
  // ======================== GRADE 8 ========================
  {
    id: "g8-exponents",
    grade: 8,
    standard: "NY-8.EE.1",
    title: "Exponents",
    shortDesc: "Apply laws of integer exponents including product, quotient, and power rules.",
    formulaNote: "a\u1D50 \xB7 a\u207F = a\u1D50\u207A\u207F   |   a\u1D50 / a\u207F = a\u1D50\u207B\u207F   |   a\u2070 = 1",
    sampleSkill: "Laws of Exponents",
    generate: () => {
      const m = randInt(2, 6);
      const n = randInt(2, 5);
      const q1 = m + n;
      const qTop = randInt(6, 11);
      const qBot = randInt(2, 5);
      const base = randInt(2, 4);
      const pOut = randInt(2, 3);
      return [
        {
          id: "e1",
          prompt: `Simplify using exponent rules: x^${m} \xB7 x^${n}`,
          hint: "When multiplying matching bases, add the exponents.",
          kind: "choice",
          answer: `x^${q1}`,
          choices: shuffleChoices(`x^${q1}`, [`x^${m * n}`, `x^${Math.abs(m - n)}`, `2x^${q1}`]),
          explanation: `x^${m} \xB7 x^${n} = x^(${m} + ${n}) = x^${q1}.`
        },
        {
          id: "e2",
          prompt: `Simplify: y^${qTop} \xF7 y^${qBot}`,
          hint: "When dividing matching bases, subtract the exponents.",
          kind: "choice",
          answer: `y^${qTop - qBot}`,
          choices: shuffleChoices(`y^${qTop - qBot}`, [
            `y^${qTop + qBot}`,
            `y^${qBot - qTop}`,
            `y^${Math.round(qTop / qBot)}`
          ]),
          explanation: `y^${qTop} \xF7 y^${qBot} = y^(${qTop} \u2212 ${qBot}) = y^${qTop - qBot}.`
        },
        {
          id: "e3",
          prompt: `Evaluate: (${base}\xB2)\u2070`,
          hint: "Any nonzero number raised to the power of 0 equals what?",
          kind: "number",
          answer: "1",
          explanation: `Any nonzero quantity to the zero power equals 1.`
        },
        {
          id: "e4",
          prompt: `Simplify: (k^${m})^${pOut}`,
          hint: "When raising a power to a power, multiply the exponents.",
          kind: "choice",
          answer: `k^${m * pOut}`,
          choices: shuffleChoices(`k^${m * pOut}`, [
            `k^${m + pOut}`,
            `k^${m * m}`,
            `${pOut}k^${m}`
          ]),
          explanation: `(k^${m})^${pOut} = k^(${m} \xD7 ${pOut}) = k^${m * pOut}.`
        }
      ];
    }
  },
  {
    id: "g8-linear-equations",
    grade: 8,
    standard: "NY-8.EE.7",
    title: "Linear Equations",
    shortDesc: "Solve linear equations with variables on both sides and determine solution counts.",
    formulaNote: "Move variable terms to one side and constants to the other",
    sampleSkill: "Variables on Both Sides",
    generate: () => {
      const x1 = randInt(2, 8);
      const a1 = randInt(4, 7);
      const c1 = randInt(2, a1 - 1);
      const b1 = randInt(2, 8);
      const d1 = (a1 - c1) * x1 + b1;
      const coeff = randInt(2, 5);
      const k1 = randInt(1, 5);
      const k2 = k1 + randInt(2, 6);
      const yInt = randInt(-6, 9);
      const slope = randInt(2, 6);
      const xVal = randInt(2, 6);
      return [
        {
          id: "le1",
          prompt: `Solve for x: ${a1}x + ${b1} = ${c1}x + ${d1}`,
          hint: `Subtract ${c1}x from both sides first.`,
          kind: "number",
          answer: String(x1),
          explanation: `${a1 - c1}x + ${b1} = ${d1} \u2192 ${a1 - c1}x = ${d1 - b1} \u2192 x = ${x1}.`
        },
        {
          id: "le2",
          prompt: `How many solutions does ${coeff}x + ${k1} = ${coeff}x + ${k2} have?`,
          hint: `Subtract ${coeff}x from both sides and check if the statement is true.`,
          kind: "choice",
          answer: "No solution",
          choices: shuffleChoices("No solution", [
            "One solution",
            "Infinitely many solutions",
            "Two solutions"
          ]),
          explanation: `Simplifying gives ${k1} = ${k2}, which is false, so there is no solution.`
        },
        {
          id: "le3",
          prompt: `What is the y-intercept of y = ${slope}x ${yInt >= 0 ? "+ " + yInt : "\u2212 " + Math.abs(yInt)}?`,
          hint: "In y = mx + b, b is the y-intercept.",
          kind: "number",
          answer: String(yInt),
          explanation: `Setting x = 0 gives y = ${yInt}.`
        },
        {
          id: "le4",
          prompt: `For the equation y = ${slope}x + ${k1}, find y when x = ${xVal}.`,
          hint: `Substitute ${xVal} for x.`,
          kind: "number",
          answer: String(slope * xVal + k1),
          explanation: `y = ${slope}(${xVal}) + ${k1} = ${slope * xVal + k1}.`
        }
      ];
    }
  },
  {
    id: "g8-slope",
    grade: 8,
    standard: "NY-8.EE.5\u20136",
    title: "Slope",
    shortDesc: "Calculate rate of change (rise over run) from pairs of points and equations.",
    formulaNote: "m = (y\u2082 \u2212 y\u2081) / (x\u2082 \u2212 x\u2081)   |   y = mx + b",
    sampleSkill: "Rise Over Run",
    generate: () => {
      const m = randInt(1, 5) * pick([1, -1]);
      const x1 = randInt(1, 4);
      const y1 = randInt(-3, 5);
      const dx = randInt(2, 5);
      const x2 = x1 + dx;
      const y2 = y1 + m * dx;
      const eqM = randInt(-6, 7) || 3;
      const eqB = randInt(-5, 9);
      const rise = randInt(2, 8);
      const run = pick([2, 4]);
      const g = gcd(rise, run);
      const sAns = run / g === 1 ? `${rise / g}` : `${rise / g}/${run / g}`;
      return [
        {
          id: "sl1",
          prompt: `Find the slope of the line passing through (${x1}, ${y1}) and (${x2}, ${y2}).`,
          hint: "Use m = (y\u2082 \u2212 y\u2081) \xF7 (x\u2082 \u2212 x\u2081).",
          kind: "number",
          answer: String(m),
          explanation: `m = (${y2} \u2212 (${y1})) \xF7 (${x2} \u2212 ${x1}) = ${y2 - y1} \xF7 ${dx} = ${m}.`
        },
        {
          id: "sl2",
          prompt: `What is the slope of the line y = ${eqM}x ${eqB >= 0 ? "+ " + eqB : "\u2212 " + Math.abs(eqB)}?`,
          hint: "The slope is the coefficient m in y = mx + b.",
          kind: "number",
          answer: String(eqM),
          explanation: `Comparing to y = mx + b, the slope is m = ${eqM}.`
        },
        {
          id: "sl3",
          prompt: `A ramp rises ${rise} feet over a horizontal run of ${run} feet. What is its slope in simplest form?`,
          hint: "Slope = rise \xF7 run.",
          kind: "choice",
          answer: sAns,
          choices: shuffleChoices(sAns, [
            `${run}/${rise}`,
            `${rise * run}`,
            `${rise - run}`
          ]),
          explanation: `rise/run = ${rise}/${run} = ${sAns}.`
        },
        {
          id: "sl4",
          prompt: `What is the slope of a horizontal line such as y = ${randInt(2, 9)}?`,
          hint: "A horizontal line has zero vertical change (rise = 0).",
          kind: "number",
          answer: "0",
          explanation: `Because the y-value never changes, rise = 0, so the slope is 0.`
        }
      ];
    }
  },
  {
    id: "g8-functions",
    grade: 8,
    standard: "NY-8.F.1\u20133",
    title: "Functions",
    shortDesc: "Identify functions, evaluate function rules, and distinguish linear vs nonlinear.",
    formulaNote: "Each input x maps to exactly ONE output y",
    sampleSkill: "Inputs, Outputs & Linearity",
    generate: () => {
      const m = randInt(2, 6);
      const b = randInt(1, 8);
      const xIn = randInt(2, 7);
      const xDup = randInt(1, 5);
      const notFunc = `{(${xDup}, 2), (${xDup}, 7), (8, 3)}`;
      const sq = randInt(2, 5);
      return [
        {
          id: "fn1",
          prompt: `If f(x) = ${m}x + ${b}, what is f(${xIn})?`,
          hint: `Substitute x = ${xIn} into the rule.`,
          kind: "number",
          answer: String(m * xIn + b),
          explanation: `f(${xIn}) = ${m}(${xIn}) + ${b} = ${m * xIn + b}.`
        },
        {
          id: "fn2",
          prompt: `Which set of ordered pairs is NOT a function?`,
          hint: "Look for an input (x-value) paired with two different outputs.",
          kind: "choice",
          answer: notFunc,
          choices: shuffleChoices(notFunc, [
            "{(1, 4), (2, 4), (3, 4)}",
            "{(0, 1), (1, 2), (2, 3)}",
            "{(2, 5), (4, 9), (6, 13)}"
          ]),
          explanation: `In ${notFunc}, input ${xDup} maps to both 2 and 7, violating the function rule.`
        },
        {
          id: "fn3",
          prompt: `Which equation represents a nonlinear function?`,
          hint: "Linear functions have the form y = mx + b with x to the first power.",
          kind: "choice",
          answer: `y = x\xB2 + ${sq}`,
          choices: shuffleChoices(`y = x\xB2 + ${sq}`, [
            `y = ${m}x \u2212 ${b}`,
            `y = 0.5x + ${sq}`,
            `y = \u2212${m}x`
          ]),
          explanation: `Because x is squared (x\xB2), y = x\xB2 + ${sq} curves and is nonlinear.`
        },
        {
          id: "fn4",
          prompt: `A function outputs 3x \u2212 2. What input x gives an output of ${3 * xIn - 2}?`,
          hint: `Solve 3x \u2212 2 = ${3 * xIn - 2}.`,
          kind: "number",
          answer: String(xIn),
          explanation: `3x = ${3 * xIn}, so x = ${xIn}.`
        }
      ];
    }
  },
  {
    id: "g8-pythagorean",
    grade: 8,
    standard: "NY-8.G.7",
    title: "Pythagorean Theorem",
    shortDesc: "Find missing hypotenuse or leg lengths in right triangles.",
    formulaNote: "a\xB2 + b\xB2 = c\xB2   (c is the hypotenuse opposite the right angle)",
    sampleSkill: "Right Triangle Triples",
    generate: () => {
      const triple = pick([
        [3, 4, 5],
        [5, 12, 13],
        [6, 8, 10],
        [8, 15, 17],
        [9, 12, 15]
      ]);
      const [a, b, c] = triple;
      const scale = randInt(1, 2);
      const A = a * scale;
      const B = b * scale;
      const C = c * scale;
      const nonRight = `${a}, ${a + 1}, ${a + 3}`;
      return [
        {
          id: "py1",
          prompt: `A right triangle has legs ${A} cm and ${B} cm. Find the length of the hypotenuse c.`,
          hint: `Calculate \u221A(${A}\xB2 + ${B}\xB2).`,
          kind: "number",
          answer: String(C),
          unit: "cm",
          explanation: `${A}\xB2 + ${B}\xB2 = ${A * A} + ${B * B} = ${C * C}. Taking the square root gives c = ${C} cm.`
        },
        {
          id: "py2",
          prompt: `A right triangle has one leg of ${a} ft and a hypotenuse of ${c} ft. Find the other leg.`,
          hint: `Use b\xB2 = c\xB2 \u2212 a\xB2.`,
          kind: "number",
          answer: String(b),
          unit: "ft",
          explanation: `b\xB2 = ${c}\xB2 \u2212 ${a}\xB2 = ${c * c - a * a}, so b = ${b} ft.`
        },
        {
          id: "py3",
          prompt: `Which set of side lengths forms a right triangle?`,
          hint: "Check where a\xB2 + b\xB2 equals c\xB2.",
          kind: "choice",
          answer: `${a}, ${b}, ${c}`,
          choices: shuffleChoices(`${a}, ${b}, ${c}`, [nonRight, "2, 3, 4", "4, 5, 7"]),
          explanation: `${a}\xB2 + ${b}\xB2 = ${a * a + b * b} = ${c}\xB2, so (${a}, ${b}, ${c}) is a right triangle.`
        },
        {
          id: "py4",
          prompt: `What is the distance between points (0, 0) and (${a}, ${b}) on the coordinate plane?`,
          hint: "Form a right triangle with legs equal to the horizontal and vertical distances.",
          kind: "number",
          answer: String(c),
          unit: "units",
          explanation: `d = \u221A(${a}\xB2 + ${b}\xB2) = \u221A${c * c} = ${c} units.`
        }
      ];
    }
  },
  {
    id: "g8-transformations",
    grade: 8,
    standard: "NY-8.G.1\u20134",
    title: "Transformations",
    shortDesc: "Translations, reflections, rotations, and dilations on the coordinate plane.",
    formulaNote: "Translation: (x + a, y + b)   |   Reflect over x-axis: (x, \u2212y)",
    sampleSkill: "Coordinate Mapping",
    generate: () => {
      const x = randInt(2, 7);
      const y = randInt(2, 6);
      const dx = randInt(2, 5);
      const dy = randInt(1, 4);
      const sf = randInt(2, 4);
      return [
        {
          id: "tr1",
          prompt: `Translate the point (${x}, ${y}) right ${dx} units and down ${dy} units. What are the new coordinates?`,
          hint: "Add to x for right, subtract from y for down.",
          kind: "choice",
          answer: `(${x + dx}, ${y - dy})`,
          choices: shuffleChoices(`(${x + dx}, ${y - dy})`, [
            `(${x - dx}, ${y + dy})`,
            `(${x + dx}, ${y + dy})`,
            `(${x - dy}, ${y + dx})`
          ]),
          explanation: `(${x} + ${dx}, ${y} \u2212 ${dy}) = (${x + dx}, ${y - dy}).`
        },
        {
          id: "tr2",
          prompt: `Reflect (${x}, ${y}) across the x-axis. What are the image coordinates?`,
          hint: "Keep x the same and negate y.",
          kind: "choice",
          answer: `(${x}, ${-y})`,
          choices: shuffleChoices(`(${x}, ${-y})`, [
            `(${-x}, ${y})`,
            `(${-x}, ${-y})`,
            `(${y}, ${x})`
          ]),
          explanation: `Reflecting across the x-axis maps (x, y) \u2192 (x, \u2212y), giving (${x}, ${-y}).`
        },
        {
          id: "tr3",
          prompt: `Dilate (${x}, ${y}) by scale factor k = ${sf} centered at the origin. What is the new x-coordinate?`,
          hint: `Multiply both coordinates by ${sf}.`,
          kind: "number",
          answer: String(x * sf),
          explanation: `${x} \xD7 ${sf} = ${x * sf}.`
        },
        {
          id: "tr4",
          prompt: `Rotate (${x}, ${y}) by 180\xB0 around the origin. What are the new coordinates?`,
          hint: "A 180\xB0 rotation negates both x and y.",
          kind: "choice",
          answer: `(${-x}, ${-y})`,
          choices: shuffleChoices(`(${-x}, ${-y})`, [
            `(${-y}, ${x})`,
            `(${x}, ${-y})`,
            `(${y}, ${-x})`
          ]),
          explanation: `A 180\xB0 rotation maps (x, y) \u2192 (\u2212x, \u2212y), giving (${-x}, ${-y}).`
        }
      ];
    }
  }
];
export const SAMPLER_ITEMS = [
  { id: "overview", label: "Cool Down Hub", grade: "Grades 6\u20138" },
  { id: "ratios", label: "Ratio Table Builder", grade: "Grade 6" },
  { id: "fractions", label: "Fraction Division Model", grade: "Grade 6" },
  { id: "numberline", label: "Integer Number Line", grade: "Grade 6\u20137" },
  { id: "percents", label: "Percent Strip Lab", grade: "Grade 7" },
  { id: "balance", label: "Equation Balance Scale", grade: "Grade 7" },
  { id: "slope", label: "Slope & Line Plotter", grade: "Grade 8" },
  { id: "exponents", label: "Exponent Growth Chart", grade: "Grade 8" },
  { id: "pythagorean", label: "Pythagorean Checker", grade: "Grade 8" },
  { id: "transform", label: "Transformations Grid", grade: "Grade 8" },
  { id: "spinner", label: "Probability Spinner", grade: "Grade 7" }
];
