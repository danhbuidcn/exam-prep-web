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
- Đợt 2: các phần `p2-*`, viết sau khi đợt 1 xong.
- Loại nhóm: topic (chủ đề) là đa số; root (gốc từ, ~18 gốc), family (họ từ), collocation, synonym (đồng nghĩa) trộn trong từng phần.
- Gốc từ (root) có dòng gốc trong `roots/plan-v2.jsonl` (id = `pend` ở lô thử `pilot-v2`).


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
