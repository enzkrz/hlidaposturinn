# Skrapari fyrir Valsleiki (áætlun)

Hugmynd að sjálfvirkum innflutningi á leikjum Vals, hugsuð sem æfingaverkefni í skröpun. Ekkert af þessu er komið í framkvæmd.

## Markmið

1. **Leikjadagskrá:** leikir meistaraflokka Vals (karla og kvenna) skrifast sjálfkrafa á síðuna, með réttum flokki (Íþróttir), stað og merki (Handbolti, Körfubolti, Fótbolti), svo ekki þurfi að senda þá inn handvirkt. Byrjað á einni grein, körfubolta.
2. **Úrslit (seinna):** úrslit bætast á spjaldið eftir leik og fylgja því yfir á „Liðnir viðburðir“.

Dagskráin er sótt einu sinni á dag og úrslit um það bil tveimur tímum eftir að leikur hefst.

## Gagnaveitur

| Samband | Staða | Athugasemdir |
|---|---|---|
| KSÍ | Kannað | Leikir og stöðutöflur eru beint í HTML-inu, t.d. `ksi.is/oll-mot/mot?id=…` og `ksi.is/leikir-og-urslit/felagslid/leikur?id=…`. Kerfið á bak við er Comet. |
| HSÍ | Kannað að hluta | Gögnin eru sótt með JavaScript eftir að síðan hleðst. Finna þarf JSON-slóðina í Network-flipanum í vafranum. HBStatz er líklega uppsprettan. Stöðutafla Olís-deildar karla: `hsi.is/tournament/9142`. |
| KKÍ | Ekki kannað | |

Vinnuumhverfi Claude nær ekki sambandi við vefi sambandanna, svo skraparinn þarf að keyra í GitHub Actions.

## Hönnunaratriði

- **Sér skrá, `data/valur.csv`.** Skraparinn skrifar aldrei í `events.csv`. Smíðin (`build.mjs`) les báðar skrárnar. Ef skraparinn bilar er auðvelt að slökkva á honum.
- **Handvirkar viðbætur haldast.** Miðahlekkir (Stubbur) koma ekki frá samböndunum. Leikir eru paraðir saman eftir dagsetningu og liðum, svo handvirkur `hlekkur`, `hnappur` og `texti` lifi af næstu keyrslu.
- **Engar tvítekningar.** Handskráðir Valsleikir í `events.csv` eru teknir út þegar skraparinn fer í gang, eða smíðin sleppir handskráðum leik ef sami leikur kemur frá skraparanum.
- **Bilanir eru sýnilegar en skaðlausar.** Ef skraparinn fær engin gögn, t.d. af því að vefur breyttist, heldur `valur.csv` síðustu gögnum. Keyrslan merkist þá sem villa í GitHub Actions.
- **Hófleg umferð.** Ein sókn á dag og nokkrar eftir leiki.

## Núverandi verklag

Þangað til eru leikir settir inn handvirkt í `events.csv`, t.d. „Valur – Haukar“ með staðnum „N1-höllin á Hlíðarenda“, lýsingu eins og „Olís-deild karla í handbolta. Heimaleikur Vals í N1-höllinni.“, merki eftir grein og hnappinum „Kaupa miða“ þegar miðahlekkur er til.
