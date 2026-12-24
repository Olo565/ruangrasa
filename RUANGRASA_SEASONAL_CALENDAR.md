# RuangRasa Seasonal Calendar

## V5 preservation note — 2026-12-24

This visual redesign leaves `config/seasonal.php` and `app/Support/SeasonalExperience.php` unchanged. The server remains authoritative in `Asia/Jakarta`, and only confirmed/configured year data can activate a movable event. The known 2027 annual and movable entries, their `published`/`provisional` status, source provenance, overlap priority, phase windows, and local/testing date preview remain as documented below. No movable 2028 date was inferred as part of the art work. Theme definitions supply visual treatment only and are not a second calendar.

## Runtime rules

- Calendar timezone: `Asia/Jakarta`.
- Fixed-date events are generated annually from `config/seasonal.php`.
- Moveable holidays are stored by Gregorian year and include `type`, `status`, `start`, `end`, optional preparation/transition days, priority, source URLs and revision history.
- `preparation` begins `before` days ahead; `celebration` covers the configured dates; `transition` covers `after` days afterward.
- If windows overlap, higher `priority` wins; distance and theme id break ties deterministically.
- If a year's moveable schedule is missing, it is not inferred from the prior year. Fixed annual dates still work; otherwise the neutral everyday theme is used.
- The server is authoritative. A local/testing preview can pass `?seasonal-date=YYYY-MM-DD`. Invalid values are ignored. Production ignores the simulation parameter.
- Update schedule data in a new year entry and append `history`; do not rewrite a prior year silently. Recheck official sources before marking a provisional Hijri date final.

## 2027 source schedule

The values below are recorded in `config/seasonal.php`. “Published” reflects a date included in the government holiday schedule. Ramadan, Nuzulul Quran and Hijri dates remain marked provisional where final Indonesian determination is subject to official announcement/Sidang Isbat.

| Gregorian date | Theme/event | Source status |
| --- | --- | --- |
| Jan 5 | Isra Mikraj | Government holiday schedule |
| Feb 6 | Imlek 2578 | Government holiday schedule |
| Feb 8–Mar 9 | Ramadan 1448 H | Provisional Hijri schedule |
| Feb 24 | Nuzulul Quran 1448 H | Provisional Hijri schedule |
| Mar 8 | Nyepi 1949 Saka | Government holiday schedule |
| Mar 10–11 | Idulfitri 1448 H | Provisional Hijri schedule |
| Mar 26 | Wafat Yesus Kristus | Government holiday schedule |
| Mar 28 | Paskah | Government holiday schedule |
| May 6 | Kenaikan Yesus Kristus | Government holiday schedule |
| May 17 | Iduladha 1448 H | Provisional Hijri schedule |
| May 20 | Waisak 2571 BE | Government holiday schedule |
| Jun 6 | Tahun Baru Islam 1449 H | Provisional Hijri schedule |
| Aug 15 | Maulid Nabi | Provisional Hijri schedule |
| Dec 26 | Isra Mikraj 1449 H | Provisional Hijri schedule |

Recurring configured dates include New Year, Kartini Day, Earth Day, Labour Day, National Education Day, Pancasila Day, National Children's Day, Independence Day, International Literacy Day, Batik Day, World Mental Health Day, Youth Pledge Day, Heroes Day, Teachers' Day, Mother's Day and Christmas. These are app observances and not all are national public holidays. Event activation windows and priority are in the configuration rather than scattered in views.

## Official references

- [Kemenag: Kalender Hijriah Indonesia 2027 tersedia](https://kemenag.go.id/nasional/kalender-hijriah-indonesia-tahun-2027-tersedia-di-perpustakaan-digital-kemenag-ini-cara-aksesnya-d3dNu)
- [Kemenag: SKB 3 Menteri 2027](https://kemenag.go.id/nasional/terbit-skb-3-menteri-berikut-daftar-libur-nasional-dan-cuti-bersama-2027-xjNBM)
- [Kemenag SIHAT calendar](https://sihat.kemenag.go.id/kalender-hijriah)
- Official source portals requested for future schedule review: [Setneg](https://setneg.go.id/), [Kemenag](https://kemenag.go.id/), [JDIH Kemenag](https://jdih.kemenag.go.id/).

## Update and fallback procedure

1. Check the current year schedule from the official sources above and record its publication date.
2. Add a new `calendar.years.<year>` entry; distinguish fixed government dates from provisional Hijri dates and cultural dates.
3. Add source URLs, revision number and a history note. Keep unconfirmed dates explicitly provisional.
4. Set `before`, `after` and `priority` to resolve adjacent celebrations deliberately.
5. Run `php artisan test --filter=SeasonalExperienceTest` and the full test suite; preview the date with the local query parameter and verify `Asia/Jakarta` boundaries.
6. Until a moveable schedule is confirmed and recorded, no theme is guessed or carried forward. The regular RuangRasa scene remains available.

There is no external-calendar dependency or production database mutation in this design. Schedule changes are application configuration changes reviewed and released with the application.
