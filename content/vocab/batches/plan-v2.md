# Plan v2: danh sách nhóm từ (F9)

Danh sách các nhóm từ cần viết theo [định dạng v2](../../seed/vocab/word-groups-format.md). Mỗi dòng = 1 nhóm. Kiểm tra: `node content/scripts/word-groups/check-plan.mjs` (từ có trong bảng từ, không từ nào dùng 2 lần, 6–8 từ mỗi nhóm, slug đúng mẫu, đủ loại, cấp từ không vượt cấp nhóm).

## Cách dùng (worker nội dung)

- Mỗi worker chỉ đọc phần của mình (bảng `Part` bên dưới) và viết cho **đúng các nhóm trong phần đó**: không thêm, bớt, đổi từ. Cần đổi → ghi vào `## Kết quả` của file wip của worker và để coordinator quyết.
- Mỗi nhóm → 1 dòng trong `content/seed/vocab/groups/<part>-NN.jsonl` + mục từ của 6–8 từ trong `entries/<part>-NN.jsonl`. Mỗi lô (batch) ≤ 50 từ ≈ 6–7 nhóm; tên lô `<part>-01`, `<part>-02`, …
- `type` quyết định `diagram` và bài luyện (xem định dạng). Nhóm `root`: xem thêm dòng gốc trong [`roots/plan-v2.jsonl`](../../seed/vocab/roots/plan-v2.jsonl) (nghĩa gốc, bảng từ, tiền tố/hậu tố): mục từ của mọi từ trong nhóm phải có `parts` + `why_vi`, phần gốc trùng một trong `forms` của gốc.
- Slug = `<cefr>-<topic>-<tên>`; `topic` là 1 trong 12 chủ đề hoặc `general` (nhóm gốc từ, collocation, đồng nghĩa, họ từ không thuộc một chủ đề).
- Từ ghi `lemma:pos` đúng như bảng từ (`content/vocab/a1-b1(.vi).jsonl` + `b2.jsonl` + `extra.jsonl`).
- Từ cấp thấp hơn cấp nhóm vẫn dùng được; viết ví dụ và đoạn văn ở mức người học IELTS 5.5–6.5.

## Số lượng

- Đợt 1 (ra sản phẩm trước): 4 phần × 50 nhóm = **200 nhóm**: `a2` · `b1a` · `b1b` · `b2`.
- Đợt 2: **157 nhóm** ở các phần `p2-a2` (20) · `p2-b1` (59) · `p2-b2` (78), viết sau khi đợt 1 xong. Tổng **357 nhóm**, 2.757 từ, không từ nào trùng.
- Loại nhóm: topic (chủ đề) là đa số; root (gốc từ, 28 gốc ngoài `pend`), family (họ từ), collocation, synonym (đồng nghĩa) trộn trong từng phần.
- Gốc từ (root) có dòng gốc trong `roots/plan-v2.jsonl` (riêng gốc `pend` nằm ở `roots/pilot-v2.jsonl` cùng lô thử `pilot-v2`).


## Đợt 1 · a2 (A2, 50 nhóm)

Part: `a2`

| # | slug | type | cefr | topic | words |
| --- | --- | --- | --- | --- | --- |
| 1 | a2-family-wedding-and-marriage | topic | A2 | family | wedding:noun, couple:noun, marry:verb, married:adjective, bride:noun, anniversary:noun, reunion:noun |
| 2 | a2-family-generations | topic | A2 | family | childhood:noun, generation:noun, ancestor:noun, grandchild:noun, granddaughter:noun, grandson:noun, granny:noun, surname:noun |
| 3 | a2-education-exam-time | topic | A2 | education | exam:noun, pass:verb, fail:verb, quiz:noun, semester:noun, graduate:verb, degree:noun, university:noun |
| 4 | a2-education-learning-and-talent | topic | A2 | education | knowledge:noun, ability:noun, intelligence:noun, intelligent:adjective, talent:noun, encourage:verb, improve:verb, achieve:verb |
| 5 | a2-education-language-class | topic | A2 | education | essay:noun, chapter:noun, textbook:noun, summary:noun, vocabulary:noun, pronunciation:noun, spell:verb, pronounce:verb |
| 6 | a2-education-school-life | topic | A2 | education | campus:noun, playground:noun, headteacher:noun, principal:adjective, educational:adjective, training:noun, schoolwork:noun, fee:noun |
| 7 | a2-environment-landscapes | topic | A2 | environment | forest:noun, lake:noun, valley:noun, desert:noun, landscape:noun, scenery:noun, wave:noun, shore:noun |
| 8 | a2-environment-plants-and-growing | topic | A2 | environment | plant:noun, seed:noun, sunflower:noun, bush:noun, harvest:noun, bloom:noun, natural:adjective, nature:noun |
| 9 | a2-environment-planet-and-resources | topic | A2 | environment | planet:noun, earth:noun, earthquake:noun, air:noun, oil:noun, plastic:adjective, chemical:adjective, force:noun |
| 10 | a2-environment-wildlife-in-danger | topic | A2 | environment | pollute:verb, recycle:verb, destroy:verb, endangered:adjective, wild:adjective, insect:noun, elephant:noun, chimpanzee:noun |
| 11 | a2-food-in-the-restaurant | topic | A2 | food | chef:noun, cooking:noun, menu:noun, dessert:noun, main course:noun, snack:noun, supper:noun, cafeteria:noun |
| 12 | a2-food-ingredients | topic | A2 | food | flour:noun, garlic:noun, onion:noun, mushroom:noun, carrot:noun, pepper:noun, salt:noun, honey:noun |
| 13 | a2-food-dishes | topic | A2 | food | pasta:noun, spaghetti:noun, sauce:noun, sausage:noun, steak:noun, seafood:noun, omelet:noun, curry:noun |
| 14 | a2-food-drinks | topic | A2 | food | beer:noun, wine:noun, lemonade:noun, soda:noun, soft drink:noun, mineral water:noun, champagne:noun, cola:noun |
| 15 | a2-food-at-the-table | topic | A2 | food | fork:noun, spoon:noun, plate:noun, tablespoon:noun, mug:noun, napkin:noun, pour:verb, swallow:verb |
| 16 | a2-health-at-the-clinic | topic | A2 | health | stomach:noun, stomachache:noun, toothache:noun, dentist:noun, pill:noun, patient:noun, medical:adjective, psychologist:noun |
| 17 | a2-health-body-parts | topic | A2 | health | ankle:noun, chest:noun, chin:noun, lip:noun, toe:noun, belly:noun, blood:noun, cheek:noun |
| 18 | a2-health-how-you-feel | topic | A2 | health | anxious:adjective, nervous:adjective, dizzy:adjective, sleepy:adjective, thirsty:adjective, weak:adjective, energetic:adjective, sleepless:adjective |
| 19 | a2-home-parts-of-a-building | topic | A2 | home | apartment:noun, balcony:noun, roof:noun, elevator:noun, stair:noun, garage:noun, fence:noun, escalator:noun |
| 20 | a2-home-furniture | topic | A2 | home | armchair:noun, bookcase:noun, cupboard:noun, drawer:noun, furniture:noun, lamp:noun, mirror:noun, blanket:noun |
| 21 | a2-home-appliances | topic | A2 | home | fridge:noun, oven:noun, stove:noun, sink:noun, washing machine:noun, cooker:noun, soap:noun, toothbrush:noun |
| 22 | a2-home-renting-a-home | topic | A2 | home | rent:noun, tidy:verb, comfortable:adjective, indoor:adjective, upstairs:adverb, downstairs:adverb, heating:noun, lock:noun |
| 23 | a2-shopping-paying-in-a-shop | topic | A2 | shopping | customer:noun, receipt:noun, cash:noun, coin:noun, wallet:noun, cheque:noun, bargain:noun, cheap:adjective |
| 24 | a2-shopping-clothes-and-materials | topic | A2 | shopping | sweater:noun, sock:noun, scarf:noun, glove:noun, belt:noun, handbag:noun, leather:noun, wool:noun |
| 25 | a2-shopping-advertising-and-brands | topic | A2 | shopping | advertisement:noun, advertising:noun, brand:noun, product:noun, fashion:noun, market:noun, mall:noun, department store:noun |
| 26 | a2-society-crime | topic | A2 | society | crime:noun, thief:noun, robbery:noun, police:noun, court:noun, law:noun, illegal:adjective, violent:adjective |
| 27 | a2-society-citizens-and-government | topic | A2 | society | government:noun, citizen:noun, nation:noun, population:noun, political:adjective, freedom:noun, independence:noun, tradition:noun |
| 28 | a2-society-opinions-and-debate | topic | A2 | society | opinion:noun, debate:noun, argument:noun, discussion:noun, issue:noun, statement:noun, argue:verb, disagree:verb |
| 29 | a2-society-people-and-customs | topic | A2 | society | teenage:adjective, teenager:noun, elderly:adjective, orphan:noun, lifestyle:noun, custom:noun, traditional:adjective, behavior:noun |
| 30 | a2-sports-competition | topic | A2 | sports | athlete:noun, medal:noun, winner:noun, championship:noun, stadium:noun, captain:noun, runner:noun, competition:noun |
| 31 | a2-sports-outdoor-sports | topic | A2 | sports | hiking:noun, cycling:noun, skiing:noun, surfing:noun, skating:noun, climbing:noun, golf:noun, sailing:noun |
| 32 | a2-technology-on-the-web | topic | A2 | technology | download:verb, website:noun, web page:noun, online:adjective, software:noun, screen:noun, battery:noun, printer:noun |
| 33 | a2-technology-inventions | topic | A2 | technology | invent:verb, invention:noun, digital camera:noun, headphone:noun, text message:noun, video game:noun, email:verb, remote:adjective |
| 34 | a2-travel-public-transport | topic | A2 | travel | passenger:noun, pilot:noun, fare:noun, timetable:noun, tram:noun, bus station:noun, bus stop:noun, flight:noun |
| 35 | a2-travel-on-the-road | topic | A2 | travel | highway:noun, motorway:noun, road:noun, roundabout:noun, petrol:noun, petrol station:noun, park:verb, drive:verb |
| 36 | a2-travel-holiday-places | topic | A2 | travel | tourist:noun, visitor:noun, guidebook:noun, tour guide:noun, cruise:noun, seaside:noun, adventure:noun, camping:noun |
| 37 | a2-work-jobs | topic | A2 | work | company:noun, director:noun, expert:noun, lawyer:noun, clerk:noun, secretary:noun, receptionist:noun, cleaner:noun |
| 38 | a2-work-running-a-project | topic | A2 | work | manage:verb, organize:verb, produce:verb, production:noun, schedule:noun, position:noun, opportunity:noun, strategy:noun |
| 39 | a2-work-career-qualities | topic | A2 | work | professional:adjective, organized:adjective, junior:adjective, powerful:adjective, ambition:noun, occupation:noun, report:noun, retired:adjective |
| 40 | a2-work-money-and-bills | topic | A2 | work | bill:noun, budget:noun, account:noun, exchange:noun, euro:noun, value:noun, trade:noun, rate:noun |
| 41 | a2-society-music-and-art | topic | A2 | society | composer:noun, violin:noun, symphony:noun, painter:noun, rhythm:noun, tune:noun, musical:adjective, singing:noun |
| 42 | a2-society-books-and-films | topic | A2 | society | novel:noun, author:noun, episode:noun, fiction:noun, scene:noun, audience:noun, performance:noun, script:noun |
| 43 | a2-society-attitude-and-character | topic | A2 | society | attitude:noun, mood:noun, personality:noun, pride:noun, regret:verb, confident:adjective, polite:adjective, brave:adjective |
| 44 | a2-general-time-words | topic | A2 | general | daylight:noun, midnight:noun, midday:noun, noon:noun, lunchtime:noun, weekday:noun, century:noun, calendar:noun |
| 45 | a2-society-photography | topic | A2 | society | photograph:noun, photographer:noun, photography:noun, portrait:noun, exhibition:noun, gallery:noun, frame:noun, statue:noun |
| 46 | a2-general-collocation-give-keep-make | collocation | A2 | general | advice:noun, promise:noun, appointment:noun, joke:noun, chance:noun, trouble:noun, complaint:noun |
| 47 | a2-general-collocation-have-take-make | collocation | A2 | general | break:noun, effect:noun, step:noun, attempt:noun, deal:noun, choice:noun, impact:noun |
| 48 | a2-general-synonym-great | synonym | A2 | general | fantastic:adjective, brilliant:adjective, marvelous:adjective, perfect:adjective, fascinating:adjective, pleasant:adjective |
| 49 | a2-general-synonym-unpleasant | synonym | A2 | general | annoying:adjective, unpleasant:adjective, awful:adjective, embarrassing:adjective, uncomfortable:adjective, upset:adjective |
| 50 | a2-general-synonym-fear | synonym | A2 | general | fear:noun, panic:noun, horror:noun, frightened:adjective, frightening:adjective, terrify:verb |

## Đợt 1 · b1a (B1, đời sống, 50 nhóm)

Part: `b1a`

| # | slug | type | cefr | topic | words |
| --- | --- | --- | --- | --- | --- |
| 1 | b1-education-academic-subjects | topic | B1 | education | biology:noun, chemistry:noun, physics:noun, geography:noun, mathematics:noun, philosophy:noun, engineering:noun, literature:noun |
| 2 | b1-education-grammar-words | topic | B1 | education | pronoun:noun, preposition:noun, phrase:noun, tense:noun, prefix:noun, suffix:noun, vowel:noun, alphabet:noun |
| 3 | b1-education-university-research | topic | B1 | education | professor:noun, scholar:noun, scholarship:noun, theory:noun, analysis:noun, researcher:noun, laboratory:noun, experiment:noun |
| 4 | b1-education-study-skills | topic | B1 | education | analyze:verb, calculate:verb, define:verb, summarize:verb, rewrite:verb, motivate:verb, specialize:verb |
| 5 | b1-education-school-system | topic | B1 | education | curriculum:noun, primary school:noun, secondary school:noun, pupil:noun, teaching:noun, term:noun, session:noun, graduation:noun |
| 6 | b1-education-exams-and-results | topic | B1 | education | examination:noun, examiner:noun, achievement:noun, excellence:noun, diligent:adjective, talented:adjective, gifted:adjective, challenging:adjective |
| 7 | b1-environment-climate-and-weather | topic | B1 | environment | climate:noun, rainfall:noun, frost:noun, humid:adjective, mild:adjective, thunder:noun, lightning:noun, freezing:adjective |
| 8 | b1-environment-natural-disasters | topic | B1 | environment | disaster:noun, tornado:noun, volcano:noun, flood:verb, devastating:adjective, snowstorm:noun, quake:noun, stormy:adjective |
| 9 | b1-environment-farming | topic | B1 | environment | agriculture:noun, agricultural:adjective, crop:noun, farming:noun, farmland:noun, cultivate:verb, straw:noun, cattle:noun |
| 10 | b1-environment-protecting-nature | topic | B1 | environment | protect:verb, protection:noun, protective:adjective, conservation:noun, preserve:verb, preservation:noun, habitat:noun, wildlife:noun |
| 11 | b1-environment-extinction | topic | B1 | environment | extinct:adjective, extinction:noun, endanger:verb, ecosystem:noun, ecology:noun, ecological:adjective, environmentalist:noun, organism:noun |
| 12 | b1-environment-oceans-and-water | topic | B1 | environment | ocean:noun, tide:noun, reef:noun, whale:noun, turtle:noun, waterfall:noun, stream:noun, pond:noun |
| 13 | b1-environment-jungle-and-mountains | topic | B1 | environment | jungle:noun, rainforest:noun, summit:noun, slope:noun, cliff:noun, cave:noun, mud:noun, moss:noun |
| 14 | b1-environment-natural-resources | topic | B1 | environment | resource:noun, coal:noun, mineral:noun, oxygen:noun, dioxide:noun, greenhouse:noun, surface:noun, layer:noun |
| 15 | b1-health-illness-and-pain | topic | B1 | health | ache:noun, backache:noun, earache:noun, pain:noun, painful:adjective, sore:adjective, swollen:adjective, injury:noun |
| 16 | b1-health-hospital | topic | B1 | health | ambulance:noun, clinic:noun, surgeon:noun, surgery:noun, operation:noun, ward:noun, bandage:noun, pharmacy:noun |
| 17 | b1-health-inside-the-body | topic | B1 | health | muscle:noun, lung:noun, liver:noun, skin:noun, tongue:noun, elbow:noun, finger:noun, skeleton:noun |
| 18 | b1-health-mind-and-stress | topic | B1 | health | stress:noun, stressed:adjective, stressful:adjective, anxiety:noun, mental:adjective, psychological:adjective, meditation:noun, exhausted:adjective |
| 19 | b1-health-nutrition | topic | B1 | health | nutrition:noun, nutrient:noun, appetite:noun, nutritious:adjective, alcohol:noun, vegetarian:adjective, ingredient:noun, balance:noun |
| 20 | b1-health-viruses-and-recovery | topic | B1 | health | virus:noun, flu:noun, cancer:noun, cure:noun, heal:verb, recovery:noun, poison:noun, poisonous:adjective |
| 21 | b1-food-tastes | topic | B1 | food | sour:adjective, spicy:adjective, tasty:adjective, tasteless:adjective, ripe:adjective, rotten:adjective, juicy:adjective, disgusting:adjective |
| 22 | b1-food-cooking-methods | topic | B1 | food | fry:verb, grill:verb, stir:verb, mash:verb, barbecue:verb, taste:verb, jar:noun, spice:noun |
| 23 | b1-food-butcher-and-bakery | topic | B1 | food | butcher:noun, baker:noun, bakery:noun, pork:noun, bacon:noun, salmon:noun, shrimp:noun, tuna:noun |
| 24 | b1-food-fruit-and-vegetables | topic | B1 | food | cabbage:noun, cucumber:noun, lettuce:noun, spinach:noun, broccoli:noun, pineapple:noun, strawberry:noun, raspberry:noun |
| 25 | b1-home-soft-furnishings | topic | B1 | home | carpet:noun, curtain:noun, cushion:noun, pillow:noun, duvet:noun, wardrobe:noun, kettle:noun, ladder:noun |
| 26 | b1-home-city-housing | topic | B1 | home | neighborhood:noun, landlord:noun, skyscraper:noun, basement:noun, ground floor:noun, property:noun, residential:adjective, storage:noun |
| 27 | b1-family-family-ties | topic | B1 | family | marriage:noun, relative:noun, twin:noun, nephew:noun, niece:noun, babysitter:noun, adopt:verb, divorced:adjective |
| 28 | b1-shopping-clothes-and-jewellery | topic | B1 | shopping | jumper:noun, pullover:noun, sweatshirt:noun, sandal:noun, necklace:noun, bracelet:noun, silk:noun, fashionable:adjective |
| 29 | b1-shopping-after-sales | topic | B1 | shopping | refund:noun, guarantee:noun, warranty:noun, discount:noun, delivery:noun, parcel:noun, package:noun, checkout:noun |
| 30 | b1-shopping-consumers | topic | B1 | shopping | consumer:noun, shopper:noun, retail:noun, goods:noun, deposit:noun, afford:verb, reasonable:adjective, advertise:verb |
| 31 | b1-shopping-materials | topic | B1 | shopping | cotton:noun, fur:noun, rubber:noun, steel:noun, iron:noun, tin:noun, ivory:noun, jade:noun |
| 32 | b1-sports-fitness | topic | B1 | sports | gym:noun, workout:noun, fitness:noun, yoga:noun, jogging:noun, aerobics:noun, gymnastics:noun, tracksuit:noun |
| 33 | b1-sports-team-sports | topic | B1 | sports | teammate:noun, referee:noun, defender:noun, goalkeeper:noun, league:noun, tournament:noun, defeat:verb, victory:noun |
| 34 | b1-sports-water-and-extreme-sports | topic | B1 | sports | diving:noun, diver:noun, windsurfing:noun, extreme sports:noun, swimmer:noun, paddle:noun, outdoor:adjective, spirit:noun |
| 35 | b1-sports-races-and-scores | topic | B1 | sports | champion:noun, race:noun, score:verb, qualify:verb, cycle:verb, jog:verb, skate:verb, whistle:noun |
| 36 | b1-education-punctuation-and-idioms | topic | B1 | education | definition:noun, idiom:noun, phrasal verb:noun, antonym:noun, comma:noun, full stop:noun, question mark:noun, handwriting:noun |
| 37 | b1-education-school-people | topic | B1 | education | schoolteacher:noun, schoolmate:noun, freshman:noun, sophomore:noun, graduate:noun, librarian:noun, encyclopedia:noun, journal:noun |
| 38 | b1-education-science-basics | topic | B1 | education | cell:noun, gene:noun, genetic:adjective, molecule:noun, nucleus:noun, electron:noun, atomic:adjective, radiation:noun |
| 39 | b1-environment-animals | topic | B1 | environment | giraffe:noun, gorilla:noun, camel:noun, dolphin:noun, parrot:noun, kitten:noun, puppy:noun, beaver:noun |
| 40 | b1-environment-plants-and-flowers | topic | B1 | environment | plant:verb, daisy:noun, maple:noun, nectar:noun, log:noun, wither:verb, bark:noun |
| 41 | b1-environment-forecast-and-seasons | topic | B1 | environment | weather forecast:noun, misty:adjective, damp:adjective, moisture:noun, sunrise:noun, sunset:noun, season:noun, horizon:noun |
| 42 | b1-environment-waste-and-pure-water | topic | B1 | environment | trash:noun, refuse:noun, recycled:adjective, dump:noun, reclaim:verb, pure:adjective, marine:adjective, tropical:adjective |
| 43 | b1-health-medicine-cabinet | topic | B1 | health | examine:verb, tablet:noun, aspirin:noun, capsule:noun, chemist:noun, patient:adjective, unwell:adjective, doc:noun |
| 44 | b1-health-feeling-better | topic | B1 | health | rest:verb, nap:noun, sleep:noun, faint:adjective, pale:adjective, shiver:verb, sneeze:noun, sweat:noun |
| 45 | b1-health-disability | topic | B1 | health | disability:noun, disabled:adjective, disable:verb, blind:adjective, deaf:adjective, wheelchair:noun, hearing:noun, impair:verb |
| 46 | b1-home-diy-and-building | topic | B1 | home | hammer:noun, nail:noun, needle:noun, brick:noun, builder:noun, gardening:noun, tile:noun, pot:noun |
| 47 | b1-home-kitchen-things | topic | B1 | home | saucepan:noun, saucer:noun, frying pan:noun, dishwasher:noun, freezer:noun, mixing bowl:noun, jug:noun, bin:noun |
| 48 | b1-food-snacks-and-feasts | topic | B1 | food | pie:noun, popcorn:noun, peanut:noun, chewing gum:noun, takeaway:noun, feast:noun, refreshments:noun, loaf:noun |
| 49 | b1-food-spices-and-flavours | topic | B1 | food | ginger:noun, mustard:noun, gravy:noun, flavor:noun, powder:noun, seaweed:noun, cod:noun, jam:noun |
| 50 | b1-family-love-and-care | topic | B1 | family | affection:noun, bond:noun, parental:adjective, newborn:adjective, engaged:adjective, nurse:verb, babysit:verb, pocket money:noun |

## Đợt 1 · b1b (B1, xã hội · công việc · công nghệ · du lịch · gốc từ, 50 nhóm)

Part: `b1b`

| # | slug | type | cefr | topic | words |
| --- | --- | --- | --- | --- | --- |
| 1 | b1-society-government-and-democracy | topic | B1 | society | democracy:noun, democratic:adjective, election:noun, politician:noun, politics:noun, authority:noun, regulation:noun, republic:noun |
| 2 | b1-society-rights-and-equality | topic | B1 | society | equal:adjective, equality:noun, equally:adverb, discrimination:noun, prejudice:noun, minority:noun, justice:noun, racial:adjective |
| 3 | b1-society-crime-and-punishment | topic | B1 | society | criminal:noun, prison:noun, prisoner:noun, jail:noun, judge:noun, punish:verb, punishment:noun, victim:noun |
| 4 | b1-society-immigration | topic | B1 | society | immigrate:verb, immigration:noun, inhabitant:noun, newcomer:noun, settler:noun, citizenship:noun, identity:noun, isolation:noun |
| 5 | b1-society-protest-and-change | topic | B1 | society | protest:noun, demonstration:noun, movement:noun, slogan:noun, vote:verb, tax:noun, trend:noun, union:noun |
| 6 | b1-society-religion-and-culture | topic | B1 | society | religion:noun, religious:adjective, spiritual:adjective, sacred:adjective, ceremony:noun, civilization:noun, myth:noun, monument:noun |
| 7 | b1-society-the-media | topic | B1 | society | journalist:noun, columnist:noun, headline:noun, documentary:noun, celebrity:noun, gossip:noun, bulletin:noun, announcement:noun |
| 8 | b1-society-development-and-growth | topic | B1 | society | development:noun, growth:noun, prosperity:noun, prosperous:adjective, economy:noun, economic:adjective, financial:adjective, income:noun |
| 9 | b1-society-music-and-poetry | topic | B1 | society | orchestra:noun, jazz:noun, choir:noun, flute:noun, trumpet:noun, guitarist:noun, poet:noun, poetry:noun |
| 10 | b1-society-film-and-theatre | topic | B1 | society | comedy:noun, thriller:noun, soap opera:noun, comedian:noun, disc jockey:noun, studio:noun, sculpture:noun, tragedy:noun |
| 11 | b1-society-strong-feelings | topic | B1 | society | jealous:adjective, ashamed:adjective, proud:adjective, miserable:adjective, delighted:adjective, embarrassed:adjective, thankful:adjective, frustrated:adjective |
| 12 | b1-work-finding-a-job | topic | B1 | work | CV:noun, vacancy:noun, application:noun, interview:verb, qualified:adjective, experienced:adjective, hire:verb, unemployed:adjective |
| 13 | b1-work-career-path | topic | B1 | work | career:noun, promotion:noun, promote:verb, profession:noun, employment:noun, unemployment:noun, workplace:noun, leadership:noun |
| 14 | b1-work-business | topic | B1 | work | firm:noun, industry:noun, industrial:adjective, commercial:adjective, merchant:noun, market:verb, invest:verb, competitor:noun |
| 15 | b1-work-management-and-meetings | topic | B1 | work | agenda:noun, department:noun, management:noun, negotiate:verb, negotiation:noun, proposal:noun, recommend:verb, teamwork:noun |
| 16 | b1-work-working-conditions | topic | B1 | work | full-time:adjective, part-time:adjective, hard-working:adjective, paid:adjective, shift:verb, leave:noun, overwork:noun, urgent:adjective |
| 17 | b1-work-jobs-in-town | topic | B1 | work | accountant:noun, mechanic:noun, postman:noun, designer:noun, salesman:noun, dealer:noun, firefighter:noun, hairdresser:noun |
| 18 | b1-work-money-matters | topic | B1 | work | debt:noun, currency:noun, fund:noun, insurance:noun, lottery:noun, penny:noun, pound:noun, allowance:noun |
| 19 | b1-work-getting-things-done | topic | B1 | work | accomplish:verb, capable:adjective, competitive:adjective, outstanding:adjective, productive:adjective, strategic:adjective, workshop:noun, efficient:adjective |
| 20 | b1-technology-computer-parts | topic | B1 | technology | keyboard:noun, monitor:noun, server:noun, disk:noun, graphics:noun, modem:noun, webcam:noun, scan:noun |
| 21 | b1-technology-online-life | topic | B1 | technology | blog:noun, blogger:noun, social networking:noun, message board:noun, access:noun, virtual:adjective, video clip:noun, animation:noun |
| 22 | b1-technology-gadgets | topic | B1 | technology | calculator:noun, robot:noun, satellite:noun, remote control:noun, signal:noun, plug:noun, switch:verb, engine:noun |
| 23 | b1-technology-communication-tools | topic | B1 | technology | fax:noun, dial:verb, telecommunications:noun, broadcast:noun, clip:noun, click:noun, program:verb, function:noun |
| 24 | b1-travel-at-the-airport | topic | B1 | travel | airline:noun, baggage:noun, luggage:noun, check-in desk:noun, departure:noun, runway:noun, terminal:noun, takeoff:noun |
| 25 | b1-travel-trip-planning | topic | B1 | travel | booking:noun, reservation:noun, reserve:verb, destination:noun, travel agent:noun, passport:noun, customs:noun, border:noun |
| 26 | b1-travel-backpacking | topic | B1 | travel | backpack:noun, backpacker:noun, backpacking:noun, hostel:noun, tent:noun, campsite:noun, trail:noun, souvenir:noun |
| 27 | b1-travel-sea-travel | topic | B1 | travel | ferry:noun, harbor:noun, vessel:noun, voyage:noun, submarine:noun, port:noun, ship:verb, isle:noun |
| 28 | b1-travel-getting-around-town | topic | B1 | travel | railway:noun, railroad:noun, sidewalk:noun, signpost:noun, traffic jam:noun, queue:noun, vehicle:noun, lorry:noun |
| 29 | b1-travel-holiday-resorts | topic | B1 | travel | resort:noun, honeymoon:noun, tourism:noun, safari:noun, nightlife:noun, scenic:adjective, coastal:adjective, postcard:noun |
| 30 | b1-travel-travel-verbs | topic | B1 | travel | depart:verb, board:verb, unpack:verb, tour:verb, sunbathe:verb, guide:verb, safely:adverb, faraway:adjective |
| 31 | b1-general-root-struct-build | root | B1 | general | construct:verb, construction:noun, destruction:noun, destructive:adjective, instruction:noun, instructor:noun, structure:noun |
| 32 | b1-general-root-vis-see | root | B1 | general | visible:adjective, vision:noun, visual:adjective, evident:adjective, evidence:noun, television:noun, video:noun, provide:verb |
| 33 | b1-general-root-ject-throw | root | B1 | general | inject:verb, object:noun, objection:noun, objective:noun, reject:verb, subject:noun, adjective:noun |
| 34 | b1-general-root-tend-stretch | root | B1 | general | attend:verb, extend:verb, intend:verb, tend:verb, tendency:noun, tense:adjective, tension:noun, intense:adjective |
| 35 | b1-general-root-form-shape | root | B1 | general | inform:verb, format:noun, formal:adjective, perform:verb, transform:verb, uniform:adjective, platform:noun, information:noun |
| 36 | b1-general-root-press-push | root | B1 | general | express:verb, impress:verb, impression:noun, impressive:adjective, depression:noun, pressure:noun, oppress:verb, press:verb |
| 37 | b1-general-root-spect-look | root | B1 | general | aspect:noun, inspection:noun, respect:verb, respectable:adjective, retrospect:noun, spectacular:adjective, spectator:noun, suspect:noun |
| 38 | b1-general-root-mit-send | root | B1 | general | admit:verb, admission:noun, commit:verb, commitment:noun, permit:verb, permission:noun, mission:noun, intermission:noun |
| 39 | b1-general-root-fer-carry | root | B1 | general | differ:verb, refer:verb, prefer:verb, preference:noun, suffer:verb, transfer:verb, offer:verb |
| 40 | b1-general-family-care | family | B1 | general | care:verb, careful:adjective, carefully:adverb, careless:adjective, carelessly:adverb, carelessness:noun |
| 41 | b1-general-family-act | family | B1 | general | act:verb, active:adjective, activity:noun, actor:noun, action:noun, actress:noun |
| 42 | b1-general-collocation-do-have-take | collocation | B1 | general | damage:noun, research:noun, favor:noun, service:noun, business:noun, job:noun |
| 43 | b1-general-collocation-keep-break-set | collocation | B1 | general | secret:noun, rule:noun, goal:noun, record:noun, limit:noun, silence:noun, habit:noun |
| 44 | b1-general-collocation-catch-lose-raise | collocation | B1 | general | temper:noun, patience:noun, voice:noun, cold:noun, fire:noun, awareness:noun, courage:noun |
| 45 | b1-general-synonym-big | synonym | B1 | general | huge:adjective, enormous:adjective, giant:adjective, massive:adjective, vast:adjective, tremendous:adjective |
| 46 | b1-general-synonym-small | synonym | B1 | general | tiny:adjective, minor:adjective, minimum:adjective, mere:adjective, limited:adjective, small:adjective |
| 47 | b1-general-synonym-important | synonym | B1 | general | significant:adjective, major:adjective, essential:adjective, main:adjective, central:adjective, chief:adjective |
| 48 | b1-general-synonym-move-fast | synonym | B1 | general | wander:verb, march:verb, hurry:verb, rush:verb, stumble:verb, drag:verb |
| 49 | b1-general-synonym-look | synonym | B1 | general | glance:verb, stare:verb, observe:verb, notice:verb, witness:verb, recognize:verb |
| 50 | b1-general-synonym-say-loudly | synonym | B1 | general | shout:verb, scream:verb, mention:verb, announce:verb, declare:verb, remark:verb |

## Đợt 1 · b2 (B2, 50 nhóm)

Part: `b2`

| # | slug | type | cefr | topic | words |
| --- | --- | --- | --- | --- | --- |
| 1 | b2-general-root-dict-say | root | B2 | general | predict:verb, prediction:noun, predictable:adjective, contradict:verb, contradiction:noun, dictator:noun, addict:noun, addiction:noun |
| 2 | b2-general-root-duc-lead | root | B2 | general | introduce:verb, introduction:noun, reduce:verb, reduction:noun, reproduce:verb, producer:noun, conductor:noun, deduce:verb |
| 3 | b2-general-root-scrib-write | root | B2 | general | describe:verb, description:noun, descriptive:adjective, prescribe:verb, inscription:noun, transcript:noun, inscribe:verb, indescribable:adjective |
| 4 | b2-general-root-tract-pull | root | B2 | general | attract:verb, attraction:noun, attractive:adjective, unattractive:adjective, distract:verb, distraction:noun, extract:verb, subtract:verb |
| 5 | b2-general-root-cept-take-1 | root | B2 | general | accept:verb, acceptance:noun, acceptable:adjective, unacceptable:adjective, receive:verb, reception:noun, perceive:verb, perception:noun |
| 6 | b2-general-root-cept-take-2 | root | B2 | general | conceive:verb, concept:noun, conception:noun, deceive:verb, deceptive:adjective, exception:noun, exceptional:adjective, misconception:noun |
| 7 | b2-general-root-press-push-2 | root | B2 | general | compress:noun, repress:verb, suppress:verb, expressive:adjective, impressed:adjective, depressed:adjective, depressing:adjective, repression:noun |
| 8 | b2-general-root-spect-look-2 | root | B2 | general | inspect:verb, inspector:noun, perspective:noun, prospect:noun, spectacle:noun, respected:adjective, respectably:adverb, suspect:verb |
| 9 | b2-general-root-tend-stretch-2 | root | B2 | general | attendance:noun, extension:noun, extensive:adjective, extensively:adverb, pretend:verb, tender:adjective, tenderness:noun, intensive:adjective |
| 10 | b2-general-root-form-shape-2 | root | B2 | general | informal:adjective, informative:adjective, reform:noun, performer:noun, transformation:noun, formula:noun, formation:noun |
| 11 | b2-general-root-mit-send-2 | root | B2 | general | submit:verb, transmit:verb, transmission:noun, dismiss:verb, commission:noun, committee:noun |
| 12 | b2-general-root-fer-carry-2 | root | B2 | general | reference:noun, conference:noun, interfere:verb, infer:verb, inference:noun, preferable:adjective, preferably:adverb |
| 13 | b2-general-root-rupt-break | root | B2 | general | interrupt:verb, interruption:noun, disrupt:verb, erupt:verb, eruption:noun, corrupt:adjective, corruption:noun, bankrupt:verb |
| 14 | b2-general-root-grad-step | root | B2 | general | aggressive:adjective, aggressively:adverb, gradual:adjective, gradually:adverb, progress:verb, progressive:adjective, undergraduate:noun |
| 15 | b2-general-root-sens-feel | root | B2 | general | sensation:noun, sense:verb, sensible:adjective, sensitive:adjective, consensus:noun, nonsense:noun, consent:noun |
| 16 | b2-general-root-vis-see-2 | root | B2 | general | invisible:adjective, visibly:adverb, supervise:verb, supervision:noun, supervisor:noun, provision:noun, visually:adverb |
| 17 | b2-general-root-ject-throw-2 | root | B2 | general | injection:noun, objective:adjective, project:noun, projection:noun, rejection:noun, object:verb |
| 18 | b2-society-politics-and-parliament | topic | B2 | society | parliament:noun, legislation:noun, campaign:noun, candidate:noun, ballot:noun, minister:noun, treaty:noun, regime:noun |
| 19 | b2-society-social-issues | topic | B2 | society | racism:noun, sexism:noun, stereotype:noun, refugee:noun, welfare:noun, pension:noun, migration:noun, ethnic:adjective |
| 20 | b2-society-law-and-trial | topic | B2 | society | burglary:noun, fraud:noun, offender:noun, penalty:noun, lawsuit:noun, jury:noun, trial:noun, prosecute:verb |
| 21 | b2-work-the-economy | topic | B2 | work | inflation:noun, recession:noun, revenue:noun, profit:noun, deficit:noun, stock market:noun, investment:noun, entrepreneur:noun |
| 22 | b2-work-companies | topic | B2 | work | corporation:noun, merger:noun, supplier:noun, manufacturer:noun, marketing:noun, retailer:noun, employer:noun, employee:noun |
| 23 | b2-work-salary-and-payments | topic | B2 | work | salary:noun, wage:noun, loan:noun, debit card:noun, earnings:noun, purchase:noun, payment:noun, mortgage:noun |
| 24 | b2-work-skills-at-work | topic | B2 | work | flexible:adjective, competent:adjective, dynamic:adjective, skilled:adjective, initiative:noun, motivated:adjective, willing:adjective, qualification:noun |
| 25 | b2-education-university-life | topic | B2 | education | tuition:noun, diploma:noun, faculty:noun, seminar:noun, thesis:noun, tutor:noun, enroll:verb, dropout:noun |
| 26 | b2-education-academic-writing | topic | B2 | education | assess:verb, assessment:noun, evaluate:verb, evaluation:noun, interpret:verb, interpretation:noun, assumption:noun, implication:noun |
| 27 | b2-health-health-care | topic | B2 | health | physician:noun, pharmacist:noun, therapy:noun, therapist:noun, vaccine:noun, quarantine:noun, medication:noun, health care:noun |
| 28 | b2-health-infectious-diseases | topic | B2 | health | malaria:noun, tuberculosis:noun, pneumonia:noun, influenza:noun, infectious:adjective, infect:verb, inflammation:noun, tumor:noun |
| 29 | b2-environment-climate-crisis | topic | B2 | environment | global warming:noun, climate change:noun, carbon footprint:noun, deforestation:noun, drought:noun, ozone:noun, carbon dioxide:noun, ecologist:noun |
| 30 | b2-environment-energy-and-hazards | topic | B2 | environment | solar:adjective, energy:noun, hazardous:adjective, toxic:adjective, contaminate:verb, landslide:noun, evacuate:verb, outbreak:noun |
| 31 | b2-technology-digital-tools | topic | B2 | technology | database:noun, hardware:noun, broadband:noun, laptop:noun, browser:noun, antivirus:noun, innovative:adjective, innovation:noun |
| 32 | b2-technology-using-software | topic | B2 | technology | cyberspace:noun, download:noun, upgrade:verb, input:noun, output:noun, keystroke:noun, bookmark:noun, user:noun |
| 33 | b2-society-news-media | topic | B2 | society | tabloid:noun, editorial:noun, broadcaster:noun, newscaster:noun, publicity:noun, feedback:noun, anchorperson:noun, journalism:noun |
| 34 | b2-travel-getting-away | topic | B2 | travel | accommodation:noun, brochure:noun, excursion:noun, expedition:noun, pedestrian:noun, commute:verb, rush hour:noun, landing:noun |
| 35 | b2-family-life-events | topic | B2 | family | retirement:noun, divorce:noun, upbringing:noun, infant:noun, widow:noun, heritage:noun, inherit:verb, ritual:noun |
| 36 | b2-society-personality-types | topic | B2 | society | optimist:noun, pessimist:noun, optimistic:adjective, pessimistic:adjective, arrogant:adjective, humble:adjective, sincere:adjective, ambitious:adjective |
| 37 | b2-society-reactions | topic | B2 | society | astonished:adjective, thrilled:adjective, relieved:adjective, irritated:adjective, puzzled:adjective, reluctant:adjective, ecstatic:adjective, furious:adjective |
| 38 | b2-society-arts-and-culture | topic | B2 | society | ballet:noun, cathedral:noun, masterpiece:noun, melody:noun, genre:noun, legend:noun, costume:noun, parade:noun |
| 39 | b2-sports-competitions | topic | B2 | sports | marathon:noun, athletics:noun, semi-final:noun, trophy:noun, coach:verb, squad:noun, sprint:noun, scuba:noun |
| 40 | b2-home-parts-of-a-house | topic | B2 | home | ceiling:noun, corridor:noun, cellar:noun, chimney:noun, porch:noun, backyard:noun, cottage:noun, mansion:noun |
| 41 | b2-food-kitchen-ingredients | topic | B2 | food | recipe:noun, pancake:noun, vinegar:noun, herb:noun, mango:noun, pumpkin:noun, walnut:noun, pudding:noun |
| 42 | b2-general-collocation-make-reach-draw | collocation | B2 | general | conclusion:noun, agreement:noun, compromise:noun, contribution:noun, difference:noun, comparison:noun |
| 43 | b2-general-collocation-meet-raise-pose | collocation | B2 | general | requirement:noun, demand:noun, challenge:noun, threat:noun, standard:noun, expectation:noun |
| 44 | b2-general-collocation-carry-out-conduct | collocation | B2 | general | investigation:noun, procedure:noun, scheme:noun, survey:noun, inquiry:noun, study:noun |
| 45 | b2-general-synonym-decrease | synonym | B2 | general | decrease:verb, decline:verb, shrink:verb, lessen:verb, weaken:verb, worsen:verb |
| 46 | b2-general-synonym-show | synonym | B2 | general | demonstrate:verb, illustrate:verb, indicate:verb, reveal:verb, imply:verb, suggest:verb |
| 47 | b2-general-synonym-problem | synonym | B2 | general | obstacle:noun, barrier:noun, setback:noun, dilemma:noun, hazard:noun, nuisance:noun |
| 48 | b2-general-synonym-improve | synonym | B2 | general | enhance:verb, boost:verb, strengthen:verb, facilitate:verb, develop:verb, advance:verb |
| 49 | b2-general-family-create | family | B2 | general | create:verb, creative:adjective, creativity:noun, creator:noun, creation:noun, creatively:adverb |
| 50 | b2-general-family-satisfy | family | B2 | general | satisfy:verb, satisfied:adjective, satisfaction:noun, satisfactory:adjective, unsatisfactory:adjective, dissatisfied:adjective, dissatisfaction:noun |

## Đợt 2 · p2-a2 (20 nhóm)

Part: `p2-a2`

| # | slug | type | cefr | topic | words |
| --- | --- | --- | --- | --- | --- |
| 1 | a2-society-feelings-and-reactions | topic | A2 | society | bored:adjective, disappointed:adjective, grateful:adjective, pleased:adjective, relaxed:adjective, surprised:adjective, worried:adjective, amused:adjective |
| 2 | a2-general-adverbs-of-manner | topic | A2 | general | angrily:adverb, happily:adverb, quietly:adverb, slowly:adverb, loudly:adverb, softly:adverb, sadly:adverb, badly:adverb |
| 3 | a2-general-adverbs-of-degree | topic | A2 | general | extremely:adverb, fairly:adverb, quite:adverb, rather:adverb, hardly:adverb, nearly:adverb, mostly:adverb, roughly:adverb |
| 4 | a2-general-linking-words | topic | A2 | general | however:adverb, therefore:adverb, instead:adverb, besides:adverb, anyway:adverb, actually:adverb, basically:adverb, indeed:adverb |
| 5 | a2-general-time-adverbs | topic | A2 | general | recently:adverb, nowadays:adverb, someday:adverb, finally:adverb, forever:adverb, twice:adverb, anymore:adverb, ahead:adverb |
| 6 | a2-general-shapes-and-textures | topic | A2 | general | wide:adjective, straight:adjective, square:adjective, smooth:adjective, loose:adjective, soft:adjective, simple:adjective, double:adjective |
| 7 | a2-general-colours-and-materials | topic | A2 | general | purple:adjective, silver:adjective, golden:adjective, gold:noun, metal:noun, wooden:adjective, pink:noun, brown:noun |
| 8 | a2-society-giving-advice | topic | A2 | society | advise:verb, invite:verb, apologize:verb, complain:verb, remind:verb, explain:verb, mention:noun, request:noun |
| 9 | a2-education-thinking-verbs | topic | A2 | education | consider:verb, realize:verb, expect:verb, wonder:verb, wish:verb, decide:verb, appreciate:verb, trust:verb |
| 10 | a2-general-action-verbs | topic | A2 | general | throw:verb, pull:verb, hit:verb, shoot:verb, steal:verb, rob:verb, attack:verb, avoid:verb |
| 11 | a2-general-change-verbs | topic | A2 | general | adjust:verb, bend:verb, mix:verb, divide:verb, replace:verb, return:verb, move:verb, continue:verb |
| 12 | a2-society-emergencies | topic | A2 | society | accident:noun, alarm:noun, emergency:noun, danger:noun, dangerous:adjective, fault:noun, escape:noun, survive:verb |
| 13 | a2-general-big-ideas | topic | A2 | general | truth:noun, fact:noun, wisdom:noun, power:noun, purpose:noun, sense:noun, system:noun |
| 14 | a2-travel-places-and-buildings | topic | A2 | travel | castle:noun, museum:noun, mosque:noun, village:noun, gate:noun, path:noun, kingdom:noun, downtown:adverb |
| 15 | a2-society-types-of-people | topic | A2 | society | barber:noun, fisherman:noun, soldier:noun, guard:noun, hero:noun, killer:noun, stranger:noun, superstar:noun |
| 16 | a2-environment-sun-and-shade | topic | A2 | environment | breeze:noun, shade:noun, shadow:noun, sunglasses:noun, sunlight:noun, snow:verb, wet:adjective, dry:verb |
| 17 | a2-home-small-objects | topic | A2 | home | envelope:noun, stamp:noun, ring:noun, rope:noun, string:noun, tape:noun, scissors:noun, screw:noun |
| 18 | a2-general-measurements | topic | A2 | general | centimeter:noun, meter:noun, kilometer:noun, kilo:noun, kilogram:noun, gram:noun, liter:noun, inch:noun |
| 19 | a2-family-describing-people | topic | A2 | family | blonde:adjective, good-looking:adjective, silly:adjective, lively:adjective, mad:adjective, greedy:adjective, gentle:adjective, wise:adjective |
| 20 | a2-society-pop-culture | topic | A2 | society | hip hop:noun, rap:noun, disco:noun, lyric:adjective, classical music:noun, comic:noun, clown:noun, magic:noun |

## Đợt 2 · p2-b1 (59 nhóm)

Part: `p2-b1`

| # | slug | type | cefr | topic | words |
| --- | --- | --- | --- | --- | --- |
| 1 | b1-education-grammar-terms-2 | topic | B1 | education | adverb:noun, adverbial:adjective, definite article:noun, indefinite article:noun, infinitive:noun, participle:noun, modal verb:noun, complement:noun |
| 2 | b1-education-school-administration | topic | B1 | education | academy:noun, institute:noun, registration:noun, noticeboard:noun, preschool:adjective, guidance:noun, preparation:noun, educate:verb |
| 3 | b1-education-research-methods | topic | B1 | education | diagram:noun, finding:noun, brainstorming:noun, abstract:adjective, academic:adjective, derive:verb, calculation:noun |
| 4 | b1-education-language-learning | topic | B1 | education | bilingual:adjective, fluent:adjective, fluently:adverb, accent:noun, oral:noun, spelling:noun, irregular:adjective, intermediate:adjective |
| 5 | b1-society-positive-qualities | topic | B1 | society | courageous:adjective, bravely:adverb, generous:adjective, honest:adjective, honesty:noun, loyal:adjective, loyalty:noun, faithful:adjective |
| 6 | b1-society-negative-qualities | topic | B1 | society | selfish:adjective, stubborn:adjective, cruel:adjective, dishonest:adjective, foolish:adjective, nasty:adjective, awkward:adjective, vain:adjective |
| 7 | b1-society-curiosity-and-drive | topic | B1 | society | curious:adjective, curiosity:noun, confidence:noun, hesitate:verb, determination:noun, determine:verb, enthusiasm:noun, enthusiastic:adjective |
| 8 | b1-shopping-old-and-valuable | topic | B1 | shopping | ancient:adjective, antique:noun, precious:adjective, valuable:adjective, delicate:adjective, fake:adjective, solid:adjective, rough:adjective |
| 9 | b1-general-light-and-shine | topic | B1 | general | shiny:adjective, dazzle:noun, flash:adjective, sparkle:noun, illuminate:verb, brightly:adverb, glint:noun |
| 10 | b1-general-sounds | topic | B1 | general | loud:adjective, loudspeaker:noun, whisper:noun, thunderous:adjective, noisily:adverb, bang:noun, silent:adjective, giggle:noun |
| 11 | b1-work-debt-and-luxury | topic | B1 | work | owe:verb, repay:verb, deserve:verb, charge:noun, penniless:adjective, luxury:noun, purse:noun |
| 12 | b1-society-emotional-reactions | topic | B1 | society | admire:verb, congratulate:verb, forgive:verb, scold:verb, praise:noun, blame:verb, boast:verb, insist:verb |
| 13 | b1-general-body-movement | topic | B1 | general | bounce:verb, grab:verb, slip:verb, tumble:verb, wave:verb, twist:verb, stretch:verb, shake:verb |
| 14 | b1-general-talking-and-laughing | topic | B1 | general | chat:noun, dialog:noun, comment:noun, chuckle:noun, laughter:noun, laugh:noun, sigh:noun, gesture:noun |
| 15 | b1-home-repairs-and-damage | topic | B1 | home | repair:verb, mend:verb, fix:verb, damage:verb, crash:verb, burst:verb, crush:noun, ruin:noun |
| 16 | b1-society-beliefs-and-values | topic | B1 | society | belief:noun, moral:noun, principle:noun, honor:noun, devotion:noun, passion:noun, respect:noun |
| 17 | b1-society-safety | topic | B1 | society | safety:noun, secure:adjective, security:noun, caution:noun, cautious:adjective, helmet:noun, warning:noun, warn:verb |
| 18 | b1-society-war-and-conflict | topic | B1 | society | army:noun, battle:noun, enemy:noun, weapon:noun, bomb:noun, conflict:noun, defend:verb, conquer:verb |
| 19 | b1-society-history | topic | B1 | society | dynasty:noun, empire:noun, emperor:noun, historian:noun, historic:adjective, historical:adjective, era:noun, warrior:noun |
| 20 | b1-society-celebrations | topic | B1 | society | festive:adjective, firework:noun, greeting:noun, applause:noun, applaud:verb, occasion:noun, farewell:noun, invitation:noun |
| 21 | b1-society-stories-and-writing | topic | B1 | society | biography:noun, novelist:noun, tale:noun, proverb:noun, narrative:adjective, narrate:verb, fantasy:noun |
| 22 | b1-environment-space-and-science | topic | B1 | environment | astronomer:noun, comet:noun, orbit:noun, universe:noun, phenomenon:noun, sphere:noun, geology:noun, diameter:noun |
| 23 | b1-general-amounts | topic | B1 | general | amount:noun, quantity:noun, percent:noun, dozen:noun, majority:noun, average:noun, total:noun, maximum:noun |
| 24 | b1-general-position-and-direction | topic | B1 | general | aside:adverb, nearby:adjective, opposite:adverb, southern:adjective, outer:adjective, inner:adjective, distant:adjective, edge:noun |
| 25 | b1-general-words-with-un | topic | B1 | general | unable:adjective, unlikely:adjective, unlucky:adjective, unfair:adjective, unfortunate:adjective, unclear:adjective, unexpected:adjective, unknown:adjective |
| 26 | b1-general-words-with-in-im | topic | B1 | general | inconvenient:adjective, incorrect:adjective, indirect:adjective, impossible:adjective, impatient:adjective, incredible:adjective, inevitable:adjective |
| 27 | b1-general-words-with-less-ful | topic | B1 | general | endless:adjective, helpless:adjective, hopeless:adjective, useless:adjective, hopeful:adjective, hopefully:adverb |
| 28 | b1-sports-sports-verbs | topic | B1 | sports | dive:verb, fish:verb, ski:verb, surf:verb, train:verb, bowl:verb, bat:verb, hike:noun |
| 29 | b1-general-persuading-and-responding | topic | B1 | general | convince:verb, persuade:verb, persuasive:adjective, request:verb, respond:verb, react:verb, reply:verb, deny:verb |
| 30 | b1-education-thinking-and-knowing | topic | B1 | education | assume:verb, guess:noun, recall:verb, realistic:adjective, conclude:verb, estimate:verb, insight:noun, notion:noun |
| 31 | b1-society-rules-and-councils | topic | B1 | society | policy:noun, forbidden:adjective, prohibition:noun, declaration:noun, constitution:noun, council:noun, county:noun |
| 32 | b1-home-morning-routine | topic | B1 | home | routine:noun, wake:verb, shave:verb, bathe:verb, undress:verb, dress:verb, hairdryer:noun, comb:noun |
| 33 | b1-health-body-parts-2 | topic | B1 | health | foot:noun, forehead:noun, heel:noun, thumb:noun, wrist:noun, calf:noun, vein:noun, breast:noun |
| 34 | b1-health-smoking-and-allergies | topic | B1 | health | smoker:noun, drunk:adjective, alcoholic:adjective, cigarette:noun, allergic:adjective, tobacco:noun, drug:noun |
| 35 | b1-society-people-and-relationships | topic | B1 | society | acquaintance:noun, buddy:noun, brotherhood:noun, fellow:noun, gentleman:noun, mankind:noun, humanity:noun, dude:noun |
| 36 | b1-society-legal-terms | topic | B1 | society | civil:adjective, legal:adjective, legally:adverb, illegally:adverb, lawful:adjective, outlaw:noun, sheriff:noun, detective:noun |
| 37 | b1-society-politicians-and-offices | topic | B1 | society | governor:noun, mayor:noun, representative:noun, first lady:noun, vice president:noun, president:noun, govern:verb |
| 38 | b1-society-freedom-and-oppression | topic | B1 | society | liberate:verb, liberation:noun, slavery:noun, oppression:noun, invasion:noun, invade:verb, reunification:noun, reunify:verb |
| 39 | b1-society-violence-and-terror | topic | B1 | society | terrorism:noun, terrorist:noun, violence:noun, murderer:noun, murder:verb, notorious:adjective, theft:noun, burglar:noun |
| 40 | b1-travel-vehicles | topic | B1 | travel | van:noun, wagon:noun, windscreen:noun, motorcycle:noun, parachute:noun, canteen:noun |
| 41 | b1-home-household-chores | topic | B1 | home | ironing:noun, iron:verb, knit:verb, hang:verb, lock:verb, knock:verb, wrap:verb, fold:verb |
| 42 | b1-home-describing-a-room | topic | B1 | home | dusty:adjective, messy:adjective, untidy:adjective, shut:adjective, upstairs:adjective, downstairs:adjective, next-door:adjective, first-floor:adjective |
| 43 | b1-shopping-clothes-and-details | topic | B1 | shopping | accessory:noun, garment:noun, gown:noun, collar:noun, sleeve:noun, navy blue:adjective, well-dressed:adjective, mule:noun |
| 44 | b1-shopping-buying-and-selling | topic | B1 | shopping | buyer:noun, carton:noun, register:noun, second-hand:adjective, self-service:adjective, shop:verb, tissue:noun, advert:noun |
| 45 | b1-sports-more-sports | topic | B1 | sports | boxing:noun, handball:noun, ice hockey:noun, ice skating:noun, golfer:noun, climber:noun, sportsmanship:noun, athletic:adjective |
| 46 | b1-environment-water-and-land | topic | B1 | environment | bay:noun, canal:noun, dam:noun, flow:noun, shallow:adjective, steep:adjective |
| 47 | b1-environment-heat-and-cold | topic | B1 | environment | melt:verb, steam:noun, heat:verb, warmth:noun, warm:verb, boil:verb, freeze:verb |
| 48 | b1-health-sad-feelings | topic | B1 | health | nervousness:noun, sadness:noun, anger:noun, rage:noun, despair:noun, misery:noun, sorrow:noun, boredom:noun |
| 49 | b1-food-preserved-and-plain-food | topic | B1 | food | canned:adjective, frozen:adjective, oily:adjective, hearty:adjective, flat:adjective, ration:noun |
| 50 | b1-general-time-and-frequency-adverbs | topic | B1 | general | annually:adverb, currently:adverb, eventually:adverb, frequently:adverb, immediately:adverb, lately:adverb, occasionally:adverb, rarely:adverb |
| 51 | b1-general-degree-adverbs | topic | B1 | general | absolutely:adverb, altogether:adverb, entirely:adverb, completely:adverb, totally:adverb, largely:adverb, merely:adverb, barely:adverb |
| 52 | b1-general-connectors | topic | B1 | general | furthermore:adverb, moreover:adverb, nevertheless:adverb, nonetheless:adverb, otherwise:adverb, meanwhile:adverb, thus:adverb, whenever:adverb |
| 53 | b1-general-change-verbs-2 | topic | B1 | general | adapt:verb, modify:verb, vary:verb, renew:verb, restore:verb, rebuild:verb, rearrange:verb, enrich:verb |
| 54 | b1-general-trends-and-numbers | topic | B1 | general | increase:noun, decrease:noun, decline:noun, rise:noun, gain:noun, loss:noun, shortage:noun |
| 55 | b1-general-describing-charts | topic | B1 | general | graph:noun, chart:noun, proportion:noun, scale:noun, pattern:noun, measure:noun |
| 56 | b1-general-cause-and-effect | topic | B1 | general | cause:verb, affect:verb, involve:verb, contribute:verb, lead:verb, result:verb, consequence:noun, influence:noun |
| 57 | b1-general-comparing | topic | B1 | general | contrast:noun, similarity:noun, similarly:adverb, alike:adjective, distinction:noun, resemble:verb, mutual:adjective |
| 58 | b1-general-problems-and-solutions | topic | B1 | general | solution:noun, crisis:noun, chaos:noun, burden:noun, remedy:noun, overcome:verb, resolve:verb |
| 59 | b1-general-periods-of-time | topic | B1 | general | fortnight:noun, annual:adjective, monthly:adjective, weekly:adjective, daily:adjective, lifelong:adjective, temporary:adjective, permanent:adjective |

## Đợt 2 · p2-b2 (78 nhóm)

Part: `p2-b2`

| # | slug | type | cefr | topic | words |
| --- | --- | --- | --- | --- | --- |
| 1 | b2-general-root-pos-put-1 | root | B2 | general | compose:verb, composition:noun, component:noun, compound:noun, expose:verb, impose:verb, deposit:verb, disposition:noun |
| 2 | b2-general-root-pos-put-2 | root | B2 | general | oppose:verb, opponent:noun, opposition:noun, propose:verb, proponent:noun, suppose:verb, postpone:verb, pose:noun |
| 3 | b2-general-root-ced-go | root | B2 | general | access:verb, accessible:adjective, concede:verb, concession:noun, exceed:verb, excess:noun, precede:verb, proceed:verb |
| 4 | b2-general-root-fac-make-1 | root | B2 | general | factor:noun, factory:noun, manufacture:verb, manufacturing:noun, artificial:adjective, official:adjective, beneficial:adjective, deficiency:noun |
| 5 | b2-general-root-fac-make-2 | root | B2 | general | effective:adjective, effectively:adverb, effectiveness:noun, ineffective:adjective, efficiency:noun, sufficient:adjective, insufficient:adjective, sufficiently:adverb |
| 6 | b2-general-root-ply-fold | root | B2 | general | apply:verb, applicant:noun, complicate:verb, complicated:adjective, duplicate:noun, duplication:noun, multiply:verb, replica:noun |
| 7 | b2-general-root-vent-come | root | B2 | general | advent:noun, adventurous:adjective, convention:noun, conventional:adjective, event:noun, inventor:noun, prevent:verb, prevention:noun |
| 8 | b2-general-root-sign-mark | root | B2 | general | assign:verb, design:verb, resign:verb, resignation:noun, signature:noun, significance:noun, significantly:adverb, signify:verb |
| 9 | b2-general-root-mot-move | root | B2 | general | emotion:noun, emotional:adjective, emotionally:adverb, motion:noun, motionless:adjective, motive:noun, remove:verb, motorist:noun |
| 10 | b2-general-root-cid-fall-cut | root | B2 | general | coincide:verb, coincidence:noun, incident:noun, accidental:adjective, accidentally:adverb, precise:adjective, precisely:adverb, suicide:noun |
| 11 | b2-general-root-spir-breathe | root | B2 | general | aspiration:noun, aspire:verb, inspiration:noun, inspirational:adjective, inspire:verb, perspiration:noun, respiration:noun, respiratory:adjective |
| 12 | b2-general-root-viv-live | root | B2 | general | revival:noun, revive:verb, survival:noun, survivor:noun, vital:adjective, vitamin:noun, vivid:adjective, vividly:adverb |
| 13 | b2-general-root-log-word | root | B2 | general | analogy:noun, apology:noun, biological:adjective, chronological:adjective, ideology:noun, logic:noun, logical:adjective, psychology:noun |
| 14 | b2-general-family-participate | family | B2 | general | participate:verb, participation:noun, participant:noun, partial:adjective, particular:adjective, particularly:adverb |
| 15 | b2-general-family-relate | family | B2 | general | relate:verb, relation:noun, relationship:noun, relative:adjective, relatively:adverb, related:adjective |
| 16 | b2-general-family-general | family | B2 | general | general:adjective, generally:adverb, generalize:verb, generalization:noun, generate:verb, generosity:noun |
| 17 | b2-general-family-electric | family | B2 | general | electric:adjective, electrical:adjective, electricity:noun, electrician:noun, electronic:adjective, electronics:noun |
| 18 | b2-general-synonym-keep | synonym | B2 | general | maintain:verb, sustain:verb, retain:verb, keep:verb, hold:verb, safeguard:verb |
| 19 | b2-general-synonym-hard | synonym | B2 | general | tough:adjective, tricky:adjective, demanding:adjective, exhausting:adjective, difficult:adjective, burdensome:adjective |
| 20 | b2-society-ancient-history | topic | B2 | society | archaeologist:noun, aristocracy:noun, colonial:adjective, monastery:noun, tomb:noun, relic:noun, nobility:noun, noble:adjective |
| 21 | b2-society-military | topic | B2 | society | battlefield:noun, bomber:noun, bombing:noun, commander:noun, guerrilla:noun, missile:noun, navy:noun, troop:noun |
| 22 | b2-society-faith-and-worship | topic | B2 | society | altar:noun, pastor:noun, worship:noun, god:noun, hell:noun, devil:noun, immortal:adjective, mortal:adjective |
| 23 | b2-society-courts-and-claims | topic | B2 | society | allegation:noun, condemn:verb, confess:verb, confession:noun, sue:verb, testify:verb, testimony:noun, ban:noun |
| 24 | b2-society-diplomacy | topic | B2 | society | ambassador:noun, chancellor:noun, diplomat:noun, embassy:noun, senator:noun, federal:adjective, province:noun, tyrant:noun |
| 25 | b2-work-business-vocabulary | topic | B2 | work | client:noun, commerce:noun, consultant:noun, corporate:adjective, merchandise:noun, outlet:noun, audit:noun, bid:verb |
| 26 | b2-work-wealth-and-finance | topic | B2 | work | fiscal:adjective, equity:noun, stock:noun, wealthy:adjective, billion:noun, millionaire:noun, lucrative:adjective, debit:noun |
| 27 | b2-work-job-losses-and-hiring | topic | B2 | work | redundant:adjective, downsize:verb, recruit:verb, trainee:noun, workaholic:adjective, overtime:noun, paperwork:noun, workman:noun |
| 28 | b2-environment-crops-and-farms | topic | B2 | environment | barn:noun, berry:noun, grain:noun, hay:noun, wheat:noun, barley:noun, soybean:noun, lawn:noun |
| 29 | b2-environment-wild-animals | topic | B2 | environment | beak:noun, donkey:noun, eagle:noun, owl:noun, penguin:noun, kangaroo:noun, leopard:noun, wolf:noun |
| 30 | b2-environment-more-animals | topic | B2 | environment | crab:noun, clam:noun, coral:noun, wasp:noun, worm:noun, zebra:noun, crocodile:noun, rhinoceros:noun |
| 31 | b2-environment-flowers-and-weeds | topic | B2 | environment | bud:noun, blossom:noun, dandelion:noun, orchid:noun, pine:noun, tulip:noun, weed:noun, hedge:noun |
| 32 | b2-environment-landforms | topic | B2 | environment | creek:noun, crater:noun, gorge:noun, ridge:noun, lava:noun, wilderness:noun, coastline:noun, lowland:noun |
| 33 | b2-environment-sky-and-weather | topic | B2 | environment | rainbow:noun, rainstorm:noun, mist:noun, hail:verb, dawn:noun, moonlight:noun, sunbeam:noun, temperate:adjective |
| 34 | b2-society-painful-feelings | topic | B2 | society | agony:noun, anguish:noun, dread:verb, grief:noun, grieve:verb, humiliate:verb, humiliating:adjective, humiliation:noun |
| 35 | b2-society-happy-feelings | topic | B2 | society | delight:verb, glee:noun, gaiety:noun, cheerfully:adverb, cheerfulness:noun, thrill:noun, thrilling:adjective, amazement:noun |
| 36 | b2-family-difficult-characters | topic | B2 | family | bossy:adjective, cheeky:adjective, childish:adjective, clumsy:adjective, coward:noun, naughty:adjective, stingy:adjective, moody:adjective |
| 37 | b2-family-likeable-characters | topic | B2 | family | admirable:adjective, caring:adjective, charming:adjective, easygoing:adjective, thoughtful:adjective, sociable:adjective, tolerant:adjective, witty:adjective |
| 38 | b2-family-appearance | topic | B2 | family | bony:adjective, hairy:adjective, elegant:adjective, glamorous:adjective, shabby:adjective, stylish:adjective, tanned:adjective, picturesque:adjective |
| 39 | b2-health-body-details | topic | B2 | health | artery:noun, bloodstream:noun, bruise:noun, jaw:noun, nostril:noun, thigh:noun, throat:noun, eyebrow:noun |
| 40 | b2-health-medical-treatment | topic | B2 | health | ointment:noun, dose:noun, antibacterial:adjective, chemotherapy:noun, paralysis:noun, penicillin:noun, outpatient:noun, paramedic:adjective |
| 41 | b2-food-preparing-food | topic | B2 | food | chop:verb, peel:verb, slice:verb, stew:noun, mixture:noun, pickle:noun, cocktail:noun, coconut:noun |
| 42 | b2-shopping-fabrics-and-clothes | topic | B2 | shopping | cardigan:noun, denim:noun, fabric:noun, linen:noun, pajamas:noun, overcoat:noun, waistcoat:noun, bikini:noun |
| 43 | b2-home-household-items | topic | B2 | home | laundry:noun, rug:noun, tray:noun, tub:noun, stool:noun, cabinet:noun, fireplace:noun, doorway:noun |
| 44 | b2-travel-modern-transport | topic | B2 | travel | aircraft:noun, helicopter:noun, trolley:noun, scooter:noun, skateboard:noun, steering wheel:noun, yacht:noun, caravan:noun |
| 45 | b2-travel-adventure-travel | topic | B2 | travel | trek:noun, stopover:noun, getaway:noun, nomad:noun, outback:noun, tribe:noun, villa:noun, pavement:noun |
| 46 | b2-sports-martial-arts-and-more | topic | B2 | sports | boxer:noun, skateboarder:noun, cyclist:noun, judo:noun, martial art:noun, polo:noun, rally:noun, pitch:noun |
| 47 | b2-society-music-genres | topic | B2 | society | ballad:noun, cello:noun, cellist:noun, karaoke:noun, reggae:noun, salsa:noun, soundtrack:noun, playwright:noun |
| 48 | b2-education-punctuation-and-grammar | topic | B2 | education | apostrophe:noun, colon:noun, semicolon:noun, hyphen:noun, clause:noun, conjunction:noun, syllable:noun, slang:noun |
| 49 | b2-education-clear-and-unclear-speech | topic | B2 | education | ambiguous:adjective, ambiguity:noun, articulate:verb, eloquent:adjective, eloquence:noun, verbal:adjective, verbally:adverb, metaphor:noun |
| 50 | b2-education-academic-verbs | topic | B2 | education | assert:verb, attribute:verb, clarify:verb, compile:verb, justify:verb, quantify:verb, refute:verb, specify:verb |
| 51 | b2-education-academic-nouns | topic | B2 | education | core:noun, paradox:noun, phase:noun, sector:noun, segment:noun, theme:noun, trait:noun, dimension:noun |
| 52 | b2-society-likes-and-dislikes | topic | B2 | society | despise:verb, adore:verb, envy:verb, tolerate:verb, obey:verb, offend:verb, yearn:verb, regret:noun |
| 53 | b2-society-pressure-and-bullying | topic | B2 | society | bully:verb, urge:verb, plead:verb, manipulate:verb, threaten:verb, torture:verb, insult:verb, betray:verb |
| 54 | b2-general-movement-verbs-3 | topic | B2 | general | crawl:verb, dash:verb, flee:verb, kneel:verb, leap:verb, lean:verb, tiptoe:verb, stride:verb |
| 55 | b2-general-using-hands | topic | B2 | general | clap:verb, grip:verb, pluck:verb, punch:verb, slap:verb, squeeze:verb, stroke:verb, tickle:verb |
| 56 | b2-general-noises | topic | B2 | general | bark:verb, buzz:verb, mumble:verb, mutter:verb, roar:verb, sob:verb, snore:verb, yawn:verb |
| 57 | b2-general-vivid-adjectives | topic | B2 | general | fierce:adjective, gloomy:adjective, grim:adjective, hilarious:adjective, breathtaking:adjective, bizarre:adjective, exotic:adjective, dreadful:adjective |
| 58 | b2-general-negative-adjectives | topic | B2 | general | absurd:adjective, faulty:adjective, lousy:adjective, trivial:adjective, worthless:adjective, pointless:adjective, ridiculous:adjective |
| 59 | b2-general-manner-adverbs | topic | B2 | general | admiringly:adverb, brilliantly:adverb, desperately:adverb, eagerly:adverb, frantically:adverb, furiously:adverb, nervously:adverb, hastily:adverb |
| 60 | b2-general-opinion-adverbs | topic | B2 | general | admittedly:adverb, frankly:adverb, ironically:adverb, presumably:adverb, regrettably:adverb, undoubtedly:adverb, ideally:adverb, naturally:adverb |
| 61 | b2-general-intensity-adverbs | topic | B2 | general | considerably:adverb, dramatically:adverb, exceptionally:adverb, extraordinarily:adverb, remarkably:adverb, tremendously:adverb, utterly:adverb, virtually:adverb |
| 62 | b2-general-words-with-un-2 | topic | B2 | general | unfamiliar:adjective, unforeseen:adjective, unimaginable:adjective, unreliable:adjective, unrealistic:adjective, unreasonable:adjective, unwilling:adjective, unwise:adjective |
| 63 | b2-general-words-with-ir-im-in | topic | B2 | general | irrational:adjective, irresponsible:adjective, irresistible:adjective, immoral:adjective, impractical:adjective, impartial:adjective, inadequate:adjective, inaccurate:adjective |
| 64 | b2-general-words-with-over-under | topic | B2 | general | overlook:verb, overhear:verb, overtake:verb, overestimate:verb, underestimate:verb, overall:adjective, undergo:verb, undertake:verb |
| 65 | b2-general-words-with-mis-dis | topic | B2 | general | misunderstand:verb, misleading:adjective, mistreat:verb, misfortune:noun, dishonesty:noun, disorder:noun, disregard:noun, discriminate:verb |
| 66 | b2-society-printed-information | topic | B2 | society | leaflet:noun, handout:noun, caption:noun, subtitle:noun, footnote:noun, query:noun, booklet:noun, quotation:noun |
| 67 | b2-society-ethics | topic | B2 | society | ethic:noun, morality:noun, conscience:noun, dignity:noun, virtue:noun, guilt:noun, guilty:adjective, innocent:adjective |
| 68 | b2-general-risk-and-uncertainty | topic | B2 | general | risky:adjective, uncertain:adjective, uncertainty:noun, doubtful:adjective, gambling:noun, venture:noun, jeopardize:verb |
| 69 | b2-society-community-and-neighbours | topic | B2 | society | community:noun, neighboring:adjective, villager:noun, islander:noun, outsider:noun, immigrant:noun, ghetto:noun, suburb:noun |
| 70 | b2-society-urban-and-rural | topic | B2 | society | urban:adjective, rural:adjective, outskirts:noun, intersection:noun, crossroads:noun, citywide:adjective, lighting:noun |
| 71 | b2-society-death-and-memory | topic | B2 | society | death:noun, funeral:noun, grave:noun, burial:noun, cemetery:noun, coffin:noun, gravestone:noun, memorial:noun |
| 72 | b2-technology-scientific-instruments | topic | B2 | technology | laser:noun, radar:noun, microphone:noun, microscope:noun, telescope:noun, thermometer:noun, barometer:noun, amplifier:noun |
| 73 | b2-education-chemistry-and-materials | topic | B2 | education | acid:noun, aluminum:noun, ammonia:noun, carbon:noun, copper:noun, kerosene:noun, sulfur:noun, ash:noun |
| 74 | b2-education-evolution-and-genes | topic | B2 | education | evolution:noun, evolve:verb, particle:noun, DNA:noun, species:noun, gravitation:noun, germ:noun, microbe:noun |
| 75 | b2-education-shapes-and-numbers | topic | B2 | education | equation:noun, triangle:noun, cube:noun, oval:adjective, rectangular:adjective, numerical:adjective, mathematical:adjective, percentage:noun |
| 76 | b2-general-time-and-age | topic | B2 | general | decade:noun, daytime:noun, lifetime:noun, momentary:adjective, momentarily:adverb, timeless:adjective, hourly:adjective, wartime:noun |
| 77 | b2-travel-describing-places | topic | B2 | travel | cozy:adjective, luxurious:adjective, vacant:adjective, bustling:adjective, lush:adjective, barren:adjective, rocky:adjective, desolation:noun |
| 78 | b2-general-hedging-adverbs | topic | B2 | general | scarcely:adverb, seldom:adverb, somewhat:adverb, likewise:adverb, overly:adverb, ultimately:adverb, necessarily:adverb, partly:adverb |
