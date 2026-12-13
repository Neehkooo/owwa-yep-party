import React from 'react';

/* ---------------------------------------------------------------- awards ---- */

/* The five awards and their weights come from OWWA_2026_Judging_Criteria.docx.
   Every criterion shows a maximum; the maxima of one award add up to 100. */

export const AWARDS = [
  {
    id: 'prom',
    name: 'Prom King and Queen',
    note: 'Elegance, confidence, sophistication and the spirit of the promenade.',
    prize: 'PHP 1,000 each · sash and crown',
    categories: [
      {id: 'male', label: 'Prom King'},
      {id: 'female', label: 'Prom Queen'},
    ],
    criteria: [
      {id: 'elegance', label: 'Elegance and Sophistication', hint: 'Refinement and appropriateness of attire.', max: 25},
      {id: 'presence', label: 'Confidence and Stage Presence', hint: 'Self-assurance, composure and runway presence.', max: 25},
      {id: 'poise', label: 'Poise and Grace', hint: 'Posture, movement, gestures and bearing.', max: 20},
      {id: 'theme', label: 'Adherence to Theme', hint: 'Promenade theme reflected in attire and presentation.', max: 15},
      {id: 'charisma', label: 'Charisma and Overall Impact', hint: 'Personality, charm and lasting impression.', max: 15},
    ],
  },
  {
    id: 'dressed',
    name: 'Best Dressed Duo',
    note: 'Two winners, judged one at a time: one male, one female.',
    prize: 'PHP 500 each · sash',
    categories: [
      {id: 'male', label: 'Best Dressed · Male'},
      {id: 'female', label: 'Best Dressed · Female'},
    ],
    criteria: [
      {id: 'style', label: 'Style and Elegance', hint: 'Sophistication and visual appeal of the outfit.', max: 30},
      {id: 'creativity', label: 'Creativity and Originality', hint: 'Uniqueness and individuality of the ensemble.', max: 25},
      {id: 'theme', label: 'Adherence to Theme', hint: 'Relevance to the promenade theme.', max: 20},
      {id: 'styling', label: 'Coordination and Styling', hint: 'Harmony of colours, accessories, footwear and grooming.', max: 15},
      {id: 'presentation', label: 'Overall Presentation', hint: 'Confidence in presenting the outfit.', max: 10},
    ],
  },
  {
    id: 'cotillion',
    name: 'Best in Cotillion King and Queen',
    note: 'Outstanding dance performance during the Grand Cotillion.',
    prize: 'PHP 500 each · sash',
    categories: [
      {id: 'male', label: 'Cotillion King'},
      {id: 'female', label: 'Cotillion Queen'},
    ],
    criteria: [
      {id: 'grace', label: 'Grace and Poise', hint: 'Posture, fluidity and refinement of movement.', max: 30},
      {id: 'timing', label: 'Musicality and Timing', hint: 'Synchronisation with rhythm and tempo.', max: 25},
      {id: 'execution', label: 'Execution of Choreography', hint: 'Accuracy, precision and consistency of steps.', max: 20},
      {id: 'partner', label: 'Partner Coordination', hint: 'Connection, synchronisation and harmony.', max: 15},
      {id: 'presence', label: 'Stage Presence', hint: 'Confidence, expression and performance appeal.', max: 10},
    ],
  },
  {
    id: 'star',
    name: 'Star of the Night',
    note: 'One memorable person, for positive presence and participation.',
    prize: 'PHP 500 · sash',
    categories: [{id: 'single', label: 'One winner'}],
    criteria: [
      {id: 'charisma', label: 'Charisma and Personality', hint: 'Charm, positive energy and engagement with others.', max: 30},
      {id: 'confidence', label: 'Confidence and Presence', hint: 'Confidence and composure.', max: 25},
      {id: 'participation', label: 'Participation and Engagement', hint: 'Enthusiasm and involvement in the activities.', max: 20},
      {id: 'presentation', label: 'Elegance and Presentation', hint: 'Overall presentation and appropriateness.', max: 15},
      {id: 'impression', label: 'Lasting Impression', hint: 'Memorable and positive impression.', max: 10},
    ],
  },
];

const DEFAULT_JUDGES = ['Judge 1', 'Judge 2', 'Judge 3'];

const KEYS = {
  judges: 'gala-judges:judges',
  candidates: 'gala-judges:candidates',
  scores: 'gala-judges:scores',
  ballots: 'gala-judges:ballots',
  voting: 'gala-judges:voting',
};

const read = (key, fallback) => {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const value = JSON.parse(raw);
    return value ?? fallback;
  } catch {
    return fallback;
  }
};

const save = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* private mode — the page still works until reload */
  }
};

const blankScores = (award) =>
  Object.fromEntries(award.criteria.map((c) => [c.id, null]));

const candidateKey = (awardId, category, name) =>
  `${awardId}:${category}:${name.trim().toLowerCase()}`;

const mean = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0);

const two = (n) => (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, '');

/* Ties: compare the highest weighted criterion first, then the next one. */
const weightOrder = (award) =>
  [...award.criteria].sort((a, b) => b.max - a.max).map((c) => c.id);

/* --------------------------------------------------------------- ranking ---- */

function rankAward(rows, award) {
  const order = weightOrder(award);
  return award.categories.map((category) => {
    const byCandidate = new Map();
    rows
      .filter((r) => r.awardId === award.id && r.category === category.id)
      .forEach((r) => {
        let entry = byCandidate.get(r.candidateId);
        if (!entry) {
          entry = {key: r.candidateId, name: r.candidate, rows: []};
          byCandidate.set(r.candidateId, entry);
        }
        entry.rows.push(r);
      });

    const list = [...byCandidate.values()].map((entry) => {
      const crit = {};
      award.criteria.forEach((c) => {
        crit[c.id] = mean(entry.rows.map((r) => Number(r.scores[c.id]) || 0));
      });
      return {
        ...entry,
        average: mean(entry.rows.map((r) => r.total)),
        crit,
        judges: entry.rows.map((r) => ({judge: r.judge, total: r.total})),
      };
    });

    list.sort((a, b) => {
      if (Math.abs(b.average - a.average) > 1e-9) return b.average - a.average;
      for (const id of order) {
        const diff = b.crit[id] - a.crit[id];
        if (Math.abs(diff) > 1e-9) return diff;
      }
      return a.name.localeCompare(b.name);
    });

    list.forEach((entry, i) => {
      entry.rank = i + 1;
      const prev = list[i - 1];
      const same =
        !!prev &&
        Math.abs(prev.average - entry.average) < 1e-9 &&
        order.every((id) => Math.abs(prev.crit[id] - entry.crit[id]) < 1e-9);
      entry.tie = same;
      if (same) {
        prev.tie = true;
        prev.panelDecides = true;
        entry.panelDecides = true;
      }
    });

    return {category, list};
  });
}

/* ------------------------------------------------------------------- csv ---- */

const csvCell = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
const csvTime = (iso) =>
  iso ? new Date(iso).toLocaleTimeString('en-PH', {hour: 'numeric', minute: '2-digit'}) : '';

function download(name, lines) {
  const blob = new Blob([lines.map((r) => r.map(csvCell).join(',')).join('\r\n')], {
    type: 'text/csv;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

function exportResults(rows) {
  const head = ['Award', 'Category', 'Rank', 'Candidate', 'Judges', 'Average'];
  const lines = [head];
  AWARDS.forEach((award) => {
    rankAward(rows, award).forEach(({category, list}) => {
      list.forEach((entry) => {
        lines.push([
          award.name,
          category.label,
          entry.rank,
          entry.name,
          entry.rows.length,
          two(entry.average),
        ]);
      });
    });
  });
  download('owwa-2026-judging-results.csv', lines);
}

function exportScores(rows) {
  const head = ['Award', 'Category', 'Candidate', 'Judge', 'Criterion scores', 'Total', 'Time'];
  const lines = [head];
  rows.forEach((r) => {
    const award = AWARDS.find((a) => a.id === r.awardId);
    const category = award?.categories.find((c) => c.id === r.category);
    const detail = award
      ? award.criteria.map((c) => `${c.label}: ${r.scores[c.id]}/${c.max}`).join('; ')
      : '';
    lines.push([award?.name || r.awardId, category?.label || r.category, r.candidate, r.judge, detail, r.total, csvTime(r.at)]);
  });
  download('owwa-2026-judge-scores.csv', lines);
}

function exportBallots(ballots) {
  const head = ['Attendee', 'Male vote', 'Female vote', 'Time'];
  download(
    'owwa-2026-peoples-choice-ballots.csv',
    [head].concat(ballots.map((b) => [b.attendee, b.male, b.female, csvTime(b.at)]))
  );
}

/* ------------------------------------------------------------------ page ---- */

const TABS = [
  {id: 'score', label: 'Score'},
  {id: 'results', label: 'Results'},
  {id: 'votes', label: "People's Choice"},
  {id: 'setup', label: 'Candidates & judges'},
];

export function JudgePage({event}) {
  const [judges, setJudges] = React.useState(() => {
    const list = read(KEYS.judges, DEFAULT_JUDGES);
    return Array.isArray(list) && list.length ? list : DEFAULT_JUDGES;
  });
  const [candidates, setCandidates] = React.useState(() => read(KEYS.candidates, {}));
  const [rows, setRows] = React.useState(() =>
    read(KEYS.scores, []).filter((r) => r && r.awardId && r.scores)
  );
  const [ballots, setBallots] = React.useState(() => read(KEYS.ballots, []));
  const [votingOpen, setVotingOpen] = React.useState(() => read(KEYS.voting, true));

  const [tab, setTab] = React.useState(() => {
    const list = read(KEYS.candidates, {});
    return Object.values(list).some((byCat) => Object.values(byCat).some((names) => names.length))
      ? 'score'
      : 'setup';
  });

  const [judge, setJudge] = React.useState('');
  const [awardId, setAwardId] = React.useState(AWARDS[0].id);
  const [category, setCategory] = React.useState(AWARDS[0].categories[0].id);
  const [pick, setPick] = React.useState('');
  const [scores, setScores] = React.useState(() => blankScores(AWARDS[0]));
  const [flash, setFlash] = React.useState('');
  const [resultAward, setResultAward] = React.useState(AWARDS[0].id);
  const [ballot, setBallot] = React.useState({attendee: '', male: '', female: ''});
  const [voteFlash, setVoteFlash] = React.useState('');

  const award = AWARDS.find((a) => a.id === awardId) || AWARDS[0];
  const names = (candidates[awardId] || {})[category] || [];
  const candidateName = pick;
  const maxTotal = award.criteria.reduce((n, c) => n + c.max, 0);
  const total = award.criteria.reduce((n, c) => n + (Number(scores[c.id]) || 0), 0);
  const ready =
    !!judge &&
    !!candidateName &&
    award.criteria.every((c) => scores[c.id] !== null && scores[c.id] !== undefined);

  const persistScores = (next) => {
    setRows(next);
    save(KEYS.scores, next);
  };

  const persistCandidates = (next) => {
    setCandidates(next);
    save(KEYS.candidates, next);
  };

  const chooseAward = (next) => {
    const found = AWARDS.find((a) => a.id === next) || AWARDS[0];
    setAwardId(found.id);
    setCategory(found.categories[0].id);
    setScores(blankScores(found));
    setPick('');
    setFlash('');
  };

  const chooseCategory = (next) => {
    setCategory(next);
    setPick('');
    setScores(blankScores(award));
    setFlash('');
  };

  const choosePick = (name) => {
    setPick(name);
    setScores(blankScores(award));
    setFlash('');
  };

  const setScore = (id, value) => {
    setScores((prev) => ({...prev, [id]: value}));
    setFlash('');
  };

  const submit = () => {
    if (!ready) return;
    const key = candidateKey(awardId, category, candidateName);
    const row = {
      judge,
      awardId,
      category,
      candidateId: key,
      candidate: candidateName,
      scores: {...scores},
      total,
      at: new Date().toISOString(),
    };
    const next = rows.filter(
      (r) =>
        !(
          r.judge === judge &&
          r.awardId === awardId &&
          r.category === category &&
          r.candidateId === key
        )
    );
    next.push(row);
    persistScores(next);
    const done = new Set(
      next
        .filter((r) => r.judge === judge && r.awardId === awardId && r.category === category)
        .map((r) => r.candidateId)
    ).size;
    setFlash(`Saved. ${candidateName} — ${total} / ${maxTotal}. ${done} of ${names.length} scored in ${award.categories.find((c) => c.id === category)?.label}.`);
    setPick('');
    setScores(blankScores(award));
  };

  const setCandidateLines = (id, cat, text) => {
    const list = text
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    persistCandidates({...candidates, [id]: {...(candidates[id] || {}), [cat]: list}});
  };

  const setJudgeList = (text) => {
    const list = text
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!list.length) return;
    setJudges(list);
    save(KEYS.judges, list);
  };

  const castBallot = () => {
    const attendee = ballot.attendee.trim();
    if (!votingOpen) return;
    if (!attendee || !ballot.male || !ballot.female) return;
    if (ballots.some((b) => b.attendee.trim().toLowerCase() === attendee.toLowerCase())) {
      setVoteFlash(`${attendee} already voted. One ballot per attendee.`);
      return;
    }
    const next = [...ballots, {...ballot, attendee, at: new Date().toISOString()}];
    setBallots(next);
    save(KEYS.ballots, next);
    setVoteFlash(`Ballot saved for ${attendee}.`);
    setBallot({attendee: '', male: '', female: ''});
  };

  const promCandidates = candidates.prom || {};
  const voteTally = (field, list) =>
    (list || [])
      .map((name) => ({name, count: ballots.filter((b) => b[field] === name).length}))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

  const maleTally = voteTally('male', promCandidates.male);
  const femaleTally = voteTally('female', promCandidates.female);
  const resultsAward = AWARDS.find((a) => a.id === resultAward) || AWARDS[0];
  const results = rankAward(rows, resultsAward);
  const scoredCount = rows.filter((r) => r.awardId === resultsAward.id).length;
  const nameCount = Object.values(candidates).reduce(
    (n, byCat) => n + Object.values(byCat).reduce((m, list) => m + list.length, 0),
    0
  );

  return (
    <main className="judge-page">
      <div className="judge-sheet">
        <p className="judge-brand">
          {event.host} · {event.year} Year-End Get Together
        </p>
        <h1 className="judge-title">Judges’ Score Sheet</h1>
        <p className="judge-part">A Promenade Night · {event.date.split('·')[0].trim()}</p>

        <div className="judge-tabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              className={tab === t.id ? 'is-on' : ''}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'score' ? (
          !judge ? (
            <section className="judge-block">
              <p className="judge-label">Who is scoring?</p>
              <div className="judge-names">
                {judges.map((n) => (
                  <button key={n} onClick={() => setJudge(n)}>
                    {n}
                  </button>
                ))}
              </div>
              <p className="judge-hint">
                Each judge scores on their own device, or one after the other on this one.
              </p>
            </section>
          ) : (
            <>
              <div className="judge-head">
                <span>
                  Judge <strong>{judge}</strong>
                </span>
                <button className="link-btn" onClick={() => setJudge('')}>
                  Change judge
                </button>
              </div>

              <p className="judge-label">Award</p>
              <div className="judge-chips">
                {AWARDS.map((a) => (
                  <button
                    key={a.id}
                    className={a.id === awardId ? 'is-on' : ''}
                    onClick={() => chooseAward(a.id)}
                  >
                    {a.name}
                  </button>
                ))}
              </div>

              {award.categories.length > 1 ? (
                <div className="judge-chips judge-chips--sub">
                  {award.categories.map((c) => (
                    <button
                      key={c.id}
                      className={c.id === category ? 'is-on' : ''}
                      onClick={() => chooseCategory(c.id)}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              ) : null}

              <p className="judge-label">Candidate</p>
              {names.length ? (
                <div className="judge-names judge-names--cand">
                  {names.map((n) => (
                    <button
                      key={n}
                      className={pick === n ? 'is-on' : ''}
                      onClick={() => choosePick(n)}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="judge-empty">
                  No names in this group yet.{' '}
                  <button className="link-btn" onClick={() => setTab('setup')}>
                    Add candidates
                  </button>
                </p>
              )}

              {pick ? (
                <>
                  <div className="crit-rows">
                    {award.criteria.map((c) => (
                      <div className="crit-row" key={c.id}>
                        <div className="crit-name">
                          <strong>
                            {c.label} <em className="crit-max">/ {c.max}</em>
                          </strong>
                          <em>{c.hint}</em>
                        </div>
                        <div className="crit-score">
                          <input
                            type="range"
                            min={0}
                            max={c.max}
                            step={1}
                            value={scores[c.id] ?? 0}
                            aria-label={c.label}
                            onChange={(e) => setScore(c.id, Number(e.target.value))}
                          />
                          <span
                            className={
                              scores[c.id] === null || scores[c.id] === undefined
                                ? 'crit-value is-empty'
                                : 'crit-value'
                            }
                          >
                            {scores[c.id] === null || scores[c.id] === undefined
                              ? '–'
                              : scores[c.id]}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <p className="judge-total">
                    Total <strong>{total}</strong> / {maxTotal}
                  </p>

                  <div className="judge-actions">
                    <button className="judge-submit" disabled={!ready} onClick={submit}>
                      Submit score
                    </button>
                  </div>
                  {!ready ? (
                    <p className="judge-hint">Move every slider to score all criteria.</p>
                  ) : null}
                  {flash ? <p className="judge-flash">{flash}</p> : null}
                </>
              ) : (
                <p className="judge-hint">Pick a candidate to open the score sheet.</p>
              )}
            </>
          )
        ) : null}

        {tab === 'results' ? (
          <section className="judge-block">
            <p className="judge-label">Award</p>
            <div className="judge-chips">
              {AWARDS.map((a) => (
                <button
                  key={a.id}
                  className={a.id === resultAward ? 'is-on' : ''}
                  onClick={() => setResultAward(a.id)}
                >
                  {a.name}
                </button>
              ))}
            </div>
            <p className="judge-hint">
              {resultsAward.note} Final score is the mean of the judge totals. Ties go to the
              highest weighted criterion; if still tied, the panel decides.
            </p>

            {results.map(({category, list}) => (
              <div className="judge-result" key={category.id}>
                <h2>{category.label}</h2>
                {list.length ? (
                  <div className="table-wrap">
                    <table className="judge-table">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Candidate</th>
                          <th>Judges</th>
                          <th>Average</th>
                          <th>Totals</th>
                        </tr>
                      </thead>
                      <tbody>
                        {list.map((entry) => (
                          <tr key={entry.key} className={entry.rank === 1 ? 'is-lead' : ''}>
                            <td>{entry.rank}</td>
                            <td>
                              {entry.name}
                              {entry.rank === 1 ? <span className="judge-badge">winner</span> : null}
                              {entry.panelDecides ? (
                                <span className="judge-badge judge-badge--tie">panel decides</span>
                              ) : null}
                            </td>
                            <td>{entry.rows.length}</td>
                            <td className="total">{two(entry.average)}</td>
                            <td className="judge-totals">
                              {entry.judges.map((j) => `${j.judge} ${j.total}`).join(' · ')}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="judge-empty">No scores for this category yet.</p>
                )}
              </div>
            ))}

            <div className="judge-actions">
              <button className="judge-submit" onClick={() => exportResults(rows)}>
                Download results
              </button>
              <button className="judge-ghost" onClick={() => exportScores(rows)}>
                Download every score
              </button>
            </div>
            <p className="judge-hint">
              {scoredCount} score rows on this device. Results stay private until the committee
              releases them.
            </p>
          </section>
        ) : null}

        {tab === 'votes' ? (
          <section className="judge-block">
            <h2 className="judge-h2">People’s Choice Award</h2>
            <p className="judge-hint">
              One ballot for each attendee: one male vote and one female vote. Voting opens after
              the Grand Promenade and closes at 7:15 PM. Highest valid votes win; a tie goes to the
              judges.
            </p>

            <label className="judge-toggle">
              <input
                type="checkbox"
                checked={votingOpen}
                onChange={(e) => {
                  setVotingOpen(e.target.checked);
                  save(KEYS.voting, e.target.checked);
                }}
              />
              <span>Voting is open</span>
            </label>

            {maleTally.length && femaleTally.length ? (
              <>
                <div className="vote-grid">
                  <label className="judge-field">
                    <span>Attendee name</span>
                    <input
                      value={ballot.attendee}
                      onChange={(e) => {
                        setBallot({...ballot, attendee: e.target.value});
                        setVoteFlash('');
                      }}
                      placeholder="Type the name on the list"
                    />
                  </label>
                  <label className="judge-field">
                    <span>Male vote</span>
                    <select
                      value={ballot.male}
                      onChange={(e) => setBallot({...ballot, male: e.target.value})}
                    >
                      <option value="">Choose a name</option>
                      {maleTally.map((m) => (
                        <option key={m.name} value={m.name}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="judge-field">
                    <span>Female vote</span>
                    <select
                      value={ballot.female}
                      onChange={(e) => setBallot({...ballot, female: e.target.value})}
                    >
                      <option value="">Choose a name</option>
                      {femaleTally.map((f) => (
                        <option key={f.name} value={f.name}>
                          {f.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="judge-actions">
                  <button
                    className="judge-submit"
                    disabled={!votingOpen || !ballot.attendee.trim() || !ballot.male || !ballot.female}
                    onClick={castBallot}
                  >
                    Cast ballot
                  </button>
                </div>
                {!votingOpen ? <p className="judge-hint">Voting is closed.</p> : null}
                {voteFlash ? <p className="judge-flash">{voteFlash}</p> : null}
              </>
            ) : (
              <p className="judge-empty">
                Add the Prom King and Prom Queen candidates first.{' '}
                <button className="link-btn" onClick={() => setTab('setup')}>
                  Add candidates
                </button>
              </p>
            )}

            <div className="vote-tally">
              <div>
                <h3>Male votes</h3>
                {maleTally.length ? (
                  maleTally.map((m, i) => (
                    <p key={m.name} className={i === 0 ? 'is-lead' : ''}>
                      <span>{m.name}</span>
                      <strong>{m.count}</strong>
                    </p>
                  ))
                ) : (
                  <p className="judge-empty">No votes yet.</p>
                )}
              </div>
              <div>
                <h3>Female votes</h3>
                {femaleTally.length ? (
                  femaleTally.map((f, i) => (
                    <p key={f.name} className={i === 0 ? 'is-lead' : ''}>
                      <span>{f.name}</span>
                      <strong>{f.count}</strong>
                    </p>
                  ))
                ) : (
                  <p className="judge-empty">No votes yet.</p>
                )}
              </div>
            </div>

            <div className="judge-actions">
              <button className="judge-ghost" onClick={() => exportBallots(ballots)}>
                Download ballots
              </button>
            </div>
          </section>
        ) : null}

        {tab === 'setup' ? (
          <section className="judge-block">
            <h2 className="judge-h2">Names</h2>
            <p className="judge-hint">
              Typed names stay on this device in the browser. {nameCount} candidate names saved.
            </p>

            <label className="judge-field">
              <span>Judges · one name per line · three is recommended</span>
              <textarea
                rows={3}
                defaultValue={judges.join('\n')}
                onChange={(e) => setJudgeList(e.target.value)}
              />
            </label>

            {AWARDS.map((a) =>
              a.categories.map((c) => (
                <label className="judge-field" key={`${a.id}-${c.id}`}>
                  <span>
                    {a.name} · {c.label}
                  </span>
                  <textarea
                    rows={4}
                    placeholder="One name per line"
                    defaultValue={((candidates[a.id] || {})[c.id] || []).join('\n')}
                    onChange={(e) => setCandidateLines(a.id, c.id, e.target.value)}
                  />
                </label>
              ))
            )}

            <p className="judge-hint">
              Weighted criteria: {AWARDS.map((a) => a.name).join(' · ')}. Each award totals 100
              points.
            </p>
          </section>
        ) : null}
      </div>
    </main>
  );
}
