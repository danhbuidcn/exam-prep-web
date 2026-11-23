# Plan v3: nhóm từ còn thiếu để đủ cho IELTS 7.0

Sinh bằng `node content/scripts/word-groups/build-plan-full.mjs` từ `content/vocab/batches/spec/` (không sửa tay: sửa spec rồi chạy lại). Kiểm tra: `node content/scripts/word-groups/check-plan.mjs content/vocab/batches/plan-v3.md`.

- Phần `roots-1`…`roots-4`: nhóm gốc từ của các gốc trong [`roots/plan-full.jsonl`](../../seed/vocab/roots/plan-full.jsonl) (worker `roots-N`).
- Phần `cov-1`…`cov-5`: phần còn lại của bảng từ trong phạm vi (worker `cov-N`): họ từ/chủ đề (xếp theo cấp rồi theo chữ cái nên cùng cấp, hay cùng gốc), cụm động từ (`phrasal`), từ nối (`linking`; loại `collocation`).
- Không từ nào trùng với plan-v2, nhóm đã viết, hay nhóm khác trong plan này.

## Gốc từ · roots-1 (30 nhóm)

Part: `roots-1`

| # | slug | type | cefr | topic | words |
| --- | --- | --- | --- | --- | --- |
| 1 | c1-general-root-aud-all | root | C1 | general | audible:adjective, audio:adjective, audition:noun, auditorium:noun, auditory:adjective, inaudible:adjective, audiovisual:adjective |
| 2 | c1-general-root-ann-all | root | C1 | general | biennial:adjective, centennial:adjective, millennium:noun, perennial:adjective, bicentennial:adjective, annuity:noun |
| 3 | c1-general-root-arch-all | root | C1 | general | monarch:noun, monarchy:noun, anarchy:noun, hierarchy:noun, patriarch:noun, architect:noun, architecture:noun, matriarch:noun |
| 4 | c1-general-root-art-all | root | C1 | general | artist:noun, artistic:adjective, artisan:noun, artifact:noun, artefact:noun, skilful:adjective |
| 5 | c1-general-root-astr-all | root | C1 | general | astronomy:noun, astronaut:noun, asterisk:noun, astrology:noun, astrologer:noun, constellation:noun, stellar:adjective |
| 6 | c1-general-root-ben-all | root | C1 | general | benefit:noun, benefactor:noun, benevolent:adjective, benign:adjective, bonanza:noun, beneficiary:noun |
| 7 | c1-general-root-bio-all | root | C1 | general | biologist:noun, biodiversity:noun, antibiotic:adjective, biosphere:noun, biotechnology:noun, autobiography:noun, biochemistry:noun |
| 8 | c1-general-root-cap-all | root | C1 | general | capture:noun, captive:noun, captivity:noun, captivate:verb, capacity:noun, capability:noun, incapable:adjective |
| 9 | c1-general-root-capit-all | root | C1 | general | capital:noun, capitalism:noun, capitalist:noun, decapitate:verb, capitalize:verb, chief:noun |
| 10 | c1-general-root-chron-all | root | C1 | general | chronic:adjective, chronology:noun, chronicle:noun, synchronize:verb, synchronise:verb, anachronism:noun, chronometer:noun |
| 11 | c1-general-root-circ-all | root | C1 | general | circle:verb, circular:adjective, circuit:noun, circulate:verb, circulation:noun, circus:noun, circumstance:noun, circumference:noun |
| 12 | c1-general-root-claim-all | root | C1 | general | claim:verb, exclaim:verb, proclaim:verb, acclaim:verb, exclamation:noun, proclamation:noun |
| 13 | c1-general-root-clud-all | root | C1 | general | include:verb, exclude:verb, exclusive:adjective, inclusive:adjective, seclude:verb, closure:noun, disclose:verb, enclose:verb |
| 14 | c1-general-root-cogn-all | root | C1 | general | recognise:verb, recognition:noun, cognitive:adjective, incognito:noun, ignore:verb, ignorance:noun, ignorant:adjective, notice:noun |
| 15 | c1-general-root-cord-all | root | C1 | general | cordial:adjective, accord:verb, record:verb, discord:noun, encouragement:noun, discourage:verb, cordially:adverb |
| 16 | c1-general-root-corp-all | root | C1 | general | corpse:noun, corps:noun, incorporate:verb, corporal:adjective, incorporated:adjective, corporeal:adjective |
| 17 | c1-general-root-cosm-all | root | C1 | general | cosmos:noun, cosmetic:adjective, cosmopolitan:noun, microcosm:noun, cosmic:adjective, cosmology:noun, cosmetics:noun |
| 18 | c1-general-root-cred-all | root | C1 | general | credit:noun, credible:adjective, credentials:noun, creed:noun, discredit:verb, credibility:noun, incredibly:adverb, accredit:verb |
| 19 | c1-general-root-curr-all | root | C1 | general | current:adjective, cursor:noun, occur:verb, recur:verb, discourse:noun, concurrent:adjective |
| 20 | c1-general-root-dem-all | root | C1 | general | epidemic:adjective, demographic:adjective, pandemic:adjective, endemic:adjective, demography:noun, demagogue:noun |
| 21 | c1-general-root-dom-all | root | C1 | general | domestic:adjective, dome:noun, domicile:noun, dominate:verb, dominant:adjective, domain:noun, domination:noun, predominant:adjective |
| 22 | c1-general-root-don-all | root | C1 | general | donate:verb, donation:noun, donor:noun, data:noun, date:verb, pardon:verb, condone:verb, antidote:noun |
| 23 | c1-general-root-equ-all | root | C1 | general | equal:noun, equator:noun, equivalent:adjective, equilibrium:noun, adequate:adjective, unequal:adjective |
| 24 | c1-general-root-err-all | root | C1 | general | error:noun, erroneous:adjective, erratic:adjective, aberration:noun, erroneously:adverb, err:verb |
| 25 | c1-general-root-fid-all | root | C1 | general | confide:verb, fidelity:noun, infidelity:noun, diffident:adjective, confidential:adjective, confidently:adverb, faith:noun |
| 26 | c1-general-root-fin-all | root | C1 | general | final:adjective, finite:adjective, definite:adjective, finance:verb, refine:verb, fine:noun, confine:verb |
| 27 | c1-general-root-flect-all | root | C1 | general | flexibility:noun, reflect:verb, reflection:noun, reflex:noun, inflexible:adjective, deflect:verb, flex:verb, reflective:adjective |
| 28 | c1-general-root-flu-all | root | C1 | general | fluency:noun, fluid:adjective, influence:verb, influential:adjective, fluctuate:verb, fluctuation:noun, affluent:adjective |
| 29 | c1-general-root-fort-all | root | C1 | general | comfort:noun, fortress:noun, fortify:verb, reinforce:verb, fortunate:adjective, force:verb, fortitude:noun, enforce:verb |
| 30 | c1-general-root-frag-all | root | C1 | general | fragile:adjective, fragment:noun, fracture:noun, fraction:noun, infringe:verb, refract:verb, fragmentation:noun, fractional:adjective |

## Gốc từ · roots-2 (30 nhóm)

Part: `roots-2`

| # | slug | type | cefr | topic | words |
| --- | --- | --- | --- | --- | --- |
| 1 | c1-general-root-fus-all | root | C1 | general | confuse:verb, confusion:noun, confusing:adjective, refuse:verb, fusion:noun, transfusion:noun, infuse:verb, diffuse:verb |
| 2 | c1-general-root-geo-all | root | C1 | general | geographical:adjective, geologist:noun, geometry:noun, geothermal:adjective, geopolitics:noun, geometric:adjective |
| 3 | c1-general-root-gest-all | root | C1 | general | digest:noun, digestion:noun, congestion:noun, exaggerate:noun, exaggeration:noun, register:verb |
| 4 | c1-general-root-grat-all | root | C1 | general | gratitude:noun, congratulations:noun, gratify:verb, ingratitude:noun, grace:noun, graceful:adjective, gracious:adjective |
| 5 | c1-general-root-greg-all | root | C1 | general | congregate:verb, gregarious:adjective, aggregate:noun, segregate:verb, segregation:noun, congregation:noun |
| 6 | c1-general-root-her-all | root | C1 | general | adhere:verb, adhesive:adjective, cohesive:adjective, cohesion:noun, hesitation:noun, hesitant:adjective, coherent:adjective, coherence:noun |
| 7 | c1-general-root-hydr-all | root | C1 | general | hydrogen:noun, hydrate:verb, dehydrate:verb, dehydration:noun, hydroelectric:adjective, hydraulic:adjective, hydrant:noun |
| 8 | c1-general-root-jud-all | root | C1 | general | judgment:noun, judgement:noun, judicial:adjective, judicious:adjective, adjudicate:verb, judiciary:noun |
| 9 | c1-general-root-junct-all | root | C1 | general | junction:noun, adjunct:noun, injunction:noun, joint:adjective, adjoin:verb, rejoin:verb, conjugate:verb |
| 10 | c1-general-root-lab-all | root | C1 | general | labour:noun, labor:noun, elaborate:verb, collaborate:verb, collaboration:noun, laborious:adjective, labourer:noun, collaborator:noun |
| 11 | c1-general-root-later-all | root | C1 | general | lateral:adjective, bilateral:adjective, unilateral:adjective, collateral:adjective, multilateral:adjective, equilateral:adjective |
| 12 | c1-general-root-lect-all | root | C1 | general | select:adjective, selection:noun, elect:verb, intellect:noun, neglect:noun, eligible:adjective |
| 13 | c1-general-root-lev-all | root | C1 | general | elevate:verb, elevation:noun, lever:noun, relieve:verb, relief:noun, relevant:adjective, relevance:noun, alleviate:verb |
| 14 | c1-general-root-lit-all | root | C1 | general | literate:adjective, literacy:noun, literary:adjective, literal:adjective, literally:adverb, illiterate:adjective, illiteracy:noun |
| 15 | c1-general-root-loc-all | root | C1 | general | local:adjective, locally:adverb, locate:verb, location:noun, allocate:verb, allocation:noun, relocate:verb, relocation:noun |
| 16 | c1-general-root-luc-all | root | C1 | general | lucid:adjective, elucidate:verb, translucent:adjective, illumination:noun, luminous:adjective, lunar:adjective, illustration:noun |
| 17 | c1-general-root-magn-all | root | C1 | general | magnify:verb, magnificent:adjective, magnitude:noun, magnate:noun, magnifying:noun, major:noun, majesty:noun, majestic:adjective |
| 18 | c1-general-root-mater-all | root | C1 | general | maternal:adjective, maternity:noun, matrimony:noun, material:noun, matter:verb, maternally:adverb |
| 19 | c1-general-root-medi-all | root | C1 | general | medium:adjective, media:noun, immediate:adjective, mediate:verb, mediation:noun, medieval:adjective, mediocre:adjective, Mediterranean:noun |
| 20 | c1-general-root-mens-all | root | C1 | general | measure:verb, measurement:noun, immense:adjective, speedometer:noun, kilometre:noun, symmetry:noun, perimeter:noun |
| 21 | c1-general-root-ment-all | root | C1 | general | mentally:adverb, comment:verb, mentality:noun, demented:adjective, monitor:verb, admonish:verb |
| 22 | c1-general-root-min-all | root | C1 | general | minimum:noun, minimize:verb, minimise:verb, diminish:verb, minimal:adjective, minimally:adverb, administer:verb |
| 23 | c1-general-root-mut-all | root | C1 | general | mutate:verb, mutation:noun, transmute:verb, commuter:noun, permutation:noun, immutable:adjective |
| 24 | c1-general-root-nav-all | root | C1 | general | navigate:verb, navigation:noun, naval:adjective, navigator:noun, nautical:adjective, aeronautics:noun |
| 25 | c1-general-root-neg-all | root | C1 | general | negative:adjective, negatively:adverb, negate:verb, negation:noun, renege:verb, negligible:adjective, negligence:noun |
| 26 | c1-general-root-nomin-all | root | C1 | general | nominate:verb, nomination:noun, nominal:adjective, nominee:noun, name:verb, synonym:noun, anonymous:adjective, pseudonym:noun |
| 27 | c1-general-root-numer-all | root | C1 | general | numerous:adjective, numeral:noun, enumerate:verb, innumerable:adjective, numeracy:noun, numerate:adjective |
| 28 | c1-general-root-oper-all | root | C1 | general | operate:verb, operator:noun, operational:adjective, cooperate:verb, cooperation:noun, cooperative:adjective, operative:adjective |
| 29 | c1-general-root-or-all | root | C1 | general | oral:adjective, orally:adverb, oration:noun, adoration:noun, oracle:noun, orator:noun, oratory:noun |
| 30 | c1-general-root-ord-all | root | C1 | general | order:verb, ordinary:adjective, ordinal:adjective, coordination:noun, subordinate:adjective, ordinarily:adverb, extraordinary:adjective, orderly:adjective |

## Gốc từ · roots-3 (30 nhóm)

Part: `roots-3`

| # | slug | type | cefr | topic | words |
| --- | --- | --- | --- | --- | --- |
| 1 | c1-general-root-orig-all | root | C1 | general | origin:noun, original:adjective, originally:adverb, originate:verb, originality:noun, aboriginal:adjective, orient:verb, orientation:noun |
| 2 | c1-general-root-pac-all | root | C1 | general | pacific:adjective, pacify:verb, pacifist:noun, peaceful:adjective, peacefully:adverb, pact:noun, appease:verb |
| 3 | c1-general-root-par-all | root | C1 | general | compare:verb, comparative:noun, comparable:adjective, peer:noun, disparity:noun, parity:noun, incomparable:adjective |
| 4 | c1-general-root-pass-all | root | C1 | general | pass:noun, passage:noun, compass:noun, passer:noun, bypass:noun, trespass:verb, encompass:verb |
| 5 | c1-general-root-pater-all | root | C1 | general | paternal:adjective, paternity:noun, patriot:noun, patriotic:adjective, patriotism:noun, compatriot:noun, patron:noun, patronage:noun |
| 6 | c1-general-root-path-all | root | C1 | general | sympathetic:adjective, empathy:noun, pathetic:adjective, apathy:noun, antipathy:noun, telepathy:noun |
| 7 | c1-general-root-pel-all | root | C1 | general | compel:verb, expel:verb, propel:verb, repel:verb, impulse:noun, pulse:noun, compulsory:adjective, expulsion:noun |
| 8 | c1-general-root-pop-all | root | C1 | general | popular:adjective, popularity:noun, popularly:adverb, populate:verb, unpopular:adjective, populous:adjective, depopulate:verb |
| 9 | c1-general-root-port-all | root | C1 | general | transport:noun, import:verb, export:noun, portable:adjective, support:noun, report:verb |
| 10 | c1-general-root-pot-all | root | C1 | general | potential:noun, potentially:adverb, potent:adjective, impotent:adjective, omnipotent:adjective, potency:noun |
| 11 | c1-general-root-prim-all | root | C1 | general | primary:adjective, prime:adjective, primitive:adjective, primate:noun, principal:noun, prior:adjective, priority:noun |
| 12 | b2-general-root-quest-all | root | B2 | general | question:verb, questionnaire:noun, require:verb, acquire:verb, acquisition:noun, inquire:verb, conquest:noun, exquisite:adjective |
| 13 | c1-general-root-radi-all | root | C1 | general | radiate:verb, radius:noun, radiant:adjective, radiator:noun, radioactive:adjective, radiology:noun |
| 14 | b2-general-root-rect-all | root | B2 | general | correct:verb, correction:noun, direct:adjective, direction:noun, erect:adjective, regular:adjective, regulate:verb, region:noun |
| 15 | c1-general-root-sacr-all | root | C1 | general | sacrifice:noun, sacrament:noun, sanctuary:noun, sanction:noun, saint:noun, sanctity:noun |
| 16 | c1-general-root-sult-all | root | C1 | general | resultant:adjective, consult:verb, consultation:noun, insult:noun, salient:adjective, assault:noun |
| 17 | c1-general-root-san-all | root | C1 | general | sane:adjective, sanity:noun, sanitary:adjective, sanitation:noun, insane:adjective, insanity:noun |
| 18 | c1-general-root-sed-all | root | C1 | general | sedentary:adjective, presidency:noun, resident:adjective, residence:noun, reside:verb, preside:verb, sediment:noun, subsidy:noun |
| 19 | c1-general-root-sequ-all | root | C1 | general | sequence:noun, consequently:adverb, subsequent:adjective, subsequently:adverb, consecutive:adjective, sequel:noun, persecute:verb, execute:verb |
| 20 | b2-general-root-sist-all | root | B2 | general | assist:verb, assistant:adjective, assistance:noun, resist:verb, resistance:noun, persist:verb, persistent:adjective, consist:verb |
| 21 | c1-general-root-sol-all | root | C1 | general | solo:adjective, solitary:adjective, isolate:verb, solitude:noun, desolate:adjective, sole:adjective, solely:adverb |
| 22 | c1-general-root-solv-all | root | C1 | general | resolution:noun, dissolve:verb, absolve:verb, solvent:noun, insoluble:adjective, solvable:adjective |
| 23 | c1-general-root-son-all | root | C1 | general | sonic:adjective, sonar:adjective, resonate:verb, resonance:noun, consonant:noun, unison:noun |
| 24 | c1-general-root-spec-all | root | C1 | general | specially:adverb, specialist:noun, specialise:verb, specific:adjective, specifically:adverb, specification:noun |
| 25 | c1-general-root-spons-all | root | C1 | general | response:noun, responsible:adjective, sponsor:noun, correspond:verb, correspondence:noun, spouse:noun |
| 26 | c1-general-root-stat-all | root | C1 | general | state:noun, stationary:adjective, status:noun, stable:adjective, stability:noun, establish:verb, establishment:noun |
| 27 | c1-general-root-strict-all | root | C1 | general | strictly:adverb, restrict:verb, restriction:noun, constrain:verb, constraint:noun, stringent:adjective, district:noun, strain:noun |
| 28 | c1-general-root-tact-all | root | C1 | general | contact:noun, tactile:adjective, tangible:adjective, intact:adjective, contagious:adjective, tact:noun, tactful:adjective, tangent:noun |
| 29 | b1-general-root-ten-all | root | B1 | general | contain:verb, container:noun, content:noun, maintenance:noun, obtain:verb, entertain:verb, entertainment:noun, continuous:adjective |
| 30 | c1-general-root-terr-all | root | C1 | general | territory:noun, territorial:adjective, terrain:noun, terrestrial:adjective, terrace:noun, extraterrestrial:adjective, subterranean:adjective |

## Gốc từ · roots-4 (31 nhóm)

Part: `roots-4`

| # | slug | type | cefr | topic | words |
| --- | --- | --- | --- | --- | --- |
| 1 | c1-general-root-test-all | root | C1 | general | test:verb, protest:verb, attest:verb, testament:noun, detest:verb, protester:noun |
| 2 | c1-general-root-tox-all | root | C1 | general | toxin:noun, intoxicate:verb, intoxication:noun, antitoxin:noun, detox:verb, toxicity:noun |
| 3 | b2-general-root-uni-all | root | B2 | general | unite:verb, united:adjective, unique:adjective, unit:noun, uniform:noun, unify:verb, universal:adjective |
| 4 | c1-general-root-val-all | root | C1 | general | value:verb, valid:adjective, validity:noun, invalid:adjective, available:adjective, availability:noun, prevail:verb |
| 5 | c1-general-root-vers-all | root | C1 | general | reverse:verb, version:noun, convert:verb, conversion:noun, diverse:adjective, diversity:noun, adverse:adjective, divert:verb |
| 6 | c1-general-root-voc-all | root | C1 | general | vocal:adjective, advocate:verb, advocacy:noun, vocation:noun, invoke:verb, provoke:verb, revoke:verb, evoke:verb |
| 7 | c1-general-root-vol-all | root | C1 | general | volunteer:noun, voluntary:adjective, voluntarily:adverb, volition:noun, malevolent:adjective, involuntary:adjective |
| 8 | c1-general-root-volv-all | root | C1 | general | revolve:verb, revolution:noun, revolutionary:adjective, involvement:noun, volume:noun, revolver:noun |
| 9 | c1-general-root-vor-all | root | C1 | general | devour:verb, voracious:adjective, carnivore:noun, herbivore:noun, omnivore:noun, voraciously:adverb, carnivorous:adjective |
| 10 | b2-general-root-act-all | root | B2 | general | act:noun, actively:adverb, reaction:noun, agent:noun, agency:noun, actual:adjective |
| 11 | c1-general-root-text-all | root | C1 | general | text:noun, textile:noun, texture:noun, context:noun, contextual:adjective, pretext:noun |
| 12 | c1-general-root-clin-all | root | C1 | general | incline:verb, recline:verb, inclination:noun, climax:noun, clinical:adjective, disinclined:adjective |
| 13 | c1-general-root-fig-all | root | C1 | general | figure:noun, configure:verb, figurative:adjective, disfigure:verb, transfigure:verb, fictional:adjective |
| 14 | c1-general-root-opt-all | root | C1 | general | option:noun, optional:adjective, optimism:noun, adoption:noun, optical:adjective, optician:noun, optimal:adjective |
| 15 | c1-general-root-plen-all | root | C1 | general | plenty:noun, plentiful:adjective, complete:adjective, completion:noun, implement:noun, supplement:noun, compliment:noun |
| 16 | c1-general-root-pris-all | root | C1 | general | imprison:verb, surprise:verb, comprehend:verb, comprehensive:adjective, apprehend:verb, enterprise:noun |
| 17 | c1-general-root-simil-all | root | C1 | general | similar:adjective, simulate:verb, simulation:noun, assimilate:verb, simultaneous:adjective, resemblance:noun |
| 18 | c1-general-root-scend-all | root | C1 | general | ascend:verb, descend:verb, transcend:verb, condescend:verb, ascent:noun, descent:noun, descendant:noun |
| 19 | c1-general-root-tempt-all | root | C1 | general | attempt:verb, tempt:verb, temptation:noun, tentative:adjective, tempted:adjective, tempting:adjective |
| 20 | c1-general-root-trud-all | root | C1 | general | intrude:verb, intrusion:noun, extrude:verb, protrude:verb, obtrude:verb, intruder:noun |
| 21 | c1-general-root-apt-all | root | C1 | general | adaptation:noun, adaptable:adjective, apt:adjective, aptitude:noun, adept:adjective, inept:adjective, adaptive:adjective |
| 22 | c1-general-root-lud-all | root | C1 | general | elude:verb, illusion:noun, allude:verb, delude:verb, ludicrous:adjective, allusion:noun, collusion:noun, prelude:noun |
| 23 | c1-general-root-merg-all | root | C1 | general | emerge:verb, emergence:noun, submerge:verb, immerse:verb, merge:verb, immersion:noun |
| 24 | c1-general-root-mod-all | root | C1 | general | model:noun, modern:adjective, modest:adjective, modification:noun, moderate:adjective, moderately:adverb, accommodate:verb, mode:noun |
| 25 | c1-general-root-pur-all | root | C1 | general | purify:verb, purity:noun, purge:verb, impurity:noun, purely:adverb, puritan:noun |
| 26 | c1-general-root-put-all | root | C1 | general | compute:verb, computing:noun, dispute:noun, reputation:noun, deputy:noun, amputate:verb, repute:noun, computation:noun |
| 27 | c1-general-root-rot-all | root | C1 | general | rotate:verb, rotation:noun, rotor:noun, rotary:adjective, roll:noun, control:noun |
| 28 | c1-general-root-stinct-all | root | C1 | general | distinct:adjective, distinguish:verb, distinctive:adjective, instinct:noun, extinguish:verb, instinctive:adjective |
| 29 | c1-general-root-ut-all | root | C1 | general | use:noun, usage:noun, useful:adjective, utility:noun, utilize:verb, utilise:verb, utensil:noun, abuse:noun |
| 30 | c1-general-root-neur-all | root | C1 | general | neuron:noun, neurology:noun, neurotic:adjective, neurologist:noun, neuroscience:noun, neural:adjective, neurosis:noun |
| 31 | c1-general-root-paed-all | root | C1 | general | paediatric:adjective, pediatrician:noun, pedagogy:noun, pedagogue:noun, encyclopaedia:noun, paediatrics:noun |

## Phủ từ còn thiếu · cov-1 (112 nhóm)

Part: `cov-1`

| # | slug | type | cefr | topic | words |
| --- | --- | --- | --- | --- | --- |
| 1 | c1-general-linking-contrast | collocation | C1 | general | yet:adverb, although:conjunction, though:conjunction, despite:preposition, conversely:adverb, whereas:conjunction, albeit:conjunction, notwithstanding:preposition |
| 2 | b2-general-linking-sequence | collocation | B2 | general | afterwards:adverb, provided:conjunction, unless:conjunction, whether:conjunction, alternatively:adverb, firstly:adverb, lastly:adverb, secondly:adverb |
| 3 | c1-general-phrasal-back-1 | collocation | C1 | general | back up:verb, break down:verb, break in:verb, bring back:verb, bring down:verb, bring up:verb, call back:verb |
| 4 | c1-general-phrasal-call-2 | collocation | C1 | general | call off:verb, calm down:verb, carry on:verb, carry out:verb, catch on:verb, check in:verb, close down:verb |
| 5 | c1-general-phrasal-come-3 | collocation | C1 | general | come back:verb, cut back:verb, cut down:verb, cut off:verb, depend on:verb, drop off:verb, drop out:verb |
| 6 | b2-general-phrasal-eat-4 | collocation | B2 | general | eat out:verb, end up:verb, fall over:verb, fight back:verb, figure out:verb, fill in:verb, find out:verb |
| 7 | c1-general-phrasal-fit-5 | collocation | C1 | general | fit in:verb, focus on:verb, get over:verb, give back:verb, give in:verb, give up:verb, go on:verb |
| 8 | c1-general-phrasal-go-6 | collocation | C1 | general | go over:verb, grow up:verb, hand in:verb, hand over:verb, hold back:verb, hold on:verb, join in:verb |
| 9 | c1-general-phrasal-lay-7 | collocation | C1 | general | lay off:verb, let down:verb, look back:verb, look over:verb, look up:verb, move in:verb, move on:verb |
| 10 | c1-general-phrasal-pay-8 | collocation | C1 | general | pay back:verb, pay off:verb, phase out:verb, pick up:verb, point out:verb, pull over:verb, put off:verb |
| 11 | c1-general-phrasal-put-9 | collocation | C1 | general | put on:verb, rely on:verb, result in:verb, run out:verb, set back:verb, set off:verb |
| 12 | b2-general-phrasal-set-10 | collocation | B2 | general | set up:verb, settle down:verb, show off:verb, slow down:verb, speed up:verb, start over:verb |
| 13 | c1-general-phrasal-take-11 | collocation | C1 | general | take in:verb, take off:verb, take on:verb, take over:verb, take up:verb, think over:verb |
| 14 | c1-general-phrasal-turn-12 | collocation | C1 | general | turn down:verb, turn off:verb, turn out:verb, win over:verb, work out:verb, write down:verb |
| 15 | a2-general-also-to-advanced | topic | A2 | general | also:adverb, so:conjunction, across:adverb, addition:noun, additional:adjective, adult:adjective, advanced:adjective |
| 16 | a2-general-adult-to-alarm-clock | topic | A2 | general | adult:noun, advantage:noun, affair:noun, after:adverb, aged:adjective, aisle:noun, alarm clock:noun |
| 17 | a2-general-alive-to-angel | topic | A2 | general | alive:adjective, all:adverb, allow:verb, alone:adjective, alright:adjective, amusement:noun, angel:noun |
| 18 | a2-general-alright-to-appearance | topic | A2 | general | alright:adverb, annoy:verb, anywhere:adverb, apart:adverb, apparently:adverb, appear:verb, appearance:noun |
| 19 | a2-general-appropriate-to-atom | topic | A2 | general | appropriate:adjective, area:noun, armed:adjective, around:adverb, asleep:adjective, association:noun, atom:noun |
| 20 | a2-general-attack-to-background | topic | A2 | general | attack:noun, automatic:adjective, automatically:adverb, average:adjective, award:noun, back:adjective, background:noun |
| 21 | a2-general-badminton-to-basic | topic | A2 | general | badminton:noun, balloon:noun, bank:verb, banking:noun, barbecue:noun, base:noun, basic:adjective |
| 22 | a2-general-basket-to-beginning | topic | A2 | general | basket:noun, batch:noun, bear:verb, beauty:noun, beg:verb, beginner:noun, beginning:noun |
| 23 | a2-general-being-to-blackboard | topic | A2 | general | being:noun, belong:verb, bench:noun, better:adverb, bit:noun, bite:noun, blackboard:noun |
| 24 | a2-general-blow-to-brainstorm | topic | A2 | general | blow:noun, board game:noun, bookshelf:noun, bookshop:noun, bother:verb, bra:noun, brainstorm:noun |
| 25 | a2-general-brake-to-businessman | topic | A2 | general | brake:noun, branch:noun, bug:noun, bulb:noun, burn:noun, bury:verb, businessman:noun |
| 26 | a2-general-businesswoman-to-car-park | topic | A2 | general | businesswoman:noun, cab:noun, call:verb, camp:verb, can:noun, capital letter:noun, car park:noun |
| 27 | a2-general-cassette-to-chain | topic | A2 | general | cassette:noun, cent:noun, center:noun, cereal:noun, certain:adjective, certainly:adverb, chain:noun |
| 28 | a2-general-chairman-to-chirp | topic | A2 | general | chairman:noun, chat:verb, check:verb, cheer:verb, chess:noun, chili:noun, chirp:noun |
| 29 | a2-general-classic-to-coast | topic | A2 | general | classic:adjective, clear:adjective, clearly:adverb, click:verb, clone:verb, clue:noun, coast:noun |
| 30 | a2-general-colorful-to-concentrate | topic | A2 | general | colorful:adjective, column:noun, comic:adjective, common:adjective, communicate:verb, communication:noun, concentrate:verb |
| 31 | a2-general-concern-to-convenient | topic | A2 | general | concern:noun, condition:noun, confused:adjective, contact:verb, continent:noun, convenience:noun, convenient:adjective |
| 32 | a2-general-cooler-to-countryside | topic | A2 | general | cooler:noun, copy:verb, correctly:adverb, cost:noun, count:verb, country:noun, countryside:noun |
| 33 | a2-general-cost-to-crisp | topic | A2 | general | cost:verb, cover:verb, crazy:adjective, cream:adjective, creature:noun, cricket:noun, crisp:noun |
| 34 | a2-general-criticize-to-curse | topic | A2 | general | criticize:verb, cross:noun, crowd:noun, crowded:adjective, crown:noun, cry:verb, curse:noun |
| 35 | a2-general-cross-to-delay | topic | A2 | general | cross:verb, daily:adverb, dancer:noun, dead:adjective, deep:adverb, deeply:adverb, delay:noun |
| 36 | a2-general-detail-to-difficulty | topic | A2 | general | detail:noun, developed:adjective, diamond:noun, diary:noun, die:verb, differently:adverb, difficulty:noun |
| 37 | a2-general-dinosaur-to-display | topic | A2 | general | dinosaur:noun, disadvantage:noun, disappear:verb, disappointing:adjective, discover:verb, dislike:noun, display:noun |
| 38 | a2-general-disturb-to-drill | topic | A2 | general | disturb:verb, doubt:noun, draw:noun, drawing:noun, dream:verb, dressed:adjective, drill:noun |
| 39 | a2-general-driver-s-license-to-earring | topic | A2 | general | driver's license:noun, drop:noun, drugstore:noun, duck:noun, dust:noun, early:adjective, earring:noun |
| 40 | a2-general-easily-to-end | topic | A2 | general | easily:adverb, east:adjective, editor:noun, education:noun, elsewhere:adverb, empty:adjective, end:verb |
| 41 | a2-general-east-to-especially | topic | A2 | general | east:adverb, ending:noun, enough:adverb, enter:verb, entrance:noun, envy:noun, especially:adverb |
| 42 | a2-general-east-to-express | topic | A2 | general | east:noun, even:adverb, ever:adverb, exactly:adverb, exist:verb, explanation:noun, express:noun |
| 43 | a2-general-expression-to-far | topic | A2 | general | expression:noun, extra:adjective, face:verb, fall:verb, familiar:adjective, fancy:adjective, far:adverb |
| 44 | a2-general-extra-to-fighter | topic | A2 | general | extra:adverb, fast food:noun, feather:noun, feature:noun, feel:noun, female:adjective, fighter:noun |
| 45 | a2-general-figure-to-flea | topic | A2 | general | figure:verb, film:noun, final:noun, first name:noun, fit:adjective, fix:noun, flea:noun |
| 46 | a2-general-float-to-fortunately | topic | A2 | general | float:noun, folder:noun, follow:verb, fool:noun, footballer:noun, forbid:verb, fortunately:adverb |
| 47 | a2-general-fortune-to-frighten | topic | A2 | general | fortune:noun, forward:adverb, frank:adjective, free:adverb, fresh:adjective, friendship:noun, frighten:verb |
| 48 | a2-general-front-to-gather | topic | A2 | general | front:noun, fry:noun, fully:adverb, function:verb, further:adjective, gas:noun, gather:verb |
| 49 | a2-general-gender-to-grocery-store | topic | A2 | general | gender:noun, given:adjective, globe:noun, granddad:noun, greatly:adverb, green:noun, grocery store:noun |
| 50 | a2-general-gun-to-happiness | topic | A2 | general | gun:noun, half-price:adjective, ham:noun, hand:verb, handicapped:adjective, handle:noun, happiness:noun |
| 51 | a2-general-half-price-to-help | topic | A2 | general | half-price:adverb, harm:verb, harmony:noun, hate:verb, head:verb, heavily:adverb, help:noun |
| 52 | a2-general-helpful-to-hug | topic | A2 | general | helpful:adjective, high school:noun, high:adverb, hockey:noun, home:adverb, host:noun, hug:verb |
| 53 | a2-general-human-to-imagination | topic | A2 | general | human:adjective, hunter:noun, ID card:noun, ID:noun, ill:adjective, image:noun, imagination:noun |
| 54 | a2-general-importance-to-instant | topic | A2 | general | importance:noun, importantly:adverb, in:adverb, inexpensive:adjective, injure:verb, inside:adverb, instant:adjective |
| 55 | a2-general-instrument-to-junk | topic | A2 | general | instrument:noun, interest:noun, international:adjective, IT:noun, jelly:noun, joy:noun, junk:noun |
| 56 | a2-general-kind-to-lane | topic | A2 | general | kind:adjective, kindly:adjective, kit:noun, knock:noun, lack:noun, land:verb, lane:noun |
| 57 | a2-general-latest-to-left | topic | A2 | general | latest:adjective, latter:adverb, laziness:noun, lead:noun, learner:noun, left-hand:adjective, left:adverb |
| 58 | a2-general-left-to-liberty | topic | A2 | general | left:noun, leisure:noun, lemon:noun, lend:verb, less:adverb, level:noun, liberty:noun |
| 59 | a2-general-license-to-lost | topic | A2 | general | license:verb, lie:verb, likely:adjective, load:noun, long:adverb, lose:verb, lost:adjective |
| 60 | a2-general-lot-to-make-up | topic | A2 | general | lot:noun, lover:noun, low:adjective, luckily:adverb, magic:adjective, mainly:adverb, make-up:noun |
| 61 | a2-general-low-to-mean | topic | A2 | general | low:adverb, maker:noun, male:noun, manner:noun, mark:noun, max:noun, mean:adjective |
| 62 | a2-general-mark-to-military | topic | A2 | general | mark:verb, meaning:noun, melon:noun, member:noun, method:noun, middle:noun, military:adjective |
| 63 | a2-general-mind-to-murder | topic | A2 | general | mind:verb, missing:adjective, mobile:adjective, most:adverb, MP3 player:noun, Ms.:noun, murder:noun |
| 64 | a2-general-mysterious-to-net | topic | A2 | general | mysterious:adjective, mystery:noun, national:adjective, native:adjective, necessary:adjective, need:verb, net:adjective |
| 65 | a2-general-next-to-off | topic | A2 | general | next:adverb, noisy:adjective, normal:adjective, north:adjective, noun:noun, oak:noun, off:adverb |
| 66 | a2-general-north-to-opposite | topic | A2 | general | north:adverb, offer:noun, olive oil:noun, Olympic:adjective, on:adverb, online:adverb, opposite:adjective |
| 67 | a2-general-north-to-pc | topic | A2 | general | north:noun, over:adverb, overseas:adverb, pack:noun, pal:noun, part:noun, PC:noun |
| 68 | a2-general-pea-to-perhaps | topic | A2 | general | pea:noun, pear:noun, pence:noun, penfriend:noun, perfectly:adverb, perfume:noun, perhaps:adverb |
| 69 | a2-general-physical-to-pleasing | topic | A2 | general | physical:adjective, physically:adverb, pile:noun, pilgrim:noun, pity:noun, playful:adjective, pleasing:adjective |
| 70 | a2-general-plural-to-possible | topic | A2 | general | plural:noun, point:verb, police officer:noun, police station:noun, policeman:noun, policewoman:noun, possible:adjective |
| 71 | a2-general-possibly-to-private | topic | A2 | general | possibly:adverb, post office:noun, post:verb, prepare:verb, pretty:adverb, print:verb, private:adjective |
| 72 | a2-general-pro-to-pursue | topic | A2 | general | pro:noun, probably:adverb, proper:adjective, public:noun, publish:verb, punctuation:noun, pursue:verb |
| 73 | a2-general-quality-to-range | topic | A2 | general | quality:noun, queen:noun, quick:adjective, racket:noun, raincoat:noun, raise:verb, range:noun |
| 74 | a2-general-rating-to-regularly | topic | A2 | general | rating:noun, ray:noun, reach:verb, recent:adjective, red:noun, refrigerator:noun, regularly:adverb |
| 75 | a2-general-relax-to-represent | topic | A2 | general | relax:verb, release:noun, remain:verb, rent:verb, repair:noun, reply:noun, represent:verb |
| 76 | a2-general-return-to-romantic | topic | A2 | general | return:noun, right-hand:adjective, right:noun, robin:noun, rock:noun, romance:noun, romantic:adjective |
| 77 | a2-general-rootword-to-running | topic | A2 | general | root:noun, round:adverb, royal:adjective, rugby:noun, ruin:verb, rumor:noun, running:noun |
| 78 | a2-general-rush-to-scientific | topic | A2 | general | rush:noun, safe:adjective, sake:noun, sample:noun, sandy:adjective, schoolchild:noun, scientific:adjective |
| 79 | a2-general-scream-to-senior | topic | A2 | general | scream:noun, search:noun, second:noun, seek:verb, seem:verb, send:verb, senior:adjective |
| 80 | a2-general-senior-to-shampoo | topic | A2 | general | senior:noun, separate:adjective, seriously:adverb, serve:verb, set:noun, sew:verb, shampoo:noun |
| 81 | a2-general-shape-to-short | topic | A2 | general | shape:noun, share:noun, shell:noun, shine:verb, shock:noun, shop assistant:noun, short:noun |
| 82 | a2-general-shot-to-simply | topic | A2 | general | shot:noun, shout:noun, show:noun, shut:verb, silently:adverb, silver:noun, simply:adverb |
| 83 | a2-general-single-to-ski | topic | A2 | general | single:adjective, singular:adjective, sitting room:noun, situation:noun, skate:noun, skateboarding:noun, ski:noun |
| 84 | a2-general-singular-to-so | topic | A2 | general | singular:noun, slave:noun, slide:noun, slim:adjective, smoothly:adverb, snowboarding:noun, so:adverb |
| 85 | a2-general-society-to-spaceship | topic | A2 | general | society:noun, somewhere:adverb, sound:noun, source:noun, south:adjective, space:noun, spaceship:noun |
| 86 | a2-general-sound-to-split | topic | A2 | general | sound:verb, south:adverb, speaker:noun, speed:noun, spill:verb, splash:verb, split:adjective |
| 87 | a2-general-south-to-strength | topic | A2 | general | south:noun, sports center:noun, spread:noun, square:noun, stand:verb, still:adverb, strength:noun |
| 88 | a2-general-strike-to-suitable | topic | A2 | general | strike:noun, strongly:adverb, stuff:noun, style:noun, sudden:adjective, suit:noun, suitable:adjective |
| 89 | a2-general-suit-to-sweetheart | topic | A2 | general | suit:verb, superlative:noun, sure:adverb, surprising:adjective, sweat:verb, sweet:noun, sweetheart:noun |
| 90 | a2-general-swimming-costume-to-tear | topic | A2 | general | swimming costume:noun, swimsuit:noun, symbol:noun, table tennis:noun, tap:noun, target:noun, tear:noun |
| 91 | a2-general-telephone-to-tie | topic | A2 | general | telephone:verb, terrorist:adjective, text:verb, third:adjective, thought:noun, tidy:adjective, tie:noun |
| 92 | a2-general-tights-to-track | topic | A2 | general | tights:noun, tip:noun, title:noun, toast:noun, tone:noun, tonight:noun, track:noun |
| 93 | a2-general-traffic-light-to-truly | topic | A2 | general | traffic light:noun, traffic:noun, trap:noun, traveler:noun, treasure:noun, trick:noun, truly:adverb |
| 94 | a2-general-try-to-unhappy | topic | A2 | general | try:verb, understand:verb, underwater:adjective, uneasy:adjective, unforgettable:adjective, unfortunately:adverb, unhappy:adjective |
| 95 | a2-general-unimportant-to-usual | topic | A2 | general | unimportant:adjective, unlike:adjective, unnecessary:adjective, unusual:adjective, up:adverb, used:adjective, usual:adjective |
| 96 | a2-general-verb-to-weekly | topic | A2 | general | verb:noun, view:noun, walking:noun, washing-up:noun, wealth:noun, web:noun, weekly:adverb |
| 97 | a2-general-weep-to-widely | topic | A2 | general | weep:noun, weigh:verb, well-known:adjective, west:adjective, whole:adjective, wide:adverb, widely:adverb |
| 98 | a2-general-west-to-writing | topic | A2 | general | west:adverb, wood:noun, worldwide:adverb, worry:verb, worse:adjective, worst:adjective, writing:noun |
| 99 | b1-general-west-to-abandon | topic | B1 | general | west:noun, worse:adverb, wrong:adverb, yeah:adverb, youth:noun, zone:noun, abandon:verb |
| 100 | b1-general-able-to-absent | topic | B1 | general | able:adjective, abnormal:adjective, aboard:adverb, aborigine:noun, above:adjective, absence:noun, absent:adjective |
| 101 | b1-general-absolute-to-accuracy | topic | B1 | general | absolute:adjective, absorb:verb, abundance:noun, abundant:adjective, accompany:verb, account:verb, accuracy:noun |
| 102 | b1-general-accurate-to-ad | topic | B1 | general | accurate:adjective, accurately:adverb, accuse:verb, accustom:verb, acknowledge:verb, acknowledgment:noun, ad:noun |
| 103 | b1-general-address-to-afterward | topic | B1 | general | address:verb, addressee:noun, administration:noun, admiration:noun, adorable:adjective, adviser:noun, afterward:adverb |
| 104 | b1-general-aid-to-aloud | topic | B1 | general | aid:noun, aim:noun, air conditioning:noun, air force:noun, alarm:verb, alike:adverb, aloud:adverb |
| 105 | b1-general-aid-to-animated | topic | B1 | general | aid:verb, alternative:adjective, amazed:adjective, amazing:adjective, amusing:adjective, angle:noun, animated:adjective |
| 106 | b1-general-alternative-to-anyhow | topic | B1 | general | alternative:noun, annoyance:noun, annoyed:adjective, ant:noun, anti:adjective, anxiously:adverb, anyhow:adverb |
| 107 | b1-general-ape-to-approval | topic | B1 | general | ape:noun, apparent:adjective, appeal:noun, appoint:verb, appreciation:noun, approach:noun, approval:noun |
| 108 | b1-general-approve-to-arrangement | topic | B1 | general | approve:verb, approximately:adverb, arise:verb, arithmetic:noun, arm:verb, arrange:verb, arrangement:noun |
| 109 | b1-general-arrest-to-attach | topic | B1 | general | arrest:noun, arrival:noun, arrow:noun, assistant:noun, associate:verb, Atlantic:adjective, attach:verb |
| 110 | b1-general-arrest-to-aware | topic | B1 | general | arrest:verb, attachment:noun, attain:verb, auxiliary:adjective, avenue:noun, award:verb, aware:adjective |
| 111 | b1-general-awesome-to-bare | topic | B1 | general | awesome:adjective, back:verb, bald:adjective, bang:verb, bank account:noun, bar:verb, bare:adjective |
| 112 | b1-general-barman-to-beast | topic | B1 | general | barman:noun, barrel:noun, base:verb, basin:noun, basis:noun, beard:noun, beast:noun |

## Phủ từ còn thiếu · cov-2 (111 nhóm)

Part: `cov-2`

| # | slug | type | cefr | topic | words |
| --- | --- | --- | --- | --- | --- |
| 1 | b1-general-beat-to-bent | topic | B1 | general | beat:verb, beautifully:adverb, bedside:noun, behalf:noun, behave:verb, beloved:adjective, bent:adjective |
| 2 | b1-general-besides-to-blame | topic | B1 | general | besides:preposition, bet:verb, bill:verb, bishop:noun, bite:verb, bitter:adjective, blame:noun |
| 3 | b1-general-bleed-to-bold | topic | B1 | general | bleed:verb, blend:verb, bless:verb, blessing:noun, block:verb, blush:noun, bold:adjective |
| 4 | b1-general-boldly-to-bother | topic | B1 | general | boldly:adverb, bomb:verb, book:verb, boom:noun, boot:noun, bore:verb, bother:noun |
| 5 | b1-general-bound-to-breath | topic | B1 | general | bound:adjective, bow:noun, branch:verb, brand-new:adjective, brass:noun, breakthrough:noun, breath:noun |
| 6 | b1-general-breathless-to-bronze | topic | B1 | general | breathless:adjective, breed:verb, breeding:noun, brief:adjective, briefly:adverb, broad:adjective, bronze:noun |
| 7 | b1-general-bubble-to-burn | topic | B1 | general | bubble:noun, bull:noun, bullet:noun, bump:verb, bunch:noun, bureau:noun, burn:verb |
| 8 | b1-general-burning-to-calmness | topic | B1 | general | burning:adjective, bust:verb, cabin:noun, cage:noun, caller:noun, calm:adjective, calmness:noun |
| 9 | b1-general-cancel-to-categorize | topic | B1 | general | cancel:verb, candle:noun, capture:verb, carriage:noun, cashpoint:noun, casual:adjective, categorize:verb |
| 10 | b1-general-category-to-characterize | topic | B1 | general | category:noun, CD-ROM:noun, central heating:noun, certainty:noun, channel:noun, characteristic:noun, characterize:verb |
| 11 | b1-general-charge-to-cheerful | topic | B1 | general | charge:verb, chariot:noun, charm:noun, chase:noun, chat show:noun, check-in counter:noun, cheerful:adjective |
| 12 | b1-general-chemical-to-classical | topic | B1 | general | chemical:noun, cherish:verb, chest of drawers:noun, choke:verb, Christian:adjective, claim:noun, classical:adjective |
| 13 | b1-general-classify-to-combine | topic | B1 | general | classify:verb, clear:verb, closely:adverb, coast:verb, collapse:noun, combination:noun, combine:verb |
| 14 | b1-general-command-to-complex | topic | B1 | general | command:noun, common sense:noun, commonly:adverb, companion:noun, compete:verb, complete:verb, complex:adjective |
| 15 | b1-general-concentration-to-connection | topic | B1 | general | concentration:noun, concerned:adjective, conduct:noun, confirm:verb, confirmation:noun, connect:verb, connection:noun |
| 16 | b1-general-conscious-to-consume | topic | B1 | general | conscious:adjective, conservative:adjective, considerable:adjective, consideration:noun, constantly:adverb, constitute:verb, consume:verb |
| 17 | b1-general-consumption-to-controversial | topic | B1 | general | consumption:noun, continual:adjective, continually:adverb, continuously:adverb, contrary:adjective, control:verb, controversial:adjective |
| 18 | b1-general-convey-to-courgette | topic | B1 | general | convey:verb, copyright:noun, counseling:noun, count:noun, counter:verb, countless:adjective, courgette:noun |
| 19 | b1-general-craft-to-cultural | topic | B1 | general | craft:noun, crash:noun, critic:noun, critical:adjective, crossing:noun, crow:noun, cultural:adjective |
| 20 | b1-general-curiously-to-dangerously | topic | B1 | general | curiously:adverb, curly:adjective, curve:noun, cut:noun, cycle:noun, damaged:adjective, dangerously:adverb |
| 21 | b1-general-dare-to-debris | topic | B1 | general | dare:verb, darkness:noun, dating:noun, daze:noun, deadly:adjective, deal:verb, debris:noun |
| 22 | b1-general-dedicate-to-delightful | topic | B1 | general | dedicate:verb, deed:noun, defense:noun, definitely:adverb, delay:verb, delight:noun, delightful:adjective |
| 23 | b1-general-deliver-to-desperate | topic | B1 | general | deliver:verb, demand:verb, dependent:adjective, deprive:verb, depth:noun, desire:noun, desperate:adjective |
| 24 | b1-general-devastate-to-directly | topic | B1 | general | devastate:verb, dial:noun, diaper:noun, dig:verb, diligence:noun, direct:verb, directly:adverb |
| 25 | b1-general-dirt-to-discovery | topic | B1 | general | dirt:noun, disagreement:noun, disappoint:verb, disappointment:noun, disastrous:adjective, discomfort:noun, discovery:noun |
| 26 | b1-general-dislike-to-disturbance | topic | B1 | general | dislike:verb, display:verb, distance:noun, distinctly:adverb, distribute:verb, distribution:noun, disturbance:noun |
| 27 | b1-general-dive-to-downward | topic | B1 | general | dive:noun, divide:noun, divine:adjective, DJ:noun, document:noun, dot:noun, downward:adjective |
| 28 | b1-general-doze-to-duty | topic | B1 | general | doze:noun, dramatic:adjective, drown:verb, dull:adjective, dustbin:noun, duty-free:adjective, duty:noun |
| 29 | b1-general-eager-to-ecstasy | topic | B1 | general | eager:adjective, eagerness:noun, earnest:adjective, eastern:adjective, eco:noun, economics:noun, ecstasy:noun |
| 30 | b1-general-edition-to-emphasize | topic | B1 | general | edition:noun, element:noun, eliminate:verb, embarrass:verb, embarrassment:noun, emphasis:noun, emphasize:verb |
| 31 | b1-general-enable-to-enjoyable | topic | B1 | general | enable:verb, encounter:noun, encouraging:adjective, endure:verb, engage:verb, Englishman:noun, enjoyable:adjective |
| 32 | b1-general-enjoyment-to-equipment | topic | B1 | general | enjoyment:noun, ensure:verb, entertainer:noun, enthusiast:noun, entire:adjective, entry:noun, equipment:noun |
| 33 | b1-general-escape-to-exact | topic | B1 | general | escape:verb, essence:noun, eternal:adjective, eternity:noun, even:adjective, evenly:adverb, exact:adjective |
| 34 | b1-general-exchange-rate-to-exit | topic | B1 | general | exchange rate:noun, exchange:verb, excitedly:adverb, excitement:noun, excuse:verb, existence:noun, exit:noun |
| 35 | b1-general-exit-to-extreme | topic | B1 | general | exit:verb, experience:verb, exploration:noun, explosion:noun, extent:noun, extra:noun, extreme:adjective |
| 36 | b1-general-eyesight-to-fair | topic | B1 | general | eyesight:noun, face to face:adverb, face-to-face:adjective, facility:noun, fade:verb, failure:noun, fair:noun |
| 37 | b1-general-fall-to-fasten | topic | B1 | general | fall:noun, fallen:adjective, fancy:noun, farther:adverb, farthest:adverb, fascinate:verb, fasten:verb |
| 38 | b1-general-fancy-to-fifth | topic | B1 | general | fancy:verb, favorable:adjective, fax:verb, feed:verb, fetch:verb, feverishly:adverb, fifth:noun |
| 39 | b1-general-fight-to-firm | topic | B1 | general | fight:verb, filling:noun, film-maker:noun, film:verb, filter:noun, fire station:noun, firm:adjective |
| 40 | b1-general-firmly-to-flunk | topic | B1 | general | firmly:adverb, first floor:noun, fit:verb, float:verb, flock:noun, flow:verb, flunk:verb |
| 41 | b1-general-fold-to-form | topic | B1 | general | fold:noun, folk:noun, fond:adjective, fondness:noun, fool:verb, forecast:noun, form:verb |
| 42 | b1-general-formally-to-freely | topic | B1 | general | formally:adverb, format:verb, former:adjective, forth:adverb, foundation:noun, fountain:noun, freely:adverb |
| 43 | b1-general-frequency-to-fund | topic | B1 | general | frequency:noun, frequent:adjective, friendliness:noun, fright:noun, frustration:noun, full-time:adverb, fund:verb |
| 44 | b1-general-furnish-to-gall | topic | B1 | general | furnish:verb, further:adverb, furthest:adverb, fuss:noun, future:adjective, gain:verb, gall:noun |
| 45 | b1-general-gallon-to-glance | topic | B1 | general | gallon:noun, gap:noun, gay:adjective, general:noun, genetically:adverb, genetics:noun, glance:noun |
| 46 | b1-general-glide-to-goddess | topic | B1 | general | glide:noun, glimpse:noun, global:adjective, glorious:adjective, glory:noun, go:noun, goddess:noun |
| 47 | b1-general-gorgeous-to-grouping | topic | B1 | general | gorgeous:adjective, grant:noun, graphic:adjective, grill:noun, groom:noun, group:verb, grouping:noun |
| 48 | b1-general-grant-to-handshake | topic | B1 | general | grant:verb, guide:noun, half:adverb, hand-held:adjective, handkerchief:noun, handle:verb, handshake:noun |
| 49 | b1-general-handy-to-hate | topic | B1 | general | handy:adjective, hanging:adjective, hardship:noun, harness:noun, hasty:adjective, hatch:noun, hate:noun |
| 50 | b1-general-hatred-to-heater | topic | B1 | general | hatred:noun, haunt:noun, haven:noun, healing:adjective, heart attack:noun, hearted:adjective, heater:noun |
| 51 | b1-general-heaven-to-highly | topic | B1 | general | heaven:noun, heavenly:adjective, height:noun, herd:noun, hidden:adjective, highlight:verb, highly:adverb |
| 52 | b1-general-hip-to-hope | topic | B1 | general | hip:noun, hit:noun, HIV:noun, holy:adjective, honestly:adverb, hop:noun, hope:verb |
| 53 | b1-general-horn-to-humor | topic | B1 | general | horn:noun, horrible:adjective, horrify:verb, household:noun, housework:noun, human:noun, humor:noun |
| 54 | b1-general-humorous-to-idol | topic | B1 | general | humorous:adjective, hunt:noun, hurriedly:adverb, hurt:adjective, hut:noun, identity card:noun, idol:noun |
| 55 | b1-general-hunt-to-independent | topic | B1 | general | hunt:verb, imaginary:adjective, imitate:verb, improper:adjective, improvement:noun, increasingly:adverb, independent:adjective |
| 56 | b1-general-indirectly-to-ink | topic | B1 | general | indirectly:adverb, individual:adjective, indoors:adverb, inhale:verb, initial:noun, initially:adverb, ink:noun |
| 57 | b1-general-innermost-to-interaction | topic | B1 | general | innermost:adjective, innovator:noun, instance:noun, intention:noun, intentionally:adverb, interact:verb, interaction:noun |
| 58 | b1-general-interest-to-involved | topic | B1 | general | interest:verb, internal:adjective, internationally:adverb, interval:noun, interviewee:noun, involuntarily:adverb, involved:adjective |
| 59 | b1-general-irritate-to-kindness | topic | B1 | general | irritate:verb, jewel:noun, joke:verb, kid:verb, killing:noun, kindly:adverb, kindness:noun |
| 60 | b1-general-kiss-to-latecomer | topic | B1 | general | kiss:verb, lab:noun, lamb:noun, land:noun, last:adverb, lasting:adjective, latecomer:noun |
| 61 | b1-general-last-to-least | topic | B1 | general | last:verb, launch:verb, lay:verb, lead:adjective, leading:adjective, lean:adjective, least:adverb |
| 62 | b1-general-length-to-light | topic | B1 | general | length:noun, level:adjective, liar:noun, lie:noun, lifeguard:noun, lift:noun, light:verb |
| 63 | b1-general-lift-to-limp | topic | B1 | general | lift:verb, lighter:noun, lightly:adverb, likeness:noun, limit:verb, limitation:noun, limp:verb |
| 64 | b1-general-link-to-lovingly | topic | B1 | general | link:noun, liquid:adjective, live:adjective, lodge:noun, logo:noun, loud:adverb, lovingly:adverb |
| 65 | b1-general-link-to-male | topic | B1 | general | link:verb, liquid:noun, magical:adjective, magician:noun, mail:verb, mailbox:noun, male:adjective |
| 66 | b1-general-marble-to-maximum | topic | B1 | general | marble:noun, march:noun, marked:adjective, mass:adjective, match:verb, mathematician:noun, maximum:adjective |
| 67 | b1-general-meaningful-to-mess | topic | B1 | general | meaningful:adjective, mechanical:adjective, meditate:verb, medium:noun, membership:noun, memorable:adjective, mess:noun |
| 68 | b1-general-middle-aged-to-model | topic | B1 | general | middle-aged:adjective, mile:noun, miracle:noun, mischief:noun, mislead:verb, misunderstanding:noun, model:adjective |
| 69 | b1-general-model-to-motherland | topic | B1 | general | model:verb, monk:noun, monster:noun, monthly:adverb, more:adverb, mosquito:noun, motherland:noun |
| 70 | b1-general-motor-to-narrow | topic | B1 | general | motor:noun, motto:noun, mount:noun, mountaintop:noun, mourn:verb, naked:adjective, narrow:adjective |
| 71 | b1-general-nationalist-to-newly | topic | B1 | general | nationalist:noun, near:adjective, nearby:adverb, ness:noun, net:noun, neutral:adjective, newly:adverb |
| 72 | b1-general-near-to-northeastern | topic | B1 | general | near:adverb, next door:adverb, nickname:noun, nod:noun, normally:adverb, northeast:adjective, northeastern:adjective |
| 73 | b1-general-northeast-to-nuclear | topic | B1 | general | northeast:noun, northern:adjective, northwest:adjective, northwestern:adjective, noticeable:adjective, nowhere:adverb, nuclear:adjective |
| 74 | b1-general-northwest-to-occupy | topic | B1 | general | northwest:noun, observation:noun, obvious:adjective, obviously:adverb, occasion:verb, occasional:adjective, occupy:verb |
| 75 | b1-general-offensive-to-organ | topic | B1 | general | offensive:adjective, officially:adverb, old-fashioned:adjective, onstage:adjective, opening:noun, opposite:noun, organ:noun |
| 76 | b1-general-organic-to-outweigh | topic | B1 | general | organic:adjective, organization:noun, out-of-date:adjective, outdoors:adverb, outline:verb, outward:adjective, outweigh:verb |
| 77 | b1-general-overjoyed-to-pace | topic | B1 | general | overjoyed:adjective, overnight:adjective, overwhelm:verb, overwhelming:adjective, owing:adjective, own:verb, pace:noun |
| 78 | b1-general-overnight-to-part-time | topic | B1 | general | overnight:adverb, packing:noun, palm:noun, paradise:noun, paralyze:verb, parking:noun, part-time:adverb |
| 79 | b1-general-passive-to-personally | topic | B1 | general | passive:adjective, past:adjective, patrol:noun, pause:noun, peculiar:adjective, permanently:adverb, personally:adverb |
| 80 | b1-general-pause-to-piety | topic | B1 | general | pause:verb, phantom:adjective, philosopher:noun, phoenix:noun, photocopy:noun, pick:noun, piety:noun |
| 81 | b1-general-pin-to-plastic | topic | B1 | general | pin:verb, pipe:noun, pit:noun, place:verb, plain:adjective, plan:verb, plastic:noun |
| 82 | b1-general-pleasantly-to-possess | topic | B1 | general | pleasantly:adverb, please:verb, pole:noun, politely:adverb, positive:adjective, positively:adverb, possess:verb |
| 83 | b1-general-possession-to-pregnant | topic | B1 | general | possession:noun, possessive:adjective, possibility:noun, pottery:noun, practical:adjective, prayer:noun, pregnant:adjective |
| 84 | b1-general-prepared-to-priest | topic | B1 | general | prepared:adjective, presence:noun, present:adjective, presentation:noun, press:noun, previous:adjective, priest:noun |
| 85 | b1-general-primarily-to-procrastination | topic | B1 | general | primarily:adverb, print:noun, privacy:noun, prize:noun, probability:noun, process:noun, procrastination:noun |
| 86 | b1-general-prominent-to-public-transport | topic | B1 | general | prominent:adjective, promise:verb, proof:noun, properly:adverb, prove:verb, pub:noun, public transport:noun |
| 87 | b1-general-public-to-quality | topic | B1 | general | public:adjective, publicly:adverb, publisher:noun, pump:noun, push:noun, puzzle:noun, quality:adjective |
| 88 | b1-general-race-to-rare | topic | B1 | general | race:verb, rail:noun, rank:noun, rap:verb, rapid:adjective, rapidly:adverb, rare:adjective |
| 89 | b1-general-rational-to-refusal | topic | B1 | general | rational:adjective, razor:noun, reach:noun, reality:noun, recite:verb, recording:noun, refusal:noun |
| 90 | b1-general-regain-to-rely | topic | B1 | general | regain:verb, regard:verb, regional:adjective, relaxing:adjective, release:verb, reliable:adjective, rely:verb |
| 91 | b1-general-remainder-to-rest | topic | B1 | general | remainder:noun, remarkable:adjective, remembrance:noun, repeatedly:adverb, rescue:noun, reserve:noun, rest:noun |
| 92 | b1-general-rescue-to-rolling | topic | B1 | general | rescue:verb, retell:verb, reward:noun, rid:verb, riddle:verb, roadside:noun, rolling:adjective |
| 93 | b1-general-room-to-scare | topic | B1 | general | room:verb, round:adjective, rudely:adverb, runaway:noun, safeguard:noun, sand:noun, scare:verb |
| 94 | b1-general-round-to-score | topic | B1 | general | round:noun, scared:adjective, scary:adjective, scatter:verb, science fiction:noun, scope:noun, score:noun |
| 95 | b1-general-scratch-to-secretly | topic | B1 | general | scratch:noun, search:verb, seawater:noun, second-hand:adverb, second:adverb, secret:adjective, secretly:adverb |
| 96 | b1-general-seize-to-settle | topic | B1 | general | seize:verb, separation:noun, series:noun, serious:adjective, service:verb, setting:noun, settle:verb |
| 97 | b1-general-settlement-to-shame | topic | B1 | general | settlement:noun, severe:adjective, severely:adverb, sex:noun, shadow:verb, shadowy:adjective, shame:noun |
| 98 | b1-general-shameful-to-shocked | topic | B1 | general | shameful:adjective, shape:verb, sharp:adjective, sheer:adjective, sheet:noun, shelter:noun, shocked:adjective |
| 99 | b1-general-shocking-to-single | topic | B1 | general | shocking:adjective, shortly:adverb, sickness:noun, sign:verb, simplify:verb, simultaneously:adverb, single:noun |
| 100 | b1-general-sink-to-smell | topic | B1 | general | sink:verb, slight:noun, slightly:adverb, slip:noun, slot:noun, slow:adverb, smell:verb |
| 101 | b1-general-slow-to-someplace | topic | B1 | general | slow:verb, smile:verb, snowboard:noun, socially:adverb, soil:verb, somehow:adverb, someplace:adverb |
| 102 | b1-general-sometime-to-southwest | topic | B1 | general | sometime:adverb, sometimes:adverb, soothe:verb, sort:noun, soul:noun, southeast:adjective, southwest:adjective |
| 103 | b1-general-southeast-to-spoil | topic | B1 | general | southeast:noun, southwest:noun, speed:verb, spider:noun, spiral:adjective, split:noun, spoil:verb |
| 104 | b1-general-sponge-to-steady | topic | B1 | general | sponge:noun, sports:adjective, stall:noun, star:verb, stay:noun, steadily:adverb, steady:adjective |
| 105 | b1-general-stem-to-stream | topic | B1 | general | stem:verb, stick:verb, sticker:noun, sticky:adjective, storyteller:noun, strangely:adverb, stream:verb |
| 106 | b1-general-stricken-to-stun | topic | B1 | general | stricken:adjective, strike:verb, strip:noun, stripe:noun, stuck:adjective, stuffed:adjective, stun:verb |
| 107 | b1-general-stunning-to-sundial | topic | B1 | general | stunning:adjective, stupid:adjective, subconscious:adjective, substantial:adjective, substitute:noun, suddenly:adverb, sundial:noun |
| 108 | b1-general-superior-to-supposedly | topic | B1 | general | superior:adjective, superstition:noun, supply:noun, support:verb, supporter:noun, supportive:adjective, supposedly:adverb |
| 109 | b1-general-surely-to-swear | topic | B1 | general | surely:adverb, surprisingly:adverb, surround:verb, surrounding:adjective, suspicion:noun, swarm:noun, swear:verb |
| 110 | b1-general-swell-to-talk | topic | B1 | general | swell:verb, switch:noun, sword:noun, syndrome:noun, systematic:adjective, take:noun, talk:noun |
| 111 | b1-general-talkative-to-technique | topic | B1 | general | talkative:adjective, tank:noun, tape:verb, taste:noun, tear:verb, tease:noun, technique:noun |

## Phủ từ còn thiếu · cov-3 (111 nhóm)

Part: `cov-3`

| # | slug | type | cefr | topic | words |
| --- | --- | --- | --- | --- | --- |
| 1 | b1-general-technological-to-terrified | topic | B1 | general | technological:adjective, teen:noun, telegram:noun, teller:noun, terribly:adverb, terrific:adjective, terrified:adjective |
| 2 | b1-general-terror-to-tick | topic | B1 | general | terror:noun, thirst:verb, thorough:adjective, threatening:adjective, through:adverb, thump:verb, tick:noun |
| 3 | b1-general-tick-to-tiring | topic | B1 | general | tick:verb, tie:verb, tighten:verb, tightly:adverb, timely:adjective, tire:verb, tiring:adjective |
| 4 | b1-general-toothpaste-to-traditionally | topic | B1 | general | toothpaste:noun, top:adjective, toss:verb, total:adjective, touch:verb, trace:noun, traditionally:adverb |
| 5 | b1-general-tragic-to-trigger | topic | B1 | general | tragic:adjective, transitional:adjective, translate:verb, transportation:noun, treat:noun, tremble:verb, trigger:noun |
| 6 | b1-general-trim-to-twist | topic | B1 | general | trim:noun, triumph:noun, trouble:verb, trustworthy:adjective, turbulence:noun, turning:noun, twist:noun |
| 7 | b1-general-type-to-uncover | topic | B1 | general | type:verb, typical:adjective, typically:adverb, unafraid:adjective, unbelievable:adjective, uncontrollable:adjective, uncover:verb |
| 8 | b1-general-underage-to-unfit | topic | B1 | general | underage:adjective, underline:verb, underpants:noun, undo:verb, unexpectedly:adverb, unfairly:adverb, unfit:adjective |
| 9 | b1-general-unfold-to-unrelated | topic | B1 | general | unfold:verb, unfriendly:adjective, unheard:adjective, uninterested:adjective, uninteresting:adjective, unpredictable:adjective, unrelated:adjective |
| 10 | b1-general-unusually-to-upward | topic | B1 | general | unusually:adverb, unwanted:adjective, up-to-date:adjective, uplifted:adjective, upper:adjective, upstairs:noun, upward:adjective |
| 11 | b1-general-urge-to-vice | topic | B1 | general | urge:noun, vague:adjective, variety:noun, various:adjective, vegetarian:noun, vet:noun, vice:adjective |
| 12 | b1-general-view-to-waste | topic | B1 | general | view:verb, viewpoint:noun, violently:adverb, visa:noun, warmly:adverb, washbowl:noun, waste:adjective |
| 13 | b1-general-waste-to-westward | topic | B1 | general | waste:verb, wasteful:adjective, wax:noun, weakness:noun, weird:adjective, welcome:adjective, westward:adverb |
| 14 | b1-general-wax-to-willingness | topic | B1 | general | wax:verb, wetland:noun, while:noun, whole:noun, widespread:adjective, wildly:adverb, willingness:noun |
| 15 | b1-general-wing-to-worst | topic | B1 | general | wing:noun, wire:noun, wizard:adjective, wonder:noun, working:adjective, worn:adjective, worst:noun |
| 16 | b1-general-worth-to-wristwatch | topic | B1 | general | worth:adjective, worthwhile:adjective, worthy:adjective, wound:noun, wrap:noun, wrapping:noun, wristwatch:noun |
| 17 | b2-general-written-to-abruptly | topic | B2 | general | written:adjective, yell:noun, yet:conjunction, abandoned:adjective, abnormally:adverb, abolish:verb, abruptly:adverb |
| 18 | b2-general-absentee-to-achievable | topic | B2 | general | absentee:noun, accessibility:noun, accordingly:adverb, accumulate:verb, accusation:noun, ache:verb, achievable:adjective |
| 19 | b2-general-acute-to-administrative | topic | B2 | general | acute:adjective, addicted:adjective, additionally:adverb, adequately:adverb, adjustment:noun, administrate:verb, administrative:adjective |
| 20 | b2-general-adopted-to-affectionate | topic | B2 | general | adopted:adjective, adorn:verb, advance:noun, advancement:noun, adversely:adverb, adversity:noun, affectionate:adjective |
| 21 | b2-general-affectionately-to-alcoholic | topic | B2 | general | affectionately:adverb, affordable:adjective, ageless:adjective, agonize:verb, aim:verb, aircrew:noun, alcoholic:noun |
| 22 | b2-general-alcoholism-to-alternate | topic | B2 | general | alcoholism:noun, alert:verb, alliance:noun, ally:noun, alphabetical:adjective, alter:verb, alternate:verb |
| 23 | b2-general-altitude-to-analyse | topic | B2 | general | altitude:noun, amaze:verb, amazingly:adverb, ample:adjective, amplify:verb, amuse:verb, analyse:verb |
| 24 | b2-general-analyst-to-anticancer | topic | B2 | general | analyst:noun, anchor:noun, anchorage:noun, anchorman:noun, animate:verb, antiaircraft:adjective, anticancer:noun |
| 25 | b2-general-anticipate-to-appreciative | topic | B2 | general | anticipate:verb, anticipation:noun, antipollution:noun, antique:adjective, antistatic:adjective, appeal:verb, appreciative:adjective |
| 26 | b2-general-approach-to-armful | topic | B2 | general | approach:verb, appropriately:adverb, approximate:adjective, arch:noun, arctic:adjective, arena:noun, armful:noun |
| 27 | b2-general-arouse-to-assure | topic | B2 | general | arouse:verb, artificially:adverb, artistry:noun, assemble:verb, assembly:noun, assurance:noun, assure:verb |
| 28 | b2-general-astonish-to-attentive | topic | B2 | general | astonish:verb, astonishing:adjective, astonishment:noun, attached:adjective, attainable:adjective, attainment:noun, attentive:adjective |
| 29 | b2-general-attentively-to-authorize | topic | B2 | general | attentively:adverb, attractiveness:noun, attribute:noun, atypical:adjective, aubergine:noun, authoritative:adjective, authorize:verb |
| 30 | b2-general-await-to-bad-tempered | topic | B2 | general | await:verb, awe:noun, ax:noun, axis:noun, backup:noun, backward:adverb, bad-tempered:adjective |
| 31 | b2-general-badge-to-bankruptcy | topic | B2 | general | badge:noun, balance:verb, balanced:adjective, balky:adjective, ban:verb, banker:noun, bankruptcy:noun |
| 32 | b2-general-barbershop-to-beam | topic | B2 | general | barbershop:noun, bare:verb, bargain:verb, bartender:noun, bathhouse:noun, beagle:noun, beam:noun |
| 33 | b2-general-bearing-to-benefit | topic | B2 | general | bearing:noun, beat:noun, beautify:verb, bellow:verb, belongings:noun, bend:noun, benefit:verb |
| 34 | b2-general-benevolence-to-bind | topic | B2 | general | benevolence:noun, bestow:verb, bestseller:noun, bewilder:verb, bewilderment:noun, bidding:noun, bind:verb |
| 35 | b2-general-bio-to-blaze | topic | B2 | general | bio:noun, birdcage:noun, birthplace:noun, bitterly:adverb, blade:noun, blast:noun, blaze:noun |
| 36 | b2-general-blast-to-bloody | topic | B2 | general | blast:verb, blaze:verb, blend:noun, blindly:adverb, blindness:noun, blink:verb, bloody:adjective |
| 37 | b2-general-bloody-to-bold | topic | B2 | general | bloody:adverb, blooming:adjective, blur:verb, blurt:noun, blush:verb, boiling:adjective, bold:noun |
| 38 | b2-general-bolt-to-botany | topic | B2 | general | bolt:noun, bombard:noun, bookish:adjective, bookmark:verb, boost:noun, booth:noun, botany:noun |
| 39 | b2-general-bolt-to-bow | topic | B2 | general | bolt:verb, bothered:adjective, bothersome:adjective, bottle:verb, bounce:noun, bourbon:noun, bow:verb |
| 40 | b2-general-bracket-to-breakup | topic | B2 | general | bracket:noun, brag:noun, brake:verb, bravery:noun, breakable:adjective, breakdown:noun, breakup:noun |
| 41 | b2-general-breed-to-brother-in-law | topic | B2 | general | breed:noun, breezy:adjective, brewery:noun, broadcast:verb, broaden:verb, broadly:adverb, brother-in-law:noun |
| 42 | b2-general-browse-to-burden | topic | B2 | general | browse:verb, budget:adjective, bulimia:noun, bum:noun, bumper:noun, bun:noun, burden:verb |
| 43 | b2-general-bureaucracy-to-calmly | topic | B2 | general | bureaucracy:noun, burgle:verb, bustle:verb, butcher:verb, buzz:noun, cable:noun, calmly:adverb |
| 44 | b2-general-cane-to-carnival | topic | B2 | general | cane:noun, cannonball:noun, canon:noun, carbon monoxide:noun, cardboard:noun, carefree:adjective, carnival:noun |
| 45 | b2-general-carpool-to-catalyst | topic | B2 | general | carpool:noun, carve:verb, cascade:noun, cast:noun, casually:adverb, catalog:noun, catalyst:noun |
| 46 | b2-general-cast-to-cause | topic | B2 | general | cast:verb, catastrophe:noun, catastrophic:adjective, catchy:adjective, categorization:noun, catering:noun, cause:noun |
| 47 | b2-general-cease-to-chaotic | topic | B2 | general | cease:verb, centigrade:noun, certificate:noun, certification:noun, certify:verb, challenge:verb, chaotic:adjective |
| 48 | b2-general-characteristic-to-chew | topic | B2 | general | characteristic:adjective, chase:verb, cheat:verb, checkpoint:noun, cherished:adjective, cherry:noun, chew:verb |
| 49 | b2-general-chip-to-clerical | topic | B2 | general | chip:noun, chunk:noun, circuitry:noun, classic:noun, classification:noun, clearness:noun, clerical:adjective |
| 50 | b2-general-clog-to-collapse | topic | B2 | general | clog:verb, clothing:noun, coaching:noun, coalition:noun, coarse:adjective, cocoa:noun, collapse:verb |
| 51 | b2-general-colleague-to-commemorate | topic | B2 | general | colleague:noun, collector:noun, collocation:noun, coma:noun, comb:verb, comfortably:adverb, commemorate:verb |
| 52 | b2-general-commercial-to-competence | topic | B2 | general | commercial:noun, commonwealth:noun, communicative:adjective, compassion:noun, compassionate:adjective, compatible:adjective, competence:noun |
| 53 | b2-general-complexion-to-conceit | topic | B2 | general | complexion:noun, complexity:noun, comprehension:noun, compression:noun, compromise:verb, conceal:verb, conceit:noun |
| 54 | b2-general-conceivable-to-confront | topic | B2 | general | conceivable:adjective, concern:verb, concrete:adjective, conduct:verb, cone:noun, conferencing:noun, confront:verb |
| 55 | b2-general-concrete-to-constant | topic | B2 | general | concrete:noun, consciousness:noun, consequent:adjective, consistent:adjective, consolation:noun, console:verb, constant:adjective |
| 56 | b2-general-contemporary-to-convene | topic | B2 | general | contemporary:adjective, contempt:noun, content:adjective, contract:noun, contradictory:adjective, controversy:noun, convene:verb |
| 57 | b2-general-conveniently-to-cornet | topic | B2 | general | conveniently:adverb, converse:noun, convinced:adjective, cool:verb, cope:verb, cornerstone:noun, cornet:noun |
| 58 | b2-general-corona-to-counter | topic | B2 | general | corona:noun, correctness:noun, correspondent:noun, corresponding:adjective, costly:adjective, cough:noun, counter:noun |
| 59 | b2-general-countryman-to-craftsman | topic | B2 | general | countryman:noun, countrywide:adjective, courtesy:noun, cowardly:adjective, coziness:noun, crack:noun, craftsman:noun |
| 60 | b2-general-crack-to-criteria | topic | B2 | general | crack:verb, crease:noun, creepy:adjective, crew:noun, criminal:adjective, cripple:noun, criteria:noun |
| 61 | b2-general-critically-to-cruise | topic | B2 | general | critically:adverb, criticism:noun, crossly:adverb, crucial:adjective, cruelly:adverb, cruelty:noun, cruise:verb |
| 62 | b2-general-crystallize-to-curl | topic | B2 | general | crystallize:verb, cubism:noun, cuff:noun, culmination:noun, culturally:adverb, cure:verb, curl:noun |
| 63 | b2-general-cyberaddict-to-damn | topic | B2 | general | cyberaddict:noun, cybercafe:noun, cybercrime:noun, cyberpet:noun, cyberschool:noun, daft:adjective, damn:adjective |
| 64 | b2-general-damn-to-dear | topic | B2 | general | damn:adverb, darling:adjective, dash:noun, dated:adjective, daughter-in-law:noun, de facto:adjective, dear:noun |
| 65 | b2-general-darling-to-deck | topic | B2 | general | darling:noun, dearly:adverb, debit:verb, decay:verb, decent:adjective, decisive:adjective, deck:noun |
| 66 | b2-general-decomposition-to-deem | topic | B2 | general | decomposition:noun, decorate:verb, decoration:noun, decorative:adjective, dedication:noun, deduction:noun, deem:verb |
| 67 | b2-general-deep-to-deliberate | topic | B2 | general | deep:adjective, deer:noun, defeat:noun, defy:verb, dehumanize:verb, delegate:noun, deliberate:adjective |
| 68 | b2-general-deliberately-to-dental | topic | B2 | general | deliberately:adverb, delicacy:noun, delicately:adverb, demolish:verb, dense:adjective, densely:adverb, dental:adjective |
| 69 | b2-general-dependable-to-destiny | topic | B2 | general | dependable:adjective, designer:adjective, desirable:adjective, desire:verb, desktop:noun, desperation:noun, destiny:noun |
| 70 | b2-general-detach-to-developing | topic | B2 | general | detach:verb, detachment:noun, detailed:adjective, detect:verb, determined:adjective, determiner:noun, developing:adjective |
| 71 | b2-general-devote-to-dip | topic | B2 | general | devote:verb, devoted:adjective, diarrhea:noun, dignify:verb, dim:adjective, dime:noun, dip:verb |
| 72 | b2-general-diphtheria-to-discipline | topic | B2 | general | diphtheria:noun, disappearance:noun, disapproval:noun, disapprove:verb, discharge:noun, disciple:noun, discipline:noun |
| 73 | b2-general-disconnect-to-dispensable | topic | B2 | general | disconnect:verb, disgrace:noun, disguise:noun, disillusion:verb, disorderly:adjective, disorganized:adjective, dispensable:adjective |
| 74 | b2-general-disguise-to-distinguished | topic | B2 | general | disguise:verb, displace:verb, displeasure:noun, disposal:noun, disqualify:verb, dissident:noun, distinguished:adjective |
| 75 | b2-general-distortion-to-divorce | topic | B2 | general | distortion:noun, distressing:adjective, distributor:noun, diversion:noun, divided:adjective, division:noun, divorce:verb |
| 76 | b2-general-dock-to-doubly | topic | B2 | general | dock:noun, doom:noun, doorkeeper:noun, dorm:noun, dormitory:noun, double:noun, doubly:adverb |
| 77 | b2-general-double-to-draft | topic | B2 | general | double:verb, doubt:verb, dove:noun, down:adjective, downfall:noun, dowry:noun, draft:noun |
| 78 | b2-general-drain-to-dumb | topic | B2 | general | drain:noun, drapery:noun, dreamy:adjective, drinkable:adjective, droop:noun, duel:noun, dumb:adjective |
| 79 | b2-general-drain-to-economical | topic | B2 | general | drain:verb, dwarf:noun, dye:noun, ease:noun, eastward:adverb, ecologically:adverb, economical:adjective |
| 80 | b2-general-ease-to-electronically | topic | B2 | general | ease:verb, economist:noun, edit:noun, educated:adjective, educator:noun, elective:adjective, electronically:adverb |
| 81 | b2-general-edit-to-emphatically | topic | B2 | general | edit:verb, elegance:noun, elegantly:adverb, elemental:adjective, elite:noun, embrace:noun, emphatically:adverb |
| 82 | b2-general-employ-to-enduring | topic | B2 | general | employ:verb, encounter:verb, endeavor:noun, endlessly:adverb, endorse:verb, endurance:noun, enduring:adjective |
| 83 | b2-general-engagement-to-environmentally-friendly | topic | B2 | general | engagement:noun, engulf:verb, entertaining:adjective, enthusiastically:adverb, entitle:verb, environment:noun, environmentally friendly:adjective |
| 84 | b2-general-environmentally-to-estate | topic | B2 | general | environmentally:adverb, equal:verb, equate:verb, equip:verb, essayist:noun, essentially:adverb, estate:noun |
| 85 | b2-general-estimate-to-evil | topic | B2 | general | estimate:noun, estimated:adjective, eternally:adverb, evacuation:noun, everlasting:adjective, evidently:adverb, evil:adjective |
| 86 | b2-general-evil-to-exclamation-mark | topic | B2 | general | evil:noun, exactness:noun, exalt:verb, examinee:noun, excel:verb, excessive:adjective, exclamation mark:noun |
| 87 | b2-general-exclusion-to-exhibit | topic | B2 | general | exclusion:noun, exclusively:adverb, execution:noun, executive:adjective, exhaust:noun, exhaustion:noun, exhibit:verb |
| 88 | b2-general-executive-to-expert | topic | B2 | general | executive:noun, exile:noun, existing:adjective, expansion:noun, expected:adjective, experiment:verb, expert:adjective |
| 89 | b2-general-explode-to-extract | topic | B2 | general | explode:verb, exploit:verb, explorer:noun, explosive:adjective, export:verb, external:adjective, extract:noun |
| 90 | b2-general-explosive-to-faint | topic | B2 | general | explosive:noun, exultant:adjective, eyelash:noun, eyelid:noun, fabulous:adjective, facilities:noun, faint:verb |
| 91 | b2-general-falter-to-fascination | topic | B2 | general | falter:verb, fame:noun, familiarize:verb, fantastically:adverb, far:adjective, fascinated:adjective, fascination:noun |
| 92 | b2-general-fat-to-feat | topic | B2 | general | fat:noun, fatal:adjective, fate:noun, father-in-law:noun, fear:verb, fearsome:adjective, feat:noun |
| 93 | b2-general-feature-to-fighting | topic | B2 | general | feature:verb, fed up:adjective, fellow:adjective, female:noun, ferryboat:noun, fiber:noun, fighting:noun |
| 94 | b2-general-file-to-fingernail | topic | B2 | general | file:verb, filial:adjective, finance:noun, financially:adverb, fine:adverb, finely:adverb, fingernail:noun |
| 95 | b2-general-fine-to-first-person | topic | B2 | general | fine:verb, fire brigade:noun, fire:verb, firearm:noun, firmness:noun, first language:noun, first person:noun |
| 96 | b2-general-fit-to-flaw | topic | B2 | general | fit:noun, fixed:adjective, flame:noun, flap:verb, flash:noun, flat:adverb, flaw:noun |
| 97 | b2-general-flash-to-flip | topic | B2 | general | flash:verb, flawless:adjective, flax:noun, fleet:noun, flesh:noun, flexibly:adverb, flip:verb |
| 98 | b2-general-flutter-to-forcefully | topic | B2 | general | flutter:noun, focus:noun, follower:noun, folly:noun, fondly:adverb, foolishly:adverb, forcefully:adverb |
| 99 | b2-general-foreman-to-foul | topic | B2 | general | foreman:noun, foresee:verb, forestry:noun, formerly:adverb, formidable:adjective, forthcoming:adjective, foul:adjective |
| 100 | b2-general-found-to-free | topic | B2 | general | found:verb, fox:noun, fragrance:noun, frame:verb, framework:noun, freak:verb, free:verb |
| 101 | b2-general-friendly-to-functional | topic | B2 | general | friendly:adjective, frigate:noun, frontier:noun, frugal:adjective, fulfill:verb, fume:noun, functional:adjective |
| 102 | b2-general-functionality-to-gangster | topic | B2 | general | functionality:noun, fundamental:adjective, funk:noun, funky:adjective, furor:noun, gang:noun, gangster:noun |
| 103 | b2-general-gardener-to-generously | topic | B2 | general | gardener:noun, gasp:noun, gateway:noun, gaudy:adjective, gaze:noun, gear:noun, generously:adverb |
| 104 | b2-general-genius-to-glacis | topic | B2 | general | genius:noun, gently:adverb, genuine:adjective, genuinely:adverb, geographic:adjective, giveaway:noun, glacis:noun |
| 105 | b2-general-glare-to-goat | topic | B2 | general | glare:noun, gleam:noun, globally:adverb, glocal:adjective, glorify:verb, glow:noun, goat:noun |
| 106 | b2-general-godly-to-gracefulness | topic | B2 | general | godly:adjective, good:noun, goodwill:noun, gook:noun, gossip:verb, governmental:adjective, gracefulness:noun |
| 107 | b2-general-grade-to-grip | topic | B2 | general | grade:verb, grand:adjective, graphically:adverb, grasp:noun, greatness:noun, grin:noun, grip:noun |
| 108 | b2-general-gross-to-gulp | topic | B2 | general | gross:adjective, growing:adjective, grown-up:adjective, guarantee:verb, guard:verb, guideline:noun, gulp:noun |
| 109 | b2-general-grown-up-to-hammer | topic | B2 | general | grown-up:noun, gum:noun, gunshot:noun, guts:noun, gymnastic:adjective, habitant:noun, hammer:verb |
| 110 | b2-general-handicap-to-harmless | topic | B2 | general | handicap:noun, handicraft:noun, handrail:noun, hang:noun, hard drive:noun, harm:noun, harmless:adjective |
| 111 | b2-general-harrow-to-heap | topic | B2 | general | harrow:noun, haste:noun, hatching:noun, haunt:verb, haunting:adjective, headquarters:noun, heap:noun |

## Phủ từ còn thiếu · cov-4 (111 nhóm)

Part: `cov-4`

| # | slug | type | cefr | topic | words |
| --- | --- | --- | --- | --- | --- |
| 1 | b2-general-heap-to-highlight | topic | B2 | general | heap:verb, heartbreaking:adjective, heartwarming:adjective, helper:noun, hemp:noun, high-tech:adjective, highlight:noun |
| 2 | b2-general-hijack-to-hone | topic | B2 | general | hijack:noun, hint:noun, holder:noun, hollow:adjective, holocaust:noun, homeward:adjective, hone:noun |
| 3 | b2-general-hijack-to-hospitable | topic | B2 | general | hijack:verb, honor:verb, honorable:adjective, hood:noun, hook:noun, hospice:noun, hospitable:adjective |
| 4 | b2-general-hook-to-hover | topic | B2 | general | hook:verb, hospitality:noun, hospitalize:verb, housekeeper:noun, housemaster:noun, housewife:noun, hover:verb |
| 5 | b2-general-hug-to-humbug | topic | B2 | general | hug:noun, hugely:adverb, human rights:noun, humane:adjective, humanist:noun, humanize:verb, humbug:noun |
| 6 | b2-general-hunting-to-icon | topic | B2 | general | hunting:noun, hush:verb, hybrid:adjective, hygiene:noun, hyperbole:noun, iceman:noun, icon:noun |
| 7 | b2-general-icy-to-idolize | topic | B2 | general | icy:adjective, identical:adjective, identification:noun, identify:verb, idiot:noun, idle:adjective, idolize:verb |
| 8 | b2-general-imagery-to-implement | topic | B2 | general | imagery:noun, imitation:noun, immortality:noun, impatiently:adverb, imperative:noun, impermanent:adjective, implement:verb |
| 9 | b2-general-impolite-to-improbable | topic | B2 | general | impolite:adjective, impolitely:adverb, impossibility:noun, impressionism:noun, impressionist:noun, imprisonment:noun, improbable:adjective |
| 10 | b2-general-improperly-to-incentive | topic | B2 | general | improperly:adverb, improved:adjective, impulsive:adjective, inanimate:adjective, inborn:adjective, incense:noun, incentive:noun |
| 11 | b2-general-inch-to-index | topic | B2 | general | inch:verb, incur:verb, incurable:adjective, indebted:adjective, indent:verb, independently:adverb, index:noun |
| 12 | b2-general-indifferent-to-industrialize | topic | B2 | general | indifferent:adjective, indignity:noun, indispensable:adjective, individual:noun, indulge:verb, indulgent:adjective, industrialize:verb |
| 13 | b2-general-inert-to-inhabit | topic | B2 | general | inert:adjective, inexperienced:adjective, infected:adjective, inflammatory:adjective, inflate:verb, infringement:noun, inhabit:verb |
| 14 | b2-general-initial-to-instantly | topic | B2 | general | initial:adjective, injured:adjective, innate:adjective, innocently:adverb, inseparable:adjective, inside:adjective, instantly:adverb |
| 15 | b2-general-inside-to-intent | topic | B2 | general | inside:noun, instill:verb, institution:noun, instruct:verb, integrate:verb, intellectual:adjective, intent:adjective |
| 16 | b2-general-intellectual-to-intransitive | topic | B2 | general | intellectual:noun, interactive:adjective, interior:noun, interpersonal:adjective, interpreter:noun, intimate:adjective, intransitive:adjective |
| 17 | b2-general-intravenous-to-investor | topic | B2 | general | intravenous:adjective, invariable:adjective, invariably:adverb, inverted commas:noun, investigate:verb, investigator:noun, investor:noun |
| 18 | b2-general-invitingly-to-itch | topic | B2 | general | invitingly:adverb, irresistibly:adverb, irritating:adjective, irritation:noun, issue:verb, italicize:verb, itch:verb |
| 19 | b2-general-jam-to-junk-food | topic | B2 | general | jam:verb, jealously:adverb, jeweler:noun, jog:noun, joint:noun, jump:noun, junk food:noun |
| 20 | b2-general-juror-to-label | topic | B2 | general | juror:noun, keen:adjective, keeper:noun, knot:noun, knowingly:adverb, known:adjective, label:noun |
| 21 | b2-general-laborer-to-lark | topic | B2 | general | laborer:noun, lack:verb, lame:adjective, lance:noun, landlady:noun, lap:noun, lark:noun |
| 22 | b2-general-last-minute-to-leak | topic | B2 | general | last minute:noun, last-minute:adjective, later:adjective, latter:adjective, lawmaker:noun, layabout:noun, leak:noun |
| 23 | b2-general-leak-to-leek | topic | B2 | general | leak:verb, leap:noun, learning:noun, lease:noun, leash:noun, lecturer:noun, leek:noun |
| 24 | b2-general-legendary-to-leisurely | topic | B2 | general | legendary:adjective, legislate:verb, legislative:adjective, legislator:noun, legislature:noun, legitimate:adjective, leisurely:adverb |
| 25 | b2-general-lengthen-to-lifeless | topic | B2 | general | lengthen:verb, lengthy:adjective, level:verb, liberal:adjective, lick:verb, lid:noun, lifeless:adjective |
| 26 | b2-general-lighten-to-list | topic | B2 | general | lighten:verb, limb:noun, line:verb, liner:noun, ling:noun, linger:verb, list:verb |
| 27 | b2-general-listener-to-long-distance | topic | B2 | general | listener:noun, litter:noun, living:noun, load:verb, lobby:noun, loneliness:noun, long-distance:adjective |
| 28 | b2-general-long-term-to-madame | topic | B2 | general | long-term:adjective, loosely:adverb, lower:verb, luxury:adjective, lyrics:noun, madam:noun, madame:noun |
| 29 | b2-general-madness-to-manufacture | topic | B2 | general | madness:noun, maestro:noun, make:noun, malady:noun, mama:noun, manual:adjective, manufacture:noun |
| 30 | b2-general-manual-to-masseur | topic | B2 | general | manual:noun, margin:noun, mask:noun, mass:noun, massacre:noun, massage:noun, masseur:noun |
| 31 | b2-general-master-to-mean | topic | B2 | general | master:noun, mastery:noun, mate:noun, mature:adjective, mausoleum:noun, maximise:verb, mean:noun |
| 32 | b2-general-means-to-metric | topic | B2 | general | means:noun, mechanize:verb, mentor:noun, mercy:noun, mess:verb, messenger:noun, metric:adjective |
| 33 | b2-general-micro-to-microwave | topic | B2 | general | micro:noun, microcomputer:noun, micrometer:noun, microorganism:noun, microscopic:adjective, microscopy:noun, microwave:noun |
| 34 | b2-general-midst-to-miniature | topic | B2 | general | midst:noun, mighty:adjective, mill:noun, millimeter:noun, mimic:noun, mine:noun, miniature:adjective |
| 35 | b2-general-mint-to-modernize | topic | B2 | general | mint:noun, mistrustful:adjective, mix:noun, mobility:noun, mock:adjective, modernization:noun, modernize:verb |
| 36 | b2-general-mogul-to-mortify | topic | B2 | general | mogul:noun, mold:noun, moonscape:noun, moral:adjective, morally:adverb, mortar:noun, mortify:verb |
| 37 | b2-general-mother-in-law-to-muddy | topic | B2 | general | mother-in-law:noun, motorbike:noun, mount:verb, mournful:adjective, mover:noun, moving:adjective, muddy:adjective |
| 38 | b2-general-multiple-to-mutability | topic | B2 | general | multiple:adjective, mumble:noun, murmur:noun, muse:verb, musical:noun, mustache:noun, mutability:noun |
| 39 | b2-general-mutable-to-narrator | topic | B2 | general | mutable:adjective, mutter:noun, mutton:noun, mystify:verb, nano:noun, narcissistic:adjective, narrator:noun |
| 40 | b2-general-narrowly-to-needless | topic | B2 | general | narrowly:adverb, nationwide:adjective, native speaker:noun, neat:adjective, necessity:noun, need:noun, needless:adjective |
| 41 | b2-general-nationwide-to-newsworthy | topic | B2 | general | nationwide:adverb, needy:adjective, neither:adverb, nerve:noun, nerves:noun, netsurfer:noun, newsworthy:adjective |
| 42 | b2-general-nicely-to-nonprofessional | topic | B2 | general | nicely:adverb, nightclub:noun, nightmare:noun, nobleman:noun, nod:verb, non-smoking:adjective, nonprofessional:adjective |
| 43 | b2-general-northward-to-nut | topic | B2 | general | northward:adverb, nought:noun, nourish:verb, nourishment:noun, novelty:noun, nursery:noun, nut:noun |
| 44 | b2-general-nutshell-to-observer | topic | B2 | general | nutshell:noun, oath:noun, obedience:noun, obedient:adjective, obituary:noun, obligation:noun, observer:noun |
| 45 | b2-general-obsess-to-official | topic | B2 | general | obsess:verb, obsession:noun, obsessive:adjective, odd:adjective, offense:noun, offhand:adverb, official:noun |
| 46 | b2-general-offshore-to-organizer | topic | B2 | general | offshore:adjective, olive:noun, Olympia:noun, Olympiad:noun, openly:adverb, orchestral:adjective, organizer:noun |
| 47 | b2-general-original-to-outfit | topic | B2 | general | original:noun, ornament:noun, ounce:noun, outcome:noun, outdistance:verb, outdo:verb, outfit:noun |
| 48 | b2-general-outgrow-to-outrageous | topic | B2 | general | outgrow:verb, outing:noun, outline:noun, outlive:verb, outlook:noun, outrage:noun, outrageous:adjective |
| 49 | b2-general-outshine-to-overemphasize | topic | B2 | general | outshine:verb, outside:adjective, outwardly:adverb, overall:adverb, overboard:adverb, overbook:verb, overemphasize:verb |
| 50 | b2-general-outside-to-overthrow | topic | B2 | general | outside:noun, overlap:noun, overseas:adjective, overshadow:verb, oversize:adjective, overstep:verb, overthrow:verb |
| 51 | b2-general-overtime-to-packet | topic | B2 | general | overtime:adverb, overturn:verb, ow:noun, ox:noun, pa:noun, packed:adjective, packet:noun |
| 52 | b2-general-pad-to-paperless | topic | B2 | general | pad:noun, paintbrush:noun, pallet:noun, panel:noun, panic:verb, papaya:noun, paperless:adjective |
| 53 | b2-general-paratrooper-to-pastoral | topic | B2 | general | paratrooper:noun, part:verb, partisan:noun, partnership:noun, passionate:adjective, passionately:adverb, pastoral:adjective |
| 54 | b2-general-patch-to-peach | topic | B2 | general | patch:noun, patiently:adverb, pave:verb, paw:noun, pawnbroker:noun, pawnshop:noun, peach:noun |
| 55 | b2-general-peak-to-peel | topic | B2 | general | peak:noun, pearl:noun, pebble:noun, pedal:noun, pedantic:adjective, pee:verb, peel:noun |
| 56 | b2-general-peep-to-permeate | topic | B2 | general | peep:noun, peg:noun, penalize:verb, penetrate:verb, pentagon:noun, permanence:noun, permeate:verb |
| 57 | b2-general-perseverance-to-petrified | topic | B2 | general | perseverance:noun, persistence:noun, personification:noun, personify:verb, personnel:noun, persuasion:noun, petrified:adjective |
| 58 | b2-general-petty-to-picture | topic | B2 | general | petty:adjective, pH:noun, philosophical:adjective, photograph:verb, pi:noun, picky:adjective, picture:verb |
| 59 | b2-general-pillowcase-to-plague | topic | B2 | general | pillowcase:noun, pin:noun, pint:noun, piracy:noun, pirate:noun, pitch:verb, plague:noun |
| 60 | b2-general-planning-to-plus | topic | B2 | general | planning:noun, playmate:noun, plot:noun, plug:verb, plum:noun, plumber:noun, plus:noun |
| 61 | b2-general-point-of-view-to-politically | topic | B2 | general | point of view:noun, poison:verb, polar bear:noun, polio:noun, polish:noun, politeness:noun, politically:adverb |
| 62 | b2-general-polity-to-possessed | topic | B2 | general | polity:noun, ponder:verb, pop:verb, popularize:verb, portion:noun, posh:adjective, possessed:adjective |
| 63 | b2-general-postal-to-practically | topic | B2 | general | postal:adjective, potential:adjective, pound:verb, powder:verb, powerfully:adverb, practicality:noun, practically:adverb |
| 64 | b2-general-praise-to-predictive | topic | B2 | general | praise:verb, prance:noun, prawn:noun, predicament:noun, predicate:verb, predicative:adjective, predictive:adjective |
| 65 | b2-general-predictor-to-preliminary | topic | B2 | general | predictor:noun, prefect:noun, prehistoric:adjective, prehuman:noun, preindustrial:adjective, prejudge:verb, preliminary:adjective |
| 66 | b2-general-preoccupy-to-pretend | topic | B2 | general | preoccupy:verb, present:verb, presenter:noun, presidential:adjective, prestige:noun, prestigious:adjective, pretend:adjective |
| 67 | b2-general-preventive-to-privately | topic | B2 | general | preventive:adjective, previously:adverb, price:verb, priceless:adjective, prick:noun, prime minister:noun, privately:adverb |
| 68 | b2-general-privilege-to-profitable | topic | B2 | general | privilege:noun, probable:adjective, probe:noun, process:verb, professional:noun, profile:noun, profitable:adjective |
| 69 | b2-general-programmer-to-prompt | topic | B2 | general | programmer:noun, programming:noun, prohibit:verb, project:verb, prom:noun, prominence:noun, prompt:adjective |
| 70 | b2-general-prompt-to-proven | topic | B2 | general | prompt:noun, promptly:adverb, proposed:adjective, prose:noun, prosper:verb, proudly:adverb, proven:adjective |
| 71 | b2-general-prompt-to-punctual | topic | B2 | general | prompt:verb, proximity:noun, psychologically:adverb, publication:noun, publicize:verb, punch:noun, punctual:adjective |
| 72 | b2-general-punctuality-to-queer | topic | B2 | general | punctuality:noun, purchase:verb, purposeful:adjective, pursuit:noun, quarrel:noun, quarrelsome:adjective, queer:adjective |
| 73 | b2-general-quarrel-to-racist | topic | B2 | general | quarrel:verb, queue:verb, quiet:noun, quit:adjective, quotable:adjective, quote:noun, racist:noun |
| 74 | b2-general-quote-to-rag | topic | B2 | general | quote:verb, rack:noun, radical:noun, radically:adverb, radium:noun, rafter:noun, rag:noun |
| 75 | b2-general-ram-to-rate | topic | B2 | general | ram:noun, ramp:noun, range:verb, ranger:noun, rape:noun, rash:adjective, rate:verb |
| 76 | b2-general-rape-to-rear | topic | B2 | general | rape:verb, rattle:noun, ravage:noun, readily:adverb, real estate:noun, realization:noun, rear:adjective |
| 77 | b2-general-reasonably-to-recommendable | topic | B2 | general | reasonably:adverb, rebel:noun, rebellious:adjective, reckon:verb, recollect:verb, recollection:noun, recommendable:adjective |
| 78 | b2-general-rebel-to-referent | topic | B2 | general | rebel:verb, recommendation:noun, reconsider:verb, recreation:noun, redo:verb, reed:noun, referent:adjective |
| 79 | b2-general-refinery-to-rehearsal | topic | B2 | general | refinery:noun, refrain:noun, refresh:noun, refuge:noun, regard:noun, regardless:adverb, rehearsal:noun |
| 80 | b2-general-reinforcement-to-remark | topic | B2 | general | reinforcement:noun, relativity:noun, relaxation:noun, relay:noun, remaining:adjective, remains:noun, remark:noun |
| 81 | b2-general-reminder-to-replacement | topic | B2 | general | reminder:noun, rental:noun, reorganize:verb, repaint:noun, repertoire:noun, repetition:noun, replacement:noun |
| 82 | b2-general-reprint-to-retard | topic | B2 | general | reprint:noun, reprove:verb, research:verb, resident:noun, resonant:adjective, resume:verb, retard:verb |
| 83 | b2-general-retina-to-review | topic | B2 | general | retina:noun, retreat:noun, retrieve:verb, revelation:noun, revenge:noun, reverence:noun, review:verb |
| 84 | b2-general-retreat-to-riddle | topic | B2 | general | retreat:verb, revolutionize:verb, reward:verb, rhyme:verb, rhythmic:adjective, rib:noun, riddle:noun |
| 85 | b2-general-rider-to-rite | topic | B2 | general | rider:noun, righteousness:noun, rightly:adverb, rim:noun, rip:verb, risk:verb, rite:noun |
| 86 | b2-general-rival-to-roommate | topic | B2 | general | rival:noun, roam:noun, roast:adjective, rock:verb, rocket:noun, roll:verb, roommate:noun |
| 87 | b2-general-rosy-to-rubble | topic | B2 | general | rosy:adjective, round:verb, route:noun, row:verb, royalty:noun, rub:verb, rubble:noun |
| 88 | b2-general-ruinous-to-sail | topic | B2 | general | ruinous:adjective, rule:verb, rusty:adjective, sack:verb, sag:noun, sage:noun, sail:verb |
| 89 | b2-general-salesmanship-to-saving | topic | B2 | general | salesmanship:noun, salesperson:noun, saleswoman:noun, salon:noun, salty:adjective, sandstone:noun, saving:noun |
| 90 | b2-general-saw-to-scent | topic | B2 | general | saw:verb, say:noun, scan:verb, scandal:noun, scar:noun, scarlet:noun, scent:noun |
| 91 | b2-general-schedule-to-scratch | topic | B2 | general | schedule:verb, scheduled:adjective, scholasticism:noun, schoolgirl:noun, scientifically:adverb, scramble:verb, scratch:verb |
| 92 | b2-general-screen-to-seasonal | topic | B2 | general | screen:verb, screw:verb, scribble:noun, scrooge:noun, scythe:noun, seal:noun, seasonal:adjective |
| 93 | b2-general-second-person-to-selfless | topic | B2 | general | second person:noun, secondary:adjective, seesaw:noun, select:verb, self-confidence:noun, self-confident:adjective, selfless:adjective |
| 94 | b2-general-seller-to-servant | topic | B2 | general | seller:noun, sentence:verb, separate:verb, separately:adverb, serene:adjective, serial:adjective, servant:noun |
| 95 | b2-general-sexual-to-sharply | topic | B2 | general | sexual:adjective, sexy:adjective, shaken:adjective, Shakespearean:adjective, shaky:adjective, sharp:adverb, sharply:adverb |
| 96 | b2-general-shatter-to-shipwreck | topic | B2 | general | shatter:verb, shed:noun, shell:verb, shield:noun, shift:noun, shipping:noun, shipwreck:noun |
| 97 | b2-general-shock-to-short-term | topic | B2 | general | shock:verb, shooting:noun, shopkeeper:noun, shoplift:verb, shoplifter:noun, shoplifting:noun, short-term:adjective |
| 98 | b2-general-shortness-to-sigh | topic | B2 | general | shortness:noun, showbiz:noun, showcase:noun, shower:verb, shrink:noun, shrug:verb, sigh:verb |
| 99 | b2-general-silverware-to-skillful | topic | B2 | general | silverware:noun, simplification:noun, since:adverb, sincerity:noun, sister-in-law:noun, sketch:verb, skillful:adjective |
| 100 | b2-general-skillfully-to-slap | topic | B2 | general | skillfully:adverb, skim:verb, skip:verb, skylark:noun, skyward:adverb, slam:verb, slap:noun |
| 101 | b2-general-slash-to-smash | topic | B2 | general | slash:noun, slaughter:noun, slide:verb, slight:adjective, sliver:noun, sloppy:adjective, smash:verb |
| 102 | b2-general-smokestack-to-snore | topic | B2 | general | smokestack:noun, snap:verb, sneak:verb, sneer:noun, sneeze:verb, sniff:verb, snore:noun |
| 103 | b2-general-snowball-to-softness | topic | B2 | general | snowball:noun, so-called:adjective, soak:noun, soaked:adjective, soaking:adjective, socialize:verb, softness:noun |
| 104 | b2-general-soak-to-sonnet | topic | B2 | general | soak:verb, soil:noun, solidity:noun, soliloquy:noun, solo:adverb, son-in-law:noun, sonnet:noun |
| 105 | b2-general-solo-to-spa | topic | B2 | general | solo:noun, sophisticated:adjective, sort:verb, sound:adjective, southward:adverb, Soviet:noun, spa:noun |
| 106 | b2-general-span-to-specialty | topic | B2 | general | span:verb, spare:adjective, sparerib:noun, spark:noun, sparkling:adjective, sparrow:noun, specialty:noun |
| 107 | b2-general-spare-to-splatter | topic | B2 | general | spare:verb, speeder:noun, spellbound:adjective, spin:verb, spite:noun, splash:noun, splatter:noun |
| 108 | b2-general-split-to-spread | topic | B2 | general | split:verb, spokesman:noun, spokeswoman:noun, sponsor:verb, spot:verb, spray:noun, spread:verb |
| 109 | b2-general-spray-to-stagger | topic | B2 | general | spray:verb, spreadsheet:noun, spur:noun, squash:noun, stab:verb, stack:noun, stagger:noun |
| 110 | b2-general-squash-to-standby | topic | B2 | general | squash:verb, stain:noun, stake:noun, stammer:verb, stamp:verb, standard:adjective, standby:adjective |
| 111 | b2-general-stain-to-starving | topic | B2 | general | stain:verb, standstill:noun, stanza:noun, startle:verb, starvation:noun, starve:verb, starving:adjective |

## Phủ từ còn thiếu · cov-5 (111 nhóm)

Part: `cov-5`

| # | slug | type | cefr | topic | words |
| --- | --- | --- | --- | --- | --- |
| 1 | b2-general-state-to-stepfather | topic | B2 | general | state:adjective, statesman:noun, statewide:adverb, statistics:noun, steely:adjective, steer:verb, stepfather:noun |
| 2 | b2-general-state-to-stimulate | topic | B2 | general | state:verb, stepmother:noun, stern:adjective, stick:noun, stiff:adjective, stimulant:noun, stimulate:verb |
| 3 | b2-general-stimulation-to-store | topic | B2 | general | stimulation:noun, stink:verb, stitch:noun, stockpile:noun, stonework:noun, stopwatch:noun, store:verb |
| 4 | b2-general-straighten-to-stress | topic | B2 | general | straighten:verb, straightforward:adjective, strain:verb, strait:noun, strand:noun, strangle:verb, stress:verb |
| 5 | b2-general-striking-to-stuff | topic | B2 | general | striking:adjective, strip:verb, strive:verb, stroke:noun, struggle:verb, stubbornly:adverb, stuff:verb |
| 6 | b2-general-stylist-to-subside | topic | B2 | general | stylist:noun, subcontinent:noun, subculture:noun, subdivision:noun, subjunctive:noun, subplot:noun, subside:verb |
| 7 | b2-general-substance-to-superb | topic | B2 | general | substance:noun, substitute:verb, subtle:adjective, suck:verb, suffering:noun, suitably:adverb, superb:adjective |
| 8 | b2-general-superintendent-to-surveillance | topic | B2 | general | superintendent:noun, supernatural:adjective, supply:verb, surge:noun, surrender:verb, surroundings:noun, surveillance:noun |
| 9 | b2-general-suspicious-to-symbolic | topic | B2 | general | suspicious:adjective, suspiciously:adverb, swan:noun, sweep:verb, swift:adjective, swing:noun, symbolic:adjective |
| 10 | b2-general-swing-to-tag | topic | B2 | general | swing:verb, sympathize:verb, tablecloth:noun, tabloid:adjective, tack:verb, tackle:verb, tag:noun |
| 11 | b2-general-tail-to-taunt | topic | B2 | general | tail:noun, tame:adjective, tan:noun, tap:verb, tatter:noun, tattoo:noun, taunt:noun |
| 12 | b2-general-tease-to-terrifying | topic | B2 | general | tease:verb, teaspoon:noun, technical:adjective, technically:adverb, temporarily:adverb, tenderly:adverb, terrifying:adjective |
| 13 | b2-general-that-to-third-person | topic | B2 | general | that:adverb, theorist:noun, thereafter:adverb, thickly:adverb, thickness:noun, thinker:noun, third person:noun |
| 14 | b2-general-thirdly-to-tight | topic | B2 | general | thirdly:adverb, thirst:noun, thoroughly:adverb, though:adverb, thoughtless:adjective, thread:noun, tight:adverb |
| 15 | b2-general-tightrope-to-tiresome | topic | B2 | general | tightrope:noun, time:verb, timeliness:noun, timing:noun, tip:verb, tiredness:noun, tiresome:adjective |
| 16 | b2-general-toenail-to-trace | topic | B2 | general | toenail:noun, toil:verb, toll:noun, ton:noun, torch:noun, tortoiseshell:noun, trace:verb |
| 17 | b2-general-track-to-traitor | topic | B2 | general | track:verb, trade:verb, trader:noun, trail:verb, trailer:noun, trainer:noun, traitor:noun |
| 18 | b2-general-tramp-to-transitive | topic | B2 | general | tramp:noun, trample:noun, transfer:noun, transient:adjective, transistor:noun, transition:noun, transitive:adjective |
| 19 | b2-general-translation-to-treat | topic | B2 | general | translation:noun, translator:noun, transparent:adjective, transport:verb, traverse:noun, tread:verb, treat:verb |
| 20 | b2-general-tremor-to-trunk | topic | B2 | general | tremor:noun, trick:verb, trio:noun, trip:verb, tropic:adjective, troublesome:adjective, trunk:noun |
| 21 | b2-general-trust-to-turbulent | topic | B2 | general | trust:noun, trusty:adjective, truthful:adjective, truthfulness:noun, tug:noun, tunnel:noun, turbulent:adjective |
| 22 | b2-general-twinkle-to-unauthorized | topic | B2 | general | twinkle:noun, twisted:adjective, typhoid:noun, tyranny:noun, ultimate:adjective, unashamedly:adverb, unauthorized:adjective |
| 23 | b2-general-unavailable-to-unclearly | topic | B2 | general | unavailable:adjective, unaware:adjective, unbearable:adjective, unbeatable:adjective, unchanged:adjective, uncharacteristic:adjective, unclearly:adverb |
| 24 | b2-general-uncomfortably-to-undersea | topic | B2 | general | uncomfortably:adverb, uncommon:adjective, unconcerned:adjective, unconscious:adjective, underground:adjective, underneath:adverb, undersea:adjective |
| 25 | b2-general-underground-to-undressed | topic | B2 | general | underground:adverb, understandable:adjective, understanding:adjective, underwater:adverb, underwear:noun, undreamed:adjective, undressed:adjective |
| 26 | b2-general-understanding-to-ungodly | topic | B2 | general | understanding:noun, unease:noun, uneasily:adverb, unenthusiastic:adjective, uneven:adjective, unfashionable:adjective, ungodly:adjective |
| 27 | b2-general-unhappiness-to-unload | topic | B2 | general | unhappiness:noun, unhelpful:adjective, unimaginably:adverb, unjustly:adverb, unkind:adjective, unlimited:adjective, unload:verb |
| 28 | b2-general-unlock-to-unsafe | topic | B2 | general | unlock:verb, unmistakable:adjective, unmistakably:adverb, unnatural:adjective, unofficial:adjective, unrest:noun, unsafe:adjective |
| 29 | b2-general-unselfish-to-untie | topic | B2 | general | unselfish:adjective, unstoppable:adjective, unsuitable:adjective, unsure:adjective, untalented:adjective, unthinkably:adverb, untie:verb |
| 30 | b2-general-untreated-to-upright | topic | B2 | general | untreated:adjective, untrimmed:adjective, unusualness:noun, unworldly:adjective, update:noun, upgrade:noun, upright:adjective |
| 31 | b2-general-upright-to-valentine | topic | B2 | general | upright:adverb, upset:verb, upside down:adjective, urgently:adverb, usher:verb, utter:verb, valentine:noun |
| 32 | b2-general-upside-down-to-verse | topic | B2 | general | upside down:adverb, vanish:verb, vanity:noun, variation:noun, varied:adjective, venue:noun, verse:noun |
| 33 | b2-general-verse-to-vigor | topic | B2 | general | verse:verb, very:adjective, veteran:noun, vibrate:verb, vibration:noun, viewer:noun, vigor:noun |
| 34 | b2-general-vigorous-to-voter | topic | B2 | general | vigorous:adjective, vigorously:adverb, violate:verb, virtual reality:noun, vocalist:noun, vomit:noun, voter:noun |
| 35 | b2-general-vow-to-want | topic | B2 | general | vow:noun, waist:noun, wait:noun, walkabout:noun, walker:noun, wallboard:noun, want:noun |
| 36 | b2-general-warship-to-weave | topic | B2 | general | warship:noun, water:verb, waterproof:adjective, weakly:adverb, wearisome:adjective, weary:adjective, weave:noun |
| 37 | b2-general-wed-to-western | topic | B2 | general | wed:verb, welcome:noun, well-balanced:adjective, well-built:adjective, well-organized:adjective, well-paid:adjective, western:adjective |
| 38 | b2-general-whip-to-will | topic | B2 | general | whip:verb, whiskey:noun, whisper:verb, whistle:verb, widen:verb, width:noun, will:noun |
| 39 | b2-general-willingly-to-wipe | topic | B2 | general | willingly:adverb, win:noun, wind:verb, winding:adjective, windshield:noun, wink:noun, wipe:verb |
| 40 | b2-general-wire-to-woodcarving | topic | B2 | general | wire:verb, wit:noun, withdraw:verb, withdrawal:noun, witness:noun, wondrous:adjective, woodcarving:noun |
| 41 | b2-general-wordlessly-to-wornout | topic | B2 | general | wordlessly:adverb, workbench:noun, worktable:noun, worldly:adjective, worldview:noun, worldwide:adjective, wornout:adjective |
| 42 | b2-general-worrying-to-x-ray | topic | B2 | general | worrying:adjective, worse:noun, worst:adverb, wound:verb, wreck:noun, wrongly:adverb, X-ray:noun |
| 43 | b2-general-yawn-to-zoom | topic | B2 | general | yawn:noun, yell:verb, yield:verb, youthful:adjective, yummy:adjective, zip:noun, zoom:noun |
| 44 | c1-general-abduct-to-aerobic | topic | C1 | general | abduct:verb, acronym:noun, activate:verb, adjacent:adjective, adulthood:noun, aerial:adjective, aerobic:adjective |
| 45 | c1-general-aerodynamic-to-anthropologist | topic | C1 | general | aerodynamic:adjective, aerospace:noun, aggravate:verb, amend:verb, antecedent:adjective, antenatal:adjective, anthropologist:noun |
| 46 | c1-general-anthropology-to-append | topic | C1 | general | anthropology:noun, antibody:noun, anticlockwise:adverb, antiseptic:adjective, antisocial:adjective, antiwar:adjective, append:verb |
| 47 | c1-general-aquaculture-to-atheist | topic | C1 | general | aquaculture:noun, aquarium:noun, aquatic:adjective, aqueduct:noun, arbitrary:adjective, arrogance:noun, atheist:noun |
| 48 | c1-general-atmospheric-to-autocracy | topic | C1 | general | atmospheric:adjective, auspicious:adjective, authentic:adjective, authorise:verb, authoritarian:adjective, authorship:noun, autocracy:noun |
| 49 | c1-general-autocratic-to-autopilot | topic | C1 | general | autocratic:adjective, autograph:noun, automate:verb, automobile:noun, autonomous:adjective, autonomy:noun, autopilot:noun |
| 50 | c1-general-beware-to-binoculars | topic | C1 | general | beware:verb, biannual:adjective, bias:noun, bibliography:noun, binary:adjective, binocular:adjective, binoculars:noun |
| 51 | c1-general-bulk-to-centenary | topic | C1 | general | bulk:noun, bureaucrat:noun, cardiac:adjective, cardiologist:noun, cardiology:noun, cardiovascular:adjective, centenary:adjective |
| 52 | c1-general-centimetre-to-circumscribe | topic | C1 | general | centimetre:noun, choreography:noun, chromatic:adjective, chrome:noun, chromosome:noun, circumnavigate:verb, circumscribe:verb |
| 53 | c1-general-circumvent-to-civilized | topic | C1 | general | circumvent:verb, cite:verb, civic:adjective, civilian:noun, civilisation:noun, civilised:adjective, civilized:adjective |
| 54 | c1-general-clockwise-to-comprise | topic | C1 | general | clockwise:adverb, coexist:verb, colloquial:adjective, colour:noun, commence:verb, commodity:noun, comprise:verb |
| 55 | c1-general-confer-to-contraband | topic | C1 | general | confer:verb, conform:verb, conspicuous:adjective, contingent:adjective, contort:verb, contour:noun, contraband:noun |
| 56 | c1-general-contraceptive-to-counterfeit | topic | C1 | general | contraceptive:adjective, contributor:noun, convocation:noun, counteract:verb, counterattack:verb, counterclockwise:adverb, counterfeit:noun |
| 57 | c1-general-counterpart-to-decimal | topic | C1 | general | counterpart:noun, cult:noun, cultivation:noun, curator:noun, cyclic:adjective, cyclone:noun, decimal:adjective |
| 58 | c1-general-decimate-to-denture | topic | C1 | general | decimate:verb, defame:verb, democrat:noun, denial:noun, denote:verb, dentistry:noun, denture:noun |
| 59 | c1-general-depress-to-detour | topic | C1 | general | depress:verb, deride:verb, derision:noun, dermatologist:noun, dermatology:noun, derogatory:adjective, detour:noun |
| 60 | c1-general-deviate-to-discrete | topic | C1 | general | deviate:verb, diagnosis:noun, diagonal:adjective, dialect:noun, differentiate:verb, directory:noun, discrete:adjective |
| 61 | c1-general-dislocate-to-durable | topic | C1 | general | dislocate:verb, dispose:verb, dissect:verb, distort:verb, divest:verb, dominion:noun, durable:adjective |
| 62 | c1-general-duration-to-emigration | topic | C1 | general | duration:noun, dynamics:noun, dynamism:noun, dynamite:noun, electrify:verb, emigrate:verb, emigration:noun |
| 63 | c1-general-empirical-to-ethical | topic | C1 | general | empirical:adjective, enlarge:verb, entity:noun, epidermis:noun, eponym:noun, erode:verb, ethical:adjective |
| 64 | c1-general-ethics-to-expedite | topic | C1 | general | ethics:noun, ethnicity:noun, ethnocentric:adjective, ethnography:noun, ethos:noun, eventual:adjective, expedite:verb |
| 65 | c1-general-explicit-to-fearless | topic | C1 | general | explicit:adjective, exterminate:verb, extracurricular:adjective, extravagant:adjective, extrovert:noun, falsehood:noun, fearless:adjective |
| 66 | c1-general-flora-to-foremost | topic | C1 | general | flora:noun, floral:adjective, florid:adjective, flourish:verb, forefront:noun, foreground:noun, foremost:adjective |
| 67 | c1-general-forename-to-frigid | topic | C1 | general | forename:noun, foretell:verb, founder:noun, frail:adjective, fraternal:adjective, fraternity:noun, frigid:adjective |
| 68 | c1-general-frigidity-to-gravely | topic | C1 | general | frigidity:noun, fugitive:noun, gastric:adjective, gastronomic:adjective, gastronomy:noun, genocide:noun, gravely:adverb |
| 69 | c1-general-gravitate-to-hemisphere | topic | C1 | general | gravitate:verb, gravitational:adjective, gravity:noun, habitual:adjective, headphones:noun, helium:noun, hemisphere:noun |
| 70 | c1-general-hence-to-horticulture | topic | C1 | general | hence:adverb, herbicide:noun, heterogeneous:adjective, homicide:noun, homogeneous:adjective, homonym:noun, horticulture:noun |
| 71 | c1-general-hostile-to-hypersensitive | topic | C1 | general | hostile:adjective, hostility:noun, humanitarian:adjective, humidity:noun, hyperactive:adjective, hyperlink:noun, hypersensitive:adjective |
| 72 | c1-general-hypertension-to-implicit | topic | C1 | general | hypertension:noun, hypothermia:noun, hypothesis:noun, impede:verb, impediment:noun, implicate:verb, implicit:adjective |
| 73 | c1-general-implode-to-infrastructure | topic | C1 | general | implode:verb, incarnate:adjective, incidence:noun, induce:verb, infamous:adjective, infancy:noun, infrastructure:noun |
| 74 | c1-general-inherent-to-insecticide | topic | C1 | general | inherent:adjective, inhibit:verb, initiate:verb, innovate:verb, inoculate:verb, inscrutable:adjective, insecticide:noun |
| 75 | c1-general-insert-to-intervene | topic | C1 | general | insert:verb, insomnia:noun, integral:adjective, integrity:noun, interrogate:verb, interrogation:noun, intervene:verb |
| 76 | c1-general-intranet-to-leverage | topic | C1 | general | intranet:noun, intrinsic:adjective, inward:adjective, jurisdiction:noun, justification:noun, lengthwise:adverb, leverage:noun |
| 77 | c1-general-levy-to-linguistics | topic | C1 | general | levy:noun, liberalism:noun, libertarian:noun, licence:noun, linguist:noun, linguistic:adjective, linguistics:noun |
| 78 | c1-general-livelihood-to-malicious | topic | C1 | general | livelihood:noun, locomotive:noun, lonesome:adjective, macroeconomics:noun, macroscopic:adjective, malfunction:noun, malicious:adjective |
| 79 | c1-general-malnutrition-to-mariner | topic | C1 | general | malnutrition:noun, malpractice:noun, maltreat:verb, manually:adverb, manuscript:noun, marina:noun, mariner:noun |
| 80 | c1-general-maritime-to-memorise | topic | C1 | general | maritime:noun, martyrdom:noun, mechanism:noun, megabyte:noun, megaphone:noun, megastar:noun, memorise:verb |
| 81 | c1-general-metropolis-to-migrate | topic | C1 | general | metropolis:noun, metropolitan:noun, microchip:noun, midterm:noun, midway:adverb, migrant:noun, migrate:verb |
| 82 | c1-general-migratory-to-misread | topic | C1 | general | migratory:adjective, millimetre:noun, ministry:noun, miraculous:adjective, mirage:noun, misbehave:verb, misread:verb |
| 83 | c1-general-misspell-to-monotone | topic | C1 | general | misspell:verb, misuse:verb, monochrome:adjective, monolingual:adjective, monologue:noun, monopoly:noun, monotone:noun |
| 84 | c1-general-monotonous-to-multiethnic | topic | C1 | general | monotonous:adjective, mortality:noun, motherhood:noun, mountaineer:noun, mountainous:adjective, multicultural:adjective, multiethnic:adjective |
| 85 | c1-general-multilingual-to-nonexistent | topic | C1 | general | multilingual:adjective, multimedia:noun, multinational:adjective, multipurpose:adjective, multitask:verb, neighbourhood:noun, nonexistent:adjective |
| 86 | c1-general-nonfiction-to-novice | topic | C1 | general | nonfiction:noun, nonprofit:noun, nonstandard:adjective, nonstop:adjective, nonviolent:adjective, norm:noun, novice:noun |
| 87 | c1-general-ocular-to-orthography | topic | C1 | general | ocular:adjective, offset:verb, omniscient:adjective, ongoing:adjective, orthodox:adjective, orthodoxy:noun, orthography:noun |
| 88 | c1-general-outnumber-to-paradoxical | topic | C1 | general | outnumber:verb, overcrowded:adjective, overeat:verb, overload:verb, panorama:noun, paradigm:noun, paradoxical:adjective |
| 89 | c1-general-parallel-to-payee | topic | C1 | general | parallel:adjective, parameter:noun, paramount:adjective, paranormal:adjective, paraphrase:verb, parenthood:noun, payee:noun |
| 90 | c1-general-penal-to-petrify | topic | C1 | general | penal:adjective, penalise:verb, penultimate:adjective, periodical:adjective, perjury:noun, pesticide:noun, petrify:verb |
| 91 | c1-general-petrochemical-to-phonetics | topic | C1 | general | petrochemical:adjective, petroleum:noun, philanthropist:noun, philanthropy:noun, phobia:noun, phonetic:adjective, phonetics:noun |
| 92 | c1-general-photogenic-to-polytechnic | topic | C1 | general | photogenic:adjective, photosynthesis:noun, pioneer:noun, plausible:adjective, polygon:noun, polymer:noun, polytechnic:adjective |
| 93 | c1-general-postgraduate-to-pregnancy | topic | C1 | general | postgraduate:adjective, postmodern:adjective, postnatal:adjective, postscript:noun, postwar:adjective, practitioner:noun, pregnancy:noun |
| 94 | c1-general-prenatal-to-procure | topic | C1 | general | prenatal:adjective, prepay:verb, prerogative:adjective, presume:verb, preview:noun, procession:noun, procure:verb |
| 95 | c1-general-profuse-to-psychosomatic | topic | C1 | general | profuse:adjective, protocol:noun, psyche:noun, psychiatrist:noun, psychiatry:noun, psychic:adjective, psychosomatic:adjective |
| 96 | c1-general-quadrant-to-readable | topic | C1 | general | quadrant:noun, quadruped:noun, qualitative:adjective, random:adjective, rapture:noun, ratio:noun, readable:adjective |
| 97 | c1-general-realism-to-removal | topic | C1 | general | realism:noun, recess:verb, reddish:adjective, refrigerate:verb, reincarnation:noun, reluctance:noun, removal:noun |
| 98 | c1-general-renovate-to-resurrect | topic | C1 | general | renovate:verb, renovation:noun, repent:verb, repulsive:adjective, restrain:verb, resurgence:noun, resurrect:verb |
| 99 | c1-general-retarded-to-rigid | topic | C1 | general | retarded:adjective, retort:noun, retrospective:adjective, revitalise:verb, revitalize:verb, ridicule:noun, rigid:adjective |
| 100 | c1-general-scenario-to-shorten | topic | C1 | general | scenario:noun, scrutinise:verb, scrutinize:verb, scrutiny:noun, sect:noun, sharpen:verb, shorten:verb |
| 101 | c1-general-sociology-to-suburban | topic | C1 | general | sociology:noun, sophistication:noun, spherical:adjective, statistic:noun, stratosphere:noun, studious:adjective, suburban:adjective |
| 102 | c1-general-successor-to-technician | topic | C1 | general | successor:noun, supersonic:adjective, surmount:verb, surplus:noun, synthesis:noun, tardy:adjective, technician:noun |
| 103 | c1-general-telecast-to-termination | topic | C1 | general | telecast:noun, teleconference:noun, telegraph:noun, tempo:noun, temporal:adjective, terminate:verb, termination:noun |
| 104 | c1-general-theologian-to-thermostat | topic | C1 | general | theologian:noun, theology:noun, therapeutic:adjective, therapeutics:noun, thereby:adverb, thermal:adjective, thermostat:noun |
| 105 | c1-general-threefold-to-triathlon | topic | C1 | general | threefold:adjective, torment:verb, transaction:noun, transatlantic:adjective, transit:noun, transplant:verb, triathlon:noun |
| 106 | c1-general-tribute-to-ultrasonic | topic | C1 | general | tribute:noun, trident:noun, triple:noun, turbine:noun, twofold:adjective, ultimatum:noun, ultrasonic:adjective |
| 107 | c1-general-ultrasound-to-upcoming | topic | C1 | general | ultrasound:noun, ultraviolet:adjective, underlie:verb, underpaid:adjective, unethical:adjective, unorthodox:adjective, upcoming:adjective |
| 108 | c1-general-uphill-to-urbanization | topic | C1 | general | uphill:adjective, uphold:verb, uppermost:adjective, urbane:adjective, urbanise:verb, urbanization:noun |
| 109 | c1-general-urbanize-to-vaguely | topic | C1 | general | urbanize:verb, urgency:noun, utmost:adjective, vacate:verb, vacuum:noun, vaguely:adverb |
| 110 | c1-general-vest-to-whereby | topic | C1 | general | vest:noun, vestment:noun, violation:noun, vitality:noun, vitally:adverb, whereby:adverb |
| 111 | c1-general-wholesome-to-zoology | topic | C1 | general | wholesome:adjective, withhold:verb, withstand:verb, zoological:adjective, zoologist:noun, zoology:noun |
