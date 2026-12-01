/* Business Skill Tree: quiz banks.
   Every question is written fresh (nothing copied from a book); "Read more" links point to a free chapter
   where you can check the idea. Number questions are worked out here, with new numbers on each try.
   A question: {k: 'idea' | 'num' | 'case', l: 1 Basic | 2 Core | 3 Harder, r: read-more key, g: () => ({q, o, why, f})}.
   o comes from opts(right, wrong, spare): the right answer plus three wrong ones taken from common mistakes. */
(function(){
const pick = a => a[Math.floor(Math.random()*a.length)];
const r2 = v => Math.round(v*100)/100, r1 = v => Math.round(v*10)/10;
const $ = v => { const x = r2(Math.abs(v)), s = Number.isInteger(x) ? x.toLocaleString('en-US') : x.toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2}); return (v < 0 ? '−$' : '$') + s; };
const n = v => Math.round(v).toLocaleString('en-US');
const pc = v => r1(v) + '%';
const x = v => String(r2(v));
function opts(right, wrong, spare){
  const seen = new Set([right]), w = [];
  for (const t of wrong.concat(spare || [])){ if (w.length < 3 && !seen.has(t)){ seen.add(t); w.push(t); } }
  const all = [right].concat(w).map((t, i) => ({t, ok:i === 0}));
  for (let i = all.length - 1; i > 0; i--){ const j = Math.floor(Math.random()*(i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  return all;
}

const OS = 'https://openstax.org/books/principles-managerial-accounting/pages/';
const FIN = 'https://openstax.org/books/principles-finance-2e/pages/';
const MS = 'https://support.microsoft.com/en-us/';
const FA = 'https://openstax.org/books/principles-financial-accounting/pages/';
const READ = {
  xl:{t:'Microsoft Excel help', u:MS + 'excel'},
  ref:{t:'Microsoft: relative, absolute and mixed references', u:MS + 'excel/switch-between-relative-absolute-and-mixed-references'},
  cellref:{t:'Microsoft: create or change a cell reference', u:MS + 'office/create-or-change-a-cell-reference-c7b8b95d-c594-4488-947e-c835903cebaa'},
  tips:{t:'Microsoft: formula tips and tricks', u:MS + 'office/formula-tips-and-tricks-2b93588a-e7fc-4ca5-b496-35e4141c68bd'},
  cm:{t:'OpenStax Managerial Accounting 3.1: contribution margin', u:OS + '3-1-explain-contribution-margin-and-calculate-contribution-margin-per-unit-contribution-margin-ratio-and-total-contribution-margin'},
  be:{t:'OpenStax Managerial Accounting 3.2: break-even point', u:OS + '3-2-calculate-a-break-even-point-in-units-and-dollars'},
  sens:{t:'OpenStax Managerial Accounting 3.4: break-even when things change', u:OS + '3-4-perform-break-even-sensitivity-analysis-for-a-multi-product-environment-under-changing-business-situations'},
  mos:{t:'OpenStax Managerial Accounting, chapter 3 summary: margin of safety, operating leverage', u:OS + '3-summary'},
  saas:{t:'David Skok, SaaS Metrics 2.0', u:'https://www.forentrepreneurs.com/saas-metrics-2/'},
  bud1:{t:'OpenStax Managerial Accounting 7.1: why managers use budgets', u:OS + '7-1-describe-how-and-why-managers-use-budgets'},
  bud3:{t:'OpenStax Managerial Accounting 7.3: financial budgets and the cash budget', u:OS + '7-3-prepare-financial-budgets'},
  buds:{t:'OpenStax Managerial Accounting, chapter 7 summary: budgets', u:OS + '7-summary'},
  stm:{t:'OpenStax Introduction to Business 14.7: analysing financial statements', u:'https://openstax.org/books/introduction-business-2e/pages/14-7-analyzing-financial-statements'},
  fsa:{t:'OpenStax Managerial Accounting, appendix A: financial statement analysis', u:OS + 'a-financial-statement-analysis'},
  ratios:{t:'OpenStax Principles of Finance 6.1: ratios', u:FIN + '6-1-ratios-condensing-information-into-smaller-pieces'},
  liq:{t:'OpenStax Principles of Finance 6.3: liquidity ratios', u:FIN + '6-3-liquidity-ratios'},
  sol:{t:'OpenStax Principles of Finance 6.4: solvency ratios', u:FIN + '6-4-solvency-ratios'},
  fin6:{t:'OpenStax Principles of Finance, chapter 6 summary: efficiency and profitability', u:FIN + '6-summary'},
  acc:{t:'OpenStax Financial Accounting 4.1: accrual accounting', u:FA + '4-1-explain-the-concepts-and-guidelines-affecting-adjusting-entries'},
  adj:{t:'OpenStax Financial Accounting 4.2: adjusting entries', u:FA + '4-2-discuss-the-adjustment-process-and-illustrate-common-types-of-adjusting-entries'},
  accs:{t:'OpenStax Financial Accounting, chapter 4 summary', u:FA + '4-summary'},
  cb:{t:'OpenStax Managerial Accounting 2.2: cost behaviour', u:OS + '2-2-identify-and-apply-basic-cost-behavior-patterns'},
  cbs:{t:'OpenStax Managerial Accounting, chapter 2 summary: types of cost', u:OS + '2-summary'},
  rel:{t:'OpenStax Managerial Accounting 10.1: relevant information for decisions', u:OS + '10-1-identify-relevant-information-for-decision-making'},
  so:{t:'OpenStax Managerial Accounting 10.2: special orders', u:OS + '10-2-evaluate-and-determine-whether-to-accept-or-reject-a-special-order'},
  mob:{t:'OpenStax Managerial Accounting 10.3: make or buy', u:OS + '10-3-evaluate-and-determine-whether-to-make-or-buy-a-component'},
  tvm:{t:'OpenStax Managerial Accounting 11.3: time value of money', u:OS + '11-3-explain-the-time-value-of-money-and-calculate-present-and-future-values-of-lump-sums-and-annuities'},
  cap:{t:'OpenStax Managerial Accounting 11.5: payback and other methods', u:OS + '11-5-compare-and-contrast-non-time-value-based-methods-and-time-value-based-methods-in-capital-investment-decisions'},
  npv:{t:'OpenStax Principles of Finance 16.2: net present value', u:FIN + '16-2-net-present-value-npv-method'},
  irr:{t:'OpenStax Principles of Finance 16.3: internal rate of return', u:FIN + '16-3-internal-rate-of-return-irr-method'},
  caps:{t:'OpenStax Principles of Finance, chapter 16 summary: capital budgeting', u:FIN + '16-summary'},
  sdef:{t:'David Skok, SaaS Metrics 2.0: detailed definitions', u:'https://www.forentrepreneurs.com/saas-metrics-2-definitions-2/'},
  churn:{t:'David Skok, Unlocking the path to negative churn', u:'https://www.forentrepreneurs.com/why-churn-is-critical-in-saas/'},
  sltv:{t:'David Skok, What’s your true customer lifetime value?', u:'https://www.forentrepreneurs.com/ltv/'},
  trough:{t:'David Skok, SaaS economics part 1: the cash flow trough', u:'https://www.forentrepreneurs.com/saas-economics-1/'}
};

const BANK = {};

/* Spreadsheets for Business */
BANK.excel = [
 {k:'idea', l:1, r:'ref', g:() => ({q:'In =B2*$C$1, what do the $ signs do?', o:opts('Keep C1 fixed when you copy the formula', ['Show the result in dollars', 'Make C1 negative', 'Round the result to cents']), why:'The $ locks the column and the row, so copying never moves that reference.', f:'$C$1 = absolute reference'})},
 {k:'num', l:1, r:'xl', g:() => { const v = [0, 0, 0, 0].map(() => pick([5, 8, 12, 15, 20, 25, 30, 40, 50])), s = v[0] + v[1] + v[2] + v[3];
   return {q:`A1:A4 hold ${v.join(', ')}. What does =SUM(A1:A4) return?`, o:opts(n(s), [n(s - v[3]), n(Math.max(...v)), '4'], [n(s + 10), n(s - 10)]), why:`${v.join(' + ')} = ${n(s)}. A1:A4 means A1 to A4, all four cells.`}; }},
 {k:'num', l:1, r:'xl', g:() => { const v = [0, 0, 0, 0, 0].map(() => pick([10, 20, 30, 40, 50, 60, 70, 80, 90])), s = v.reduce((a, b) => a + b, 0), av = s/5;
   return {q:`B1:B5 hold ${v.join(', ')}. What does =AVERAGE(B1:B5) return?`, o:opts(x(av), [n(s), n(Math.max(...v)), x((s - v[4])/4)], [x(av + 10), x(av - 10)]), why:`${n(s)} ÷ 5 cells = ${x(av)}.`, f:'AVERAGE = SUM ÷ how many numbers'}; }},
 {k:'idea', l:1, r:'cellref', g:() => ({q:'C2 holds =A2*B2. You copy it into C3. What does C3 hold?', o:opts('=A3*B3', ['=A2*B2', '=A3*B2', 'An error']), why:'References without $ move with the copy: one row down gives A3 and B3.'})},
 {k:'num', l:2, r:'xl', g:() => { const v = pick([80, 99, 100, 120]), yes = v >= 100;
   return {q:`B2 holds ${v}. What does =IF(B2>=100,"Bonus","No bonus") show?`, o:opts(yes ? 'Bonus' : 'No bonus', [yes ? 'No bonus' : 'Bonus', 'TRUE', 'FALSE']), why:`${v} ${yes ? 'is' : 'is not'} 100 or more. >= includes 100 itself.`, f:'=IF(test, value if true, value if false)'}; }},
 {k:'idea', l:2, r:'xl', g:() => ({q:'Which function finds a product’s price in a table from its product code?', o:opts('XLOOKUP (or the older VLOOKUP)', ['SUMIF', 'COUNTIF', 'ROUND']), why:'A lookup searches one column for the code and returns the matching value from another column.'})},
 {k:'num', l:2, r:'xl', g:() => { const R = ['North', 'South', 'North', 'East', 'North'], v = R.map(() => pick([100, 150, 200, 250, 300, 400, 500])), tot = v.reduce((a, b) => a + b, 0), no = v[0] + v[2] + v[4];
   return {q:`A2:A6 hold ${R.join(', ')}. B2:B6 hold ${v.join(', ')}. What does =SUMIF(A2:A6,"North",B2:B6) return?`, o:opts(n(no), [n(tot), '3', n(tot - no)], [n(no + 100)]), why:`It adds B only where A says North: ${v[0]} + ${v[2]} + ${v[4]} = ${n(no)}.`, f:'=SUMIF(where to look, what to match, what to add)'}; }},
 {k:'num', l:2, r:'xl', g:() => { const v = [0, 0, 0, 0, 0, 0].map(() => pick([20, 35, 45, 50, 60, 75, 90])), c = v.filter(t => t >= 50).length;
   return {q:`C1:C6 hold ${v.join(', ')}. What does =COUNTIF(C1:C6,">=50") return?`, o:opts(String(c), [String(v.filter(t => t > 50).length), String(6 - c), n(v.filter(t => t >= 50).reduce((a, b) => a + b, 0))], [String(c + 1), String(Math.max(0, c - 1)), String(c + 2)]), why:`It counts the cells that are 50 or more: ${c} of them. COUNTIF counts; it doesn’t add.`}; }},
 {k:'idea', l:2, r:'tips', g:() => ({q:'Your forecast grows sales 5% a month. Where should the 5% go?', o:opts('In one labelled input cell that the formulas refer to', ['Typed into every formula', 'In a cell comment', 'In the chart title']), why:'Change it once and the whole forecast updates. Nothing stays hidden inside formulas.'})},
 {k:'num', l:2, r:'xl', g:() => { const X = pick([2000, 2500, 4000, 5000]), g = pick([10, 20, 25, 40]), Y = X*(1 + g/100);
   return {q:`Sales went from ${$(X)} to ${$(Y)}. What is the growth as a %?`, o:opts(pc(g), [pc((Y - X)/Y*100), pc(Y/X*100), $(Y - X)]), why:`(${$(Y)} − ${$(X)}) ÷ ${$(X)} = ${pc(g)}. Divide by the old number.`, f:'Growth = (new − old) ÷ old'}; }},
 {k:'num', l:3, r:'ref', g:() => { const S = pick([1000, 2000, 5000]), g = pick([5, 10, 20]), k = 1 + g/100, m4 = Math.round(S*k**3);
   return {q:`Sales are ${$(S)} in month 1 and grow ${g}% a month (=B1*(1+$C$1), copied across). Month 4 sales?`, o:opts($(m4), [$(Math.round(S*(1 + 3*g/100))), $(Math.round(S*k**4)), $(Math.round(S*k**2))]), why:`${$(S)} × ${x(k)} × ${x(k)} × ${x(k)} = ${$(m4)}. Growth compounds; it isn’t ${g}% × 3.`, f:'Month n = month 1 × (1 + growth)^(n − 1)'}; }},
 {k:'idea', l:1, r:'xl', g:() => ({q:'A cell shows #DIV/0!. What happened?', o:opts('A formula divides by zero or by an empty cell', ['The column is too narrow', 'A function name is misspelled', 'A lookup found no match']), why:'#DIV/0! means division by zero. #### is a narrow column, #NAME? a misspelled name, #N/A a missing match.'})},
 {k:'idea', l:2, r:'xl', g:() => ({q:'What does =PMT(rate, periods, loan) work out?', o:opts('The regular payment on a loan', ['The total interest you will pay', 'The loan’s interest rate', 'How many payments are left']), why:'PMT gives the payment per period that pays off the loan, interest included.', f:'=PMT(rate per period, number of payments, loan amount)'})},
 {k:'idea', l:3, r:'ref', g:() => ({q:'D5 holds =$A5*B$1. You copy it one cell right and one cell down, into E6. What does E6 hold?', o:opts('=$A6*C$1', ['=$A5*B$1', '=$B6*C$2', '=$A6*C$2']), why:'$A keeps column A and $1 keeps row 1. Everything else moves one right and one down.', f:'$A5 locks the column · B$1 locks the row'})},
 {k:'case', l:3, r:'tips', g:() => ({q:'You added a new month at the bottom of your budget sheet, and the year’s total didn’t change. Most likely cause?', o:opts('The SUM range doesn’t include the new row', ['Excel only adds up to 12 rows', 'The new numbers are formatted as money', 'Autosave is turned off']), why:'Rows added below a SUM range sit outside it. Insert rows inside the range, or use a Table so totals grow.'})}
];

/* Unit Economics & Break-even */
BANK.unitecon = [
 {k:'idea', l:1, r:'cm', g:() => ({q:'Which of these is a variable cost for a café?', o:opts('Coffee beans for each cup', ['Monthly rent', 'The manager’s salary', 'Shop insurance']), why:'It rises with every cup sold. The others stay the same each month.'})},
 {k:'idea', l:1, r:'cm', g:() => ({q:'Contribution margin per unit is…', o:opts('Price minus variable cost per unit', ['Price minus all costs per unit', 'Revenue minus fixed costs', 'Profit divided by units sold']), why:'It is what each sale adds toward fixed costs, then profit.', f:'CM per unit = price − variable cost per unit'})},
 {k:'num', l:1, r:'cm', g:() => { const p = pick([4, 4.5, 5, 5.5]), v = pick([1.2, 1.5, 1.8]), R = pick([2400, 3000, 3600]), c = r2(p - v);
   return {q:`A latte sells for ${$(p)}. Milk, beans and the cup cost ${$(v)}. Rent is ${$(R)} a month. Contribution margin per latte?`, o:opts($(c), ['Can’t tell without monthly sales', $(p), $(v)]), why:`${$(p)} − ${$(v)} = ${$(c)}. Rent is fixed, so it doesn’t change the margin per cup.`, f:'CM per unit = price − variable cost per unit'}; }},
 {k:'num', l:2, r:'cm', g:() => { const P = pick([20, 25, 40, 50]), f = pick([0.2, 0.25, 0.4]), v = P*f;
   return {q:`A workshop seat sells for ${$(P)} and costs ${$(v)} to deliver. Contribution margin ratio?`, o:opts(pc((1 - f)*100), [pc(f*100), pc((1 - f)/f*100), $(P - v)]), why:`(${$(P)} − ${$(v)}) ÷ ${$(P)} = ${pc((1 - f)*100)}. Divide by the price, not by the cost.`, f:'CM ratio = (price − variable cost) ÷ price'}; }},
 {k:'num', l:2, r:'be', g:() => { const cm = pick([4, 5, 6, 8]), v = pick([3, 4, 5]), N = pick([200, 250, 300, 350, 400, 450, 500, 600]), F = cm*N, p = v + cm;
   return {q:`Fixed costs are ${$(F)} a month. You sell at ${$(p)}, and each unit costs ${$(v)} to make. How many units a month to break even?`, o:opts(n(N), [n(Math.ceil(F/p)), n(Math.ceil(F/v)), n(Math.round(N*1.2/10)*10)], [n(N + 50), n(N - 50)]), why:`${$(F)} ÷ (${$(p)} − ${$(v)}) = ${n(N)} units.`, f:'Break-even units = fixed costs ÷ CM per unit'}; }},
 {k:'num', l:2, r:'be', g:() => { const F = pick([6000, 9000, 12000]), cr = pick([0.4, 0.6, 0.75, 0.8]);
   return {q:`Fixed costs are ${$(F)} a month and your contribution margin ratio is ${pc(cr*100)}. Break-even sales in dollars?`, o:opts($(F/cr), [$(F*cr), $(F/(1 - cr)), $(F*(1 + cr))]), why:`${$(F)} ÷ ${pc(cr*100)} = ${$(F/cr)} of sales a month.`, f:'Break-even sales = fixed costs ÷ CM ratio'}; }},
 {k:'num', l:2, r:'be', g:() => { const cm = pick([4, 5, 8, 10]), a = pick([300, 400, 500, 600]), b = pick([100, 150, 200, 250].filter(t => t < a)), F = cm*a, T = cm*b;
   return {q:`Fixed costs are ${$(F)} a month and each sale adds ${$(cm)} of contribution. How many sales a month for a ${$(T)} profit?`, o:opts(n(a + b), [n(a), n(b), n(a - b)], [n(a + 2*b), n(Math.round((a + b)*1.25/10)*10)]), why:`(${$(F)} + ${$(T)}) ÷ ${$(cm)} = ${n(a + b)}. Treat the profit you want like one more fixed cost.`, f:'Units = (fixed costs + target profit) ÷ CM per unit'}; }},
 {k:'num', l:2, r:'mos', g:() => { const S = pick([40000, 50000, 60000, 80000]), m = pick([10, 15, 20, 25, 30]), B = S*(1 - m/100);
   return {q:`Sales are ${$(S)} a month and break-even is ${$(B)}. Margin of safety as a % of sales?`, o:opts(pc(m), [pc((S - B)/B*100), pc(B/S*100), pc(S/B*100)]), why:`(${$(S)} − ${$(B)}) ÷ ${$(S)} = ${pc(m)}. Sales can fall this far before you make a loss.`, f:'Margin of safety = (sales − break-even sales) ÷ sales'}; }},
 {k:'idea', l:1, r:'sens', g:() => ({q:'Your rent goes up. Price and cost per unit stay the same. What happens to your break-even point?', o:opts('It goes up', ['It goes down', 'It stays the same', 'It depends on how much you sell']), why:'Each sale still adds the same amount, so you need more sales to cover the bigger fixed costs.'})},
 {k:'case', l:3, r:'sens', g:() => { const v = pick([4, 5, 6]), c0 = pick([4, 5]), N0 = pick([800, 1000, 1200]), F = c0*N0, p0 = v + c0, p1 = p0 + 2, c1 = c0 + 2, ans = Math.ceil(F/c1);
   return {q:`You sell at ${$(p0)}. Each unit costs ${$(v)} and fixed costs are ${$(F)} a month, so you break even at ${n(N0)} units. You raise the price to ${$(p1)}. New break-even?`, o:opts(n(ans), [n(Math.floor(F/c1)), n(Math.ceil(F/p1)), n(N0), n(Math.round(N0*p0/p1))], [n(ans + 50), n(ans - 50)]), why:`Each sale now adds ${$(c1)}, not ${$(c0)}: ${$(F)} ÷ ${$(c1)} = ${n(ans)}. Round up, since you can’t sell part of a unit. Check you won’t lose that many customers.`, f:'Break-even units = fixed costs ÷ new CM per unit'}; }},
 {k:'idea', l:2, r:'mos', g:() => ({q:'Two cafés have the same sales and profit. Café A owns its machines (high fixed costs, low cost per cup). Café B rents them per cup (low fixed costs, high cost per cup). If sales fall 20%…', o:opts('Café A’s profit falls more', ['Café B’s profit falls more', 'Both fall by the same amount', 'Neither changes']), why:'High fixed costs mean high operating leverage: profit swings further when sales move, up or down.'})},
 {k:'num', l:3, r:'saas', g:() => { const m = pick([20, 30, 40, 50]), gm = pick([0.6, 0.8]), L = pick([20, 25, 40]), ch = 100/L, ltv = m*gm*L;
   return {q:`A customer pays ${$(m)} a month at a ${pc(gm*100)} gross margin. ${pc(ch)} of customers cancel each month. Lifetime value (LTV) per customer?`, o:opts($(ltv), [$(m*L), $(m*gm*12), $(m*gm)]), why:`${$(m)} × ${pc(gm*100)} ÷ ${pc(ch)} = ${$(ltv)}. A ${pc(ch)} monthly churn means customers stay about ${L} months.`, f:'LTV = monthly price × gross margin ÷ monthly churn'}; }},
 {k:'num', l:3, r:'saas', g:() => { const pr = pick([25, 30, 40, 50]), mm = pr*0.8, k = pick([6, 8, 10, 18, 20]), cac = mm*k;
   return {q:`It costs ${$(cac)} to win a customer (CAC). Each pays ${$(pr)} a month at an 80% gross margin. Months to earn the CAC back?`, o:opts(k + ' months', [r2(k*0.8) + ' months', r2(k/0.8) + ' months', '12 months']), why:`${$(cac)} ÷ (${$(pr)} × 80%) = ${k} months. Use the margin, not the revenue.`, f:'CAC payback = CAC ÷ monthly gross margin per customer'}; }},
 {k:'case', l:3, r:'saas', g:() => { const [L, C] = pick([[300, 250], [480, 400], [600, 450]]);
   return {q:`Your LTV is ${$(L)} and your CAC is ${$(C)}. What should you do next?`, o:opts('Improve the ratio first: cut CAC or raise LTV', ['Spend more on ads, since every customer is profitable', 'Stop selling until it improves', 'Nothing: any LTV above CAC is healthy']), why:`LTV ÷ CAC = ${r2(L/C)}. That leaves little to pay for everything else. A common target is about 3.`, f:'LTV : CAC, aim for about 3 : 1'}; }},
 {k:'case', l:3, r:'sens', g:() => { const c = pick([3, 3.5, 4]), W = pick([2400, 2700, 3000, 3600]), d = W/c/30, ans = Math.ceil(d - 1e-9);
   return {q:`Each cup adds ${$(c)} of contribution. You hire a second barista for ${$(W)} a month. How many more cups a day (30 days) to cover the cost?`, o:opts(n(ans), [n(Math.floor(d)), n(Math.ceil(W/c)), n(Math.ceil(W/30))], [n(ans + 5), n(ans + 10)]), why:`${$(W)} ÷ ${$(c)} ÷ 30 days = ${r2(d)}, so ${n(ans)} more cups a day.`, f:'Extra units = new fixed cost ÷ CM per unit'}; }}
];

/* Budgeting & Forecasting */
BANK.budget = [
 {k:'idea', l:1, r:'bud1', g:() => ({q:'A budget is…', o:opts('A plan for income and spending over a coming period', ['A record of last year’s spending', 'Your bank balance today', 'The tax you owe']), why:'It sets targets ahead of time, so you can compare them with what really happens.'})},
 {k:'idea', l:1, r:'bud1', g:() => ({q:'Why compare your budget with actual results every month?', o:opts('To spot problems early and fix them', ['The tax office requires it', 'To change the budget to match what happened', 'It only matters at the end of the year']), why:'A gap found in month 2 can still be fixed. One found in month 12 can’t.'})},
 {k:'num', l:1, r:'bud3', g:() => { const O = pick([5000, 8000, 12000]), I = pick([20000, 25000, 30000]), P = pick([22000, 28000, 33000]), c = O + I - P;
   return {q:`You start the month with ${$(O)} in cash. ${$(I)} comes in and ${$(P)} goes out. Cash at the end of the month?`, o:opts($(c), [$(O + I), $(I - P), $(O - I + P)]), why:`${$(O)} + ${$(I)} − ${$(P)} = ${$(c)}.${c < 0 ? ' Below zero: you need a loan or must cut spending first.' : ''}`, f:'Closing cash = opening cash + cash in − cash out'}; }},
 {k:'num', l:1, r:'buds', g:() => { const B = pick([4000, 5000, 6000]), ov = pick([300, 600, 900]), A = B + ov;
   return {q:`You budgeted ${$(B)} for marketing and spent ${$(A)}. The variance is…`, o:opts($(ov) + ' unfavourable', [$(ov) + ' favourable', $(A) + ' unfavourable', pc(ov/A*100) + ' favourable']), why:`${$(A)} − ${$(B)} = ${$(ov)} over plan. Spending more than planned lowers profit, so it’s unfavourable.`, f:'Variance = actual − budget'}; }},
 {k:'num', l:2, r:'buds', g:() => { const B = pick([40000, 50000, 60000]), d = pick([2000, 3000, 5000]), A = B + d;
   return {q:`Budgeted sales were ${$(B)}. Actual sales were ${$(A)}. The sales variance is…`, o:opts($(d) + ' favourable', [$(d) + ' unfavourable', $(A) + ' favourable', 'None: sales can’t be budgeted']), why:`Sales came in ${$(d)} above plan. More sales than planned raise profit, so it’s favourable.`, f:'Variance = actual − budget'}; }},
 {k:'num', l:2, r:'bud3', g:() => { const X = pick([8000, 10000, 12000]), R = pick([2000, 4000, 6000]), net = X - R, m = pick([6, 8, 10, 12]), C = net*m;
   return {q:`You have ${$(C)} in the bank. You spend ${$(X)} a month and earn ${$(R)} a month. How many months of runway?`, o:opts(m + ' months', [r1(C/X) + ' months', r1(C/R) + ' months', r1(C/(X + R)) + ' months'], [(m + 2) + ' months', (m - 2) + ' months']), why:`You lose ${$(X)} − ${$(R)} = ${$(net)} a month. ${$(C)} ÷ ${$(net)} = ${m} months.`, f:'Runway = cash ÷ (monthly costs − monthly revenue)'}; }},
 {k:'idea', l:2, r:'bud3', g:() => ({q:'Your café made a profit in March but ran short of cash. The most likely reason?', o:opts('Customers paid later than you paid your own bills', ['Depreciation used up the cash', 'Profit is taxed every month', 'Profit only counts cash that has arrived']), why:'Profit counts a sale when you make it; cash arrives when the customer pays. A cash budget shows the gap.'})},
 {k:'num', l:2, r:'bud3', g:() => { const S1 = pick([10000, 20000, 30000]), S2 = pick([15000, 25000, 40000]), c = 0.6*S2 + 0.4*S1;
   return {q:`Customers pay 60% of a month’s sales that month and 40% the next month. January sales were ${$(S1)} and February sales ${$(S2)}. Cash collected in February?`, o:opts($(c), [$(S2), $(0.6*S2), $(0.4*S2 + 0.6*S1)]), why:`60% of February (${$(0.6*S2)}) + 40% of January (${$(0.4*S1)}) = ${$(c)}.`, f:'Collections = this month’s share + last month’s leftover'}; }},
 {k:'idea', l:2, r:'buds', g:() => ({q:'A flexible budget…', o:opts('Adjusts costs to the sales you actually made', ['Lets managers spend more if they ask', 'Has no fixed costs', 'Is only used by start-ups']), why:'It shows what costs should have been at the real volume, so the comparison is fair.'})},
 {k:'num', l:2, r:'buds', g:() => { const v = pick([4, 5, 6]), U = pick([1000, 1200]), A = pick([900, 1100, 1300]), X = v*A + pick([-300, 200, 400]);
   return {q:`The budget allowed ${$(v)} of materials per unit for ${n(U)} units. You made ${n(A)} units and spent ${$(X)}. What does the flexible budget allow for materials?`, o:opts($(v*A), [$(v*U), $(X), $(v*Math.abs(A - U))], [$(v*(A + 100)), $(v*(A - 100))]), why:`${$(v)} × ${n(A)} units made = ${$(v*A)}. Judge spending against the volume you really made.`, f:'Flexible budget = cost per unit × actual units'}; }},
 {k:'idea', l:2, r:'buds', g:() => ({q:'Which budget do you usually prepare first?', o:opts('The sales budget', ['The cash budget', 'The budgeted balance sheet', 'The equipment budget']), why:'Almost everything else depends on how much you expect to sell.'})},
 {k:'idea', l:2, r:'buds', g:() => ({q:'A rolling (continuous) budget…', o:opts('Adds a new month as each month ends, so it always looks 12 months ahead', ['Is set once a year and never changed', 'Only covers the current month', 'Rolls unspent money into next year']), why:'You always see a full year ahead, not a shrinking one.'})},
 {k:'num', l:3, r:'bud1', g:() => { const R = pick([3000, 4000, 5000]), d = pick([500, 1000]), C = pick([8000, 9000, 10000]), m = Math.ceil((C - R)/d) + 1;
   return {q:`Revenue is ${$(R)} this month (month 1) and grows by ${$(d)} each month. Costs stay at ${$(C)} a month. In which month does revenue first cover costs?`, o:opts('Month ' + m, ['Month ' + (m - 1), 'Month ' + (m + 1), 'Month ' + Math.ceil(C/d)], ['Month ' + (m + 2), 'Month ' + (m + 3)]), why:`You need ${$(C - R)} more revenue: ${$(C - R)} ÷ ${$(d)} = ${(C - R)/d} months of growth after month 1, so month ${m}.`}; }},
 {k:'case', l:3, r:'bud3', g:() => { const B = pick([5000, 6000, 8000]), C = pick([40000, 60000, 80000]), need = 18*B - C;
   return {q:`You have ${$(C)} and lose ${$(B)} a month. You want 18 months of runway. How much more cash do you need to raise?`, o:opts($(need), [$(18*B), $(18*B + C), $(Math.abs(12*B - C))], [$(need + B), $(need - B)]), why:`18 × ${$(B)} = ${$(18*B)} needed. You have ${$(C)}, so raise ${$(need)}, or cut costs.`, f:'Cash needed = months × monthly loss − cash you have'}; }},
 {k:'case', l:3, r:'buds', g:() => ({q:'Sales came in 10% below budget, but total costs matched the budget exactly. What does that suggest?', o:opts('Costs were too high for the sales you made', ['Costs were well controlled', 'The budget was too cautious', 'Nothing: costs matched the plan']), why:'With 10% fewer sales, variable costs should have fallen too. A flexible budget would show the overspend.'})}
];

/* Financial Statement Analysis */
BANK.fsa = [
 {k:'idea', l:1, r:'stm', g:() => ({q:'Which statement shows assets, liabilities and equity on one date?', o:opts('The balance sheet', ['The income statement', 'The cash flow statement', 'The budget']), why:'The balance sheet is a snapshot on one day. The other statements cover a period.'})},
 {k:'num', l:1, r:'stm', g:() => { const A = pick([80000, 120000, 150000]), L = pick([30000, 50000, 70000]);
   return {q:`A shop has ${$(A)} of assets and ${$(L)} of liabilities. What is the owners’ equity?`, o:opts($(A - L), [$(A + L), $(L), $(A)]), why:`${$(A)} − ${$(L)} = ${$(A - L)}. Equity is what is left for the owners.`, f:'Assets = liabilities + equity'}; }},
 {k:'idea', l:2, r:'stm', g:() => ({q:'You buy a new oven for cash. Where does it show on the cash flow statement?', o:opts('Investing activities', ['Operating activities', 'Financing activities', 'It doesn’t show']), why:'Buying long-term assets is investing. Day-to-day trading is operating; loans and owners’ money are financing.'})},
 {k:'num', l:1, r:'fin6', g:() => { const R = pick([50000, 80000, 100000, 200000]), gm = pick([30, 40, 55, 60]), C = R*(1 - gm/100);
   return {q:`Revenue is ${$(R)} and cost of goods sold is ${$(C)}. Gross margin?`, o:opts(pc(gm), [pc(100 - gm), pc((R - C)/C*100), $(R - C)]), why:`(${$(R)} − ${$(C)}) ÷ ${$(R)} = ${pc(gm)}.`, f:'Gross margin = (revenue − cost of goods sold) ÷ revenue'}; }},
 {k:'num', l:2, r:'fin6', g:() => { const R = pick([100000, 200000, 250000]), p = pick([5, 8, 10, 12]), NI = R*p/100, GP = R*0.4;
   return {q:`Revenue ${$(R)}, gross profit ${$(GP)}, net income ${$(NI)}. Net profit margin?`, o:opts(pc(p), ['40%', pc(NI/GP*100), $(NI)]), why:`${$(NI)} ÷ ${$(R)} = ${pc(p)}. Net margin uses net income, after every cost.`, f:'Net profit margin = net income ÷ revenue'}; }},
 {k:'num', l:2, r:'liq', g:() => { const CL = pick([20000, 40000, 50000]), cr = pick([0.8, 1.2, 1.5, 2, 2.5]), CA = CL*cr;
   return {q:`Current assets are ${$(CA)} and current liabilities are ${$(CL)}. Current ratio?`, o:opts(x(cr), [x(1/cr), $(CA - CL), x(CA/(CA + CL))]), why:`${$(CA)} ÷ ${$(CL)} = ${x(cr)}.${cr < 1 ? ' Below 1: bills due this year are bigger than what you can turn into cash.' : ''}`, f:'Current ratio = current assets ÷ current liabilities'}; }},
 {k:'idea', l:2, r:'liq', g:() => ({q:'A current ratio below 1 suggests…', o:opts('You may struggle to pay bills due within a year', ['The business is very profitable', 'You hold too much cash', 'Your debt is all long-term']), why:'Short-term debts are bigger than the assets you can turn into cash this year.'})},
 {k:'num', l:2, r:'liq', g:() => { const CL = pick([20000, 25000, 40000]), q = pick([0.5, 0.8, 1, 1.2]), I = pick([10000, 15000, 20000]), CA = q*CL + I;
   return {q:`Current assets ${$(CA)}, of which inventory ${$(I)}. Current liabilities ${$(CL)}. Quick ratio?`, o:opts(x(q), [x(CA/CL), x(I/CL), x((CA + I)/CL)], [x(q + 0.3), x(q + 0.6)]), why:`(${$(CA)} − ${$(I)}) ÷ ${$(CL)} = ${x(q)}. Stock may be slow to sell, so it’s left out.`, f:'Quick ratio = (current assets − inventory) ÷ current liabilities'}; }},
 {k:'num', l:2, r:'sol', g:() => { const L = pick([30000, 60000, 90000]), E = pick([60000, 100000, 120000]);
   return {q:`Total liabilities are ${$(L)} and owners’ equity is ${$(E)}. Debt-to-equity ratio (liabilities ÷ equity)?`, o:opts(x(L/E), [x(E/L), x(L/(L + E)), x((L + E)/E)], [x(L/E + 0.5), x(L/E + 0.25)]), why:`${$(L)} ÷ ${$(E)} = ${x(L/E)}. Lenders have put in ${x(L/E)} for every $1 from the owners.`, f:'Debt-to-equity = total liabilities ÷ equity'}; }},
 {k:'num', l:2, r:'fin6', g:() => { const NI = pick([6000, 9000, 15000]), E = pick([50000, 60000, 75000]), A = E*2;
   return {q:`Net income is ${$(NI)}. Total assets are ${$(A)} and owners’ equity is ${$(E)}. Return on equity (ROE)?`, o:opts(pc(NI/E*100), [pc(NI/A*100), pc(E/A*100), $(NI)]), why:`${$(NI)} ÷ ${$(E)} = ${pc(NI/E*100)}: what the owners’ money earned this year.`, f:'ROE = net income ÷ equity'}; }},
 {k:'num', l:3, r:'fin6', g:() => { const C = pick([120000, 180000, 240000]), b = pick([20000, 30000]), e = pick([40000, 50000]), avg = (b + e)/2, R = C*1.5;
   return {q:`Revenue ${$(R)}, cost of goods sold ${$(C)}. Inventory was ${$(b)} at the start of the year and ${$(e)} at the end. Inventory turnover?`, o:opts(r1(C/avg) + ' times', [r1(C/e) + ' times', r1(C/b) + ' times', r1(R/avg) + ' times'], [r1(C/avg + 1.5) + ' times', r1(C/avg*2) + ' times']), why:`Average inventory is ${$(avg)}. ${$(C)} ÷ ${$(avg)} = ${r1(C/avg)} times a year.`, f:'Inventory turnover = cost of goods sold ÷ average inventory'}; }},
 {k:'num', l:3, r:'fin6', g:() => { const d = pick([500, 800, 1000]), R = 365*d, k = pick([30, 45, 60]), AR = d*k;
   return {q:`Revenue is ${$(R)} a year and customers owe you ${$(AR)}. On average, how many days do customers take to pay?`, o:opts(k + ' days', [Math.round(R/AR) + ' days', Math.round(AR/R*30) + ' days', Math.round(AR/R*100) + ' days']), why:`${$(AR)} ÷ ${$(R)} × 365 = ${k} days.`, f:'Days to collect = receivables ÷ revenue × 365'}; }},
 {k:'num', l:3, r:'sol', g:() => { const E = pick([30000, 45000, 60000]), I = pick([5000, 7500, 10000, 15000]);
   return {q:`Operating profit (EBIT) is ${$(E)} and interest is ${$(I)}. Times interest earned?`, o:opts(r1(E/I) + ' times', [r1(I/E) + ' times', r1((E - I)/I) + ' times', r1(E/I*2) + ' times']), why:`${$(E)} ÷ ${$(I)} = ${r1(E/I)}. Profit covers the interest that many times.`, f:'Times interest earned = EBIT ÷ interest'}; }},
 {k:'case', l:3, r:'fsa', g:() => ({q:'Net income is positive, but cash from operations is negative. A likely reason?', o:opts('Customers owe you more, or you built up stock', ['Depreciation was high', 'You paid a dividend', 'You took out a loan']), why:'Sales on credit and unsold stock count toward profit or tie up cash before any cash arrives. Depreciation adds back; dividends and loans are financing.'})},
 {k:'case', l:3, r:'fin6', g:() => { const RA = pick([200000, 300000]), pa = pick([4, 5]), RB = pick([50000, 80000]), pb = pick([10, 12]);
   return {q:`Shop A: revenue ${$(RA)}, net income ${$(RA*pa/100)}. Shop B: revenue ${$(RB)}, net income ${$(RB*pb/100)}. Which earns more profit per dollar of sales?`, o:opts(`Shop B (${pc(pb)})`, [`Shop A (${pc(pa)})`, 'They are the same', 'Can’t tell without their assets']), why:`Net margin: A ${pc(pa)}, B ${pc(pb)}. A makes more dollars only because it is bigger.`, f:'Net profit margin = net income ÷ revenue'}; }}
];

/* Financial Accounting */
BANK.finacct = [
 {k:'idea', l:1, r:'stm', g:() => ({q:'Which statement shows your profit over a period?', o:opts('The income statement', ['The balance sheet', 'The cash flow statement', 'The bank statement']), why:'The income statement lists revenue and expenses for a month or year. The balance sheet is one day’s snapshot.'})},
 {k:'idea', l:1, r:'acc', g:() => ({q:'Under accrual accounting, when do you record revenue?', o:opts('When you earn it, even if the customer pays later', ['When the cash arrives', 'When you send a payment reminder', 'At the end of the year']), why:'Accrual accounting matches revenue and costs to the period they belong to, not to when cash moves.'})},
 {k:'num', l:1, r:'stm', g:() => { const R = pick([80000, 120000, 150000]), C = pick([30000, 40000, 50000]), X = pick([20000, 25000, 35000]);
   return {q:`Revenue ${$(R)}, cost of goods sold ${$(C)}, other expenses ${$(X)}. Net income?`, o:opts($(R - C - X), [$(R - C), $(R - X), $(R)]), why:`${$(R)} − ${$(C)} − ${$(X)} = ${$(R - C - X)}. ${$(R - C)} is only gross profit.`, f:'Net income = revenue − all expenses'}; }},
 {k:'num', l:1, r:'stm', g:() => { const L = pick([20000, 35000, 50000]), E = pick([40000, 60000, 90000]);
   return {q:`A business has ${$(L)} of liabilities and ${$(E)} of owners’ equity. Total assets?`, o:opts($(L + E), [$(L), $(E), $(Math.abs(E - L))], [$(L + E + 10000), $(L*2)]), why:`${$(L)} + ${$(E)} = ${$(L + E)}. Everything you own was paid for by lenders or owners.`, f:'Assets = liabilities + equity'}; }},
 {k:'num', l:2, r:'adj', g:() => { const P = pick([600, 1200, 2400, 3600]);
   return {q:`A customer pays ${$(P)} up front for 12 months of software. What do you record as revenue in month 1?`, o:opts($(P/12) + ', and the rest is owed as service (a liability)', [$(P) + ', all of it', '$0 until month 12', $(P) + ' as an asset only']), why:`You earn ${$(P/12)} a month as you deliver. Until then, the prepaid amount is unearned revenue: a liability.`, f:'Revenue each month = amount ÷ months of service'}; }},
 {k:'idea', l:2, r:'adj', g:() => ({q:'You pay six months of rent in advance. Before it’s used, the prepaid rent is…', o:opts('An asset', ['A liability', 'An expense right away', 'Revenue']), why:'It is a benefit you have paid for but not used yet. Each month, one month of it becomes rent expense.'})},
 {k:'num', l:2, r:'adj', g:() => { const D = pick([2000, 3000, 5000]), Y = pick([3, 4, 5]), S = pick([0, 1000, 2000]), C = D*Y + S;
   return {q:`A van costs ${$(C)}, will last ${Y} years and can be sold for ${$(S)} at the end. Straight-line depreciation per year?`, o:opts($(D), [$(C/Y), $((C + S)/Y), $(C - S)], [$(D + 500), $(D - 500)]), why:`(${$(C)} − ${$(S)}) ÷ ${Y} years = ${$(D)} a year.`, f:'Depreciation = (cost − value at the end) ÷ years of use'}; }},
 {k:'num', l:2, r:'adj', g:() => { const C = pick([20000, 30000, 40000]), D = pick([2000, 4000, 5000]), k = pick([2, 3]);
   return {q:`Equipment cost ${$(C)} and is depreciated ${$(D)} a year. What is its book value after ${k} years?`, o:opts($(C - D*k), [$(C), $(D*k), $(C - D)], [$(C - D*(k + 1)), $(C + D*k)]), why:`${$(C)} − ${k} × ${$(D)} = ${$(C - D*k)}.`, f:'Book value = cost − depreciation so far'}; }},
 {k:'idea', l:2, r:'stm', g:() => ({q:'Which of these is NOT an expense on the income statement?', o:opts('Repaying the principal of a loan', ['Interest on the loan', 'Rent', 'Depreciation']), why:'Repaying principal just lowers what you owe (a liability). Only the interest is an expense.'})},
 {k:'idea', l:1, r:'accs', g:() => ({q:'In double-entry bookkeeping, every transaction…', o:opts('Changes at least two accounts and keeps the books balanced', ['Is recorded twice in the same account', 'Needs two people to approve it', 'Only affects cash']), why:'Each entry has a debit and a matching credit, so assets always equal liabilities plus equity.'})},
 {k:'num', l:2, r:'adj', g:() => { const O = pick([8000, 12000, 15000]), S = pick([30000, 40000, 50000]), C = S + pick([-6000, -3000, 3000]);
   return {q:`Customers owed you ${$(O)} at the start of the month. You made ${$(S)} of sales on credit and collected ${$(C)}. What do customers owe you now?`, o:opts($(O + S - C), [$(O + S), $(S - C), $(O - S + C)], [$(O + C), $(O + S + C)]), why:`${$(O)} + ${$(S)} − ${$(C)} = ${$(O + S - C)} in accounts receivable.`, f:'Closing receivables = opening + credit sales − cash collected'}; }},
 {k:'num', l:3, r:'adj', g:() => { const P = pick([12000, 15000, 18000]), A = pick([2000, 3000, 4000]);
   return {q:`You paid ${$(P)} of wages in December. Staff also earned ${$(A)} in the last days of December, paid on 5 January. December’s wage expense?`, o:opts($(P + A), [$(P), $(A), $(P - A)]), why:`The work was done in December, so its cost belongs there: ${$(P)} + ${$(A)} = ${$(P + A)}. The ${$(A)} is an accrued expense.`, f:'Expense = what was used up in the period, paid or not'}; }},
 {k:'case', l:3, r:'adj', g:() => { const C = pick([9000, 18000, 36000]), L = pick([36, 60]);
   return {q:`You buy a ${$(C)} machine for cash. It will last ${L} months. What happens to this month’s profit?`, o:opts(`It falls by ${$(C/L)}, one month of depreciation`, [`It falls by ${$(C)}`, 'Nothing changes', `It rises by ${$(C)}`]), why:`The machine is an asset. Its cost is spread over its life: ${$(C)} ÷ ${L} = ${$(C/L)} a month. Cash falls by ${$(C)} now, profit doesn’t.`}; }},
 {k:'num', l:3, r:'stm', g:() => { const O = pick([5000, 8000, 10000]), P = pick([20000, 30000, 40000]), C = pick([6000, 9000, 12000]);
   return {q:`Inventory was ${$(O)} at the start of the year. You bought ${$(P)} more, and ${$(C)} is left at the end. Cost of goods sold?`, o:opts($(O + P - C), [$(P), $(O + P), $(P - C)], [$(O + P + C), $(P + C - O)]), why:`${$(O)} + ${$(P)} − ${$(C)} = ${$(O + P - C)} was sold.`, f:'Cost of goods sold = opening stock + purchases − closing stock'}; }},
 {k:'case', l:2, r:'stm', g:() => ({q:'As a sole trader you take money out of the business for yourself (drawings). What does that do to profit?', o:opts('Nothing: it lowers your equity, not your profit', ['It lowers profit like a wage', 'It raises profit', 'It counts as a business expense']), why:'Drawings are the owner taking out equity. They aren’t a cost of running the business.'})}
];

/* Managerial Accounting */
BANK.mgmtacct = [
 {k:'idea', l:1, r:'cb', g:() => ({q:'A fixed cost…', o:opts('Stays the same in total as activity changes, within a range', ['Stays the same for each unit', 'Rises with every unit you make', 'Is never paid in cash']), why:'Rent is the classic example: the same each month however much you sell.'})},
 {k:'idea', l:1, r:'cb', g:() => ({q:'As you make more units, a fixed cost per unit…', o:opts('Falls', ['Stays the same', 'Rises', 'Drops to zero']), why:'The same total is spread over more units, so each one carries less of it.'})},
 {k:'num', l:1, r:'cb', g:() => { const F = pick([6000, 12000]), u = pick([500, 1000, 1500, 2000, 3000]);
   return {q:`Rent is ${$(F)} a month. This month you make ${n(u)} units. Rent per unit?`, o:opts($(F/u), [$(F/u*2), $(F), $(F/u/2)]), why:`${$(F)} ÷ ${n(u)} = ${$(F/u)} a unit. Make twice as many and it halves.`, f:'Fixed cost per unit = total fixed cost ÷ units'}; }},
 {k:'num', l:2, r:'cb', g:() => { const B = pick([20, 30, 40]), v = pick([0.1, 0.2, 0.5]), q = pick([100, 200, 400]);
   return {q:`A phone plan costs ${$(B)} a month plus ${$(v)} per call. You make ${q} calls. Total bill?`, o:opts($(B + v*q), [$(v*q), $(B), $((B + v)*q)], [$(B*2 + v*q), $(B + v*q*2)]), why:`${$(B)} + ${q} × ${$(v)} = ${$(B + v*q)}. A mixed cost has a fixed part and a variable part.`, f:'Mixed cost = fixed part + variable rate × activity'}; }},
 {k:'num', l:2, r:'cb', g:() => { const v = pick([2, 3, 4, 5]), F = pick([1000, 2000, 3000]), q1 = pick([400, 500]), q2 = q1 + pick([200, 300, 500]), c1 = F + v*q1, c2 = F + v*q2;
   return {q:`Delivery costs were ${$(c1)} in a month with ${n(q1)} orders and ${$(c2)} in a month with ${n(q2)} orders. Variable cost per order?`, o:opts($(v), [$(c2/q2), $((c2 - c1)/q2), $(c1/q1)]), why:`(${$(c2)} − ${$(c1)}) ÷ (${n(q2)} − ${n(q1)}) = ${$(v)} per order. The rest, ${$(F)}, is fixed.`, f:'High-low: variable rate = change in cost ÷ change in activity'}; }},
 {k:'idea', l:2, r:'rel', g:() => ({q:'Which cost should you ignore when choosing between options?', o:opts('Money already spent that you can’t get back (a sunk cost)', ['Costs that differ between the options', 'Future costs you could avoid', 'Income you would give up']), why:'A sunk cost is the same whatever you choose next, so it can’t change the decision.'})},
 {k:'num', l:2, r:'so', g:() => { const v = pick([6, 8, 10]), p = v + pick([2, 3, 4]), full = v + pick([5, 6]), P = full + pick([3, 4]), q = pick([100, 200, 500]);
   return {q:`You have spare capacity. Your usual price is ${$(P)}; each unit has ${$(v)} of variable cost, or ${$(full)} with fixed overhead included. A customer offers ${$(p)} each for ${q} extra units. Accepting changes profit by…`, o:opts('+' + $((p - v)*q), ['−' + $((full - p)*q), '+' + $(p*q), 'Nothing']), why:`Fixed costs are paid anyway, so only variable costs count: (${$(p)} − ${$(v)}) × ${q} = +${$((p - v)*q)}.`, f:'Extra profit = (offer price − variable cost) × units'}; }},
 {k:'num', l:3, r:'mob', g:() => { const v = pick([10, 12, 15]), f = pick([6, 8]), s = v + pick([2, 3, 4]), q = pick([1000, 2000]);
   return {q:`Making a part costs ${$(v)} of variable cost plus ${$(f)} of fixed overhead that stays either way. A supplier sells it for ${$(s)}. For ${n(q)} parts…`, o:opts(`Make it: saves ${$((s - v)*q)}`, [`Buy it: saves ${$((v + f - s)*q)}`, `Buy it: saves ${$(Math.abs(s - v - f)*q)}`, 'It makes no difference'], [`Buy it: saves ${$(s*q)}`, `Make it: saves ${$((s - v + f)*q)}`]), why:`The overhead stays whatever you choose, so compare ${$(v)} with ${$(s)}: making saves ${$(s - v)} a part, ${$((s - v)*q)} in all.`, f:'Compare only the costs that change'}; }},
 {k:'idea', l:2, r:'rel', g:() => ({q:'Your studio could earn $5,000 from client work in the hours you’ll spend building your own app. That $5,000 is…', o:opts('An opportunity cost', ['A sunk cost', 'A fixed cost', 'Not a cost at all']), why:'An opportunity cost is the value of the best option you give up. It belongs in the decision.'})},
 {k:'num', l:2, r:'cm', g:() => { const q = pick([500, 800, 1200]), p = pick([20, 25, 30]), v = pick([8, 10, 12]), F = pick([4000, 6000]);
   return {q:`You sell ${n(q)} units at ${$(p)}. Variable cost is ${$(v)} a unit and fixed costs are ${$(F)}. Total contribution margin?`, o:opts($(q*(p - v)), [$(q*(p - v) - F), $(q*p), $(q*v)], [$(q*(p - v) + F), $(q*(p + v))]), why:`${n(q)} × (${$(p)} − ${$(v)}) = ${$(q*(p - v))}. Subtract the fixed costs and you get profit, a different number.`, f:'Total CM = units × (price − variable cost)'}; }},
 {k:'idea', l:1, r:'cbs', g:() => ({q:'For a café, which is a direct cost of a latte?', o:opts('The milk in it', ['The shop’s rent', 'The manager’s salary', 'The till system']), why:'A direct cost can be traced to one product. Rent and salaries are shared by everything (indirect, or overhead).'})},
 {k:'num', l:3, r:'cb', g:() => { const F = pick([3000, 6000]), v = pick([2, 4]), q = pick([500, 1000, 1500]);
   return {q:`Fixed costs are ${$(F)} a month and each unit costs ${$(v)} to make. At ${n(q)} units, what is the average cost per unit?`, o:opts($((F + v*q)/q), [$(v), $(F/q), $((F + v)/q)], [$((F + v*q)/q + 1), $((F + v*q)/q + 2), $((F + v*q)/q*2)]), why:`(${$(F)} + ${n(q)} × ${$(v)}) ÷ ${n(q)} = ${$((F + v*q)/q)}. It falls as volume grows.`, f:'Average cost = (fixed + variable × units) ÷ units'}; }},
 {k:'case', l:3, r:'so', g:() => ({q:'You are at full capacity. A big customer offers a low price for an extra order. What else must you count?', o:opts('The profit from regular sales you would have to give up', ['Nothing: fixed costs are already paid', 'Only the materials', 'Last year’s costs']), why:'With no spare capacity, the order pushes out other sales. Their lost contribution is an opportunity cost.'})},
 {k:'case', l:3, r:'rel', g:() => { const S = pick([40000, 60000]), V = S*pick([0.5, 0.6]), A = (S - V) + pick([5000, 8000]);
   return {q:`A product brings in ${$(S)} of sales with ${$(V)} of variable costs. It is also charged ${$(A)} of shared overhead that stays if you drop it, so it shows a loss. What should you do?`, o:opts(`Keep it: dropping it loses ${$(S - V)} of contribution`, [`Drop it: it loses ${$(A - (S - V))}`, 'Drop it: any loss is bad', 'It makes no difference']), why:`The ${$(A)} stays either way. The product still adds ${$(S - V)} toward it, so dropping it makes the business worse off.`}; }},
 {k:'idea', l:2, r:'cb', g:() => ({q:'A cost that stays flat, then jumps when you need another van or another shift, is…', o:opts('A step cost', ['A sunk cost', 'A variable cost', 'An opportunity cost']), why:'It is fixed over a range of activity, then steps up to a new level.'})}
];

/* Corporate Finance */
BANK.corpfin = [
 {k:'idea', l:1, r:'tvm', g:() => ({q:'Why is $100 today worth more than $100 a year from now?', o:opts('You could invest it and earn a return meanwhile', ['Prices never change', 'Banks charge a fee to wait', 'It isn’t; they are equal']), why:'Money now can earn interest. That is the time value of money.'})},
 {k:'num', l:1, r:'tvm', g:() => { const P = pick([1000, 5000, 10000]), r = pick([4, 5, 8, 10]);
   return {q:`You invest ${$(P)} at ${r}% a year. What will it be worth in one year?`, o:opts($(P*(1 + r/100)), [$(P*r/100), $(P), $(P*(1 + r/100)**2)]), why:`${$(P)} × ${x(1 + r/100)} = ${$(P*(1 + r/100))}.`, f:'Future value = present value × (1 + rate)'}; }},
 {k:'num', l:2, r:'tvm', g:() => { const P = pick([1000, 2000, 5000]), r = pick([5, 10]), k = 1 + r/100;
   return {q:`You invest ${$(P)} at ${r}% a year, compounded yearly. What is it worth after 3 years?`, o:opts($(P*k**3), [$(P*(1 + 3*r/100)), $(P*k**2), $(P*k**4)]), why:`${$(P)} × ${x(k)}³ = ${$(P*k**3)}. Interest earns interest, so it beats ${r}% × 3.`, f:'Future value = present value × (1 + rate)^years'}; }},
 {k:'num', l:2, r:'tvm', g:() => { const P = pick([1000, 2000, 5000]), r = pick([5, 10]), yrs = pick([1, 2]), F = P*(1 + r/100)**yrs;
   return {q:`At ${r}% a year, what is ${$(F)} received in ${yrs} year${yrs > 1 ? 's' : ''} worth today?`, o:opts($(P), [$(F), $(F*(1 - r*yrs/100)), $(F/(1 + r/100)**(yrs + 1))], [$(P + 100), $(P - 100)]), why:`${$(F)} ÷ ${x(1 + r/100)}${yrs > 1 ? '²' : ''} = ${$(P)}.`, f:'Present value = future value ÷ (1 + rate)^years'}; }},
 {k:'idea', l:2, r:'npv', g:() => ({q:'A project has a positive net present value (NPV). That means…', o:opts('It earns more than the return you require', ['It pays back within a year', 'It has no risk', 'Its first-year revenue beats its costs']), why:'After discounting every cash flow at your required return, there is value left over.'})},
 {k:'num', l:2, r:'npv', g:() => { const I = pick([1000, 2000, 5000]), m = pick([1.1, 1.2, 1.3]), C = I*m*1.1, pv = I*m;
   return {q:`A project costs ${$(I)} today and pays ${$(C)} in one year. Your required return is 10%. NPV?`, o:opts($(pv - I), [$(C - I), $(C*0.9 - I), $(pv)]), why:`${$(C)} ÷ 1.1 = ${$(pv)} today. ${$(pv)} − ${$(I)} = ${$(pv - I)}.`, f:'NPV = present value of cash in − cost today'}; }},
 {k:'num', l:3, r:'npv', g:() => { const a = pick([3000, 4000, 5000]), b = pick([3000, 5000, 6000]), I = pick([6000, 8000, 10000]), C1 = a*1.1, C2 = b*1.21, npv = a + b - I;
   return {q:`A project costs ${$(I)} today, then pays ${$(C1)} after one year and ${$(C2)} after two. Required return 10%. NPV?`, o:opts($(npv), [$(C1 + C2 - I), $(a + b), $((C1 + C2)/1.1 - I)]), why:`${$(C1)} ÷ 1.1 = ${$(a)} and ${$(C2)} ÷ 1.21 = ${$(b)}. ${$(a)} + ${$(b)} − ${$(I)} = ${$(npv)}.${npv < 0 ? ' Negative: reject it.' : ''}`, f:'NPV = C1 ÷ (1 + r) + C2 ÷ (1 + r)² − cost'}; }},
 {k:'num', l:1, r:'cap', g:() => { const A = pick([4000, 5000, 8000]), y = pick([2, 2.5, 3, 4]), I = A*y;
   return {q:`A new oven costs ${$(I)} and saves ${$(A)} a year. Payback period?`, o:opts(y + ' years', [(y + 1) + ' years', (y*2) + ' years', r1(y/2) + ' years']), why:`${$(I)} ÷ ${$(A)} = ${y} years to get the money back.`, f:'Payback = cost ÷ yearly cash saved'}; }},
 {k:'idea', l:2, r:'cap', g:() => ({q:'The main weakness of the payback period is that it…', o:opts('Ignores cash after payback and the time value of money', ['Is hard to calculate', 'Only works for big companies', 'Needs a discount rate']), why:'Two projects with the same payback can be worth very different amounts. NPV catches that.'})},
 {k:'idea', l:2, r:'irr', g:() => ({q:'A project’s internal rate of return (IRR) is…', o:opts('The discount rate that makes its NPV zero', ['The interest rate on your loan', 'Its profit divided by revenue', 'The inflation rate']), why:'Accept a project when its IRR beats your cost of capital.'})},
 {k:'num', l:2, r:'irr', g:() => { const I = pick([1000, 2000, 5000]), g = pick([8, 12, 15, 20]), C = I*(1 + g/100);
   return {q:`You invest ${$(I)} and get ${$(C)} back after one year. IRR?`, o:opts(pc(g), [pc(C/I*100), pc((C - I)/C*100), $(C - I)]), why:`(${$(C)} − ${$(I)}) ÷ ${$(I)} = ${pc(g)} a year.`, f:'One-year IRR = (money back − money in) ÷ money in'}; }},
 {k:'idea', l:2, r:'npv', g:() => ({q:'For a riskier project, investors expect…', o:opts('A higher return', ['A lower return', 'The same return', 'No return until payback']), why:'More risk needs more reward, so riskier cash flows are discounted at a higher rate.'})},
 {k:'num', l:3, r:'caps', g:() => { const w = pick([0.6, 0.7, 0.8]), rE = pick([10, 12, 15]), rD = pick([5, 6, 8]), c = w*rE + (1 - w)*rD;
   return {q:`A company is funded ${pc(w*100)} by owners, who expect ${rE}%, and ${pc((1 - w)*100)} by loans at ${rD}% (ignore tax). Blended cost of capital?`, o:opts(pc(c), [pc((rE + rD)/2), pc(rE), pc(rD)], [pc(c + 1), pc(c - 1)]), why:`${pc(w*100)} × ${rE}% + ${pc((1 - w)*100)} × ${rD}% = ${pc(c)}. Weight each source by how much it funds.`, f:'Cost of capital = Σ (share of funding × its cost)'}; }},
 {k:'case', l:3, r:'irr', g:() => { const nA = pick([20000, 30000]), nB = nA + pick([15000, 25000]), iA = pick([35, 40]), iB = pick([18, 22]);
   return {q:`You can do only one project. A: NPV ${$(nA)}, IRR ${iA}%. B: NPV ${$(nB)}, IRR ${iB}%. Both beat your cost of capital. Which?`, o:opts('B: it adds the most value', ['A: it has the higher IRR', 'Neither: the IRRs are too different', 'Split the money between them']), why:'NPV is the value added in dollars. A high IRR on a small project can still add less.'}; }},
 {k:'case', l:3, r:'tvm', g:() => { const X = pick([10000, 12000]), Y = pick([11500, 12500, 13000, 15000]), pv = Y/1.21, later = pv > X;
   return {q:`Take ${$(X)} now or ${$(Y)} in two years? You could earn 10% a year elsewhere.`, o:opts(later ? `The later ${$(Y)}: it is worth ${$(Math.round(pv))} today` : `${$(X)} now: the later payment is worth only ${$(Math.round(pv))} today`, [later ? `${$(X)} now: money today is always better` : `The later ${$(Y)}: it is the bigger number`, 'They are worth the same', 'Can’t tell without knowing inflation']), why:`${$(Y)} ÷ 1.1² = ${$(Math.round(pv))} in today’s money, ${later ? 'more' : 'less'} than ${$(X)}.`, f:'Compare in today’s money: divide by (1 + rate)^years'}; }}
];

/* SaaS Metrics */
BANK.saas = [
 {k:'idea', l:1, r:'sdef', g:() => ({q:'In SaaS, MRR stands for…', o:opts('Monthly recurring revenue', ['Monthly revenue rate', 'Marketing return ratio', 'Minimum required revenue']), why:'The subscription revenue you can count on each month, without one-off fees.'})},
 {k:'num', l:1, r:'sdef', g:() => { const c = pick([120, 200, 350]), p = pick([20, 30, 50]), S = pick([1000, 2500]);
   return {q:`${c} customers each pay ${$(p)} a month. This month you also charged ${$(S)} in one-time setup fees. MRR?`, o:opts($(c*p), [$(c*p + S), $(c*p*12), $(S)]), why:`${c} × ${$(p)} = ${$(c*p)}. One-time fees don’t recur, so they stay out.`, f:'MRR = customers × monthly price'}; }},
 {k:'num', l:1, r:'sdef', g:() => { const M = pick([8000, 15000, 25000]);
   return {q:`Your MRR is ${$(M)}. What is your annual recurring revenue (ARR)?`, o:opts($(M*12), [$(M), $(M*4), $(M*52)]), why:`${$(M)} × 12 months = ${$(M*12)}.`, f:'ARR = MRR × 12'}; }},
 {k:'num', l:2, r:'churn', g:() => { const S = pick([200, 400, 500]), L = S*pick([0.02, 0.03, 0.05]), N = pick([30, 50]);
   return {q:`You started the month with ${S} customers, lost ${L} and won ${N} new ones. Customer churn rate this month?`, o:opts(pc(L/S*100), [pc(L/(S + N)*100), pc(N/S*100), pc(L/(S - L)*100)], [pc(L/S*100 + 1), pc((L/S*100)*12)]), why:`${L} lost ÷ ${S} at the start = ${pc(L/S*100)}. New customers don’t reduce churn; they hide it.`, f:'Churn = customers lost ÷ customers at the start'}; }},
 {k:'num', l:2, r:'sdef', g:() => { const nw = pick([3000, 4000, 5000]), ex = pick([800, 1200, 1500]), ch = pick([1000, 1800, 2500]);
   return {q:`This month: new MRR ${$(nw)}, expansion MRR from upgrades ${$(ex)}, churned MRR ${$(ch)}. Net new MRR?`, o:opts($(nw + ex - ch), [$(nw - ch), $(nw + ex), $(nw + ex + ch)]), why:`${$(nw)} + ${$(ex)} − ${$(ch)} = ${$(nw + ex - ch)}.`, f:'Net new MRR = new + expansion − churned'}; }},
 {k:'idea', l:2, r:'churn', g:() => ({q:'Net revenue churn is negative when…', o:opts('Upgrades from existing customers outweigh revenue lost to cancellations', ['No customers cancel', 'You lose more revenue than you gain', 'Prices fall']), why:'Your existing customers grow in value even before you add new ones. It’s the best kind of churn.'})},
 {k:'num', l:2, r:'sdef', g:() => { const M = pick([10000, 20000, 40000]), E = M*pick([0.1, 0.15, 0.2]), C = M*pick([0.05, 0.08]);
   return {q:`A year ago a group of customers paid ${$(M)} a month. Since then they upgraded by ${$(E)} and cancelled or downgraded ${$(C)}. Net revenue retention?`, o:opts(pc((M + E - C)/M*100), [pc((M - C)/M*100), pc((M + E)/M*100), pc(E/M*100)]), why:`(${$(M)} + ${$(E)} − ${$(C)}) ÷ ${$(M)} = ${pc((M + E - C)/M*100)}. Above 100% means the group grew.`, f:'NRR = (start + expansion − churn) ÷ start'}; }},
 {k:'num', l:2, r:'sltv', g:() => { const c = pick([2, 2.5, 4, 5]);
   return {q:`${c}% of customers cancel each month. About how long does the average customer stay?`, o:opts(r1(100/c) + ' months', [r1(c*12) + ' months', r1(1200/c) + ' months', r1(100 - c) + ' months']), why:`1 ÷ ${c}% = ${r1(100/c)} months on average.`, f:'Average lifetime = 1 ÷ monthly churn'}; }},
 {k:'num', l:2, r:'saas', g:() => { const N = pick([20, 25, 40]), cac = pick([300, 400, 500]), S = N*cac, ex = pick([200, 300]);
   return {q:`Last month you spent ${$(S)} on sales and marketing and won ${N} new customers. You already had ${ex}. Customer acquisition cost (CAC)?`, o:opts($(cac), [$(S/(N + ex)), $(S), $(cac*12)]), why:`${$(S)} ÷ ${N} new customers = ${$(cac)}. Existing customers weren’t won with that money.`, f:'CAC = sales and marketing spend ÷ new customers'}; }},
 {k:'num', l:2, r:'sdef', g:() => { const c = pick([200, 300, 500]), p = pick([50, 60]), up = pick([80, 100]), k = c/10;
   return {q:`${c} customers pay ${$(p)} a month. 10% of them upgrade to the ${$(up)} plan. Expansion MRR?`, o:opts($(k*(up - p)), [$(k*up), $(c*(up - p)), $(c*p*0.1)], [$(k*(up + p)), $(c*up*0.1 + c*p)]), why:`${k} customers × (${$(up)} − ${$(p)}) = ${$(k*(up - p))} more each month.`, f:'Expansion MRR = upgrades × price increase'}; }},
 {k:'idea', l:2, r:'trough', g:() => ({q:'Why can a fast-growing SaaS company burn cash even when each customer is profitable?', o:opts('It pays to win customers up front but earns that back month by month', ['Software is expensive to copy', 'Customers pay a year late', 'Profitable customers don’t produce cash']), why:'The faster you grow, the more acquisition cost you pay before the monthly payments catch up.'})},
 {k:'case', l:3, r:'churn', g:() => { const c = pick([2, 4, 5]), a = pick([20, 40, 50]), ss = a/(c/100);
   return {q:`You win ${a} new customers a month and lose ${c}% of your customers each month. Where does your customer count level off?`, o:opts('About ' + n(ss), ['About ' + n(a*12), 'It keeps growing forever', 'About ' + n(a*c)]), why:`It stops growing when monthly losses equal monthly wins: ${c}% × ${n(ss)} = ${a}. To grow past it, cut churn.`, f:'Ceiling = new customers a month ÷ monthly churn'}; }},
 {k:'idea', l:2, r:'churn', g:() => ({q:'Which is an early warning that churn is about to rise?', o:opts('Customers are using the product less', ['Last year’s revenue', 'Your office rent', 'How many staff you have']), why:'People stop using a product before they cancel it. Watch usage to act in time.'})},
 {k:'num', l:1, r:'sdef', g:() => { const c = pick([150, 250, 400]), a = pick([40, 60, 80]), M = c*a;
   return {q:`MRR is ${$(M)} from ${c} customers. Average revenue per account (ARPA) per month?`, o:opts($(a), [$(M*12/c), $(M), $(c/M*1000)], [$(a*2), $(a/2)]), why:`${$(M)} ÷ ${c} = ${$(a)} a month.`, f:'ARPA = MRR ÷ customers'}; }},
 {k:'case', l:3, r:'saas', g:() => ({q:'It takes 30 months to earn back what you spend to win a customer. Investors suggest about 12 or less. Best first move?', o:opts('Raise prices or cut what you spend to win each customer', ['Spend more on ads to grow faster', 'Ignore it: payback doesn’t matter', 'Lower prices to win more customers']), why:'Payback = CAC ÷ monthly margin per customer. Lower the top or raise the bottom.'})}
];

window.QUIZ = {BANK, READ, KIND:{idea:'Idea', num:'Numbers', case:'Situation'}, LEVEL:['', 'Basic', 'Core', 'Harder']};
})();
