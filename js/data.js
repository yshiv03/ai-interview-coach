// Company interview structures, roles and question banks.
// Teammates can edit this file without touching app logic.
// STATUS: drafts, pending verification against public interview reports.

window.DRAFT = " structure: draft from public interview reports, pending team verification.";
window.COMPANIES = {
  IBM: { rounds: [{type:"Online assessment",kind:"technical"},{type:"Recruiter screen",kind:"behavioral"},{type:"Behavioral interview",kind:"behavioral"},{type:"Technical interview",kind:"technical"}] },
  Google: { rounds: [{type:"Online assessment",kind:"technical"},{type:"Technical interview 1",kind:"technical"},{type:"Technical interview 2",kind:"technical"},{type:"Behavioral (Googleyness)",kind:"behavioral"}] },
  Amazon: { rounds: [{type:"Online assessment",kind:"technical"},{type:"Leadership Principles behavioral",kind:"behavioral"},{type:"Technical interview",kind:"technical"}] },
  Meta: { rounds: [{type:"Recruiter screen",kind:"behavioral"},{type:"Technical interview 1",kind:"technical"},{type:"Technical interview 2",kind:"technical"},{type:"Behavioral interview",kind:"behavioral"}] },
  Microsoft: { rounds: [{type:"Online assessment",kind:"technical"},{type:"Recruiter screen",kind:"behavioral"},{type:"Technical interview",kind:"technical"},{type:"Behavioral + technical final",kind:"technical"}] },
  Apple: { rounds: [{type:"Recruiter screen",kind:"behavioral"},{type:"Team technical interview",kind:"technical"},{type:"Team behavioral interview",kind:"behavioral"}] },
  Salesforce: { rounds: [{type:"Online assessment",kind:"technical"},{type:"Technical interview",kind:"technical"},{type:"Behavioral interview",kind:"behavioral"}] },
  "JPMorgan Chase": { rounds: [{type:"Online assessment",kind:"technical"},{type:"Recorded video interview",kind:"behavioral"},{type:"Superday (technical + behavioral)",kind:"technical"}] },
  "Other company": { generic: true, rounds: [{type:"Online assessment",kind:"technical"},{type:"Recruiter screen",kind:"behavioral"},{type:"Technical interview",kind:"technical"},{type:"Behavioral interview",kind:"behavioral"}] }
};
window.ROLES = {
  "SWE intern": {tech:"technical", label:"technical"},
  "Entry-level SWE": {tech:"technical", label:"technical"},
  "Data science intern": {tech:"data", label:"data and stats"},
  "ML / AI engineering intern": {tech:"ml", label:"machine learning"},
  "Product management intern": {tech:"product", label:"product sense"}
};
window.BANK = {
  technical: [
    {q:"When would you use a hash map instead of a sorted array?", key:["Hash map: average O(1) lookup, insert and delete","Sorted array: O(log n) lookup with binary search","Sorted array supports ordered iteration and range queries; a hash map does not","Hash maps use extra memory and can degrade with many collisions"]},
    {q:"How would you detect a cycle in a linked list?", key:["Floyd's fast and slow pointers: if they meet, there is a cycle","O(n) time and O(1) extra space","Alternative: store visited nodes in a hash set, O(n) extra space"]},
    {q:"What is the difference between a process and a thread?", key:["Processes have separate memory; threads in a process share memory","Thread context switches are cheaper","Shared memory means threads need synchronization (locks) to avoid race conditions","A crashing process does not take down other processes"]},
    {q:"What is the time complexity of quicksort, and when is it slow?", key:["Average O(n log n)","Worst case O(n^2) when pivots are bad, e.g. already sorted input with first-element pivot","Random or median-of-three pivots make the worst case unlikely","In-place, O(log n) stack space on average"]},
    {q:"When would you choose a SQL database over a NoSQL database?", key:["SQL: fixed schema, joins and ACID transactions for related, consistent data","NoSQL: flexible schema and easier horizontal scaling","Choose based on data shape and consistency needs, with an example"]},
    {q:"What happens when you type a URL into a browser and press Enter?", key:["DNS lookup resolves the domain to an IP address","TCP connection (and TLS handshake for HTTPS)","Browser sends an HTTP request; the server returns a response","Browser parses HTML, loads CSS/JS and renders the page"]}
  ],
  data: [
    {q:"What is the difference between correlation and causation? Give an example.", key:["Correlation: two variables move together; causation: one changes the other","Confounders can create correlation without causation","Randomized experiments (A/B tests) are the standard way to show causation","A concrete example that shows a confounder"]},
    {q:"How would you design an A/B test for a new signup button?", key:["Define one primary metric (e.g. signup conversion) before starting","Randomly split users into control and treatment","Estimate sample size / run long enough for statistical power","Check significance (p-value or confidence interval) and watch guardrail metrics"]},
    {q:"What is a p-value, in plain words?", key:["Probability of seeing data at least this extreme if the null hypothesis were true","It is not the probability the null hypothesis is true","Compare to a significance level such as 0.05"]},
    {q:"How would you handle missing values in a dataset?", key:["First understand why values are missing (random or not)","Options: drop rows/columns, impute (mean/median/model), or add a missing-indicator","Tradeoff: dropping loses data, imputation can bias results"]}
  ],
  ml: [
    {q:"What is overfitting, and how do you prevent it?", key:["Model fits training data noise and does poorly on new data","Detect with a validation/test set: train error low, validation error high","Prevent with more data, regularization, simpler models, early stopping, or cross-validation"]},
    {q:"Explain precision and recall. When would you prefer one?", key:["Precision: of predicted positives, how many are correct","Recall: of actual positives, how many were found","Prefer recall when missing positives is costly (e.g. disease screening); precision when false alarms are costly (e.g. spam)"]},
    {q:"What is the difference between training, validation and test sets?", key:["Training set fits model parameters","Validation set tunes hyperparameters and chooses models","Test set is held out for a final, unbiased estimate"]},
    {q:"How does gradient descent work?", key:["Iteratively updates parameters in the direction that reduces the loss (negative gradient)","Learning rate controls step size: too big diverges, too small is slow","Variants: stochastic or mini-batch gradient descent"]}
  ],
  product: [
    {q:"How would you improve the UCR student portal for students?", key:["Clarify the goal and pick a target user segment","Identify specific pain points for that user","Propose and prioritize solutions with a reason (impact vs effort)","Define success metrics to measure the change"]},
    {q:"Pick an app you use daily. What's one feature you'd add and why?", key:["Names the user and the problem the feature solves","Explains why now / why this matters to the business","Considers tradeoffs or risks","Gives a metric to judge success"]},
    {q:"Daily active users dropped 10% last week. How would you investigate?", key:["Check if the data is correct (tracking or logging bug)","Segment by platform, region, version and user type","Look for internal changes (releases) and external causes (holidays, competitors)","Form hypotheses, test them, then propose next steps"]}
  ],
  behavioral: [
    {q:"Tell me about a time you disagreed with a teammate. What did you do?"},
    {q:"Tell me about a project you're proud of and your specific role in it."},
    {q:"Tell me about a time you failed or made a mistake. What did you learn?"},
    {q:"Why do you want to work at this company?"}
  ]
};
