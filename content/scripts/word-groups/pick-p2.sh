#!/bin/bash
# usage: pick-p2.sh <part> <from> <to> <batch>  — writes the plan-batch brief for groups from..to of a plan-v2 part, prints groups + UK IPA
# usage: pick.sh <part> <from> <to> <batch>   (group numbers within part section)
cd "$(dirname "$0")/../../.."
part=$1; from=$2; to=$3; batch=$4
rows=$(awk -v p="## Đợt 2 · $part " 'index($0,p)==1{f=1;next} /^## /{f=0} f' content/vocab/batches/plan-v2.md | grep -E '^\| [0-9]+ \|' | awk -F'|' -v a=$from -v b=$to '$2+0>=a && $2+0<=b')
echo "$rows" | awk -F'|' '{print $2"|"$3"|"$4"|"$6"|"$7}' > ${TMPDIR:-/tmp}/rows.$batch
words=$(echo "$rows" | awk -F'|' '{print $7}' | tr ',' '\n' | sed 's/^ *//;s/ *$//' | grep . | paste -sd,)
node content/scripts/word-groups/plan-batch.mjs --batch $batch --words "$words" >/dev/null 2>&1 || node content/scripts/word-groups/plan-batch.mjs --batch $batch --words "$words" 2>&1 | tail -3
echo "$rows" | awk -F'|' '{print $2 $3 $4 $5 $6}'
grep -E '^\| [a-z]' content/vocab/batches/$batch.md | grep -v '^| lemma' | awk -F'|' '{printf "%s:%s %s %s\n",$2,$3,$5,$6}' | sed 's/ \+/ /g' | paste -sd';'
