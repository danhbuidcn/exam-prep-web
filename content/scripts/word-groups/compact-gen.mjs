// usage: node gen.mjs <batch> <module.mjs>  — module exports E (entry tuples) and G (group tuples)
import { writeFileSync } from "node:fs";
const [batch, mod] = process.argv.slice(2);
const { E, G } = await import(mod);
const entries = E.map(([lemma,pos,uk,us,def,vi,pattern,x1,x2,colls,fam,syn,ant,mis,tip,register=null,forms=[]]) => ({
  lemma,pos,cefr:"B1",ipa_uk:uk,ipa_us:us,forms,
  senses:[{definition_en:def,meaning_vi:vi,pattern,register:register||null,examples:[{en:x1[0],vi:x1[1]},{en:x2[0],vi:x2[1]}]}],
  collocations:colls,
  family:fam.map(s=>{const [word,p]=s.split(":");return {word,pos:p};}),
  synonyms:syn.map(s=>{const [word,note_vi]=s.split("|");return {word,note_vi};}),
  antonyms:ant,
  mistakes_vi:[{wrong:mis[0],right:mis[1],note_vi:mis[2]}],
  ielts_tip:tip}));
const groups = G.map(g => ({
  slug:g.slug,type:"topic",minutes:g.words.length>=7?7:6,title_en:g.title_en,title_vi:g.title_vi,cefr:"B1",topic:g.topic,
  words:g.words,hook_vi:g.hook,link_vi:g.link,
  diagram:{kind:"buckets",buckets:Object.entries(g.buckets).map(([label_vi,words])=>({label_vi,words}))},
  passage_en:g.passage,passage_vi:g.passage_vi,
  contrast:{title_vi:g.contrast[0],rows:g.contrast.slice(1).map(([label,note_vi,example_en])=>({label,note_vi,example_en}))},
  exercises:{
    fill:{q:g.fill[0],options:g.fill[1],answer:g.fill[2],why_vi:g.fill[3]},
    coll:{q:"Chọn câu đúng:",options:g.coll[0],answer:g.coll[1],why_vi:g.coll[2]},
    form:{kind_vi:g.form[0],q:g.form[1],options:g.form[2],answer:g.form[3],why_vi:g.form[4]},
    listen:{say:g.listen[0],hint_vi:g.listen[1],answer:g.listen[2]},
    recall:{q:"Câu chuyện của nhóm kể về điều gì?",options:g.recall[0],answer:g.recall[1],why_vi:g.recall[2]},
    write:{prompt_vi:g.write}}}));
writeFileSync(`content/seed/vocab/entries/${batch}.jsonl`, entries.map(x=>JSON.stringify(x)).join("\n")+"\n");
writeFileSync(`content/seed/vocab/groups/${batch}.jsonl`, groups.map(x=>JSON.stringify(x)).join("\n")+"\n");
console.log(entries.length, groups.length);
