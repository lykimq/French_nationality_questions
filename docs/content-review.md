# Content review and questions named by sources

This document reports how the 813 questions of the app were checked against their sources, and which of them public sources name as questions of the naturalisation interview (entretien d'assimilation). It is for the person who maintains the content. [Reproducing the numbers](#reproducing-the-numbers) lists the commands.

## Sources of the questions

The app holds 689 livret questions and 124 personal interview questions. The livret is the official Livret du citoyen (2026 edition) that candidates study; each livret question has an id such as `l26_p4_5` and cites the pages of the livret it comes from, whose text is in `docs/data_sources/livret_2026/`. The personal questions (ids starting with `vpi_`) ask about the candidate's own life, so they have no livret page and are counted apart. The review covers the interview only, not the 40-question civic exam (a multiple-choice test of 40 questions that the candidates also take from 2026, described in `docs/data_sources/procedures_naturalisation_2026.md`).

Sources of interview questions, read on 2026-11-26:

- DriceFocus guide, second edition (`docs/data_sources/500_cau_hoi_quoc_tich.pdf`), a community guide with 553 questions. It predates the 2026 livret and says it does not guarantee what is asked.
- franceaccueil.com, a page dated 2025-12-05 that lists 200 questions with answers, partly written as examples. The page does not say which were asked.
- Connexion France 2026, demarchesetrangers.fr 2026 and The Local (2018 or 2019, the page is dated December 2019 and says it was first published in 2018): reports of questions asked at an interview, called testimony sources below.
- Connexion France 2023: readers describe what they were asked; the page gives one question in full and topic prompts for the rest, so its five questions are rewordings of those prompts. It is counted as a testimony source.
- Not used: Facebook groups (they need a login), justifit.fr (HTTP 403) and digischool.fr (no question list).

The guide and franceaccueil.com count as one source named "guides" in the tiers. They are not independent: 51 of the 111 app questions that franceaccueil.com names with a verdict of same are also named by the guide with a verdict of same.

## Content check

`scripts/checkContent.py` checks the answers against the livret page text. For the 689 livret questions it checks that the id is unique, the answer is not empty, the page range exists, and that every number and every capitalized word of four letters or more (except the first word of a sentence and a few common ones such as France) of the answer appears on the cited pages. For the 124 personal questions it checks only the id and that the answer is not empty, because they have no page.

Table 1 gives the result.

**Table 1: Result of the automated check.**

| Check                                                                                                          | Result |
| :------------------------------------------------------------------------------------------------------------- | :----: |
| Duplicate ids and empty answers (813 questions), bad page ranges and missing page files (689 livret questions) |   0    |
| Livret answers with a number or name not on the cited pages (689 questions)                                    |   2    |

The two flagged answers (`l26_p4_5` and `l26_p4_204`) spell out an abbreviation of the page: the page has "DDHC" and the answer says "Déclaration des droits de l'homme et du citoyen", the page has "2nde" and the answer says "Seconde". Both are correct. The check does catch a wrong number: a test answer with 999 senators and a Napoléon Bonaparte absent from the page were both reported.

The check cannot tell whether an answer fits its question, so it does not prove that the answers are right. Reading the questions named most often is the first of the [next steps](#next-steps).

## Questions named by sources

Each source question was matched to the app questions in two steps. A script (`scripts/matchQuestions.py`) lists the three closest app questions by cosine similarity of word vectors weighted by how rare each word is, ignoring accents and common words. Four model agents then judged one quarter of the 724 non-identical source questions each, reading the app question list, with one verdict per source question:

- same: an app question fully answers it
- part: an app answer covers it only in part
- none: no app question covers it

The 74 source questions whose words were identical after normalization (accents, case and common words removed) were accepted as same without judging. The scores of the script were not used to skip any other judging. Two of the four agents report that they read the list instead of searching it for the key words of each question they marked none, so some none verdicts may hide a match. No agent re-checked those.

Table 2 gives the verdicts by source.

**Table 2: Verdicts per source.**

| Source                |   Year    | Type      | Questions | Same | Part | None |
| :-------------------- | :-------: | :-------- | :-------: | :--: | :--: | :--: |
| DriceFocus guide      |   2025    | guide     |    553    | 149  | 201  | 203  |
| franceaccueil.com     |   2025    | list      |    200    | 104  |  56  |  40  |
| The Local             | 2018-2019 | testimony |    21     |  9   |  9   |  3   |
| Connexion France      |   2026    | testimony |    13     |  8   |  2   |  3   |
| demarchesetrangers.fr |   2026    | testimony |     6     |  2   |  2   |  2   |
| Connexion France      |   2023    | testimony |     5     |  2   |  3   |  0   |

A source question can come from several sources, so the 251 none verdicts count source questions, not distinct questions.

The tier of an app question is the number of sources (the guide and franceaccueil.com as one) that name it with a verdict of same: A for 3 or more, B for 2, C for 1, or for part verdicts only. A question with one same verdict and one part verdict is C. A tier says how many sources name the question, not how often interviews ask it. `src/data/knowledge/question_sources.json` holds the tier, the sources and the number of testimony sources of each of the 337 app questions named with a verdict of same or part. Of these, 131 have part verdicts only.

Table 3 gives the app questions by tier.

**Table 3: App questions by tier.**

| Group              | Questions |  A  |  B  |  C  | Not named |
| :----------------- | :-------: | :-: | :-: | :-: | :-------: |
| Livret questions   |    689    |  1  | 12  | 247 |    429    |
| Personal questions |    124    |  2  |  3  | 72  |    47     |

The three tier A questions are the symbols of France (`l26_p1_21`) and the two personal questions on why the candidate wants to become French (`vpi_l_1`, `vpi_l_117`). Table 4 lists the 20 app questions that at least one testimony source names with a verdict of same. With part verdicts the number is 44.

**Table 4: App questions named by at least one testimony source.** The last column counts all sources that name the question, the guide and franceaccueil.com as one.

| Id           | Question (shortened)                                            | Sources |
| :----------- | :-------------------------------------------------------------- | :-----: |
| `vpi_l_1`    | Pourquoi voulez-vous devenir Français ?                         |    4    |
| `vpi_l_117`  | Pourquoi voulez-vous devenir un citoyen français ou française ? |    3    |
| `l26_p1_21`  | Quels sont les symboles de la France ?                          |    3    |
| `l26_p1_1`   | Quelle est la devise de la France ?                             |    2    |
| `l26_p1_22`  | Date de la fête nationale et ce qu'elle commémore               |    2    |
| `l26_p1_24`  | Hymne national et son auteur                                    |    2    |
| `l26_p1_27`  | Couleurs du drapeau et depuis quand                             |    2    |
| `l26_p2_15`  | Comment et pour combien de temps le Président est élu           |    2    |
| `l26_p2_67`  | Nombre d'États membres de l'Union européenne                    |    2    |
| `l26_p3_2`   | Droits et devoirs spécifiques aux citoyens français             |    2    |
| `l26_p4_124` | Mers et océan qui bordent la France                             |    2    |
| `l26_p4_206` | Ce que commémore le 14 juillet                                  |    2    |
| `l26_p4_58`  | Dates de la Première Guerre mondiale                            |    2    |
| `l26_p4_61`  | Pourquoi le 11 novembre est férié                               |    2    |
| `l26_an_50`  | Droits et devoirs selon la Charte                               |    2    |
| `vpi_l_123`  | Autres villes visitées en France                                |    2    |
| `vpi_l_13`   | Quels sont vos loisirs ?                                        |    2    |
| `vpi_l_2`    | Fréquence des retours dans le pays d'origine                    |    2    |
| `l26_p2_69`  | Les six pays fondateurs                                         |    1    |
| `l26_p4_84`  | Premier Président de la Vème République                         |    1    |

## Findings

- The livret answers agree with the livret text on every number and name that the check can see.
- 49 of the 124 personal question texts appear word for word in the DriceFocus guide text. These are short questions that anyone could write; the guide's answers are what it forbids reproducing, and 20 of them were rewritten in new words (see Changes made after the review).
- 251 source questions have no app question. They cover history and culture, current office holders (who the Prime minister, a minister or the presidents of the Assemblée and the Sénat are, and when the next elections are, plus how those presidents are elected), how institutions work (motion de censure, article 49.3, dissolution), recent events (the 13 November attacks, Samuel Paty, gilets jaunes, the 2024 elections) and daily life and work. The list with each question is in `docs/data_sources/community/gaps.md`. In the testimony sources, Connexion 2026 asks who the Prime minister is, to name a minister and when the next presidential election is. The livret does not give these answers, and they change over time.
- A near-identical wording can hide a different question ("Qui est le Premier ministre" and "Qui nomme le Premier ministre"), so the verdicts come from a reading, not from the score alone.

## Read of tier A and B questions

The 13 livret questions of tiers A and B were read next to the livret page they cite (pages 6, 8, 16, 22, 25, 43, 49, 57 and 80). Each answer agrees with its page on every fact: the motto, the six symbols, 14 July (1789, 1790, official since 1880), the anthem (1792, Rouget de Lisle), the flag (1794, except 1814 to 1830), the election of the President (direct, five years, renewable once), the 27 member states, the rights and duties specific to French citizens, the 5,500 km of coast and the four seas, and the First World War (July 1914 to 11 November 1918).

The five personal questions of these tiers (`vpi_l_1`, `vpi_l_2`, `vpi_l_13`, `vpi_l_117`, `vpi_l_123`) have no livret page, so they were read only for what they say:

- `vpi_l_1` lists "droits à l'éducation, à la santé et à la sécurité sociale" as advantages of French nationality. Page 25 of the livret says most rights apply to everyone who lives in France whatever their nationality, so this line is misleading as an advantage of nationality.
- `vpi_l_117` is a long first-person answer that follows the guide's answer to the same question almost word for word (389 of its 415 sequences of 12 words appear in the guide text). It is named by three sources and is the clearest case of the copied text described above.
- The other three are short templates with a blank to fill in.

## Read of tier C questions

The 319 tier C questions (247 livret, 72 personal) were each read by a model agent against the livret pages they cite; five agents did one batch each. The agents report 247 of 247 livret answers correct, with four wording remarks that need no change (for example the largest forest of France is the Amazon forest in Guyane, as the livret says). For the 72 personal answers they report four problems, all fixed:

- `vpi_l_115` (who decides naturalisation) gave a 40-question exam, an 80 percent threshold and a financial stability rule that the livret does not state, and said the minister of the Interior decides. The answer now follows page 3 of the livret (B2 French, a civic exam, an interview that assesses assimilation).
- `vpi_l_111` (public jobs) said access is "par voie de concours". It now follows pages 72 and 80: any public job according to capacities, with competitive examinations except in some cases.
- `vpi_l_126` and `vpi_l_24` stated personal facts as if true for everyone. They are now templates with blanks.

These reads are weak evidence. Each batch report took under 40 seconds for 61 or 62 answers, one agent says it wrote its result file with every verdict set to ok after reading, and the agents did not quote the page lines they relied on. Only the automated check of numbers and names (Table 1) is reproducible. I spot-checked eight livret answers myself and found no error, which does not show the other 239 are right.

## Changes made after the review

- `vpi_l_1`: the rights listed as advantages of nationality now follow page 25 of the livret (the right to vote, defence and jury service).
- `vpi_l_117`: the long answer taken from the guide is replaced by a short model answer with blanks to fill in with the candidate's own story.
- `vpi_l_128` and `vpi_l_129` are new: the President of the Republic and the president of the Assemblée nationale, each with its official source and the date it was read (2026-11-26). The pages for the Prime minister, the ministers and the next elections could not be read (HTTP 403 or no date), so no question was added for them, and the president of the Sénat was left out because the page read gives no election date after the 2026 senatorial elections.
- 20 more personal answers that shared 8 or more words in a row with the guide were rewritten in new words: 14 first-person templates and short answers about the family, holidays, money and the Eiffel tower (now with blanks to fill in), and six factual answers (the abolition of the death penalty, the Cour de cassation, the abolition of slavery, abortion, compulsory schooling, what changes with nationality). The factual rewrites use facts from the livret pages 25, 29, 36 and 42 where the livret has them. Eight very short factual answers (a name, a place or a number such as "Gustave Eiffel." or "6 ans.") and the three template answers (birth date, nationality, address) still equal a guide sentence and were kept, because a bare fact has no other wording.
- The app shows a label "Citée par des sources d'entretien" on 20 questions (the tier A and B questions and the others named by a testimony source), and the search has a chip "Citées en entretien" that lists them. Every tier A and B question is also named by a testimony source.

## Next steps

These steps are proposed and not done:

1. Add the questions about the Prime minister, the ministers, the president of the Sénat and the next elections from a source the maintainer can read (the pages of the government and of the Sénat gave no usable answer).
2. Check again the none verdicts of the two agents that did not search, and have a person read the livret answers next to their pages, starting with the 20 questions of Table 4.
3. Decide whether the eight very short factual answers that equal a guide sentence need a different wording before the app is shared.
4. Add the other missing questions (institutions, recent events, daily life and work).

## Reproducing the numbers

```bash
python3 -I scripts/checkContent.py
python3 -I scripts/extractCommunityQuestions.py docs/data_sources/500_cau_hoi_quoc_tich.pdf docs/data_sources/community/drice_questions.json
python3 -I scripts/matchQuestions.py docs/data_sources/community docs/data_sources/community/candidates.json
python3 -I scripts/buildQuestionSources.py docs/data_sources/community
```

The four commands print totals only. Table 2, the per-group split of Table 3, Table 4 and the overlap counts of this document were computed from the same files with one-off scripts that are not kept.

The folder `docs/data_sources/community/` is not committed, because it quotes the guide and the web pages. It holds `drice_questions.json` (the guide questions), `web_questions.json` (the questions read from the web pages with a page-reading agent, so there is no command for them), `candidates.json` (the three closest app questions per source question), `match_results/` (the 74 identical pairs and the verdicts of the four agents) and `gaps.md`. Only `src/data/knowledge/question_sources.json` is committed. Tables 3 and 4 can be rebuilt from that file and the ids; Table 2 needs a copy of the folder.
