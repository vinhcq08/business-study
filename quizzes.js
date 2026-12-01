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
  fin6:{t:'OpenStax Principles of Finance, chapter 6 summary: efficiency and profitability', u:FIN + '6-summary'}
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

window.QUIZ = {BANK, READ, KIND:{idea:'Idea', num:'Numbers', case:'Situation'}, LEVEL:['', 'Basic', 'Core', 'Harder']};
})();
