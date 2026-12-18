// Points a signal adds to a job's score when it passes. Negative = a penalty.
// Starting values from the first prototype run. Tune them against real postings, not by feel.
export const jobScoreWeights = {
  juniorTitle: 4, // junior, entry level, associate, intern in the title
  webTitle: 3, // web, frontend, developer, Shopify... in the title
  seniorTitle: -4, // senior, lead, staff, principal, architect, manager in the title
  fewYears: 3, // no years stated, or the smallest asked is 2 or less
  manyYears: -4, // the smallest asked is 4 or more
  skill: 2, // each profile skill found in the posting
};

// Where the years weights switch on.
export const yearsLimits = {
  fewMax: 2,
  manyMin: 4,
};
